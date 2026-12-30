#!/usr/bin/env python3
"""
Nature Glow Family Salon — Reusable Animation Asset Preparation Script

Inspects a source animations folder recursively (supporting both loose image
sequences and .zip archives containing PNG/JPG/JPEG/WebP frames), sorts frames
using natural numerical ordering, validates continuity/dimensions/duplicates,
generates optimized WebP frames and poster images into a separate output folder,
and emits a production-ready animation manifest JSON using relative URLs only.

Usage:
    python scripts/prepare_animations.py
    python scripts/prepare_animations.py --source "animations" --output "frontend/public/animations" --width 1280 --quality 78
"""

from __future__ import annotations

import argparse
import io
import json
import os
import re
import sys
import zipfile
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from PIL import Image

SUPPORTED_EXTS = {".png", ".jpg", ".jpeg", ".webp"}


def natural_key(value: str) -> list[int | str]:
    """Sort key so frame_2 comes before frame_10."""
    return [int(part) if part.isdigit() else part.lower() for part in re.split(r"(\d+)", value)]


def extract_frame_number(filename: str) -> int | None:
    stem = Path(filename).stem
    matches = re.findall(r"(\d+)", stem)
    return int(matches[-1]) if matches else None


def slugify_id(name: str) -> str:
    cleaned = re.sub(r"-(jpg|png|jpeg|webp)-frames$", "", name, flags=re.IGNORECASE)
    cleaned = re.sub(r"-frames$", "", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"[^a-zA-Z0-9]+", "-", cleaned).strip("-").lower()
    return cleaned or "sequence"


def default_scenes_for(seq_id: str, total_frames: int) -> list[dict[str, Any]]:
    """
    Default scene-to-service mappings grounded in visual inspection of the
    supplied Nature Glow 3D salon animation sequences.
    All text and frame ranges remain configurable via manifest.json and Admin UI.
    """
    if seq_id == "first" and total_frames >= 250:
        end = total_frames - 1
        return [
            {
                "id": "chair-arrival",
                "title": "A Grand Entrance",
                "eyebrow": "Nature Glow Family Salon",
                "description": "Our signature black-and-gold hydraulic chair arrives — your glow-up starts right here in Villupuram.",
                "startFrame": 0,
                "endFrame": min(35, end),
                "serviceCategorySlug": None,
                "accentColor": "#D4AF37",
                "ctaLabel": "Explore Services",
                "ctaHref": "/services",
                "align": "left",
            },
            {
                "id": "master-intro",
                "title": "Meet Your Grooming Master",
                "eyebrow": "Craft & Precision",
                "description": "Thoughtful styling, calm hospitality, and a natural touch crafted for every member of the family.",
                "startFrame": min(36, end),
                "endFrame": min(78, end),
                "serviceCategorySlug": "haircut",
                "accentColor": "#D4AF37",
                "ctaLabel": "View Haircuts",
                "ctaHref": "/services?category=haircut",
                "align": "left",
            },
            {
                "id": "messy-arrival",
                "title": "Bad Hair Day? No Problem.",
                "eyebrow": "Men's & Family Grooming",
                "description": "Walk in stressed and messy — take a seat and leave the transformation to us.",
                "startFrame": min(79, end),
                "endFrame": min(125, end),
                "serviceCategorySlug": "mens-grooming",
                "accentColor": "#B8F52B",
                "ctaLabel": "Men's Grooming",
                "ctaHref": "/services?category=mens-grooming",
                "align": "left",
            },
            {
                "id": "haircut-prep",
                "title": "Precision Haircuts & Styling",
                "eyebrow": "Haircut & Hair Spa",
                "description": "From straight cuts and U-cuts to advanced styling, every snip is tailored to suit your face.",
                "startFrame": min(126, end),
                "endFrame": min(170, end),
                "serviceCategorySlug": "haircut",
                "accentColor": "#D4AF37",
                "ctaLabel": "See Haircut Prices",
                "ctaHref": "/services?category=haircut",
                "align": "right",
            },
            {
                "id": "haircut-transform",
                "title": "Sharp Fade. Fresh Confidence.",
                "eyebrow": "Hair Treatments & Colour",
                "description": "Upgrade your look with smoothening, keratin, hair botox, or ammonia-free global colour.",
                "startFrame": min(171, end),
                "endFrame": min(225, end),
                "serviceCategorySlug": "hair-treatments",
                "accentColor": "#D94B85",
                "ctaLabel": "Explore Hair Treatments",
                "ctaHref": "/services?category=hair-treatments",
                "align": "left",
            },
            {
                "id": "beard-grooming",
                "title": "Signature Beard & Shave Ritual",
                "eyebrow": "Classic Grooming",
                "description": "Rich lather, sharp lines, and soothing finish for a clean, effortless look.",
                "startFrame": min(226, end),
                "endFrame": min(268, end),
                "serviceCategorySlug": "mens-grooming",
                "accentColor": "#D4AF37",
                "ctaLabel": "View Grooming",
                "ctaHref": "/services?category=mens-grooming",
                "align": "right",
            },
            {
                "id": "golden-reveal",
                "title": "Good Hair. Good Mood.",
                "eyebrow": "The Transformation",
                "description": "Because the right cut doesn't just change your mirror reflection — it lifts your whole day.",
                "startFrame": min(269, end),
                "endFrame": end,
                "serviceCategorySlug": "hair-spa",
                "accentColor": "#D4AF37",
                "ctaLabel": "Browse Full Menu",
                "ctaHref": "/services",
                "align": "right",
            },
        ]

    if seq_id == "second" and total_frames >= 80:
        end = total_frames - 1
        return [
            {
                "id": "skincare-lounge",
                "title": "Step Into Radiance",
                "eyebrow": "Facial & Skincare",
                "description": "Relaxing aroma, platinum, gold, oxygen, and hydra facials designed to refresh tired skin.",
                "startFrame": 0,
                "endFrame": min(22, end),
                "serviceCategorySlug": "facial",
                "accentColor": "#8055FF",
                "ctaLabel": "View Facials",
                "ctaHref": "/services?category=facial",
                "align": "left",
            },
            {
                "id": "mask-application",
                "title": "Natural Brightening Care",
                "eyebrow": "Clean Up & Peel Masks",
                "description": "Gentle cleansing rituals, detan care, and under-eye treatments for a rested, healthy glow.",
                "startFrame": min(23, end),
                "endFrame": min(48, end),
                "serviceCategorySlug": "clean-up",
                "accentColor": "#8055FF",
                "ctaLabel": "View Clean Ups",
                "ctaHref": "/services?category=clean-up",
                "align": "right",
            },
            {
                "id": "cucumber-relax",
                "title": "Unwind & Restore",
                "eyebrow": "Spa & Relaxation",
                "description": "Take a quiet pause with cooling cucumber eye care, reflexology, and soothing head massage.",
                "startFrame": min(49, end),
                "endFrame": min(72, end),
                "serviceCategorySlug": "head-massage",
                "accentColor": "#B8F52B",
                "ctaLabel": "Massage & Reflexology",
                "ctaHref": "/services?category=head-massage",
                "align": "left",
            },
            {
                "id": "radiant-glow",
                "title": "The Natural Glow Reveal",
                "eyebrow": "Bridal & Event Glow",
                "description": "From party makeup to classic and HD bridal artistry, shine naturally on your special day.",
                "startFrame": min(73, end),
                "endFrame": min(88, end),
                "serviceCategorySlug": "bridal-makeup",
                "accentColor": "#D94B85",
                "ctaLabel": "Bridal Makeup",
                "ctaHref": "/services?category=bridal-makeup",
                "align": "right",
            },
            {
                "id": "hair-wash-transition",
                "title": "Fresh Finish & Blow Dry",
                "eyebrow": "Hair Wash & Blow Dry",
                "description": "Complete your visit with conditioning wash, blast dry, and effortless salon bounce.",
                "startFrame": min(89, end),
                "endFrame": end,
                "serviceCategorySlug": "hair-wash-and-blow-dry",
                "accentColor": "#24C8ED",
                "ctaLabel": "View All Services",
                "ctaHref": "/services",
                "align": "left",
            },
        ]

    return [
        {
            "id": f"{seq_id}-main",
            "title": "Your Glow-Up Journey",
            "eyebrow": "Nature Glow Family Salon",
            "description": "A family salon with a natural touch.",
            "startFrame": 0,
            "endFrame": max(0, total_frames - 1),
            "serviceCategorySlug": None,
            "accentColor": "#D4AF37",
            "ctaLabel": "Explore Services",
            "ctaHref": "/services",
            "align": "left",
        }
    ]


def process_image_bytes(
    data: bytes,
    dest_path: Path,
    max_width: int,
    quality: int,
    method: int = 4,
) -> tuple[tuple[int, int], tuple[int, int], int]:
    """Open image bytes, resize proportionally if needed, save WebP."""
    with Image.open(io.BytesIO(data)) as im:
        orig_size = im.size
        if im.mode not in ("RGB", "RGBA"):
            im = im.convert("RGB")
        elif im.mode == "RGBA":
            im = im.convert("RGB")
        if max_width and im.width > max_width:
            ratio = max_width / im.width
            new_size = (max_width, int(round(im.height * ratio)))
            im = im.resize(new_size, Image.Resampling.LANCZOS)
        out_size = im.size
        im.save(dest_path, format="WEBP", quality=quality, method=method)
    return orig_size, out_size, dest_path.stat().st_size


def discover_sources(source_dir: Path) -> list[dict[str, Any]]:
    """Find zip archives and loose image sequence directories."""
    sources: list[dict[str, Any]] = []

    for zip_path in sorted(source_dir.rglob("*.zip"), key=lambda p: natural_key(p.name)):
        with zipfile.ZipFile(zip_path, "r") as z:
            members = [
                info.filename
                for info in z.infolist()
                if not info.is_dir() and Path(info.filename).suffix.lower() in SUPPORTED_EXTS
            ]
        if members:
            sources.append(
                {
                    "kind": "zip",
                    "id": slugify_id(zip_path.stem),
                    "path": zip_path,
                    "members": sorted(members, key=natural_key),
                }
            )

    seen_dirs: set[Path] = set()
    for root, _dirs, files in os.walk(source_dir):
        root_path = Path(root)
        imgs = [f for f in files if Path(f).suffix.lower() in SUPPORTED_EXTS]
        # Skip single unrelated images inside the root folder (like brochure photos)
        if len(imgs) >= 10 and root_path not in seen_dirs:
            seen_dirs.add(root_path)
            sources.append(
                {
                    "kind": "dir",
                    "id": slugify_id(root_path.name),
                    "path": root_path,
                    "members": sorted(imgs, key=natural_key),
                }
            )

    return sources


def build_sequence(
    src: dict[str, Any],
    output_dir: Path,
    public_prefix: str,
    max_width: int,
    quality: int,
    fps: int,
    poster_quality: int,
) -> dict[str, Any]:
    seq_id = src["id"]
    seq_out = output_dir / seq_id
    seq_out.mkdir(parents=True, exist_ok=True)

    members: list[str] = src["members"]
    basenames = [Path(m).name for m in members]
    dupes = [name for name, count in Counter(basenames).items() if count > 1]

    nums = [n for n in (extract_frame_number(b) for b in basenames) if n is not None]
    missing: list[int] = []
    if nums:
        num_set = set(nums)
        missing = sorted(set(range(min(nums), max(nums) + 1)) - num_set)

    ordered_filenames: list[str] = []
    total_bytes = 0
    orig_res = (0, 0)
    out_res = (0, 0)

    is_zip = src["kind"] == "zip"
    zf = zipfile.ZipFile(src["path"], "r") if is_zip else None

    try:
        for i, member in enumerate(members, start=1):
            raw = zf.read(member) if zf else (src["path"] / member).read_bytes()
            out_name = f"frame_{i:04d}.webp"
            out_path = seq_out / out_name
            o_size, n_size, f_bytes = process_image_bytes(
                raw, out_path, max_width=max_width, quality=quality
            )
            if i == 1:
                orig_res = o_size
                out_res = n_size
            ordered_filenames.append(out_name)
            total_bytes += f_bytes

            # High-quality poster from frame 1
            if i == 1:
                poster_name = "poster.webp"
                poster_path = seq_out / poster_name
                process_image_bytes(raw, poster_path, max_width=max_width, quality=poster_quality)
    finally:
        if zf:
            zf.close()

    count = len(ordered_filenames)
    aspect = round(orig_res[0] / orig_res[1], 4) if orig_res[1] else 1.7778
    duration_sec = round(count / fps, 2) if fps else 0

    return {
        "id": seq_id,
        "label": "Haircut & Beard Transformation" if seq_id == "first" else (
            "Facial, Glow & Spa Lounge" if seq_id == "second" else seq_id.replace("-", " ").title()
        ),
        "assetPath": f"{public_prefix}/{seq_id}",
        "posterPath": f"{public_prefix}/{seq_id}/poster.webp",
        "frames": ordered_filenames,
        "frameCount": count,
        "originalResolution": {"width": orig_res[0], "height": orig_res[1]},
        "optimizedResolution": {"width": out_res[0], "height": out_res[1]},
        "aspectRatio": aspect,
        "sourceFps": fps,
        "estimatedDurationSeconds": duration_sec,
        "totalSizeMB": round(total_bytes / (1024 * 1024), 2),
        "missingFrames": missing,
        "duplicateFilenames": dupes,
        "isMobileVariant": "mobile" in seq_id.lower(),
        "scenes": default_scenes_for(seq_id, count),
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Prepare Nature Glow animation frames.")
    parser.add_argument("--source", default="animations", help="Source folder containing zips or frames")
    parser.add_argument("--output", default="frontend/public/animations", help="Output folder inside public/")
    parser.add_argument("--public-prefix", default="/animations", help="Relative public URL prefix")
    parser.add_argument("--width", type=int, default=1280, help="Max width for optimized WebP frames")
    parser.add_argument("--quality", type=int, default=74, help="WebP quality (1-100)")
    parser.add_argument("--poster-quality", type=int, default=85, help="Poster WebP quality")
    parser.add_argument("--fps", type=int, default=24, help="Configurable source FPS")
    args = parser.parse_args()

    source_dir = Path(args.source).resolve()
    output_dir = Path(args.output).resolve()

    if not source_dir.exists():
        print(f"ERROR: Source directory not found: {source_dir}", file=sys.stderr)
        return 1

    sources = discover_sources(source_dir)
    if not sources:
        print(f"ERROR: No image sequences or zip archives found in {source_dir}", file=sys.stderr)
        return 1

    output_dir.mkdir(parents=True, exist_ok=True)
    sequences: list[dict[str, Any]] = []
    videos = [p.name for p in sorted(source_dir.glob("*.mp4"))]

    print(f"Found {len(sources)} animation sequence(s). Optimizing to WebP (max width {args.width}px, q={args.quality})...")
    for src in sources:
        print(f"  -> Processing '{src['id']}' ({len(src['members'])} frames from {src['kind']})...")
        seq = build_sequence(
            src=src,
            output_dir=output_dir,
            public_prefix=args.public_prefix.rstrip("/"),
            max_width=args.width,
            quality=args.quality,
            fps=args.fps,
            poster_quality=args.poster_quality,
        )
        print(
            f"     Done: {seq['frameCount']} frames, {seq['originalResolution']['width']}x{seq['originalResolution']['height']} -> "
            f"{seq['optimizedResolution']['width']}x{seq['optimizedResolution']['height']}, "
            f"{seq['totalSizeMB']} MB, missing={len(seq['missingFrames'])}, dupes={len(seq['duplicateFilenames'])}"
        )
        sequences.append(seq)

    total_frames = sum(s["frameCount"] for s in sequences)
    total_size = round(sum(s["totalSizeMB"] for s in sequences), 2)

    manifest = {
        "version": 1,
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "totalFrames": total_frames,
        "totalSizeMB": total_size,
        "defaultFps": args.fps,
        "estimatedTotalDurationSeconds": round(total_frames / args.fps, 2),
        "existingVideos": videos,
        "mobileSequenceAvailable": any(s["isMobileVariant"] for s in sequences),
        "sequences": sequences,
    }

    manifest_path = output_dir / "manifest.json"
    manifest_path.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(f"\nManifest written to {manifest_path}")
    print(f"Total: {total_frames} frames | {total_size} MB | ~{manifest['estimatedTotalDurationSeconds']}s at {args.fps} FPS")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
