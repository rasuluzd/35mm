from pathlib import Path
import sys, json, subprocess, concurrent.futures
from PIL import Image,ImageDraw,ImageFont
import imageio_ffmpeg
BASE=Path(__file__).resolve().parent
SOURCE=Path(r'C:\Users\rasul\Downloads\35mm_material')
FF=imageio_ffmpeg.get_ffmpeg_exe()
FONT=ImageFont.truetype('C:/Windows/Fonts/arial.ttf',18)
DETAILS={
 'team-detail':('the team.mp4',[15,16,17,18,19,20,21,22,23,24,25,26,30,32,33,34]),
 'ilden-detail':('ILDENPUSTERLIV.mp4',[9,10,11,12,13,14,15,16,17,18,19,20,74,76,78,80]),
 'oslo-detail':("finnale oslo'.mp4",[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15]),
 'jewels-detail':('Timeline 1.mp4',[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15]),
 'pauserommet-detail':('uten tekst pr.mp4',[0,2,3,4,5,6,7,8,54,56,58,60,62,64,66,68]),
 'ddv-detail':('dårlig taper finale 1.mp4',[15,17,19,21,23,25,27,29,31,33,35,37,39,41,43,45]),
}
def sheet(item):
 name,(file,times)=item
 canvas=Image.new('RGB',(1536,1070),(20,20,20));draw=ImageDraw.Draw(canvas)
 draw.text((10,10),file+' — detail edit points',fill='white',font=FONT)
 for i,t in enumerate(times):
  dest=BASE/f'{name}-{i}.jpg'
  subprocess.run([FF,'-hide_banner','-loglevel','error','-y','-ss',str(t),'-i',str(SOURCE/file),'-frames:v','1','-vf','scale=372:220:force_original_aspect_ratio=decrease','-q:v','2',str(dest)],check=True)
  im=Image.open(dest);x=(i%4)*384+(384-im.width)//2;y=(i//4)*252+50;canvas.paste(im,(x,y));draw.text(((i%4)*384+7,y+223),str(t)+'s',font=FONT,fill='white')
 canvas.save(BASE/(name+'.jpg'),quality=94)
 print(name,flush=True)
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as p:list(p.map(sheet,DETAILS.items()))
