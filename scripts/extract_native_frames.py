#!/usr/bin/env python3
"""
Nature Glow Family Salon — Native-FPS Frame Extractor & Continuity Auditor

Extracts frames from the original salon MP4 videos at their true native frame
rate (e.g., 24 FPS -> 360 frames per 15s clip = 720 total frames) into
optimized WebP files inside frontend/public/animations/, preserving ALL original
assets in animations/ completely untouched.

Also measures frame-to-frame visual difference (MAE on 64x36 grayscale thumbs)
to detect hard scene cuts so the frontend canvas engine disables subframe
blending across cuts and never creates ghosting.

Usage:
    python scripts/extract_native_frames.py
    python scripts/extract_native_frames.py --width 1280 --quality 70 --fps 24
"""

from __future__ import annotations

import argparse
import json
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from PIL import Image, ImageChops


def ffprobe_info(video_path: Path) -> dict[str, Any]:
    cmd = [
        "ffprobe",
        "-v", "error",
        "-select_streams", "v:0",
        "-show_entries", "stream=width,height,r_frame_rate,avg_frame_rate,duration,nb_frames",
        "-of", "json",
        str(video_path),
    ]
    out = subprocess.check_output(cmd, text=True)
    stream = json.loads(out)["streams"][0]
    num, den = map(int, stream["r_frame_rate"].split("/"))
    fps = round(num / den, 3) if den else 24.0
    return {
        "width": int(stream["width"]),
        "height": int(stream["height"]),
        "fps": fps,
        "duration": float(stream.get("duration", 0)),
        "nb_frames": int(stream.get("nb_frames", 0)),
    }


def detect_cuts(frame_paths: list[Path], threshold: float = 28.0) -> list[int]:
    """Return 0-based frame indices where a hard scene cut occurs."""
    cuts: list[int] = []
    prev_thumb: Image.Image | None = None
    for idx, fp in enumerate(frame_paths):
        with Image.open(fp) as im:
            thumb = im.convert("L").resize((64, 36), Image.Resampling.BILINEAR)
        if prev_thumb is not None:
            diff = ImageChops.difference(prev_thumb, thumb)
            hist = diff.histogram()
            total_px = 64 * 36
            mae = sum(val * count for val, count in enumerate(hist)) / total_px
            if mae >= threshold:
                cuts.append(idx)
        prev_thumb = thumb
    return cuts


def scaled_scenes(seq_id: str, total: int, old_total: int) -> list[dict[str, Any]]:
    """Map editorial scenes proportionally to the native 360-frame sequences."""
    def m(f: int) -> int:
        return min(total - 1, max(0, int(round(f * (total - 1) / max(1, old_total - 1)))))

    if seq_id == "first":
        return [
            {
                "id": "chair-arrival",
                "eyebrow": "Nature Glow Family Salon",
                "title": "A Grand Entrance",
                "description": "Our signature black-and-gold hydraulic chair arrives — your glow-up starts right here in Villupuram.",
                "startFrame": 0,
                "endFrame": m(35),
                "serviceCategorySlug": None,
                "accentColor": "#D4AF37",
                "ctaLabel": "Explore Services",
                "ctaHref": "/services",
                "align": "left",
            },
            {
                "id": "master-intro",
                "eyebrow": "Craft & Precision",
                "title": "Meet Your Grooming Master",
                "description": "Thoughtful styling, calm hospitality, and a natural touch crafted for every member of the family.",
                "startFrame": m(36),
                "endFrame": m(78),
                "serviceCategorySlug": "haircut",
                "accentColor": "#D4AF37",
                "ctaLabel": "View Haircuts",
                "ctaHref": "/services?category=haircut",
                "align": "left",
            },
            {
                "id": "messy-arrival",
                "eyebrow": "Men's & Family Grooming",
                "title": "Bad Hair Day? No Problem.",
                "description": "Walk in stressed and messy — take a seat and leave the transformation to us.",
                "startFrame": m(79),
                "endFrame": m(125),
                "serviceCategorySlug": "mens-grooming",
                "accentColor": "#B8F52B",
                "ctaLabel": "Men's Grooming",
                "ctaHref": "/services?category=mens-grooming",
                "align": "left",
            },
            {
                "id": "haircut-prep",
                "eyebrow": "Haircut & Hair Spa",
                "title": "Precision Haircuts & Styling",
                "description": "From straight cuts and U-cuts to advanced styling, every snip is tailored to suit your face.",
                "startFrame": m(126),
                "endFrame": m(170),
                "serviceCategorySlug": "haircut",
                "accentColor": "#D4AF37",
                "ctaLabel": "See Haircut Prices",
                "ctaHref": "/services?category=haircut",
                "align": "right",
            },
            {
                "id": "haircut-transform",
                "eyebrow": "Hair Treatments & Colour",
                "title": "Sharp Fade. Fresh Confidence.",
                "description": "Upgrade your look with smoothening, keratin, hair botox, or ammonia-free global colour.",
                "startFrame": m(171),
                "endFrame": m(225),
                "serviceCategorySlug": "hair-treatments",
                "accentColor": "#D94B85",
                "ctaLabel": "Explore Hair Treatments",
                "ctaHref": "/services?category=hair-treatments",
                "align": "left",
            },
            {
                "id": "beard-grooming",
                "eyebrow": "Classic Grooming",
                "title": "Signature Beard & Shave Ritual",
                "description": "Rich lather, sharp lines, and soothing finish for a clean, effortless look.",
                "startFrame": m(226),
                "endFrame": m(268),
                "serviceCategorySlug": "mens-grooming",
                "accentColor": "#D4AF37",
                "ctaLabel": "View Grooming",
                "ctaHref": "/services?category=mens-grooming",
                "align": "right",
            },
            {
                "id": "golden-reveal",
                "eyebrow": "The Transformation",
                "title": "Good Hair. Good Mood.",
                "description": "Because the right cut doesn't just change your mirror reflection — it lifts your whole day.",
                "startFrame": m(269),
                "endFrame": total - 1,
                "serviceCategorySlug": "hair-spa",
                "accentColor": "#D4AF37",
                "ctaLabel": "Browse Full Menu",
                "ctaHref": "/services",
                "align": "right",
            },
        ]

    return [
        {
            "id": "skincare-lounge",
            "eyebrow": "Facial & Skincare",
            "title": "Step Into Radiance",
            "description": "Relaxing aroma, platinum, gold, oxygen, and hydra facials designed to refresh tired skin.",
            "startFrame": 0,
            "endFrame": m(22),
            "serviceCategorySlug": "facial",
            "accentColor": "#8055FF",
            "ctaLabel": "View Facials",
            "ctaHref": "/services?category=facial",
            "align": "left",
        },
        {
            "id": "mask-application",
            "eyebrow": "Clean Up & Peel Masks",
            "title": "Natural Brightening Care",
            "description": "Gentle cleansing rituals, detan care, and under-eye treatments for a rested, healthy glow.",
            "startFrame": m(23),
            "endFrame": m(48),
            "serviceCategorySlug": "clean-up",
            "accentColor": "#8055FF",
            "ctaLabel": "View Clean Ups",
            "ctaHref": "/services?category=clean-up",
            "align": "right",
        },
        {
            "id": "cucumber-relax",
            "eyebrow": "Spa & Relaxation",
            "title": "Unwind & Restore",
            "description": "Take a quiet pause with cooling cucumber eye care, reflexology, and soothing head massage.",
            "startFrame": m(49),
            "endFrame": m(72),
            "serviceCategorySlug": "head-massage",
            "accentColor": "#B8F52B",
            "ctaLabel": "Massage & Reflexology",
            "ctaHref": "/services?category=head-massage",
            "align": "left",
        },
        {
            "id": "radiant-glow",
            "eyebrow": "Bridal & Event Glow",
            "title": "The Natural Glow Reveal",
            "description": "From party makeup to classic and HD bridal artistry, shine naturally on your special day.",
            "startFrame": m(73),
            "endFrame": m(88),
            "serviceCategorySlug": "bridal-makeup",
            "accentColor": "#D94B85",
            "ctaLabel": "Bridal Makeup",
            "ctaHref": "/services?category=bridal-makeup",
            "align": "right",
        },
        {
            "id": "hair-wash-transition",
            "eyebrow": "Hair Wash & Blow Dry",
            "title": "Fresh Finish & Blow Dry",
            "description": "Complete your visit with conditioning wash, blast dry, and effortless salon bounce.",
            "startFrame": m(89),
            "endFrame": total - 1,
            "serviceCategorySlug": "hair-wash-and-blow-dry",
            "accentColor": "#24C8ED",
            "ctaLabel": "View All Services",
            "ctaHref": "/services",
            "align": "left",
        },
    ]


def main() -> int:
    parser = argparse.ArgumentParser(description="Extract native-FPS WebP frames from original MP4 videos.")
    parser.add_argument("--source", default="animations", help="Folder containing first.mp4 and second.mp4")
    parser.add_argument("--output", default="frontend/public/animations", help="Public output directory")
    parser.add_argument("--width", type=int, default=1280, help="Target WebP width")
    parser.add_argument("--quality", type=int, default=68, help="WebP quality (0-100)")
    args = parser.parse_args()

    source_dir = Path(args.source).resolve()
    output_dir = Path(args.output).resolve()
    videos = sorted(source_dir.glob("*.mp4"))
    if not videos:
        print("ERROR: No MP4 videos found in animations/", file=sys.stderr)
        return 1

    sequences: list[dict[str, Any]] = []
    for vid in videos:
        seq_id = vid.stem.lower()
        info = ffprobe_info(vid)
        seq_out = output_dir / seq_id
        seq_out.mkdir(parents=True, exist_ok=True)

        # Clean old WebP frames in output only (NEVER touches originals in animations/)
        for old in seq_out.glob("frame_*.webp"):
            old.unlink()

        print(f"Extracting {vid.name} ({info['nb_frames']} frames @ {info['fps']} FPS -> {args.width}px WebP q={args.quality})...")
        cmd = [
            "ffmpeg", "-y", "-v", "error",
            "-i", str(vid),
            "-vf", f"scale={args.width}:-2:flags=lanczos",
            "-c:v", "libwebp",
            "-q:v", str(args.quality),
            "-compression_level", "4",
            str(seq_out / "frame_%04d.webp"),
        ]
        subprocess.check_call(cmd)

        frame_paths = sorted(seq_out.glob("frame_*.webp"))
        filenames = [p.name for p in frame_paths]
        total_bytes = sum(p.stat().st_size for p in frame_paths)

        # Poster from frame 1 (higher quality)
        poster_path = seq_out / "poster.webp"
        subprocess.check_call([
            "ffmpeg", "-y", "-v", "error",
            "-i", str(vid),
            "-frames:v", "1",
            "-vf", f"scale={args.width}:-2:flags=lanczos",
            "-c:v", "libwebp",
            "-q:v", "84",
            str(poster_path),
        ])

        cuts = detect_cuts(frame_paths, threshold=28.0)
        old_total = 294 if seq_id == "first" else 100

        with Image.open(frame_paths[0]) as im:
            opt_w, opt_h = im.size

        seq_entry = {
            "id": seq_id,
            "label": "Haircut & Beard Transformation" if seq_id == "first" else "Facial, Glow & Spa Lounge",
            "assetPath": f"/animations/{seq_id}",
            "posterPath": f"/animations/{seq_id}/poster.webp",
            "frames": filenames,
            "frameCount": len(filenames),
            "originalResolution": {"width": info["width"], "height": info["height"]},
            "optimizedResolution": {"width": opt_w, "height": opt_h},
            "aspectRatio": round(info["width"] / info["height"], 4),
            "sourceFps": info["fps"],
            "estimatedDurationSeconds": round(info["duration"], 2),
            "totalSizeMB": round(total_bytes / (1024 * 1024), 2),
            "missingFrames": [],
            "duplicateFilenames": [],
            "hardCutFrames": cuts,
            "isMobileVariant": False,
            "scenes": scaled_scenes(seq_id, len(filenames), old_total),
        }
        print(f"  -> {len(filenames)} frames | {seq_entry['totalSizeMB']} MB | hardCuts={cuts}")
        sequences.append(seq_entry)

    total_frames = sum(s["frameCount"] for s in sequences)
    total_size = round(sum(s["totalSizeMB"] for s in sequences), 2)
    manifest = {
        "version": 2,
        "sourceMode": "native_mp4_24fps",
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "totalFrames": total_frames,
        "totalSizeMB": total_size,
        "defaultFps": 24,
        "estimatedTotalDurationSeconds": round(sum(s["estimatedDurationSeconds"] for s in sequences), 2),
        "existingVideos": [v.name for v in videos],
        "mobileSequenceAvailable": False,
        "sequences": sequences,
    }
    manifest_path = output_dir / "manifest.json"
    manifest_path.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(f"\nDONE: {total_frames} native frames | {total_size} MB | {manifest['estimatedTotalDurationSeconds']}s -> {manifest_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
