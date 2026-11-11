"""Read-only evidence gate for the foundational atlas supplement."""

from __future__ import annotations

import hashlib
import json
import sqlite3
from collections import Counter
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
BUILD = json.loads((ROOT / "research/CURRENT_BUILD.json").read_text(encoding="utf-8"))
ATLAS = json.loads((Path(__file__).parent / "INTERACTIONS.json").read_text(encoding="utf-8"))
DB = ROOT / "research" / BUILD["database_relative_to_research"]
STATS = json.loads((Path(__file__).parent / "STAT_RULES.json").read_text(encoding="utf-8"))
ATTACKS = json.loads((Path(__file__).parent / "ATTACK_EVENT_RULES.json").read_text(encoding="utf-8"))
EQUIPMENT = json.loads((Path(__file__).parent / "EQUIPMENT_RULES.json").read_text(encoding="utf-8"))
ORANGE = json.loads((Path(__file__).parent / "ORANGE_SKILL_RULES.json").read_text(encoding="utf-8"))
MATRIX = json.loads((Path(__file__).parent / "ORANGE_SYNERGY_MATRIX.json").read_text(encoding="utf-8"))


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
    print(f"Validated {len(seen)} cross-system claims, cited mechanic IDs and published source pointers; private archive locators carry hashes; database hash matches.")
    print(f"Validated {stat_count} bounded stat rules, archived method sites and configuration examples; installed game bytes were not checked in Cloud.")
    print(f"Validated {attack_count} bounded attack-event rules, archived method sites and configuration examples; installed game bytes were not checked in Cloud.")
    print(f"Validated {equipment_count} bounded equipment rules, archived method sites and category counts; installed game bytes were not checked in Cloud.")
    print(f"Validated {orange_count} orange effect records and {sum(orange_classes.values())} targeted relations: {dict(orange_classes)}; installed game bytes were not checked in Cloud.")


if __name__ == "__main__":
    main()

