"""Encode the curated user footage without changing its composition.

Usage: python scripts/encode-monolith.py [source-directory] [optional-id]
       Add --previews-only or --full-only to run one delivery stage.

Requires imageio-ffmpeg. Originals are read only. Source SHA-256 hashes,
edit decisions, encoder settings, and delivery hashes invalidate stale assets.
Previews finish for every item before full films are encoded. Only explicitly
documented, confirmed baked black bars may be removed.
"""
from pathlib import Path
import argparse
import concurrent.futures
import hashlib
import json
import re
import subprocess
import threading
from datetime import datetime, timezone

import imageio_ffmpeg

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/media/films'
OUT.mkdir(parents=True, exist_ok=True)
FF = imageio_ffmpeg.get_ffmpeg_exe()
PIPELINE = 'native-composition-v3-fast-24fps-preview'
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('source', nargs='?', type=Path, default=Path.home() / 'Downloads/35mm_material')
parser.add_argument('id', nargs='?')
parser.add_argument('--previews-only', action='store_true')
parser.add_argument('--full-only', action='store_true')
args = parser.parse_args()
if args.previews_only and args.full_only:
    parser.error('Choose at most one stage option.')
SOURCE = args.source
manifest = json.loads((ROOT / 'scripts/monolith-media.json').read_text(encoding='utf-8'))
PROVENANCE = OUT / 'provenance.json'
previous = json.loads(PROVENANCE.read_text(encoding='utf-8')) if PROVENANCE.exists() else {}
records = previous.get('deliveries', {})
lock = threading.Lock()


def digest(path):
    with path.open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def run(*arguments):
    # Keep decoder, encoder, and filter concurrency bounded alongside Next.js.
    subprocess.run([FF, '-hide_banner', '-loglevel', 'error', '-y',
                    '-threads', '2', '-filter_threads', '2', '-filter_complex_threads', '2',
                    *map(str, arguments)], check=True)


def probe(path):
    result = subprocess.run([FF, '-hide_banner', '-i', str(path)], capture_output=True,
                            text=True, encoding='utf-8', errors='replace')
    video = next((line for line in result.stderr.splitlines() if 'Video:' in line), '')
    dimensions = re.search(r'\b(\d{2,5})x(\d{2,5})\b', video)
    if not dimensions:
        raise ValueError(f'Cannot read video dimensions: {path}')
    width, height = map(int, dimensions.groups())
    duration = re.search(r'Duration: (\d+):(\d+):(\d+\.\d+)', result.stderr)
    fps = re.search(r'([\d.]+) fps', video)
    return {'width': width, 'height': height, 'ratio': width / height,
            'duration_seconds': round(sum(float(x) * weight for x, weight in
                                         zip(duration.groups(), (3600, 60, 1))), 3) if duration else None,
            'fps': float(fps.group(1)) if fps else None, 'has_audio': 'Audio:' in result.stderr}


def save_provenance():
    data = {'source': 'User-provided Downloads/35mm_material; originals unchanged',
            'updated_utc': datetime.now(timezone.utc).isoformat(), 'pipeline': PIPELINE,
            'encoding': {'video_codec': 'libx264', 'pixel_format': 'yuv420p', 'preset': 'fast',
                         'preview_fps': 24, 'preview_crf': 25, 'full_crf': 23, 'montage_crf': 24,
                         'full_audio': 'source soundtrack, AAC 160k', 'previews_audio': 'none',
                         'max_jobs': 2, 'codec_threads': 2, 'faststart': True},
            'framing': 'Native composition. Only Pauserommet baked black bars removed, as documented in its edit.',
            'edits': manifest, 'deliveries': records}
    temp = PROVENANCE.with_suffix('.pending.json')
    temp.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    temp.replace(PROVENANCE)


sources = {}
for item in manifest:
    filenames = [segment['file'] for segment in item['segments']] if 'segments' in item else [item['file']]
    for filename in filenames:
        if filename not in sources:
            path = SOURCE / filename
            stat = path.stat()
            sources[filename] = {'file': filename, 'bytes': stat.st_size, 'mtime_ns': stat.st_mtime_ns,
                                 'sha256': digest(path), **probe(path)}

items = [item for item in manifest if not args.id or item['id'] == args.id]
if not items:
    parser.error(f'Unknown media id: {args.id}')

for item in items:
    inputs = [sources[part['file']] for part in item['segments']] if 'segments' in item else [sources[item['file']]]
    signature = hashlib.sha256(json.dumps({'pipeline': PIPELINE, 'edit': item, 'sources': inputs},
                                          sort_keys=True).encode()).hexdigest()
    old = records.get(item['id'], {})
    if old.get('signature') != signature:
        old_edit = next((edit for edit in previous.get('edits', []) if edit['id'] == item['id']), {})
        # A new preview in/out or poster frame does not change the full film.
        # Keep verified full exports only if their inputs and framing are equal.
        full_fields = ('file', 'portrait', 'confirmed_black_bar_crop', 'segments', 'assembly_version')
        same_full = (previous.get('pipeline') == PIPELINE and old.get('sources') == inputs and
                     all(old_edit.get(field) == item.get(field) for field in full_fields))
        artifacts = {name: value for name, value in old.get('artifacts', {}).items()
                     if same_full and '-full' in name}
        records[item['id']] = {'signature': signature, 'sources': inputs, 'artifacts': artifacts}


def filter_for(item, width):
    crop = f"crop={item['confirmed_black_bar_crop']}," if 'confirmed_black_bar_crop' in item else ''
    return crop + f"scale='min({width},iw)':-2,setsar=1"


def deliver(item, filename, arguments, expected_audio=False):
    destination = OUT / filename
    prior = records[item['id']]['artifacts'].get(filename)
    if prior and destination.exists() and destination.stat().st_size == prior['bytes'] and digest(destination) == prior['sha256']:
        return
    temporary = OUT / f'{destination.stem}.pending{destination.suffix}'
    try:
        run(*arguments, temporary)
        info = probe(temporary)
        if info['has_audio'] != expected_audio:
            raise ValueError(f'Unexpected soundtrack state: {filename}')
        if temporary.suffix == '.mp4' and not info['duration_seconds']:
            raise ValueError(f'Invalid duration: {filename}')
        temporary.replace(destination)
        with lock:
            records[item['id']]['artifacts'][filename] = {'bytes': destination.stat().st_size,
                                                          'sha256': digest(destination), **info}
            save_provenance()
    finally:
        temporary.unlink(missing_ok=True)


def movie_args(source, vf, preview=False):
    options = ['-i', source, '-map', '0:v:0', '-vf', vf, '-c:v', 'libx264', '-threads', '2',
               '-preset', 'fast', '-crf', '25' if preview else '23', '-pix_fmt', 'yuv420p', '-movflags', '+faststart']
    if preview:
        options.extend(['-an', '-r', '24'])
    else:
        options.extend(['-map', '0:a:0?', '-c:a', 'aac', '-b:a', '160k'])
    return options


def montage(item, width, output):
    # All four sources are native 16:9. Simple cuts preserve actual movement.
    arguments = []
    filters = []
    for index, part in enumerate(item['segments']):
        arguments.extend(['-threads', '2', '-ss', part['start'], '-i', SOURCE / part['file']])
        frame_count = round(part['length'] * 24)
        filters.append(f'[{index}:v]scale={width}:-2,setsar=1,fps=24,trim=end_frame={frame_count},setpts=N/(24*TB),settb=AVTB[v{index}]')
    filters.append(''.join(f'[v{i}]' for i in range(len(item['segments']))) +
                   f"concat=n={len(item['segments'])}:v=1:a=0[cut]")
    arguments.extend(['-filter_complex', ';'.join(filters), '-map', '[cut]', '-an', '-r', '24', '-fps_mode', 'cfr', '-c:v', 'libx264',
                      '-threads', '2', '-preset', 'fast', '-crf', '24', '-pix_fmt', 'yuv420p', '-movflags', '+faststart'])
    deliver(item, output, arguments)


def previews(item):
    key = item['id']
    widths = (720, 432) if item.get('portrait') else (1440, 720)
    if 'segments' in item:
        for suffix, width in zip(('', '-mobile'), widths):
            montage(item, width, f'{key}{suffix}.mp4')
        poster_source = SOURCE / item['segments'][0]['file']
        detail_source = SOURCE / item['segments'][-1]['file']
    else:
        poster_source = detail_source = SOURCE / item['file']
        for suffix, width in zip(('', '-mobile'), widths):
            options = ['-ss', item['start'], *movie_args(poster_source, filter_for(item, width), preview=True), '-t', item['length']]
            deliver(item, f'{key}{suffix}.mp4', options)
    for suffix, timestamp, width, source in [('', item['poster'], widths[0], poster_source),
                                             ('-mobile', item['poster'], widths[1], poster_source),
                                             ('-detail', item['detail'], widths[0], detail_source)]:
        deliver(item, f'{key}{suffix}.webp', ['-ss', timestamp, '-i', source, '-frames:v', '1',
                                           '-vf', filter_for(item, width), '-c:v', 'libwebp', '-quality', '85'])
    print(f'{key}: previews and posters ready', flush=True)


def full_films(item):
    if item.get('preview_only'):
        return
    key = item['id']
    widths = (720, 540) if item.get('portrait') else (1920, 960)
    for suffix, width in zip(('-full', '-full-mobile'), widths):
        if 'segments' in item:
            montage(item, width, f'{key}{suffix}.mp4')
        else:
            deliver(item, f'{key}{suffix}.mp4', movie_args(SOURCE / item['file'], filter_for(item, width)),
                    expected_audio=sources[item['file']]['has_audio'])
    print(f'{key}: full films ready', flush=True)


with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
    if not args.full_only:
        list(pool.map(previews, items))
    if not args.previews_only:
        list(pool.map(full_films, items))
with lock:
    save_provenance()
print(f'Complete: {len(items)} edits; source and output SHA-256 provenance recorded.', flush=True)
