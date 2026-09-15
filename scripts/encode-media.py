"""Rebuild the cleared temporary clips. See docs/TEMP-MEDIA-SOURCES.md."""
from pathlib import Path
import subprocess
import sys
import imageio_ffmpeg

ROOT = Path(__file__).resolve().parents[1]
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
OUT = ROOT / 'public/media'
OUT.mkdir(exist_ok=True)

def run(*args):
    subprocess.run([FFMPEG, '-hide_banner', '-loglevel', 'error', '-y', *map(str, args)], check=True)

# Natural framing for each subject. The boxer is slightly left of centre.
for key, length, portrait, crop_x in [('street', 5, False, '(iw-ow)/2'), ('court', 9, True, '(iw-ow)/2'), ('night', 9, False, '(iw-ow)/2'), ('boxer', 9, False, '(iw-ow)*0.44')]:
    if len(sys.argv) > 1 and key not in sys.argv[1:]:
        continue
    start = 19 if key == 'boxer' else 0
    source = ROOT / f'tmp/media/{key}-source.mp4'
    scale = 'scale=720:-2' if portrait else 'scale=1280:-2'
    mobile = 'scale=540:-2' if portrait else f'crop=ih*9/16:ih:{crop_x}:0,scale=540:960'
    for suffix, vf in [('', scale), ('-mobile', mobile)]:
        run('-ss', start, '-i', source, '-t', length, '-an', '-vf', vf, '-r', '24', '-c:v', 'libx264', '-preset', 'slow', '-crf', '25', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUT / f'{key}{suffix}.mp4')
    for suffix, seconds in [('', 1), ('-detail', 2 if key == 'street' else 4), ('-last', 4 if key == 'street' else 7)]:
        run('-ss', start + seconds, '-i', source, '-frames:v', 1, '-vf', scale, '-c:v', 'libwebp', '-quality', '86', OUT / f'{key}{suffix}.webp')
    run('-ss', start + 1, '-i', source, '-frames:v', 1, '-vf', mobile, '-c:v', 'libwebp', '-quality', '84', OUT / f'{key}-mobile.webp')
    run('-ss', start + 1, '-i', source, '-frames:v', 1, '-vf', 'scale=1200:630:force_original_aspect_ratio=increase,crop=1200:630', '-q:v', '3', OUT / f'{key}-social.jpg')
    print(key, 'encoded', flush=True)
