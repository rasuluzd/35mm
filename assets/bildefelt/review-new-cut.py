"""Extract source-only contact sheets for the 18 September editorial pass."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import subprocess
from PIL import Image, ImageDraw, ImageFont
import imageio_ffmpeg

ROOT = Path(__file__).resolve().parents[2]
SOURCE = Path.home() / "Downloads/35mm_material"
OUTPUT = ROOT / "assets/bildefelt/new-cut-review"
OUTPUT.mkdir(parents=True, exist_ok=True)
FF = imageio_ffmpeg.get_ffmpeg_exe()
FONT = ImageFont.truetype("C:/Windows/Fonts/arial.ttf", 20)
SHOTS = {
    "architecture": ("hoang.mp4", [0.2, 0.6, 1.0, 1.4, 6.8, 7.0, 7.4, 7.8, 8.2, 9.0, 10, 11]),
    "campaign": ("the team.mp4", [19.3, 19.7, 20.1, 20.5, 22.8, 23.0, 23.2, 23.4, 23.6, 23.8, 24.0, 24.2]),
    "passage": ("uten tekst pr.mp4", [24.3, 24.6, 24.9, 25.2, 58.0, 58.5, 59.0, 63.5, 64.0, 65.0, 66.0, 66.8]),
    "facade": ("1920 50.mp4", [8.5, 9.0, 9.5, 10.0, 10.5, 11.0, 11.5, 12.0, 12.3, 12.6, 13.0, 13.5]),
}

def make_sheet(item):
    key, (source, times) = item
    canvas = Image.new("RGB", (1600, 980), "#1b1d1c")
    draw = ImageDraw.Draw(canvas)
    draw.text((12, 12), source, font=FONT, fill="white")
    for i, time in enumerate(times):
        dest = OUTPUT / f"{key}-{time:.2f}.jpg"
        subprocess.run([FF, "-hide_banner", "-loglevel", "error", "-y", "-ss", str(time), "-i", str(SOURCE / source), "-frames:v", "1", "-vf", "scale=384:266:force_original_aspect_ratio=decrease", "-q:v", "2", str(dest)], check=True)
        frame = Image.open(dest)
        x, y = 400 * (i % 4), 46 + 308 * (i // 4)
        canvas.paste(frame, (x + (400-frame.width)//2, y + (266-frame.height)//2))
        draw.text((x+9, y+274), f"{time:.2f}s", font=FONT, fill="white")
    canvas.save(OUTPUT / f"{key}-review.jpg", quality=94)
    print(key, flush=True)

with ThreadPoolExecutor(max_workers=2) as pool:
    list(pool.map(make_sheet, SHOTS.items()))
