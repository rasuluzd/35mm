"""Composite the CGI study passes over the Pauserommet plate and package web media.

  python assets/cgi-study/composite.py stills          # plate / layout / light stills (desktop + mobile)
  python assets/cgi-study/composite.py frames A B      # final comp frames A..B into render/comp-*
  python assets/cgi-study/composite.py encode          # H.264 loops + posters into public/media/cgi-study

Linear-light alpha over; the lawn in front of the cartridge base is keyed from the plate and
restored over the render, and fresh grain is laid over the whole frame so the still plate lives.
"""
import os, sys, subprocess, json, hashlib
import numpy as np
from PIL import Image, ImageFilter

ROOT = r"C:\Users\rasul\OneDrive\Skrivebord\Dokumenter\ChatGPT\35mm"
SRC = os.path.join(ROOT, "assets", "cgi-study")
RENDER = os.path.join(SRC, "render")
PUBLIC = os.path.join(ROOT, "public", "media", "cgi-study")
FFMPEG = r"C:\Users\rasul\AppData\Local\Programs\Python\Python313\Lib\site-packages\imageio_ffmpeg\binaries\ffmpeg-win-x86_64-v7.1.exe"
W, H = 2880, 1215
DESKTOP = (1920, 810)
MOBILE_CROP = (1330, 0, 2302, 1215)     # 4:5 around the cartridge and the start of the strip
MOBILE = (864, 1080)
os.makedirs(PUBLIC, exist_ok=True)

def lin(c): return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def srgb(c): c = np.clip(c, 0, 1); return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)
def smooth(e0, e1, x): t = np.clip((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t)

plate_img = Image.open(os.path.join(SRC, "plate", "pauserommet-wall-64.1s.png")).convert("RGB").resize((W, H), Image.LANCZOS)
plate = np.asarray(plate_img).astype(np.float32) / 255

# Lawn matte: dark blades below the wall base, only where the CGI stands inside the lawn's depth.
lum = plate @ np.array([0.3, 0.59, 0.11], dtype=np.float32)
ys = np.arange(H, dtype=np.float32)[:, None]; xs = np.arange(W, dtype=np.float32)[None, :]
lawn = smooth(0.40, 0.27, lum) * smooth(1080, 1112, ys) * smooth(1150, 1250, xs)
lawn = np.asarray(Image.fromarray((lawn * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))).astype(np.float32)[..., None] / 255

def load(path):
    a = np.asarray(Image.open(path)).astype(np.float32)
    return a / (65535.0 if a.max() > 255 else 255.0)

def over(fg, bg_lin):
    rgb, a = fg[..., :3], fg[..., 3:4]
    # Soften the render by a fraction of a pixel to sit with the plate's optics.
    return lin(rgb) * a + bg_lin * (1 - a)

def grain(shape, sigma, seed):
    rng = np.random.default_rng(seed)
    n = rng.normal(0, 1, shape[:2]).astype(np.float32)
    n = np.asarray(Image.fromarray(((n * 32) + 128).clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.55))).astype(np.float32)
    n = (n - 128) / 32
    return n[..., None] * sigma

def finish(comp_srgb, size, crop=None, seed=0, sigma=2.4 / 255):
    img = Image.fromarray((np.clip(comp_srgb, 0, 1) * 255).astype(np.uint8))
    if crop: img = img.crop(crop)
    img = img.resize(size, Image.LANCZOS)
    a = np.asarray(img).astype(np.float32) / 255
    luma = a @ np.array([0.3, 0.59, 0.11], dtype=np.float32)
    weight = (0.55 + 0.9 * luma * (1 - luma))[..., None]
    a = a + grain(a.shape, sigma, seed) * weight
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))

def final_frame(frame):
    fg = load(os.path.join(RENDER, "final", f"f{frame:04d}.png"))
    comp = over(fg, lin(plate))
    comp = comp * (1 - lawn) + lin(plate) * lawn
    return srgb(comp)

def grade_plate(desat, gain, tint=(1, 1, 1)):
    g = plate @ np.array([0.3, 0.59, 0.11], dtype=np.float32)
    p = plate * (1 - desat) + g[..., None] * desat
    return lin(p) * gain * np.array(tint, dtype=np.float32)

def save_both(img_srgb, name, seed):
    finish(img_srgb, DESKTOP, None, seed).save(os.path.join(PUBLIC, f"{name}.webp"), quality=84, method=6)
    finish(img_srgb, MOBILE, MOBILE_CROP, seed).save(os.path.join(PUBLIC, f"{name}-mobile.webp"), quality=84, method=6)

mode = sys.argv[1]
if mode == "stills":
    save_both(plate, "plate", 1)
    wire = load(os.path.join(RENDER, "wire", "f0001.png"))
    base = grade_plate(0.7, 0.30, (0.92, 1.0, 1.06))
    rgb, a = wire[..., :3], wire[..., 3:4]
    save_both(srgb(base + lin(rgb) * a), "layout", 2)
    clay = load(os.path.join(RENDER, "clay", "f0001.png"))
    base = grade_plate(0.45, 0.78)
    comp = over(clay, base)
    comp = comp * (1 - lawn) + base * lawn
    save_both(srgb(comp), "light", 3)
    save_both(final_frame(1), "final", 4)
    print("stills ok")
elif mode == "frames":
    first, last = int(sys.argv[2]), int(sys.argv[3])
    for d in ("comp-desktop", "comp-mobile"): os.makedirs(os.path.join(RENDER, d), exist_ok=True)
    for f in range(first, last + 1):
        c = final_frame(f)
        finish(c, DESKTOP, None, 1000 + f).save(os.path.join(RENDER, "comp-desktop", f"f{f:04d}.png"))
        finish(c, MOBILE, MOBILE_CROP, 5000 + f).save(os.path.join(RENDER, "comp-mobile", f"f{f:04d}.png"))
    print("frames", first, last)
elif mode == "encode":
    for name, folder, crf in (("final.mp4", "comp-desktop", "25"), ("final-mobile.mp4", "comp-mobile", "25")):
        args = [FFMPEG, "-y", "-hide_banner", "-loglevel", "error", "-framerate", "24", "-i", os.path.join(RENDER, folder, "f%04d.png"),
                "-c:v", "libx264", "-preset", "slow", "-crf", crf, "-tune", "film", "-pix_fmt", "yuv420p", "-g", "48",
                "-movflags", "+faststart", "-an", "-metadata", "title=35mm CGI study / Pauserommet wall",
                "-metadata", "comment=Original 35mm studio CGI study composited into supplied Pauserommet footage. Not a client production.",
                os.path.join(PUBLIC, name)]
        subprocess.run(args, check=True)
    files = {}
    for name in sorted(os.listdir(PUBLIC)):
        path = os.path.join(PUBLIC, name)
        files[name] = {"bytes": os.path.getsize(path), "sha256": hashlib.sha256(open(path, "rb").read()).hexdigest()}
    manifest = {
        "title": "35mm CGI study — film cartridge at the Pauserommet wall",
        "kind": "Original studio CGI study composited into supplied 35mm footage. Not a client production.",
        "plate": "Pauserommet source 'uten tekst pr.mp4', locked-off wall shot at 64.1 s, black bars removed (3840x1620).",
        "cgi": "135 cartridge, film path and materials authored in Blender 5.2.1 (Cycles, OptiX) by assets/cgi-study/cgi_study.py.",
        "filmStrip": "Frames printed on the CG strip are stills from the studio's own supplied films.",
        "loop": {"frames": 192, "fps": 24, "seconds": 8},
        "desktop": {"size": DESKTOP}, "mobile": {"size": MOBILE, "cropOfDesktop": MOBILE_CROP},
        "files": files,
    }
    json.dump(manifest, open(os.path.join(PUBLIC, "manifest.json"), "w"), indent=2)
    print(json.dumps(files, indent=1))
