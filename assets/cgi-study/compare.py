"""Quick checks: sample calibration render vs plate, or composite a pass over the plate for review."""
import sys, numpy as np
from PIL import Image
ROOT = r"C:\Users\rasul\OneDrive\Skrivebord\Dokumenter\ChatGPT\35mm\assets\cgi-study"
mode, src, out = sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else None
render = Image.open(src); W, H = render.size
plate = Image.open(ROOT + r"\plate\pauserommet-wall-64.1s.png").convert("RGB").resize((W, H), Image.LANCZOS)
p = np.asarray(plate).astype(np.float32) / 255
def lin(c): return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def srgb(c): c = np.clip(c, 0, 1); return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)
r = np.asarray(render).astype(np.float32)
r = r / (65535 if r.max() > 255 else 255)
if mode == "sample":
    for name, (x0, y0, x1, y1) in {"wall-a": (1500, 300, 1700, 700), "wall-b": (2750, 300, 3000, 700), "wall-low": (2750, 1100, 3000, 1350), "wall-low-a": (1500, 1100, 1700, 1400), "wall-mid-b": (2800, 800, 3000, 1000)}.items():
        sx, sy = W / 3840, H / 1620
        box = (slice(int(y0 * sy), int(y1 * sy)), slice(int(x0 * sx), int(x1 * sx)))
        print(name, "render", (r[box][..., :3].reshape(-1, 3).mean(0) * 255).round(1), "plate", (p[box].reshape(-1, 3).mean(0) * 255).round(1))
else:
    rgb, a = r[..., :3], r[..., 3:4]
    comp = lin(rgb) * a + lin(p) * (1 - a)
    Image.fromarray((srgb(comp) * 255).astype(np.uint8)).save(out, quality=90)
    print("saved", out)
