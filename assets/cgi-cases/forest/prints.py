# Printed matter for the props (writes tex/, uses two fonts that come with Windows): a strip of 35 mm film with frames from the studio's own films, the slate, tape and can labels, the mark.
import io, os, subprocess, sys
import numpy as np
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw, ImageFilter, ImageFont
REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))); OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tex'); F = 'C:/Windows/Fonts/'; os.makedirs(OUT, exist_ok=True)
hand = lambda s: ImageFont.truetype(F + 'Inkfree.ttf', s); type_ = lambda s: ImageFont.truetype(F + 'bahnschrift.ttf', s)
def still(film, t, w, h):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', f'{REPO}/public/media/films/{film}-full.mp4', '-frames:v', '1', '-vf', f'scale={w}:{h}:force_original_aspect_ratio=increase,crop={w}:{h}', '-f', 'image2pipe', '-c:v', 'png', '-'], capture_output=True, check=True).stdout
    return Image.open(io.BytesIO(b)).convert('RGB')
mark = Image.open(f'{REPO}/assets/cgi-cases/textures/mark-white.png').getchannel('A'); mark = mark.resize((1024, round(1024 * mark.height / mark.width)), Image.LANCZOS)
m = Image.new('RGBA', mark.size, (255, 255, 255, 0)); m.putalpha(mark); m.save(f'{OUT}/mark.png'); print('mark', m.size)
# The strip: 34.98 mm wide, four holes a frame, pictures 24.9 x 18.7 mm.
K = 14; W, PITCH = round(34.98 * K), 19 * K
shots = [('ilden', 3), ('ilden', 3.3), ('flamme', 2.2), ('flamme', 2.6), ('passages', 8.1), ('gatelys', 6.2), ('lalux', 14.8), ('megamo', 7.6), ('fairlane', 3.6), ('tokyo', 12), ('osaka', 13.4), ('savastan', 10.3)]
with ThreadPoolExecutor(8) as ex: pics = list(ex.map(lambda s: still(*s, round(24.9 * K), round(18.2 * K)), shots))
strip = Image.new('RGBA', (W, PITCH * len(pics)), (16, 11, 8, 255)); d = ImageDraw.Draw(strip)
for i, p in enumerate(pics):
    strip.paste(p, (round(5.04 * K), i * PITCH + round(.4 * K)))
    for j in range(4):
        y = i * PITCH + (j + .5) * 4.75 * K
        for x in (2.01 + 1.4, 34.98 - 2.01 - 1.4): d.rounded_rectangle((round((x - 1.4) * K), round(y - .99 * K), round((x + 1.4) * K), round(y + .99 * K)), .5 * K, fill=(0, 0, 0, 0))
strip.save(f'{OUT}/strip.png'); print('strip', strip.size)
# The slate, chalked by hand.
s = Image.new('RGB', (1280, 1000), (14, 15, 16)); d = ImageDraw.Draw(s); w = (222, 222, 214)
for box in ((30, 30, 1250, 970),): d.rectangle(box, outline=w, width=7)
for y in (250, 470, 690): d.line((30, y, 1250, y), fill=w, width=5)
for x0, y0, y1 in ((437, 250, 470), (843, 250, 470), (640, 470, 690), (640, 690, 970)): d.line((x0, y0, x0, y1), fill=w, width=5)
for x, y, a in ((55, 45, 'PRODUKSJON'), (55, 262, 'RULL'), (462, 262, 'SCENE'), (868, 262, 'TAKE'), (55, 482, 'KAMERA'), (665, 482, 'LINSE'), (55, 702, 'UTE / INNE'), (665, 702, 'DAG / NATT')): d.text((x, y), a, font=type_(40), fill=w)
s.paste(Image.merge('RGB', [Image.new('L', (330, 142), v) for v in w]), (880, 72), mark.resize((330, 142)))
for x, y, a, z in ((300, 80, 'Skogen', 150), (180, 296, '35', 170), (600, 296, '7', 170), (1010, 296, '3', 170), (250, 520, 'A', 150), (790, 540, '10 mm', 130), (150, 760, 'UTE', 170), (760, 772, 'NATT', 150)): d.text((x, y), a, font=hand(z), fill=(236, 236, 230), stroke_width=2, stroke_fill=(210, 210, 204))
n = np.random.default_rng(3); a = np.asarray(s, float); smear = np.asarray(Image.fromarray((n.random((60, 80)) * 255).astype('uint8')).resize(s.size, Image.BICUBIC), float)[..., None] / 255
Image.fromarray(np.clip(a * (.86 + .14 * n.random(a.shape[:2])[..., None]) + 16 * smear ** 3, 0, 255).astype('uint8')).save(f'{OUT}/slate.png')
# Spines for the tapes and paper for the cans.
names = ['ILDEN', 'PAUSEROMMET', 'SAVASTAN', 'GATELYS', 'VILLAIN', 'BRØDRE', 'FLAMME', 'LOKERN']
sp = Image.new('RGB', (1024, 128 * 8), (232, 226, 208)); d = ImageDraw.Draw(sp)
for i, a in enumerate(names):
    y = i * 128; d.rectangle((0, y, 1024, y + 127), fill=(228 - i * 4, 221 - i * 3, 200 - i * 2)); d.rectangle((0, y, 90, y + 127), fill=((176, 58, 34), (34, 78, 92), (196, 150, 60), (40, 40, 42))[i % 4]); d.text((125, y + 8), a, font=hand(92), fill=(26, 28, 44), stroke_width=1); d.text((890, y + 40), f'{35 + i}', font=type_(46), fill=(60, 56, 50))
sp.save(f'{OUT}/spines.png')
c = Image.new('RGBA', (900, 460), (226, 214, 184, 255)); d = ImageDraw.Draw(c); d.rectangle((14, 14, 886, 446), outline=(150, 40, 26), width=8); c.paste(Image.new('RGBA', (360, 155), (150, 40, 26, 255)), (40, 40), mark.resize((360, 155)))
d.text((430, 60), 'KODE 5219\nEKSPONERT', font=type_(52), fill=(40, 34, 28)); d.text((50, 225), 'Skogen, natt', font=hand(110), fill=(22, 26, 60), stroke_width=1); d.text((50, 355), 'rull 35   300 m', font=hand(76), fill=(22, 26, 60)); c.save(f'{OUT}/can.png')
W = Image.new('RGB', (1500, 520), (90, 90, 90)); W.paste(s.resize((640, 500)), (5, 5)); W.paste(sp.resize((400, 400)), (655, 5)); W.paste(c.convert('RGB').resize((400, 204)), (655, 305)); W.paste(strip.crop((0, 0, W.width, 1064)).resize((245, 532)), (1070, 0), strip.crop((0, 0, strip.width, 1064)).resize((245, 532)).getchannel('A')); W.save(f'{OUT}/sheet.jpg', quality=88)
