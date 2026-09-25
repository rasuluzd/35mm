"""Short silent menu reels cut from the supplied full films (hard cuts, no grading).

    python scripts/encode-menu-reels.py
Arbeid: one moment from each of eight films. Tjenester: one moment per discipline.
"""
import json, os, subprocess, tempfile
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FF = r"C:\Users\rasul\AppData\Local\Programs\Python\Python313\Lib\site-packages\imageio_ffmpeg\binaries\ffmpeg-win-x86_64-v7.1.exe"
FILMS = os.path.join(ROOT, "public", "media", "films")
OUT = os.path.join(ROOT, "public", "media", "menu")
os.makedirs(OUT, exist_ok=True)
reels = {
  # (media file, start seconds, length)
  "work": [("ilden", 12.2, 1.25), ("the-team", 24.0, 1.25), ("megamo", 19.4, 1.25), ("pauserommet", 46.2, 1.25), ("shadows-of-evil", 9.6, 1.25), ("hoang", 3.6, 1.25), ("darlig-taper", 37.0, 1.25), ("tokyo", 12.6, 1.25)],
  "services": [("pauserommet", 58.2, 2.1), ("megamo", 12.9, 2.1), ("texyy", 7.9, 2.1), ("jewels", 13.6, 2.1)],
}
manifest = {}
for name, cuts in reels.items():
    for variant, (w, h, crf) in {"": (1280, 720, "26"), "-mobile": (854, 480, "27")}.items():
        tmp = tempfile.mkdtemp()
        parts = []
        for i, (media, start, length) in enumerate(cuts):
            part = os.path.join(tmp, f"{i}.mp4")
            subprocess.run([FF, "-y", "-hide_banner", "-loglevel", "error", "-ss", str(start), "-t", str(length), "-i", os.path.join(FILMS, f"{media}-full.mp4"),
                            "-vf", f"scale={w}:{h}:force_original_aspect_ratio=increase,crop={w}:{h},fps=24,setsar=1", "-an", "-c:v", "libx264", "-preset", "slow", "-crf", "14", "-pix_fmt", "yuv420p", part], check=True)
            parts.append(part)
        listing = os.path.join(tmp, "list.txt")
        open(listing, "w").write("".join(f"file '{p}'\n" for p in parts))
        dest = os.path.join(OUT, f"{name}{variant}.mp4")
        subprocess.run([FF, "-y", "-hide_banner", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", listing, "-c:v", "libx264", "-preset", "slow", "-crf", crf,
                        "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", dest], check=True)
        poster = os.path.join(OUT, f"{name}{variant}.webp")
        subprocess.run([FF, "-y", "-hide_banner", "-loglevel", "error", "-ss", "0.3", "-i", dest, "-frames:v", "1", "-c:v", "libwebp", "-quality", "78", poster], check=True)
        manifest[f"{name}{variant}"] = {"bytes": os.path.getsize(dest), "cuts": cuts}
json.dump(manifest, open(os.path.join(OUT, "manifest.json"), "w"), indent=2)
print(json.dumps({k: v["bytes"] for k, v in manifest.items()}))
