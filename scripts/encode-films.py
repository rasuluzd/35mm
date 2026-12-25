"""Encode supplied films for the archive and the JØNK wall (Downloads/nye videoer, November 2026).

Usage: python scripts/encode-films.py [source-directory] [id ...]

Per film, into public/media/films/:
  <id>.mp4 / <id>-mobile.mp4   silent preview loop (straight cut from the source, no retiming)
  <id>.webp / <id>-mobile.webp  posters, each the decoded frame 0 of its loop
  <id>-full.mp4                 the whole film with its own sound, for the player
LOOPS are extra passages for a film's own page: the loop and its posters only.
FULLS are films for the player alone, where the previews are cut from another version.
Previews cut here open and close on the second, not on a cut: run scripts/encode-clean-edges.py afterwards.
The JØNK card loop is a montage of one-second cuts from the wall's clips; it has no full film.
Every video is H.264 High level 4.0 at its source's constant frame rate, so iPhones decode it.
Source and output hashes are recorded in public/media/films/provenance.json under "deliveries".
"""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path
import hashlib
import json
import shutil
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/media/films'
FF = shutil.which('ffmpeg')
if not FF:
    import imageio_ffmpeg
    FF = imageio_ffmpeg.get_ffmpeg_exe()
SOURCE = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.home() / 'Downloads/nye videoer'
ONLY = set(sys.argv[2:])

# id: (source file, preview start, preview length, portrait, full-film end or None)
FILMS = {
    'fairlane': ('ford.mp4', 0.0, 10.0, False, None),
    # Replaced 25 November 2026 by PUMA.mp4 (loose in Downloads): a later cut with its sound; the old draft's track was silent.
    'pakken': ('PUMA.mp4', 44.0, 10.0, False, None),
    'savastan': ('savastan.mp4', 6.0, 10.0, False, None),
    'grasrota': ('intro test3.mp4', 39.0, 10.0, False, 89.0),  # the last 8 s are black
    'glans': ('lalux 1(2).mp4', 3.2, 10.0, False, None),
    'gatelys': ('cris.mov', 0.0, 8.5, False, None),
    'jonk-oskar-mathea': ('oscarxmathea3.0.mp4', 1.5, 5.0, True, None),
    'jonk-sheriff': ('sheriff1.0.mp4', 5.0, 6.0, True, None),
    'jonk-oskar': ('introduserer oskarburger2.mp4', 1.5, 6.0, True, None),
    'jonk-mathea': ('Junk style Mathea.mp4', 3.0, 6.0, True, None),
    'jonk-smakstest': ('Oskar W. tester burger m.Mathea B. Finale.mp4', 4.5, 5.0, True, None),
    'jonk-intervju': ('interview meme edition.mp4', 0.0, 5.0, True, None),
    'jonk-gulldressen': ('18 pluss.mp4', 4.0, 6.0, True, None),
    'jonk-brasil': ('brasil3.mp4', 0.0, 5.0, True, None),
    'jonk-mal': ('mål.mp4', 0.0, 6.0, True, None),
    'jonk-premien': ('fotball.mp4', 3.6, 7.0, True, None),
    'jonk-apent': ('bamm3.mp4', 5.0, 5.0, True, None),
    'jonk-grorud': ('grorud.mp4', 7.2, 6.0, True, None),
    'jonk-10kr': ('10kr.mp4', 8.4, 5.0, True, None),
    'jonk-bjorvika': ('BJØRVIKA.mp4', 16.5, 6.0, True, None),
    'jonk-wingman': ('wingman4.mp4', 1.3, 3.1, True, None),
    'jonk-appen': ('freeze 2.mp4', 4.0, 5.0, True, None),
    'jonk-kombo': ('pc (2).mp4', 0.0, 6.0, True, None),
    'jonk-milkshake': ('final shhaakkeeeeeeeeeeeeeeee.mp4', 4.8, 6.0, True, None),
    'jonk-chicken': ('finale chies.mp4', 2.9, 4.4, True, None),
    # Supplied loose in Downloads, 14 November 2026.
    'osaka': ('japan 2 (1).mp4', 11.6, 10.0, False, None),
    'utoya': ('utøya.mp4', 0.0, 10.0, False, None),
    'jonk-gunshot': ('1080_2.mp4', 6.6, 5.0, True, None),
    'jonk-kjokken': ('1080_1.mp4', 4.0, 6.0, True, None),
    'jonk-burgerbygg': ('1080_5.mp4', 2.9, 6.0, True, None),
    'jonk-brettet': ('1080_6.mp4', 0.7, 5.0, False, None),  # 4:3; the full film keeps it, the wall's phone loop is cropped
    # Supplied loose in Downloads, 25 November 2026 (run with ~/Downloads as the source).
    'flamme': ('espoil flamme.mp4', 0.0, 10.0, False, None),
    'lalux': ('uten ai.mp4', 13.64, 10.8, False, None),  # the grin, the portrait, the drawing, the ring; ends on a cut
    # Supplied loose in Downloads, 24 December 2026. The guest turns in the green light, then the counter seen past him; ends on a cut.
    'jonk-villain': ('DOOM-uten stemme.mp4', 8.42, 5.5, True, None),
    # Supplied 24 December 2026 (run with ~/OneDrive/Skrivebord/kaos as the source). The master ends on a shot with lettering; the
    # owner's film stops on the last frame before that cut, frame 506.
    'in-the-matrix': ('forenlivsstilfinale5.mp4', 14.1, 6.9, True, 21.14),
}
# A centred 9:16 crop before scaling, for a landscape source shown in a phone.
CROP = {'jonk-brettet': 'crop=ih*9/16:ih,'}
# The homepage hero: the supplied front-page reel, silent and whole. Wide screens get 1920x1080, phones a centred 9:16 crop.
HERO = ('frontpage syntax.mp4', 'showreel')
# Loops for a film's own page, with no full film: (source file, start, length). Each is a passage of the edit as it was cut.
# Pakken (/work/pakken), cut from the earlier draft in nye videoer: the chase from Bunnpris, then the box opening on the pair. Both start and end on the film's own cuts.
LOOPS = {
    'pakken-jakten': ('PUMA utkast 6.mp4', 29.15, 9.21),
    'pakken-paret': ('PUMA utkast 6.mp4', 54.17, 7.12),
}
# The player's own version of a film whose previews come from another: (source file, crop before scaling).
# Pauserommet (supplied 24 December 2026): the edit with its text. The previews play without sound and stay on the textless
# master, pauserommet-full.mp4, which the other scripts cut from. Same edit, frame for frame; only the baked black bars go.
FULLS = {'pauserommet-text': ('trailer.mp4', 'crop=3840:1620:0:270,')}
# The JØNK card: (source file, start), one second each, 9:16 at 25 fps.
MONTAGE = [('18 pluss.mp4', 6.0), ('Junk style Mathea.mp4', 7.6), ('final shhaakkeeeeeeeeeeeeeeee.mp4', 7.0), ('brasil3.mp4', 4.4),
           ('grorud.mp4', 7.4), ('BJØRVIKA.mp4', 19.0), ('finale chies.mp4', 3.5), ('oscarxmathea3.0.mp4', 10.0), ('mål.mp4', 0.5), ('wingman4.mp4', 1.6)]


def run(*args):
    subprocess.run([FF, '-hide_banner', '-loglevel', 'error', '-y', *map(str, args)], check=True)


def probe(path):
    text = subprocess.run([FF, '-hide_banner', '-i', str(path)], capture_output=True, text=True, encoding='utf-8', errors='replace').stderr
    video = next(line for line in text.splitlines() if 'Video:' in line)
    rate = video.split(' fps')[0].rsplit(', ', 1)[1]
    d = next(line for line in text.splitlines() if 'Duration:' in line).split('Duration:')[1].split(',')[0].strip().split(':')
    return {'fps': {'23.98': '24000/1001', '29.97': '30000/1001'}.get(rate, rate), 'audio': 'Audio:' in text,
            'duration': round(float(d[0]) * 3600 + float(d[1]) * 60 + float(d[2]), 2)}


def digest(path):
    with Path(path).open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def frame(scale):
    # Fit inside the box at the source's own aspect (no crop), even dimensions, square pixels.
    w, h = scale
    return f'scale={w}:{h}:force_original_aspect_ratio=decrease:flags=lanczos,scale=trunc(iw/2)*2:trunc(ih/2)*2,setsar=1'


# veryslow: 10-30 % smaller than slow at the same VMAF on these sources (20 s samples scored against a lossless master).
H264 = ['-c:v', 'libx264', '-preset', 'veryslow', '-profile:v', 'high', '-level:v', '4.0', '-pix_fmt', 'yuv420p', '-movflags', '+faststart']


def encode(film_id):
    file, start, length, portrait, end = FILMS.get(film_id) or (*LOOPS[film_id], False, None)
    src = SOURCE / file; info = probe(src); rate = ['-r', info['fps'], '-fps_mode', 'cfr']
    sizes = {'': (720, 1280) if portrait else (1440, 1080), '-mobile': (432, 768) if portrait else (720, 540)}
    for suffix, box in sizes.items():
        mp4 = OUT / f'{film_id}{suffix}.mp4'
        if film_id.startswith('jonk-') and not suffix:
            # The wall shows only the small loop; the large poster stays for the player and the share image.
            mp4.unlink(missing_ok=True)
            run('-ss', start, '-i', src, '-frames:v', 1, '-vf', frame(box), '-c:v', 'libwebp', '-quality', 84, OUT / f'{film_id}.webp')
            continue
        run('-ss', start, '-t', length, '-i', src, '-an', '-vf', CROP.get(film_id, '') + frame(box), *rate, *H264, '-crf', 25 if suffix else 24, mp4)
        run('-i', mp4, '-frames:v', 1, '-c:v', 'libwebp', '-quality', 84, OUT / f'{film_id}{suffix}.webp')
    names = [name for name in (f'{film_id}{s}.{e}' for s in sizes for e in ('mp4', 'webp')) if (OUT / name).exists()]
    record = {'source': {'file': file, 'sha256': digest(src), **info}, 'preview': {'start': start, 'length': length}, 'full_end': end}
    if film_id in LOOPS:
        return film_id, {**record, 'artifacts': {name: {'bytes': (OUT / name).stat().st_size, 'sha256': digest(OUT / name)} for name in names}}
    full = OUT / f'{film_id}-full.mp4'
    trim = ['-t', end] if end else []
    fade = ['-af', f'afade=t=out:st={end - 1:.2f}:d=1'] if end else []
    audio = [*fade, '-c:a', 'aac', '-b:a', '160k', '-ac', '2'] if info['audio'] else ['-an']
    # CRF 25 at veryslow scored within about 1 VMAF point of slow CRF 23 (95-98 against a lossless master), and above it on
    # half the samples, at 10-30 % less size. The cap is only a ceiling for level 4.0 decoders; the old tight cap cost quality.
    cap = ['-maxrate', '4M', '-bufsize', '8M'] if portrait else ['-maxrate', '8M', '-bufsize', '16M']
    run('-i', src, *trim, '-vf', frame((720, 1280) if portrait else (1920, 1080)), *rate, *H264, '-crf', 25, *cap, *audio, full)
    return film_id, {**record, 'artifacts': {name: {'bytes': (OUT / name).stat().st_size, 'sha256': digest(OUT / name)} for name in [*names, full.name]}}


def player(film_id):
    file, crop = FULLS[film_id]; src = SOURCE / file; info = probe(src); full = OUT / f'{film_id}-full.mp4'
    run('-i', src, '-vf', crop + frame((1920, 1080)), '-r', info['fps'], '-fps_mode', 'cfr', *H264, '-crf', 23, '-maxrate', '8M', '-bufsize', '16M', '-c:a', 'aac', '-b:a', '160k', '-ac', '2', full)
    return film_id, {'source': {'file': file, 'sha256': digest(src), **info}, 'artifacts': {full.name: {'bytes': full.stat().st_size, 'sha256': digest(full)}}}


def hero():
    file, name = HERO; src = SOURCE / file; info = probe(src)
    for suffix, vf in [('', frame((1920, 1080))), ('-mobile', 'crop=ih*9/16:ih,' + frame((720, 1280)))]:
        mp4 = OUT / f'{name}{suffix}.mp4'
        run('-i', src, '-an', '-vf', vf, '-r', info['fps'], '-fps_mode', 'cfr', *H264, '-crf', 24, '-maxrate', '8M', '-bufsize', '16M', mp4)
        run('-i', mp4, '-frames:v', 1, '-c:v', 'libwebp', '-quality', 84, OUT / f'{name}{suffix}.webp')
    names = [f'{name}{s}.{e}' for s in ('', '-mobile') for e in ('mp4', 'webp')]
    return name, {'source': {'file': file, 'sha256': digest(src), **info},
                  'artifacts': {n: {'bytes': (OUT / n).stat().st_size, 'sha256': digest(OUT / n)} for n in names}}


def montage():
    with tempfile.TemporaryDirectory() as tmp:
        parts = []
        for index, (file, start) in enumerate(MONTAGE):
            part = Path(tmp) / f'{index}.mp4'
            run('-ss', start, '-t', 1, '-i', SOURCE / file, '-an', '-vf', 'scale=720:1280:force_original_aspect_ratio=increase,crop=720:1280,setsar=1,fps=25',
                '-c:v', 'libx264', '-preset', 'slow', '-crf', 14, '-pix_fmt', 'yuv420p', part)
            parts.append(part)
        listing = Path(tmp) / 'list.txt'; listing.write_text(''.join(f"file '{p.as_posix()}'\n" for p in parts))
        for suffix, (w, h), crf in [('', (720, 1280), 24), ('-mobile', (432, 768), 25)]:
            mp4 = OUT / f'jonk{suffix}.mp4'
            run('-f', 'concat', '-safe', 0, '-i', listing, '-vf', f'scale={w}:{h}:flags=lanczos,setsar=1', '-r', 25, '-fps_mode', 'cfr', *H264, '-crf', crf, '-an', mp4)
            run('-i', mp4, '-frames:v', 1, '-c:v', 'libwebp', '-quality', 84, OUT / f'jonk{suffix}.webp')
    names = [f'jonk{s}.{e}' for s in ('', '-mobile') for e in ('mp4', 'webp')]
    return 'jonk', {'montage': [{'file': f, 'start': s, 'length': 1} for f, s in MONTAGE],
                    'artifacts': {n: {'bytes': (OUT / n).stat().st_size, 'sha256': digest(OUT / n)} for n in names}}


jobs = [film for film in [*FILMS, *LOOPS, *FULLS] if not ONLY or film in ONLY]
with ThreadPoolExecutor(3) as pool:
    futures = [pool.submit(player if film in FULLS else encode, film) for film in jobs]
    if not ONLY or 'jonk' in ONLY:
        futures.append(pool.submit(montage))
    if not ONLY or HERO[1] in ONLY:
        futures.append(pool.submit(hero))
    results = []
    for future in futures:
        results.append(future.result()); print(results[-1][0], 'encoded', flush=True)

record_path = OUT / 'provenance.json'
record = json.loads(record_path.read_text(encoding='utf-8'))
folder = 'User-provided; originals unchanged' if 'AppData' in SOURCE.parts else f'User-provided {SOURCE.relative_to(Path.home()).as_posix()}; originals unchanged'
for film_id, entry in results:
    record['deliveries'][film_id] = {'source_folder': folder, 'script': 'scripts/encode-films.py', **entry}
record['updated_utc'] = datetime.now(timezone.utc).isoformat()
record_path.write_text(json.dumps(record, indent=2, ensure_ascii=False) + '\n', encoding='utf-8', newline='\n')
