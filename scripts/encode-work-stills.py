"""Cut the stills of the work page (/work, src/components/directors-cut/work-wall.tsx).

Usage: python scripts/encode-work-stills.py [id ...]     needs ffmpeg on the PATH, or imageio_ffmpeg

Every film and reel stands on one chosen frame and plays only under the pointer (on a phone: when it is nearest the
middle of the screen). A loop's own first frame is made to start a loop, not to stand for a film, so these are picked by
eye, frame by frame, from the finished films in public/media/films/<id>-full.mp4:

  one clear subject that still reads at 160 px, a face or the product before a wide shot, nothing mid-dissolve or in
  motion blur, no subtitle over a film, and no two neighbours on the page showing the same thing. (Lettering set in a reel
  is part of its look.)

Pauserommet and Utoya use the frames the owner chose for the homepage's split screen.
Each still is written twice: <id>.webp for wide screens, <id>-mobile.webp for phones. The records go into
public/media/work/provenance.json; the tests check them against src/lib/work-groups.ts.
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

# id: frame, or a dict with `crop` (w:h:x:y in the film's own pixels), `wide` (width of the large still) or `source`.
FILMS = {
    # Commercials
    'pakken': dict(frame=1178, wide=1440),     # the varsity jacket, pointing
    'the-team': 513,                           # the two in the cut-out yellow
    'megamo': 95,                              # a straight left in the ring
    'lalux': 346,                              # the grin against the purple wall
    'savastan': 35,                            # the jacket's script, legible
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
    # Travel
    'tokyo': 354,
    'osaka': 280,
    'passages': 225,
    'guangzhou': dict(frame=0, source='guangzhou/09.mp4'),   # the motorcycle: a page of shots has no film of its own
}
REELS = {
    'in-the-matrix': 372,                       # the face under the lights, the sound waves around it
    'texyy': 211, 'jonk-oskar-mathea': 24, 'jonk-sheriff': 206, 'jonk-oskar': 91, 'jonk-mathea': 102, 'jonk-smakstest': 78,
    'jonk-brasil': 267, 'jonk-mal': 222, 'jonk-premien': 46, 'jonk-apent': 93, 'jonk-grorud': 321, 'jonk-10kr': 228,
    'jonk-gulldressen': 843, 'jonk-intervju': 12, 'jonk-bjorvika': 175, 'jonk-wingman': 47, 'jonk-villain': 223,
    'jonk-appen': 182, 'jonk-kombo': 202, 'jonk-milkshake': 132, 'jonk-chicken': 120, 'jonk-gunshot': 313,
    'jonk-kjokken': 415, 'jonk-burgerbygg': 110,
    'jonk-brettet': dict(frame=45, crop='608:1080:190:0'),   # a 4:3 film: the burger's end of the tray, upright like the rest
}
WIDE, PHONE = 960, 640            # films, in px across
REEL_WIDE, REEL_PHONE = 480, 288


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def still(job):
    work, spec, reel = job
    spec = spec if isinstance(spec, dict) else dict(frame=spec)
    source = MEDIA / spec.get('source', f'films/{work}-full.mp4')
    crop = f"crop={spec['crop']}," if 'crop' in spec else ''
    widths = (REEL_WIDE, REEL_PHONE) if reel else (spec.get('wide', WIDE), PHONE)
    record = dict(source=source.relative_to(MEDIA).as_posix(), frame=spec['frame'], **({'crop': spec['crop']} if 'crop' in spec else {}))
    for name, width in zip((work, f'{work}-mobile'), widths):
        path = OUT / f'{name}.webp'
        subprocess.run([FF, '-hide_banner', '-loglevel', 'error', '-y', '-i', str(source), '-an',
                        '-vf', f"select='eq(n,{spec['frame']})',{crop}scale={width}:-2:flags=lanczos,setsar=1", '-frames:v', '1',
                        '-c:v', 'libwebp', '-quality', '82', '-compression_level', '6', str(path)], check=True)
        record['mobile' if name.endswith('-mobile') else 'wide'] = dict(file=path.name, sha256=digest(path), bytes=path.stat().st_size)
    return work, record


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    jobs = [(work, spec, False) for work, spec in FILMS.items()] + [(work, spec, True) for work, spec in REELS.items()]
    wanted = sys.argv[1:]
    if unknown := set(wanted) - {job[0] for job in jobs}:
        raise SystemExit(f'Unknown work: {", ".join(sorted(unknown))}')
    jobs = [job for job in jobs if not wanted or job[0] in wanted]
    records = OUT / 'provenance.json'
    known = json.loads(records.read_text(encoding='utf-8')) if records.exists() else {}
    with ThreadPoolExecutor(6) as pool:
        known.update(pool.map(still, jobs))
    order = [*FILMS, *REELS]
    records.write_text(json.dumps({work: known[work] for work in order if work in known}, indent=2) + '\n', encoding='utf-8', newline='\n')
    total = sum(entry[key]['bytes'] for entry in known.values() for key in ('wide', 'mobile'))
    print(f'{len(jobs)} stills written, {len(known)} on record, {total // 1024} KB in all')
