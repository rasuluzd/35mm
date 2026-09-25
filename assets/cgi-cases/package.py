# Builds the web media for the CGI studies from the rendered passes in render/:
#   <case>.mp4 / <case>-720.mp4   8 s breakdown loop: model (wire) -> light (clay) -> final -> model, hard cuts
#   reel.mp4 / reel-720.mp4       24 s hero reel: six 4 s shots (the three loops and hero_cameras.py's three moves), hard cuts
#   <name>.webp / <name>-720.webp posters, each checked against its video's decoded frame 0
# Run with the Python 3.13 that has numpy + Pillow; ffmpeg from imageio_ffmpeg.
import json, hashlib, os, subprocess, sys, tempfile
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.abspath(__file__))
RENDER = os.path.join(ROOT, "render")
OUT = os.path.join(os.path.dirname(os.path.dirname(ROOT)), "public", "media", "cgi-cases")
FFMPEG = r"C:\Users\rasul\AppData\Local\Programs\Python\Python313\Lib\site-packages\imageio_ffmpeg\binaries\ffmpeg-win-x86_64-v7.1.exe"
W, H, FRAMES, FPS = 1080, 1350, 192, 24
SIZES = {"": (1080, 1350, 23), "-720": (720, 900, 25)}   # suffix: width, height, crf

# The breakdown cuts where the old seam used to cross: 54 (model -> light), 96 (light -> final), 174 (final -> model).
# cgi-media.ts reads the same boundaries as seconds (2.25, 4, 7.25).
CUTS = [(1, 53, "wire"), (54, 95, "clay"), (96, 173, "final"), (174, 192, "wire")]
# The clay pass renders bright against the dark site; bring it down to sit between wire and final.
TONE = {"clay": 0.74}

# The hero reel, in order: (case, pass folder, first frame). Each shot is 96 frames. cgi-media.ts labels them.
REEL = [("product", "final", 97), ("space", "hero", 97), ("logo", "final", 97),
        ("product", "hero", 81), ("space", "final", 97), ("logo", "hero", 97)]
SHOT = 96


def load(case, pass_name, frame):
    image = np.asarray(Image.open(os.path.join(RENDER, f"{case}-{pass_name}", f"{frame:04d}.png")).convert("RGB"), dtype=np.float32)
    return image * TONE.get(pass_name, 1.0)


def breakdown_pass(frame):
    return next(name for first, last, name in CUTS if first <= frame <= last)


def encode(pattern, out, width, height, crf, cuts):
    """Hard cuts land on keyframes, so the page can seek straight to a stage or a shot."""
    keys = ",".join(f"{(frame - 1) / FPS:.4f}" for frame in cuts)
    subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", pattern,
                    "-vf", f"scale={width}:{height}:flags=lanczos", "-c:v", "libx264", "-preset", "slow", "-crf", str(crf),
                    "-g", "48", "-force_key_frames", keys, "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", out], check=True)


def poster(first_png, video, out, width, height):
    """The poster is the loop's frame 0, or the picture jumps when playback starts."""
    Image.open(first_png).convert("RGB").resize((width, height), Image.LANCZOS).save(out, quality=84)
    with tempfile.TemporaryDirectory() as tmp:
        frame0 = os.path.join(tmp, "frame0.png")
        subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-i", video, "-frames:v", "1", frame0], check=True)
        a = np.asarray(Image.open(frame0).convert("RGB"), dtype=np.float32)
    b = np.asarray(Image.open(out).convert("RGB"), dtype=np.float32)
    difference = float(np.abs(a - b).mean())
    if a.shape != b.shape or difference > 6:
        raise SystemExit(f"{out}: poster differs from frame 0 ({difference:.1f})")
    return difference


def sequence(frames, tmp):
    """frames: iterable of float images, written as a numbered PNG sequence."""
    for index, image in enumerate(frames, start=1):
        Image.fromarray(np.clip(image, 0, 255).astype(np.uint8)).save(os.path.join(tmp, f"{index:04d}.png"))
    return os.path.join(tmp, "%04d.png"), os.path.join(tmp, "0001.png")


def sha(path):
    return hashlib.sha256(open(path, "rb").read()).hexdigest()


def publish(name, frames, cuts, checks):
    with tempfile.TemporaryDirectory() as tmp:
        pattern, first = sequence(frames, tmp)
        for suffix, (width, height, crf) in SIZES.items():
            video = os.path.join(OUT, f"{name}{suffix}.mp4")
            encode(pattern, video, width, height, crf, cuts)
            checks[f"{name}{suffix}"] = round(poster(first, video, os.path.join(OUT, f"{name}{suffix}.webp"), width, height), 2)
    print("packaged", name, flush=True)


def main(targets):
    os.makedirs(OUT, exist_ok=True)
    checks = {}
    for case in (t for t in targets if t != "reel"):
        publish(case, (load(case, breakdown_pass(f), f) for f in range(1, FRAMES + 1)), [first for first, _, _ in CUTS], checks)
    if "reel" in targets:
        frames = (load(case, pass_name, start + i) for case, pass_name, start in REEL for i in range(SHOT))
        publish("reel", frames, [1 + SHOT * k for k in range(len(REEL))], checks)
    manifest = {"title": "35mm CGI studies", "kind": "Original studio CGI studies authored in Blender 5.2.1 (Cycles/OptiX). Not client productions.",
                "scripts": ["assets/cgi-cases/common.py", "product.py", "logo.py", "space.py", "hero_cameras.py", "render_case.py", "render_shot.py", "package.py"],
                "breakdown": {"frames": FRAMES, "fps": FPS, "cuts": CUTS}, "reel": {"shot_frames": SHOT, "shots": REEL},
                "sizes": {suffix or "full": [w, h] for suffix, (w, h, _) in SIZES.items()}, "poster_frame0_difference": checks, "files": {}}
    for name in sorted(os.listdir(OUT)):
        if name.endswith((".mp4", ".webp")):
            path = os.path.join(OUT, name)
            manifest["files"][name] = {"bytes": os.path.getsize(path), "sha256": sha(path)}
    json.dump(manifest, open(os.path.join(OUT, "manifest.json"), "w"), indent=1)


if __name__ == "__main__":
    main(sys.argv[1:] or ["product", "logo", "space", "reel"])
