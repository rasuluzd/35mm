# Cuts the web media for the 3D page from the frames render.py leaves in render/<camera>/:
#   lens, perfume, grillz      8 s loops: the camera swings over on frames 1-97 and back on the same frames; the grillz
#                              then cut to 4 s of the stones up close
#   grillz-turn                8 s: the swing alone, which opens the page
#   lens-close                 8 s: the focus goes in to the iris and out again
#   perfume-made               8 s: the same swing, first as a drawing, then as a grey model, then finished (looks.py)
#   perfume-colours            4 s: the close shot in four colours, a second each (looks.py)
#   lens-open                  8 s: the lens goes together and comes apart (lens_open.py), in scope and upright for phones
#   lalux                      17 s: three effects from the film made for Lalux, one after the other
# Each as <name>.mp4 and <name>-720.mp4, with a poster checked against the video's decoded frame 0.
# python package.py [name ...]      with numpy, Pillow and imageio_ffmpeg
import hashlib
import itertools
import json
import os
import subprocess
import sys

import imageio_ffmpeg
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, "..", "..", "public", "media", "cgi-cases")
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
W, H, FPS = 1080, 1350, 24
SIZES = {"": (W, H, 22), "-720": (720, 900, 24)}  # suffix: width, height, crf
SCOPE = (1920, 810, 22)
BACK = range(96, 1, -1)
SWING = [*range(1, 98), *BACK]
FRAMES = {study: [(f"{study}-hero", f) for f in SWING] for study in ("lens", "perfume", "grillz")}
FRAMES["grillz"] += [("grillz-macro", f) for f in range(101, 197)]
FRAMES["grillz-turn"] = [("grillz-hero", f) for f in SWING]
FRAMES["lens-close"] = [("lens-macro", f) for f in (*range(101, 197), *range(195, 101, -1))]
FRAMES["perfume-made"] = [("perfume-hero-lines" if f < 33 else "perfume-hero-clay" if f < 65 else "perfume-hero", f) for f in range(1, 98)] + [("perfume-hero", f) for f in BACK]
FRAMES["perfume-colours"] = [("perfume-macro" + colour, f) for colour, start in (("-green", 101), ("-rose", 125), ("-blue", 149), ("", 173)) for f in range(start, start + 24)]
FRAMES["lens-open"] = [("lens-open", f) for f in SWING]
# Lalux: runs of frames in the delivered film, each with the 4:5 part of the picture that is shown. The outfit that changes in a
# spin, the ring out of the dark (its engraving stands further right), and the road sign from where the camera has found focus.
FILM = os.path.expanduser("~/Downloads/uten ai.mp4")
EFFECTS = [(165, 271, "1728:2160:720:0"), (526, 619, "1728:2160:576:0"), (619, 632, "1728:2160:706:0"), (632, 638, "1728:2160:576:0"),
           (734, 918, "1104:1380:1024:270")]
LEANER = {"grillz": 5, "grillz-turn": 5, "lalux": 5}  # crf steps up: stones that glitter from edge to edge make heavy files, and nobody sees these


def pictures(name, suffix):
    if name != "lalux":
        for camera, frame in FRAMES[name]:
            camera += "-tall" if (name, suffix) == ("lens-open", "-720") else ""
            yield Image.open(os.path.join(ROOT, "render", camera, f"{frame:04d}.png")).convert("RGB")
        return
    for first, end, part in EFFECTS:
        take = f"trim=start_frame={first}:end_frame={end},crop={part},scale={W}:{H}:flags=lanczos:in_color_matrix=bt709"
        run = subprocess.Popen([FFMPEG, "-loglevel", "error", "-i", FILM, "-vf", take, "-fps_mode", "passthrough", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
        count = 0
        while data := run.stdout.read(W * H * 3):
            count += 1
            yield Image.frombytes("RGB", (W, H), data)
        assert run.wait() == 0 and count == end - first, (FILM, first, end, count)


def encode(name, suffix):
    width, height, crf = SCOPE if (name, suffix) == ("lens-open", "") else SIZES[suffix]
    crf += LEANER.get(name, 0)
    out = os.path.join(OUT, f"{name}{suffix}")
    frames = pictures(name, suffix)
    first = next(frames)
    # aq-mode 3 keeps the dark gradients from banding.
    # The colours are BT.709 and say so, or browsers guess and the picture shifts when it takes over from its poster.
    run = subprocess.Popen([FFMPEG, "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "%dx%d" % first.size, "-r", str(FPS), "-i", "-",
                            "-vf", f"scale={width}:{height}:flags=lanczos:out_color_matrix=bt709:out_range=tv,setsar=1", "-pix_fmt", "yuv420p",
                            "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
                            "-c:v", "libx264", "-preset", "slow", "-crf", str(crf), "-aq-mode", "3", "-profile:v", "high", "-level:v", "4.0",
                            "-g", "48", "-movflags", "+faststart", "-an", out + ".mp4"], stdin=subprocess.PIPE)
    for image in itertools.chain([first], frames):
        assert image.size == first.size and width / height == image.width / image.height, (name, suffix, image.size)
        run.stdin.write(image.tobytes())
    run.stdin.close()
    if run.wait():
        raise SystemExit(f"{name}{suffix}: ffmpeg failed")
    # The poster is the video's first frame, or the picture jumps when playback starts.
    poster = first.resize((width, height), Image.LANCZOS)
    poster.save(out + ".webp", quality=84, method=6)
    raw = subprocess.run([FFMPEG, "-loglevel", "error", "-i", out + ".mp4", "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
    decoded = np.frombuffer(raw, np.uint8).reshape(height, width, 3).astype(float)
    difference = float(np.abs(decoded - np.asarray(Image.open(out + ".webp").convert("RGB"), float)).mean())
    if difference > 6:
        raise SystemExit(f"{name}{suffix}: the poster differs from frame 0 ({difference:.1f})")
    print(f"{name}{suffix}", os.path.getsize(out + ".mp4") // 1024, "KB, poster off by", round(difference, 2), flush=True)


for name in sys.argv[1:] or [*FRAMES, "lalux"]:
    for suffix in SIZES:
        encode(name, suffix)
files = {}
for file in sorted(os.listdir(OUT)):
    if file.endswith((".mp4", ".webp")):
        data = open(os.path.join(OUT, file), "rb").read()
        files[file] = {"bytes": len(data), "sha256": hashlib.sha256(data).hexdigest()}
with open(os.path.join(OUT, "manifest.json"), "w", newline="\n") as f:
    json.dump({"title": "35MM CGI studies", "kind": "Original studio CGI studies made in Blender 5.2 (Cycles). Not client productions, but for lalux: three effects cut from the film made for Lalux.",
               "scripts": "assets/cgi-cases: studio.py, lens.py, lens_open.py, perfume.py, looks.py, grillz.py, render.py, package.py; the 35MM mark: logo.py, render_case.py, scripts/encode-cgi-loops.py", "files": files}, f, indent=1)
