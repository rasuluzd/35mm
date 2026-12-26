# Makes the pictures of the forest before it is finished from what stages.py measured, in the colours of the page.
#   lines   thin sections through everything and an outline round each thing, chalk on ink; the screens in amber
#   clay    the grey model, which goes into the page's colour further back
# Each is placed as the owner's move in would have shown it that many pictures before the film begins, so the camera goes on without a jump.
# python drawing.py <lines|clay> <measured> <out>      2560 x 1080, or 1080 x 1920 where the measured picture stands upright; numbered as the film
import os
import sys

import cv2
import numpy as np

CHALK, AMBER, PAGE = (np.array(colour, np.float32) for colour in ((.72, .78, .75), (.98, .50, .17), (.0056, .0112, .0130)))
WIDE = 1.125  # as in stages.py
FIRST = 761  # the film begins where its fifteen seconds end
# The two edits: size, how much closer the camera comes per picture, and round which point.
SCOPE, REEL = (2560, 1080, .00117, .5, .288), (1080, 1920, .001364, .5, .5)


def soft(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


def least(p):
    """How fast p changes from pixel to pixel: the smaller of the two sides, so that edges do not count."""
    x, y = np.abs(np.diff(p, axis=1)), np.abs(np.diff(p, axis=0))
    return np.hypot(np.minimum(np.pad(x, ((0, 0), (1, 0)), mode="edge"), np.pad(x, ((0, 0), (0, 1)), mode="edge")),
                    np.minimum(np.pad(y, ((1, 0), (0, 0)), mode="edge"), np.pad(y, ((0, 1), (0, 0)), mode="edge")))


def section(p, every, wide):
    """Lines where the surface is cut at even distances, equally thin whichever way it leans."""
    q = p / every
    g = least(q)
    away = np.abs(q - np.round(q)) / np.maximum(g, 1e-9)
    return np.clip(wide / 2 + .5 - away, 0, 1) * soft((1 / np.maximum(g, 1e-9) - 3.0) / 6) * (g > 2.5e-4)


def outline(d, i, n):
    """Where one thing ends in front of another, and where made things have an edge."""
    ends, bends = np.zeros(d.shape, bool), np.zeros(d.shape, bool)
    for axis in (0, 1):
        a, b = (slice(None, -1), slice(1, None))
        A = (a, slice(None)) if axis == 0 else (slice(None), a)
        B = (b, slice(None)) if axis == 0 else (slice(None), b)
        da, db = d[A], d[B]
        same = i[A] == i[B]
        jump = ~same | (np.abs(da - db) > .035 * np.minimum(da, db) + .006) & (i[A] != 1) & (i[A] != 2)
        near = da <= db
        ends[A] |= jump & near
        ends[B] |= jump & ~near
        bend = same & ~jump & (i[A] >= 100) & (i[A] < 1000) & ((n[A] * n[B]).sum(-1) < .84)
        bends[A] |= bend
        bends[B] |= bend
    return ends, bends


def line(mask, wide):
    """An evenly wide, soft-edged line along the marked pixels."""
    d = cv2.distanceTransform((~mask).astype(np.uint8), cv2.DIST_L2, 5)
    return np.clip(wide / 2 + .5 - np.maximum(d - .25, 0), 0, 1)


def edit(x):
    return SCOPE if x.shape[1] > x.shape[0] else REEL


def lines(x):
    P, N, D, I, L = x[..., 0:3], x[..., 3:6], x[..., 6], np.round(x[..., 7]).astype(int), x[..., 8:11]
    u = D.shape[1] / (edit(x)[0] * WIDE)
    hit = (D > 0) & (D < 90)
    D, I = np.where(hit, D, 900.0).astype(np.float32), np.where(hit, I, -1)
    made, glass, ground, trunk = (I >= 100) & (I < 1000), I >= 2000, (I == 1) | (I == 2), (I == 3) | (I == 0)
    ends, bends = outline(D, np.where(I == 3, 0, I), N)  # bark lies on the trunks: no outline between the two
    cut = lambda points, every: np.maximum.reduce([section(points[..., a], step, 1.05 * u) for a, step in enumerate(every) if step])
    grid = np.where(made, cut(L, (.07, .07, .07)) * .40, 0) + np.where(trunk, cut(P, (.14, .14, .32)) * .50, 0) + np.where(ground, cut(P, (.30, .30, 0)) * .42, 0)
    edge = np.maximum(line(ends & (I > 2), 1.7 * u) * np.where(trunk, .62, 1.0), line(bends, 1.25 * u) * .62)
    edge = np.maximum(edge, line(ends & (I == 0), 1.5 * u) * .5)
    away = lambda d: np.exp(-np.maximum(d - 3.6, 0) / 6.5)
    ink = (np.maximum(grid * away(D), edge * away(cv2.erode(D, np.ones((3, 3), np.uint8)))) * .92)[..., None] * CHALK
    return PAGE + np.maximum(ink, (np.where(glass, cut(L, (.045, 0, .045)) * .80, 0) * away(D))[..., None] * AMBER), u


def clay(x):
    c, D = np.maximum(x[..., :3], 0).astype(np.float32), x[..., 3]
    u = D.shape[1] / (edit(x)[0] * WIDE)
    D = cv2.GaussianBlur(np.where((D > 0) & (D < 90), D, 60.0).astype(np.float32), (0, 0), 1.2 * u)
    seen = np.exp(-np.maximum(D - 4.6, 0) / 8.5)[..., None]
    return c / (1 + np.maximum(c - .55, 0) * .8) * seen + np.array((.0125, .0225, .0255), np.float32) * (1 - seen), u


def place(x, u, before):
    """The picture as the owner's camera would have framed it, so many pictures before the film."""
    h, w = x.shape[:2]
    W, H, step, ax, ay = edit(x)
    m = (1 - step * before) / u
    ax, ay = ax * W, ay * H
    cx, cy = (w - 1) / 2 + (ax - (W - 1) / 2) * u, (h - 1) / 2 + (ay - (H - 1) / 2) * u
    s = max(0, .42 / m - .25)
    x = cv2.GaussianBlur(x, (0, 0), s) if s > .2 else x
    return cv2.warpAffine(x, np.float32(((m, 0, ax - m * cx), (0, m, ay - m * cy))), (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)


def srgb(x):
    x = np.clip(x, 0, 1)
    return np.where(x <= .0031308, 12.92 * x, 1.055 * np.maximum(x, 1e-6) ** (1 / 2.4) - .055)


if __name__ == "__main__":
    mode, measured, out = sys.argv[1:4]
    os.makedirs(out, exist_ok=True)
    for name in sorted(f for f in os.listdir(measured) if f.endswith(".npy") and "tmp" not in f):
        x, u = {"lines": lines, "clay": clay}[mode](np.load(f"{measured}/{name}"))
        y = srgb(place(x, u, FIRST - int(name[:4])))
        cv2.imencode(".png", (y[..., ::-1] * 65535 + .5).astype(np.uint16), (cv2.IMWRITE_PNG_COMPRESSION, 2))[1].tofile(f"{out}/{name[:4]}.png")
        print(mode, name[:4], flush=True)
