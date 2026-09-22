"""Textures for the 35mm CGI study: a 135 film strip carrying real 35mm stills, and the cartridge label.

Run from the repository root with the system Python (Pillow + NumPy):
    python assets/cgi-study/make_textures.py
"""
import os
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "assets", "cgi-study", "textures")
FILMS = os.path.join(ROOT, "public", "media", "films")
BARLOW = os.path.join(ROOT, "src", "app", "fonts", "barlow-condensed-latin-600-normal.woff")
INSTRUMENT = os.path.join(ROOT, "src", "app", "fonts", "instrument-sans-medium.ttf")
os.makedirs(OUT, exist_ok=True)

# ---------------------------------------------------------------- film strip
# 135 film drawn at 32 px per real millimetre; the texture is scale-free (the scene builds the cartridge at 28x).
MM = 32
HEIGHT = 35 * MM             # 1120 px: full film width
PITCH = 38 * MM              # 8 perforations per 36x24 frame
IMG_W, IMG_H = 36 * MM, 24 * MM
IMG_TOP = (HEIGHT - IMG_H) // 2
PERF_W, PERF_H, PERF_PITCH = int(2.8 * MM), int(1.98 * MM), int(4.75 * MM)
PERF_EDGE = int(1.9 * MM)

# Real supplied 35mm stills; the strip is an illustration built from the studio's own work.
frames = [
    ("pauserommet", "Pauserommet"), ("megamo", "Overhand"), ("hoang", "Operation Deichman"), ("ilden", "Ilden puster liv"),
    ("the-team", "The team"), ("jewels", "Grillz"), ("shadows-of-evil", "Solstreif"), ("tokyo", "54 / Tokyo"),
]
count = len(frames)
strip = Image.new("RGBA", (PITCH * count, HEIGHT), (10, 9, 8, 255))
draw = ImageDraw.Draw(strip)
edge_font = ImageFont.truetype(BARLOW, 38)
small_font = ImageFont.truetype(BARLOW, 30)
edge_ink = (222, 170, 96, 235)

for index, (media, title) in enumerate(frames):
    x0 = index * PITCH
    source = Image.open(os.path.join(FILMS, f"{media}.webp")).convert("RGB")
    picture = ImageOps.fit(source, (IMG_W, IMG_H), method=Image.LANCZOS, centering=(0.5, 0.5))
    # Print film holds a little less range than the digital master.
    picture = Image.eval(picture, lambda v: int(12 + v * 0.93))
    mask = Image.new("L", (IMG_W, IMG_H), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, IMG_W - 1, IMG_H - 1], radius=10, fill=255)
    strip.paste(picture, (x0 + (PITCH - IMG_W) // 2, IMG_TOP), mask)
    # Perforations (transparent) along both edges.
    for p in range(8):
        px = x0 + p * PERF_PITCH + (PERF_PITCH - PERF_W) // 2
        for py in (PERF_EDGE, HEIGHT - PERF_EDGE - PERF_H):
            draw.rounded_rectangle([px, py, px + PERF_W, py + PERF_H], radius=9, fill=(0, 0, 0, 0))
    # Edge print: stock name and frame numbers, like latent edge markings.
    number = index + 1
    draw.text((x0 + 60, 8), "35MM", font=edge_font, fill=edge_ink)
    draw.text((x0 + 250, 12), f"▸ {number}", font=small_font, fill=edge_ink)
    draw.text((x0 + PITCH // 2 + 60, 12), f"{number}A", font=small_font, fill=edge_ink)
    draw.text((x0 + PITCH - 330, HEIGHT - 46), title.upper(), font=small_font, fill=(222, 170, 96, 190))

strip.save(os.path.join(OUT, "film-strip.png"))
# Plain alpha for perforations; used by the clay pass so holes survive without the print.
alpha = strip.getchannel("A")
alpha.save(os.path.join(OUT, "film-strip-alpha.png"))

# ---------------------------------------------------------------- cartridge label
# Wraps the tin once: aspect matches circumference to printed height (2.244:1).
LW, LH = 3142, 1400
label = Image.new("RGB", (LW, LH), (36, 55, 57))
ld = ImageDraw.Draw(label)
# The diagonal seam of the 35mm hero, wrapped around the tin: petrol against silver.
seam = [(int(LW * 0.60), 0), (int(LW * 0.93), 0), (int(LW * 0.83), LH), (int(LW * 0.50), LH)]
ld.polygon(seam, fill=(214, 221, 218))
# Subtle printed tone variation so the tin does not read as a flat CG fill.
noise = (np.random.default_rng(35).normal(0, 3.2, (LH, LW, 1))).astype(np.float32)
arr = np.asarray(label).astype(np.float32) + noise
label = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
ld = ImageDraw.Draw(label)

mark = Image.open(os.path.join(OUT, "mark-black.png")).convert("RGBA")
mark_w = 760
mark = mark.resize((mark_w, int(mark.height * mark_w / mark.width)), Image.LANCZOS)
white_mark = Image.new("RGBA", mark.size, (236, 240, 237, 255))
white_mark.putalpha(mark.getchannel("A"))
# u = 0.25 faces the camera once the body is rotated in Blender.
cx = int(LW * 0.25)
label.paste(white_mark, (cx - mark_w // 2, int(LH * 0.36)), white_mark)
big = ImageFont.truetype(BARLOW, 128)
mid = ImageFont.truetype(BARLOW, 64)
tiny = ImageFont.truetype(INSTRUMENT, 34)
ld.text((cx - mark_w // 2, int(LH * 0.17)), "FILM · CGI · VFX", font=mid, fill=(214, 221, 218))
ld.text((cx - mark_w // 2, int(LH * 0.72)), "135 — 36", font=big, fill=(214, 221, 218))
ld.text((cx - mark_w // 2, int(LH * 0.855)), "STUDIO STUDY / BLENDER", font=tiny, fill=(170, 185, 185))
# Silver half carries a smaller dark mark and the DX code patch.
dark_mark = Image.new("RGBA", mark.size, (22, 35, 38, 255)); dark_mark.putalpha(mark.getchannel("A"))
small = dark_mark.resize((420, int(dark_mark.height * 420 / dark_mark.width)), Image.LANCZOS)
label.paste(small, (int(LW * 0.66), int(LH * 0.16)), small)
for row in range(2):
    for col in range(12):
        if (col * 7 + row * 3) % 5 in (0, 2):
            x = int(LW * 0.66) + col * 44; y = int(LH * 0.80) + row * 60
            ld.rectangle([x, y, x + 40, y + 54], fill=(18, 20, 20))
ld.text((int(LW * 0.66), int(LH * 0.70)), "35MM / STUDIO", font=tiny, fill=(36, 55, 57))
label.save(os.path.join(OUT, "cartridge-label.png"), quality=95)

# Knurled spool knob normal-ish bump (vertical ribs) for the plastic top.
ribs = Image.new("L", (1024, 128), 0)
rd = ImageDraw.Draw(ribs)
for i in range(24):
    x = i * 1024 / 24
    rd.rectangle([x, 0, x + 1024 / 48, 128], fill=255)
ribs.filter(ImageFilter.GaussianBlur(3)).save(os.path.join(OUT, "knob-ribs.png"))
print("textures", strip.size, label.size)
