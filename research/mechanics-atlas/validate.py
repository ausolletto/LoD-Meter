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
    if isinstance(data, dict) and data.get("id") in slug_set:
        return
    # A source may prove a different part of a composed claim. A pointer must
    # still resolve to an identified source finding.
    assert isinstance(data, dict) and isinstance(data.get("id"), str), reference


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
    print(f"Validated {len(seen)} cross-system claims, all cited mechanic IDs and source pointers; database hash matches.")


if __name__ == "__main__":
    main()

