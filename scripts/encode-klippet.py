"""Cut the homepage programme loops and the hero edit from the studio's own source masters.

Usage: python scripts/encode-klippet.py [source-directory] [name ...]

Straight cuts only. Phone versions are reframes of the same shots, never other material.
Only the Tokyo hero edit is retimed: its source cuts every 0.3 to 1 s, so each chosen shot
plays at a steady slow motion (motion-compensated) to hold for about two seconds beside
the other hero films. Every hero film has a portrait phone cut.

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
import subprocess
import tempfile

import imageio_ffmpeg
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/media/klippet'
FF = imageio_ffmpeg.get_ffmpeg_exe()
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('source', nargs='?', type=Path, default=Path.home() / 'Downloads/35mm_material')
parser.add_argument('names', nargs='*')
args = parser.parse_args()

# Pauserommet walker track (fraction of width, cubic in seconds after 57.0), 2% lead in his walking direction.
WALK = [-0.08016432271560266, 0.4852322765658083, -1.073459782447154, 1.238012274370495]
PAUSE_PRE = 'crop=3840:1620:0:270'  # the film is letterboxed 2.37:1 inside UHD
# Each master's frame rate, kept by its loops (Tokyo's slowed shots are interpolated to its own 25).
RATES = {'uten tekst pr.mp4': '24', 'ILDENPUSTERLIV.mp4': '24000/1001', 'megamo megamo4.mp4': '24000/1001',
         '54.mp4': '25', 'the team.mp4': '24000/1001', 'ford.mp4': '24000/1001', 'intro test3.mp4': '24000/1001', 'hoang.mp4': '25',
         'dårlig taper finale 1.mp4': '24000/1001'}

# Segments: (start, end, horizontal crop centre or "walk", speed). Speed 1 is real time.
EDITS = {
    # Walker with the envelope, then the chase; rotated so the loop point is continuous (58.40 -> 58.40).
    'pauserommet': dict(file='uten tekst pr.mp4', size=(1920, 810), pre=PAUSE_PRE, crf=25,
                        segs=[(58.40, 60.20, None, 1), (61.25, 63.55, None, 1), (57.35, 58.40, None, 1)]),
    'pauserommet-portrait': dict(file='uten tekst pr.mp4', size=(720, 1280), pre=PAUSE_PRE, crf=24, crop=(912, 1620, 3840),
                                 segs=[(58.40, 60.05, 'walk', 1), (61.85, 63.35, 0.45, 1), (57.55, 58.40, 'walk', 1)]),
    # Blue portrait -> the court catching fire -> the eye. No blood inserts, no park tail.
    'ilden': dict(file='ILDENPUSTERLIV.mp4', size=(1920, 1080), pre=None, crf=26,
                  segs=[(10.00, 11.48, None, 1), (12.55, 13.54, None, 1), (13.64, 16.00, None, 1)]),
    'ilden-portrait': dict(file='ILDENPUSTERLIV.mp4', size=(720, 1280), pre=None, crf=24, crop=(1216, 2160, 3840),
                           segs=[(10.00, 11.48, 0.50, 1), (12.55, 13.54, 0.50, 1), (13.64, 16.00, 0.52, 1)]),
    # Overhand opens on the red gloves in both frames, then shadow boxing, the corner and the sparring,
    # and returns to the gloves on the same source frame (15.68 -> 15.68), so the loop point is continuous.
    'megamo': dict(file='megamo megamo4.mp4', size=(1280, 884), pre=None, crf=24,
                   segs=[(15.68, 16.64, None, 1), (16.88, 18.875, None, 1), (13.875, 15.68, None, 1)]),
    'megamo-portrait': dict(file='megamo megamo4.mp4', size=(608, 1080), pre=None, crf=24, crop=(608, 1080, 1564),
                            segs=[(15.68, 16.52, 0.50, 1), (16.88, 18.875, 0.55, 1), (13.875, 14.52, 0.50, 1), (14.56, 15.00, 0.60, 1)]),
    # Tokyo hero: three neon streets, about 2.5 s each, so one 8 s hero turn holds one pass of the loop.
    # The Kabukicho wide under Hotel Gracery, the red sign canyon, the crowd street once its focus pull has landed,
    # so the hero never rests on a soft frame when it pauses for the programme.
    'tokyo-hero': dict(file='54.mp4', size=(1440, 994), pre=None, crf=27, maxrate=3.2,
                       segs=[(9.86, 10.90, None, .36), (12.88, 13.64, None, .27), (13.94, 14.27, None, .13)]),
    # The phone plane is portrait: the same shots cropped at the source's full 1080 px height.
    'tokyo-hero-mobile': dict(file='54.mp4', size=(720, 1080), pre=None, crf=26, maxrate=2, crop=(720, 1080, 1564),
                              segs=[(9.86, 10.90, 0.50, .36), (12.88, 13.64, 0.44, .27), (13.94, 14.27, 0.49, .13)]),
    # The other four hero films are cut from shots whose subject sits in the middle of the frame, because each
    # film takes both half-screen planes in turn (about 1:1 on wide screens, portrait on phones). Real time.
    # Grasrota (source in Downloads/nye videoer; replaced Motionview in the hero on 11 November): the changing-room
    # scene, the coach (Hadaoui) and the boys. Whiteboard, a boy listening, the talk, boys with hands up, the throw,
    # the whole room with hands up, the bench with new balls. No shot shows the balls' plastic bags (owner's request).
    'grasrota-hero': dict(file='intro test3.mp4', size=(1600, 900), pre=None, crf=27, maxrate=3.2,
                          segs=[(53.38, 54.60, None, 1), (56.68, 57.43, None, 1), (61.80, 62.90, None, 1), (59.39, 60.02, None, 1),
                                (66.72, 67.58, None, 1), (52.10, 53.30, None, 1), (77.95, 78.95, None, 1)]),
    'grasrota-hero-mobile': dict(file='intro test3.mp4', size=(720, 1080), pre=None, crf=26, maxrate=2, crop=(1440, 2160, 3840),
                                 segs=[(53.38, 54.60, 0.43, 1), (56.68, 57.43, 0.50, 1), (61.80, 62.90, 0.50, 1), (59.39, 60.02, 0.50, 1),
                                       (66.72, 67.58, 0.40, 1), (52.10, 53.30, 0.45, 1), (77.95, 78.95, 0.50, 1)]),
    # The homepage's campaign card: Dør til dør's campaign itself, none of it in the hero edit. The walk with the
    # magazine, its pages, the STHU cover, the pages flying, the product board and the Motionview title. Full frame.
    'the-team-campaign': dict(file='the team.mp4', size=(1350, 1080), pre=None, crf=24, maxrate=3.2,
                              segs=[(0.00, 1.40, None, 1), (2.40, 3.40, None, 1), (16.25, 17.45, None, 1), (17.50, 19.00, None, 1), (19.00, 20.90, None, 1)]),
    # The same campaign for the services index, turned so it opens on the product board (19.35 -> 19.35, no jump).
    'the-team-launch': dict(file='the team.mp4', size=(1350, 1080), pre=None, crf=24, maxrate=3.2,
                            segs=[(19.35, 20.90, None, 1), (0.00, 1.40, None, 1), (2.40, 3.40, None, 1), (16.25, 17.45, None, 1), (17.50, 19.35, None, 1)]),
    # Fairlane (source in Downloads/nye videoer): the headlight, the Fairlane script, the steering-wheel hub and the
    # driver's smile. The wides and the side-on wheel are left out: at half width they lose the car or the subject.
    'fairlane-hero': dict(file='ford.mp4', size=(1600, 900), pre=None, crf=27, maxrate=3.2,
                          segs=[(1.62, 3.17, None, 1), (6.54, 8.13, None, 1), (13.14, 14.18, None, 1), (30.00, 33.40, None, 1)]),
    'fairlane-hero-mobile': dict(file='ford.mp4', size=(720, 1080), pre=None, crf=26, maxrate=2, crop=(1440, 2160, 3840),
                                 segs=[(1.62, 3.17, 0.55, 1), (6.54, 8.13, 0.52, 1), (13.14, 14.18, 0.45, 1), (30.00, 33.40, 0.56, 1)]),
    # Operation Deichman: overhead on the escalator, the walk past the glass, the turn on the escalator, the close-up.
    # The soft back-of-head shot between the last two is left out.
    'hoang-hero': dict(file='hoang.mp4', size=(1440, 994), pre=None, crf=27, maxrate=3.2,
                       segs=[(0.10, 1.95, None, 1), (2.25, 3.85, None, 1), (8.62, 10.50, None, 1), (12.70, 14.60, None, 1)]),
    'hoang-hero-mobile': dict(file='hoang.mp4', size=(720, 1080), pre=None, crf=26, maxrate=2, crop=(720, 1080, 1564),
                              segs=[(0.10, 1.95, 0.50, 1), (2.25, 3.85, 0.60, 1), (8.62, 10.50, 0.50, 1), (12.70, 14.60, 0.53, 1)]),
    # Dårlig taper: the one-on-one, the kid's reaction, the shot, the ball through the net. No subtitled sections.
    'darlig-taper-hero': dict(file='dårlig taper finale 1.mp4', size=(1350, 1080), pre=None, crf=27, maxrate=3.2,
                              segs=[(21.20, 22.80, None, 1), (26.50, 28.30, None, 1), (34.80, 36.50, None, 1), (36.62, 38.40, None, 1)]),
    'darlig-taper-hero-mobile': dict(file='dårlig taper finale 1.mp4', size=(720, 1080), pre=None, crf=26, maxrate=2, crop=(720, 1080, 1350),
                                     segs=[(21.20, 22.80, 0.45, 1), (26.50, 28.30, 0.40, 1), (34.80, 36.50, 0.47, 1), (36.62, 38.40, 0.52, 1)]),
}


def digest(path):
    with path.open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def walk_x(seg_start, crop_w, full_w, lead=-0.02):
    s = f'(t+{seg_start - 57.0:.4f})'
    a, b, c, d = WALK
    centre = f'({a:.6f}*{s}*{s}*{s}+{b:.6f}*{s}*{s}+{c:.6f}*{s}+{d + lead:.6f})'
    return rf'clip({centre}*{full_w}-{crop_w / 2}\,0\,{full_w - crop_w})'


def chain(edit, seg_start, how):
    parts = [edit['pre']] if edit['pre'] else []
    if 'crop' in edit:
        cw, ch, fw = edit['crop']
        x = walk_x(seg_start, cw, fw) if how == 'walk' else str(max(0, min(fw - cw, round(how * fw - cw / 2))))
        parts.append(f'crop={cw}:{ch}:{x}:0')
    parts += [f"scale={edit['size'][0]}:{edit['size'][1]}:flags=lanczos", 'setsar=1']
    return ','.join(parts)


def retime(speed):
    if speed == 1:
        return ''
    return f',setpts={1 / speed:.4f}*PTS,minterpolate=fps=25:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1'


def encode(name, edit):
    src = args.source / edit['file']
    command = [FF, '-hide_banner', '-loglevel', 'error', '-y']
    for start, end, _, _ in edit['segs']:
        command += ['-ss', f'{start:.3f}', '-t', f'{end - start:.3f}', '-i', str(src)]
    graph = ';'.join(f'[{i}:v]{chain(edit, start, how)}{retime(speed)},format=yuv420p,settb=AVTB,setpts=PTS-STARTPTS[v{i}]'
                     for i, (start, _, how, speed) in enumerate(edit['segs']))
    graph += ';' + ''.join(f'[v{i}]' for i in range(len(edit['segs']))) + f"concat=n={len(edit['segs'])}:v=1:a=0[out]"
    rate = ['-maxrate', f"{edit['maxrate']}M", '-bufsize', f"{2 * edit['maxrate']}M"] if 'maxrate' in edit else []
    mp4, webp = OUT / f'{name}.mp4', OUT / f'{name}.webp'
    subprocess.run(command + ['-filter_complex', graph, '-map', '[out]', '-an', '-r', RATES[edit['file']], '-fps_mode', 'cfr',
                              '-c:v', 'libx264', '-preset', 'slow', '-crf', str(edit['crf']), *rate, '-profile:v', 'high',
                              '-level:v', '4.0', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(mp4)], check=True)
    start, _, how, _ = edit['segs'][0]
    subprocess.run([FF, '-hide_banner', '-loglevel', 'error', '-y', '-ss', f'{start:.3f}', '-i', str(src), '-frames:v', '1',
                    '-vf', chain(edit, start, how), '-c:v', 'libwebp', '-quality', '84', str(webp)], check=True)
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
record_path.write_text(json.dumps(dict(sorted(records.items())), indent=1) + '\n', encoding='utf-8')
