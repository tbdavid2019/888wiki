#!/usr/bin/env python3
"""Unit tests for 888wiki automated weekly upstream updater."""

from __future__ import annotations

import importlib.util
import json
import shutil
import tempfile
import unittest
from pathlib import Path
from unittest import mock


ROOT = Path(__file__).resolve().parents[1]
UPDATER_PATH = ROOT / "scripts/update-upstream-deps.py"


def load_updater():
    spec = importlib.util.spec_from_file_location("update_upstream_deps", UPDATER_PATH)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


class Update888WikiUpstreamTest(unittest.TestCase):
    def setUp(self) -> None:
        self.updater = load_updater()

    def test_is_compatible_update_respects_0x_and_major_boundaries(self) -> None:
        self.assertEqual(
            self.updater.is_compatible_update("^", "9.9.1", "9.9.1", "9.9.2"),
            (True, None),
        )
        self.assertEqual(
            self.updater.is_compatible_update("^", "0.22.2", "0.22.2", "0.23.3"),
            (False, "0.22.2 -> 0.23.3"),
        )
        self.assertEqual(
            self.updater.is_compatible_update("^", "4.177.0", "4.177.0", "5.0.0"),
            (False, "4.177.0 -> 5.0.0"),
        )
        self.assertEqual(
            self.updater.is_compatible_update("^", "3.35.3", "3.35.3", "3.36.0-rc.1"),
            (False, None),
        )

    def test_main_aligns_families_uses_legacy_peer_deps_and_updates_changelog(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            tmp_root = Path(tmp)
            for rel in ("package.json", "package-lock.json", "CHANGELOG.md"):
                shutil.copy2(ROOT / rel, tmp_root / rel)

            def fake_npm_view_versions(pkg: str) -> list[str]:
                if pkg.startswith("@mantine/"):
                    return ["9.9.1", "9.9.2", "10.0.0"]
                if pkg.startswith("@blocknote/"):
                    return ["0.59.0", "0.59.1", "0.60.0"]
                if pkg.startswith("@tiptap/"):
                    return ["3.35.3", "3.35.4"]
                return ["1.0.0"]

            def fake_npm_view_latest(pkg: str) -> str:
                if pkg == "lucide-react":
                    return "1.96.0"
                if pkg == "takumi-pdf":
                    return "0.23.3"
                lock = json.loads((tmp_root / "package-lock.json").read_text(encoding="utf-8"))
                pkg_meta = lock.get("packages", {}).get(f"node_modules/{pkg}", {})
                if pkg_meta.get("version"):
                    return pkg_meta["version"]
                pkg_json = json.loads((tmp_root / "package.json").read_text(encoding="utf-8"))
                return str(pkg_json.get("overrides", {}).get(pkg, "1.0.0")).lstrip("^~")

            def fake_run(cmd, cwd=None, check=True, timeout=300):
                self.assertEqual(cmd, ["npm", "install", "--legacy-peer-deps"])
                return mock.Mock(returncode=0)

            with (
                mock.patch.object(self.updater, "ROOT", tmp_root),
                mock.patch.object(self.updater, "PACKAGE", tmp_root / "package.json"),
                mock.patch.object(self.updater, "LOCKFILE", tmp_root / "package-lock.json"),
                mock.patch.object(self.updater, "CHANGELOG", tmp_root / "CHANGELOG.md"),
                mock.patch.object(self.updater, "npm_view_versions", side_effect=fake_npm_view_versions),
                mock.patch.object(self.updater, "npm_view_latest", side_effect=fake_npm_view_latest),
                mock.patch.object(self.updater.subprocess, "run", side_effect=fake_run),
            ):
                self.updater.os.environ.pop("GITHUB_OUTPUT", None)
                self.updater.os.environ.pop("GITHUB_STEP_SUMMARY", None)
                self.updater.main()

            updated_pkg = json.loads((tmp_root / "package.json").read_text(encoding="utf-8"))
            self.assertEqual(updated_pkg["dependencies"]["@mantine/core"], "^9.9.2")
            self.assertEqual(updated_pkg["dependencies"]["@mantine/hooks"], "^9.9.2")
            self.assertEqual(updated_pkg["dependencies"]["@blocknote/core"], "^0.59.1")
            self.assertEqual(updated_pkg["dependencies"]["@blocknote/react"], "^0.59.1")
            self.assertEqual(updated_pkg["dependencies"]["@blocknote/mantine"], "^0.59.1")
            self.assertEqual(updated_pkg["dependencies"]["takumi-pdf"], "^0.22.2")
            self.assertEqual(updated_pkg["dependencies"]["lucide-react"], "^1.96.0")
            self.assertEqual(updated_pkg["overrides"]["@tiptap/core"], "3.35.4")
            self.assertEqual(updated_pkg["overrides"]["@tiptap/extensions"], "3.35.4")
            changelog = (tmp_root / "CHANGELOG.md").read_text(encoding="utf-8")
            self.assertIn("`lucide-react`", changelog)
            self.assertIn("`@tiptap/core`", changelog)


if __name__ == "__main__":
    unittest.main()
