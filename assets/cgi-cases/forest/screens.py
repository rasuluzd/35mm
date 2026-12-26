# What the television sets show: one picture per frame of the shot with every set's film in a tile of its own.
# python screens.py [first last]     needs ffmpeg; reads public/media/films and writes screens/0001.jpg ...
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
try:
    from PIL import Image
except ImportError:  # Blender only reads where the tiles lie
    Image = None
HERE = os.path.dirname(os.path.abspath(__file__)); FILMS = os.path.join(HERE, '..', '..', '..', 'public', 'media', 'films')
W, H, COLS, ROWS, TW, TH = 3840, 1920, 6, 4, 640, 480
FPS, LAST, DIVE = 24, 116, (89, 101)
SHOTS = json.load(open(f'{HERE}/cuts.json'))
# set: (column, row, tiles across), then what it shows in the one take. A programme is a row of whole shots: the film, a second inside the
# shot, how many frames of it at most, and where the 4:3 cut sits (0 left or top, 1 right or bottom). cuts.json knows where every shot
# begins and ends, so no set ever flashes a frame or two of the next picture.
SETS = {
    'hero': ((0, 0, 2), [('ilden', 1.2, 116, .5)]),
    'a0': ((2, 0, 1), [('flamme', 1.05, 0, .5), ('flamme', 2.5, 0, .5), ('flamme', 3.2, 0, .5)]),
    'a2': ((3, 0, 1), [('megamo', 5.0, 38, .5), ('megamo', 10.6, 40, .5), ('megamo', 19.1, 0, .5), ('megamo', 20.4, 0, .5)]),
    'a3': ((4, 0, 1), [('fairlane', 3.3, 0, .5), ('fairlane', 4.3, 0, .5), ('fairlane', 19.8, 0, .5), ('fairlane', 21.1, 0, .5)]),
    'b1': ((5, 0, 1), [('gatelys', 4.9, 0, .42), ('gatelys', .2, 0, .5)]),
    'b2': ((2, 1, 1), [('passages', 4.6, 64, .5), ('passages', 9.3, 0, .5)]),
    'b3': ((3, 1, 1), [('lalux', 13.7, 0, .5), ('lalux', 23.2, 0, .5), ('lalux', 17.4, 0, .5), ('lalux', 18.5, 0, .5), ('lalux', 24.6, 0, .5)]),
    'c1': ((5, 1, 1), [('tokyo', 10.0, 0, .5), ('tokyo', 13.0, 0, .5), ('tokyo', 13.8, 0, .5), ('tokyo', 16.4, 0, .5), ('tokyo', 9.0, 0, .5), ('tokyo', 12.2, 0, .5)]),
    'c2': ((4, 1, 1), [('jonk-villain', 7.4, 0, 'tall'), ('jonk-villain', 14.2, 0, 'tall'), ('jonk-villain', 15.7, 0, 'tall')]),
    'c3': ((1, 2, 1), [('in-the-matrix', 6.0, 0, .34), ('in-the-matrix', 7.8, 0, .34), ('in-the-matrix', 14.3, 0, .34)]),
    'l1': ((2, 2, 1), [('pakken', 43.5, 60, .5), ('pakken', 49.8, 0, .5), ('pakken', 50.8, 0, .5), ('pakken', 51.8, 0, .5)]),
    'r1': ((3, 2, 1), [('jonk-burgerbygg', 20.8, 0, .74), ('jonk-burgerbygg', 21.7, 0, .74), ('jonk-burgerbygg', 22.4, 0, .74), ('jonk-burgerbygg', 23.3, 0, .74), ('jonk-burgerbygg', 23.9, 0, .74), ('jonk-burgerbygg', 24.5, 0, .74), ('jonk-burgerbygg', 27.9, 0, .74), ('jonk-burgerbygg', 28.8, 0, .74)]),
    'g2': ((4, 2, 1), [('savastan', 22.9, 0, .5), ('savastan', 14.8, 0, .5)]),
    'g1': ((0, 3, 1), [('hoang', 10.8, 0, .5)]),
    'h1': ((1, 3, 1), [('lokern', 3.0, 0, .5), ('lokern', 3.6, 0, .5), ('lokern', 5.1, 0, .5), ('lokern', 10.6, 0, .5)]),
}
# The close shot of the set in the rope, frames 201 to 320: somebody goes through the channels, and it ends where it starts.
ZAP = [('jonk-villain', 14.2, 26, .30), ('lalux', 23.2, 24, .5), ('flamme', 1.05, 24, .5), ('gatelys', 4.9, 24, .42), ('in-the-matrix', 14.3, 22, .34)]
LOOP, STAND = (201, 320), (401, 760)
# The standing shot, frames 401 to 760: fifteen seconds of film on every set, and the frame where each starts over. It is a different one
# for each, so when the shot itself goes round, every film just runs on.
LONG = {
    'hero': (54, [('ilden', .1, 0, .5), ('ilden', 46.0, 0, .5), ('ilden', 6.3, 126, .5), ('ilden', 20.6, 0, .5)]),
    'a0': (118, [('flamme', .1, 0, .5), ('flamme', 1.05, 0, .5), ('flamme', 2.5, 0, .5), ('flamme', 3.2, 190, .5), ('osaka', 1.5, 0, .5), ('osaka', 10.4, 0, .5), ('osaka', 15.3, 0, .5)]),
    'a2': (203, [('megamo', 1.8, 0, .5), ('megamo', 2.6, 0, .5), ('megamo', 3.6, 0, .5), ('megamo', 8.0, 0, .5), ('megamo', 10.6, 0, .5), ('megamo', 12.5, 112, .5), ('megamo', 19.1, 0, .5)]),
    'a3': (31, [('fairlane', .1, 0, .5), ('fairlane', 1.8, 0, .5), ('fairlane', 3.3, 0, .5), ('fairlane', 4.3, 0, .5), ('fairlane', 6.7, 0, .5), ('fairlane', 9.4, 0, .5), ('fairlane', 13.3, 0, .5), ('fairlane', 17.5, 0, .5), ('fairlane', 19.8, 0, .5), ('fairlane', 21.1, 90, .5)]),
    'b1': (270, [('gatelys', 4.9, 0, .42), ('gatelys', .1, 0, .5), ('pauserommet', 31.9, 0, .5), ('pauserommet', 48.3, 0, .5), ('pauserommet', 45.9, 0, .5), ('pauserommet', 45.1, 0, .5), ('pauserommet', 47.1, 0, .5)]),
    'b2': (154, [('passages', .1, 0, .5), ('passages', 3.9, 0, .5), ('passages', 7.5, 0, .5), ('passages', 9.0, 0, .5), ('osaka', 26.2, 0, .5)]),
    'b3': (88, [('lalux', 7.1, 0, .5), ('lalux', 12.9, 0, .5), ('lalux', 13.7, 0, .5), ('lalux', 15.5, 0, .5), ('lalux', 16.5, 0, .5), ('lalux', 17.4, 0, .5), ('lalux', 18.5, 0, .5), ('lalux', 23.2, 0, .5), ('lalux', 24.6, 0, .5), ('lalux', 26.0, 0, .5), ('lalux', 1.7, 0, .5), ('lalux', 3.6, 0, .5)]),
    'c1': (325, [('tokyo', 4.5, 0, .5), ('tokyo', 5.2, 0, .5), ('tokyo', 6.3, 0, .5), ('tokyo', 7.2, 0, .5), ('tokyo', 8.1, 0, .5), ('tokyo', 9.0, 0, .5), ('tokyo', 10.0, 0, .5), ('tokyo', 11.0, 0, .5), ('tokyo', 12.2, 0, .5), ('tokyo', 13.0, 0, .5), ('tokyo', 13.8, 0, .5), ('tokyo', 16.4, 0, .5), ('osaka', 18.5, 0, .5), ('osaka', 19.3, 0, .5), ('osaka', 21.6, 0, .5), ('osaka', 22.9, 0, .5), ('osaka', 24.8, 0, .5)]),
    'c2': (239, [('jonk-villain', 2.3, 0, 'tall'), ('jonk-villain', 4.2, 0, 'tall'), ('jonk-villain', 7.4, 0, 'tall'), ('jonk-villain', 10.2, 0, 'tall'), ('jonk-villain', 14.2, 0, 'tall'), ('jonk-villain', 15.7, 0, 'tall'), ('jonk-villain', 16.9, 0, 'tall')]),
    'c3': (12, [('in-the-matrix', 2.9, 0, .34), ('in-the-matrix', 6.0, 0, .34), ('in-the-matrix', 7.8, 0, .34), ('in-the-matrix', 10.5, 0, .34), ('in-the-matrix', 12.5, 0, .34), ('in-the-matrix', 14.3, 0, .34), ('in-the-matrix', 16.1, 0, .34), ('in-the-matrix', 18.8, 0, .34)]),
    'l1': (182, [('pakken', 35.6, 0, .5), ('pakken', 37.5, 0, .5), ('pakken', 43.5, 0, .5), ('pakken', 48.1, 0, .5), ('pakken', 48.9, 0, .5), ('pakken', 49.8, 0, .5), ('pakken', 50.8, 0, .5), ('pakken', 51.8, 0, .5), ('pakken', 52.8, 0, .5), ('pakken', 54.0, 0, .5), ('pakken', 55.0, 0, .5)]),
    'r1': (338, [('jonk-burgerbygg', 19.02, 0, .74), ('jonk-burgerbygg', 19.44, 0, .74), ('jonk-burgerbygg', 20.12, 0, .74), ('jonk-burgerbygg', 21.08, 0, .74), ('jonk-burgerbygg', 21.88, 0, .74), ('jonk-burgerbygg', 22.48, 0, .74), ('jonk-burgerbygg', 23.44, 0, .74), ('jonk-burgerbygg', 24.06, 0, .74), ('jonk-burgerbygg', 24.64, 0, .74), ('jonk-burgerbygg', 28.1, 0, .74), ('jonk-burgerbygg', 29.16, 0, .74), ('jonk-burgerbygg', 30.1, 0, .74), ('jonk-burgerbygg', 33.9, 0, .74), ('jonk-burgerbygg', 0.3, 0, .74), ('jonk-burgerbygg', 0.96, 0, .74), ('jonk-burgerbygg', 1.72, 0, .74), ('jonk-burgerbygg', 2.6, 0, .74), ('jonk-burgerbygg', 3.6, 0, .74), ('jonk-burgerbygg', 9.86, 0, .74), ('jonk-burgerbygg', 10.32, 0, .74), ('jonk-burgerbygg', 10.82, 0, .74), ('jonk-burgerbygg', 14.26, 0, .74), ('jonk-burgerbygg', 14.6, 0, .74), ('jonk-burgerbygg', 14.92, 0, .74)]),
    'g1': (296, [('hoang', .1, 0, .5), ('hoang', 2.4, 0, .5), ('hoang', 4.1, 0, .5), ('hoang', 6.2, 0, .5), ('hoang', 8.8, 0, .5), ('hoang', 10.8, 0, .5)]),
    'g2': (137, [('savastan', 22.9, 0, .5), ('savastan', 6.9, 0, .5), ('savastan', 10.3, 0, .5), ('savastan', 12.8, 0, .5), ('savastan', 14.8, 0, .5), ('savastan', 16.0, 0, .5), ('savastan', 21.0, 0, .5), ('savastan', 2.0, 0, .5), ('savastan', 6.1, 0, .5)]),
    'h1': (222, [('lokern', .2, 0, .5), ('lokern', 1.5, 0, .5), ('lokern', 3.6, 0, .5), ('lokern', 5.1, 0, .5), ('lokern', 7.9, 0, .5), ('lokern', 8.9, 0, .5), ('lokern', 9.8, 0, .5), ('lokern', 10.6, 0, .5), ('lokern', 11.7, 0, .5), ('spillervinne', 25.4, 0, .5), ('spillervinne', 26.8, 0, .5), ('spillervinne', 11.0, 0, .5), ('spillervinne', 27.9, 0, .5)]),
}
COLOUR = .74  # how much of the films' colour an old tube keeps


def tile(name):
    """Where a set's picture lies, as UV corners (x0, y0, x1, y1)."""
    c, r, k = SETS[name][0]
    return c / COLS, 1 - (r + k) / ROWS, (c + k) / COLS, 1 - r / ROWS


def find(film, second):
    """The shot a second lies in: its first and last whole frame, with one frame of air at either end."""
    r = SHOTS[film]['rate']; n = second * r; return next((b + 1, e - 1) for b, e, *_ in SHOTS[film]['shots'] if b <= n < e)


def shot(film, first, frames, where, w, h):
    """Whole frames from the film, counted from its first one, cut to 4:3. A film of 24 or 25 runs frame for frame."""
    if where == 'tall':  # a film held upright, for the set that lies on its side
        cut = f"crop=iw:'min(ih,iw*4/3)':0:'(ih-oh)*.30',scale={h}:{w}:flags=lanczos,transpose=2"
    else:
        cut = f"crop='min(iw,ih*4/3)':'min(ih,iw*3/4)':'(iw-ow)*.5':'(ih-oh)*{where}',scale={w}:{h}:flags=lanczos"
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{FILMS}/{film}-full.mp4', '-vf', f"select='between(n,{first},{first + frames - 1})',{cut}", '-frames:v', str(frames), '-fps_mode', 'passthrough', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3); assert len(a) == frames, (film, first, frames, len(a)); return a


def plan(parts, last):
    """Whole shots one after another until the time is full. What is too much comes off the longest ones, never off a short one."""
    row = []
    for film, second, most, where in parts:
        b, e = find(film, second); keep = most and most < e - b; b = max(b, min(round(second * SHOTS[film]['rate']), e - most)) if keep else b; row.append([film, b, min(most, e - b) if keep else e - b, where])
    over = sum(x[2] for x in row) - last; assert over >= 0, (parts[0][0], 'too short by', -over)
    while over > 0: longest = max(row, key=lambda x: x[2]); longest[2] -= 1; over -= 1
    return row


def programme(name, parts=None, last=None):
    (c, r, k), own = SETS[name]; a = np.concatenate([shot(f, b, n, w, TW * k, TH * k) for f, b, n, w in plan(parts or own, last or LAST)]); assert len(a) == (last or LAST), (name, len(a)); return name, a


def dive(a, f):
    """The last frames on the large set: the picture closes in on the black jersey and goes out, so the camera falls into black."""
    t = np.clip((f - DIVE[0]) / (DIVE[1] - DIVE[0]), 0, 1)
    if t <= 0:
        return a
    k = 1 / (1 + 2.6 * t ** 1.8); h, w = a.shape[:2]; cy = .5 + .40 * min(1, t * 1.6)
    box = (w * (.5 - k / 2), h * (min(cy, 1 - k / 2) - k / 2), w * (.5 + k / 2), h * (min(cy, 1 - k / 2) + k / 2))
    out = np.asarray(Image.fromarray(a).resize((w, h), Image.BICUBIC, box=box), np.float32)
    return (out * (1 - np.clip((t - .70) / .28, 0, 1)) ** 1.5).astype(np.uint8)


def tube(a, rng, f, hero, own=0.0):
    """The set's own way with the picture: less colour, a cold white, harder contrast, a slow hum bar and a little snow.
    The bar and the flicker come round every 120 frames, so they run on when a shot goes round. own is the set's own place in them."""
    x = a.astype(np.float32) / 255
    y = x @ np.array((.2126, .7152, .0722), np.float32)
    x = y[..., None] + (x - y[..., None]) * COLOUR
    x = np.clip((x - .02) * 1.12, 0, 1.2) * np.array((.93, 1.0, 1.06), np.float32)
    h, w = y.shape; row = np.linspace(0, 1, h)[:, None, None]
    bar = np.exp(-(((row - (f / 120 + own) % 1 * 1.3 + .15) / .09) ** 2))
    x = x * (1 + .05 * bar) * (1 + .02 * np.sin(f / 120 * 41 * 2 * np.pi + own * 6))
    return x + rng.normal(0, .012 if hero else .02, (h, w, 1)).astype(np.float32)


def zap(first=LOOP[0], last=LOOP[1]):
    """The loop's sheets: the other sets go on with their films, the hanging one changes channel with a roll and a burst of snow."""
    n = last - first + 1; own = np.concatenate([shot(f, find(f, s)[0], k, w, TW, TH) for f, s, k, w in ZAP]).astype(np.float32); assert len(own) == n, len(own)
    cuts = np.cumsum([0] + [z[2] for z in ZAP])[:-1]
    with ThreadPoolExecutor(6) as ex: reels = dict(ex.map(programme, [k for k in SETS if k != 'h1']))
    def frame(i):
        im = np.zeros((H, W, 3), np.float32); f = first + i
        for j, (name, ((c, r, k), _)) in enumerate(SETS.items()):
            rng = np.random.default_rng(j * 977 + f)
            if name == 'h1':
                a = own[i]; late = min((i - c0) % n for c0 in cuts)
                if late < 3:  # the picture finds its hold again
                    a = np.roll(a, int((170, 70, 18)[late]), 0) * (.55, .8, .95)[late] + rng.normal(0, 1, (TH, TW, 1)) * (95, 45, 16)[late] * (rng.random((TH, 1, 1)) < (.9, .55, .3)[late])
                a = np.clip(a, 0, 255)
            else:
                a = reels[name][i % LAST]
            im[r * TH:(r + k) * TH, c * TW:(c + k) * TW] = tube(a, rng, f, name == 'hero', j * .618 % 1)
        Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype('uint8')).save(f'{HERE}/screens/{f:04d}.jpg', quality=93, subsampling=0)
    with ThreadPoolExecutor(6) as ex: list(ex.map(frame, range(n)))
    print('zap', first, last)


def stand(first=STAND[0], last=STAND[1]):
    n = last - first + 1
    with ThreadPoolExecutor(4) as ex: reels = {k: np.roll(a, LONG[k][0], 0) for k, a in ex.map(lambda k: programme(k, LONG[k][1], n), SETS)}
    def frame(i):
        im = np.zeros((H, W, 3), np.float32); f = first + i
        for j, (name, ((c, r, k), _)) in enumerate(SETS.items()):
            im[r * TH:(r + k) * TH, c * TW:(c + k) * TW] = tube(reels[name][i], np.random.default_rng(j * 977 + f), i, name == 'hero', j * .618 % 1)
        Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype('uint8')).save(f'{HERE}/screens/{f:04d}.jpg', quality=93, subsampling=0)
    with ThreadPoolExecutor(6) as ex: list(ex.map(frame, range(n)))
    print('stand', first, last)


def main(first, last):
    os.makedirs(f'{HERE}/screens', exist_ok=True)
    with ThreadPoolExecutor(6) as ex: reels = dict(ex.map(programme, SETS))
    def frame(f):
        im = np.zeros((H, W, 3), np.float32)
        for i, (name, ((c, r, k), _)) in enumerate(SETS.items()):
            im[r * TH:(r + k) * TH, c * TW:(c + k) * TW] = tube(dive(reels[name][f - 1], f) if name == 'hero' else reels[name][f - 1], np.random.default_rng(i * 977 + f), f, name == 'hero', i * .618 % 1)
        Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype('uint8')).save(f'{HERE}/screens/{f:04d}.jpg', quality=93, subsampling=0)
    with ThreadPoolExecutor(6) as ex: list(ex.map(frame, range(first, last + 1)))
    print('screens', first, last, sum(os.path.getsize(f'{HERE}/screens/{f}') for f in os.listdir(f'{HERE}/screens')) // 1024 // 1024, 'MB')


if __name__ == '__main__':
    zap() if sys.argv[1:] == ['zap'] else stand() if sys.argv[1:] == ['stand'] else main(*([int(v) for v in sys.argv[1:3]] or [1, LAST]))
