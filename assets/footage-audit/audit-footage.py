from pathlib import Path
import subprocess, re, json, concurrent.futures, math
from PIL import Image, ImageDraw, ImageFont
import imageio_ffmpeg

SOURCE=Path(r'C:\Users\rasul\Downloads\35mm_material')
OUT=Path(__file__).resolve().parent
FFMPEG=imageio_ffmpeg.get_ffmpeg_exe()
FONT=ImageFont.truetype('C:/Windows/Fonts/arial.ttf',20)
SMALL=ImageFont.truetype('C:/Windows/Fonts/arial.ttf',16)
OUT.mkdir(exist_ok=True)

def audit(item):
    index,path=item
    probe=subprocess.run([FFMPEG,'-hide_banner','-i',str(path)],capture_output=True,text=True,encoding='utf-8',errors='replace').stderr
    d=re.search(r'Duration: (\d+):(\d+):([\d.]+)',probe)
    duration=int(d[1])*3600+int(d[2])*60+float(d[3])
    line=next(x for x in probe.splitlines() if 'Video:' in x)
    dims=re.search(r'(\d{2,5})x(\d{2,5})',line)
    width,height=map(int,dims.groups())
    count=16 if duration>35 else 12
    times=[round(min(duration-.3, max(.3,(i+.35)*duration/count)),2) for i in range(count)]
    portrait=width<height
    columns=4
    cellw,cellh=(270,490) if portrait else (384,250)
    rows=math.ceil(count/columns)
    sheet=Image.new('RGB',(columns*cellw,rows*cellh+80),(19,19,19))
    draw=ImageDraw.Draw(sheet)
    draw.text((12,10),f'{index:02d} — {path.name}',font=FONT,fill='white')
    draw.text((12,42),f'{width} × {height}  |  {duration:.2f}s  |  audio: {"Audio:" in probe}',font=SMALL,fill=(190,190,190))
    for i,t in enumerate(times):
        frame=OUT/f'{index:02d}-frame-{i+1:02d}.jpg'
        subprocess.run([FFMPEG,'-hide_banner','-loglevel','error','-y','-ss',str(t),'-i',str(path),'-frames:v','1','-vf',f'scale={cellw-12}:{cellh-38}:force_original_aspect_ratio=decrease','-q:v','3',str(frame)],check=True)
        im=Image.open(frame)
        x=(i%columns)*cellw+(cellw-im.width)//2
        y=(i//columns)*cellh+80
        sheet.paste(im,(x,y))
        draw.text(((i%columns)*cellw+8,y+cellh-30),f'{t:.2f}s',font=SMALL,fill='white')
    sheetpath=OUT/f'{index:02d}-contact.jpg'
    sheet.save(sheetpath,quality=90)
    entry={'index':index,'file':path.name,'width':width,'height':height,'aspect':round(width/height,5),'duration':duration,'audio':'Audio:' in probe,'video_stream':line.strip(),'sample_times':times,'contact_sheet':sheetpath.name}
    print(json.dumps(entry,ensure_ascii=False),flush=True)
    return entry

if __name__=='__main__':
    files=sorted(SOURCE.glob('*.mp4'),key=lambda p:p.name.casefold())
    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
        data=list(pool.map(audit,enumerate(files,1)))
    (OUT/'technical-audit.json').write_text(json.dumps(data,indent=2,ensure_ascii=False),encoding='utf-8')
