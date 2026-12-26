# Cuts the web media for the 3D page from the frames render.py leaves in render/<camera>/:
#   perfume, grillz            8 s loops: the camera swings over on frames 1-97 and back on the same frames; the grillz
#                              then cut to 4 s of the stones up close
#   grillz-turn                8 s: the swing alone, which opens the page
#   perfume-made               8 s: the same swing, first as a drawing, then as a grey model, then finished (looks.py)
#   perfume-colours            4 s: the close shot in four colours, a second each (looks.py)
#   forest-wide                14 s: the television sets in the forest (forest/), the owner's own edit of the film, whole and in scope
#   forest-made                15 s: the same, first as a drawing, then as a grey model, then the whole edit; phones get the owner's upright edit
#   forest-reel                14 s: the upright edit alone, whole
#   forest                     14 s: a 4:5 part of the scope film: the pile of sets
#   lalux                      17 s: three effects from the film made for Lalux, one after the other
# Each as <name>.mp4 and <name>-720.mp4, with a poster checked against the video's decoded frame 0.
# python package.py [name ...]      with numpy and Pillow; ffmpeg on the PATH, or imageio_ffmpeg
import hashlib
import itertools
import json
import os
import shutil
import subprocess
import sys

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, "..", "..", "public", "media", "cgi-cases")
FFMPEG = shutil.which("ffmpeg")
if not FFMPEG:
    import imageio_ffmpeg
    FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
W, H, FPS = 1080, 1350, 24
SIZES = {"": (W, H, 22), "-720": (720, 900, 24)}  # suffix: width, height, crf
SCOPE, REEL = (1920, 810, 24), (1080, 1920, 26)
SHAPES = {("forest-wide", ""): SCOPE, ("forest-wide", "-720"): (1280, 540, 25), ("forest-made", ""): SCOPE, ("forest-made", "-720"): (720, 1280, 26),
          ("forest-reel", ""): REEL, ("forest-reel", "-720"): (540, 960, 28)}  # everything else is 4:5
BACK = range(96, 1, -1)
SWING = [*range(1, 98), *BACK]
FRAMES = {study: [(f"{study}-hero", f) for f in SWING] for study in ("perfume", "grillz")}
FRAMES["grillz"] += [("grillz-macro", f) for f in range(101, 197)]
FRAMES["grillz-turn"] = [("grillz-hero", f) for f in SWING]
FRAMES["perfume-made"] = [("perfume-hero-lines" if f < 33 else "perfume-hero-clay" if f < 65 else "perfume-hero", f) for f in range(1, 98)] + [("perfume-hero", f) for f in BACK]
FRAMES["perfume-colours"] = [("perfume-macro" + colour, f) for colour, start in (("-green", 101), ("-rose", 125), ("-blue", 149), ("", 173)) for f in range(start, start + 24)]
# Lalux: runs of frames in the delivered film, each with the 4:5 part of the picture that is shown. The outfit that changes in a
# spin, the ring out of the dark (its engraving stands further right), and the road sign from where the camera has found focus.
FILM = os.path.expanduser("~/Downloads/uten ai.mp4")
EFFECTS = [(165, 271, "1728:2160:720:0"), (526, 619, "1728:2160:576:0"), (619, 632, "1728:2160:706:0"), (632, 638, "1728:2160:576:0"),
           (734, 918, "1104:1380:1024:270")]
# The forest: the owner graded the two films forest/ makes and gave them their move. The camera goes slowly in, and in the last
# three frames it snaps back to where it began, so it goes round. The page shows them whole and in their own order. The 4:5 part
# is as long, but begins where the picture is strongest: on the eye.
MASTERS = os.path.expanduser("~/OneDrive/Skrivebord/TRETTIFEM \u2014 SKOGEN/Mastere")
SKOG, UPRIGHT = os.path.join(MASTERS, "SKOG MASTER 2.mov"), os.path.join(MASTERS, "SKOG MASTER REEL.mov")
WHOLE, WHOLE_REEL = [(SKOG, 0, 336, "2560:1080:0:0")], [(UPRIGHT, 0, 338, "1080:1920:0:0")]
PILE = "864:1080:853:0"
FOREST = {"forest-wide": WHOLE, "forest-made": WHOLE, "forest-made-720": WHOLE_REEL, "forest-reel": WHOLE_REEL, "forest": [(SKOG, 204, 336, PILE), (SKOG, 0, 204, PILE)]}  # -720: another cut for phones
# The pictures forest/stages.py and drawing.py make are numbered as the film's last seconds, and the camera moves on from them into its
# first. The drawing and the model stand for 0.7 s each: at 1.4 s the owner found them slow.
STAGES = {name: [(f"forest-{'lines' if f < 745 else 'clay'}{end}", f) for f in range(728, 761)] for name, end in (("forest-made", ""), ("forest-made-720", "-reel"))}
LEANER = {"grillz": 5, "grillz-turn": 5, "lalux": 5, "forest": 6}  # crf steps up: stones that glitter and moss from edge to edge make heavy files, and nobody sees these


def pictures(name):
    for camera, frame in FRAMES.get(name) or STAGES.get(name, []):
        yield Image.open(os.path.join(ROOT, "render", camera, f"{frame:04d}.png")).convert("RGB")
    if name in FRAMES:
        return
    for film, first, end, part in FOREST.get(name) or [(FILM, *effect) for effect in EFFECTS]:
        size = tuple(int(side) for side in part.split(":")[:2]) if name in FOREST else (W, H)
        take = f"trim=start_frame={first}:end_frame={end},crop={part},scale={size[0]}:{size[1]}:flags=lanczos+accurate_rnd+full_chroma_int:in_color_matrix=bt709"
        run = subprocess.Popen([FFMPEG, "-loglevel", "error", "-i", film, "-map", "0:v:0", "-vf", take, "-fps_mode", "passthrough", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
        count = 0
        while data := run.stdout.read(size[0] * size[1] * 3):
            count += 1
            yield Image.frombytes("RGB", size, data)
        assert run.wait() == 0 and count == end - first, (film, first, end, count)


def encode(name, suffix):
    width, height, crf = SHAPES.get((name, suffix)) or SIZES[suffix]
    crf += LEANER.get(name, 0)
    out = os.path.join(OUT, f"{name}{suffix}")
    frames = pictures(name + suffix if name + suffix in FOREST else name)
    first = next(frames)
    # aq-mode 3 keeps the dark gradients from banding.
    # The colours are BT.709 and say so, or browsers guess and the picture shifts when it takes over from its poster.
    run = subprocess.Popen([FFMPEG, "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "%dx%d" % first.size, "-r", "24000/1001" if name in FOREST else str(FPS), "-i", "-",
                            "-vf", f"scale={width}:{height}:flags=lanczos:out_color_matrix=bt709:out_range=tv,setsar=1,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709", "-pix_fmt", "yuv420p",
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


for name in sys.argv[1:] or [*FRAMES, *(name for name in FOREST if not name.endswith("-720")), "lalux"]:
    for suffix in SIZES:
        encode(name, suffix)
files = {}
for file in sorted(os.listdir(OUT)):
    if file.endswith((".mp4", ".webp")):
        data = open(os.path.join(OUT, file), "rb").read()
        files[file] = {"bytes": len(data), "sha256": hashlib.sha256(data).hexdigest()}
with open(os.path.join(OUT, "manifest.json"), "w", newline="\n") as f:
    json.dump({"title": "35MM CGI studies", "kind": "Original studio CGI studies made in Blender 5 (Cycles). Not client productions, but for lalux: three effects cut from the film made for Lalux. The sets in the forest show the studio's own films; the plants are CC0 models from Poly Haven.",
               "scripts": "assets/cgi-cases: studio.py, perfume.py, looks.py, grillz.py, render.py, forest/, package.py; the 35MM mark: logo.py, render_case.py, scripts/encode-cgi-loops.py", "files": files}, f, indent=1)
