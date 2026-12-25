"""Guard the reviewed aggregate release independently of the site generator."""

from hashlib import sha256
import unittest

from scripts import build_site, snapshot


# Hashes cover the three public files only. Update these together when publishing
# a reviewed snapshot. Matching structure alone cannot catch an accidental edit.
APPROVED = {
    "metadata.json": "7863ba299aaa62c9c077da880bd46cab5764d5958b9898017b04e92f6d4f1e92",
    "text.jsonl": "fc2442872063266f5b29e1983f4d68a52b6808c037f38c2c55fca956ee8b5cfd",
    "vision.jsonl": "0380581cb279a4ac66d8ae850a121503355f539df3842d98805a6c3b73a12069",
}


class SnapshotRegressionTest(unittest.TestCase):
    def test_reviewed_files(self):
        meta, tables = snapshot.load()
        self.assertEqual(meta["date"], "2026-12-25")
        self.assertEqual(len(tables["text"]), 127)
        self.assertEqual(len(tables["vision"]), 60)
        for name, digest in APPROVED.items():
            content = (snapshot.DATA / name).read_bytes()
            self.assertEqual(sha256(content).hexdigest(), digest, name)

    def test_text_score_components(self):
        _, tables = snapshot.load()
        text = {row["id"]: row for row in tables["text"]}
        for key, core, new, score, rank in (
            ("jeffan-27b-1211", 73.69, 60.28, 71.01, 6),
            ("bison-1", 69.56, 64.31, 68.51, 18),
            ("d3-1-nano", 36.47, 55.77, 40.33, 83),
            ("sage-decision-1-5-0-8b", 29.46, 44.08, 32.39, 94),
        ):
            with self.subTest(model=key):
                row = text[key]
                self.assertEqual(round(row["core_domains"], 2), core)
                self.assertEqual(round(row["new_domains"], 2), new)
                self.assertEqual(round(row["security_index"], 2), score)
                self.assertEqual(row["rank"], rank)

    def test_distribution_inputs(self):
        expected = {"data/leaderboard/" + name for name in APPROVED}
        expected.update({"web/index.html", "web/profile.html", "web/space.js", "hub/space/README.md"})
        expected.update("web/assets/" + name for name in build_site.ASSETS)
        actual = set()
        for folder in ("web", "data", "hub"):
            root = snapshot.ROOT / folder
            self.assertFalse(root.is_symlink())
            for path in root.rglob("*"):
                self.assertFalse(path.is_symlink(), path)
                if not path.is_dir():
                    actual.add(path.relative_to(snapshot.ROOT).as_posix())
        self.assertEqual(actual, expected)

    def test_comparison_defaults_and_reference(self):
        meta, tables = snapshot.load()
        self.assertEqual(meta["tracks"]["text"]["referenceId"], "typesafe-jev-1-16-20261216")
        text = {r["id"]: r for r in tables["text"]}
        vision = {r["id"]: r for r in tables["vision"]}
        for board in (text, vision):
            self.assertIn("karpo-31b", board)
        self.assertIn("piccolo-27b-vl-1124", vision)
        latest = text["typesafe-jev-1-16-20261216"]
        earlier = text["typesafe-jev-1-14-20261014"]
        self.assertEqual((latest["rank"], earlier["rank"]), (20, 36))
        self.assertEqual(round(latest["security_index"] - earlier["security_index"], 2), 8.89)
        gaps = {d: abs(latest["domains"][d] - earlier["domains"][d]) for d in snapshot.DOMAINS}
        self.assertEqual(max(gaps, key=gaps.get), "D2")
