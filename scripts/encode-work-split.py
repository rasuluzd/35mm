"""Cut the four loops of the homepage's split screen (src/components/directors-cut/work-split.tsx).

Usage: python scripts/encode-work-split.py [name ...]     needs ffmpeg on the PATH, or imageio_ffmpeg

The passages were chosen by the owner from the finished films, so they are cut from public/media/films/<id>-full.mp4,
not from the masters. Straight cuts in real time. Every edge is a frame number, read frame by frame, so a loop never
opens or closes on a sliver of the neighbouring shot:

  Lalux              0:15-0:27  opens on the red-jacket portrait; the end of the purple room and its dissolve are left out.
                                So are the film's own shutter frames (half black, double exposed, black), which read as
                                faults in a small window, and the quick inserts after the engraved ring.
  Utoya              0:00-0:08  as in the film.
  Operation Deichman 0:00-0:08  as in the film.
  Pauserommet        0:30-0:42  opens once the jacket has cleared the lens; the end of the balaclava shot is left out.

Each loop has a phone cut: a 4:5 reframe of the same shots, framed shot by shot. Every poster is its loop's frame 0.
The records go into public/media/klippet/provenance.json, beside those of encode-klippet.py; the tests check them.
"""
from pathlib import Path
import hashlib
import json
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
FILMS = ROOT / 'public/media/films'
OUT = ROOT / 'public/media/klippet'
FF = shutil.which('ffmpeg')
if not FF:
    import imageio_ffmpeg
    FF = imageio_ffmpeg.get_ffmpeg_exe()

# Shots: (first frame, frame after the last, wide crop's top edge in px, phone crop's centre as a fraction of the width).
FILMS_CUT = {
    'lalux': dict(rate='24000/1001', source=(1440, 1080), wide=(1440, 810), size=(1280, 720), shots=[
        (373, 391, 0, .52), (391, 409, 0, .50), (415, 440, 0, .52), (440, 465, 60, .50),   # portraits, then the three together
        (467, 493, 30, .50), (493, 501, 0, .52), (504, 513, 0, .52), (515, 525, 0, .56),   # the drawn poster
        (553, 586, 90, .48), (586, 619, 135, .50), (619, 632, 135, .50)]),                 # the ring, its stones, the engraving
    'utoya': dict(rate='24000/1001', source=(1920, 1080), wide=(1920, 1080), size=(1280, 720), shots=[
        (0, 25, 0, .56), (25, 70, 0, .50), (70, 88, 0, .40), (88, 107, 0, .52), (107, 125, 0, .56), (125, 172, 0, .44), (172, 192, 0, .52)]),
    'hoang': dict(rate='25', source=(1564, 1080), wide=(1564, 880), size=(1280, 720), shots=[
        (0, 54, 110, .46), (54, 98, 150, .62), (98, 150, 60, .50), (150, 200, 90, .74)]),
    'pauserommet': dict(rate='24', source=(1920, 810), wide=(1920, 810), size=(1280, 540), shots=[
        (738, 761, 0, .42), (761, 842, 0, .46), (842, 966, 0, .56), (966, 1008, 0, .58)]),
}
PHONE = (480, 600)


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def run(*arguments):
    return subprocess.run([FF, '-hide_banner', '-loglevel', 'error', '-y', *map(str, arguments)], check=True, capture_output=True).stdout


def chain(film, shot, phone):
    width, height = film['source']
    if phone:
        w, h = round(height * PHONE[0] / PHONE[1] / 2) * 2, height
        x, y = max(0, min(width - w, round(shot[3] * width - w / 2))), 0
    else:
        (w, h), x, y = film['wide'], 0, shot[2]
    out_w, out_h = PHONE if phone else film['size']
    return f'crop={w}:{h}:{x}:{y},scale={out_w}:{out_h}:flags=lanczos,setsar=1,format=yuv420p'


def encode(film_id, phone):
    film = FILMS_CUT[film_id]
    source = FILMS / f'{film_id}-full.mp4'
    name = f"split-{film_id}{'-mobile' if phone else ''}"
    size = PHONE if phone else film['size']
    shots = film['shots']
    graph = f"[0:v]split={len(shots)}" + ''.join(f'[s{i}]' for i in range(len(shots))) + ';'
    graph += ';'.join(f'[s{i}]trim=start_frame={shot[0]}:end_frame={shot[1]},setpts=PTS-STARTPTS,{chain(film, shot, phone)}[v{i}]' for i, shot in enumerate(shots))
    graph += ';' + ''.join(f'[v{i}]' for i in range(len(shots))) + f'concat=n={len(shots)}:v=1:a=0,setpts=N/({film["rate"]})/TB[out]'
    mp4, webp = OUT / f'{name}.mp4', OUT / f'{name}.webp'
    run('-i', source, '-filter_complex', graph, '-map', '[out]', '-an', '-r', film['rate'], '-fps_mode', 'cfr',
        '-c:v', 'libx264', '-preset', 'slow', '-crf', 25, '-maxrate', '1M' if phone else '2.2M', '-bufsize', '2M' if phone else '4.4M',
        '-profile:v', 'high', '-level:v', '4.0', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4)
    first = shots[0]
    run('-i', source, '-vf', f'trim=start_frame={first[0]}:end_frame={first[0] + 1},{chain(film, first, phone)}', '-frames:v', 1,
        '-c:v', 'libwebp', '-quality', 82, webp)
    # The loop must hold exactly the frames chosen, and its poster must be its frame 0, or the picture jumps when it starts.
    frames = sum(shot[1] - shot[0] for shot in shots)
    decoded = run('-i', mp4, '-vf', 'scale=16:16', '-fps_mode', 'passthrough', '-f', 'rawvideo', '-pix_fmt', 'gray', '-')
    if len(decoded) != frames * 256:
        raise SystemExit(f'{name}: {len(decoded) // 256} frames, expected {frames}')
    a, b = (run('-i', path, '-frames:v', 1, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-') for path in (mp4, webp))
    if len(a) != len(b) or len(a) != size[0] * size[1] * 3:
        raise SystemExit(f'{name}: the poster and frame 0 differ in size')
    difference = sum(abs(x - y) for x, y in zip(a, b)) / len(a)
    if difference > 6:
        raise SystemExit(f'{name}: poster differs from frame 0 by {difference:.1f}')
    top, _, bottom = film['rate'].partition('/')
    seconds = frames * int(bottom or 1) / int(top)
    return {'source': f'/media/films/{source.name}', 'frames': [list(shot[:2]) for shot in shots], 'duration': f'00:00:{seconds:05.2f}',
            'width': size[0], 'height': size[1], 'frame0_difference': round(difference, 2),
            'video': {'path': f'/media/klippet/{mp4.name}', 'bytes': mp4.stat().st_size, 'sha256': digest(mp4)},
            'poster': {'path': f'/media/klippet/{webp.name}', 'bytes': webp.stat().st_size, 'sha256': digest(webp)}}


record_path = OUT / 'provenance.json'
records = json.loads(record_path.read_text(encoding='utf-8'))
for film_id in sys.argv[1:] or FILMS_CUT:
    for phone in (False, True):
        name = f"split-{film_id}{'-mobile' if phone else ''}"
        item = records[name] = encode(film_id, phone)
        print(f"{name}: {item['duration']}, {item['video']['bytes'] // 1024} KB, poster {item['poster']['bytes'] // 1024} KB, "
              f"frame 0 difference {item['frame0_difference']}", flush=True)
with record_path.open('w', encoding='utf-8', newline='\n') as stream:
    stream.write(json.dumps(dict(sorted(records.items())), indent=1) + '\n')
