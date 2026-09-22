"""Pick real supporting frames from each full film delivery for the project pages.

Scene cuts are detected with ffmpeg; candidates too dark, too flat (title/black cards) or too close
to the head/tail are dropped, then up to four frames spread across the film are kept.
Nothing is generated: every output is a decoded frame of the supplied film.

    python scripts/extract-film-frames.py
"""
import json, os, re, subprocess
from io import BytesIO
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILMS = os.path.join(ROOT, "public", "media", "films")
OUT = os.path.join(ROOT, "public", "media", "frames")
FFMPEG = r"C:\Users\rasul\AppData\Local\Programs\Python\Python313\Lib\site-packages\imageio_ffmpeg\binaries\ffmpeg-win-x86_64-v7.1.exe"
os.makedirs(OUT, exist_ok=True)
ids = {"ilden": "ilden", "tokyo": "tokyo", "oslo": "oslo", "jewels": "jewels", "megamo": "megamo", "texyy": "texyy",
       "the-team": "the-team", "hoang": "hoang", "brodre": "brodre", "darlig-taper": "darlig-taper",
       "spillervinne": "spillervinne", "lokern": "lokern", "pauserommet": "pauserommet", "passages": "passages",
       "solstreif": "shadows-of-evil"}

def duration(path):
    info = subprocess.run([FFMPEG, "-hide_banner", "-i", path], capture_output=True, text=True).stderr
    h, m, s = re.search(r"Duration: (\d+):(\d+):([\d.]+)", info).groups()
    return int(h) * 3600 + int(m) * 60 + float(s)

manifest = {}
for id_, media in ids.items():
    path = os.path.join(FILMS, f"{media}-full.mp4")
    total = duration(path)
    log = subprocess.run([FFMPEG, "-hide_banner", "-i", path, "-vf", "select='gt(scene,0.28)',showinfo", "-an", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    cuts = [float(x) for x in re.findall(r"pts_time:([\d.]+)", log)]
    # Sample just after each cut (the settled shot), plus a regular grid for single-shot films.
    candidates = sorted({round(min(total - 1.2, c + 0.6), 2) for c in cuts} | {round(total * f, 2) for f in (0.18, 0.38, 0.58, 0.78)})
    scored = []
    for t in candidates:
        if t < 1.0 or t > total - 1.5: continue
        raw = subprocess.run([FFMPEG, "-hide_banner", "-loglevel", "error", "-ss", f"{t:.3f}", "-i", path, "-frames:v", "1",
                              "-vf", "scale=160:-2", "-f", "image2pipe", "-vcodec", "png", "-"], capture_output=True).stdout
        if not raw: continue
        a = np.asarray(Image.open(BytesIO(raw)).convert("L")).astype(np.float32) / 255
        mean, spread = a.mean(), a.std()
        if mean < 0.07 or spread < 0.06: continue
        scored.append((t, mean, spread))
    # Keep four frames spread over the film, preferring textured frames.
    chosen = []
    for target in (0.2, 0.42, 0.64, 0.86):
        pool = [c for c in scored if all(abs(c[0] - k) > total * 0.08 for k in chosen)]
        if not pool: break
        best = min(pool, key=lambda c: abs(c[0] / total - target) - c[2] * 0.6)
        chosen.append(best[0])
    chosen.sort()
    files = []
    for n, t in enumerate(chosen, 1):
        raw = subprocess.run([FFMPEG, "-hide_banner", "-loglevel", "error", "-ss", f"{t:.3f}", "-i", path, "-frames:v", "1",
                              "-vf", "scale='min(1600,iw)':-2", "-f", "image2pipe", "-vcodec", "png", "-"], capture_output=True).stdout
        im = Image.open(BytesIO(raw)).convert("RGB")
        name = f"{id_}-{n}.webp"
        im.save(os.path.join(OUT, name), quality=80, method=6)
        files.append({"src": f"/media/frames/{name}", "time": t, "width": im.width, "height": im.height})
    manifest[id_] = {"source": f"/media/films/{media}-full.mp4", "duration": round(total, 2), "frames": files}
    print(id_, [f["time"] for f in files])

json.dump(manifest, open(os.path.join(OUT, "manifest.json"), "w"), indent=2)
