# Every film's shots: where each picture begins and ends, found from how much a frame differs from the one before, measured against how light it is.
# python cuts.py [film ...]     writes cuts.json and a contact sheet, cuts.jpg
import json, os, subprocess, sys, numpy as np
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); F = os.path.join(HERE, '..', '..', '..', 'public', 'media', 'films'); w, h = 96, 72
NAMES = sys.argv[1:] or ['ilden', 'flamme', 'megamo', 'fairlane', 'gatelys', 'passages', 'lalux', 'tokyo', 'jonk-villain', 'in-the-matrix', 'pakken', 'jonk-burgerbygg', 'hoang', 'savastan', 'lokern', 'osaka', 'pauserommet', 'spillervinne']
def rate(p):
    a, b = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=r_frame_rate', '-of', 'csv=p=0', p], capture_output=True, text=True).stdout.split()[0].strip(',').split('/'); return int(a) / int(b)
def one(n):
    p = f'{F}/{n}-full.mp4'; r = rate(p)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-vf', f"crop='min(iw,ih*4/3)':'min(ih,iw*3/4)':'(iw-ow)*.5':'(ih-oh)*.45',scale={w}:{h}", '-fps_mode', 'passthrough', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    a = np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3); g = a.astype(np.float32); y = g.mean((1, 2, 3)); d = np.r_[99, np.abs(np.diff(g, axis=0)).mean((1, 2, 3))]; q = d / (np.maximum(y, np.r_[y[0], y[:-1]]) * .5 + 5)
    cut = [0] + [i for i in range(1, len(a)) if q[i] > .26 and q[i] > 2.4 * np.median(np.r_[q[max(0, i - 5):i], q[i + 1:i + 6]])] + [len(a)]
    return n, r, a, [(cut[i], cut[i + 1], float(y[cut[i]:cut[i + 1]].mean())) for i in range(len(cut) - 1)]
with ThreadPoolExecutor(8) as ex: rows = list(ex.map(one, NAMES))
json.dump({n: {'rate': r, 'shots': s} for n, r, _, s in rows}, open(f'{HERE}/cuts.json', 'w'))
tiles = []
for n, r, a, s in rows:
    good = [(i, x) for i, x in enumerate(s) if x[1] - x[0] >= .45 * r]; print(f'{n:16} {r:6.3f} fps  {len(s)} pictures, {len(good)} longer than .45 s')
    tiles.append((n, r, a, good))
C = 18; H = sum(((len(g) + C - 1) // C) * 88 + 4 for *_, g in tiles); W = Image.new('RGB', (C * 98 + 2, H), (25, 25, 25)); dr = ImageDraw.Draw(W); y = 0
for n, r, a, g in tiles:
    for k, (i, (b, e, l)) in enumerate(g):
        x, yy = (k % C) * 98, y + (k // C) * 88; W.paste(Image.fromarray(a[(b + e) // 2]), (x, yy)); dr.text((x + 1, yy + 73), (f'{n[:6]} ' if k == 0 else '') + f'{b / r:.1f}-{e / r:.1f}', fill=(255, 220, 120) if k == 0 else (190, 190, 190))
    y += ((len(g) + C - 1) // C) * 88 + 4
W.save(f'{HERE}/cuts.jpg', quality=86); print(W.size)
