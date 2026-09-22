"""35 actual frames from the approved 35MM montage, for the contact-sheet study."""
from pathlib import Path
import json, subprocess
from PIL import Image, ImageDraw
import imageio_ffmpeg

root = Path(__file__).resolve().parents[1]
out = root / 'public/media/home-studies'
out.mkdir(parents=True, exist_ok=True)
times = [round(.2 + i*.22, 2) for i in range(8)] + [round(2.8+i*.31, 2) for i in range(9)] + [round(6.15+i*.29, 2) for i in range(9)] + [round(10+i*.55, 2) for i in range(9)]
sheet = Image.new('RGB', (1400, 650), '#dfe5e2')
draw = ImageDraw.Draw(sheet)
for i, sec in enumerate(times):
    path = out / f'frame-{i+1:02d}.webp'
    subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-hide_banner', '-loglevel', 'error', '-y', '-ss', str(sec), '-i', str(root/'public/media/bildefelt/selection.mp4'), '-frames:v', '1', '-vf', 'scale=360:-2', '-quality', '78', str(path)], check=True)
    image = Image.open(path).resize((196,110))
    x, y = (i%7)*200, (i//7)*130
    sheet.paste(image,(x,y)); draw.text((x+3,y+112),f'{i+1:02d} / {sec}s',fill='#162924')
sheet.save(root/'assets/bildefelt/contact-study-review.jpg')
(out/'provenance.json').write_text(json.dumps({'source':'../bildefelt/selection.mp4','sourceProvenance':'../bildefelt/provenance.json','purpose':'Contact sheet: 35 frames of a real 15.25 second editorial montage, not production documents.','frames':[{'file':f'frame-{i+1:02d}.webp','seconds':sec} for i,sec in enumerate(times)]},indent=2))
