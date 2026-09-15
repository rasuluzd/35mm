"""Authored silent concept reel, sourced only from the four cleared Pexels originals.
See docs/TEMP-MEDIA-SOURCES.md. These are concept references, not 35MM commissions.
"""
from pathlib import Path
import subprocess, json
import imageio_ffmpeg
ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/media/concepts'
OUT.mkdir(exist_ok=True)
FF = imageio_ffmpeg.get_ffmpeg_exe()
EDL = [('court',2.4,1.4),('street',1.4,1.1),('night',6,1.2),('boxer',20,2.1),('court',4,1),('street',2.4,2),('night',3,1.5),('boxer',23,2.4),('court',5.2,1.6),('street',0,2)]
for mobile in (False,True):
    width,height=(540,960) if mobile else (1280,720)
    filters=[]; args=[]
    for i,(key,start,duration) in enumerate(EDL):
        args += ['-ss',str(start),'-t',str(duration),'-i',str(ROOT/f'tmp/media/{key}-source.mp4')]
        filters.append(f'[{i}:v]fps=24,scale={width}:{height}:force_original_aspect_ratio=increase,crop={width}:{height}:(iw-ow)*0.5:(ih-oh)*0.38,setsar=1,eq=contrast=1.04:saturation=0.94,setpts=PTS-STARTPTS[v{i}]')
    filters.append(''.join(f'[v{i}]' for i in range(len(EDL)))+f'concat=n={len(EDL)}:v=1:a=0[out]')
    dest=OUT/('reel-mobile.mp4' if mobile else 'reel.mp4')
    subprocess.run([FF,'-hide_banner','-loglevel','error','-y',*args,'-filter_complex',';'.join(filters),'-map','[out]','-an','-c:v','libx264','-preset','fast','-crf','24','-pix_fmt','yuv420p','-movflags','+faststart',str(dest)],check=True)
    print(dest.name,dest.stat().st_size,flush=True)
(ROOT/'assets/concept-reel-edl.json').write_text(json.dumps({'source':'Four licensed Pexels originals; docs/TEMP-MEDIA-SOURCES.md','clips':[{'source':k,'start':s,'duration':d} for k,s,d in EDL],'sound':'none','conceptOnly':True},indent=2))
