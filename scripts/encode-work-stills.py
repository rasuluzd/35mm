"""Cut the stills of the work page (/work, src/components/directors-cut/work-wall.tsx).

Usage: python scripts/encode-work-stills.py [id ...]     needs ffmpeg on the PATH, or imageio_ffmpeg

Every film and reel on the page stands on one chosen frame and plays only under the pointer (on a phone: when it is nearest the
middle of the screen). A loop's own first frame is made to start a loop, not to stand for a film, so these are picked by
eye, frame by frame, from the finished films in public/media/films/<id>-full.mp4:

  one clear subject that still reads at 160 px, a face or the product before a wide shot, nothing mid-dissolve or in
  motion blur, no subtitle over a film, and no two neighbours on the page showing the same thing. (Lettering set in a reel
  is part of its look.)

Pauserommet and Utoya use the frames the owner chose for the homepage's split screen. Savastan, in the large place, plays the
barber, the film's first scene (the owner's choice), and nothing from the street after it: a loop of its own, <id>.mp4, whole
shots in turn. It opens on its still, so the picture simply starts to move.
Each still is written twice: <id>.webp for wide screens, <id>-mobile.webp for phones. The records go into
public/media/work/provenance.json; the tests check them against src/lib/work-groups.ts.

The 3D studies stand as pairs, two 4:5 halves in one 8:5 picture, cut from the 3D page's films in public/media/cgi-cases:
the finished picture on the left and, on the right, the same thing close up. Each pair is also a loop, <id>.mp4, that goes round
without a jump or on a straight cut, and it stands on its own first frame. The forest is one film
and stands whole, in its own scope.
"""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import hashlib
import json
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
MEDIA = ROOT / 'public/media'
OUT = MEDIA / 'work'
FF = shutil.which('ffmpeg')
if not FF:
    import imageio_ffmpeg
    FF = imageio_ffmpeg.get_ffmpeg_exe()

# id: frame, or a dict with `crop` (w:h:x:y in the film's own pixels), `wide` (width of the large still), `phone` (the phone's), `source`, or `loop`
# (the passages of its own loop, each: first frame, frame after the last; the first one begins on `frame`).
FILMS = {
    # Commercials
    'pakken': dict(frame=1178, wide=1440),     # the varsity jacket, pointing
    'the-team': 513,                           # the two in the cut-out yellow
    'megamo': 95,                              # a straight left in the ring
    'lalux': 346,                              # the grin against the purple wall
    'savastan': dict(frame=17, wide=1440, loop=[(17, 143), (0, 17)]),   # the barber, the jacket's script legible; the street begins at 143
    'flamme': 45,                              # the newspaper on fire
    'glans': 337,                              # the ring
    # Short films
    'ilden': dict(frame=322, wide=1440),       # the gate and the fire
    'pauserommet': 793,                        # the red-lit face from below (the owner's choice)
    'grasrota': 1250,                          # the changing room, hands up
    'brodre': 337,                             # three abreast, running
    'darlig-taper': 676,                       # the open mouth
    'lokern': 269,                             # the knock on the blue door
    'utoya': 185,                              # the white cap among the trees (the owner's choice)
    # Music and portraits
    'spillervinne': 40,
    'hoang': 368,
    'fairlane': 130,
    'gatelys': dict(frame=195, crop='1788:1006:66:37'),   # the film carries thin black bars; the still leaves them out
    # The spec ads in 3D
    'nocco': dict(frame=300, wide=640, phone=360),    # the can on its ice
    'libre': dict(frame=292, wide=640, phone=360),    # the bottle on wet stone, blossoms falling
    'onitsuka-tiger': dict(frame=212, wide=1440),     # the shoe in the air, its stripes and its sole
    'eksentrisk': dict(frame=166, wide=1440),         # the golden strip, two of its pictures whole
    # Travel
    'tokyo': 354,
    'osaka': 280,
    'passages': 225,
    'guangzhou': dict(frame=0, source='guangzhou/09.mp4'),   # the motorcycle: a page of shots has no film of its own
}
REELS = {
    'texyy': 211, 'jonk-oskar-mathea': 24, 'jonk-sheriff': 206, 'jonk-oskar': 91, 'jonk-mathea': 102, 'jonk-smakstest': 78,
    'jonk-brasil': 267, 'jonk-mal': 222, 'jonk-premien': 46, 'jonk-apent': 93, 'jonk-grorud': 321, 'jonk-10kr': 228,
    'jonk-gulldressen': 843, 'jonk-intervju': 12, 'jonk-bjorvika': 175, 'jonk-wingman': 47, 'jonk-villain': 223,
    'jonk-appen': 182, 'jonk-kombo': 202, 'jonk-milkshake': 132, 'jonk-chicken': 120, 'jonk-gunshot': 313,
    'jonk-kjokken': 415, 'jonk-burgerbygg': 110,
}
# The two halves of a pair, each with its passages in turn: (first frame, frame after the last), then True where it runs backwards,
# and last, from an upright film, where its 4:5 part begins, in px from the top.
STUDIES = {
    'forest': [('forest-wide', [(204, 336), (0, 204)])],                                           # the whole film, from the eye on the largest set
    'grillz': [('grillz', [(48, 192), (0, 48)]), ('grillz', [(192, 288), (192, 288, True)])],      # the set, and the stones
}
WIDE, PHONE = 960, 640            # films, in px across
REEL_WIDE, REEL_PHONE = 480, 288
PAIR_WIDE, PAIR_LOOP = 1440, 1152
SCOPE_WIDE, SCOPE_LOOP, SCOPE_PHONE = 1600, 1280, 960
LOOP, LOOP_RATE = 960, '24000/1001'


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def small(path):
    return subprocess.run([FF, '-hide_banner', '-loglevel', 'error', '-i', str(path), '-frames:v', '1', '-vf', 'scale=64:40:flags=area', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], check=True, capture_output=True).stdout


def opens_on(loop, path):
    """The loop opens on its still, or the picture jumps when playback starts."""
    a, b = small(loop), small(path)
    difference = sum(abs(x - y) for x, y in zip(a, b)) / len(a)
    if difference > 6:
        raise SystemExit(f'{path.name} differs from the loop\'s first frame by {difference:.1f}')


def still(job):
    work, spec, reel = job
    spec = spec if isinstance(spec, dict) else dict(frame=spec)
    source = MEDIA / spec.get('source', f'films/{work}-full.mp4')
    crop = f"crop={spec['crop']}," if 'crop' in spec else ''
    widths = (REEL_WIDE, REEL_PHONE) if reel else (spec.get('wide', WIDE), spec.get('phone', PHONE))
    record = dict(source=source.relative_to(MEDIA).as_posix(), frame=spec['frame'], **({'crop': spec['crop']} if 'crop' in spec else {}))
    for name, width in zip((work, f'{work}-mobile'), widths):
        path = OUT / f'{name}.webp'
        subprocess.run([FF, '-hide_banner', '-loglevel', 'error', '-y', '-i', str(source), '-an',
                        '-vf', f"select='eq(n,{spec['frame']})',{crop}scale={width}:-2:flags=lanczos,setsar=1", '-frames:v', '1',
                        '-c:v', 'libwebp', '-quality', '82', '-compression_level', '6', str(path)], check=True)
        record['mobile' if name.endswith('-mobile') else 'wide'] = dict(file=path.name, sha256=digest(path), bytes=path.stat().st_size)
    if 'loop' in spec:
        path, parts = OUT / f'{work}.mp4', spec['loop']
        graph = ';'.join([*(f'[{n}:v]trim=start_frame={first}:end_frame={end},scale={LOOP}:-2:flags=lanczos,setsar=1,format=yuv420p,setpts=N/({LOOP_RATE})/TB[part{n}]' for n, (first, end) in enumerate(parts)),
                          ''.join(f'[part{n}]' for n in range(len(parts))) + f'concat=n={len(parts)}:v=1:a=0,setpts=N/({LOOP_RATE})/TB[out]'])
        subprocess.run([FF, '-hide_banner', '-loglevel', 'error', '-y', *(item for _ in parts for item in ('-i', str(source))), '-filter_complex', graph, '-map', '[out]', '-an',
                        '-r', LOOP_RATE, '-fps_mode', 'cfr', '-c:v', 'libx264', '-preset', 'veryslow', '-crf', '22', '-maxrate', '2.4M', '-bufsize', '4.8M', '-profile:v', 'high', '-level:v', '4.0',
                        '-movflags', '+faststart', str(path)], check=True)
        opens_on(path, OUT / f'{work}.webp')
        record['loop'] = dict(file=path.name, passages=parts, frames=sum(end - first for first, end in parts), sha256=digest(path), bytes=path.stat().st_size)
    return work, record


def pair(job):
    work, halves = job
    inputs = [item for film, _ in halves for item in ('-i', str(MEDIA / f'cgi-cases/{film}.mp4'))]
    frames = sum(end - first for first, end, *_ in halves[0][1])
    if any(sum(end - first for first, end, *_ in passages) != frames for _, passages in halves):
        raise SystemExit(f'{work}: the halves are not equally long')
    whole = len(halves) == 1
    rate = LOOP_RATE if whole else '24'
    large, moving, phone = (SCOPE_WIDE, SCOPE_LOOP, SCOPE_PHONE) if whole else (PAIR_WIDE, PAIR_LOOP, PHONE)

    def graph(width):
        chains = []
        for side, (_, passages) in enumerate(halves):
            chains.append(f'[{side}:v]split={len(passages)}' + ''.join(f'[{side}in{n}]' for n in range(len(passages))))
            for n, (first, end, *more) in enumerate(passages):
                back, top = (*more, False, None)[:2]
                chains.append(f"[{side}in{n}]trim=start_frame={first}:end_frame={end}{',reverse' if back else ''}{'' if top is None else f',crop=iw:iw*5/4:0:{top}'},setpts=N/({rate})/TB[{side}part{n}]")
            size = f'{width}:{width * 27 // 64}' if whole else f'{width // 2}:{width * 5 // 8}'
            chains.append(''.join(f'[{side}part{n}]' for n in range(len(passages))) + f'concat=n={len(passages)}:v=1:a=0,scale={size}:flags=lanczos,setsar=1,setpts=N/({rate})/TB[half{side}]')
        return ';'.join([*chains, '[half0]format=yuv420p[out]' if whole else '[half0][half1]hstack=inputs=2,format=yuv420p[out]'])

    def run(width, *output):
        subprocess.run([FF, '-hide_banner', '-loglevel', 'error', '-y', *inputs, '-filter_complex', graph(width), '-map', '[out]', '-an', *output], check=True)

    loop = OUT / f'{work}.mp4'
    run(moving, '-r', rate, '-fps_mode', 'cfr', '-frames:v', str(frames), '-c:v', 'libx264', '-preset', 'veryslow', '-crf', '23', '-maxrate', '2.4M', '-bufsize', '4.8M',
        '-profile:v', 'high', '-level:v', '4.0', '-movflags', '+faststart', str(loop))
    record = dict(halves=[dict(source=f'cgi-cases/{film}.mp4', frames=[[end, first] if more[:1] == [True] else [first, end] for first, end, *more in passages], **({'tops': [top for *_, top in passages]} if len(passages[0]) == 4 else {})) for film, passages in halves],
                  loop=dict(file=loop.name, frames=frames, sha256=digest(loop), bytes=loop.stat().st_size))
    for key, name, width in (('wide', work, large), ('mobile', f'{work}-mobile', phone)):
        path = OUT / f'{name}.webp'
        run(width, '-frames:v', '1', '-c:v', 'libwebp', '-quality', '82', '-compression_level', '6', str(path))
        record[key] = dict(file=path.name, sha256=digest(path), bytes=path.stat().st_size)
        opens_on(loop, path)
    return work, record


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    jobs = [(work, spec, False) for work, spec in FILMS.items()] + [(work, spec, True) for work, spec in REELS.items()]
    wanted = sys.argv[1:]
    if unknown := set(wanted) - {job[0] for job in jobs} - set(STUDIES):
        raise SystemExit(f'Unknown work: {", ".join(sorted(unknown))}')
    jobs = [job for job in jobs if not wanted or job[0] in wanted]
    pairs = [job for job in STUDIES.items() if not wanted or job[0] in wanted]
    records = OUT / 'provenance.json'
    known = json.loads(records.read_text(encoding='utf-8')) if records.exists() else {}
    with ThreadPoolExecutor(6) as pool:
        known.update(pool.map(still, jobs))
        known.update(pool.map(pair, pairs))
    order = [*FILMS, *REELS, *STUDIES]
    records.write_text(json.dumps({work: known[work] for work in order if work in known}, indent=2) + '\n', encoding='utf-8', newline='\n')
    total = sum(entry[key]['bytes'] for entry in known.values() for key in ('wide', 'mobile'))
    print(f'{len(jobs) + len(pairs)} stills written, {len(known)} on record, {total // 1024} KB in all')
