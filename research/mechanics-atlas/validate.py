"""Read-only evidence gate for the foundational atlas supplement."""

from __future__ import annotations

import argparse
import hashlib
import json
import sqlite3
import math
import struct
from collections import Counter
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--baseline-manifest", type=Path, help="Explicit archived CURRENT_BUILD-format manifest for historical atlas validation; does not reclassify findings as current.")
args = parser.parse_args()
BUILD_MANIFEST = args.baseline_manifest or ROOT / "research/CURRENT_BUILD.json"
BUILD = json.loads(BUILD_MANIFEST.read_text(encoding="utf-8"))
ATLAS = json.loads((Path(__file__).parent / "INTERACTIONS.json").read_text(encoding="utf-8"))
DB = ROOT / "research" / BUILD["database_relative_to_research"]
STATS = json.loads((Path(__file__).parent / "STAT_RULES.json").read_text(encoding="utf-8"))
ATTACKS = json.loads((Path(__file__).parent / "ATTACK_EVENT_RULES.json").read_text(encoding="utf-8"))
EQUIPMENT = json.loads((Path(__file__).parent / "EQUIPMENT_RULES.json").read_text(encoding="utf-8"))
ORANGE = json.loads((Path(__file__).parent / "ORANGE_SKILL_RULES.json").read_text(encoding="utf-8"))
MATRIX = json.loads((Path(__file__).parent / "ORANGE_SYNERGY_MATRIX.json").read_text(encoding="utf-8"))
UNIT = json.loads((Path(__file__).parent / "UNIT_SKILL_RULES.json").read_text(encoding="utf-8"))
UNIT_SYNERGIES = json.loads((Path(__file__).parent / "UNIT_SYNERGIES.json").read_text(encoding="utf-8"))
UNIT_ORANGE = json.loads((Path(__file__).parent / "UNIT_ORANGE_COMPATIBILITY.json").read_text(encoding="utf-8"))
STATUS = json.loads((Path(__file__).parent / "STATUS_RULES.json").read_text(encoding="utf-8"))
STATUS_INTERACTIONS = json.loads((Path(__file__).parent / "STATUS_INTERACTIONS.json").read_text(encoding="utf-8"))
CASTING = json.loads((Path(__file__).parent / "SKILL_CASTING_RULES.json").read_text(encoding="utf-8"))
CASTING_INTERACTIONS = json.loads((Path(__file__).parent / "COOLDOWN_MANA_INTERACTIONS.json").read_text(encoding="utf-8"))
ENEMY_REWARDS = json.loads((Path(__file__).parent / "ENEMY_REWARD_RULES.json").read_text(encoding="utf-8"))
ENEMY_INTERACTIONS = json.loads((Path(__file__).parent / "ENEMY_REWARD_INTERACTIONS.json").read_text(encoding="utf-8"))
WAVE_EVIDENCE = json.loads((Path(__file__).parent / "ENEMY_WAVE_EVIDENCE.json").read_text(encoding="utf-8"))
SKILL_ORANGE_CHAINS = json.loads((Path(__file__).parent / "SKILL_ORANGE_EXECUTION_CHAINS.json").read_text(encoding="utf-8"))
SKILL_ORANGE_FINDINGS = json.loads((Path(__file__).parent / "SKILL_ORANGE_FINDINGS.json").read_text(encoding="utf-8"))
EXECUTION_ORANGE = json.loads((Path(__file__).parent / "ORANGE_EXECUTION_FINDINGS.json").read_text(encoding="utf-8"))
EXECUTION_UNIT = json.loads((Path(__file__).parent / "UNIT_EXECUTION_FINDINGS.json").read_text(encoding="utf-8"))
EXECUTION_COVERAGE = json.loads((Path(__file__).parent / "EXECUTION_COVERAGE_REPORT.json").read_text(encoding="utf-8"))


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


def resolve_json_pointer(path: Path, pointer: str) -> object:
    value = json.loads(path.read_text(encoding="utf-8"))
    for token in pointer.lstrip("/").split("/"):
        token = token.replace("~1", "/").replace("~0", "~")
        value = value[int(token)] if isinstance(value, list) else value[token]
    return value


def check_orange_research(db: sqlite3.Connection) -> tuple[int, Counter]:
    """Validate inventory and targeted relations against the published index."""
    for document in (ORANGE, MATRIX):
        assert document["build_id"] == BUILD["build_id"]
        assert document["database_sha256"] == BUILD["database_sha256"]
    assert ORANGE["installed_game_rechecked_in_cloud"] is False
    assert "absent pairs are unknown" in MATRIX["pairing_policy"]
    indexed = {row[0]: row for row in db.execute("SELECT group_id,name,evidence_id FROM orange_effects")}
    assert len(indexed) == 98
    effects = {effect["effect_id"]: effect for effect in ORANGE["effects"]}
    assert len(effects) == len(ORANGE["effects"]) == len(indexed)
    assert effects.keys() == indexed.keys()
    for effect_id, effect in effects.items():
        assert effect["name"] == indexed[effect_id][1]
        assert effect["config"]["database_evidence_id"] == indexed[effect_id][2]
        file_name, pointer = effect["config"]["pointer"].split("#", 1)
        assert file_name == "research/config-tables.json"
        config = resolve_json_pointer(ROOT / file_name, pointer)
        assert int(config["GroupId"]) == effect_id
        assert (int(config["Id"]), config["SkillLevel"], config["Desc"]) == (
            effect["config"]["other_skill_row_id"], effect["config"]["level"], effect["config"]["description"]
        )
        for field, key in (("TriggerCondition", "trigger_condition_raw"), ("TargetType", "target_type_raw"),
                           ("TargetElement", "target_element_raw"), ("SkillElement", "skill_element_raw"),
                           ("CD", "cooldown_raw"), ("InitCD", "initial_cooldown_raw")):
            assert effect["config"][key] == config.get(field, "" if key.endswith("_raw") else None)
        for parameter in effect["config"]["parameters"]:
            row = db.execute("SELECT raw_value,unit_raw,normalized_value,normalized_unit FROM skill_parameters "
                             "WHERE skill_table='OtherSkillConfig' AND row_id=? AND field=?",
                             (config["Id"], parameter["field"])).fetchone()
            assert row == (parameter["raw"], parameter["unit"], parameter["normalized_value"], parameter["normalized_unit"])
        pools = {}
        affixes = set()
        for item, category, affix in db.execute(
            "SELECT e.equipment_id,e.category,l.affix_id FROM equipment_legality l "
            "JOIN equipment e ON e.equipment_id=l.equipment_id "
            "JOIN equipment_affixes a ON a.affix_id=l.affix_id "
            "WHERE l.kind='orange' AND l.effect_group_id=? AND a.enabled=1 AND a.weight>0 "
            "ORDER BY e.equipment_id,l.affix_id", (effect_id,)
        ):
            pools.setdefault(category, []).append(item)
            affixes.add(affix)
        assert effect["legal_item_pools"] == pools
        assert effect["orange_affix_ids"] == sorted(affixes)
        assert effect["configured_legal_item_count"] == sum(map(len, pools.values()))
        assert effect["historical_orange_research_status"] == db.execute(
            "SELECT status FROM orange_research WHERE group_id=?", (effect_id,)
        ).fetchone()[0]
        incomplete = set()
        for slug, game_ids_json in db.execute("SELECT slug,game_ids_json FROM mechanics WHERE confidence IN (4,5)"):
            game_ids = json.loads(game_ids_json or "{}")
            if isinstance(game_ids, dict) and effect_id in game_ids.get("otherSkillGroups", []):
                incomplete.add(slug)
        assert set(effect["related_incomplete_findings"]) == incomplete
        assert effect["unknowns"] and "live activation frequency" in effect["unknowns"][-1]
        verified = effect["runtime_verified"]
        if verified is not None:
            assert verified["trigger"] and verified["application"] and verified["scope"]
            assert verified["evidence"] and verified["mechanic_slugs"]
            assert {entry["mechanic_slug"] for entry in verified["evidence"]} == set(verified["mechanic_slugs"])
            for entry in verified["evidence"]:
                assert db.execute("SELECT confidence FROM mechanics WHERE slug=?", (entry["mechanic_slug"],)).fetchone() == (1,)
                for ref in entry["native_references"]:
                    evidence = db.execute(
                        "SELECT e.source_pointer,s.sha256,e.details_json FROM evidence e "
                        "JOIN source_files s USING(source_file_id) WHERE e.evidence_id=?", (ref["evidence_id"],)
                    ).fetchone()
                    assert evidence and evidence[:2] == (ref["source_pointer"], ref["source_sha256"])
                    assert db.execute("SELECT 1 FROM mechanic_evidence me JOIN mechanics m USING(mechanic_id) "
                                      "WHERE m.slug=? AND me.evidence_id=?", (entry["mechanic_slug"], ref["evidence_id"])).fetchone()
                    assert json.loads(evidence[2])["file"] == ref["original_file"]
                    assert sha256(ROOT / ref["original_file"]) == ref["source_sha256"]
                    native_method = resolve_json_pointer(ROOT / ref["original_file"], ref["original_pointer"])
                    assert ref["function"] in {native_method["name"], native_method["class"] + "." + native_method["name"]}
    classifications = Counter()
    seen = set()
    allowed = {"confirmed_synergy", "conditional_synergy", "compatible_independent", "conflicting", "redundant_nonstacking", "unknown"}
    for relation in MATRIX["relationships"]:
        assert relation["id"] not in seen
        seen.add(relation["id"])
        assert relation["effect_id"] in effects
        assert relation["partner_kind"] in {"orange_effect", "hero_skill", "buff"}
        if relation["partner_kind"] == "orange_effect":
            assert relation["partner_id"] in effects
        elif relation["partner_kind"] == "buff":
            assert db.execute("SELECT 1 FROM buffs WHERE buff_id=?", (relation["partner_id"],)).fetchone()
        else:
            assert db.execute("SELECT 1 FROM skill_levels WHERE group_id=?", (relation["partner_id"],)).fetchone()
        assert relation["classification"] in allowed
        assert relation["activation_conditions"] and relation["scope"] and relation["stacking_behavior"] and relation["limitations"]
        assert relation["confidence_level"] in {"insufficient_combined_evidence", "archived_native_narrow", "composed_archived_native_routes"}
        assert relation["unresolved_questions"]
        assert relation["evidence"]
        if relation["classification"] == "unknown":
            assert relation["confidence_level"] == "insufficient_combined_evidence"
            assert relation["evidence_basis"] in {"incomplete_published_finding", "verified_individual_routes_only"}
            if relation["evidence_basis"] == "incomplete_published_finding":
                assert any(entry["confidence"] in (4, 5) for entry in relation["evidence"])
        for entry in relation["evidence"]:
            confidence = db.execute("SELECT confidence FROM mechanics WHERE slug=?", (entry["mechanic_slug"],)).fetchone()
            assert confidence == (entry["confidence"],)
            if relation["classification"] != "unknown":
                assert entry["confidence"] == 1
            evidence = db.execute("SELECT s.sha256 FROM evidence e JOIN source_files s USING(source_file_id) "
                                  "WHERE e.evidence_id=?", (entry["evidence_id"],)).fetchone()
            assert evidence == (entry["source_sha256"],)
            assert db.execute("SELECT 1 FROM mechanic_evidence me JOIN mechanics m USING(mechanic_id) "
                              "WHERE m.slug=? AND me.evidence_id=?", (entry["mechanic_slug"], entry["evidence_id"])).fetchone()
            assert sha256(ROOT / entry["source_file"]) == entry["source_sha256"]
            finding = resolve_json_pointer(ROOT / entry["source_file"], entry["source_pointer"])
            assert finding["id"] == entry["mechanic_slug"]
        classifications[relation["classification"]] += 1
    return len(effects), classifications


def check_unit_research(db: sqlite3.Connection) -> tuple[int, int, int, Counter, Counter]:
    """Compare the unit catalogue and narrow relationships to immutable sources."""
    for document in (UNIT, UNIT_SYNERGIES, UNIT_ORANGE):
        assert document["build_id"] == BUILD["build_id"]
        assert document["database_sha256"] == BUILD["database_sha256"]
    assert UNIT["installed_game_rechecked_in_cloud"] is False
    config = json.loads((ROOT / "research/config-tables.json").read_text(encoding="utf-8"))["tables"]
    indexed_units = {r[0]: r for r in db.execute("SELECT unit_id,name,category,element,enabled,weapon_types,evidence_id FROM units")}
    units = {u["unit_id"]: u for u in UNIT["units"]}
    assert len(units) == len(UNIT["units"]) == len(indexed_units) == 71
    all_links = set(db.execute("SELECT unit_id,skill_group_id,source_field FROM unit_skills"))
    exported_links = set()
    for unit_id, unit in units.items():
        row = indexed_units[unit_id]
        assert (unit["name"],unit["category"],unit["element"],unit["enabled"],unit["weapon_types"],unit["database_evidence_id"]) == (
            row[1],row[2],row[3],bool(row[4]),row[5],row[6])
        file_name,pointer = unit["config_pointer"].split("#",1)
        assert file_name == "research/config-tables.json"
        tokens = pointer.strip("/").split("/")
        assert tokens[:2] == ["tables","CharactorConfig"]
        raw = config["CharactorConfig"][int(tokens[2])]
        assert int(raw["HeroId"]) == unit_id and raw["Name"] == unit["configured_name"]
        for link in unit["skill_links"]:
            key = (unit_id,link["skill_group_id"],link["source_field"])
            assert key in all_links and key not in exported_links
            exported_links.add(key)
            exists = db.execute("SELECT 1 FROM skill_levels WHERE skill_table='SkillConfig' AND group_id=? LIMIT 1",
                                (link["skill_group_id"],)).fetchone() is not None
            assert link["definition_present"] == exists
    assert exported_links == all_links and len(all_links) == 374
    linked_groups = {x[1] for x in all_links}
    expected_rows = {r[0]: r for r in db.execute("SELECT row_id,group_id,skill_level,name,evidence_id,raw_json "
                                                  "FROM skill_levels WHERE skill_table='SkillConfig' AND group_id IN "
                                                  "(SELECT DISTINCT skill_group_id FROM unit_skills)")}
    rows = {s["skill_row_id"]: s for s in UNIT["skill_level_rows"]}
    assert len(rows) == len(UNIT["skill_level_rows"]) == len(expected_rows) == 633
    raw_fields = {"configured_actived_code":"Actived", "configured_act_logic_code":"Act_Logic",
                  "effect_type_raw":"EffectType", "effect_type2_raw":"EffectType2",
                  "configured_target_code":"Target", "target_type_raw":"TargetType", "target_element_raw":"TargetElement",
                  "trigger_condition_raw":"TriggerCondition", "condition_param_raw":"ConditionParam", "cooldown_raw":"CD",
                  "initial_cooldown_raw":"InitCD", "mana_cost_raw":"CostMp", "mana_cost_percent_raw":"CostMpPercent",
                  "radius_raw":"Radius", "summon_num_raw":"SummonNum", "summon_id_raw":"SummonerId",
                  "bullet_id_raw":"BulletIId"}
    for row_id, skill in rows.items():
        source = expected_rows[row_id]
        assert (skill["skill_group_id"],skill["level"],skill["name"],skill["database_evidence_id"]) == source[1:5]
        file_name,pointer = skill["config_pointer"].split("#",1)
        assert file_name == "research/config-tables.json"
        tokens = pointer.strip("/").split("/")
        assert tokens[:2] == ["tables","SkillConfig"]
        original = config["SkillConfig"][int(tokens[2])]
        assert (int(original["Id"]),original["GroupId"],original["SkillLevel"]) == (row_id,source[1],source[2])
        assert (skill["configured_name"],skill["description_config_only"]) == (original["Name"],original["Desc"])
        raw = json.loads(source[5])
        for field,config_field in raw_fields.items():
            assert skill[field] == raw[config_field]
        assert skill["configured_kind_hint"] == {0:"normal_attack_like",1:"active_like",2:"passive_like",3:"special_like"}.get(raw["Actived"],"unknown")
        assert skill["other_effect_types_raw"] == [raw[k] for k in ("OtherEffectType","OtherEffectType2","OtherEffectType3","OtherEffectType4")]
        parameters = [dict(field=p[0],raw=p[1],unit=p[2],normalized_value=p[3],normalized_unit=p[4])
                      for p in db.execute("SELECT field,raw_value,unit_raw,normalized_value,normalized_unit "
                                          "FROM skill_parameters WHERE skill_table='SkillConfig' AND row_id=? ORDER BY field",(row_id,))
                      if p[1] not in ("",None)]
        assert skill["parameters"] == parameters
    groups = {g["skill_group_id"]: g for g in UNIT["linked_skill_groups"]}
    assert len(groups) == len(UNIT["linked_skill_groups"]) == len(linked_groups) == 189
    assert groups.keys() == linked_groups
    native_count = 0
    for group_id,group in groups.items():
        group_rows = [r for r in rows.values() if r["skill_group_id"]==group_id]
        assert group["level_row_ids"] == [r["skill_row_id"] for r in sorted(group_rows,key=lambda r:(r["level"],r["skill_row_id"]))]
        assert group["unit_ids"] == sorted({u for u,g,_ in all_links if g==group_id})
        assert group["unknowns"]
        expected_changes = []
        ordered = sorted(group_rows,key=lambda r:(r["level"],r["skill_row_id"]))
        comparison_fields = ("description_config_only","configured_actived_code","configured_act_logic_code",
                             "effect_type_raw","effect_type2_raw","other_effect_types_raw",
                             "configured_target_code","target_type_raw","target_element_raw","trigger_condition_raw",
                             "condition_param_raw","cooldown_raw","initial_cooldown_raw","mana_cost_raw",
                             "mana_cost_percent_raw","radius_raw","summon_num_raw","summon_id_raw","bullet_id_raw")
        for before,after in zip(ordered,ordered[1:]):
            changes = {field:[before[field],after[field]] for field in comparison_fields if before[field]!=after[field]}
            before_params = {p["field"]:p["raw"] for p in before["parameters"]}
            after_params = {p["field"]:p["raw"] for p in after["parameters"]}
            for field in sorted(before_params.keys() | after_params.keys()):
                if before_params.get(field,"") != after_params.get(field,""):
                    changes[field] = [before_params.get(field,""),after_params.get(field,"")]
            if changes:
                expected_changes.append(dict(from_level=before["level"],to_level=after["level"],raw_changes=changes))
        assert group["configured_level_changes"] == expected_changes
        route = group["bounded_native_route"]
        if route:
            native_count += 1
            assert group_rows and route["event_kind"] and route["bounded_rule"] and route["evidence"]
            assert len(route["evidence"]) == len(route["conditions"]) == len(route["limitations"])
            for ref in route["evidence"]:
                check_mechanic_reference(db,ref)
                assert ref["confidence"] == 1
                ids = json.loads(db.execute("SELECT game_ids_json FROM mechanics WHERE slug=?",(ref["mechanic_slug"],)).fetchone()[0])
                assert group_id in ids.get("skillGroups",[])
        incomplete = {r[0] for r in db.execute("SELECT slug,game_ids_json FROM mechanics WHERE confidence IN (4,5)")
                      if isinstance((ids:=json.loads(r[1] or "{}")),dict) and group_id in ids.get("skillGroups",[])}
        assert {r["mechanic_slug"] for r in group["related_incomplete_findings"]} == incomplete
        for ref in group["related_incomplete_findings"]:check_mechanic_reference(db,ref)
    table_counts = dict(db.execute("SELECT skill_table,count(*) FROM skill_levels GROUP BY skill_table"))
    assert UNIT["global_skill_level_counts"] == dict(skill_config=table_counts["SkillConfig"],
        linked_skill_config=len(rows),unlinked_skill_config=table_counts["SkillConfig"]-len(rows),
        other_skill_config=table_counts["OtherSkillConfig"],total=sum(table_counts.values()))
    unit_classes = Counter()
    seen = set()
    for relation in UNIT_SYNERGIES["relationships"]:
        assert relation["id"] not in seen
        seen.add(relation["id"])
        assert relation["source_unit_id"] in units and relation["recipient_unit_id"] in units
        assert (relation["source_unit_id"],relation["source_skill_group_id"]) in {(u,g) for u,g,_ in all_links}
        assert (relation["recipient_unit_id"],relation["recipient_skill_group_id"]) in {(u,g) for u,g,_ in all_links}
        assert relation["activation_conditions"] and relation["scope"] and relation["stacking_behavior"] and relation["limitations"]
        for ref in relation["evidence"]:check_mechanic_reference(db,ref)
        unit_classes[relation["classification"]] += 1
    source_relations = {r["id"]:r for r in MATRIX["relationships"] if r["partner_kind"]=="hero_skill"}
    assert len(source_relations) == len(UNIT_ORANGE["relationships"])
    orange_classes = Counter()
    for item in UNIT_ORANGE["relationships"]:
        source = source_relations.pop(item["orange_matrix_relation_id"])
        assert (item["orange_effect_id"],item["skill_group_id"],item["classification"]) == (
            source["effect_id"],source["partner_id"],source["classification"])
        assert (item["unit_id"],item["skill_group_id"]) in {(u,g) for u,g,_ in all_links}
        for field in ("activation_conditions","scope","stacking_behavior","evidence","confidence_level","limitations","unresolved_questions"):
            assert item[field] == source[field]
        orange_classes[item["classification"]] += 1
    assert not source_relations
    return len(units),len(all_links),native_count,unit_classes,orange_classes


def check_mechanic_reference(db: sqlite3.Connection, ref: dict) -> None:
    row = db.execute("SELECT m.confidence,m.evidence_id,e.source_pointer,s.sha256 FROM mechanics m "
                     "JOIN evidence e ON e.evidence_id=m.evidence_id JOIN source_files s USING(source_file_id) "
                     "WHERE m.slug=?",(ref["mechanic_slug"],)).fetchone()
    assert row == (ref["confidence"],ref["evidence_id"],ref["source_pointer"],ref["source_sha256"])
    assert sha256(ROOT/ref["source_file"]) == ref["source_sha256"]
    finding = resolve_json_pointer(ROOT/ref["source_file"],ref["source_pointer"])
    assert finding["id"] == ref["mechanic_slug"]


def check_status_research(db: sqlite3.Connection) -> tuple[int,int,int,Counter]:
    """Verify the 138-row status index, native pointers and bounded arithmetic."""
    for document in (STATUS,STATUS_INTERACTIONS):
        assert document["build_id"] == BUILD["build_id"]
        assert document["database_sha256"] == BUILD["database_sha256"]
    assert STATUS["installed_game_rechecked_in_cloud"] is False
    config = json.loads((ROOT/"research/config-tables.json").read_text(encoding="utf-8"))["tables"]["BuffConfig"]
    source_rows = {r[0]:r for r in db.execute("SELECT buff_row_key,buff_id,name,raw_json,evidence_id FROM buffs")}
    rows = {r["buff_row_key"]:r for r in STATUS["configured_buffs"]}
    assert len(rows)==len(STATUS["configured_buffs"])==len(source_rows)==len(config)==138
    buff_ids = {r["buff_id"] for r in rows.values()}
    assert len(buff_ids)==137
    assert sum(r["buff_id"]==10320103 for r in rows.values())==2
    assert sum(bool(r["config"]["is_debuff"]) for r in rows.values())==17
    assert sum(any(e["confidence"]==1 for e in r["related_findings"]) for r in rows.values())==7
    fields={"is_debuff":"IsDebuff","buff_tag_raw":"BuffTag","buff_type_raw":"BuffType",
            "stack_type_raw":"StackType","max_stacks_raw":"MaxStacks","base_duration_raw":"BaseDuration",
            "effect_type_raw":"Effect1_Type","effect_attr_raw":"Effect1_Attr",
            "effect_mod_type_raw":"Effect1_ModType","effect_value_raw":"Effect1_Value",
            "effect_interval_raw":"Effect1_Interval","end_buff_raw":"EndBuff","buffstring_raw":"Buffstring"}
    for key,record in rows.items():
        buff_id,name,raw_text,evidence_id=source_rows[key][1:]
        assert (record["buff_id"],record["name"],record["database_evidence_id"])==(buff_id,name,evidence_id)
        path,pointer=record["config_pointer"].split("#",1)
        assert path=="research/config-tables.json" and pointer.startswith("/tables/BuffConfig/")
        original=config[int(pointer.rsplit("/",1)[1])]
        raw=json.loads(raw_text)
        assert (int(original["BuffID"]),original["BuffNameLocKey"],original["BuffName"],original["BuffDesc"]) == (
            buff_id,raw["BuffNameLocKey"],record["configured_name"],record["description_config_only"])
        for field,source_field in fields.items():
            assert record["config"][field]==raw[source_field]
        expected=set()
        for slug,ids_text in db.execute("SELECT slug,game_ids_json FROM mechanics"):
            ids=json.loads(ids_text or "{}")
            if isinstance(ids,dict) and buff_id in ids.get("buffIds",[]):expected.add(slug)
            elif isinstance(ids,list) and slug.startswith(("status.","poison.")) and buff_id in ids:expected.add(slug)
        assert {r["mechanic_slug"] for r in record["related_findings"]}==expected
        for finding in record["related_findings"]:check_mechanic_reference(db,finding)
        assert record["unknowns"] and record["runtime_status"]=="configuration_only_unless_bounded_finding_cited"
    runtime={r["buff_id"]:r for r in STATUS["runtime_generated_buffs"]}
    assert runtime.keys()=={10180101,10180102,10180103}
    for buff_id,record in runtime.items():
        assert not db.execute("SELECT 1 FROM buffs WHERE buff_id=?",(buff_id,)).fetchone()
        assert record["skill_level"]==buff_id-10180100
        assert record["configured_duration_seconds"]==(3 if buff_id==10180101 else 5)
        assert record["config_row_present"] is False and record["producer_skill_group_id"]==101801
        assert {e["mechanic_slug"] for e in record["evidence"]}=={"SYN-034"}
        for e in record["evidence"]:check_mechanic_reference(db,e)
    slugs=set()
    for rule in STATUS["verified_lifecycle_rules"]:
        slug=rule["mechanic_slug"]
        assert slug not in slugs
        slugs.add(slug)
        m=db.execute("SELECT confidence,rule,formula,conditions_json,limitations_json FROM mechanics WHERE slug=?",(slug,)).fetchone()
        assert m and m[0]==1
        assert (rule["rule"],rule["formula"],rule["conditions"],rule["limitations"]) == (
            m[1],m[2],json.loads(m[3] or "[]"),json.loads(m[4] or "[]"))
        assert rule["confidence"]=="archived_native_narrow" and rule["stage"] and rule["native_references"]
        check_mechanic_reference(db,rule["evidence"])
        for n in rule["native_references"]:
            assert sha256(ROOT/n["file"])==n["source_sha256"]
            method=resolve_json_pointer(ROOT/n["file"],n["pointer"])
            assert method["rva"]==n["rva"]
            assert n["function"] in {method["name"],method["class"]+"."+method["name"]}
    assert len(slugs)==14
    expected_caps={100003:(10,10),100006:(10,15),100007:(15,20),100008:(15,9999)}
    assert {r["buff_id"] for r in STATUS["managed_cap_examples"]}==expected_caps.keys()
    for c in STATUS["managed_cap_examples"]:
        bid=c["buff_id"]
        base,baseline=expected_caps[bid]
        maximum=next(r["config"]["max_stacks_raw"] for r in rows.values() if r["buff_id"]==bid)
        assert (c["code_base"],c["default_table_baseline"],c["configured_max_stacks"])==(base,baseline,maximum)
        assert c["illustrative_cap_at_dynamic_bonus_zero"]==base+max(0,maximum-baseline)
        assert c["formula"]==db.execute("SELECT formula FROM mechanics WHERE slug=?",(f"status.cap.{bid}",)).fetchone()[0]
        limits=db.execute("SELECT limitations_json FROM mechanics WHERE slug=?",(f"status.cap.{bid}",)).fetchone()[0]
        assert f"baseline for {bid} is {baseline}" in limits and f"hard-coded base is {base}" in limits
        check_mechanic_reference(db,c["evidence"])
    # Check only the documented pre-source-bonus examples, not complete tick damage.
    maximum,current=1000.0,400.0
    assert math.isclose(max(1,maximum)*0.002,2)
    assert math.isclose(min(max(0,max(1,maximum)-max(0,current)),0.5*max(1,maximum))*0.005,2.5)
    assert math.isclose(max(0,current)*0.002,0.8)
    assert math.isclose(1.3*1.3,1.69)
    interactions=STATUS_INTERACTIONS["relationships"]
    assert len({r["id"] for r in interactions})==len(interactions)==13
    categories=Counter()
    for r in interactions:
        assert r["buff_id"] in buff_ids or r["buff_id"] in runtime
        assert r["classification"] in {"compatible_independent","conditional_synergy","conditional_activation",
                                        "conditional_replacement","conditional_addition","conflicting","unknown"}
        kind=r["partner_kind"]
        if kind=="buff":assert r["partner_id"] in buff_ids
        elif kind=="orange_effect":assert r["partner_id"] in {x["effect_id"] for x in ORANGE["effects"]}
        elif kind=="orange_effect_pair":assert set(r["partner_id"]) <= {x["effect_id"] for x in ORANGE["effects"]}
        elif kind=="unit_skill":assert r["partner_id"] in {x["skill_group_id"] for x in UNIT["linked_skill_groups"]}
        elif kind=="unit_skill_group":assert set(r["partner_id"]) <= {x["skill_group_id"] for x in UNIT["linked_skill_groups"]}
        else:assert kind=="talent" and db.execute("SELECT 1 FROM talents WHERE talent_id=?",(r["partner_id"],)).fetchone()
        assert r["activation_conditions"] and r["scope"] and r["stacking_behavior"] and r["limitations"]
        assert r["evidence"]
        if r["classification"]=="unknown":assert r["confidence_level"]=="insufficient_combined_evidence"
        else:assert all(e["confidence"]==1 for e in r["evidence"])
        for e in r["evidence"]:check_mechanic_reference(db,e)
        if r["prior_relation_id"]:
            prior=next(x for x in MATRIX["relationships"] if x["id"]==r["prior_relation_id"])
            assert r["classification"]==prior["classification"]
        categories[r["classification"]]+=1
    return len(rows),len(runtime),len(slugs),categories


def check_casting_research(db: sqlite3.Connection) -> tuple[int,int,int,Counter]:
    """Check cast and Mana boundaries against existing published evidence."""
    for document in (CASTING,CASTING_INTERACTIONS):
        assert document["build_id"]==BUILD["build_id"]
        assert document["database_sha256"]==BUILD["database_sha256"]
    assert CASTING["installed_game_rechecked_in_cloud"] is False
    coverage=CASTING["configured_coverage"]
    skill_rows=UNIT["skill_level_rows"]
    groups=UNIT["linked_skill_groups"]
    assert (coverage["units"],coverage["unit_skill_links"],coverage["distinct_linked_groups"],
            coverage["defined_linked_groups"],coverage["linked_skill_level_rows"],coverage["all_skill_level_rows"]) == (
            len(UNIT["units"]),sum(len(u["skill_links"]) for u in UNIT["units"]),len(groups),
            sum(bool(g["level_row_ids"]) for g in groups),len(skill_rows),
            UNIT["global_skill_level_counts"]["total"])
    for field,key in (("cooldown_raw","positive_cooldown_raw"),("initial_cooldown_raw","positive_initial_cooldown_raw"),
                      ("mana_cost_raw","positive_mana_cost_raw"),("mana_cost_percent_raw","positive_mana_cost_percent_raw")):
        positive=[r for r in skill_rows if isinstance(r[field],(int,float)) and r[field]>0]
        assert coverage[key]==dict(level_rows=len(positive),distinct_linked_groups=len({r["skill_group_id"] for r in positive}))
    assert coverage["configured_kind_hint_rows"]==dict(Counter(r["configured_kind_hint"] for r in skill_rows))
    known_groups={g["skill_group_id"] for g in groups}
    assert set(coverage["linked_skill_groups_with_bounded_cast_or_cooldown_boundary"]) <= known_groups
    assert coverage["fixed_guard_only_group_ids"]==[300501]
    assert "300501" in db.execute("SELECT limitations_json FROM mechanics WHERE slug='SYN-030'").fetchone()[0]
    slugs=set()
    for rule in CASTING["bounded_native_rules"]:
        slug=rule["mechanic_slug"]
        assert slug not in slugs
        slugs.add(slug)
        m=db.execute("SELECT confidence,rule,formula,conditions_json,limitations_json FROM mechanics WHERE slug=?",(slug,)).fetchone()
        assert m and m[0]==1
        assert (rule["rule"],rule["formula"],rule["conditions"],rule["limitations"]) == (
            m[1],m[2],json.loads(m[3] or "[]"),json.loads(m[4] or "[]"))
        assert rule["confidence"]=="archived_native_narrow" and rule["stage"] and rule["native_references"]
        check_mechanic_reference(db,rule["evidence"])
        for n in rule["native_references"]:
            assert sha256(ROOT/n["file"])==n["source_sha256"]
            method=resolve_json_pointer(ROOT/n["file"],n["pointer"])
            assert method["rva"]==n["rva"]
            assert n["function"] in {method["name"],method["class"]+"."+method["name"]}
    assert len(slugs)==len(CASTING["bounded_native_rules"])==21
    incomplete=set()
    for item in CASTING["incomplete_or_unknown_boundaries"]:
        slug=item["mechanic_slug"]
        assert slug not in incomplete
        incomplete.add(slug)
        m=db.execute("SELECT confidence,rule,limitations_json FROM mechanics WHERE slug=?",(slug,)).fetchone()
        assert m and m[0] in (4,5)
        assert (item["confidence"],item["rule"],item["limitations"])==(m[0],m[1],json.loads(m[2] or "[]"))
        check_mechanic_reference(db,item["evidence"])
    assert len(incomplete)==5
    examples={e["id"]:e for e in CASTING["worked_examples"]}
    assert len(examples)==len(CASTING["worked_examples"])==7
    assert math.isclose(examples["CAST-EX-01"]["result_seconds"],45*max(.2,1-90/100))
    assert math.isclose(examples["CAST-EX-02"]["result_seconds"],max(0,8-6))
    assert math.isclose(examples["CAST-EX-03"]["result_seconds_removed"],max(0,1)*.35)
    assert math.isclose(examples["CAST-EX-04"]["result_seconds"],20*max(0,1-max(0,30)/100))
    assert math.isclose(examples["CAST-EX-05"]["result_max_mp"],max(1,1000*(1+10/100)+50))
    assert math.isclose(examples["CAST-EX-06"]["result_mp_per_second"],max(0,1+20/100+1000*min(max(.5,0),10)/100))
    assert math.isclose(examples["CAST-EX-07"]["accumulator_increment"],250/1000)
    for example in examples.values():
        assert example["limitation"] and example["evidence"]
        for e in example["evidence"]:check_mechanic_reference(db,e)
    assert len({d["id"] for d in CASTING["derived_cross_system_rules"]})==3
    for deduction in CASTING["derived_cross_system_rules"]:
        assert deduction["rule"] and deduction["conditions"] and deduction["limitations"]
        assert set(deduction["from_mechanic_slugs"]) <= slugs | incomplete
    relations=CASTING_INTERACTIONS["relationships"]
    assert len({r["id"] for r in relations})==len(relations)==15
    orange_ids={r["effect_id"] for r in ORANGE["effects"]}
    classifications=Counter()
    for relation in relations:
        assert relation["activation_conditions"] and relation["scope"] and relation["stacking_or_ordering"] and relation["limitations"]
        for participant in (relation["left"],relation["right"]):
            kind=participant["kind"]
            if kind=="unit_skill":assert participant["id"] in known_groups
            elif kind=="orange_effect":assert participant["id"] in orange_ids
            else:assert kind in {"ordinary_ultimate_duration","ordinary_cooldown_helper","passive_ultimate_cast",
                                 "castle_resource","passive_regen","same_volley_attack","equipment_restore","basic_attack_restoration"}
        for e in relation["evidence"]:check_mechanic_reference(db,e)
        if relation["classification"]=="supported_incomplete":
            assert relation["confidence_level"]=="supported_incomplete"
            assert any(e["confidence"]==4 for e in relation["evidence"])
        elif relation["classification"]=="unknown":assert relation["confidence_level"]=="insufficient_combined_evidence"
        else:assert all(e["confidence"]==1 for e in relation["evidence"])
        if relation["prior_relation_id"]:
            prior=next(r for r in MATRIX["relationships"] if r["id"]==relation["prior_relation_id"])
            assert relation["classification"]==prior["classification"]
            assert {relation["left"]["id"],relation["right"]["id"]}=={prior["effect_id"],prior["partner_id"]}
        classifications[relation["classification"]]+=1
    return len(skill_rows),len(slugs),len(incomplete),classifications


def check_enemy_reward_research(db: sqlite3.Connection) -> tuple[int,int,int,Counter]:
    """Validate the public enemy catalogue and bounded archived reward evidence."""
    for document in (ENEMY_REWARDS,ENEMY_INTERACTIONS):
        assert document["build_id"]==BUILD["build_id"]
        assert document["database_sha256"]==BUILD["database_sha256"]
    assert ENEMY_REWARDS["installed_game_rechecked_in_cloud"] is False
    assert ENEMY_REWARDS["assembly_sha256"]==WAVE_EVIDENCE["assembly_sha256"]==BUILD["critical_hashes"]["GameAssembly.dll"]
    assert ENEMY_REWARDS["metadata_sha256"]==WAVE_EVIDENCE["metadata_sha256"]==BUILD["critical_hashes"]["Legend of Defenders_Data/il2cpp_data/Metadata/global-metadata.dat"]
    catalogue=ENEMY_REWARDS["enemy_catalog"]
    assert len(catalogue)==len({e["id"] for e in catalogue})==101
    actual={r[0]:(r[1],json.loads(r[2])) for r in db.execute("SELECT numeric_id,row_key,raw_json FROM config_rows WHERE table_name='MonsterConfig'")}
    assert set(actual)=={e["id"] for e in catalogue}
    for enemy in catalogue:
        key,raw=actual[enemy["id"]]
        assert enemy==dict(id=raw["Id"],name=raw["MonsterName"],monster_type_raw=raw["MonsterType"],
                           configured_rarity=raw["MonsterRare"],configured_boss_flag=raw["isBoss"],
                           configured_tower_flag=raw["isTower"],base_gold=raw["BaseGold"],
                           increase_gold=raw["IncreaseGold"],base_exp=raw["BaseExp"],
                           increase_exp=raw["IncreaseExp"],config_row_key=key)
    cov=ENEMY_REWARDS["configured_coverage"]
    assert cov["enemy_rows"]==101
    for name in ("monster_type_raw","configured_rarity","configured_boss_flag","configured_tower_flag"):
        assert cov[name]==dict(sorted(Counter(str(e[name]) for e in catalogue).items()))
    assert cov["rarity_boss_pairs"]=={f"{a}/{b}":sum(e["configured_rarity"]==a and e["configured_boss_flag"]==b for e in catalogue)
                                         for a,b in ((1,0),(1,1),(3,1))}
    assert cov["base_gold_zero"]==sum(e["base_gold"]==0 for e in catalogue)
    assert cov["base_exp_zero"]==sum(e["base_exp"]==0 for e in catalogue)
    for table,key,fields in (("OtherverseDungeonConfig","otherverse",("Boss","PowRate","BossAttri","ShowReward","DropGroupId")),
                             ("CowStageConfig","cowstage",("HPRate","AttackRate","MonsterDrop"))):
        actual_rows={r[0]:(r[1],json.loads(r[2])) for r in db.execute("SELECT numeric_id,row_key,raw_json FROM config_rows WHERE table_name=?",(table,))}
        stored=ENEMY_REWARDS["mode_catalog"][key]
        assert len(stored)==len(actual_rows)==cov[key+"_rows"]==15
        for row in stored:
            source_key,raw=actual_rows[row["id"]]
            assert row["config_row_key"]==source_key
            assert list(row.values())[1:-1]==[raw[f] for f in fields]
    assert cov["mainline_rows"]==db.execute("SELECT count(*) FROM config_rows WHERE table_name='MainLevelConfig'").fetchone()[0]==985
    for site in ENEMY_REWARDS["archived_wave_native_sites"]:
        archived=resolve_json_pointer(ROOT/"research/mechanics-atlas/ENEMY_WAVE_EVIDENCE.json",site["pointer"])
        assert (site["method"],site["method_rva"],site["rva"],site["bytes"])==(archived["method"],archived["method_rva"],archived["rva"],archived["bytes"])
    assert len(ENEMY_REWARDS["archived_wave_native_sites"])>=20
    gold_methods=ENEMY_REWARDS["archived_gold_bonus_methods"]
    assert {r["pointer"] for r in gold_methods}=={"/183","/310","/372"}
    for site in gold_methods:
        assert sha256(ROOT/"research/native-functions.json")==site["source_sha256"]
        method=resolve_json_pointer(ROOT/"research/native-functions.json",site["pointer"])
        assert (site["method"],site["rva"])==(method["class"]+"."+method["name"],method["rva"])
        assert set(site["sites"]) <= {instruction["rva"] for instruction in method["instructions"]}
        assert db.execute("SELECT source_pointer,checked_instruction_count,mismatched_instruction_count FROM native_methods "
                          "WHERE qualified_name=? AND rva=?",(site["method"],site["rva"])).fetchone()==(
                              site["pointer"],len(method["instructions"]),0)
    rules=ENEMY_REWARDS["existing_mechanic_boundaries"]
    assert len(rules)==len({r["mechanic_slug"] for r in rules})==17
    for rule in rules:
        record=db.execute("SELECT confidence,rule,formula,conditions_json,limitations_json FROM mechanics WHERE slug=?",(rule["mechanic_slug"],)).fetchone()
        assert record is not None
        assert (rule["confidence"],rule["rule"],rule["formula"],rule["conditions"],rule["limitations"])==(
            record[0],record[1],record[2],json.loads(record[3] or "[]"),json.loads(record[4] or "[]"))
        ref=rule["evidence"]
        source=db.execute("SELECT m.confidence,m.evidence_id,e.source_pointer,s.sha256,s.logical_name FROM mechanics m "
                          "JOIN evidence e ON e.evidence_id=m.evidence_id JOIN source_files s USING(source_file_id) WHERE m.slug=?",(rule["mechanic_slug"],)).fetchone()
        assert source[:4]==(ref["confidence"],ref["evidence_id"],ref["source_pointer"],ref["source_sha256"])
        assert ref["source_file"]==source[4].removeprefix("workspace/")
        assert ref["published_source_available"]==(ROOT/ref["source_file"]).is_file()
        if ref["published_source_available"]:check_mechanic_reference(db,ref)
        else:assert ref["source_file"]=="research/reward-terminal-20261110/findings.json"
    f32=lambda value:struct.unpack("<f",struct.pack("<f",value))[0]
    def drop(enemy,stage,kind):
        rate=.26 if kind=="gold" else .25
        return max(0,math.floor(f32(enemy["base_"+kind]+rate*(max(1,stage)-1)*enemy["increase_"+kind])))
    assert ENEMY_REWARDS["base_reward_formulas"]["successful_config_branch_only"] is True
    for example in ENEMY_REWARDS["worked_examples"]:
        if example["id"]=="ENEMY-EX-04":
            rate=lambda p:max(0,p)/(100+max(0,p))
            assert math.isclose(example["post_mitigation"],example["raw_damage"]*(1-rate(example["general_points"]))*(1-rate(example["elite_points"])))
            assert example["ranged_points"]!=example["elite_points"]
            continue
        enemy=next(e for e in catalogue if e["id"]==example["enemy_id"])
        assert (example["base_gold"],example["base_exp"])==(drop(enemy,example["stage_power"],"gold"),drop(enemy,example["stage_power"],"exp"))
        assert example["scope"]
    assert len(ENEMY_REWARDS["worked_examples"])==4
    assert len(ENEMY_REWARDS["unresolved_questions"])>=8
    for candidate in ENEMY_REWARDS["configuration_candidates"]:
        if candidate["kind"]=="unit_skill":
            skill_rows=sorted((json.loads(r[0]) for r in db.execute("SELECT raw_json FROM config_rows WHERE table_name='SkillConfig' AND json_extract(raw_json,'$.GroupId')=?",(candidate["group_id"],))),key=lambda r:r["SkillLevel"])
            assert [int(r["Id"]) for r in skill_rows]==candidate["config_row_ids"]
            if candidate["group_id"] in (100801,100901):
                assert [r["OtherEffectParam"] for r in skill_rows]==["3000","5000","6000"]
                assert [r["OtherEffectParam2"] for r in skill_rows]==["500","1000","1500"]
                assert all((r["OtherEffectType"],r["OtherEffectType2"])==("毫秒","千分比") for r in skill_rows)
        elif candidate["kind"]=="buff":
            for i in range(candidate["buff_id_range"][0],candidate["buff_id_range"][1]+1):
                buff=db.execute("SELECT raw_json FROM buffs WHERE buff_id=?",(i,)).fetchone()
                assert buff
                raw=json.loads(buff[0])
                assert (raw["Effect1_Attr"],raw["BaseDuration"],int(raw["Effect1_Value"]))==("GoldGain",15,75*(i-40001000))
        else:
            assert candidate["kind"]=="orange_effect_catalog"
            assert candidate["count"]==len(ORANGE["effects"])==98
            assert set(candidate["on_kill_effect_ids"]) <= {e["effect_id"] for e in ORANGE["effects"]}
        assert candidate["runtime_reward_link"]=="unknown"
    classes=Counter()
    relations=ENEMY_INTERACTIONS["relationships"]
    assert len(relations)==len({r["id"] for r in relations})==14
    for relation in relations:
        assert relation["activation_conditions"] and relation["limitations"] and relation["statement"]
        assert relation["left"] and relation["right"]
        for ref in relation["evidence"]:
            matching=next(r["evidence"] for r in rules if r["mechanic_slug"]==ref["mechanic_slug"])
            assert ref==matching
        if relation["id"]=="ENEMY-REL-14":
            assert set(relation["archived_native_method_pointers"])=={m["pointer"] for m in gold_methods}
        if relation["classification"]=="unknown":assert relation["limitations"]
        classes[relation["classification"]]+=1
    return len(catalogue),len(rules),len(relations),classes


def check_skill_orange_deep_dive(db: sqlite3.Connection) -> tuple[int,int,Counter]:
    """Verify newly joined routes without promoting old unknowns globally."""
    for document in (SKILL_ORANGE_CHAINS,SKILL_ORANGE_FINDINGS):
        assert document["build_id"]==BUILD["build_id"]
        assert document["database_sha256"]==BUILD["database_sha256"]
        assert document["assembly_sha256"]==BUILD["critical_hashes"]["GameAssembly.dll"]
        assert document["metadata_sha256"]==BUILD["critical_hashes"]["Legend of Defenders_Data/il2cpp_data/Metadata/global-metadata.dat"]
        assert document["installed_game_rechecked_in_cloud"] is False
    before=SKILL_ORANGE_CHAINS["before_coverage"]
    assert before==dict(orange_effects_catalogued=len(ORANGE["effects"]),
                        orange_effects_with_bounded_route=sum(bool(e["runtime_verified"]) for e in ORANGE["effects"]),
                        defined_linked_unit_skill_groups=sum(bool(g["level_row_ids"]) for g in UNIT["linked_skill_groups"]),
                        linked_groups_with_bounded_route=sum(bool(g["bounded_native_route"]) for g in UNIT["linked_skill_groups"]),
                        prior_orange_relations=len(MATRIX["relationships"]),prior_unit_orange_relations=len(UNIT_ORANGE["relationships"]))
    effects={e["effect_id"] for e in ORANGE["effects"]}
    units={u["unit_id"]:u for u in UNIT["units"]}
    groups={g["skill_group_id"]:g for g in UNIT["linked_skill_groups"]}
    candidates=SKILL_ORANGE_CHAINS["candidates"]
    chains=SKILL_ORANGE_CHAINS["chains"]
    assert len(candidates)==len({c["id"] for c in candidates})==14
    assert len(chains)==len({c["id"] for c in chains})==5
    by_id={c["id"]:c for c in chains}
    for candidate in candidates:
        assert candidate["orange_effect_ids"] and set(candidate["orange_effect_ids"])<=effects
        if candidate["unit_id"] is not None:
            assert candidate["unit_id"] in units
        if candidate["skill_group_id"] is not None:
            assert candidate["skill_group_id"] in groups
            assert candidate["unit_id"] in groups[candidate["skill_group_id"]]["unit_ids"]
        if candidate["result_chain_id"] is not None:
            assert candidate["result_chain_id"] in by_id and candidate["missing_condition"] is None
        else:assert candidate["missing_condition"] and candidate["classification"]=="unknown_or_prior_only"
    cited_sites={}
    classes=Counter()
    for chain in chains:
        assert chain["new_conclusion"] is True and chain["classification"]=="conditional_synergy"
        assert chain["sequence"] and chain["limits"] and chain["native"] and chain["mechanics"]
        assert set(chain["orange_effect_ids"])<=effects
        if chain["skill_group_id"] is not None:
            assert chain["unit_id"] in groups[chain["skill_group_id"]]["unit_ids"]
        if chain["previous_relation_id"]:
            prior=next(r for r in MATRIX["relationships"] if r["id"]==chain["previous_relation_id"])
            assert prior["classification"]=="unknown"
            assert {prior["effect_id"],prior["partner_id"]}==set(chain["orange_effect_ids"])
        for ref in chain["mechanics"]:
            assert ref["confidence"]==1
            check_mechanic_reference(db,ref)
        for ref in chain["native"]:
            path=ROOT/ref["file"]
            assert ref["file"] in ("research/native-functions.json","research/skills-synergies/native-offline.json")
            assert sha256(path)==ref["source_sha256"]
            method=resolve_json_pointer(path,ref["pointer"])
            assert (ref["method"],ref["rva"])==(method["class"]+"."+method["name"],method["rva"])
            lookup={site["rva"]:site for site in method["instructions"]}
            assert ref["sites"]
            for site in ref["sites"]:
                original=lookup[site["rva"]]
                assert (site["asm"],site["target"])==(original["asm"],original.get("target"))
                cited_sites[site["rva"]]=site
            if ref["file"]=="research/native-functions.json":
                assert db.execute("SELECT source_pointer,checked_instruction_count,mismatched_instruction_count FROM native_methods "
                                  "WHERE qualified_name=? AND rva=?",(ref["method"],ref["rva"])).fetchone()==(
                                      ref["pointer"],len(method["instructions"]),0)
        classes[chain["classification"]]+=1
    expected_calls={"0x987c8e":"0x9009d0","0x987cb2":"0x507000","0x900a54":"0x96be80",
                    "0x96bfac":"0x96d160","0x96c807":"0x972d60","0x96c815":"0x971bf0",
                    "0x96d3bd":"0x55fe60","0x87f63b":"0x8fd880","0x87f7eb":"0x5c73a0",
                    "0x5c7804":"0x5d6bb0","0x87cb0b":"0x5c73a0","0x5c7842":"0x5bfb90","0x5c0067":"0x8fde90"}
    assert all(cited_sites[site]["target"]==target for site,target in expected_calls.items())
    assert cited_sites["0x900a3f"]["asm"]=="mov byte ptr [rsp + 0x28], 0"
    assert cited_sites["0x96c7dd"]["target"]=="0x96c81a"
    findings=SKILL_ORANGE_FINDINGS
    assert findings["new_conclusion_count"]==len(chains)==len(findings["new_conditional_conclusions"])
    assert findings["candidate_count"]==len(candidates)
    assert findings["unknown_or_prior_only_candidate_ids"]==[c["id"] for c in candidates if c["result_chain_id"] is None]
    assert findings["after_coverage"]==dict(orange_effects_catalogued=98,orange_effects_with_bounded_route=16,
        defined_linked_unit_skill_groups=187,linked_groups_with_bounded_route=9,
        prior_orange_relations_preserved=26,prior_unit_orange_relations_preserved=13,new_targeted_conditional_compositions=5)
    for finding in findings["new_conditional_conclusions"]:
        chain=by_id[finding["chain_id"]]
        for key in ("classification","title","unit_id","skill_group_id","orange_effect_ids","previous_relation_id"):
            assert finding[key]==chain[key]
        assert finding["mechanic_slugs"]==[r["mechanic_slug"] for r in chain["mechanics"]]
        assert finding["limits"]==chain["limits"]
    examples={e["id"]:e for e in findings["numerical_examples"]}
    assert len(examples)==4
    def config_skill(table: str, group_id: int) -> list[dict]:
        return [json.loads(r[0]) for r in db.execute(
            "SELECT raw_json FROM config_rows WHERE table_name=? AND json_extract(raw_json,'$.GroupId')=?",(table,group_id))]
    assert all(r["SummonNum"]==3 for r in config_skill("SkillConfig",102801))
    assert len(config_skill("SkillConfig",102801))==3
    assert [(g,config_skill("OtherSkillConfig",g)[0]["EffectParam"]) for g in (20000465,20000485,20000513,20000514)]==[
        (20000465,"1000"),(20000485,"300"),(20000513,"300"),(20000514,"1")]
    assert config_skill("OtherSkillConfig",20000513)[0]["EffectParam2"]=="500"
    assert math.isclose(examples["SO-EX-01"]["conditional_removed_seconds"],examples["SO-EX-01"]["input_seconds"]*examples["SO-EX-01"]["uncapped_crit_rate_01"])
    assert examples["SO-EX-02"]["requested_count"]==examples["SO-EX-02"]["configured_summon_num"]+examples["SO-EX-02"]["eligible_bonus"]
    assert math.isclose(examples["SO-EX-03"]["conditional_factor"],1+(examples["SO-EX-03"]["boost_points"]+examples["SO-EX-03"]["frenzy_points"])/100)
    assert math.isclose(examples["SO-EX-04"]["next_allowed_seconds"],examples["SO-EX-04"]["success_time_seconds"]+examples["SO-EX-04"]["internal_lockout_seconds"])
    assert all(e["limitation"] for e in examples.values())
    return len(candidates),len(chains),classes


def check_execution_coverage(db: sqlite3.Connection) -> tuple[int, int]:
    """Keep new route counts tied to complete archived methods and exact sites."""
    ledgers = (EXECUTION_ORANGE, EXECUTION_UNIT, EXECUTION_COVERAGE)
    assert all(x["build_id"] == BUILD["build_id"] and
               x["database_sha256"] == BUILD["database_sha256"] for x in ledgers)
    assert EXECUTION_ORANGE["installed_game_rechecked_in_cloud"] is False
    assert EXECUTION_UNIT["installed_game_rechecked_in_cloud"] is False
    assert EXECUTION_ORANGE["assembly_sha256"] == BUILD["critical_hashes"]["GameAssembly.dll"]
    assert EXECUTION_ORANGE["metadata_sha256"] == BUILD["critical_hashes"]["Legend of Defenders_Data/il2cpp_data/Metadata/global-metadata.dat"]
    native_path = ROOT / EXECUTION_ORANGE["archived_native_file"]
    catalog_path = ROOT / EXECUTION_ORANGE["catalog_file"]
    assert sha256(native_path) == EXECUTION_ORANGE["archived_native_sha256"]
    assert sha256(catalog_path) == EXECUTION_ORANGE["catalog_sha256"]
    assert sha256(ROOT / EXECUTION_ORANGE["config_file"]) == EXECUTION_ORANGE["config_sha256"]
    assert sha256(ROOT / EXECUTION_UNIT["config_file"]) == EXECUTION_UNIT["config_sha256"]
    native = json.loads(native_path.read_text(encoding="utf-8"))
    catalog = json.loads(catalog_path.read_text(encoding="utf-8"))
    classes = {c["name"]: c for c in catalog["classes"]}
    prior_effects = {e["effect_id"]: e for e in ORANGE["effects"]}
    prior_groups = {g["skill_group_id"]: g for g in UNIT["linked_skill_groups"]}
    routes = EXECUTION_ORANGE["new_bounded_routes"]
    not_promoted = EXECUTION_ORANGE["investigated_not_promoted"]
    unit_routes = EXECUTION_UNIT["new_bounded_routes"]
    unit_candidates = EXECUTION_UNIT["investigated_not_promoted"]
    assert len({r["id"] for r in routes}) == len(routes)
    assert len({r["effect_id"] for r in routes + not_promoted}) == len(routes + not_promoted)
    assert len({r["skill_group_id"] for r in unit_routes + unit_candidates}) == len(unit_routes + unit_candidates)
    effect_ids = set()
    method_sites = {}
    for route in routes:
        effect_id = route["effect_id"]
        effect_ids.add(effect_id)
        assert effect_id in prior_effects and not prior_effects[effect_id]["runtime_verified"]
        assert route["confidence"] == "archived_native_narrow"
        assert route["event"] and route["guarded_outcome"] and route["guards"]
        assert route["outcome_boundary"] and route["limitations"] and route["native"] and route["holder_boundary"]
        assert prior_effects[effect_id]["name"] == route["name"]
        assert set(route["configured_item_families"]) == set(prior_effects[effect_id]["legal_item_pools"])
        assert route["configured_legal_item_count"] == prior_effects[effect_id]["configured_legal_item_count"]
        for ref in route["native"]:
            method = native[int(ref["pointer"].lstrip("/"))]
            assert method["truncated"] is False
            assert (ref["method"], ref["rva"]) == (method["class"] + "." + method["name"], method["rva"])
            indexed = db.execute(
                "SELECT source_pointer,checked_instruction_count,mismatched_instruction_count "
                "FROM native_methods WHERE qualified_name=? AND rva=?", (ref["method"], ref["rva"])
            ).fetchone()
            assert indexed == (ref["pointer"], len(method["instructions"]), 0), ref["method"]
            lookup = {site["rva"]: site for site in method["instructions"]}
            assert ref["sites"] and set(ref["sites"]) <= lookup.keys()
            method_sites.update({site: lookup[site] for site in ref["sites"]})
        for target in route["catalog_targets"]:
            source = classes[target["class"]]
            if "field" in target:
                assert any(f["name"] == target["field"] and f["offset"] == target["offset"] for f in source["fields"])
            else:
                assert any(m["name"] == target["method"] and m["rva"] == target["rva"] for m in source["methods"])
    expected_calls = {
        "0x96cba4": "0x98bbf0", "0x98bfda": "0x56f320",
        "0x96c971": "0x98b750", "0x98bb3f": "0x98b750", "0x98ba65": "0x98af20",
        "0x96c93b": "0x98efd0", "0x98f53d": "0x990110",
        "0x96c57d": "0x96e6f0", "0x96e960": "0x9524a0",
        "0x96e896": "0x527fe0", "0x96e8e3": "0x527fe0",
        "0x606bd6": "0x527fe0", "0x606c16": "0x4dfe70",
    }
    assert all(method_sites[site]["target"] == target for site, target in expected_calls.items())
    assert method_sites["0x98ba98"]["asm"] == "inc ecx"
    assert method_sites["0x98bab9"]["asm"] == "mov byte ptr [rax + 0x14], 1"
    assert method_sites["0x96e8f4"]["asm"] == "maxss xmm0, dword ptr [rax + 0x24]"
    for candidate in not_promoted:
        assert candidate["effect_id"] in prior_effects and not prior_effects[candidate["effect_id"]]["runtime_verified"]
        assert candidate["name"] == prior_effects[candidate["effect_id"]]["name"]
        assert native[int(candidate["native_pointer"].lstrip("/"))]["instructions"]
        assert candidate["reason"]
    assert unit_routes == []  # No unit body was promoted in this focused pass.
    for candidate in unit_candidates:
        group = prior_groups[candidate["skill_group_id"]]
        assert not group["bounded_native_route"] and candidate["unit_id"] in group["unit_ids"]
        assert candidate["classification"] == "configured_only" and candidate["reason"]
        assert any(row["skill_group_id"] == candidate["skill_group_id"] and
                   row["name"] == candidate["name"] and row["config_pointer"] == candidate["config_pointer"]
                   for row in UNIT["skill_level_rows"])
    baseline = EXECUTION_COVERAGE["baseline"]
    after = EXECUTION_COVERAGE["after"]
    investigation = EXECUTION_COVERAGE["investigation"]
    defined_groups = [g for g in UNIT["linked_skill_groups"] if g["level_row_ids"]]
    assert baseline == {
        "configured_orange_effects": len(prior_effects),
        "orange_effects_with_bounded_routes": sum(bool(e["runtime_verified"]) for e in prior_effects.values()),
        "orange_effects_without_bounded_routes": sum(not bool(e["runtime_verified"]) for e in prior_effects.values()),
        "configured_units": len(UNIT["units"]),
        "defined_linked_skill_groups": len(defined_groups),
        "linked_skill_groups_with_bounded_routes": sum(bool(g["bounded_native_route"]) for g in defined_groups),
        "linked_skill_groups_without_bounded_routes": sum(not bool(g["bounded_native_route"]) for g in defined_groups),
    }
    assert investigation == {
        "orange_candidates": len(routes) + len(not_promoted),
        "unit_skill_candidates": len(unit_routes) + len(unit_candidates),
        "total_candidates": len(routes) + len(not_promoted) + len(unit_routes) + len(unit_candidates),
        "new_orange_bounded_routes": len(routes),
        "new_unit_bounded_routes": len(unit_routes),
        "newly_verified_activation_conditions": len(routes),
        "newly_verified_holder_eligibility_rules": 0,
        "newly_verified_stacking_rules": 0,
        "prior_routes_recounted_as_new": 0,
    }
    assert after == {**baseline,
        "orange_effects_with_bounded_routes": baseline["orange_effects_with_bounded_routes"] + len(effect_ids),
        "orange_effects_without_bounded_routes": baseline["orange_effects_without_bounded_routes"] - len(effect_ids),
        "linked_skill_groups_with_bounded_routes": baseline["linked_skill_groups_with_bounded_routes"] + len(unit_routes),
        "linked_skill_groups_without_bounded_routes": baseline["linked_skill_groups_without_bounded_routes"] - len(unit_routes),
    }
    return investigation["total_candidates"], len(routes)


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
    orange_count, orange_classes = check_orange_research(db)
    unit_count, link_count, unit_native_count, unit_classes, unit_orange_classes = check_unit_research(db)
    status_count, runtime_status_count, status_rule_count, status_classes = check_status_research(db)
    casting_rows, casting_native, casting_incomplete, casting_classes = check_casting_research(db)
    enemy_count, enemy_boundaries, enemy_relations, enemy_classes = check_enemy_reward_research(db)
    skill_orange_candidates, skill_orange_new, skill_orange_classes = check_skill_orange_deep_dive(db)
    execution_candidates, execution_new = check_execution_coverage(db)
    print(f"Validated {len(seen)} cross-system claims, cited mechanic IDs and published source pointers; private archive locators carry hashes; database hash matches.")
    print(f"Validated {stat_count} bounded stat rules, archived method sites and configuration examples; installed game bytes were not checked in Cloud.")
    print(f"Validated {attack_count} bounded attack-event rules, archived method sites and configuration examples; installed game bytes were not checked in Cloud.")
    print(f"Validated {equipment_count} bounded equipment rules, archived method sites and category counts; installed game bytes were not checked in Cloud.")
    print(f"Validated {orange_count} orange effect records and {sum(orange_classes.values())} targeted relations: {dict(orange_classes)}; installed game bytes were not checked in Cloud.")
    print(f"Validated {unit_count} units, {link_count} links, 633 linked skill-level rows, {unit_native_count} bounded skill routes, {dict(unit_classes)} unit relations and {dict(unit_orange_classes)} unit-orange relations; installed game bytes were not checked in Cloud.")
    print(f"Validated {status_count} configured buff rows, {runtime_status_count} distinct runtime-generated IDs, {status_rule_count} bounded findings and {sum(status_classes.values())} targeted status relations: {dict(status_classes)}; installed game bytes were not checked in Cloud.")
    print(f"Validated {casting_rows} linked skill rows, {casting_native} bounded casting/cooldown/Mana findings, {casting_incomplete} unresolved boundaries and {sum(casting_classes.values())} targeted relations: {dict(casting_classes)}; installed game bytes were not checked in Cloud.")
    print(f"Validated {enemy_count} configured enemies, {enemy_boundaries} published enemy/reward boundaries and {enemy_relations} targeted relationships: {dict(enemy_classes)}; installed game bytes were not checked in Cloud.")
    print(f"Validated {skill_orange_candidates} targeted execution candidates and {skill_orange_new} new guarded skill-orange compositions: {dict(skill_orange_classes)}; installed game bytes were not checked in Cloud.")
    print(f"Validated {execution_candidates} expansion candidates and {execution_new} new bounded orange routes; unit route count unchanged; installed game bytes were not checked in Cloud.")


if __name__ == "__main__":
    main()

