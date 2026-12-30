"""Cut the loops of the homepage's three films from the studio's own source masters.

Usage: python scripts/encode-klippet.py [source-directory] [name ...]

Straight cuts in real time; the phone versions are smaller files of the same picture. The other loops in public/media/klippet
are cut by encode-service-cards.py, encode-services-stage.py and encode-work-split.py.

Every poster is cut from the same source frame and filter chain as its loop's frame 0 and is
checked against the decoded frame 0 before it is recorded. public/media/klippet/provenance.json
keeps both hashes; tests/site-content.test.mjs fails when a loop changes without its poster.

Every loop is written at its source's constant frame rate as H.264 High level 4.0, which iPhones
decode. Without a stated rate x264 reads the filter graph's microsecond time base as a million
frames a second and labels the stream level 6.2: Chrome plays that, iPhones show only the poster.
"""
from pathlib import Path
import argparse
import hashlib
import json
import shutil
import subprocess
import tempfile

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/media/klippet'
FF = shutil.which('ffmpeg')
if not FF:
    import imageio_ffmpeg
    FF = imageio_ffmpeg.get_ffmpeg_exe()
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('source', nargs='?', type=Path, default=Path.home() / 'Downloads/35mm_material')
parser.add_argument('names', nargs='*')
args = parser.parse_args()

# Each master's frame rate, kept by its loops.
RATES = {'ILDENPUSTERLIV.mp4': '24000/1001', 'megamo megamo4.mp4': '24000/1001', 'wide version onisuka.mp4': '24000/1001'}
# The shoe film is the owner's own edit, and lies beside its renders. It carries no colour tag, and the shoe's yellow shifts if a
# player guesses, so its cuts are tagged and its poster is read as Rec. 709.
FOLDERS = {'wide version onisuka.mp4': Path.home() / 'OneDrive/Skrivebord/onitsuka tiger/4K 3840x2160'}
TAGGED = {'wide version onisuka.mp4'}
BT709 = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709']


def both(name, **edit):
    """A 3:2 cut for wide screens and a smaller one for phones."""
    return {name: dict(size=(1560, 1040), maxrate=4, **edit), f'{name}-mobile': dict(size=(960, 640), maxrate=1.6, **{**edit, 'crf': edit['crf'] + 1})}


# Segments: (start, end, horizontal crop centre).
EDITS = {
    # The homepage's three films, standing together in one picture (klippet-work.tsx). Each takes half the width when it is
    # open and a quarter when it is not, and then only the middle of its picture shows, so the subject is kept there.
    # Onitsuka Tiger: the heel with the name and the sole, the laces, then the side and the shoe on its heel. Whole shots, cut on the
    # film's own cuts (frames 72-108, 127-145 and 202-249), so none leaves a stray picture.
    **both('onitsuka-tiger-strip', file='wide version onisuka.mp4', pre=None, crf=21, crop=(3240, 2160, 3840),
           segs=[(3.00, 4.50, 0.48), (5.29, 6.04, 0.45), (8.42, 10.38, 0.46)]),
    # Overhand opens on the red gloves, then shadow boxing, the corner and the sparring, and returns to the gloves on the same
    # source frame (15.68 -> 15.68), so the loop point is continuous. The top edge is kept, where the heads are.
    **both('megamo-strip', file='megamo megamo4.mp4', pre=None, crf=23, crop=(1564, 1042, 1564),
           segs=[(15.68, 16.64, 0.5), (16.88, 18.875, 0.5), (13.875, 15.68, 0.5)]),
    # Blue portrait -> the court catching fire -> the eye. No blood inserts, no park tail. The court starts at 12.67, on the
    # wide's first frame: three frames of the tighter framing before it read as a flicker.
    **both('ilden-strip', file='ILDENPUSTERLIV.mp4', pre=None, crf=23, crop=(3240, 2160, 3840),
           segs=[(10.00, 11.48, 0.50), (12.67, 13.54, 0.50), (13.64, 16.00, 0.54)]),
}


def digest(path):
    with path.open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def chain(edit, centre):
    parts = [edit['pre']] if edit['pre'] else []
    if 'crop' in edit:
        cw, ch, fw = edit['crop']
        parts.append(f'crop={cw}:{ch}:{max(0, min(fw - cw, round(centre * fw - cw / 2)))}:0')
    parts += [f"scale={edit['size'][0]}:{edit['size'][1]}:flags=lanczos{':in_color_matrix=bt709:out_color_matrix=bt709' if edit['file'] in TAGGED else ''}", 'setsar=1']
    return ','.join(parts)


def encode(name, edit):
    src = FOLDERS.get(edit['file'], args.source) / edit['file']
    tagged = edit['file'] in TAGGED
    command = [FF, '-hide_banner', '-loglevel', 'error', '-y']
    for start, end, _ in edit['segs']:
        command += ['-ss', f'{start:.3f}', '-t', f'{end - start:.3f}', '-i', str(src)]
    graph = ';'.join(f'[{i}:v]{chain(edit, centre)},format=yuv420p,settb=AVTB,setpts=PTS-STARTPTS[v{i}]'
                     for i, (_, _, centre) in enumerate(edit['segs']))
    graph += ';' + ''.join(f'[v{i}]' for i in range(len(edit['segs']))) + f"concat=n={len(edit['segs'])}:v=1:a=0{',setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709' if tagged else ''}[out]"
    rate = ['-maxrate', f"{edit['maxrate']}M", '-bufsize', f"{2 * edit['maxrate']}M"] if 'maxrate' in edit else []
    mp4, webp = OUT / f'{name}.mp4', OUT / f'{name}.webp'
    subprocess.run(command + ['-filter_complex', graph, '-map', '[out]', '-an', '-r', RATES[edit['file']], '-fps_mode', 'cfr',
                              '-c:v', 'libx264', '-preset', 'slow', '-crf', str(edit['crf']), *rate, '-profile:v', 'high',
                              '-level:v', '4.0', '-pix_fmt', 'yuv420p', *(BT709 if tagged else []), '-movflags', '+faststart', str(mp4)], check=True)
    start, _, centre = edit['segs'][0]
    subprocess.run([FF, '-hide_banner', '-loglevel', 'error', '-y', '-ss', f'{start:.3f}', '-i', str(src), '-frames:v', '1',
                    '-vf', chain(edit, centre) + (',format=bgra' if tagged else ''), '-c:v', 'libwebp', '-quality', '84', str(webp)], check=True)
    # The poster must be the loop's frame 0, or the picture jumps when playback starts.
    with tempfile.TemporaryDirectory() as folder:
        first = Path(folder) / 'frame0.png'
        subprocess.run([FF, '-hide_banner', '-loglevel', 'error', '-y', '-i', str(mp4), '-frames:v', '1', str(first)], check=True)
        a = np.asarray(Image.open(first).convert('RGB'), dtype=np.float32)
        b = np.asarray(Image.open(webp).convert('RGB'), dtype=np.float32)
    if a.shape != b.shape:
        raise SystemExit(f'{name}: poster {b.shape} does not match frame 0 {a.shape}')
    difference = float(np.abs(a - b).mean())
    if difference > 6:
        raise SystemExit(f'{name}: poster differs from frame 0 by {difference:.1f}')
    probe = subprocess.run([FF, '-hide_banner', '-i', str(mp4)], capture_output=True, text=True, encoding='utf-8', errors='replace').stderr
    seconds = next(line for line in probe.splitlines() if 'Duration:' in line).split('Duration:')[1].split(',')[0].strip()
    width, height = edit['size']
    return {'source': edit['file'], 'segments': [list(segment) for segment in edit['segs']], 'duration': seconds,
            'width': width, 'height': height, 'frame0_difference': round(difference, 2),
            'video': {'path': f'/media/klippet/{mp4.name}', 'bytes': mp4.stat().st_size, 'sha256': digest(mp4)},
            'poster': {'path': f'/media/klippet/{webp.name}', 'bytes': webp.stat().st_size, 'sha256': digest(webp)}}


record_path = OUT / 'provenance.json'
records = json.loads(record_path.read_text(encoding='utf-8')) if record_path.exists() else {}
for name, edit in EDITS.items():
    if args.names and name not in args.names:
        continue
    records[name] = encode(name, edit)
    item = records[name]
    print(f"{name}: {item['duration']}, {item['video']['bytes'] // 1024} KB, poster {item['poster']['bytes'] // 1024} KB, "
          f"frame 0 difference {item['frame0_difference']}", flush=True)
record_path.write_text(json.dumps(dict(sorted(records.items())), indent=1) + '\n', encoding='utf-8', newline='\n')
