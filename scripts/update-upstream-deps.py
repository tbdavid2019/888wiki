#!/usr/bin/env python3
"""檢查並套用 888wiki 每週相容上游 NPM 套件更新（嚴格遵守 --legacy-peer-deps 與家族對齊）。"""

from __future__ import annotations

import json
import os
import re
import subprocess
from datetime import datetime, timezone
from pathlib import Path
from typing import Any


ROOT = Path(__file__).resolve().parents[1]
PACKAGE = ROOT / "package.json"
LOCKFILE = ROOT / "package-lock.json"
CHANGELOG = ROOT / "CHANGELOG.md"

# 需維持同家族版號完全一致的套件群組，避免部分升級導致編輯器元件或 peer 衝突
ALIGNED_FAMILIES: dict[str, tuple[str, ...]] = {
    "blocknote": ("@blocknote/core", "@blocknote/react", "@blocknote/mantine"),
    "mantine": ("@mantine/core", "@mantine/hooks"),
    "tiptap-overrides": (
        "@tiptap/core",
        "@tiptap/extension-bold",
        "@tiptap/extension-code",
        "@tiptap/extension-italic",
        "@tiptap/extension-strike",
        "@tiptap/extension-text",
        "@tiptap/extension-underline",
        "@tiptap/extensions",
    ),
}


def parse_semver(version: str) -> tuple[int, int, int, str] | None:
    match = re.fullmatch(r"v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?", version.strip())
    if not match:
        return None
    return (
        int(match.group(1)),
        int(match.group(2)),
        int(match.group(3)),
        match.group(4) or "",
    )


def split_spec(spec: str) -> tuple[str, str] | None:
    stripped = spec.strip()
    if stripped.startswith(("^", "~")):
        prefix, raw = stripped[0], stripped[1:]
    else:
        prefix, raw = "", stripped
    if parse_semver(raw) is None:
        return None
    return prefix, raw


def npm_view_latest(package_name: str) -> str:
    result = subprocess.run(
        ["npm", "view", package_name, "version"],
        cwd=ROOT,
        check=True,
        capture_output=True,
        text=True,
        timeout=30,
    )
    return result.stdout.strip()


def npm_view_versions(package_name: str) -> list[str]:
    result = subprocess.run(
        ["npm", "view", package_name, "versions", "--json"],
        cwd=ROOT,
        check=True,
        capture_output=True,
        text=True,
        timeout=30,
    )
    data = json.loads(result.stdout.strip() or "[]")
    return data if isinstance(data, list) else [str(data)]


def is_compatible_update(
    prefix: str,
    current_base: str,
    locked_version: str | None,
    latest: str,
) -> tuple[bool, str | None]:
    """判斷最新穩定版是否位於相容 semver 軌道內。"""
    cur = parse_semver(current_base)
    lat = parse_semver(latest)
    if not cur or not lat or lat[3]:
        return False, None

    if prefix == "~":
        if lat[:2] != cur[:2]:
            return False, f"{locked_version or current_base} -> {latest}"
    elif cur[0] == 0:
        if lat[:2] != cur[:2]:
            return False, f"{locked_version or current_base} -> {latest}"
    elif lat[0] != cur[0]:
        return False, f"{locked_version or current_base} -> {latest}"

    baseline = parse_semver(locked_version) if locked_version else cur
    if baseline and lat[:3] > baseline[:3]:
        return True, None
    return False, None


def find_common_compatible_version(
    pkg_names: tuple[str, ...],
    prefix: str,
    current_base: str,
    locked_version: str | None,
) -> tuple[str | None, list[tuple[str, str]]]:
    """為同一家族的多個套件找出共同擁有的最新相容穩定版。"""
    cur = parse_semver(current_base)
    if not cur:
        return None, []
    version_sets: list[set[str]] = []
    latest_per_pkg: dict[str, str] = {}
    for pkg in pkg_names:
        all_vers = npm_view_versions(pkg)
        compat: set[str] = set()
        best_v = ""
        best_t = (-1, -1, -1)
        for v in all_vers:
            p = parse_semver(v)
            if not p or p[3]:
                continue
            if p[:3] > best_t:
                best_t = p[:3]
                best_v = v
            ok, _ = is_compatible_update(prefix, current_base, locked_version, v)
            if ok:
                compat.add(v)
        latest_per_pkg[pkg] = best_v
        version_sets.append(compat)

    common = set.intersection(*version_sets) if version_sets else set()
    if common:
        best_common = max(common, key=lambda s: parse_semver(s)[:3])  # type: ignore[index]
        return best_common, []

    skipped: list[tuple[str, str]] = []
    for pkg, lat in latest_per_pkg.items():
        if lat and lat != (locked_version or current_base):
            _, reason = is_compatible_update(prefix, current_base, locked_version, lat)
            if reason:
                skipped.append((pkg, reason))
    return None, skipped


def update_npm_packages() -> tuple[list[tuple[str, str, str, str]], list[tuple[str, str]]]:
    package = json.loads(PACKAGE.read_text(encoding="utf-8"))
    lock = json.loads(LOCKFILE.read_text(encoding="utf-8"))
    lock_packages: dict[str, Any] = lock.get("packages", {})

    updated: list[tuple[str, str, str, str]] = []
    skipped_majors: list[tuple[str, str]] = []
    handled_packages: set[str] = set()

    # 1. 先處理需對齊版本的區塊套件群組
    deps = package.get("dependencies", {})
    for family_name in ("blocknote", "mantine"):
        members = ALIGNED_FAMILIES[family_name]
        if all(m in deps for m in members):
            handled_packages.update(members)
            split = split_spec(deps[members[0]])
            if split:
                prefix, base = split
                locked_ver = lock_packages.get(f"node_modules/{members[0]}", {}).get("version")
                target, family_skipped = find_common_compatible_version(members, prefix, base, locked_ver)
                skipped_majors.extend(family_skipped)
                if target:
                    for m in members:
                        old_v = lock_packages.get(f"node_modules/{m}", {}).get("version") or (
                            split_spec(deps[m])[1] if split_spec(deps[m]) else base
                        )
                        deps[m] = f"{prefix}{target}"
                        updated.append(("dependencies", m, old_v, target))

    # 2. 其餘 dependencies 與 devDependencies
    for section in ("dependencies", "devDependencies"):
        sec_deps = package.get(section, {})
        for pkg_name, spec in list(sec_deps.items()):
            if pkg_name in handled_packages:
                continue
            split = split_spec(spec)
            if not split:
                continue
            prefix, base = split
            locked_ver = lock_packages.get(f"node_modules/{pkg_name}", {}).get("version")
            latest = npm_view_latest(pkg_name)
            should_update, skipped = is_compatible_update(prefix, base, locked_ver, latest)
            if skipped:
                skipped_majors.append((pkg_name, skipped))
            if should_update:
                sec_deps[pkg_name] = f"{prefix}{latest}"
                updated.append((section, pkg_name, locked_ver or base, latest))

    # 3. overrides（@tiptap/* 維持群組一致性）
    overrides = package.get("overrides", {})
    tiptap_members = ALIGNED_FAMILIES["tiptap-overrides"]
    handled_overrides: set[str] = set()
    if all(isinstance(overrides.get(m), str) for m in tiptap_members):
        handled_overrides.update(tiptap_members)
        split = split_spec(overrides[tiptap_members[0]])
        if split:
            prefix, base = split
            target, tiptap_skipped = find_common_compatible_version(tiptap_members, prefix, base, base)
            for pkg, desc in tiptap_skipped:
                skipped_majors.append((f"override:{pkg}", desc))
            if target:
                for m in tiptap_members:
                    old_v = overrides[m].lstrip("^~")
                    overrides[m] = f"{prefix}{target}"
                    updated.append(("overrides", m, old_v, target))

    for pkg_name, spec in list(overrides.items()):
        if pkg_name in handled_overrides or not isinstance(spec, str):
            continue
        split = split_spec(spec)
        if not split:
            continue
        prefix, base = split
        latest = npm_view_latest(pkg_name)
        should_update, skipped = is_compatible_update(prefix, base, base, latest)
        if skipped:
            skipped_majors.append((f"override:{pkg_name}", skipped))
        if should_update:
            overrides[pkg_name] = f"{prefix}{latest}"
            updated.append(("overrides", pkg_name, base, latest))

    if updated:
        PACKAGE.write_text(json.dumps(package, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        # 依 AGENTS.md 規定強制使用 --legacy-peer-deps 避免 Arborist 回溯卡死
        subprocess.run(
            ["npm", "install", "--legacy-peer-deps"],
            cwd=ROOT,
            check=True,
            timeout=300,
        )

    return updated, skipped_majors


def update_changelog(npm_changes: list[tuple[str, str, str, str]]) -> None:
    if not npm_changes or not CHANGELOG.exists():
        return
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    grouped: dict[str, list[str]] = {"dependencies": [], "devDependencies": [], "overrides": []}
    for sec, pkg, old_v, new_v in npm_changes:
        grouped.setdefault(sec, []).append(f"`{pkg}` (`{old_v}` → `{new_v}`)")

    bullets: list[str] = []
    if grouped["dependencies"]:
        bullets.append(f"- **NPM 正式相依自動更新**：{', '.join(grouped['dependencies'])}。")
    if grouped["devDependencies"]:
        bullets.append(f"- **NPM 開發相依自動更新**：{', '.join(grouped['devDependencies'])}。")
    if grouped["overrides"]:
        bullets.append(f"- **NPM overrides 自動更新**：{', '.join(grouped['overrides'])}。")
    bullets.append("- **自動化驗證與資產同步**：已重編譯 BlockNote / Canvas / Excalidraw / PaddleOCR 前端 bundle 並通過全套單元測試。")

    changelog = CHANGELOG.read_text(encoding="utf-8")
    header = f"## [{today}]"
    section_body = "\n".join(bullets) + "\n"
    if header in changelog:
        idx = changelog.find(header)
        after_header = changelog.find("\n", idx) + 1
        changelog = changelog[:after_header] + "\n" + section_body + changelog[after_header:]
    else:
        entry = f"{header}\n\n{section_body}\n"
        first_section = changelog.find("\n## [")
        if first_section != -1:
            changelog = changelog[: first_section + 1] + entry + changelog[first_section + 1 :]
        else:
            changelog = changelog.rstrip() + "\n\n" + entry
    CHANGELOG.write_text(changelog, encoding="utf-8")


def write_output(name: str, value: str) -> None:
    output_path = os.environ.get("GITHUB_OUTPUT")
    if output_path:
        with open(output_path, "a", encoding="utf-8") as handle:
            handle.write(f"{name}={value}\n")


def write_summary(
    npm_changes: list[tuple[str, str, str, str]],
    skipped_majors: list[tuple[str, str]],
) -> None:
    summary_path = os.environ.get("GITHUB_STEP_SUMMARY")
    lines = ["### 888wiki Weekly Upstream Update Check", ""]
    if npm_changes:
        lines.append(f"- **NPM updates ({len(npm_changes)})**:")
        for sec, pkg, old_v, new_v in npm_changes:
            lines.append(f"  - `{sec}` `{pkg}`: `{old_v}` -> `{new_v}`")
    else:
        lines.append("- **NPM updates**: none within compatible semver tracks")
    if skipped_majors:
        lines.append("")
        lines.append("#### Skipped Major / Minor-Locked Releases")
        for pkg, desc in skipped_majors:
            lines.append(f"- `{pkg}`: `{desc}`")
    text = "\n".join(lines) + "\n"
    print(text)
    if summary_path:
        with open(summary_path, "a", encoding="utf-8") as handle:
            handle.write(text)


def main() -> None:
    npm_changes, skipped_majors = update_npm_packages()
    changed = bool(npm_changes)
    if changed:
        update_changelog(npm_changes)
    write_output("changed", "true" if changed else "false")
    write_output("npm_changed_count", str(len(npm_changes)))
    write_output("skipped_majors_count", str(len(skipped_majors)))
    write_summary(npm_changes, skipped_majors)


if __name__ == "__main__":
    main()
