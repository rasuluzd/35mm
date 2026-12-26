# From the renderer's linear light to finished film frames: glow and halation, a film curve, grade, lens and grain.
# venv/python finish.py <exr dir> <out dir> <first> <last> [long side] [r]     writes 16-bit PNG; r takes the upright frames. The one take is black from INSIDE on.
import json, os, subprocess, sys, numpy as np, cv2
from concurrent.futures import ThreadPoolExecutor
INSIDE = 101  # from this frame on the picture is black
LUMA = np.array((.2126, .7152, .0722), np.float32)

# AgX, the curve Blender shows its pictures with (matrices and sixth-degree fit published by B. Wrensch, MIT).
IN = np.array(((.842479062253094, .0784335999999992, .0792237451477643), (.0423282422610123, .878468636469772, .0791661274605434), (.0423756549057051, .0784336, .879142973793104)), np.float32)
OUT = np.linalg.inv(IN).astype(np.float32); LOW, HIGH = -12.47393, 4.026069


def agx(x):
    x = np.clip((np.log2(np.maximum(x @ IN.T, 1e-10)) - LOW) / (HIGH - LOW), 0, 1).astype(np.float32); a = x * x; b = a * a
    return 15.5 * b * a - 40.14 * b * x + 31.96 * b - 6.868 * a * x + .4298 * a + .1191 * x - .00232


def load(path):
    """The picture as linear light, height x width x 3. Read as it is stored: a change of format in ffmpeg would cut all light off at 1."""
    w, h, kind = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,pix_fmt", "-of", "csv=p=0", path], capture_output=True, text=True, check=True).stdout.strip().split(",")[:3]; w, h = int(w), int(h)
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "rawvideo", "-pix_fmt", kind, "-"], capture_output=True, check=True).stdout; assert kind.endswith("le") and "f" in kind[3:], kind
    g, b, r = np.frombuffer(raw, np.float16 if "16" in kind else np.float32).reshape(-1, h, w)[:3].astype(np.float32); return np.nan_to_num(np.stack([r, g, b], -1), nan=0, posinf=60, neginf=0)


def patched(x, src, name):
    """A small part that was rendered again by itself (<src>/flekk, with where.json saying where), laid in with soft edges."""
    path = f"{src}/flekk/{name}.exr"
    if not os.path.exists(path): return x
    x0, y0 = json.load(open(f"{src}/flekk/where.json"))[name]; q = load(path); h, w = q.shape[:2]; m = np.zeros((h, w), np.float32); m[26:-26, 26:-26] = 1; m = cv2.GaussianBlur(m, (0, 0), 9)[..., None]
    x = x.copy(); part = x[y0:y0 + h, x0:x0 + w]; part += (q - part) * m; return x


def blur(x, s):
    """A wide Gaussian worked out on a smaller picture."""
    k = max(1, int(s / 5)); h, w = x.shape[:2]
    if k == 1: return cv2.GaussianBlur(x, (0, 0), s)
    return cv2.resize(cv2.GaussianBlur(cv2.resize(x, (w // k, h // k), interpolation=cv2.INTER_AREA), (0, 0), s / k), (w, h), interpolation=cv2.INTER_CUBIC)


def lens(x, amount):
    """Colour fringes that grow towards the edges, as on a very wide lens."""
    h, w = x.shape[:2]; out = x.copy()
    for c, k in ((0, 1 + amount), (2, 1 - amount)):
        out[..., c] = cv2.warpAffine(x[..., c], np.float32(((k, 0, (1 - k) * w / 2), (0, k, (1 - k) * h / 2))), (w, h), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE); near = np.ones((3, 3), np.uint8)
        out[..., c] = np.clip(out[..., c], cv2.erode(x[..., c], near), cv2.dilate(x[..., c], near))  # a cubic curve swings below zero beside a flame and would leave a green ring
    return out


def grain(h, w, seed, size=1.25):
    g = np.random.default_rng(seed).normal(0, 1, (h, w, 3)).astype(np.float32); one = g.mean(2, keepdims=True) * 1.5; g = .72 * one + .28 * g
    g = cv2.GaussianBlur(g, (0, 0), .55 * size); return g / g.std()


def finish(x, f, look):
    h, w = x.shape[:2]; u = max(w, h) / 1920; x = np.maximum(x, 0) * 2 ** look["ev"]
    y = (x @ LUMA)[..., None]; hot = np.minimum(x * np.clip((y - .55) / 1.2, 0, 1), 12)
    glow = sum(k * blur(hot, s * u) for k, s in ((.10, 3), (.075, 11), (.050, 38), (.034, 120)))
    red = (.055 * blur(hot, 7 * u) + .045 * blur(hot, 20 * u)) * np.array((1.0, .34, .12), np.float32)  # light that went through the film and came back
    x = x + look["glow"] * glow + look["glow"] * red
    x = lens(x, .0011)
    v, r = np.meshgrid(np.linspace(-1, 1, h), np.linspace(-1, 1, w), indexing="ij"); d = (r * r + (v * h / w) ** 2) / (1 + (h / w) ** 2); x = x * (1 - look["vignette"] * np.clip(d, 0, 1) ** 1.25)[..., None].astype(np.float32)
    p = agx(x); y = (p @ LUMA)[..., None]
    p = np.clip(y + (p - y) * look["colour"], 0, 1) ** look["power"] * look["slope"] + look["lift"]  # AgX's own way with contrast: power, slope and saturation on the curve
    p = np.maximum(p @ OUT.T, 0)  # this fit's curve already carries the display's gamma
    y = (p @ LUMA)[..., None]; dark = (1 - np.clip(y / .30, 0, 1)) ** 2
    p = p + dark * np.array((-.0040, .0012, .0040), np.float32)  # petrol in the shadows
    s = look["sharp"]; y = p @ LUMA; e = s * (y - cv2.GaussianBlur(y, (0, 0), .9 * u)) + .35 * s * (y - cv2.GaussianBlur(y, (0, 0), 2.6 * u))
    return p + (.10 * np.tanh(e / .10))[..., None]  # sharpened in lightness only and never by much, so no flame or lamp gets a dark, coloured ring


LOOK = {"ev": .95, "glow": .32, "vignette": .36, "colour": 1.16, "power": 1.22, "slope": 1.03, "lift": 0.0, "sharp": .42, "grain": .0095}


def frame(job):
    f, src, out, (h, w), look, way = job; path = f"{src}/{way}{f:04d}.exr"; dive = f <= 200
    if dive and f >= INSIDE:
        p = np.zeros((h, w, 3), np.float32)
    elif not os.path.exists(path):
        raise SystemExit(f"frame {f} is missing")
    else:
        p = finish(patched(load(path), src, f"{way}{f:04d}"), f, look)
        if p.shape[:2] != (h, w): p = cv2.resize(p, (w, h), interpolation=cv2.INTER_AREA)
        y = np.clip(p @ LUMA, 0, 1)[..., None]; p = p + look["grain"] * grain(h, w, 7000 + f) * (.35 + 1.0 * np.sqrt(y) * (1 - y) * 1.6)
        if dive: p *= {98: .92, 99: .62, 100: .20}.get(f, 1)
    cv2.imwrite(f"{out}/{way}{f:04d}.png", (np.clip(p[..., ::-1], 0, 1) * 65535 + .5).astype(np.uint16), (cv2.IMWRITE_PNG_COMPRESSION, 2)); return f


if __name__ == "__main__":
    src, out, a, b = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); long = int(sys.argv[5]) if len(sys.argv) > 5 else 1920; way = "r" if sys.argv[6:] == ["r"] else ""; os.makedirs(out, exist_ok=True); cv2.setNumThreads(2)
    h, w = load(f"{src}/{way}{a:04d}.exr").shape[:2]; k = long / max(h, w); shape = (round(h * k / 2) * 2, round(w * k / 2) * 2)
    look = LOOK | json.loads(os.environ.get("LOOK", "{}"))
    with ThreadPoolExecutor(8) as ex: n = len(list(ex.map(frame, [(f, src, out, shape, look, way) for f in range(a, b + 1)])))
    print("finished", n, shape)
