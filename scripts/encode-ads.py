"""Cut the owner's spec ads in 3D (Nocco, Libre, Onitsuka Tiger) and the vignette for Eksentrisk for the player, their own pages and the work page.

Usage: python scripts/encode-ads.py [id ...]     after assets/cgi-cases/package.py, which cuts their pictures; needs ffmpeg

Into public/media/films/, the same set as every other film has:
  <id>-full.mp4                 the whole ad with its sound, for the player: package.py's own cut, picture for picture (Libre and the
                                vignette are cut anew: Libre's picture goes black at the end while the sound rings out, which the loop
                                leaves out, and the vignette's loop begins in the middle of it)
  <id>.mp4 / <id>-mobile.mp4    the same without sound, smaller, as the preview
  <id>.webp / <id>-mobile.webp  posters, each the decoded frame 0 of its preview
  <id>-share.webp               1200 x 630 from the master, for the link preview (scripts/social-images.mjs)
Onitsuka Tiger is the owner's wide edit everywhere here, on phones too. The vignette was made without sound; the owner's sound for it is a file of its own,
laid from the first picture.
The sound is each edit's own, as long as the pictures, faded out over the last 0.4 s so it never stops with a click.
Recorded in public/media/films/provenance.json under "deliveries".
"""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path
import hashlib
import json
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
OUT, CUTS = ROOT / 'public/media/films', ROOT / 'public/media/cgi-cases'
DESK = Path.home() / 'OneDrive/Skrivebord'
LIBRE, TIGER = DESK / 'TRETTIFEM \u2014 YSL LIBRE SPEC AD', DESK / 'onitsuka tiger'
IDENT = DESK / 'EKSENTRISK Ident/renders/EKSENTRISK_ident_4K_preview.mp4'
RATE = 24000 / 1001
# id: package.py's cut, how many pictures it has, the file its sound comes from, the preview's two sizes, and the link preview's
# picture: (master, frame, crop in the master's own pixels).
ADS = {
    'nocco': ('nocco', 419, DESK / 'sippep\u00e5nocco2.mp4', ('720:1280', '432:768'), (DESK / 'sippep\u00e5nocco2.mp4', 300, '2160:1134:0:1150')),
    'libre': ('libre', 599, LIBRE / 'libre ig og tiktok3.mp4', ('720:1280', '432:768'), (LIBRE / 'libre ig og tiktok3.mp4', 242, '2160:1134:0:1250')),
    'onitsuka-tiger': ('shoe', 348, TIGER / '4K 3840x2160/wide version onisuka.mp4', ('1440:810', '720:406'), (TIGER / '4K 3840x2160/wide version onisuka.mp4', 212, '3840:2016:0:120')),
    'eksentrisk': ('eksentrisk', 408, DESK / 'EKSENTRISK Ident/eksentrisk intro.wav', ('1440:810', '720:406'), (IDENT, 166, '3840:2016:0:40')),
}
# Those whose whole film is not the loop: how many pictures it has, how many a second, its size and its quality.
WHOLE = {'libre': (677, RATE, '1080:1920', 21), 'eksentrisk': (408, 24, '1920:1080', 19)}
BT709 = ('-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart')


def run(*args):
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', *map(str, args)], check=True)


def record(path):
    return {'bytes': path.stat().st_size, 'sha256': hashlib.sha256(path.read_bytes()).hexdigest()}


def with_sound(film, pictures, sound, out, rate=RATE, video=('-c:v', 'copy')):
    length = pictures / rate
    run('-i', film, '-i', sound, '-map', '0:v:0', '-map', '1:a:0', *video, '-af', f'apad,atrim=0:{length:.4f},afade=t=out:st={length - .4:.4f}:d=0.4',
        '-c:a', 'aac', '-b:a', '192k', '-ac', 2, '-ar', 48000, '-movflags', '+faststart', out)


def encode(ad):
    cut, pictures, sound, sizes, (master, frame, crop) = ADS[ad]
    full = OUT / f'{ad}-full.mp4'
    if ad in WHOLE:
        whole, rate, size, quality = WHOLE[ad]
        with_sound(master, whole, sound, full, rate, ('-vf', f'scale={size}:flags=lanczos+accurate_rnd+full_chroma_int:in_color_matrix=bt709:out_color_matrix=bt709:out_range=tv,setsar=1,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709',
                                                    '-c:v', 'libx264', '-preset', 'slow', '-crf', quality, '-aq-mode', 3, '-profile:v', 'high', '-level:v', '4.0', '-g', 48, *BT709))
    else:
        with_sound(CUTS / f'{cut}.mp4', pictures, sound, full)
    files = [full]
    for suffix, size, crf in (('', sizes[0], 24), ('-mobile', sizes[1], 25)):
        loop, poster = OUT / f'{ad}{suffix}.mp4', OUT / f'{ad}{suffix}.webp'
        run('-i', CUTS / f'{cut}.mp4', '-an', '-vf', f'scale={size}:flags=lanczos,setsar=1', '-c:v', 'libx264', '-preset', 'slow', '-crf', crf, '-aq-mode', 3, '-profile:v', 'high',
            '-level:v', '4.0', *BT709, loop)
        run('-i', loop, '-frames:v', 1, '-c:v', 'libwebp', '-quality', 84, poster)
        files += [loop, poster]
    share = OUT / f'{ad}-share.webp'
    run('-ss', f'{(frame + .5) / (WHOLE[ad][1] if ad in WHOLE else RATE):.4f}', '-i', master, '-frames:v', 1, '-vf', f'crop={crop},scale=1200:630:flags=lanczos:in_color_matrix=bt709,setsar=1', '-c:v', 'libwebp', '-quality', 88, share)
    files.append(share)
    return ad, {'source_folder': 'User-provided; originals unchanged', 'script': 'scripts/encode-ads.py', 'source': {'pictures': master.name if ad in WHOLE else f'cgi-cases/{cut}.mp4', 'sound': sound.name},
                'preview': {'frames': [0, pictures]}, 'artifacts': {file.name: record(file) for file in files}}


with ThreadPoolExecutor(3) as pool:
    done = list(pool.map(encode, sys.argv[1:] or ADS))
path = OUT / 'provenance.json'
known = json.loads(path.read_text(encoding='utf-8'))
known['deliveries'].update(done)
known['updated_utc'] = datetime.now(timezone.utc).isoformat()
path.write_text(json.dumps(known, indent=2, ensure_ascii=False) + '\n', encoding='utf-8', newline='\n')
for ad, entry in done:
    print(ad, {name: f"{file['bytes'] // 1024} KB" for name, file in entry['artifacts'].items()})
