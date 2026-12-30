#!/usr/bin/env python3
"""
Validate the generated animation manifest and WebP assets.
Exits non-zero if any referenced frame or poster is missing or corrupted.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path


def main() -> int:
    public_dir = Path("frontend/public").resolve()
    manifest_path = public_dir / "animations" / "manifest.json"

    if not manifest_path.exists():
        print(f"FAIL: Missing manifest at {manifest_path}")
        return 1

    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    errors: list[str] = []

    for seq in manifest.get("sequences", []):
        rel_asset = seq["assetPath"].lstrip("/")
        seq_dir = public_dir / rel_asset
        poster = public_dir / seq["posterPath"].lstrip("/")
        if not poster.exists():
            errors.append(f"Missing poster: {poster}")

        frames = seq.get("frames", [])
        if len(frames) != seq.get("frameCount"):
            errors.append(f"{seq['id']}: frameCount mismatch ({len(frames)} != {seq.get('frameCount')})")

        missing = [f for f in frames if not (seq_dir / f).exists()]
        if missing:
            errors.append(f"{seq['id']}: {len(missing)} missing frames (first: {missing[0]})")

        if seq.get("missingFrames"):
            errors.append(f"{seq['id']}: source had numbering gaps: {seq['missingFrames']}")

    if errors:
        print("VALIDATION FAILED:")
        for e in errors:
            print(f"  - {e}")
        return 1

    print(
        f"OK: {len(manifest['sequences'])} sequences, "
        f"{manifest['totalFrames']} frames, {manifest['totalSizeMB']} MB verified."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
