"""Deterministic offline tests for update provenance; no game or save access."""
import copy
import hashlib
import json
import os
from pathlib import Path
import sqlite3
import struct
import tempfile
import unittest

from knowledgebase import Compiler, SCHEMA, build_hashes, config_public, row_key, validate_extraction

ASSEMBLY="a"*64
METADATA="b"*64
OLD_ASSEMBLY="c"*64
OLD_METADATA="d"*64
PAIR={"GameAssembly.dll":ASSEMBLY,"Legend of Defenders_Data/il2cpp_data/Metadata/global-metadata.dat":METADATA}
OLD_PAIR={"GameAssembly.dll":OLD_ASSEMBLY,"Legend of Defenders_Data/il2cpp_data/Metadata/global-metadata.dat":OLD_METADATA}

class RefreshSafety(unittest.TestCase):
    def fixture(self):
        temp=tempfile.TemporaryDirectory(prefix="knowledge-refresh-")
        self.addCleanup(temp.cleanup)
        c=Compiler.__new__(Compiler)
        c.root=Path(temp.name);c.out=c.root/"output";c.out.mkdir()
        c.build="current";c.manifest={"build_id":"current","critical_hashes":PAIR}
        c.c=sqlite3.connect(":memory:");c.c.executescript(SCHEMA)
        self.addCleanup(c.c.close)
        c.c.execute("INSERT INTO game_builds VALUES (?,?,?,?,?,?)",("current",None,ASSEMBLY,METADATA,None,"test"))
        c.c.execute("INSERT INTO game_builds VALUES (?,?,?,?,?,?)",("historical-build-unspecified",None,None,None,None,"unknown"))
        c.sources={};c.index=[];c.native_source_checks=[];c.finding_candidates={};c.missing_refs=[];c.public=False
        return c

    def add_source(self,c,logical,doc):
        body=json.dumps(doc).encode();digest=hashlib.sha256(body).hexdigest()
        path=c.root/digest;path.write_bytes(body)
        row={"logical_path":logical,"private_path":str(path),"sha256":digest,"bytes":len(body),"kind":"historical-research","modified_utc":"2026-11-16","object_path":digest}
        c.sources[logical]=row;c.index.append(row)

    def test_both_hashes_required(self):
        c=self.fixture()
        self.assertEqual(c.build_of({"critical_hashes":PAIR}),"current")
        self.assertNotEqual(c.build_of({"build":{"hashes":OLD_PAIR}}),"current")
        self.assertNotEqual(c.build_of({"methods":[],"sha256":ASSEMBLY}),"current")
        self.assertNotEqual(c.build_of({"critical_hashes":{**PAIR,"Legend of Defenders_Data/il2cpp_data/Metadata/global-metadata.dat":OLD_METADATA}}),"current")
        self.assertEqual(c.build_of([]),"historical-build-unspecified")

    def test_historical_native_offsets_never_get_current_build_identity(self):
        c=self.fixture();image=bytearray(512)
        struct.pack_into("<I",image,0x3c,0x80)
        struct.pack_into("<H",image,0x86,1)
        struct.pack_into("<H",image,0x94,0)
        struct.pack_into("<IIII",image,0x98+8,0x100,0x1000,0x100,0x100)
        image[0x100]=0x90;(c.root/"image.bin").write_bytes(image)
        c.sources["installed/GameAssembly.dll"]={"object_path":"image.bin"}
        methods=[{"class":"Fixture","name":"Hit","rva":"0x1000","instructions":[{"rva":"0x1000","bytes":[0xcc]}]}]
        self.add_source(c,"workspace/research/native-functions.json",{"critical_hashes":OLD_PAIR,"methods":methods})
        self.add_source(c,"workspace/research/skills-synergies/native-offline.json",{"critical_hashes":PAIR,"methods":[]})
        c.native()
        row=c.c.execute("SELECT build_id,checked_instruction_count,mismatched_instruction_count FROM native_methods").fetchone()
        self.assertNotEqual(row[0],"current")
        self.assertEqual(row[1:],(1,1))
        self.assertFalse(c.native_source_checks[0]["current_build_compatible"])
        self.assertEqual(c.native_source_checks[0]["compared_image_build_id"],"current")

    def test_current_finding_cannot_promote_old_native_reference(self):
        c=self.fixture()
        native="workspace/research/native-fixture.json"
        self.add_source(c,native,{"critical_hashes":OLD_PAIR,"methods":[]})
        self.add_source(c,"workspace/research/mechanics-fixture.json",{
            "critical_hashes":PAIR,
            "findings":[{"id":"fixture.hit","status":"confirmed","statement":"A narrow test claim",
              "evidence":[{"kind":"native","file":"research/native-fixture.json"}]}]})
        c.collect_findings()
        row=c.c.execute("SELECT confidence,current_build_compatible,limitations_json FROM mechanics").fetchone()
        self.assertEqual(row[:2],(1,0))
        self.assertIn("historical offsets",row[2])

    def test_matching_finding_and_native_pair_remain_current(self):
        c=self.fixture()
        self.add_source(c,"workspace/research/native-fixture.json",{"critical_hashes":PAIR,"methods":[]})
        self.add_source(c,"workspace/research/mechanics-fixture.json",{
            "critical_hashes":PAIR,
            "findings":[{"id":"fixture.hit","status":"confirmed","statement":"A narrow test claim",
              "evidence":[{"kind":"native","file":"research/native-fixture.json"}]}]})
        c.collect_findings()
        self.assertEqual(c.c.execute("SELECT confidence,current_build_compatible FROM mechanics").fetchone(),(1,1))

    def test_malformed_or_wrong_build_extraction_rejected(self):
        valid={"build_id":"current","tables":{"TestConfig":[{"Id":1}]},"sources":{"TestConfig":{"source":"installed/data","path_id":"1","asset_sha256":"e"*64}}}
        validate_extraction(valid,{"build_id":"current"})
        for mutate in [
            lambda x:x.update(build_id="old"),
            lambda x:x["tables"].update(TestConfig={}),
            lambda x:x["sources"].clear(),
            lambda x:x["sources"]["TestConfig"].update(asset_sha256="not-a-hash"),
        ]:
            bad=copy.deepcopy(valid);mutate(bad)
            with self.assertRaises(ValueError):validate_extraction(bad,{"build_id":"current"})

    def test_unresolved_reference_keeps_claim_unavailable(self):
        c=self.fixture()
        self.add_source(c,"workspace/research/mechanics-fixture.json",{
            "critical_hashes":PAIR,
            "findings":[{"id":"fixture.hit","status":"confirmed","statement":"A narrow test claim",
              "evidence":[{"kind":"native","file":"research/missing-native.json"}]}]})
        c.collect_findings()
        self.assertEqual(c.c.execute("SELECT current_build_compatible FROM mechanics").fetchone()[0],0)
        self.assertEqual(c.c.execute("SELECT count(*) FROM evidence WHERE reference_status='unresolved-reference'").fetchone()[0],1)

    def test_nested_or_invalid_hash_values(self):
        c=self.fixture()
        self.assertEqual(c.build_of({"critical_hashes":{k:{"sha256":v} for k,v in PAIR.items()}}),"current")
        self.assertNotEqual(c.build_of({"hashes":{"GameAssembly.dll":{"path":"untrusted"},"metadata":{}}}),"current")
        self.assertNotEqual(c.build_of({"hashes":{"GameAssembly.dll":"bad","metadata":"bad"}}),"current")

    def test_other_stable_keys_do_not_depend_on_row_position(self):
        for table,row,key in [("EquipEnhanceConfig",{"ID":5},"5"),("HandBookAtrriConfig",{"AtrriId":6},"6"),("DemoConfig",{"ParamKey":"castleMaxLevel"},"castleMaxLevel"),("EquipCraftConfig",{"唯一标识":7},"7"),("AtrributeTagConfig",{"TagName":"攻击力"},"攻击力"),("EquipFumo",{"Rarity":4},"4"),("ForgeUpgradeConfig",{"Level":10},"10")]:
            self.assertEqual(row_key(table,row,0),key)
            self.assertEqual(row_key(table,row,50),key)

    def test_lottery_key_does_not_depend_on_position(self):
        row={"lotteryId":7,"probabilityText":"Private local prose","probabilityTextLocKey":"lookup","Weight":3}
        self.assertEqual(row_key("LotteryConfig",row,0),"7")
        self.assertEqual(row_key("LotteryConfig",row,99),"7")
        published=config_public(row)
        self.assertNotIn("probabilityText",published)
        self.assertEqual(published["Weight"],3)

if __name__=="__main__":unittest.main()
