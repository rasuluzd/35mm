# Cuts the web media for the 3D page from the frames render.py leaves in render/<camera>/:
#   perfume, grillz            8 s loops: the camera swings over on frames 1-97 and back on the same frames; the grillz
#                              then cut to 4 s of the stones up close
#   grillz-turn                8 s: the swing alone
#   perfume-made               8 s: the same swing, first as a drawing, then as a grey model, then finished (looks.py)
#   perfume-colours            4 s: the close shot in four colours, a second each (looks.py)
#   perfume-show               12 s: perfume and then perfume-colours, joined without encoding them again; and one still of each
#                              colour, perfume-<colour>.webp, which the 3D page holds when a visitor picks it
#   forest-wide                14 s: the television sets in the forest (forest/), the owner's own edit of the film, whole and in scope
#   forest-made                14 s: the same, which fades over to its grey model at two seconds and back at five; phones get the owner's upright edit
#   forest-reel                14 s: the upright edit alone, whole
#   forest                     14 s: a 4:5 part of the scope film: the pile of sets
#   shoe                       14.6 s: the ad for the yellow shoe, the owner's own edit, upright and whole up to its logo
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
          ("forest-reel", ""): REEL, ("forest-reel", "-720"): (540, 960, 28), ("shoe", ""): (1080, 1920, 23), ("shoe", "-720"): (720, 1280, 23)}  # everything else is 4:5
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
# The shoe: the owner's edit of our own renders. After the logo (298-349) the master has 15 stray pictures and 39 black ones, which stay out of the loop.
SHOE = [(os.path.expanduser("~/OneDrive/Skrivebord/onitsuka tiger/homie.mov"), 0, 350, "1080:1920:0:0")]
EDITS = {"forest-wide": WHOLE, "forest-made": WHOLE, "forest-made-720": WHOLE_REEL, "forest-reel": WHOLE_REEL, "forest": [(SKOG, 204, 336, PILE), (SKOG, 0, 204, PILE)], "shoe": SHOE}  # -720: another cut for phones
# The film fades over to its grey model at two seconds and back to itself at five (the owner's wish, 27 December 2026). forest/model.py
# renders the model picture for picture, numbered as the film, so the one lies exactly under the other all through the fade.
MODEL = {"forest-made": "forest-model", "forest-made-720": "forest-model-reel"}
OVER, HOME, FADE = 48, 120, 16  # the picture where each fade begins, and how many pictures it takes
JOINED = {"perfume-show": ("perfume", "perfume-colours")}
STILLS = {"green": 23, "rose": 47, "blue": 71, "amber": 95}  # the last picture of each colour in perfume-colours
LEANER = {"grillz": 5, "grillz-turn": 5, "lalux": 5, "forest": 6}  # crf steps up: stones that glitter and moss from edge to edge make heavy files, and nobody sees these


def soft(t):
    t = min(1, max(0, t))
    return t * t * (3 - 2 * t)


def rendered(camera, frame):
    return Image.open(os.path.join(ROOT, "render", camera, f"{frame:04d}.png")).convert("RGB")


def pictures(name):
    if name in FRAMES:
        yield from (rendered(*picture) for picture in FRAMES[name])
        return
    for film, first, end, part in EDITS.get(name) or [(FILM, *effect) for effect in EFFECTS]:
        size = tuple(int(side) for side in part.split(":")[:2]) if name in EDITS else (W, H)
        take = f"trim=start_frame={first}:end_frame={end},crop={part},scale={size[0]}:{size[1]}:flags=lanczos+accurate_rnd+full_chroma_int:in_color_matrix=bt709"
        run = subprocess.Popen([FFMPEG, "-loglevel", "error", "-i", film, "-map", "0:v:0", "-vf", take, "-fps_mode", "passthrough", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
        count = 0
        while data := run.stdout.read(size[0] * size[1] * 3):
            image = Image.frombytes("RGB", size, data)
            if name in MODEL and (seen := soft((count - OVER) / FADE) - soft((count - HOME) / FADE)):
                image = Image.blend(image, rendered(MODEL[name], count), seen)
            yield image
            count += 1
        assert run.wait() == 0 and count == end - first, (film, first, end, count)


def encode(name, suffix):
    width, height, crf = SHAPES.get((name, suffix)) or SIZES[suffix]
    crf += LEANER.get(name, 0)
    out = os.path.join(OUT, f"{name}{suffix}")
    frames = pictures(name + suffix if name + suffix in EDITS else name)
    first = next(frames)
    # aq-mode 3 keeps the dark gradients from banding.
    # The colours are BT.709 and say so, or browsers guess and the picture shifts when it takes over from its poster.
    run = subprocess.Popen([FFMPEG, "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "%dx%d" % first.size, "-r", "24000/1001" if name in EDITS else str(FPS), "-i", "-",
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


def join(name, suffix):
    out = os.path.join(OUT, f"{name}{suffix}")
    parts = [os.path.join(OUT, part + suffix) for part in JOINED[name]]
    with open(out + ".txt", "w") as f:
        f.writelines(f"file '{os.path.basename(part)}.mp4'\n" for part in parts)
    subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-f", "concat", "-i", out + ".txt", "-c", "copy", "-movflags", "+faststart", out + ".mp4"], check=True)
    os.remove(out + ".txt")
    shutil.copyfile(parts[0] + ".webp", out + ".webp")
    width, height, _ = SIZES[suffix]
    for colour, frame in STILLS.items():
        raw = subprocess.run([FFMPEG, "-loglevel", "error", "-i", parts[1] + ".mp4", "-vf", f"select=eq(n\\,{frame}),scale=in_color_matrix=bt709", "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
        Image.frombytes("RGB", (width, height), raw).save(os.path.join(OUT, f"perfume-{colour}{suffix}.webp"), quality=84, method=6)
    print(f"{name}{suffix}", os.path.getsize(out + ".mp4") // 1024, "KB, joined", flush=True)


for name in sys.argv[1:] or [*FRAMES, *(name for name in EDITS if not name.endswith("-720")), "lalux", *JOINED]:
    for suffix in SIZES:
        (join if name in JOINED else encode)(name, suffix)
files = {}
for file in sorted(os.listdir(OUT)):
    if file.endswith((".mp4", ".webp")):
        data = open(os.path.join(OUT, file), "rb").read()
        files[file] = {"bytes": len(data), "sha256": hashlib.sha256(data).hexdigest()}
with open(os.path.join(OUT, "manifest.json"), "w", newline="\n") as f:
    json.dump({"title": "35MM CGI studies", "kind": "Original studio CGI studies made in Blender 5 (Cycles). Not client productions, but for lalux: three effects cut from the film made for Lalux. The sets in the forest show the studio's own films; the plants are CC0 models from Poly Haven. The shoe is an unsolicited spec ad, modelled from scratch; its name and marks belong to Onitsuka Tiger.",
               "scripts": "assets/cgi-cases: studio.py, perfume.py, looks.py, grillz.py, render.py, forest/, package.py; the 35MM mark: logo.py, render_case.py, scripts/encode-cgi-loops.py", "files": files}, f, indent=1)
