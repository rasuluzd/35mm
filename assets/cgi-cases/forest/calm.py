# The forest films without grain, and without the specks that came and went behind the chair: small bright points out of focus, which too few
# rays had found, in one picture and not in the next. Nothing in the forest moves but the pictures on the sets, the set in the rope and the
# camera, and the scene knows exactly how. So every picture is laid on the five before and the five after it, and what they agree on stays.
# Then it gets the owner's own framing and grade, learnt from their edit of the first version. Run in this folder, after calm_scene.py:
#
#   python calm.py film  <exr folder> <clean folder> [r]            each picture calmed and developed (finish.py), at the size it was rendered
#   python calm.py model <model folder> <calm folder> [r]           the same for the grey model (model.py), which is framed as the edit already
#   python calm.py grade <clean folder> <the owner's edit> [r]      the grade as a table: data/grade[r].npy
#   python calm.py cut   <clean folder> <out.mov> [r]               the film: framed, graded, ProRes 4444
#
# r is the upright film. NumPy and OpenCV; ffmpeg on the PATH. The scene's data are read from the folder data/ here.
import json
import os
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

import cv2
import numpy as np

import finish

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "data")
FIRST, NEAR = 401, 5  # the edits' picture 0 is this frame of the scene; how many pictures each way are asked
WATER = -.062  # the puddle's level (nature.py)
CORES = max(1, min(6, (os.cpu_count() or 4) // 4))
# The owner's edits: size, length, how close the camera is on picture 0 and how much closer it comes per picture, and the point it goes in on.
# The last three pictures run back through the film a hundred at a time: which picture each one is, and how far it is smeared out from the middle.
CUT = {"": dict(w=2560, h=1080, n=336, start=.99988, step=.0011727, at=(.50026, .2884), back=((272, 0), (172, .121), (72, .25))),
       "r": dict(w=1080, h=1920, n=338, start=.99988, step=.0013647, at=(.5003, .5005), back=((234, .12), (134, .244), (34, .248)))}
SENSOR = {"": (36., 15.1875), "r": (20.25, 36.)}
SCENE = json.load(open(os.path.join(DATA, "scene.json"))) if os.path.exists(os.path.join(DATA, "scene.json")) else None


def pose(frame, way, what="camera"):
    m = np.array(SCENE["swing" if what == "swing" else f"camera {way}".strip()][str(frame)], np.float64)
    return m if what == "swing" else (m[:3, :3], m[:3, 3])


# The lens is a fisheye: how far from the middle a ray lands, in millimetres, against its angle.
RADIUS = np.linspace(0, 45, 4096)
ANGLE = -sum(k * RADIUS ** i for i, k in enumerate(SCENE["lens"])) if SCENE else RADIUS


def rays(x, y, way, w, h):
    """Pixel places in a picture of w by h -> directions in the camera's own space."""
    sw, sh = SENSOR[way]
    u, v = ((x + .5) / w - .5) * sw, (.5 - (y + .5) / h) * sh
    r = np.hypot(u, v)
    t = np.interp(r, RADIUS, ANGLE)
    s = np.sin(t) / np.maximum(r, 1e-9)
    return np.stack([u * s, v * s, -np.cos(t)], -1)


def place(p, way, w, h):
    """Points in the camera's own space -> pixel places."""
    sw, sh = SENSOR[way]
    q = np.hypot(p[..., 0], p[..., 1])
    r = np.interp(np.arctan2(q, -p[..., 2]), ANGLE, RADIUS) / np.maximum(q, 1e-9)
    return (p[..., 0] * r / sw + .5) * w - .5, (.5 - p[..., 1] * r / sh) * h - .5


MAPS, PARTS = {}, {}


def distances(way):
    if way not in MAPS:
        MAPS[way] = {}
        for frame in (401, 520, 640):
            x = finish.load(os.path.join(DATA, f"{way}{frame:04d}.exr"))
            d = x[..., 0].copy()
            d[d <= 0] = 1e4
            MAPS[way][frame] = d, x[..., 1]
    return MAPS[way]


def nearest(way, frame):
    return min(distances(way), key=lambda k: abs(k - frame))


def world(frame, x, y, way, w, h):
    """The place in the world that each pixel place of a frame shows."""
    g = nearest(way, frame)
    d = distances(way)[g][0]
    (turn, at), (turn_g, at_g) = pose(frame, way), pose(g, way)
    ray = rays(x, y, way, w, h) @ turn.T
    far = np.full(x.shape, 1e3)
    for _ in range(2):
        a, b = place((at + ray * far[..., None] - at_g) @ turn_g, way, d.shape[1], d.shape[0])
        far = cv2.remap(d.astype(np.float32), a.astype(np.float32), b.astype(np.float32), cv2.INTER_NEAREST, borderMode=cv2.BORDER_REPLICATE).astype(np.float64)
    return at + ray * far[..., None]


def parts(g, way):
    if (g, way) not in PARTS:
        d, part = distances(way)[g]
        y, x = np.mgrid[:d.shape[0], :d.shape[1]].astype(np.float64)
        turn, at = pose(g, way)
        p = at + rays(x, y, way, d.shape[1], d.shape[0]) @ turn.T * d[..., None]
        PARTS[g, way] = p[np.abs(part - 1) < .4], p[np.abs(part - 2) < .4]
    return PARTS[g, way]


def splat(p, frame, way, w, h, wide):
    """A soft mask of world points as a frame shows them, and <wide> pixels round them."""
    turn, at = pose(frame, way)
    x, y = place((p - at) @ turn, way, w, h)
    k, m = 4, np.zeros((-(-h // 4), -(-w // 4)), np.uint8)
    x, y = np.floor((x + .5) / k).astype(int), np.floor((y + .5) / k).astype(int)
    ok = (x >= 0) & (y >= 0) & (x < m.shape[1]) & (y < m.shape[0])
    m[y[ok], x[ok]] = 1

    def disc(r):
        return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1,) * 2)
    m = cv2.dilate(cv2.morphologyEx(m, cv2.MORPH_CLOSE, disc(3)), disc(max(1, round(wide / k))))
    return cv2.GaussianBlur(cv2.resize(m.astype(np.float32), (m.shape[1] * k, m.shape[0] * k), interpolation=cv2.INTER_LINEAR)[:h, :w], (0, 0), 1.5)


def hanging(frame, way):
    g = nearest(way, frame)
    m = pose(frame, way, "swing") @ np.linalg.inv(pose(g, way, "swing"))
    return parts(g, way)[1] @ m[:3, :3].T + m[:3, 3]


def own(frame, way, w, h, p):
    """What changes or moves by itself and is left as it was rendered: the pictures on the sets, the set in the rope, and both in the puddle."""
    k = w / (1080 if way else 1920)
    tubes, rope = parts(nearest(way, frame), way)[0], hanging(frame, way)
    down = np.concatenate([tubes, rope])
    down[:, 2] = 2 * WATER - down[:, 2]
    m = np.maximum(splat(tubes, frame, way, w, h, 2 * k), splat(rope, frame, way, w, h, 5 * k))
    return np.maximum(m, splat(down, frame, way, w, h, 12) * (p[..., 2] < WATER + .02))[..., None].astype(np.float32)


def squeeze(x):
    return cv2.log(1 + x * 4)


def middle(pictures):
    """The median of many pictures: they are sorted pixel by pixel, two and two."""
    v = [p.copy() for p in pictures]
    for turn in range(len(v)):
        for i in range(turn % 2, len(v) - 1, 2):
            v[i], v[i + 1] = cv2.min(v[i], v[i + 1]), cv2.max(v[i], v[i + 1])
    return v[len(v) // 2] if len(v) % 2 else (v[len(v) // 2 - 1] + v[len(v) // 2]) / 2


def agree(c, others):
    """The mean of the pictures near their median. <others> are (picture, x, y): where to look in each for every pixel of c."""
    h, w = c.shape[:2]
    seen = [c]
    for picture, x, y in others:
        q = cv2.max(cv2.remap(picture, x, y, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE), 0)
        outside = (x < 0) | (y < 0) | (x > w - 1) | (y > h - 1)
        q[outside] = c[outside]
        seen.append(q)
    m = middle(seen)
    near = 1 / (.045 + .02 * m.sum(-1))
    total, weight = np.zeros_like(c), np.zeros((h, w), np.float32)
    for q in seen:
        k = np.clip(1.6 - cv2.transform(cv2.absdiff(q, m), np.float32([[1 / 3, 1 / 3, 1 / 3]])) * near, 0, 1)
        total += q * k[..., None]
        weight += k
    return np.where(weight[..., None] < .5, m, total / np.maximum(weight, 1e-3)[..., None])


def write(path, x):
    cv2.imwrite(path + ".part.png", (np.clip(x, 0, 1) * 65535 + .5).astype(np.uint16), (cv2.IMWRITE_PNG_COMPRESSION, 1))
    os.replace(path + ".part.png", path)


def neighbours(n, first, last):
    return [k for k in range(max(first, n - NEAR), min(last, n + NEAR) + 1) if k != n]


def film(src, out, way):
    look = finish.LOOK | {"grain": 0} | ({"sharp": .55} if way else {})
    grid = {}

    def run(frames):
        light = {}

        def get(f):
            if f not in light:
                light[f] = squeeze(finish.patched(finish.load(f"{src}/{way}{f:04d}.exr"), src, f"{way}{f:04d}"))
            return light[f]
        for f in frames:
            path = f"{out}/{way}{f:04d}.png"
            if os.path.exists(path):
                continue
            for k in [k for k in light if k < f - NEAR]:
                del light[k]
            c = get(f)
            h, w = c.shape[:2]
            y, x = np.mgrid[:h, :w].astype(np.float64)
            p = world(f, x, y, way, w, h)
            half = grid.setdefault((w, h), np.meshgrid(np.arange(w, dtype=np.float32) / 2, np.arange(h, dtype=np.float32) / 2))

            def places(k):  # worked out for every other pixel
                turn, at = pose(k, way)
                return (cv2.remap(v.astype(np.float32), *half, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE) for v in place((p[::2, ::2] - at) @ turn, way, w, h))
            calm, m = agree(c, ((get(k), *places(k)) for k in neighbours(f, 401, 752))), own(f, way, w, h, p)
            write(path, finish.finish((np.expm1(calm * (1 - m) + c * m) / 4).astype(np.float32), f, look)[..., ::-1])
    frames = list(range(FIRST, FIRST + CUT[way]["n"]))
    with ThreadPoolExecutor(CORES) as pool:
        list(pool.map(run, [frames[i:i + 24] for i in range(0, len(frames), 24)]))


def framing(way, n):
    """How the edit frames its picture n (which may be a fraction): size, and the shift in pixels, counted from the picture's edge."""
    c = CUT[way]
    s = c["start"] + c["step"] * n
    return s, c["at"][0] * c["w"] * (1 - s), c["at"][1] * c["h"] * (1 - s)


def model(src, out, way):
    w, h = CUT[way]["w"], CUT[way]["h"]
    numbers = sorted(int(f[:4]) for f in os.listdir(src) if f.endswith(".png"))
    drawn = {n: squeeze(cv2.imread(f"{src}/{n:04d}.png").astype(np.float32) / 255) for n in numbers}
    y, x = np.mgrid[:h, :w].astype(np.float64)

    def one(n):
        f, (s, dx, dy) = FIRST + n, framing(way, n)
        p = world(f, (x + .5 - dx) / s - .5, (y + .5 - dy) / s - .5, way, w, h)

        def places(k):
            turn, at = pose(FIRST + k, way)
            a, b = place((p - at) @ turn, way, w, h)
            size, right, down = framing(way, k)
            return ((a + .5) * size + right - .5).astype(np.float32), ((b + .5) * size + down - .5).astype(np.float32)
        calm = agree(drawn[n], ((drawn[k], *places(k)) for k in neighbours(n, numbers[0], numbers[-1])))
        rope = cv2.warpAffine(splat(hanging(f, way), f, way, w, h, 8), np.float32([[s, 0, dx + .5 * s - .5], [0, s, dy + .5 * s - .5]]), (w, h))[..., None]
        x8 = np.clip(np.expm1(calm * (1 - rope) + drawn[n] * rope) / 4, 0, 1) * 255  # to 8 bits with a little spread, or the dark haze gets steps
        cv2.imwrite(f"{out}/{n:04d}.png", np.clip(x8 + np.random.default_rng(1).random(x8.shape[:2] + (1,)), 0, 255).astype(np.uint8))
    with ThreadPoolExecutor(min(4, CORES)) as pool:
        list(pool.map(one, numbers))


def framed(folder, way, n):
    """The clean picture that the edit shows as its picture n, framed as the edit frames it."""
    c = CUT[way]
    source, smear = c["back"][n - c["n"] + 3] if n >= c["n"] - 3 else (n, 0)
    x = cv2.imread(f"{folder}/{way}{FIRST + source:04d}.png", -1).astype(np.float32) / 65535
    s, dx, dy = framing(way, source)
    small = s * c["w"] / x.shape[1]
    if small < .95 and not smear:
        x = cv2.GaussianBlur(x, (0, 0), .45 * np.sqrt(1 / small ** 2 - 1))
    total, sizes = 0, 1 + smear * np.linspace(-.5, .5, 121) if smear else [1]
    for r in sizes:
        k, right, down = small * r, dx * r + c["w"] / 2 * (1 - r), dy * r + c["h"] / 2 * (1 - r)
        total = total + cv2.warpAffine(x, np.float32([[k, 0, right + .5 * k - .5], [0, k, down + .5 * k - .5]]), (c["w"], c["h"]), flags=cv2.INTER_LINEAR if smear else cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    return np.clip(total / len(sizes), 0, 1).astype(np.float32)


# The grade as a table of 40 x 40 x 40 colours, closer together in the dark.
N = 40


def corners(x):
    p = np.sqrt(np.clip(x, 0, 1)) * (N - 1)
    b = np.minimum(p.astype(np.int32), N - 2)
    f = (p - b).astype(np.float32)
    for c in range(8):
        o = c >> 2 & 1, c >> 1 & 1, c & 1
        yield ((b[..., 0] + o[0]) * N + b[..., 1] + o[1]) * N + b[..., 2] + o[2], np.prod([f[..., i] if o[i] else 1 - f[..., i] for i in range(3)], 0)


def graded(table, x):
    return sum(table[i] * k[..., None] for i, k in corners(x))


def learn(x, y, rounds=30):
    cells = list(corners(x))
    weight = sum(np.bincount(i, k, N ** 3) for i, k in cells)
    base = np.stack(np.meshgrid(*[np.linspace(0, 1, N)] * 3, indexing="ij"), -1).reshape(-1, 3) ** 2
    start, *_ = np.linalg.lstsq(np.c_[x, x ** 2, np.ones(len(x))], y, rcond=None)
    table = np.c_[base, base ** 2, np.ones(len(base))] @ start
    for _ in range(rounds):  # towards what the pairs say, and where there are few of them, towards the cells round it
        e = y - sum(table[i] * k[:, None] for i, k in cells)
        table = table + np.stack([sum(np.bincount(i, k * e[:, c], N ** 3) for i, k in cells) for c in range(3)], -1) / np.maximum(weight, 2)[:, None]
        u = np.pad(table.reshape(N, N, N, 3), ((1, 1),) * 3 + ((0, 0),), "edge")
        m = (u[2:, 1:-1, 1:-1] + u[:-2, 1:-1, 1:-1] + u[1:-1, 2:, 1:-1] + u[1:-1, :-2, 1:-1] + u[1:-1, 1:-1, 2:] + u[1:-1, 1:-1, :-2]).reshape(-1, 3) / 6
        table += (m - table) * (3 / (3 + weight))[:, None]
    return table.astype(np.float32)


def edited(path, way, n):
    c = CUT[way]
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{max(0, (n - .4) * 1001 / 24000):.5f}", "-i", path, "-frames:v", "1", "-vf", "scale=in_color_matrix=bt709:flags=accurate_rnd+full_chroma_int", "-f", "rawvideo", "-pix_fmt", "bgr48le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, "<u2").reshape(c["h"], c["w"], 3).astype(np.float32) / 65535


def grade(folder, path, way):
    c = CUT[way]

    def pair(n):  # even patches only: an edge says more about sharpness than about colour
        x, y = (cv2.GaussianBlur(p, (0, 0), 2) for p in (framed(folder, way, n), edited(path, way, n)))
        g = cv2.cvtColor(x, cv2.COLOR_BGR2GRAY)
        even = cv2.GaussianBlur(np.hypot(cv2.Sobel(g, cv2.CV_32F, 1, 0), cv2.Sobel(g, cv2.CV_32F, 0, 1)), (0, 0), 2) < .2 * (.15 + g)
        even &= np.random.default_rng(n).random(even.shape) < .035
        even[:12] = even[-12:] = even[:, :12] = even[:, -12:] = False
        return x[even], y[even]
    with ThreadPoolExecutor(CORES) as pool:
        found = list(pool.map(pair, range(0, c["n"] - 4, 13)))
    table = learn(*(np.concatenate([f[i] for f in found]).astype(np.float64) for i in (0, 1)))
    np.save(os.path.join(DATA, f"grade{way}.npy"), table)


def cut(folder, out, way):
    c, table = CUT[way], np.load(os.path.join(DATA, f"grade{way}.npy"))

    def one(n):
        return (np.clip(graded(table, framed(folder, way, n)), 0, 1) * 65535 + .5).astype("<u2").tobytes()
    tags = "color_primaries=bt709:color_trc=bt709:colorspace=bt709"
    run = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "bgr48le", "-s", f"{c['w']}x{c['h']}", "-r", "24000/1001", "-i", "-",
                            "-vf", f"scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv444p10le,setparams={tags}", "-c:v", "prores_ks", "-profile:v", "4444", "-qscale:v", "4",
                            "-vendor", "apl0", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-color_range", "tv", out], stdin=subprocess.PIPE)
    with ThreadPoolExecutor(CORES) as pool:
        for i in range(0, c["n"], 12):
            for picture in pool.map(one, range(i, min(c["n"], i + 12))):
                run.stdin.write(picture)
    run.stdin.close()
    assert run.wait() == 0


if __name__ == "__main__":
    what, a, b, *rest = sys.argv[1:]
    cv2.setNumThreads(2)
    if what in ("film", "model"):
        os.makedirs(b, exist_ok=True)
    {"film": film, "model": model, "grade": grade, "cut": cut}[what](a, b, "r" if rest == ["r"] else "")
