"""Extract distinct source frames for the September commercial rebuild."""
from pathlib import Path
import subprocess, json, hashlib
import imageio_ffmpeg
root=Path(__file__).resolve().parents[1]
ffmpeg=imageio_ffmpeg.get_ffmpeg_exe()
items=[]
for key,seconds in [('street',2.6),('court',5.2),('night',6.2),('boxer',21.5)]:
    source=root/f'tmp/media/{key}-source.mp4'
    output=root/f'public/media/{key}-opening.webp'
    scale='scale=900:-2' if key=='court' else 'scale=1600:-2'
    subprocess.run([ffmpeg,'-hide_banner','-loglevel','error','-y','-ss',str(seconds),'-i',str(source),'-frames:v','1','-vf',scale,'-c:v','libwebp','-quality','84',str(output)],check=True)
    items.append({'path':str(output.relative_to(root)).replace('\\','/'),'origin':f'Existing licensed Pexels source: {key}; see docs/TEMP-MEDIA-SOURCES.md','source_seconds':seconds,'sha256':hashlib.sha256(output.read_bytes()).hexdigest()})
(root/'assets/rebuild-media.json').write_text(json.dumps(items,indent=2),encoding='utf-8')
print('Extracted four distinct frames from the existing licensed originals.')
