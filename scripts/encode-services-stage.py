"""Cut the four loops of the services page (src/components/directors-cut/services-index.tsx).

Usage: python scripts/encode-services-stage.py [masters-directory] [name ...]     needs ffmpeg on the PATH, or imageio_ffmpeg

One loop per service, 6:5, to stand on the right of the 35mm seam on the site's ink. One take each and no cut in it: the owner
found the earlier loops, with up to eight cuts each, too much. A take that doesn't end where it began runs back again
(`back`), so the loop never jumps; `soft` slows it down before it turns, and it opens on the frame that makes the best still
(`opens`). Every edge is a frame number, read frame by frame, so no take opens or closes on a sliver of its neighbour:

  services-film      Ilden puster liv: the eye, as the light finds it. Cut from the 4K master, sharp on large screens.
  services-kampanje  Motionview: the painted portrait. The film gives it 19 frames of slow drift; here it drifts four times as
                     slowly, each frame going over into the next.
  services-sosialt   Two reels side by side, cut on the seam's own angle and shown at their own size: the hand on the burger from
                     Burgerbygg, and Gulldressen.
  services-3d        Libre: the bottle among the orange blossoms, turning slowly. The take ends on frame 480; the film's title comes in
                     on the next. Cut from the owner's 4K edit.

Ilden is cut from its master (ILDENPUSTERLIV.mp4), which lies in the masters directory (default: Downloads); it counts its
frames like the site's own copy. Libre is cut from the owner's edit (libre ig og tiktok3.mp4), beside its project. The rest come
from the finished films in public/media.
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
LIBRE = Path.home() / 'OneDrive/Skrivebord/TRETTIFEM \u2014 YSL LIBRE SPEC AD/libre ig og tiktok3.mp4'
GOLD, BURGER = (MEDIA / f'films/jonk-{name}-full.mp4' for name in ('gulldressen', 'burgerbygg'))
LEAN = 1 / 5        # the seam leans a fifth of the height, as in services-index.css
GROUND = '0x101b1e'  # the site's ink, between the reels as beside them

# A part is (film, first frame, frame after the last, crop). `strips` stand side by side, each with its parts in turn.
# `slow` gives every frame that many times its length. `back` runs the take back to its start, `soft` is how many of
# the take's frames it needs to stop and to get going again, and `opens` is counted from the first frame of the finished take.
PICTURES = {
    'services-film': dict(rate='24000/1001', size=(1440, 1200), crf=21, cap=6, back=True, opens=40, parts=[(ILDEN, 326, 385, '2592:2160:840:0')]),
    'services-kampanje': dict(rate='24000/1001', size=(1296, 1080), crf=20, cap=6, slow=4, back=True, opens=0, parts=[(TEAM, 506, 525, '1296:1080:27:0')]),
    'services-sosialt': dict(rate='25', size=(1080, 900), crf=21, cap=5, back=True, opens=69, strips=[
        [(BURGER, 377, 471, '720:900:0:330')],
        [(GOLD, 1062, 1156, '720:900:0:100')]]),
    'services-3d': dict(rate='24000/1001', size=(1440, 1200), crf=23, cap=5, soft=16, back=True, opens=0, parts=[(LIBRE, 385, 481, '2160:1800:0:1080')]),
}
PHONE = (720, 600)
# Said outright, every browser shows the loop in the same colours, and the poster, which goes through RGB, in the loop's.
HD = 'setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv'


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
        # Each reel on the whole canvas, its box starting where its strip starts at the foot. The last one runs out of the
        # picture on the right, so it is moved in by half the lean and its middle is seen.
        left = int(index * column - (height * LEAN / 2 if index == len(strips) - 1 else 0))
        chains.append(f'[strip{index}]pad={max(width, left + box)}:{height}:{left}:0,crop={width}:{height}:0:0[wide{index}]')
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


def paced(length, slow, soft):
    """When frame N of a take of `length` steps plays, in frames: even speed, with a soft start and a soft stop."""
    if not soft:
        return f'{slow}*N'
    end = length + 2 * soft
    return f'{slow}*if(lt(N,{soft}),2*sqrt({soft}*N),if(gt(N,{length - soft}),{end}-2*sqrt({soft}*({length}-N)),N+{soft}))'


def out_and_back(frames, opens):
    """[take] runs to its end and back to its start, from the frame it opens on and round to the one before: [loop]."""
    turns = [f'[a]trim=start_frame={opens},setpts=PTS-STARTPTS[there]', f'[b]trim=start_frame=1:end_frame={frames - 1},reverse,setpts=PTS-STARTPTS[back]']
    if not opens:
        return ['[take]split=2[a][b]', *turns, '[there][back]concat=n=2[loop]']
    return ['[take]split=3[a][b][c]', *turns, f'[c]trim=end_frame={opens},setpts=PTS-STARTPTS[again]', '[there][back][again]concat=n=3[loop]']


def small(path):
    """The first frame, small enough to compare."""
    return run('-i', path, '-frames:v', 1, '-vf', 'scale=64:64:flags=area', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-')


def encode(name, phone):
    picture = PICTURES[name]
    rate, (width, height) = picture['rate'], PHONE if phone else picture['size']
    films, chains = graph(picture)
    inputs = [item for film in films for item in ('-i', film)]
    lanes = picture.get('strips') or [picture['parts']]
    frames = sum(end - first for _, first, end, _ in lanes[0])
    if any(sum(end - first for _, first, end, _ in lane) != frames for lane in lanes):
        raise SystemExit(f'{name}: the reels are not equally long')
    slow, soft, back = picture.get('slow', 1), picture.get('soft', 0), picture.get('back', False)
    chains.append(f'[picture]scale={width}:{height}:flags=lanczos,setsar=1,format=yuv420p[take]')
    if slow > 1 or soft:
        # One frame goes over into the next in even steps; the last has nothing to go over into, so it ends the take.
        pace, frames = paced(frames - 1, slow, soft), slow * (frames - 1 + 2 * soft) + 1
        chains[-1] = chains[-1].replace('[take]', f",setpts='({pace})/({rate})/TB',tpad=stop=3:stop_mode=clone,minterpolate=fps={rate}:mi_mode=blend:scd=none,trim=end_frame={frames},setpts=N/({rate})/TB[take]")
    if back:
        chains += out_and_back(frames, picture['opens'])
        frames = 2 * frames - 2
    chains = ';'.join([*chains, f"[{'loop' if back else 'take'}]setpts=N/({rate})/TB,{HD}[out]"])
    stem = f"{name}{'-mobile' if phone else ''}"
    mp4, webp = OUT / f'{stem}.mp4', OUT / f'{stem}.webp'
    cap = picture['cap'] * (.4 if phone else 1)
    run(*inputs, '-filter_complex', chains, '-map', '[out]', '-an', '-r', rate, '-fps_mode', 'cfr', '-frames:v', frames, '-c:v', 'libx264', '-preset', 'veryslow',
        '-crf', picture['crf'] + (2 if phone else 0), '-maxrate', f'{cap}M', '-bufsize', f'{2 * cap}M', '-profile:v', 'high', '-level:v', '4.0', '-movflags', '+faststart', mp4)
    run(*inputs, '-filter_complex', chains.replace('[out]', ',scale=in_color_matrix=bt709:in_range=tv,format=bgra[out]'), '-map', '[out]', '-frames:v', 1, '-c:v', 'libwebp', '-quality', 84, webp)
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
    turned = {key: picture[key] for key in ('slow', 'soft', 'back', 'opens') if key in picture}
    return stem, {'cuts': cuts, **turned, 'duration': f'00:00:{seconds:05.2f}', 'width': width, 'height': height, 'frame0_difference': round(difference, 2),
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
