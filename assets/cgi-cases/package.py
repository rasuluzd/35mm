# Cuts the web media for the 3D page from the frames render.py leaves in render/<camera>/:
#   grillz                     12 s: the camera swings over on frames 1-97 and back on the same frames, then cuts to 4 s of
#                              the stones up close
#   grillz-turn                8 s: the swing alone
#   forest-wide                14 s: the television sets in the forest (forest/), the owner's own edit of the film, whole and in scope
#   forest-made                14 s: the same, which fades over to its grey model at one second and back at four; phones get the owner's upright edit
#   forest-reel                14 s: the upright edit alone, whole
#   forest                     14 s: a 4:5 part of the scope film: the pile of sets
#   shoe                       14.5 s: the ad for the yellow shoe, the owner's own wide edit, whole up to its logo
#   libre                      25 s: the ad for the perfume, the owner's own edit, upright and whole up to its black end
#   nocco                      17 s: the ad for the can, the owner's own edit, upright and whole up to its logo
#   eksentrisk                 17 s: the vignette for Eksentrisk, whole; it goes round from its strongest picture, and phones get its middle
#   lalux                      17 s: three effects from the film made for Lalux, one after the other, in the film's whole 4:3 picture; phones get a 4:5 part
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
SCOPE, REEL = (1920, 810, 20), (1080, 1920, 22)
SHAPES = {("forest-wide", ""): SCOPE, ("forest-wide", "-720"): (1280, 540, 22), ("forest-made", ""): SCOPE, ("forest-made", "-720"): (720, 1280, 23),
          ("forest-reel", ""): REEL, ("forest-reel", "-720"): (720, 1280, 23), ("shoe", ""): (1920, 1080, 21), ("shoe", "-720"): (1280, 720, 23),
          ("libre", ""): (1080, 1920, 21), ("libre", "-720"): (720, 1280, 23), ("nocco", ""): (1080, 1920, 21), ("nocco", "-720"): (720, 1280, 23), ("eksentrisk", ""): (1920, 1080, 20), ("eksentrisk", "-720"): (900, 810, 22), ("lalux", ""): (1440, 1080, 20)}  # everything else is 4:5
BACK = range(96, 1, -1)
SWING = [*range(1, 98), *BACK]
FRAMES = {study: [(f"{study}-hero", f) for f in SWING] for study in ("grillz",)}
FRAMES["grillz"] += [("grillz-macro", f) for f in range(101, 197)]
FRAMES["grillz-turn"] = [("grillz-hero", f) for f in SWING]
# Lalux: runs of frames in the film, whole from the site's own copy of it. Phones get the 4:5 part named here, cut from the delivered
# film, which was not on the PC on 29 December 2026; without it the phone's file is left as it is. The outfit that changes in a
# spin, the ring out of the dark (its engraving stands further right), and the road sign from where the camera has found focus.
FILM = os.path.expanduser("~/Downloads/uten ai.mp4")
EFFECTS = [(165, 271, "1728:2160:720:0"), (526, 619, "1728:2160:576:0"), (619, 632, "1728:2160:706:0"), (632, 638, "1728:2160:576:0"),
           (734, 918, "1104:1380:1024:270")]
LALUX = [(os.path.join(OUT, "..", "films", "lalux-full.mp4"), first, end, "1440:1080:0:0") for first, end in ((165, 271), (526, 638), (734, 918))]
# The forest: the owner graded the two films forest/ makes and gave them their move. The camera goes slowly in, and in the last
# three frames it snaps back to where it began, so it goes round. The page shows them whole and in their own order. The 4:5 part
# is as long, but begins where the picture is strongest: on the eye.
# The owner then wanted them without grain and without specks that come and go in the background. forest/calm.py makes them again from
# the renderer's own light, picture for picture in the owner's framing and grade; those are the files used here.
MASTERS = os.path.expanduser("~/OneDrive/Skrivebord/TRETTIFEM \u2014 SKOGEN/Mastere")
SKOG, UPRIGHT = os.path.join(MASTERS, "SKOG MASTER 2 \u2013 uten korn.mov"), os.path.join(MASTERS, "SKOG MASTER REEL \u2013 uten korn.mov")
WHOLE, WHOLE_REEL = [(SKOG, 0, 336, "2560:1080:0:0")], [(UPRIGHT, 0, 338, "1080:1920:0:0")]
PILE = "864:1080:853:0"
# The shoe: the owner's wide edit of our own renders, on phones too. It has 15 stray pictures after its logo (296-347), which stay out of the loop.
TIGER = os.path.expanduser("~/OneDrive/Skrivebord/onitsuka tiger")
SHOE = [(os.path.join(TIGER, "4K 3840x2160", "wide version onisuka.mp4"), 0, 348, "3840:2160:0:0")]
# The perfume ad: the owner's edit and grade of our own renders, in 4K. The picture goes black after the name (599-676) while the sound
# rings out: only the player has that (scripts/encode-ads.py). The loop goes from the name straight round to the first shot.
LIBRE = [(os.path.expanduser("~/OneDrive/Skrivebord/TRETTIFEM \u2014 YSL LIBRE SPEC AD/libre ig og tiktok3.mp4"), 0, 599, "2160:3840:0:0")]
# The can: the owner's edit and grade, in 4K. It ends on its logo, on the same black-blue as its ground on the page (#04262d), with no stray pictures after it.
# Pictures 111 and 112 have grey and black blocks in the edit. They are whole in a repaired copy beside it, made from the clean render in the
# edit's colours; 110, which had a dark mark in its corner, comes from there too.
NOCCO = [(os.path.expanduser(f"~/OneDrive/Skrivebord/sippep\u00e5nocco2{copy}.mp4"), first, end, "2160:3840:0:0")
         for copy, first, end in (("", 0, 110), (" \u2013 rettet", 110, 113), ("", 113, 419))]
# The vignette (EKSENTRISK Ident/LES MEG.md): 408 pictures, 24 a second. Its sound is a file of its own (scripts/encode-ads.py). It comes out of black, so the loop begins where the strip
# fills the picture, or its poster would be empty. Phones get the middle: the lettering stays whole in it.
IDENT = os.path.expanduser("~/OneDrive/Skrivebord/EKSENTRISK Ident/renders/EKSENTRISK_ident_4K_preview.mp4")
EKSENTRISK, EKSENTRISK_MIDDLE = ([(IDENT, 166, 408, part), (IDENT, 0, 166, part)] for part in ("3840:2160:0:0", "2400:2160:720:0"))
EDITS = {"forest-wide": WHOLE, "forest-made": WHOLE, "forest-made-720": WHOLE_REEL, "forest-reel": WHOLE_REEL, "forest": [(SKOG, 204, 336, PILE), (SKOG, 0, 204, PILE)], "shoe": SHOE, "libre": LIBRE, "nocco": NOCCO, "eksentrisk": EKSENTRISK, "eksentrisk-720": EKSENTRISK_MIDDLE, "lalux": LALUX}  # -720: another cut for phones
# The film fades over to its grey model at one second and back to itself at four: the owner wanted both a little sooner than the
# two and five seconds they first had. forest/model.py
# renders the model picture for picture, numbered as the film, so the one lies exactly under the other all through the fade.
MODEL = {"forest-made": "forest-model", "forest-made-720": "forest-model-reel"}
OVER, HOME, FADE = 24, 96, 16  # the picture where each fade begins, and how many pictures it takes
LEANER = {"grillz": 5, "grillz-turn": 5, "lalux": 5, "forest": 3, "nocco": 3}  # crf steps up: stones that glitter, moss from edge to edge and drops all over a can make heavy files, and nobody sees these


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
        deep = film in (SKOG, UPRIGHT)  # no grain hides the steps between two shades in the mist, so these stay in 16 bits until ffmpeg writes the file
        take = f"trim=start_frame={first}:end_frame={end},crop={part},scale={size[0]}:{size[1]}:flags=lanczos+accurate_rnd+full_chroma_int:in_color_matrix=bt709"
        run = subprocess.Popen([FFMPEG, "-loglevel", "error", "-i", film, "-map", "0:v:0", "-vf", take, "-fps_mode", "passthrough", "-f", "rawvideo", "-pix_fmt", "rgb48le" if deep else "rgb24", "-"], stdout=subprocess.PIPE)
        count = 0
        while data := run.stdout.read(size[0] * size[1] * (6 if deep else 3)):
            image = np.frombuffer(data, "<u2").reshape(size[1], size[0], 3) if deep else Image.frombytes("RGB", size, data)
            if name in MODEL and (seen := soft((count - OVER) / FADE) - soft((count - HOME) / FADE)):
                image = (image * (1 - seen) + np.asarray(rendered(MODEL[name], count), np.float32) * 257 * seen + .5).astype("<u2")
            yield image
            count += 1
        assert run.wait() == 0 and count == end - first, (film, first, end, count)


def encode(name, suffix):
    width, height, crf = SHAPES.get((name, suffix)) or SIZES[suffix]
    crf += LEANER.get(name, 0)
    out = os.path.join(OUT, f"{name}{suffix}")
    cut = name + suffix if name + suffix in (*EDITS, "lalux-720") else name
    frames = pictures(cut)
    first = next(frames)
    deep = isinstance(first, np.ndarray)  # height, width, colours in 16 bits; the others are 8-bit pictures
    measure = (lambda image: image.shape[1::-1]) if deep else (lambda image: image.size)
    # aq-mode 3 keeps the dark gradients from banding.
    # The forest starts afresh only on its first picture: every new start draws the mist and the trees anew, which showed as a blink every other second.
    # The colours are BT.709 and say so, or browsers guess and the picture shifts when it takes over from its poster.
    run = subprocess.Popen([FFMPEG, "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb48le" if deep else "rgb24", "-s", "%dx%d" % measure(first), "-r", "24000/1001" if cut in EDITS and name != "eksentrisk" else str(FPS), "-i", "-",
                            "-vf", f"scale={width}:{height}:flags=lanczos:out_color_matrix=bt709:out_range=tv,setsar=1,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709", "-pix_fmt", "yuv420p",
                            "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
                            "-c:v", "libx264", "-preset", "slow", "-crf", str(crf), "-aq-mode", "3", "-profile:v", "high", "-level:v", "4.0",
                            "-g", "400" if deep else "48", "-movflags", "+faststart", "-an", out + ".mp4"], stdin=subprocess.PIPE)
    for image in itertools.chain([first], frames):
        assert measure(image) == measure(first) and width * measure(image)[1] == height * measure(image)[0], (name, suffix, measure(image))
        run.stdin.write(image.tobytes())
    run.stdin.close()
    if run.wait():
        raise SystemExit(f"{name}{suffix}: ffmpeg failed")
    # The poster is the video's first frame, or the picture jumps when playback starts.
    poster = (Image.fromarray((first / 257 + .5).astype(np.uint8)) if deep else first).resize((width, height), Image.LANCZOS)
    poster.save(out + ".webp", quality=84, method=6)
    raw = subprocess.run([FFMPEG, "-loglevel", "error", "-i", out + ".mp4", "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
    decoded = np.frombuffer(raw, np.uint8).reshape(height, width, 3).astype(float)
    difference = float(np.abs(decoded - np.asarray(Image.open(out + ".webp").convert("RGB"), float)).mean())
    if difference > 6:
        raise SystemExit(f"{name}{suffix}: the poster differs from frame 0 ({difference:.1f})")
    print(f"{name}{suffix}", os.path.getsize(out + ".mp4") // 1024, "KB, poster off by", round(difference, 2), flush=True)


for name in sys.argv[1:] or [*FRAMES, *(name for name in EDITS if not name.endswith("-720"))]:
    for suffix in SIZES:
        if name + suffix == "lalux-720" and not os.path.exists(FILM):
            print("lalux-720 is left as it is: the delivered film is not here")
        else:
            encode(name, suffix)
files = {}
for file in sorted(os.listdir(OUT)):
    if file.endswith((".mp4", ".webp")):
        data = open(os.path.join(OUT, file), "rb").read()
        files[file] = {"bytes": len(data), "sha256": hashlib.sha256(data).hexdigest()}
with open(os.path.join(OUT, "manifest.json"), "w", newline="\n") as f:
    json.dump({"title": "35MM CGI studies", "kind": "Original studio CGI studies made in Blender 5 (Cycles). Not client productions, but for lalux: three effects cut from the film made for Lalux. The sets in the forest show the studio's own films; the plants are CC0 models from Poly Haven. The shoe is an unsolicited spec ad, modelled from scratch; its name and marks belong to Onitsuka Tiger. So is the perfume ad (libre); its name and marks belong to Yves Saint Laurent. So is the ad for the can (nocco); its name and marks belong to NOCCO.",
               "scripts": "assets/cgi-cases: studio.py, grillz.py, render.py, forest/, package.py; the 35MM mark: logo.py, render_case.py, scripts/encode-cgi-loops.py", "files": files}, f, indent=1)
