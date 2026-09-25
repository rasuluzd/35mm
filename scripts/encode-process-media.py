"""Cut the media for the service pages' process figures from the studio's own source masters.

Usage: python scripts/encode-process-media.py [source-directory]

Each service tells one production with one film, so every figure on a page shows the same work:
- Film (Pauserommet): the handover scene at the bench (24.125-40.25 s). The storyboard panels are drawn from
  frames of the shots that the edit then cuts together; the on-set monitor plays the overhead handover take;
  the editor's program monitor plays the scene exactly as the film cuts it, with its sound.
- Kampanje (Overhand): the shadow-boxing take in its native 1.44:1 open-gate frame, which the versions figure
  reframes for 16:9, 4:5 and 9:16, and the black-tee push-in as the key visual, slowed and played both ways.
- Sosialt (Svarte hansker): the whole 9:16 film, as the vertical edit and in the phone.

Cut points are measured on the master (largest frame difference near each listed cut), not typed in, and the
waveforms are the real audio. Posters are frame 0 of their video and are checked against it.
Writes public/media/process/* and src/lib/process-media.ts (the figures read cuts, sizes and peaks from it).
"""
from pathlib import Path
import argparse
import hashlib
import json
import subprocess
import tempfile

import imageio_ffmpeg
import numpy as np
from PIL import Image, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/media/process'
DATA = ROOT / 'src/lib/process-media.ts'
FF = imageio_ffmpeg.get_ffmpeg_exe()
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('source', nargs='?', type=Path, default=Path.home() / 'Downloads/35mm_material')
args = parser.parse_args()
OUT.mkdir(parents=True, exist_ok=True)

PAUSE = dict(file='uten tekst pr.mp4', fps=24, pre='crop=3840:1620:0:270')  # 2.37:1 letterboxed inside UHD
OVERHAND = dict(file='megamo megamo4.mp4', fps=24000 / 1001, pre=None)       # 1564x1080, 1.44:1 open gate
TEXYY = dict(file='helt texyy 1.mp4', fps=25, pre=None)                        # 2160x3840, 9:16

# The handover scene in Pauserommet, and where its shots change (refined on the master below).
SCENE = (24.125, 40.25)
SCENE_CUTS = [27.5, 29.417, 30.417, 31.708, 33.375, 35.083]
TAKE = (35.083, 40.25)                     # the overhead handover, uncut: what the on-set monitor records
BOARD_FRAMES = [24.4, 28.9, 32.4, 37.5]    # one drawn panel per storyboard shot
REEL_CUTS = [1.6, 2.92, 4.52, 5.6, 7.32, 9.64, 11.24, 13.48]


def run(*command):
    subprocess.run([FF, '-hide_banner', '-loglevel', 'error', '-y', *map(str, command)], check=True)


def digest(path):
    with path.open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def record(path):
    return {'path': f'/media/process/{path.name}', 'bytes': path.stat().st_size, 'sha256': digest(path)}


def frames(src, start, seconds, width, height, pre=None, gray=True):
    """Decode a stretch of the master as small raw frames."""
    chain = ','.join(filter(None, [pre, f'scale={width}:{height}', 'format=gray' if gray else 'format=rgb24']))
    raw = subprocess.run([FF, '-hide_banner', '-loglevel', 'error', '-ss', f'{start:.3f}', '-t', f'{seconds:.3f}', '-i', str(src),
                          '-vf', chain, '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
    channels = 1 if gray else 3
    return np.frombuffer(raw, np.uint8).reshape(-1, height, width, channels).astype(np.float32)


def refine(src, meta, approx):
    """The frame nearest `approx` where the picture changes most: the first frame of the next shot."""
    fps = meta['fps']
    start = max(0.0, approx - 0.25)
    stack = frames(src, start, 0.5, 96, 54, meta['pre'])
    change = np.abs(np.diff(stack, axis=0)).mean(axis=(1, 2, 3))
    first = round(start * fps) + int(np.argmax(change)) + 1
    return round(first / fps, 3)


def peaks(src, start, seconds, rate=50):
    """Peak level per 1/50 s of the real soundtrack, 0-100, for the drawn waveform."""
    raw = subprocess.run([FF, '-hide_banner', '-loglevel', 'error', '-ss', f'{start:.3f}', '-t', f'{seconds:.3f}', '-i', str(src),
                          '-vn', '-ac', '1', '-ar', '8000', '-f', 's16le', '-'], capture_output=True, check=True).stdout
    samples = np.abs(np.frombuffer(raw, np.int16).astype(np.float32)) / 32768
    size = 8000 // rate
    blocks = samples[: len(samples) // size * size].reshape(-1, size)
    level = np.sqrt((blocks ** 2).mean(axis=1)) * 0.6 + blocks.max(axis=1) * 0.4
    level = level / max(1e-6, np.percentile(level, 99))
    return [int(round(min(1.0, value) * 100)) for value in level]


def poster_check(video, poster, name):
    with tempfile.TemporaryDirectory() as folder:
        first = Path(folder) / 'frame0.png'
        run('-i', video, '-frames:v', '1', first)
        a = np.asarray(Image.open(first).convert('RGB'), dtype=np.float32)
        b = np.asarray(Image.open(poster).convert('RGB'), dtype=np.float32)
    if a.shape != b.shape:
        raise SystemExit(f'{name}: poster {b.shape} does not match frame 0 {a.shape}')
    difference = float(np.abs(a - b).mean())
    if difference > 6:
        raise SystemExit(f'{name}: poster differs from frame 0 by {difference:.1f}')
    return round(difference, 2)


def encode(name, meta, start, end, size, crf, audio=False, extra='', pingpong=False, speed=1.0, maxrate=None):
    """One continuous stretch of a master, scaled (and optionally slowed or played there and back)."""
    src = args.source / meta['file']
    base = ','.join(filter(None, [meta['pre'], extra, f'scale={size[0]}:{size[1]}:flags=lanczos', 'setsar=1']))
    if speed != 1.0:
        base += f',setpts={1 / speed:.4f}*PTS,minterpolate=fps={round(meta["fps"])}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1'
    graph = f'[0:v]{base},format=yuv420p'
    graph += ',split[a][b];[b]reverse,trim=start_frame=1[r];[a][r]concat=n=2:v=1:a=0[v]' if pingpong else '[v]'
    mp4, webp = OUT / f'{name}.mp4', OUT / f'{name}.webp'
    rate = ['-maxrate', f'{maxrate}M', '-bufsize', f'{2 * maxrate}M'] if maxrate else []
    sound = ['-map', '0:a:0', '-c:a', 'aac', '-b:a', '96k', '-ac', '2'] if audio else ['-an']
    run('-ss', f'{start:.3f}', '-t', f'{end - start:.3f}', '-i', src, '-filter_complex', graph, '-map', '[v]', *sound,
        '-c:v', 'libx264', '-preset', 'slow', '-crf', crf, *rate, '-profile:v', 'high', '-pix_fmt', 'yuv420p',
        '-movflags', '+faststart', mp4)
    run('-i', mp4, '-frames:v', '1', '-c:v', 'libwebp', '-quality', '82', webp)
    difference = poster_check(mp4, webp, name)
    probe = subprocess.run([FF, '-hide_banner', '-i', str(mp4)], capture_output=True, text=True, encoding='utf-8', errors='replace').stderr
    seconds = next(line for line in probe.splitlines() if 'Duration:' in line).split('Duration:')[1].split(',')[0].strip()
    h, m, s = seconds.split(':')
    duration = round(int(h) * 3600 + int(m) * 60 + float(s), 3)
    print(f'{name}: {duration} s, {mp4.stat().st_size // 1024} KB, poster frame-0 difference {difference}', flush=True)
    return {'source': meta['file'], 'in': start, 'out': end, 'speed': speed, 'pingpong': pingpong, 'width': size[0], 'height': size[1],
            'duration': duration, 'frame0_difference': difference, 'video': record(mp4), 'poster': record(webp)}


def still(meta, at, extra=''):
    src = args.source / meta['file']
    with tempfile.TemporaryDirectory() as folder:
        png = Path(folder) / 'f.png'
        chain = ','.join(filter(None, [meta['pre'], extra]))
        run('-ss', f'{at:.3f}', '-i', src, '-frames:v', '1', *(['-vf', chain] if chain else []), png)
        return Image.open(png).convert('RGB').copy()


def blur(a, s):
    """Separable float Gaussian, edge-clamped, so a difference of Gaussians keeps its sign."""
    r = max(1, int(round(s * 3)))
    x = np.arange(-r, r + 1, dtype=np.float32)
    k = np.exp(-(x * x) / (2 * s * s))
    k /= k.sum()
    p = np.pad(a.astype(np.float32), ((r, r), (0, 0)), mode='edge')
    v = sum(k[i] * p[i:i + a.shape[0], :] for i in range(2 * r + 1))
    p = np.pad(v, ((0, 0), (r, r)), mode='edge')
    return sum(k[i] * p[:, i:i + a.shape[1]] for i in range(2 * r + 1))


def storyboard(image, width=640, accent=False):
    """A storyboard panel from a frame: pen contours (difference of Gaussians at two scales), three light marker
    values, graphite hatching in the darkest value and paper grain. `accent` adds the one colour a board artist
    would: a red marker wash where the frame is lit red."""
    image = image.resize((width, round(image.height * width / image.width)), Image.LANCZOS)
    gray = ImageOps.autocontrast(image.convert('L'), cutoff=0.5)
    g = (np.asarray(gray, dtype=np.float32) / 255.0) ** 0.72
    flat = Image.fromarray((g * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MedianFilter(3))
    f = np.asarray(flat, dtype=np.float32) / 255.0

    def dog(sigma, eps, phi, tau=0.985, k=1.6):
        d = blur(f, sigma) - tau * blur(f, sigma * k)
        return np.where(d >= eps, 1.0, 1.0 + np.tanh(phi * (d - eps))).clip(0, 1)

    ink = np.minimum(dog(0.9, -0.006, 220.0), 0.35 + 0.65 * dog(0.9 * 2.2, -0.016, 140.0))
    # Despeckle: an opening on the ink removes isolated dots (foliage, paving) and keeps drawn contours.
    mask = Image.fromarray(((1 - ink) * 255).astype(np.uint8))
    keep = np.asarray(mask.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MaxFilter(5)), dtype=np.float32) / 255.0
    ink = 1 - (1 - ink) * np.clip(keep * 1.4, 0, 1)

    t = blur(f, 2.6)
    levels = np.digitize(t, [0.2, 0.42, 0.66])
    tone = blur(np.array([0.66, 0.78, 0.9, 1.0], dtype=np.float32)[levels], 1.4)
    h, w = f.shape
    yy, xx = np.mgrid[0:h, 0:w]
    hatch = ((xx + yy) % 9 < 1.3).astype(np.float32)
    hatch_ink = 1 - hatch * blur((levels == 0).astype(np.float32), 1.0) * 0.55

    paper = np.array([0.955, 0.947, 0.928], dtype=np.float32)
    marker = np.array([0.46, 0.48, 0.49], dtype=np.float32)
    cover = ((1 - tone) / (1 - 0.66))[..., None] * 0.34
    rgb = paper * (1 - cover) + marker * cover
    if accent:
        c = np.asarray(image, dtype=np.float32) / 255.0
        red = blur(np.clip((c[..., 0] - np.maximum(c[..., 1], c[..., 2]) - 0.08) * 4, 0, 1), 2.0)[..., None]
        rgb = rgb * (1 - red * 0.62) + np.array([0.83, 0.33, 0.27], dtype=np.float32) * rgb * red * 0.62
    rgb = rgb * hatch_ink[..., None] + (1 - hatch_ink[..., None]) * 0.25
    alpha = (1 - ink)[..., None] * 0.9
    rgb = rgb * (1 - alpha) + np.array([0.15, 0.16, 0.17], dtype=np.float32) * alpha
    grain = blur(np.random.default_rng(3).random(f.shape).astype(np.float32), 0.7)
    rgb = rgb * (0.975 + 0.05 * grain[..., None])
    return Image.fromarray((rgb.clip(0, 1) * 255).astype(np.uint8))


def sprite(name, tiles, quality=80):
    """Tiles side by side in one image, so a timeline's thumbnails cost one request."""
    width = sum(tile.width for tile in tiles)
    sheet = Image.new('RGB', (width, tiles[0].height))
    x = 0
    for tile in tiles:
        sheet.paste(tile, (x, 0))
        x += tile.width
    path = OUT / f'{name}.webp'
    sheet.save(path, 'WEBP', quality=quality, method=6)
    return {'tile': [tiles[0].width, tiles[0].height], 'count': len(tiles), **record(path)}


def cover(image, size):
    return ImageOps.fit(image, size, Image.LANCZOS, centering=(0.5, 0.5))


manifest = {}

# ---- Film: Pauserommet ------------------------------------------------------------------------------
pause_src = args.source / PAUSE['file']
cuts = [refine(pause_src, PAUSE, t) for t in SCENE_CUTS]
bounds = [SCENE[0], *cuts, SCENE[1]]
scene = encode('film-scene', PAUSE, SCENE[0], SCENE[1], (1024, 432), 24, audio=True, maxrate=2.2)
take = encode('film-take', PAUSE, *TAKE, (1024, 432), 25, maxrate=2.0)
boards = []
for index, at in enumerate(BOARD_FRAMES):
    path = OUT / f'film-board-{index + 1}.webp'
    storyboard(still(PAUSE, at), accent=index == 2).save(path, 'WEBP', quality=82, method=6)
    boards.append({'at': at, **record(path)})
clip_tiles = [cover(still(PAUSE, a + 0.35), (160, 68)) for a in bounds[:-1]]
manifest['film'] = {'scene': scene, 'cuts': [round(b - SCENE[0], 3) for b in bounds], 'take': take, 'boards': boards,
                    'clips': sprite('film-clips', clip_tiles), 'peaks': peaks(pause_src, SCENE[0], SCENE[1] - SCENE[0])}

# ---- Kampanje: Overhand -----------------------------------------------------------------------------
master = encode('kampanje-master', OVERHAND, 15.60, 18.97, (960, 662), 25, pingpong=True, maxrate=2.2)
# The black tee turns into the light; a 4:5 window follows the print.
keyvisual = encode('kampanje-kv', OVERHAND, 20.30, 21.60, (544, 680), 25, extra='crop=864:1080:530:0', speed=0.5, pingpong=True, maxrate=1.4)
frame = still(OVERHAND, 17.2)
w, h = frame.size
versions = [
    frame.crop((0, (h - round(w * 9 / 16)) // 2, w, (h + round(w * 9 / 16)) // 2)).resize((192, 108), Image.LANCZOS),
    frame.crop(((w - round(h * 4 / 5)) // 2, 0, (w + round(h * 4 / 5)) // 2, h)).resize((96, 120), Image.LANCZOS),
    frame.crop(((w - round(h * 9 / 16)) // 2, 0, (w + round(h * 9 / 16)) // 2, h)).resize((68, 120), Image.LANCZOS),
]
for index, tile in enumerate(versions):
    path = OUT / f'kampanje-version-{index + 1}.webp'
    tile.save(path, 'WEBP', quality=82, method=6)
    versions[index] = record(path)
stills = still(OVERHAND, 0.6)
path = OUT / 'kampanje-still.webp'
cover(stills, (180, 120)).save(path, 'WEBP', quality=82, method=6)
manifest['kampanje'] = {'master': master, 'keyvisual': keyvisual, 'versions': versions, 'still': record(path)}

# ---- Sosialt: Svarte hansker ------------------------------------------------------------------------
texyy_src = args.source / TEXYY['file']
reel_cuts = [refine(texyy_src, TEXYY, t) for t in REEL_CUTS]
reel = encode('sosialt-reel', TEXYY, 0, 17.6, (360, 640), 26, audio=True, maxrate=1.2)
reel_bounds = [0.0, *reel_cuts, reel['duration']]
reel_tiles = [cover(still(TEXYY, a + 0.35), (72, 128)) for a in reel_bounds[:-1]]
posts = [cover(still(TEXYY, at), (180, 320)) for at in (8.4, 12.2, 3.6)]
manifest['sosialt'] = {'reel': reel, 'cuts': reel_bounds, 'clips': sprite('sosialt-clips', reel_tiles),
                       'posts': sprite('sosialt-posts', posts, quality=82), 'peaks': peaks(texyy_src, 0, reel['duration'])}

(OUT / 'provenance.json').write_text(json.dumps(manifest, indent=1) + '\n', encoding='utf-8')


def asset(item):
    return {'src': item['video']['path'], 'poster': item['poster']['path'], 'width': item['width'], 'height': item['height'], 'duration': item['duration']}


film, kampanje, sosialt = manifest['film'], manifest['kampanje'], manifest['sosialt']
data = {
    'film': {'scene': asset(film['scene']), 'cuts': film['cuts'], 'take': asset(film['take']),
             'boards': [board['path'] for board in film['boards']], 'clips': {'src': film['clips']['path'], 'tile': film['clips']['tile']},
             'peaks': film['peaks']},
    'kampanje': {'master': asset(kampanje['master']), 'keyvisual': asset(kampanje['keyvisual']),
                 'versions': [item['path'] for item in kampanje['versions']], 'still': kampanje['still']['path']},
    'sosialt': {'reel': asset(sosialt['reel']), 'cuts': sosialt['cuts'], 'clips': {'src': sosialt['clips']['path'], 'tile': sosialt['clips']['tile']},
                'posts': {'src': sosialt['posts']['path'], 'tile': sosialt['posts']['tile']}, 'peaks': sosialt['peaks']},
}
DATA.write_text('// Generated by scripts/encode-process-media.py from the source masters. Do not edit by hand.\n'
                '// Cuts are seconds from the start of each video; peaks are the soundtrack level per 1/50 s (0-100).\n'
                f'export const processMedia = {json.dumps(data, separators=(",", ":"))} as const;\n', encoding='utf-8')
print('wrote', DATA.relative_to(ROOT))
