"""Verify the source archive in a temporary tree without installing packages."""

from importlib import metadata
import os
import re
from pathlib import Path
import shutil
import subprocess
import sys
import tarfile
import tempfile
import unittest

from scripts import build_site, snapshot


class SourceArchiveTest(unittest.TestCase):
    def test_offline_build_inputs(self):
        try:
            version = metadata.version("setuptools")
        except metadata.PackageNotFoundError:
            self.skipTest("setuptools is unavailable")
        if tuple(map(int, re.findall(r"\d+", version)[:3])) < (77, 0, 3):
            self.skipTest("Building a source archive requires setuptools 77.0.3 or later")
        required = {
            "LICENSE", "pyproject.toml", "MANIFEST.in", "README.md", "LEGAL.md",
            "THIRD-PARTY-NOTICES.md", "hub/space/README.md", "CONTRIBUTING.md",
            "submissions/README.md", "docs/README.zh-CN.md", "docs/DATA.md",
            "docs/LOCAL.md", "docs/RELEASE.md", "docs/SCORING.md",
            "docs/assets/cyber-jev-bench-dark.svg", "docs/assets/cyber-jev-bench-light.svg",
            "web/index.html", "web/profile.html", "web/space.js",
            "data/leaderboard/metadata.json", "data/leaderboard/text.jsonl",
            "data/leaderboard/vision.jsonl",
        }
        required.update("web/assets/" + name for name in build_site.ASSETS)
        for folder in ("cyber_jev_bench", "scripts", "tests"):
            required.update(f"{folder}/{p.name}" for p in (snapshot.ROOT / folder).glob("*.py"))
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            for name in required:
                target = root / name
                target.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(snapshot.ROOT / name, target)
            extras = {
                "data/leaderboard/extra.jsonl", "web/assets/local.js", "tests/test_local.py",
                "scripts/local.py", "LICENSE-backup", "NOTICE.bak", ".env", "local.csv",
            }
            for name in extras:
                (root / name).touch()
            result = subprocess.run(
                [sys.executable, "-B", "-c",
                 "from setuptools.build_meta import build_sdist; build_sdist('dist')"],
                cwd=root, capture_output=True, text=True, timeout=60,
                env={**os.environ, "PIP_NO_INDEX": "1"},
            )
            self.assertEqual(result.returncode, 0, result.stderr)
            archive, = (root / "dist").glob("*.tar.gz")
            with tarfile.open(archive) as tar:
                names = {m.name.split("/", 1)[1] for m in tar if m.isfile()}
                pkg_info, = [m for m in tar if m.name.split("/", 1)[-1] == "PKG-INFO"]
                headers = tar.extractfile(pkg_info).read().split(b"\n\n", 1)[0]
                self.assertIn(b"License-Expression: LicenseRef-MITNC-1.0", headers)
                self.assertIn(b"License-File: LICENSE", headers)
            self.assertFalse(required - names, required - names)
            self.assertFalse(extras & names, extras & names)
