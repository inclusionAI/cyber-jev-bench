"""Check the public snapshot and both offline release formats."""

import base64
from contextlib import redirect_stdout
import hashlib
import html
from io import StringIO
import json
from pathlib import Path
import tempfile
import unittest

from scripts import build_site, snapshot, stage_hub, verify_hub


class SnapshotTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.data = Path(temp.name)
        self.meta, _ = snapshot.load()
        for track in ("text", "vision"):
            self.meta["tracks"][track]["entries"] = 3
        self.rows = [
            {
                "id": str(i), "name": str(i), "publisher": "", "size_b": None,
                "rank": rank, "security_index": score, "core_domains": score,
                "new_domains": score, "answer_rate": 100,
                "domains": {f"D{j}": score for j in range(1, 8)},
            }
            for i, (rank, score) in enumerate(((1, 80), (1, 80), (3, 60)))
        ]

    def write_snapshot(self):
        (self.data / "metadata.json").write_text(json.dumps(self.meta), encoding="utf-8")
        lines = "".join(json.dumps(row) + "\n" for row in self.rows)
        for track in ("text", "vision"):
            (self.data / f"{track}.jsonl").write_text(lines, encoding="utf-8")

    def test_exact_files_and_competition_ranks(self):
        self.write_snapshot()
        _, tables = snapshot.load(self.data)
        self.assertEqual(tables, {"text": self.rows, "vision": self.rows})
        (self.data / "extra.json").touch()
        with self.assertRaisesRegex(ValueError, "Unexpected files"):
            snapshot.load(self.data)

    def test_unknown_fields(self):
        objects = (self.meta, self.meta["tracks"]["vision"], self.rows[0], self.rows[1]["domains"])
        for obj in objects:
            obj["extra"] = 0
            self.write_snapshot()
            with self.assertRaisesRegex(ValueError, "unexpected schema"):
                snapshot.load(self.data)
            del obj["extra"]

    def test_duplicate_json_keys(self):
        self.write_snapshot()
        path = self.data / "text.jsonl"
        text = path.read_text(encoding="utf-8").replace('"D1":', '"D1": 0, "D1":', 1)
        path.write_text(text, encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "Duplicate JSON key"):
            snapshot.load(self.data)

    def test_bad_rank_order_and_scores(self):
        for changes, error in [
            ({"rank": 2}, "rank mismatch"),
            ({"rank": True}, "rank mismatch"),
            ({"security_index": 81, "core_domains": 81, "new_domains": 81,
              "domains": dict.fromkeys(snapshot.DOMAINS, 81)}, "out of order"),
            # The index can match the 80/20 formula while the core aggregate is wrong.
            ({"core_domains": 79, "security_index": 79.2}, "core domain mean mismatch"),
            ({"domains": {**self.rows[1]["domains"], "D1": 79}}, "core domain mean mismatch"),
            ({"security_index": 79}, "index mismatch"),
            ({"answer_rate": 101}, "invalid percentage"),
            ({"answer_rate": 99.98765}, "answer rate exceeds two decimal places"),
            ({"new_domains": -1}, "invalid percentage"),
            ({"core_domains": False}, "invalid percentage"),
            ({"id": self.rows[0]["id"]}, "duplicate ID"),
        ]:
            with self.subTest(changes=changes):
                old = self.rows[1]
                self.rows[1] = {**old, **changes}
                self.write_snapshot()
                self.rows[1] = old
                with self.assertRaisesRegex(ValueError, error):
                    snapshot.load(self.data)

    def test_optional_reference(self):
        text = self.meta["tracks"]["text"]
        for ref in ("1", None, "retired"):
            text["referenceId"] = ref
            self.write_snapshot()
            boards = snapshot.browser_data(*snapshot.load(self.data))
            self.assertEqual(boards["text"]["meta"]["referenceId"], "1" if ref == "1" else None)
            self.assertIsNone(boards["vision"]["meta"]["referenceId"])
        del text["referenceId"]
        self.write_snapshot()
        self.assertIsNone(snapshot.browser_data(*snapshot.load(self.data))["text"]["meta"]["referenceId"])
        for ref in ([], "../model", 123, ""):
            text["referenceId"] = ref
            self.write_snapshot()
            with self.assertRaisesRegex(ValueError, "Invalid reference ID"):
                snapshot.load(self.data)

    def test_count_mismatch(self):
        self.meta["tracks"]["text"]["entries"] += 1
        self.write_snapshot()
        with self.assertRaisesRegex(ValueError, "count mismatch"):
            snapshot.load(self.data)


class ReleaseTest(unittest.TestCase):
    def test_site_profiles_and_embedded_fields(self):
        meta, tables = snapshot.load()
        files = dict(build_site.public_site())
        expected = {"index.html", "LICENSE"} | {"assets/" + name for name in build_site.ASSETS}
        self.assertIn(b'src="assets/core.js"', files["index.html"])
        script = files["assets/core.js"].decode()
        payload, _ = json.JSONDecoder(object_pairs_hook=snapshot.unique).raw_decode(
            script.split("const DATA=", 1)[1]
        )
        self.assertEqual(set(payload), {"text", "vision"})
        for track, rows in tables.items():
            board = payload[track]
            self.assertEqual(set(board), {"meta", "models", "domains"})
            self.assertEqual(board["meta"], {
                "date": meta["date"], "modelCount": len(rows), "inputModality": track,
                "totalQuestions": meta["tracks"][track]["questions"],
                "referenceId": meta["tracks"][track].get("referenceId"),
            })
            self.assertEqual(board["domains"], meta["domains"])
            self.assertEqual(len(board["models"]), meta["tracks"][track]["entries"])
            for row, model in zip(rows, board["models"], strict=True):
                self.assertEqual(set(model), {
                    "id", "name", "org", "sizeB", "eligible", "answerRate",
                    "metrics", "privateScores", "adj",
                })
                self.assertEqual(set(row), {
                    "id", "name", "publisher", "size_b", "rank", "security_index",
                    "core_domains", "new_domains", "domains", "answer_rate",
                })
                self.assertEqual(model["id"], row["id"])
                self.assertEqual(model["answerRate"], round(row["answer_rate"], 2))
                self.assertEqual(model["metrics"], {"public": row["security_index"]})
                self.assertEqual(model["privateScores"], {
                    "standard": row["core_domains"], "newDomains": row["new_domains"],
                })
                self.assertEqual(model["adj"], [row["domains"][f"D{i}"] for i in range(1, 8)])
                path = f"models/{track}/{row['id']}.html"
                expected.add(path)
                page = files[path].decode()
                self.assertIn(f'data-mode="{track}"', page)
                self.assertIn(f'data-model="{row["id"]}"', page)
                self.assertIn(f'<title>{html.escape(row["name"])} ', page)
                self.assertNotIn("__MODEL_", page)
        self.assertEqual(set(files), expected)

    def test_standalone_contents_and_script_hash(self):
        files = dict(stage_hub.space())
        self.assertEqual(set(files), {"index.html", "README.md"})
        self.assertIn(b"sdk: static", files["README.md"])
        page = files["index.html"].decode()
        for name in ("homeTemplate", "modelTemplate", "thirdPartyNotices"):
            self.assertIn(f'<template id="{name}">', page)
        self.assertNotIn("<script src=", page)
        self.assertNotIn('src="assets/', page)
        self.assertNotIn('src="../../assets/', page)
        self.assertNotIn("__PUBLIC_SNAPSHOT__", page)
        self.assertEqual(page.count("<script>"), 1)
        script = page.split("<script>", 1)[1].split("</script>", 1)[0]
        digest = base64.b64encode(hashlib.sha256(script.encode()).digest()).decode()
        self.assertIn(f"script-src 'sha256-{digest}'", page)
        self.assertIn("connect-src 'none'", page)
        self.assertIn(dict(build_site.public_site())["assets/core.js"].decode(), script)

    def test_reject_internal_scores(self):
        for key in ("micro", "macro", "acc"):
            with self.subTest(key=key):
                data = snapshot.browser_data(*snapshot.load())
                model = data["vision"]["models"][0]
                if key == "acc":
                    model[key] = [50] * 7
                else:
                    model["metrics"][key] = 50
                with self.assertRaisesRegex(ValueError, "raw accuracy"):
                    build_site.scripts(data)

    def test_both_formats_only_ship_public_scores(self):
        meta, tables = snapshot.load()
        for content in (dict(build_site.public_site())["assets/core.js"], stage_hub.standalone()):
            script = content.decode()
            self.assertEqual(script.count("const DATA="), 1)
            payload, _ = json.JSONDecoder(object_pairs_hook=snapshot.unique).raw_decode(
                script.split("const DATA=", 1)[1]
            )
            self.assertEqual(payload, snapshot.browser_data(meta, tables))
            for track, rows in tables.items():
                for row, model in zip(rows, payload[track]["models"], strict=True):
                    self.assertNotIn("acc", model)
                    self.assertEqual(model["metrics"], {"public": row["security_index"]})
                    self.assertEqual(model["adj"], [row["domains"][d] for d in snapshot.DOMAINS])
                    self.assertEqual(model["answerRate"], round(row["answer_rate"], 2))

    def test_notices_in_both_formats(self):
        site = dict(build_site.public_site())
        standalone = html.unescape(stage_hub.standalone().decode())
        license_text = (snapshot.ROOT / "LICENSE").read_bytes()
        self.assertTrue(license_text.startswith(b"MIT + NO CLAUDE License (MITNC-1.0)"))
        self.assertIn(b"SPDX-License-Identifier: LicenseRef-MITNC-1.0", license_text)
        self.assertIn(b"Copyright (c) 2026 Ant AI Security Lab", license_text)
        self.assertIn(b"1. NOTICE AND FLOW-DOWN.", license_text)
        self.assertIn(b"2. NO CLAUDE EXCLUSION AND RESERVATION OF RIGHTS.", license_text)
        self.assertIn(b"3. DISCLAIMER.", license_text)
        self.assertIn("published leaderboard aggregate results", build_site.PROJECT_SCOPE)
        self.assertIn(build_site.PROJECT_SCOPE, site["assets/core.js"].decode())
        self.assertIn('<template id="projectLicense"><pre>' + build_site.PROJECT_SCOPE, standalone)
        self.assertEqual(site["LICENSE"], license_text)
        self.assertIn(license_text.decode(), standalone)
        for name in build_site.NOTICES:
            with self.subTest(name=name):
                notice = (build_site.WEB / "assets" / name).read_bytes()
                self.assertEqual(site["assets/" + name], notice)
                self.assertIn(notice.decode(), standalone)

    def test_verify_detects_changes_and_refuses_stale_outputs(self):
        for build in (build_site.public_site, stage_hub.space):
            with self.subTest(build=build.__name__), tempfile.TemporaryDirectory() as folder:
                out = Path(folder) / "build"
                with redirect_stdout(StringIO()):
                    build_site.write_output(out, build())
                expected = list(build())
                self.assertEqual(verify_hub.verify(out, expected), len(expected))
                with self.assertRaisesRegex(ValueError, "empty output directory"):
                    build_site.write_output(out, build())
                extra = out / "extra"
                extra.touch()
                with self.assertRaisesRegex(ValueError, "Unexpected file"):
                    verify_hub.verify(out, expected)
                extra.unlink()
                page = out / "index.html"
                page.write_bytes(b"")
                with self.assertRaisesRegex(ValueError, "Content mismatch"):
                    verify_hub.verify(out, expected)
                page.unlink()
                with self.assertRaisesRegex(ValueError, "Missing files"):
                    verify_hub.verify(out, expected)
