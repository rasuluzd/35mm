"""Reproducible still extracts from supplied footage; no generative alterations."""
from pathlib import Path
import hashlib
import json
import subprocess
from PIL import Image
import imageio_ffmpeg

ROOT = Path(__file__).resolve().parents[2]
SOURCE = Path.home() / "Downloads/35mm_material"
OUTPUT = ROOT / "public/media/bildefelt/new-cut"
OUTPUT.mkdir(parents=True, exist_ok=True)
FF = imageio_ffmpeg.get_ffmpeg_exe()
SHOTS = [
    {"name": "hoang-escalator", "source": "hoang.mp4", "time_seconds": 0.6, "purpose": "Creative production section; full architectural composition with repeated diagonals and isolated human subject.", "ratio": "391 / 270", "alt_nb": "En mann i sort på en rulletrapp, omgitt av parallelle diagonaler i glass og metall."},
    {"name": "the-team-portrait", "source": "the team.mp4", "time_seconds": 19.7, "purpose": "The team project poster; completed graphic product composition with two full-length model cutouts and garments. The 24.2 second portrait candidate was rejected after full-resolution review for residual camera smear and partly closed eyes. Filename remains stable for the already integrated interface.", "ratio": "5 / 4", "alt_nb": "To modeller i turkise og blå klær sammen med produktbilder på en oransje bakgrunn."},
    {"name": "pauserommet-overhead", "source": "uten tekst pr.mp4", "time_seconds": 24.9, "crop": "3840:1620:0:270", "purpose": "Finished-work still accompanying the collaboration explanation. This is not production or behind-the-scenes documentation.", "ratio": "64 / 27", "alt_nb": "En person sett ovenfra på en brolagt sti mellom grønne skråninger og en trapp."},
    {"name": "lokern-night", "source": "1920 50.mp4", "time_seconds": 12.3, "purpose": "Quiet menu image; person and illuminated doorway remain complete within the architectural night composition.", "ratio": "16 / 9", "alt_nb": "En person ved en opplyst blå dør i en gul bygård om kvelden."},
]

def digest(path):
    h = hashlib.sha256()
    with path.open("rb") as stream:
        for block in iter(lambda: stream.read(1024*1024), b""):
            h.update(block)
    return h.hexdigest()

records = []
for shot in SHOTS:
    output = OUTPUT / f"{shot['name']}.webp"
    filters = ([f"crop={shot['crop']}"] if shot.get("crop") else []) + ["scale=1440:-1"]
    subprocess.run([FF, "-hide_banner", "-loglevel", "error", "-y", "-ss", str(shot["time_seconds"]), "-i", str(SOURCE / shot["source"]), "-frames:v", "1", "-vf", ",".join(filters), "-c:v", "libwebp", "-quality", "88", str(output)], check=True)
    with Image.open(output) as img:
        size = list(img.size)
    records.append({**shot, "file": output.name, "source_sha256": digest(SOURCE / shot["source"]), "output_sha256": digest(output), "bytes": output.stat().st_size, "size": size})
    print(output.name, size, output.stat().st_size, flush=True)

(OUTPUT / "provenance.json").write_text(json.dumps({"date": "2026-09-18", "review": "Dense source contact sheets in assets/bildefelt/new-cut-review, visually reviewed before selection.", "treatment": "Original source colours, downscaled only. Pauserommet removes previously confirmed fixed black bars only. No fabricated material, subject crop, colour treatment or generative alteration.", "stills": records}, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
