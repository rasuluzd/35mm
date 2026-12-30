"""Cut the loops of the homepage's "Det vi lager" cards (src/components/directors-cut/services-mixer.tsx), and the ones the
film and social pages are built round (service-film.tsx, service-social.tsx).

Usage: python scripts/encode-service-cards.py [masters-directory] [name ...]     needs ffmpeg on the PATH, or imageio_ffmpeg

The films and passages are the owner's choice. Straight cuts in real time, no sound. Every edge is a frame number, read
frame by frame, so a loop never opens or closes on a sliver of the neighbouring shot:

  gatelys-card       the whole film, both shots. The film has black bars baked in; they are cropped away.
  villain-card       0:00-0:09, frames 0-239. The passage's own cuts stay (frames 51, 96 and 172); the next scene starts on
                     frame 241.
  nocco-card         the ad for the can, without its end card. It opens on the can standing on the ice (frames 244-320), so the card stands on
                     that and not on the empty dial the film opens with, and goes on with the film from its start. Frames 111 and 112 are
                     left out: the edit has grey and black blocks in them.
  the-team-campaign  the newspaper: from the first frame where the cover has landed after the zoom, through its pages and the
                     product board to the shirt. Frame 504 already carries a trace of the next shot, so 503 is the last.
                     Also played on /services/kampanje.
  savastan-scene     /services/film: the car scene, from the first frame of the pan to the car to the last of the look down
                     (the next scene starts on frame 420). The script beside it follows its cuts: 278 "Yo Patz!", 302 the
                     answer, 351 the driver, 403 the look down. It stands on a still of the driver, not on the pan's blur.
  wingman-feed       /services/sosialt, the reels the feed stops on. The burger lands within half a second; frame 129 is
                     where the lettering shrinks away again.
  10kr-feed          From "7. juli" to the last frame of the burger; the next caption starts on frame 243.
  burgerbygg-feed    From the second patty to the finished burger, a moment after the hand has left the picture.

Villain is cut from its master (DOOM-uten stemme.mp4), which lies in the masters directory (default: Downloads); the others
are cut from the finished films in public/media/films.
Each poster is its loop's frame 0, checked against the decoded frame, unless the loop names a `still` from inside it. The
records go into public/media/klippet/provenance.json, beside those of encode-klippet.py; the tests check them.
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
OUT = ROOT / 'public/media/klippet'
FF = shutil.which('ffmpeg')
if not FF:
    import imageio_ffmpeg
    FF = imageio_ffmpeg.get_ffmpeg_exe()

arguments = sys.argv[1:]
MASTERS = Path(arguments.pop(0)) if arguments and Path(arguments[0]).is_dir() else Path.home() / 'Downloads'

# frames: (first, frame after the last), or a list of such passages in the order they play. size: the loop, and the cut phones get. still: the frame the poster shows.
CARDS = {
    'gatelys-card': dict(film='gatelys-full.mp4', rate='24000/1001', frames=(0, 205), crop='crop=1792:1008:64:36',
                         size=(1792, 1008), phone=(960, 540), crf=20, cap=4),
    'villain-card': dict(master='DOOM-uten stemme.mp4', rate='24', frames=(0, 240), crop=None,
                         size=(720, 1280), phone=(540, 960), crf=22, cap=3),
    'nocco-card': dict(film='nocco-full.mp4', rate='24000/1001', frames=[(244, 321), (0, 111), (113, 244)], crop=None,
                       size=(720, 1280), phone=(540, 960), crf=22, cap=3),
    'the-team-campaign': dict(film='the-team-full.mp4', rate='24000/1001', frames=(402, 504), crop=None,
                              size=(1350, 1080), phone=(750, 600), crf=21, cap=6),
    'savastan-scene': dict(film='savastan-full.mp4', rate='24000/1001', frames=(260, 420), still=362, crop=None,
                           size=(1440, 1080), phone=(960, 720), crf=20, cap=5),
    'wingman-feed': dict(film='jonk-wingman-full.mp4', rate='30', frames=(0, 129), crop=None,
                         size=(720, 1280), phone=(540, 960), crf=20, cap=3),
    '10kr-feed': dict(film='jonk-10kr-full.mp4', rate='25', frames=(79, 243), crop=None,
                      size=(720, 1280), phone=(540, 960), crf=21, cap=3),
    'burgerbygg-feed': dict(film='jonk-burgerbygg-full.mp4', rate='25', frames=(77, 233), crop=None,
                            size=(720, 1280), phone=(540, 960), crf=20, cap=3),
}


# The films carry no colour tags, and a browser reads HD video as BT.709. Said outright, every browser shows the loop in the same
# colours, and the poster, which goes through RGB, in the loop's.
HD = 'setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv'


def digest(path):
    with Path(path).open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def run(*parts):
    return subprocess.run([FF, '-hide_banner', '-loglevel', 'error', '-y', *map(str, parts)], check=True, capture_output=True).stdout


def seconds_of(frames, rate):
    top, _, bottom = rate.partition('/')
    return frames * int(bottom or 1) / int(top)


def small(path, *head):
    """The first frame, small and grey enough to compare."""
    return run(*head, '-i', path, '-frames:v', 1, '-vf', 'scale=64:64:flags=area', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-')


def passages(parts):
    """The filter that plays the passages one after the other."""
    if len(parts) == 1:
        return f'trim=start_frame={parts[0][0]}:end_frame={parts[0][1]}'
    cuts = ';'.join(f'[p{i}]trim=start_frame={start}:end_frame={end},setpts=PTS-STARTPTS[c{i}]' for i, (start, end) in enumerate(parts))
    return f"split={len(parts)}{''.join(f'[p{i}]' for i in range(len(parts)))};{cuts};{''.join(f'[c{i}]' for i in range(len(parts)))}concat=n={len(parts)}"


def encode(name, card, phone):
    source = FILMS / card['film'] if 'film' in card else MASTERS / card['master']
    parts = card['frames'] if isinstance(card['frames'], list) else [card['frames']]
    first, total = parts[0][0], sum(end - start for start, end in parts)
    width, height = card['phone'] if phone else card['size']
    picture = ','.join(filter(None, [HD, card['crop'], f'scale={width}:{height}:flags=lanczos', 'setsar=1']))
    stem = f"{name}{'-mobile' if phone else ''}"
    mp4, webp = OUT / f'{stem}.mp4', OUT / f'{stem}.webp'
    cap = card['cap'] * (.5 if phone else 1)
    run('-i', source, '-an', '-vf', f"{passages(parts)},setpts=N/({card['rate']})/TB,{picture},format=yuv420p", '-r', card['rate'], '-fps_mode', 'cfr',
        '-c:v', 'libx264', '-preset', 'veryslow', '-crf', card['crf'] + (2 if phone else 0), '-maxrate', f'{cap}M', '-bufsize', f'{2 * cap}M',
        '-profile:v', 'high', '-level:v', '4.0', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4)
    still = card.get('still', first)
    run('-i', source, '-vf', f'trim=start_frame={still}:end_frame={still + 1},{picture},format=bgra', '-frames:v', 1, '-c:v', 'libwebp', '-quality', 84, webp)
    # The loop must hold exactly the frames chosen, and open on its poster, or the picture jumps when playback starts.
    decoded = len(run('-i', mp4, '-vf', 'scale=16:16', '-fps_mode', 'passthrough', '-f', 'rawvideo', '-pix_fmt', 'gray', '-')) // 256
    if decoded != total:
        raise SystemExit(f'{stem}: {decoded} frames, expected {total}')
    a, b = small(mp4) if still == first else small(mp4, '-ss', seconds_of(still - first, card['rate'])), small(webp)
    difference = sum(abs(x - y) for x, y in zip(a, b)) / len(a)
    if difference > 6:
        raise SystemExit(f'{stem}: the poster differs from its frame by {difference:.1f}')
    seconds = seconds_of(total, card['rate'])
    return {'source': f'/media/films/{source.name}' if 'film' in card else source.name, 'source_sha256': digest(source), 'frames': [list(part) for part in parts],
            'duration': f'00:00:{seconds:05.2f}', 'width': width, 'height': height, 'frame0_difference': round(difference, 2),
            **({'still': still} if still != first else {}),
            'video': {'path': f'/media/klippet/{mp4.name}', 'bytes': mp4.stat().st_size, 'sha256': digest(mp4)},
            'poster': {'path': f'/media/klippet/{webp.name}', 'bytes': webp.stat().st_size, 'sha256': digest(webp)}}


record_path = OUT / 'provenance.json'
records = json.loads(record_path.read_text(encoding='utf-8'))
jobs = [(name, phone) for name in arguments or CARDS for phone in (False, True)]
with ThreadPoolExecutor(3) as pool:
    for (name, phone), item in zip(jobs, pool.map(lambda job: encode(job[0], CARDS[job[0]], job[1]), jobs)):
        stem = f"{name}{'-mobile' if phone else ''}"
        records[stem] = item
        print(f"{stem}: {item['width']}x{item['height']}, {item['duration']}, {item['video']['bytes'] // 1024} KB, poster {item['poster']['bytes'] // 1024} KB, "
              f"poster difference {item['frame0_difference']}", flush=True)
with record_path.open('w', encoding='utf-8', newline='\n') as stream:
    stream.write(json.dumps(dict(sorted(records.items())), indent=1) + '\n')
