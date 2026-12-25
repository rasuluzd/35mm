"""Re-cut the preview loops whose first or last frames belonged to a neighbouring shot.

Usage: python scripts/encode-clean-edges.py [name ...]     needs ffmpeg on the PATH, or imageio_ffmpeg

The previews were first cut by the second (encode-films.py, encode-monolith.py), so many opened or
closed on one to nine frames of another shot: a flicker each time the loop came round. Here every edge is a frame number of
the finished film, public/media/films/<id>-full.mp4, read frame by frame: a loop opens on a shot with time to be seen and
stops on a shot's last frame. Some passages are turned, so they begin on the picture that has been the film's face in the
archive; the shots keep their order round the loop. The JØNK card and the menu's two reels are put together from whole shots.

Run this after any of the scripts above: it writes over their loops and posters and updates the records in
public/media/films/provenance.json. Sizes are kept; the frame rate is the film's own.
"""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import hashlib
import json
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
FILMS = ROOT / 'public/media/films'
MENU = ROOT / 'public/media/menu'
FF = shutil.which('ffmpeg')
if not FF:
    import imageio_ffmpeg
    FF = imageio_ffmpeg.get_ffmpeg_exe()

NTSC = '24000/1001'
WIDE, SCOPE, ACADEMY = ((1440, 810), (720, 404)), ((1440, 994), (720, 498)), ((1440, 1080), (720, 540))
FIVE_FOUR = ((1350, 1080), (720, 576))
PHONE = ((720, 1280), (432, 768))  # a wall clip has only the small loop; its large size is the poster in the player
CARD = ((720, 1280), (540, 960))   # a reel that also fills a card on the homepage
# id: (rate, sizes, passages), each passage (first frame, frame after the last)
PREVIEWS = {
    'darlig-taper': (NTSC, FIVE_FOUR, [(681, 950), (657, 681)]),  # the play, the ball through the net, the boy's reaction
    'glans': (NTSC, WIDE, [(72, 313)]),
    'grasrota': (NTSC, WIDE, [(935, 1171)]),
    'ilden': (NTSC, WIDE, [(304, 417), (252, 277)]),              # without the blood inserts, two to four frames each
    'lalux': (NTSC, ACADEMY, [(327, 586)]),
    'lokern': (NTSC, WIDE, [(275, 337), (184, 275)]),
    'megamo': (NTSC, SCOPE, [(44, 285)]),                         # the shot opens out of focus; 44 is its first sharp frame
    'osaka': ('25', WIDE, [(296, 536)]),
    'pakken': (NTSC, WIDE, [(1055, 1284)]),                       # from 1284 the next shot is blended in
    'savastan': (NTSC, ACADEMY, [(144, 379)]),
    'spillervinne': (NTSC, WIDE, [(805, 1108)]),
    'the-team': (NTSC, FIVE_FOUR, [(576, 597), (402, 576)]),      # the film's own whip pan runs from the last frame into the first
    'tokyo': ('25', SCOPE, [(346, 404), (198, 346)]),             # from the frame where the street comes into focus
    'utoya': (NTSC, WIDE, [(0, 233)]),
    'in-the-matrix': (NTSC, CARD, [(342, 504)]),                   # 0:14 to 0:20, the owner's choice, from the first sharp frame after the cut's blur
    'jonk-brasil': ('25', PHONE, [(0, 118)]),
    'jonk-burgerbygg': ('25', PHONE, [(77, 223)]),
    'jonk-chicken': ('24', ((674, 1280), (404, 768)), [(72, 176)]),
    'jonk-gulldressen': ('25', PHONE, [(104, 250)]),
    'jonk-kjokken': ('25', PHONE, [(106, 242)]),
    'jonk-kombo': ('30', PHONE, [(2, 180)]),
    'jonk-oskar': ('25', PHONE, [(41, 188)]),
    'jonk-wingman': ('30', PHONE, [(39, 129)]),
}
# One second from each of ten clips, one shot each, played at 25 frames a second (a 24 or 30 fps clip keeps every frame).
MONTAGE = [('jonk-gulldressen', 160), ('jonk-mathea', 190), ('jonk-milkshake', 168), ('jonk-brasil', 118), ('jonk-grorud', 232),
           ('jonk-bjorvika', 501), ('jonk-chicken', 84), ('jonk-oskar-mathea', 250), ('jonk-mal', 12), ('jonk-wingman', 48)]
# The menu's silent reels: one shot from each of eight films behind Work; a moment of film, sport, social and product behind Services.
REELS = {
    'work': [('ilden', 304, 326), ('the-team', 572, 597), ('megamo', 458, 486), ('pauserommet', 1097, 1126),
             ('fairlane', 733, 763), ('hoang', 98, 128), ('darlig-taper', 877, 900), ('tokyo', 322, 342)],
    'services': [('pauserommet', 1397, 1447), ('megamo', 309, 359), ('texyy', 187, 237), ('glans', 53, 101)],
}


def digest(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def run(*parts):
    return subprocess.run([FF, '-hide_banner', '-loglevel', 'error', '-y', *map(str, parts)], check=True, capture_output=True).stdout


def cut(parts, rate, size, crf, cap, mp4, webp, quality=84, still=0):
    """Join the parts, each (film, first frame, frame after the last), into one silent loop, with frame `still` as its poster."""
    width, height = size
    # A part of another shape is cropped to the frame, never stretched.
    picture = f'scale={width}:{height}:force_original_aspect_ratio=increase:flags=lanczos,crop={width}:{height},setsar=1,format=yuv420p'
    inputs = [item for film, _, _ in parts for item in ('-i', FILMS / f'{film}-full.mp4')]
    graph = ';'.join(f'[{i}:v]trim=start_frame={first}:end_frame={end},{picture},setpts=N/({rate})/TB[v{i}]' for i, (_, first, end) in enumerate(parts))
    graph += ';' + ''.join(f'[v{i}]' for i in range(len(parts))) + f'concat=n={len(parts)}:v=1:a=0,setpts=N/({rate})/TB[out]'
    if mp4:
        run(*inputs, '-filter_complex', graph, '-map', '[out]', '-an', '-r', rate, '-fps_mode', 'cfr', '-c:v', 'libx264', '-preset', 'veryslow', '-crf', crf,
            '-maxrate', f'{cap}M', '-bufsize', f'{2 * cap}M', '-profile:v', 'high', '-level:v', '4.0', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4)
    film, first, _ = parts[0]
    run('-i', FILMS / f'{film}-full.mp4', '-vf', f'trim=start_frame={first + still}:end_frame={first + still + 1},{picture}', '-frames:v', 1, '-c:v', 'libwebp', '-quality', quality, webp)
    if not mp4:
        return [webp]
    # The loop holds exactly the frames chosen and opens on its poster, or the picture jumps when it starts.
    frames, decoded = sum(end - first for _, first, end in parts), len(run('-i', mp4, '-vf', 'scale=16:16', '-fps_mode', 'passthrough', '-f', 'rawvideo', '-pix_fmt', 'gray', '-')) // 256
    if decoded != frames:
        raise SystemExit(f'{mp4.name}: {decoded} frames, expected {frames}')
    a, b = (run('-i', path, '-vf', f'trim=start_frame={at},scale=64:64:flags=area', '-frames:v', 1, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-') for path, at in ((mp4, still), (webp, 0)))
    if sum(abs(x - y) for x, y in zip(a, b)) / len(a) > 6:
        raise SystemExit(f'{mp4.name}: the poster is not its frame {still}')
    return [mp4, webp]


def preview(film_id):
    rate, sizes, passages = PREVIEWS[film_id]
    parts, written = [(film_id, first, end) for first, end in passages], []
    for size, suffix, crf, cap in zip(sizes, ('', '-mobile'), (23, 24), (5, 2)):
        mp4 = None if film_id.startswith('jonk-') and not suffix else FILMS / f'{film_id}{suffix}.mp4'
        written += cut(parts, rate, size, crf, cap, mp4, FILMS / f'{film_id}{suffix}.webp')
    return film_id, {'preview': {'from': f'{film_id}-full.mp4', 'frames': passages, 'script': 'scripts/encode-clean-edges.py'}}, written


def montage():
    parts, written = [(film, first, first + 25) for film, first in MONTAGE], []
    for size, suffix, crf, cap in zip(PHONE, ('', '-mobile'), (23, 24), (4, 2)):
        written += cut(parts, '25', size, crf, cap, FILMS / f'jonk{suffix}.mp4', FILMS / f'jonk{suffix}.webp')
    return 'jonk', {'montage': [{'from': f'{film}-full.mp4', 'frames': [first, end]} for film, first, end in parts], 'script': 'scripts/encode-clean-edges.py'}, written


def reel(name):
    records = {}
    for size, suffix, crf in (((1280, 720), '', 25), ((854, 480), '-mobile', 26)):
        mp4 = MENU / f'{name}{suffix}.mp4'
        cut(REELS[name], '24', size, crf, 4, mp4, MENU / f'{name}{suffix}.webp', quality=78, still=7)
        records[f'{name}{suffix}'] = {'bytes': mp4.stat().st_size, 'frames': REELS[name]}
    return f'menu/{name}', records, []


names = sys.argv[1:] or [*PREVIEWS, 'jonk', *(f'menu/{name}' for name in REELS)]
record_path = FILMS / 'provenance.json'
with ThreadPoolExecutor(4) as pool:
    jobs = [pool.submit(*([montage] if name == 'jonk' else [reel, name[5:]] if name.startswith('menu/') else [preview, name])) for name in names]
    results = []
    for job in jobs:
        results.append(job.result()); print(results[-1][0], 'cut', flush=True)
record = json.loads(record_path.read_text(encoding='utf-8'))
manifest_path = MENU / 'manifest.json'
manifest = json.loads(manifest_path.read_text(encoding='utf-8'))
for film_id, entry, written in results:
    if film_id.startswith('menu/'):
        manifest.update(entry)
        continue
    delivery = record['deliveries'][film_id]
    delivery.update(entry)
    for path in written:
        # Older records also carry sizes and lengths; keep only what still holds.
        delivery['artifacts'][path.name] = {'bytes': path.stat().st_size, 'sha256': digest(path)}
record_path.write_text(json.dumps(record, indent=2, ensure_ascii=False) + '\n', encoding='utf-8', newline='\n')
manifest_path.write_text(json.dumps(manifest, indent=2) + '\n', encoding='utf-8', newline='\n')
