"""Metal-only CGI loops from the finished Blender renders (assets/cgi-cases/render/<name>-final).

Usage: python scripts/encode-cgi-loops.py [name ...]

Each render is an 8 s orbit whose last frame repeats the first, so frames 1-191 loop without a jump.
- logo-metal(.mp4, -720.mp4): the 35MM mark in 4:5. It stood on the studio page, which is off the site; no page shows it now.
- logo-metal-menu(.mp4, -mobile.mp4): the same loop on a wide canvas with the mark in the right part, because the
  menu darkens the left of its pictures behind the destination names.
Every file is H.264 High level 4.0 at a constant 24 fps (tests/site-content.test.mjs checks this).
"""
from pathlib import Path
import subprocess
import sys

import imageio_ffmpeg

ROOT = Path(__file__).resolve().parents[1]
RENDER = ROOT / 'assets/cgi-cases/render'
OUT = ROOT / 'public/media/cgi-cases'
FF = imageio_ffmpeg.get_ffmpeg_exe()
FRAMES = 191


def encode(name, render, vf, crf=20):
    source = ['-framerate', '24', '-start_number', '1', '-i', str(RENDER / render / '%04d.png'), '-frames:v', str(FRAMES)]
    subprocess.run([FF, '-hide_banner', '-loglevel', 'error', '-y', *source, *(['-filter_complex', f'{vf},format=yuv420p'] if vf.startswith('[') else ['-vf', f'{vf},format=yuv420p']), '-an', '-r', '24',
                    '-c:v', 'libx264', '-preset', 'slow', '-crf', str(crf), '-profile:v', 'high', '-level:v', '4.0',
                    '-movflags', '+faststart', str(OUT / f'{name}.mp4')], check=True)
    subprocess.run([FF, '-hide_banner', '-loglevel', 'error', '-y', '-i', str(RENDER / render / '0001.png'), *(['-filter_complex', vf] if vf.startswith('[') else ['-vf', vf]),
                    '-c:v', 'libwebp', '-quality', '84', str(OUT / f'{name}.webp')], check=True)
    print(name, (OUT / f'{name}.mp4').stat().st_size // 1024, 'KB')


wanted = sys.argv[1:] or ['logo-metal', 'logo-metal-menu']
# The mark and its reflection sit between 23 % and 67 % of the 1350 px frame height.
BAND = 'crop=1080:600:0:307'
if 'logo-metal' in wanted:
    encode('logo-metal', 'logo-final', 'scale=1080:1350:flags=lanczos')
    encode('logo-metal-720', 'logo-final', 'scale=720:900:flags=lanczos')
# Wide: the band at full size, right-aligned on 4:1; phones: the band at 60 % on 2:1. Left of the band (and above and
# below on phones) the frame's own edge is stretched out, the dark wall and floor, so there is no visible seam.
EDGE = '[0:v]{band},split[b][e];[e]crop=2:ih:0:0,scale={w}:ih,setsar=1[l];[b]setsar=1[b1];[l][b1]hstack,setsar=1'
if 'logo-metal-menu' in wanted:
    encode('logo-metal-menu', 'logo-final', EDGE.format(band=BAND, w=1320))
    encode('logo-metal-menu-mobile', 'logo-final', EDGE.format(band=f'{BAND},scale=648:360:flags=lanczos', w=552) + ',split[m][f];[f]crop=iw:2:0:0,scale=iw:120,setsar=1[t];[m]split[m1][m2];[m2]crop=iw:2:0:ih-2,scale=iw:120,setsar=1[u];[t][m1][u]vstack=3,setsar=1')
