# Fetches photographed surfaces and leaves from ambientCG (CC0) into models/acg/<id>/, and finds every leaf in the leaf sheets.
# python fetch_acg.py      with numpy and OpenCV
import glob, io, json, os, urllib.request, zipfile
from concurrent.futures import ThreadPoolExecutor
import cv2, numpy as np
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "models", "acg"); LEAVES = ("LeafSet006", "LeafSet011", "LeafSet012")
WANTED = ("Fingerprints002", "Leaking004", "PaintedMetal004", "Scratches003", "Scratches005", "SurfaceImperfections008", "SurfaceImperfections012", "SurfaceImperfections013", "SurfaceImperfections014", *LEAVES)


def get(i):
    out = f"{ROOT}/{i}"
    if os.path.isdir(out) and os.listdir(out): return i, "here"
    b = urllib.request.urlopen(urllib.request.Request(f"https://ambientcg.com/get?file={i}_2K-JPG.zip", headers={"User-Agent": "asset-list/1.0"}), timeout=300).read(); z = zipfile.ZipFile(io.BytesIO(b)); assert z.testzip() is None; os.makedirs(out)
    for n in z.namelist():
        base = os.path.basename(n)
        if base.lower().endswith((".jpg", ".png")) and "preview" not in base.lower() and not base.startswith(f"{i}.") and "NormalDX" not in base: open(f"{out}/{base}", "wb").write(z.read(n))
    return i, f"{len(b) / 1e6:.0f} MB"


def leaves():
    """Where every leaf lies in its sheet, which way it points, how large it is and what colour it has."""
    out = {}
    for k in LEAVES:
        a, c = (cv2.imread(glob.glob(f"{ROOT}/{k}/*_{kind}.jpg")[0], flag) for kind, flag in (("Opacity", 0), ("Color", 1))); h, w = a.shape; m = (a > 100).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9)))); out[k] = []
        for i in range(1, n):
            if st[i][4] < .006 * w * h: continue
            g = (lab == i) & (m > 0); pts = np.argwhere(g)[:, ::-1].astype(np.float32); pts[:, 1] = h - pts[:, 1]; mid = pts.mean(0); way = np.linalg.svd(pts[::37] - mid, full_matrices=False)[2][0]; q = (pts - mid) @ np.stack([way, [-way[1], way[0]]], 1); lo, hi = q.min(0), q.max(0)
            lo, hi, mid, n6 = lo / w, hi / w, mid / (w, h), 6; gx, gy = np.meshgrid(np.linspace(lo[0], hi[0], 14 * n6), np.linspace(lo[1], hi[1], 9 * n6)); p = mid + gx[..., None] * way + gy[..., None] * np.array((-way[1], way[0]))  # which squares of its box hold leaf, so the card is cut close to the outline
            s = cv2.remap(a.astype(np.float32) / 255, (p[..., 0] * w).astype(np.float32), ((1 - p[..., 1]) * h).astype(np.float32), cv2.INTER_LINEAR); cells = (s.reshape(9, n6, 14, n6).max((1, 3)) > .15).astype(int).tolist()
            out[k].append({"mid": mid.tolist(), "way": way.tolist(), "lo": lo.tolist(), "hi": hi.tolist(), "aspect": w / h, "colour": c[g].mean(0)[::-1].round().tolist(), "cells": cells})
    json.dump(out, open(f"{ROOT}/leaves.json", "w"))


if __name__ == "__main__":
    with ThreadPoolExecutor(6) as ex:
        for r in ex.map(get, WANTED): print(*r)
    leaves()
