"""Cut the four loops of the services page (src/components/directors-cut/services-index.tsx).

Usage: python scripts/encode-services-stage.py [masters-directory] [name ...]     needs ffmpeg on the PATH, or imageio_ffmpeg

One loop per service, 6:5, to stand on the right of the 35mm seam on that work's own colour. Straight cuts in real time, no
sound. Every edge is a frame number, read frame by frame, so no shot opens or closes on a sliver of its neighbour:

  services-film      Ilden puster liv: the portrait once its focus has landed, the fire, the eye, and the start of the portrait
                     again, so the last frame runs on into the first. Cut from the 4K master, sharp on large screens.
  services-kampanje  Motionview: from the painted portrait to the last frame before the whip pan, then the cut-outs and the
                     logo on flat orange (the page's ground is that orange) up to the shirt the portrait follows in the film.
  services-sosialt   Three reels side by side, cut on the seam's own angle and shown at their own size: Gulldressen from the
                     frame where its caption has gone, Matheas burger, and Bjørvika.
  services-3d        The perfume ad: the gold letters, and the bottle among its blossoms (the page's ground is their white); the
                     pile of television sets in the forest; and the grillz.

Ilden is cut from its master (ILDENPUSTERLIV.mp4), which lies in the masters directory (default: Downloads); it counts its
frames like the site's own copy. The rest come from the finished films in public/media.
Each poster is its loop's frame 0, checked against the decoded frame. The records go into
public/media/klippet/provenance.json, beside those of encode-klippet.py; the tests check them.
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
OUT = MEDIA / 'klippet'
FF = shutil.which('ffmpeg')
if not FF:
    import imageio_ffmpeg
    FF = imageio_ffmpeg.get_ffmpeg_exe()
arguments = sys.argv[1:]
MASTERS = Path(arguments.pop(0)) if arguments and Path(arguments[0]).is_dir() else Path.home() / 'Downloads'

ILDEN, TEAM = MASTERS / 'ILDENPUSTERLIV.mp4', MEDIA / 'films/the-team-full.mp4'
LIBRE, FOREST, GRILLZ = (MEDIA / f'cgi-cases/{name}.mp4' for name in ('libre', 'forest', 'grillz'))
GOLD, BURGER, PINK = (MEDIA / f'films/jonk-{name}-full.mp4' for name in ('gulldressen', 'mathea', 'bjorvika'))
LEAN = 1 / 5        # the seam leans a fifth of the height, as in services-index.css
GROUND = '0x05513e'  # JØNK's green, between the reels

# A part is (film, first frame, frame after the last, crop). `strips` stand side by side, each with its parts in turn.
PICTURES = {
    'services-film': dict(rate='24000/1001', size=(1440, 1200), crf=21, cap=6, parts=[
        (ILDEN, 526, 537, '2592:2160:485:0'), (ILDEN, 304, 326, '2592:2160:408:0'), (ILDEN, 326, 385, '2592:2160:840:0'), (ILDEN, 490, 526, '2592:2160:485:0')]),
    'services-kampanje': dict(rate='24000/1001', size=(1296, 1080), crf=21, cap=6, parts=[
        (TEAM, 506, 597, '1296:1080:27:0'), (TEAM, 461, 504, '1296:1080:27:0')]),
    'services-sosialt': dict(rate='25', size=(1440, 1200), crf=22, cap=6, strips=[
        [(GOLD, 1041, 1157, '720:1200:0:40')],
        [(BURGER, 177, 228, '720:1200:0:60'), (BURGER, 228, 262, '720:1200:0:60'), (BURGER, 146, 177, '720:1200:0:60')],
        [(PINK, 155, 178, '520:1200:200:60'), (PINK, 178, 200, '520:1200:200:80'), (PINK, 200, 222, '520:1200:100:80'), (PINK, 528, 577, '520:1200:100:60')]]),
    'services-3d': dict(rate='24', size=(1080, 900), crf=20, cap=5, parts=[
        (LIBRE, 195, 249, '1080:900:0:500'), (LIBRE, 385, 427, '1080:900:0:560'), (FOREST, 0, 48, '1080:900:0:0'), (GRILLZ, 24, 72, '1080:900:0:190')]),
}
PHONE = (720, 600)


def digest(path):
    with Path(path).open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def run(*parts):
    return subprocess.run([FF, '-hide_banner', '-loglevel', 'error', '-y', *map(str, parts)], check=True, capture_output=True).stdout


def join(parts, start, rate, width, height, label):
    """The filters that put parts (inputs from number `start`) after each other at one size."""
    chains = [f'[{start + i}:v]trim=start_frame={first}:end_frame={end},crop={crop},scale={width}:{height}:flags=lanczos,setsar=1,format=yuv444p,setpts=N/({rate})/TB[{label}{i}]'
              for i, (_, first, end, crop) in enumerate(parts)]
    return chains + [''.join(f'[{label}{i}]' for i in range(len(parts))) + f'concat=n={len(parts)}:v=1:a=0,setpts=N/({rate})/TB[{label}]']


def graph(picture):
    """The inputs and the filter graph that ends in [picture], at the picture's full size."""
    width, height = picture['size']
    rate = picture['rate']
    if 'parts' in picture:
        return [part[0] for part in picture['parts']], join(picture['parts'], 0, rate, width, height, 'picture')
    strips, column = picture['strips'], width / len(picture['strips'])
    films, chains = [], []
    for index, parts in enumerate(strips):
        box = int(parts[0][3].split(':')[0])
        chains += join(parts, len(films), rate, box, height, f'strip{index}')
        films += [part[0] for part in parts]
        # Each reel on the whole canvas, its box starting where its strip starts at the foot.
        chains.append(f'[strip{index}]pad={max(width, int(index * column) + box)}:{height}:{int(index * column)}:0,crop={width}:{height}:0:0[wide{index}]')
    # A mask is white from an edge and on; the reel after it is laid there. The edges lean as the seam does.
    edge = [f'({index * column}+{height * LEAN}*(1-Y/{height}))' for index in range(len(strips))]
    def mask(expression, label):
        return f"color=black:s={width}x{height}:r={rate}:d=0.04,format=yuv444p,geq=lum='{expression}':cb='{expression}':cr='{expression}'[{label}]"
    under = 'wide0'
    for index in range(1, len(strips)):
        chains += [mask(f'255*clip(X-{edge[index]}+0.5,0,1)', f'mask{index}'), f'[{under}][wide{index}][mask{index}]maskedmerge[over{index}]']
        under = f'over{index}'
    gaps = '+'.join(f'255*clip(4.5-abs(X-{edge[index]}),0,1)' for index in range(1, len(strips)))
    chains += [mask(gaps, 'gaps'), f'color={GROUND}:s={width}x{height}:r={rate}:d=0.04,scale=out_color_matrix=bt709:out_range=tv,format=yuv444p[ground]',
               f'[{under}][ground][gaps]maskedmerge[picture]']
    return films, chains


def small(path):
    """The first frame, small enough to compare."""
    return run('-i', path, '-frames:v', 1, '-vf', 'scale=64:64:flags=area', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-')


def encode(name, phone):
    picture = PICTURES[name]
    rate, (width, height) = picture['rate'], PHONE if phone else picture['size']
    films, chains = graph(picture)
    inputs = [item for film in films for item in ('-i', film)]
    chains = ';'.join([*chains, f'[picture]scale={width}:{height}:flags=lanczos,setsar=1,format=yuv420p[out]'])
    stem = f"{name}{'-mobile' if phone else ''}"
    mp4, webp = OUT / f'{stem}.mp4', OUT / f'{stem}.webp'
    cap = picture['cap'] * (.4 if phone else 1)
    lanes = picture.get('strips') or [picture['parts']]
    frames = sum(end - first for _, first, end, _ in lanes[0])
    if any(sum(end - first for _, first, end, _ in lane) != frames for lane in lanes):
        raise SystemExit(f'{name}: the reels are not equally long')
    run(*inputs, '-filter_complex', chains, '-map', '[out]', '-an', '-r', rate, '-fps_mode', 'cfr', '-frames:v', frames, '-c:v', 'libx264', '-preset', 'veryslow',
        '-crf', picture['crf'] + (2 if phone else 0), '-maxrate', f'{cap}M', '-bufsize', f'{2 * cap}M', '-profile:v', 'high', '-level:v', '4.0', '-movflags', '+faststart', mp4)
    run(*inputs, '-filter_complex', chains, '-map', '[out]', '-frames:v', 1, '-c:v', 'libwebp', '-quality', 84, webp)
    # The loop must hold exactly the frames chosen, and open on its poster, or the picture jumps when playback starts.
    decoded = len(run('-i', mp4, '-vf', 'scale=16:16', '-fps_mode', 'passthrough', '-f', 'rawvideo', '-pix_fmt', 'gray', '-')) // 256
    if decoded != frames:
        raise SystemExit(f'{stem}: {decoded} frames, expected {frames}')
    a, b = small(mp4), small(webp)
    difference = sum(abs(x - y) for x, y in zip(a, b)) / len(a)
    if difference > 6:
        raise SystemExit(f'{stem}: the poster differs from frame 0 by {difference:.1f}')
    top, _, bottom = rate.partition('/')
    seconds = frames * int(bottom or 1) / int(top)
    cuts = [{'source': film.name, 'frames': [first, end], 'crop': crop} for lane in lanes for film, first, end, crop in lane]
    return stem, {'cuts': cuts, 'duration': f'00:00:{seconds:05.2f}', 'width': width, 'height': height, 'frame0_difference': round(difference, 2),
                  'video': {'path': f'/media/klippet/{mp4.name}', 'bytes': mp4.stat().st_size, 'sha256': digest(mp4)},
                  'poster': {'path': f'/media/klippet/{webp.name}', 'bytes': webp.stat().st_size, 'sha256': digest(webp)}}


record_path = OUT / 'provenance.json'
with ThreadPoolExecutor(4) as pool:
    jobs = [pool.submit(encode, name, phone) for name in arguments or PICTURES for phone in (False, True)]
    done = []
    for job in jobs:
        stem, item = job.result()
        done.append((stem, item))
        print(f"{stem}: {item['width']}x{item['height']}, {item['duration']}, {item['video']['bytes'] // 1024} KB, poster {item['poster']['bytes'] // 1024} KB, "
              f"frame 0 difference {item['frame0_difference']}", flush=True)
records = json.loads(record_path.read_text(encoding='utf-8'))
records.update(done)
with record_path.open('w', encoding='utf-8', newline='\n') as stream:
    stream.write(json.dumps(dict(sorted(records.items())), indent=1) + '\n')
