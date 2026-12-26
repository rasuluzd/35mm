"""Cut the three films behind the menu's words (src/components/directors-cut/navigation.tsx).

Usage: python scripts/encode-menu-films.py [name ...]     needs ffmpeg on the PATH, or imageio_ffmpeg

Three things that catch the light, one behind each word, all from the studio's own work:

  lalux-ring      Work: the diamond ring from Lalux, whole, then so close that the stones fill the strip, then out of the dark again.
  forest-set      Services: the pile of television sets in the 3D forest, from the 3D page's own film, whole; it begins on the eye.
  perfume-bottle  Contact: the 3D bottle, whole, then close on its 35MM label while the perfume goes green, red, blue and amber.

An unlit field shows the same picture, only dimmed, so each film opens on its subject whole and standing free of the edges: the
ring and the bottle stand on black and never meet the frame. The menu is black too, and has to be: black is the one colour that is
the same in a film, a still and a style sheet on every screen, so nothing shows where a film begins. The strip is about three times as wide as it is
high and shaded on the left behind the word, so the subject stands two thirds in. Phones have a strip of their own, a little
under twice as wide as high.

Every edge is a frame number of the finished film, read frame by frame, and each loop opens on its own poster. The records go
into public/media/menu/manifest.json; the tests check them.
"""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import hashlib
import json
import shutil
import subprocess
import sys

MEDIA = Path(__file__).resolve().parents[1] / 'public/media'
OUT = MEDIA / 'menu'
FF = shutil.which('ffmpeg')
if not FF:
    import imageio_ffmpeg
    FF = imageio_ffmpeg.get_ffmpeg_exe()

SIZES = {'': (1280, 432), '-mobile': (720, 384)}
EXACT = 'accurate_rnd+full_chroma_int+full_chroma_inp'
RGB = f':flags=lanczos+{EXACT}:in_color_matrix=bt709,format=gbrp'


def on_black(width, height, x, y=0):
    """Set the picture at (x, y) on black; what stands past the right edge is cut away."""
    return f'pad={max(width, x + 800)}:{height}:{x}:{y}:color=black,crop={width}:{height}:0:0'


def soften(left, right=0):
    """Let the picture's left side, and its right, go to black over so many pixels."""
    edge = f'st(0,clip(min(X/{left},{f"(W-1-X)/{right}" if right else 1}),0,1))*0+ld(0)*ld(0)*(3-2*ld(0))'
    return 'geq=' + ':'.join(f"{name}='{name}(X,Y)*({edge})'" for name in 'rgb')


def melt(left, top, bottom):
    """Let the picture's left side, its top and its bottom go to black over so many pixels."""
    ease = 'ld(0)*ld(0)*(3-2*ld(0))'
    edges = '*'.join(f'(st(0,clip({way},0,1))*0+{ease})' for way in (f'X/{left}', f'Y/{top}', f'(H-1-Y)/{bottom}'))
    return 'geq=' + ':'.join(f"{name}='{name}(X,Y)*{edges}'" for name in 'rgb')


def draw_on(width, height, more):
    """Carry the picture's last column on to the right."""
    return f'pad={width + more}:{height}:0:0,fillborders=right={more}:mode=smear'


# Lalux stands on a black of 2 or 3 and not 0, which drew the film's frame in the menu as a faint line. Up to 4 is black here.
BLACK = 'lutrgb=' + ':'.join(f"{name}='max(val-4,0)*255/251'" for name in 'rgb')
RING = {'': f'scale=540:405{RGB},{BLACK},{on_black(1280, 432, 610, 14)}', '-mobile': f'scale=480:360{RGB},{BLACK},{on_black(720, 384, 293, 12)}'}
STONES = {'': f'scale=1280:960{RGB},{BLACK},crop=1280:432:0:211', '-mobile': f'scale=720:540{RGB},{BLACK},crop=720:384:0:80'}
# n is the film's own frame. Moving crops are made at twice the size, or they would step from pixel to pixel.
# The forest round the sets goes to black on every side but the right, so the strip has no edge above, below or beside the word.
SETS = {'': f"crop=1300:600:330:20,scale=936:432{RGB},{melt(330, 50, 90)},{on_black(1280, 432, 344)}", '-mobile': f"crop=960:640:500:30,scale=576:384{RGB},{melt(190, 50, 80)},{on_black(720, 384, 144)}"}
BOTTLE = {'': f'crop=1080:1176:0:66,scale=396:432{RGB},{soften(120, 120)},{on_black(1280, 432, 682)}',
          '-mobile': f'crop=1080:1176:0:66,scale=352:384{RGB},{soften(100, 100)},{on_black(720, 384, 357)}'}
# The camera sinks through the shot; the crop goes with it, so the name on the label stands still and only the colour changes.
# The shot ends close behind that name, so the label's brushed metal is drawn on a little way as it goes into the ground.
LABEL = 'st(0,n/95)*0+997-207*ld(0)*ld(0)*(3-2*ld(0))'
COLOURS = {'': f"scale=2160:2700{RGB},crop=2160:1332:0:'2*({LABEL})-666',scale=700:432:flags=lanczos,{draw_on(700, 432, 60)},{soften(240, 60)},{on_black(1280, 432, 520)}",
           '-mobile': f"scale=2160:2700{RGB},crop=2160:1338:0:'2*({LABEL})-669',scale=620:384:flags=lanczos,{draw_on(620, 384, 44)},{soften(220, 44)},{on_black(720, 384, 56)}"}

# name: rate, quality (the forest stands in a dark haze that breaks into blocks at less), and the passages in order: (film, first frame, frame after the last, the picture in each strip)
FILMS = {
    'lalux-ring': ('24000/1001', 23, [('films/lalux-full.mp4', 553, 573, RING), ('films/lalux-full.mp4', 586, 612, STONES), ('films/lalux-full.mp4', 539, 553, RING)]),
    'forest-set': ('24000/1001', 23, [('cgi-cases/forest-wide.mp4', 204, 336, SETS), ('cgi-cases/forest-wide.mp4', 0, 204, SETS)]),
    'perfume-bottle': ('24', 22, [('cgi-cases/perfume.mp4', 40, 64, BOTTLE), ('cgi-cases/perfume-colours.mp4', 0, 96, COLOURS)]),
}


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def run(*parts):
    return subprocess.run([FF, '-hide_banner', '-loglevel', 'error', '-y', *map(str, parts)], check=True, capture_output=True).stdout


def black(mp4, close, whole, left):
    """Left of the ring, across the edge of the film's own frame, the picture is black in every frame that shows the ring whole
    (a cut may leave a pixel in a hundred one step off, for one frame; a line would be far more)."""
    raw = run('-i', mp4, '-vf', f'crop={left}:ih:0:0', '-f', 'rawvideo', '-pix_fmt', 'gray', '-')
    height = SIZES['-mobile' if '-mobile' in mp4.name else ''][1]
    size = left * height
    for n in range(len(raw) // size):
        frame = raw[n * size:(n + 1) * size]
        if not whole <= n < whole + close and (max(frame) > 1 or sum(frame) > size // 100):
            raise SystemExit(f'{mp4.name}: not black left of the ring in frame {n} (up to {max(frame)})')


def cut(job):
    name, suffix = job
    rate, crf, passages = FILMS[name]
    mp4, webp = OUT / f'{name}{suffix}.mp4', OUT / f'{name}{suffix}.webp'
    inputs = [item for film, *_ in passages for item in ('-i', MEDIA / film)]
    picture = [f'{views[suffix]},setsar=1,trim=start_frame={first}:end_frame={end}' for _, first, end, views in passages]
    graph = ';'.join(f'[{i}:v]{chain},setpts=N/({rate})/TB[v{i}]' for i, chain in enumerate(picture))
    graph += ';' + ''.join(f'[v{i}]' for i in range(len(passages))) + f'concat=n={len(passages)}:v=1:a=0,setpts=N/({rate})/TB,scale=out_color_matrix=bt709:out_range=tv:flags={EXACT},format=yuv420p[out]'
    run(*inputs, '-filter_complex', graph, '-map', '[out]', '-an', '-r', rate, '-fps_mode', 'cfr', '-c:v', 'libx264', '-preset', 'veryslow', '-crf', crf, '-aq-mode', 3,
        '-maxrate', '3M', '-bufsize', '6M', '-profile:v', 'high', '-level:v', '4.0', '-pix_fmt', 'yuv420p',
        '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', mp4)
    run('-i', MEDIA / passages[0][0], '-vf', f'{picture[0]},format=bgra', '-frames:v', 1, '-c:v', 'libwebp', '-quality', 84, webp)
    # The loop holds exactly the frames chosen and opens on its poster, or the picture jumps when it starts.
    frames, decoded = sum(end - first for _, first, end, _ in passages), len(run('-i', mp4, '-vf', 'scale=16:16', '-fps_mode', 'passthrough', '-f', 'rawvideo', '-pix_fmt', 'gray', '-')) // 256
    if decoded != frames:
        raise SystemExit(f'{mp4.name}: {decoded} frames, expected {frames}')
    a, b = (run('-i', path, '-vf', 'scale=64:64:flags=area', '-frames:v', 1, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-') for path in (mp4, webp))
    apart = sum(abs(x - y) for x, y in zip(a, b)) / len(a)
    if apart > 3:
        raise SystemExit(f'{mp4.name}: the poster is not its first frame')
    if name == 'lalux-ring':
        black(mp4, sum(end - first for _, first, end, views in passages if views is STONES), passages[0][2] - passages[0][1], 660 if not suffix else 330)
    print(mp4.name, f'{frames} frames,', mp4.stat().st_size // 1024, 'KB, poster', webp.stat().st_size // 1024, f'KB and {apart:.2f} from the first frame', flush=True)
    return name, {path.name: {'bytes': path.stat().st_size, 'sha256': digest(path)} for path in (mp4, webp)}


names = sys.argv[1:] or list(FILMS)
manifest_path = OUT / 'manifest.json'
manifest = {name: entry for name, entry in json.loads(manifest_path.read_text(encoding='utf-8')).items() if name in FILMS}
with ThreadPoolExecutor(3) as pool:
    results = list(pool.map(cut, [(name, suffix) for name in names for suffix in SIZES]))
for name in names:
    rate, _, passages = FILMS[name]
    manifest[name] = {'rate': rate, 'passages': [{'from': film, 'frames': [first, end]} for film, first, end, _ in passages],
                      'files': {file: entry for owner, files in results if owner == name for file, entry in files.items()}}
manifest_path.write_text(json.dumps({name: manifest[name] for name in FILMS if name in manifest}, indent=2) + '\n', encoding='utf-8', newline='\n')
