"""Read the two leaderboard exports. Only explicitly listed fields may reach the UI."""

from datetime import date
import json
import math
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data" / "leaderboard"
TRACKS = ("text", "vision")
DOMAINS = tuple(f"D{i}" for i in range(1, 8))
ROW_KEYS = {
    "id", "name", "publisher", "size_b", "rank", "security_index", "core_domains",
    "new_domains", "domains", "answer_rate",
}


def require(ok, message):
    if not ok:
        raise ValueError(message)


def unique(pairs):
    obj = dict(pairs)
    require(len(obj) == len(pairs), "Duplicate JSON key")
    return obj


def _keys(obj, keys, context):
    require(isinstance(obj, dict) and obj.keys() == set(keys), f"{context}: unexpected schema")


def _percent(n):
    return type(n) in (float, int) and 0 <= n <= 100


def _read(path):
    require(path.is_file() and not path.is_symlink(), f"Expected a regular file: {path.name}")
    return path.read_text(encoding="utf-8")


def _read_rows(path, count):
    rows = []
    seen = set()
    previous = None
    rank = 0
    for i, line in enumerate(_read(path).splitlines(), 1):
        r = json.loads(line, object_pairs_hook=unique)
        where = f"{path.name} row {i}"
        _keys(r, ROW_KEYS, where)
        _keys(r["domains"], DOMAINS, where)
        for key, pattern in (("id", r"[a-z0-9][a-z0-9-]{0,127}"),
                             ("name", r"[A-Za-z0-9][A-Za-z0-9 ._+-]{0,127}"),
                             ("publisher", r"[A-Za-z0-9_.-]{0,96}")):
            require(isinstance(r[key], str) and re.fullmatch(pattern, r[key]),
                    f"{where}: invalid {key}")
        require(r["id"] not in seen, f"{where}: duplicate ID")
        seen.add(r["id"])
        size = r["size_b"]
        require(size is None or (type(size) in (float, int) and math.isfinite(size) and size > 0),
                f"{where}: invalid size")
        score, core, new = r["security_index"], r["core_domains"], r["new_domains"]
        require(all(map(_percent, (score, core, new, r["answer_rate"], *r["domains"].values()))),
                f"{where}: invalid percentage")
        require(r["answer_rate"] == round(r["answer_rate"], 2),
                f"{where}: answer rate exceeds two decimal places")
        expected_core = math.fsum(r["domains"][key] for key in DOMAINS) / len(DOMAINS)
        require(abs(core - expected_core) <= 1e-10, f"{where}: core domain mean mismatch")
        require(abs(score - (0.8 * core + 0.2 * new)) <= 1e-10, f"{where}: index mismatch")
        require(previous is None or score <= previous, f"{where}: results out of order")
        if score != previous:
            rank = i
        require(type(r["rank"]) is int and r["rank"] == rank, f"{where}: rank mismatch")
        previous = score
        rows.append(r)
    require(type(count) is int and len(rows) == count > 0, f"{path.name}: count mismatch")
    return rows


def load(directory=DATA):
    """Validate ranks, score identities and the exact shape of the public projection."""
    directory = Path(directory)
    expected = {"metadata.json", "text.jsonl", "vision.jsonl"}
    require(not directory.is_symlink() and {p.name for p in directory.iterdir()} == expected,
            "Unexpected files in leaderboard data")
    meta = json.loads(_read(directory / "metadata.json"), object_pairs_hook=unique)
    _keys(meta, ("edition", "date", "tracks", "domains"), "metadata")
    require(meta["edition"] == "V1.0", "Unsupported scoring edition")
    require(date.fromisoformat(meta["date"]).isoformat() == meta["date"], "Invalid date")
    require([d["id"] for d in meta["domains"]] == list(DOMAINS), "Expected D1 through D7")
    for d in meta["domains"]:
        _keys(d, ("id", "name"), "domain")
        _keys(d["name"], ("en", "zh"), "domain name")
        require(all(isinstance(s, str) and re.fullmatch(r"[A-Za-z\u4e00-\u9fff &]{2,64}", s)
                    for s in d["name"].values()), "Invalid domain name")
    _keys(meta["tracks"], TRACKS, "tracks")
    tables = {}
    for track in TRACKS:
        info = meta["tracks"][track]
        fields = {"entries", "questions"}
        if track == "text" and isinstance(info, dict) and "referenceId" in info:
            fields.add("referenceId")
            ref = info["referenceId"]
            require(ref is None or (isinstance(ref, str) and re.fullmatch(r"[a-z0-9][a-z0-9-]{0,127}", ref)),
                    "Invalid reference ID")
        _keys(info, fields, track)
        require(type(info["questions"]) is int and info["questions"] > 0, "Invalid volume")
        tables[track] = _read_rows(directory / (track + ".jsonl"), info["entries"])
    return meta, tables


def browser_data(meta, tables):
    reference = meta["tracks"]["text"].get("referenceId")
    if not any(row["id"] == reference for row in tables["text"]):
        reference = None

    def model(row):
        return {
            "id": row["id"], "name": row["name"], "org": row["publisher"],
            "sizeB": row["size_b"], "eligible": True, "answerRate": row["answer_rate"],
            "metrics": {"public": row["security_index"]},
            "privateScores": {"standard": row["core_domains"], "newDomains": row["new_domains"]},
            "adj": [row["domains"][d] for d in DOMAINS],
        }

    return {
        track: {
            "meta": {"date": meta["date"], "inputModality": track, "modelCount": len(rows),
                     "totalQuestions": meta["tracks"][track]["questions"],
                     "referenceId": reference if track == "text" else None},
            "domains": meta["domains"],
            "models": [model(r) for r in rows],
        } for track, rows in tables.items()
    }


if __name__ == "__main__":
    meta, tables = load()
    print(meta["edition"], meta["date"])
    for track, rows in tables.items():
        print(f"{track.title()}  {len(rows)} entries  {meta['tracks'][track]['questions']:,} questions")
