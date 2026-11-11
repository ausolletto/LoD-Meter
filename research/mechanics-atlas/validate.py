"""Read-only evidence gate for the foundational atlas supplement."""

from __future__ import annotations

import hashlib
import json
import sqlite3
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
BUILD = json.loads((ROOT / "research/CURRENT_BUILD.json").read_text(encoding="utf-8"))
ATLAS = json.loads((Path(__file__).parent / "INTERACTIONS.json").read_text(encoding="utf-8"))
DB = ROOT / "research" / BUILD["database_relative_to_research"]
STATS = json.loads((Path(__file__).parent / "STAT_RULES.json").read_text(encoding="utf-8"))
ATTACKS = json.loads((Path(__file__).parent / "ATTACK_EVENT_RULES.json").read_text(encoding="utf-8"))
EQUIPMENT = json.loads((Path(__file__).parent / "EQUIPMENT_RULES.json").read_text(encoding="utf-8"))


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for block in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


def check_pointer(reference: str, slug_set: set[str]) -> None:
    if reference.startswith("local-archive/"):
        # The local source is intentionally excluded from publication. Its
        # content hash and exact logical locator remain in the reference.
        assert "sha256=" in reference and len(reference.rsplit("sha256=", 1)[1]) == 64
        return
    file_name, pointer = reference.split("#", 1)
    path = ROOT / file_name
    assert path.is_file(), file_name
    data = json.loads(path.read_text(encoding="utf-8"))
    for token in pointer.lstrip("/").split("/"):
        token = token.replace("~1", "/").replace("~0", "~")
        data = data[int(token)] if isinstance(data, list) else data[token]
    assert isinstance(data, dict) and data.get("id") in slug_set, reference


def check_stat_rules(db: sqlite3.Connection, known: set[str]) -> int:
    """Check published stat claims against the immutable index and archive."""
    assert STATS["build_id"] == BUILD["build_id"]
    assert STATS["database_sha256"] == BUILD["database_sha256"]
    assert STATS["installed_game_rechecked_in_cloud"] is False
    native_file = ROOT / "research/native-functions.json"
    assert sha256(native_file) == STATS["archived_native_sha256"]
    native = json.loads(native_file.read_text(encoding="utf-8"))
    catalog = json.loads((ROOT / "research/native-catalog.json").read_text(encoding="utf-8"))
    classes = {c["name"]: c for c in catalog["classes"]}
    ids = set()
    for rule in STATS["verified_rules"]:
        assert rule["id"] not in ids
        ids.add(rule["id"])
        assert rule["confidence"] == "archived_native_narrow"
        assert rule["unit_categories"] and rule["limitations"]
        for evidence in rule["evidence"]:
            if "knowledgebase_slugs" in evidence:
                assert set(evidence["knowledgebase_slugs"]) <= known
            elif "pointer" in evidence:
                assert evidence["source"] == "research/native-functions.json"
                method = native[int(evidence["pointer"].lstrip("/"))]
                assert (method["class"] + "." + method["name"], method["rva"]) == (evidence["method"], evidence["rva"])
                assert set(evidence["sites"]) <= {i["rva"] for i in method["instructions"]}
                indexed = db.execute(
                    "SELECT source_pointer,checked_instruction_count,mismatched_instruction_count "
                    "FROM native_methods WHERE qualified_name=? AND rva=?",
                    (evidence["method"], evidence["rva"]),
                ).fetchone()
                assert indexed == (evidence["pointer"], len(method["instructions"]), 0), evidence["method"]
            else:
                assert evidence["source"] == "research/native-catalog.json"
                fields = {f["name"]: f["offset"] for f in classes[evidence["class"]]["fields"]}
                if "field" in evidence:
                    assert fields[evidence["field"]] == evidence["offset"]
                else:
                    assert set(evidence["fields"]) <= fields.keys()
    for deduction in STATS["deductions"]:
        assert deduction["id"] not in ids
        assert set(deduction["from"]) <= ids | known
        ids.add(deduction["id"])
    affix, summon = STATS["configuration_examples"]
    row = db.execute("SELECT unit_raw,min_raw,max_raw FROM equipment_affixes WHERE affix_id=?", (affix["affix_id"],)).fetchone()
    assert row == (affix["raw_unit"], *affix["raw_range"])
    legal = {r[0] for r in db.execute("SELECT equipment_id FROM equipment_legality WHERE affix_id=? AND kind='main'", (affix["affix_id"],))}
    assert legal == set(affix["legal_equipment_ids"])
    assert affix["converted_percent_points"] == [v / 10 for v in affix["raw_range"]]
    raw = db.execute("SELECT raw_json FROM config_rows WHERE table_name='SummonerConfig' AND numeric_id=?", (summon["summon_id"],)).fetchone()
    assert raw is not None
    config = json.loads(raw[0])
    assert [config[k] for k in ("baseHp", "IncreaseHp", "baseATK", "IncreaseATK")] == [
        summon[k] for k in ("base_hp", "increase_hp", "base_atk", "increase_atk")
    ]
    assert summon["calculated_pre_setup_hp"] == summon["base_hp"] + summon["increase_hp"] * (summon["conditional_level"] - 1)
    assert summon["calculated_pre_setup_atk"] == summon["base_atk"] + summon["increase_atk"] * (summon["conditional_level"] - 1)
    assert summon["knowledgebase_slug"] in known
    return len(STATS["verified_rules"])


def check_attack_rules(db: sqlite3.Connection, known: set[str]) -> int:
    """Check attack-event citations against the published archive, not game bytes."""
    assert ATTACKS["build_id"] == BUILD["build_id"]
    assert ATTACKS["database_sha256"] == BUILD["database_sha256"]
    assert ATTACKS["installed_game_rechecked_in_cloud"] is False
    native_file = ROOT / "research/native-functions.json"
    assert sha256(native_file) == ATTACKS["archived_native_sha256"]
    native = json.loads(native_file.read_text(encoding="utf-8"))
    catalog = json.loads((ROOT / "research/native-catalog.json").read_text(encoding="utf-8"))
    classes = {c["name"]: c for c in catalog["classes"]}
    ids = set()
    for rule in ATTACKS["verified_rules"]:
        assert rule["id"] not in ids
        ids.add(rule["id"])
        assert rule["confidence"] == "archived_native_narrow"
        assert rule["scope"] and rule["rule"] and rule["conditions"]
        assert rule["unit_categories"] and rule["limitations"] and rule["evidence"]
        for evidence in rule["evidence"]:
            if "knowledgebase_slugs" in evidence:
                assert set(evidence["knowledgebase_slugs"]) <= known
            elif "pointer" in evidence:
                assert evidence["source"] == "research/native-functions.json"
                method = native[int(evidence["pointer"].lstrip("/"))]
                assert (method["class"] + "." + method["name"], method["rva"]) == (evidence["method"], evidence["rva"])
                assert set(evidence["sites"]) <= {i["rva"] for i in method["instructions"]}
                indexed = db.execute(
                    "SELECT source_pointer,checked_instruction_count,mismatched_instruction_count "
                    "FROM native_methods WHERE qualified_name=? AND rva=?",
                    (evidence["method"], evidence["rva"]),
                ).fetchone()
                assert indexed == (evidence["pointer"], len(method["instructions"]), 0), evidence["method"]
            else:
                assert evidence["source"] == "research/native-catalog.json"
                fields = {f["name"]: f["offset"] for f in classes[evidence["class"]]["fields"]}
                assert fields[evidence["field"]] == evidence["offset"]
    for deduction in ATTACKS["deductions"]:
        assert deduction["id"] not in ids
        assert set(deduction["from"]) <= ids | known
        ids.add(deduction["id"])
    for example in ATTACKS["configuration_examples"]:
        def config(table: str, number: int) -> dict:
            row = db.execute(
                "SELECT raw_json FROM config_rows WHERE table_name=? AND numeric_id=?",
                (table, number),
            ).fetchone()
            assert row is not None, (table, number)
            return json.loads(row[0])

        summon = config("SummonerConfig", example["summoner_id"])
        skill = config("SkillConfig", example["skill_row_id"])
        assert int(summon["Skill"]) == example["skill_group_id"]
        assert skill["GroupId"] == example["skill_group_id"]
        assert skill["BulletIId"] == example["bullet_id"]
        assert bool(example["bullet_id"]) == example["bullet_row_present"]
        if example["bullet_row_present"]:
            assert config("BulletConfig", int(example["bullet_id"]))["Id"] == example["bullet_id"]
        assert example["runtime_spawn_claimed"] is False
    return len(ATTACKS["verified_rules"])


def check_equipment_rules(db: sqlite3.Connection, known: set[str]) -> int:
    """Check equipment-rule citations and configured category counts read-only."""
    assert EQUIPMENT["build_id"] == BUILD["build_id"]
    assert EQUIPMENT["database_sha256"] == BUILD["database_sha256"]
    assert EQUIPMENT["installed_game_rechecked_in_cloud"] is False
    native_file = ROOT / "research/native-functions.json"
    assert sha256(native_file) == EQUIPMENT["archived_native_sha256"]
    native = json.loads(native_file.read_text(encoding="utf-8"))
    catalog = json.loads((ROOT / "research/native-catalog.json").read_text(encoding="utf-8"))
    classes = {c["name"]: c for c in catalog["classes"]}
    ids = set()
    for rule in EQUIPMENT["verified_rules"]:
        assert rule["id"] not in ids
        ids.add(rule["id"])
        assert rule["confidence"] == "archived_native_narrow"
        assert rule["scope"] and rule["rule"] and rule["unit_categories"]
        assert rule["conditions"] and rule["limitations"] and rule["evidence"]
        for evidence in rule["evidence"]:
            if "knowledgebase_slugs" in evidence:
                assert set(evidence["knowledgebase_slugs"]) <= known
            elif "pointer" in evidence:
                assert evidence["source"] == "research/native-functions.json"
                method = native[int(evidence["pointer"].lstrip("/"))]
                assert (method["class"] + "." + method["name"], method["rva"]) == (evidence["method"], evidence["rva"])
                assert set(evidence["sites"]) <= {i["rva"] for i in method["instructions"]}
                indexed = db.execute(
                    "SELECT source_pointer,checked_instruction_count,mismatched_instruction_count "
                    "FROM native_methods WHERE qualified_name=? AND rva=?",
                    (evidence["method"], evidence["rva"]),
                ).fetchone()
                assert indexed == (evidence["pointer"], len(method["instructions"]), 0), evidence["method"]
            else:
                assert evidence["source"] == "research/native-catalog.json"
                fields = {f["name"]: f["offset"] for f in classes[evidence["class"]]["fields"]}
                assert {name: fields[name] for name in evidence["fields"]} == evidence["fields"]
    attack_ids = {rule["id"] for rule in ATTACKS["verified_rules"]}
    for deduction in EQUIPMENT["deductions"]:
        assert deduction["id"] not in ids
        assert set(deduction["from"]) <= ids | known | attack_ids
        ids.add(deduction["id"])
    summary = EQUIPMENT["configuration_summary"]
    categories = dict(db.execute("SELECT category,count(*) FROM equipment GROUP BY category"))
    assert categories == summary["equipment_categories"]
    unit_rows = [dict(unit_category=category, weapon_types=types, rows=count) for category, types, count in db.execute(
        "SELECT category,weapon_types,count(*) FROM units GROUP BY category,weapon_types ORDER BY category,weapon_types"
    )]
    assert {tuple(row.values()) for row in unit_rows} == {tuple(row.values()) for row in summary["unit_weapon_type_rows"]}
    assert summary["weapon_type_field_is_runtime_permission"] is False
    assert summary["accessory_permission_established_for_all_categories"] is False
    return len(EQUIPMENT["verified_rules"])


def main() -> None:
    assert sha256(DB) == BUILD["database_sha256"] == ATLAS["knowledgebase_sha256"]
    assert ATLAS["build_id"] == BUILD["build_id"]
    assert ATLAS["assembly_sha256"] == BUILD["critical_hashes"]["GameAssembly.dll"]
    assert ATLAS["metadata_sha256"] == BUILD["critical_hashes"]["Legend of Defenders_Data/il2cpp_data/Metadata/global-metadata.dat"]
    with sqlite3.connect(f"file:{DB.as_posix()}?immutable=1", uri=True) as db:
        known = {row[0] for row in db.execute("SELECT slug FROM mechanics")}
    seen = set()
    for item in ATLAS["interactions"]:
        assert item["id"] not in seen
        seen.add(item["id"])
        slugs = set(item["mechanic_slugs"])
        assert slugs <= known, slugs - known
        assert item["source_references"]
        for reference in item["source_references"]:
            check_pointer(reference, slugs)
    stat_count = check_stat_rules(db, known)
    attack_count = check_attack_rules(db, known)
    equipment_count = check_equipment_rules(db, known)
    print(f"Validated {len(seen)} cross-system claims, cited mechanic IDs and published source pointers; private archive locators carry hashes; database hash matches.")
    print(f"Validated {stat_count} bounded stat rules, archived method sites and configuration examples; installed game bytes were not checked in Cloud.")
    print(f"Validated {attack_count} bounded attack-event rules, archived method sites and configuration examples; installed game bytes were not checked in Cloud.")
    print(f"Validated {equipment_count} bounded equipment rules, archived method sites and category counts; installed game bytes were not checked in Cloud.")


if __name__ == "__main__":
    main()

