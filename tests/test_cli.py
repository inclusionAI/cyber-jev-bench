import json
import subprocess
import sys
import unittest
from contextlib import redirect_stderr, redirect_stdout
from io import StringIO
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import mock_open, patch

from cyber_jev_bench.cli import main

HEADER = "label,prediction,classes\n"


class CliTest(unittest.TestCase):
    def invoke(self, *args, data="", status=0):
        result = subprocess.run(
            [sys.executable, "-B", "-m", "cyber_jev_bench", *args],
            input=data,
            text=True,
            capture_output=True,
        )
        self.assertEqual(result.returncode, status, result.stderr)
        if status:
            self.assertEqual(result.stdout, "")
            self.assertIn("error:", result.stderr)
            self.assertNotIn("Traceback", result.stderr)
            return
        report = json.loads(result.stdout)
        self.assertIs(report["official"], False)
        return report

    def test_csv_file(self):
        output = StringIO()
        with patch("builtins.open", mock_open(read_data=HEADER + "1,1,2\n")):
            with redirect_stdout(output):
                self.assertEqual(main(["score", "local.csv"]), 0)
        self.assertEqual(json.loads(output.getvalue())["adjusted"], 100)

    def test_stdin(self):
        result = self.invoke("score", "-", data=HEADER + "0,0,2\n1,0,2\n2,,3\n")
        self.assertEqual((result["n"], result["hits"], result["failed"]), (3, 1, 1))
        self.assertAlmostEqual(result["answer_rate"], 200 / 3)

    def test_utf8_bom_file_and_pipe(self):
        data = b'\xef\xbb\xbf"label",prediction,classes\r\n0,0,2\r\n1,1,2\r\n'
        with TemporaryDirectory() as folder:
            path = Path(folder) / "sample.csv"
            path.write_bytes(data)
            expected = self.invoke("score", str(path))
            piped = subprocess.run(
                [sys.executable, "-B", "-m", "cyber_jev_bench", "score", "-"],
                input=data,
                capture_output=True,
            )
        self.assertEqual(piped.returncode, 0, piped.stderr)
        self.assertEqual(expected["hits"], 2)
        self.assertEqual(json.loads(piped.stdout), expected)

    def test_text_only_stdin(self):
        stream = StringIO("\ufeff" + HEADER + "1,1,2\n")
        with patch("sys.stdin", stream), redirect_stdout(StringIO()):
            self.assertEqual(main(["score", "-"]), 0)
        self.assertFalse(stream.closed)

    def test_f1(self):
        data = HEADER + "0,0,2\n1,1,2\n" * 5
        result = self.invoke("score", "-", "--metric", "macro-f1", data=data)
        self.assertEqual(result["primary"], 100)
        self.assertLess(result["random_primary"], 50)

    def test_adjust_and_index(self):
        result = self.invoke("adjust", "--score", "80", "--baseline", "50")
        self.assertEqual(result["adjusted"], 60)
        result = self.invoke("index", "--core", "75", "--new", "60")
        self.assertEqual(result["security_index"], 72)

    def test_invalid_csv(self):
        for data in ("", HEADER, HEADER + "0,1\n", HEADER + "0,1.0,2\n", HEADER + "0,2,2\n"):
            with self.subTest(data=data):
                self.invoke("score", "-", data=data, status=2)

    def test_invalid_inputs(self):
        self.invoke("adjust", "--score", "1", "--baseline", "100", status=2)
        self.invoke("index", "--core", "nan", "--new", "0", status=2)
        self.invoke("index", "--core", "0", status=2)


class SubmissionTest(unittest.TestCase):
    request = {"track": "text", "model": "1/2", "revision": "1" * 40}

    def test_valid_request_only_checks_syntax(self):
        for track in ("text", "vision", ["text", "vision"], ["vision", "text"]):
            for request in ({"model": "1/2"}, self.request):
                with self.subTest(track=track, pinned="revision" in request):
                    content = json.dumps({**request, "track": track})
                    output = StringIO()
                    with patch("builtins.open", mock_open(read_data=content)), redirect_stdout(output):
                        self.assertEqual(main(["check-submission", "request.json"]), 0)
                    self.assertEqual(
                        json.loads(output.getvalue()),
                        {"official": False, "valid": True, "submitted": False},
                    )

    def assert_invalid(self, content):
        output, errors = StringIO(), StringIO()
        with patch("builtins.open", mock_open(read_data=content)):
            with redirect_stdout(output), redirect_stderr(errors):
                with self.assertRaises(SystemExit) as ex:
                    main(["check-submission", "request.json"])
        self.assertEqual(ex.exception.code, 2)
        self.assertEqual(output.getvalue(), "")
        self.assertIn("error:", errors.getvalue())

    def test_required_fields_and_unknown_keys(self):
        for request in (
            {"model": "1/2"}, {"track": "text"},
            {"model": "1/2", "revision": "1" * 40},
            {"track": "text", "revision": "1" * 40},
            {"track": "text", "model": "1/2", "extra": 1},
        ):
            with self.subTest(request=request):
                self.assert_invalid(json.dumps(request))

    def test_revision_must_be_a_full_commit_id_when_present(self):
        for revision in (None, "", "main", "v1.0", "1" * 39, "1" * 41, "z" * 40, 1):
            with self.subTest(revision=revision):
                self.assert_invalid(json.dumps({**self.request, "revision": revision}))

    def test_invalid_track_selection(self):
        for track in (
            None, "", "both", "text,vision", [], ["text"], ["text", "text"],
            ["vision", "audio"], ["text", "vision", "text"], ["text", ["vision"]],
        ):
            with self.subTest(track=track):
                self.assert_invalid(json.dumps({**self.request, "track": track}))

    def test_invalid_request(self):
        for change in (
            {"track": 1},
            {"model": "1/../2"},
            {"model": "1/2?3"},
            {"model": "1/2\n"},
            {"model": "1" * 97 + "/2"},
            {"extra": 1},
        ):
            with self.subTest(change=change):
                self.assert_invalid(json.dumps({**self.request, **change}))

    def test_invalid_structure(self):
        for content in ("[", "[]", "{}", '{"track":"text",' + json.dumps(self.request)[1:]):
            with self.subTest(content=content):
                self.assert_invalid(content)
