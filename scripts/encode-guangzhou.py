"""Encode the Guangzhou shots for /work/guangzhou (supplied as 1.mp4 … 17.mp4, 4K, silent, November 2026).

Usage: python scripts/encode-guangzhou.py [source-directory]

Per shot, into public/media/guangzhou/ (NN is the shot's number, 01 … 17):
  NN.mp4 / NN.webp                1920 × 1080: the viewer, and the large frames on wide screens
  NN-mobile.mp4 / NN-mobile.webp   960 × 540: every other frame, and all frames on phones
Each shot is the whole source shot, untrimmed and unretimed; each poster is the decoded frame 0 of its video.
strip.webp is every shot's poster side by side, each as wide as the shot is long.
The archive card (public/media/films/guangzhou*) is three whole shots, straight cuts.
Every video is H.264 High level 4.0 at the source's constant frame rate, so iPhones decode it.
Source and output hashes, and each shot's length, are recorded in public/media/guangzhou/provenance.json;
src/lib/guangzhou.ts carries the same lengths (tests/site-content.test.mjs compares them).
"""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path
import hashlib
import json
import subprocess
import sys

import imageio_ffmpeg

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/media/guangzhou'
FILMS = ROOT / 'public/media/films'
FF = imageio_ffmpeg.get_ffmpeg_exe()
SOURCE = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.home() / 'Downloads/guangzhou'
SHOTS = range(1, 18)
CARD = [9, 13, 11]  # the archive card: the patrol bike, the sweeper, the bus
RATE = ['-r', '24000/1001', '-fps_mode', 'cfr']
H264 = ['-c:v', 'libx264', '-preset', 'veryslow', '-profile:v', 'high', '-level:v', '4.0', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an']
SCALE = 'scale={}:{}:flags=lanczos,setsar=1'


def run(*args):
    subprocess.run([FF, '-hide_banner', '-loglevel', 'error', '-y', *map(str, args)], check=True)


def digest(path):
    with Path(path).open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def frames(path):
    text = subprocess.run([FF, '-hide_banner', '-i', str(path), '-map', '0:v', '-c', 'copy', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return int(text.rsplit('frame=', 1)[1].split()[0])


def poster(mp4):
    run('-i', mp4, '-frames:v', 1, '-c:v', 'libwebp', '-quality', 84, mp4.with_suffix('.webp'))


def artifacts(paths):
    return {p.name: {'bytes': p.stat().st_size, 'sha256': digest(p)} for p in paths}


def encode(n):
    src = SOURCE / f'{n}.mp4'; made = []
    for suffix, size, crf, cap in [('', (1920, 1080), 23, ['-maxrate', '8M', '-bufsize', '16M']), ('-mobile', (960, 540), 25, [])]:
        mp4 = OUT / f'{n:02d}{suffix}.mp4'
        run('-i', src, '-vf', SCALE.format(*size), *RATE, *H264, '-crf', crf, *cap, mp4)
        poster(mp4); made += [mp4, mp4.with_suffix('.webp')]
    count = frames(made[0])
    return f'{n:02d}', {'source': {'file': src.name, 'sha256': digest(src)}, 'frames': count, 'seconds': round(count * 1001 / 24000, 2), 'artifacts': artifacts(made)}


def card():
    made = []
    for suffix, size, crf in [('', (1440, 810), 24), ('-mobile', (720, 404), 25)]:
        mp4 = FILMS / f'guangzhou{suffix}.mp4'
        inputs = [arg for n in CARD for arg in ('-i', SOURCE / f'{n}.mp4')]
        graph = ''.join(f'[{i}:v]{SCALE.format(*size)},fps=24000/1001[v{i}];' for i in range(len(CARD))) + ''.join(f'[v{i}]' for i in range(len(CARD))) + f'concat=n={len(CARD)}:v=1[out]'
        run(*inputs, '-filter_complex', graph, '-map', '[out]', *RATE, *H264, '-crf', crf, mp4)
        poster(mp4); made += [mp4, mp4.with_suffix('.webp')]
    return 'card', {'shots': CARD, 'artifacts': artifacts(made)}


def strip(seconds):
    # One 1920 × 80 picture of all the shots side by side, each as wide as it is long: the page's overview and the viewer's scrubber.
    widths = [round(1920 * s / sum(seconds)) for s in seconds]; widths[-1] += 1920 - sum(widths)
    inputs = [arg for n in SHOTS for arg in ('-i', OUT / f'{n:02d}-mobile.webp')]
    graph = ''.join(f'[{i}:v]format=rgb24,scale=-2:120:flags=lanczos,crop={w}:80:exact=1[s{i}];' for i, w in enumerate(widths))
    graph += ''.join(f'[s{i}]' for i in range(len(widths))) + f'hstack=inputs={len(widths)}[out]'
    run(*inputs, '-filter_complex', graph, '-map', '[out]', '-frames:v', 1, '-c:v', 'libwebp', '-quality', 80, OUT / 'strip.webp')
    return artifacts([OUT / 'strip.webp'])


OUT.mkdir(parents=True, exist_ok=True)
with ThreadPoolExecutor(3) as pool:
    futures = [pool.submit(encode, n) for n in SHOTS] + [pool.submit(card)]
    record = {}
    for future in futures:
        key, entry = future.result(); record[key] = entry; print(key, 'encoded', flush=True)

seconds = [record[f'{n:02d}']['seconds'] for n in SHOTS]
(OUT / 'provenance.json').write_text(json.dumps({
    'source_folder': 'User-provided drive download (1.mp4 … 17.mp4); originals unchanged', 'script': 'scripts/encode-guangzhou.py',
    'updated_utc': datetime.now(timezone.utc).isoformat(), 'shots': {k: v for k, v in record.items() if k != 'card'}, 'card': record['card'],
    'strip': strip(seconds),
}, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
print('seconds:', seconds)
