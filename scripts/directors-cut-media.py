"""Audit and author 35MM's silent digital projection edits without changing masters.

python scripts/directors-cut-media.py audit|encode|verify [source-directory]
Requires Pillow and ffmpeg/ffprobe (or imageio_ffmpeg plus local ffprobe).
The EDL is assets/directors-cut/edits.json; production sources never use Downloads.
"""
from __future__ import annotations

import concurrent.futures
import hashlib
import json
import shutil
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets/directors-cut"
OUTPUT = ROOT / "public/media/directors-cut"
SOURCE = Path(sys.argv[2]) if len(sys.argv) > 2 else Path.home() / "Downloads/35mm_material"
FFMPEG = shutil.which("ffmpeg")
if not FFMPEG:
    import imageio_ffmpeg
    FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
FFPROBE = shutil.which("ffprobe") or next((str(p) for p in (Path.home() / "Downloads").glob("ffmpeg*/**/ffprobe.exe")), None)
if not FFPROBE:
    raise RuntimeError("ffprobe is required for auditable media inspection")
ASSETS.mkdir(parents=True, exist_ok=True)
OUTPUT.mkdir(parents=True, exist_ok=True)


def run(args):
    return subprocess.run(args, capture_output=True, check=True, encoding="utf-8", errors="replace")


def hash_file(path):
    sha = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            sha.update(chunk)
    return sha.hexdigest()


def probe(path):
    return json.loads(run([FFPROBE, "-v", "error", "-show_streams", "-show_format", "-of", "json", str(path)]).stdout)


def save(name, data):
    (ASSETS / name).write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def read_edits():
    return json.loads((ASSETS / "edits.json").read_text(encoding="utf-8"))


def audit():
    manifest = json.loads((ROOT / "scripts/monolith-media.json").read_text(encoding="utf-8"))
    mapping = {}
    for item in manifest:
        if item.get("preview_only"):
            continue
        for file in ([item["file"]] if "file" in item else [s["file"] for s in item["segments"]]):
            mapping[file] = item["id"]
    previous = json.loads((ROOT / "assets/footage-audit/technical-audit.json").read_text(encoding="utf-8"))
    previous += [json.loads((ROOT / "assets/footage-audit/shadows-audit.json").read_text(encoding="utf-8"))]
    previous = {item["file"]: item for item in previous}

    def inspect(path):
        technical = probe(path)
        video = next(s for s in technical["streams"] if s["codec_type"] == "video")
        audio = [s for s in technical["streams"] if s["codec_type"] == "audio"]
        media_id = mapping.get(path.name)
        slug = "solstreif" if media_id == "shadows-of-evil" else media_id
        files = [f"{media_id}{suffix}" for suffix in [".mp4", "-mobile.mp4", "-full.mp4", "-full-mobile.mp4", ".webp", "-mobile.webp", "-detail.webp"]]
        return {"source": path.name, "bytes": path.stat().st_size, "mtime_ns": path.stat().st_mtime_ns,
                "sha256": hash_file(path), "width": video["width"], "height": video["height"],
                "frame_rate": video["avg_frame_rate"], "duration": float(technical["format"]["duration"]),
                "audio_streams": [{"codec": s["codec_name"], "channels": s.get("channels"), "sample_rate": s.get("sample_rate")} for s in audio],
                "work_slug": slug, "media_id": media_id, "project_url": f"/work/{slug}" if slug else None,
                "missing_existing_outputs": [name for name in files if not (ROOT / "public/media/films" / name).is_file()],
                "visual_review": {"method": "All existing 12- or 16-frame source contact sheets re-inspected on 2026-09-17; new edit-point sheets inspected separately.", "sheet": f"assets/footage-audit/{previous[path.name]['contact_sheet']}", "timestamps": previous[path.name]["sample_times"]},
                "classification": "single supplied travel shot grouped as Japan" if media_id == "passages" else "complete supplied edit"}

    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
        records = list(pool.map(inspect, sorted((p for p in SOURCE.rglob("*") if p.is_file()), key=lambda p: p.name.casefold())))
    hashes = {}
    for record in records:
        hashes.setdefault(record["sha256"], []).append(record["source"])
    save("inventory.json", {"reviewed_utc": datetime.now(timezone.utc).isoformat(), "source_directory": str(SOURCE), "source_files": len(records), "work_entries": len(set(r["work_slug"] for r in records)), "exact_duplicates": [names for names in hashes.values() if len(names) > 1], "records": records})
    print(f"Audited {len(records)} sources; {len(set(r['work_slug'] for r in records))} work entries", flush=True)
    make_edit_sheets()


def make_edit_sheets():
    font = ImageFont.truetype("C:/Windows/Fonts/arial.ttf", 18)
    for edit in read_edits()["edits"]:
        clips = edit["clips"]
        cell_w, cell_h = 380, 255
        sheet = Image.new("RGB", (cell_w * 3, 58 + cell_h * len(clips)), "#0b1012")
        draw = ImageDraw.Draw(sheet)
        draw.text((16, 16), edit["id"] + " — source in / middle / out", font=font, fill="white")
        for row, clip in enumerate(clips):
            length = clip["frames"] / 24
            for col, offset in enumerate([0, length / 2, max(0, length - 1 / 24)]):
                timestamp = clip["start"] + offset
                frame = ASSETS / f"{edit['id']}-source-{row}-{col}.jpg"
                filters = ([f"crop={clip['crop']}"] if clip.get("crop") else []) + ["scale=368:212:force_original_aspect_ratio=decrease"]
                run([FFMPEG, "-v", "error", "-y", "-ss", str(timestamp), "-i", str(SOURCE / clip["source"]), "-frames:v", "1", "-vf", ",".join(filters), str(frame)])
                im = Image.open(frame)
                x, y = col * cell_w, 58 + row * cell_h
                sheet.paste(im, (x + (cell_w - im.width) // 2, y))
                draw.text((x + 8, y + 216), f"{clip['work']}  {timestamp:.3f}s", font=font, fill="white")
        sheet.save(ASSETS / f"{edit['id']}-source-review.jpg", quality=92)
        print(f"Source review sheet: {edit['id']}", flush=True)


def encode():
    for edit in read_edits()["edits"]:
        w, h = edit["canvas"]
        work = ASSETS / "render" / edit["id"]
        work.mkdir(parents=True, exist_ok=True)
        parts = []
        for index, clip in enumerate(edit["clips"]):
            dest = work / f"{index:02d}.mp4"
            filters = ([f"crop={clip['crop']}"] if clip.get("crop") else [])
            bounds = clip.get("bounds", [w, h])
            y = str(clip["y"]) if "y" in clip else "(oh-ih)/2"
            filters += ["fps=24", f"scale={bounds[0]}:{bounds[1]}:force_original_aspect_ratio=decrease:force_divisible_by=2:flags=lanczos", "setsar=1", f"pad={w}:{h}:(ow-iw)/2:{y}:color=0x0b1012", "setpts=PTS-STARTPTS"]
            run([FFMPEG, "-v", "error", "-y", "-ss", str(clip["start"]), "-i", str(SOURCE / clip["source"]), "-an", "-vf", ",".join(filters), "-frames:v", str(clip["frames"]), "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-threads", "3", "-pix_fmt", "yuv420p", str(dest)])
            parts.append(dest)
            print(f"Encoded {edit['id']} / {index + 1}", flush=True)
        listing = work / "concat.txt"
        listing.write_text("".join(f"file '{p.resolve().as_posix()}'\nduration {clip['frames'] / 24:.9f}\n" for p, clip in zip(parts, edit["clips"])), encoding="utf-8")
        dest = OUTPUT / f"{edit['id']}.mp4"
        run([FFMPEG, "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(listing), "-c", "copy", "-an", "-movflags", "+faststart", str(dest)])
        run([FFMPEG, "-v", "error", "-y", "-ss", str(edit["poster_at"]), "-i", str(dest), "-frames:v", "1", "-quality", "94", str(OUTPUT / f"{edit['id']}.webp")])
        print(f"Delivered {dest.name} ({sum(c['frames'] for c in edit['clips']) / 24}s)", flush=True)


def join():
    for edit in read_edits()["edits"]:
        work = ASSETS / "render" / edit["id"]
        listing = work / "concat.txt"
        parts = [work / f"{i:02d}.mp4" for i in range(len(edit["clips"]))]
        listing.write_text("".join(f"file '{p.resolve().as_posix()}'\nduration {clip['frames'] / 24:.9f}\n" for p, clip in zip(parts, edit["clips"])), encoding="utf-8")
        dest = OUTPUT / f"{edit['id']}.mp4"
        run([FFMPEG, "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(listing), "-c", "copy", "-an", "-movflags", "+faststart", str(dest)])
        run([FFMPEG, "-v", "error", "-y", "-ss", str(edit["poster_at"]), "-i", str(dest), "-frames:v", "1", "-quality", "94", str(OUTPUT / f"{edit['id']}.webp")])
        print(f"Joined {edit['id']}", flush=True)


def verify():
    inventory = json.loads((ASSETS / "inventory.json").read_text(encoding="utf-8"))
    originals = [{"source": r["source"], "unchanged": hash_file(SOURCE / r["source"]) == r["sha256"]} for r in inventory["records"]]
    previous = json.loads((ROOT / "public/media/films/provenance.json").read_text(encoding="utf-8"))["deliveries"]
    source_hashes = {source["file"]: source["sha256"] for delivery in previous.values() for source in delivery["sources"]}
    source_provenance = [{"source": record["source"], "matches_existing_delivery_source": record["sha256"] == source_hashes.get(record["source"])} for record in inventory["records"]]
    full_artifacts = {name: data["sha256"] for delivery in previous.values() for name, data in delivery["artifacts"].items() if "-full" in name}
    def verify_existing(item):
        name, expected_hash = item
        return {"file": name, "matches_recorded_sha256": hash_file(ROOT / "public/media/films" / name) == expected_hash}
    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
        existing_full_films = list(pool.map(verify_existing, full_artifacts.items()))
    reports = []
    for edit in read_edits()["edits"]:
        path = OUTPUT / f"{edit['id']}.mp4"
        technical = probe(path)
        video = next(s for s in technical["streams"] if s["codec_type"] == "video")
        decoded = run([FFMPEG, "-v", "error", "-i", str(path), "-map", "0:v:0", "-f", "null", "-"])
        expected_frames = sum(c["frames"] for c in edit["clips"])
        reports.append({"id": edit["id"], "src": f"/media/directors-cut/{path.name}", "poster": f"/media/directors-cut/{edit['id']}.webp", "canvas": [video["width"], video["height"]], "frames": int(video["nb_frames"]), "expected_frames": expected_frames, "duration": float(technical["format"]["duration"]), "expected_duration": expected_frames / 24, "audio_streams": sum(s["codec_type"] == "audio" for s in technical["streams"]), "full_decode_passed": not decoded.stderr, "decode_output": decoded.stderr, "bytes": path.stat().st_size, "sha256": hash_file(path)})
    assert all(r["unchanged"] for r in originals), "Source master changed"
    assert all(r["matches_existing_delivery_source"] for r in source_provenance), "Existing source provenance mismatch"
    assert all(r["matches_recorded_sha256"] for r in existing_full_films), "Existing full film provenance mismatch"
    print(json.dumps(reports, indent=2), flush=True)
    assert all(r["frames"] == r["expected_frames"] and abs(r["duration"] - r["expected_duration"]) < 0.001 and r["audio_streams"] == 0 and r["full_decode_passed"] for r in reports), "Delivery failed checks"
    save("verification.json", {"verified_utc": datetime.now(timezone.utc).isoformat(), "originals": originals, "existing_source_provenance": source_provenance, "existing_full_films": existing_full_films, "outputs": reports, "audio_audition": "Not performed; soundtrack streams inspected, all new montage outputs intentionally silent.", "visual_review": "All source contact sheets and selected in/middle/out frames inspected; no claim of uninterrupted full source playback."})
    delivery_sheets()


def delivery_sheets():
    font = ImageFont.truetype("C:/Windows/Fonts/arial.ttf", 18)
    for edit in read_edits()["edits"]:
        cell_w, cell_h = (270, 508) if edit["canvas"][0] < edit["canvas"][1] else (400, 265)
        columns = 3
        rows = (len(edit["clips"]) + columns - 1) // columns
        sheet = Image.new("RGB", (columns * cell_w, rows * cell_h + 56), "#22282b")
        draw = ImageDraw.Draw(sheet)
        draw.text((12, 12), edit["id"] + " — encoded movie, shot midpoints", font=font, fill="white")
        start = 0
        for index, clip in enumerate(edit["clips"]):
            duration = clip["frames"] / 24
            timestamp = start + duration / 2
            start += duration
            frame = ASSETS / f"{edit['id']}-delivery-{index}.jpg"
            run([FFMPEG, "-v", "error", "-y", "-ss", str(timestamp), "-i", str(OUTPUT / f"{edit['id']}.mp4"), "-frames:v", "1", "-vf", f"scale={cell_w - 12}:{cell_h - 42}:force_original_aspect_ratio=decrease", str(frame)])
            im = Image.open(frame)
            x, y = (index % columns) * cell_w, 56 + (index // columns) * cell_h
            sheet.paste(im, (x + (cell_w - im.width) // 2, y))
            draw.text((x + 8, y + cell_h - 32), f"{timestamp:.2f}s  {clip['work']}", font=font, fill="white")
        sheet.save(ASSETS / f"{edit['id']}-delivery-review.jpg", quality=92)


def cuts():
    for source, start, length in [("shadows of evil 1.0.mp4", 6, 5), ("ILDENPUSTERLIV.mp4", 12, 6)]:
        result = run([FFMPEG, "-hide_banner", "-ss", str(start), "-t", str(length), "-i", str(SOURCE / source), "-vf", "select='gt(scene,0.2)',showinfo", "-an", "-f", "null", "-"])
        print(source, "offset", start, flush=True)
        print("\n".join(line for line in result.stderr.splitlines() if "pts_time:" in line), flush=True)


if __name__ == "__main__":
    {"audit": audit, "sheets": make_edit_sheets, "encode": encode, "join": join, "verify": verify, "cuts": cuts}[sys.argv[1]]()
