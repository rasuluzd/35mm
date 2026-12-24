# The engraved plate on the perfume bottle: python perfume_maps.py  ->  textures/perfume-plate.png
# Red is cut and filled with black, blue is the depth of the cut with soft walls. The mark is 35MM's own (mark-white.png).
import os

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

T = os.path.join(os.path.dirname(os.path.abspath(__file__)), "textures")
CM = 820  # pixels to a centimetre
W, H = round(2.5 * CM), round(3.1 * CM)
ink = Image.new("L", (W, H))
pen = ImageDraw.Draw(ink)

mark = Image.open(os.path.join(T, "mark-white.png")).getchannel("A")
wide = round(1.62 * CM)
mark = mark.resize((wide, round(mark.height * wide / mark.width)), Image.LANCZOS)
ink.paste(255, ((W - wide) // 2, round(.62 * CM)), mark)


def line(body, y, size, track, weight="SemiBold"):
    font = ImageFont.truetype(r"C:\Windows\Fonts\bahnschrift.ttf", round(size * CM / .7))
    font.set_variation_by_name(weight)
    gap = track * size * CM
    x = (W - sum(font.getlength(c) for c in body) - gap * (len(body) - 1)) / 2
    for c in body:
        pen.text((x, y * CM), c, 255, font=font, anchor="ls")
        x += font.getlength(c) + gap


pen.rectangle([W / 2 - .16 * CM, 1.66 * CM, W / 2 + .16 * CM, 1.675 * CM], fill=255)
line("EAU DE PARFUM", 1.98, .115, .42)
line("OSLO", 2.24, .115, .62)
line("50 ML   1.7 FL. OZ.", 2.72, .070, .34, "Regular")
# The plate's own hairline frame.
pen.rounded_rectangle([.11 * CM, .11 * CM, W - .11 * CM, H - .11 * CM], .07 * CM, outline=255, width=round(.010 * CM))

r = .0035 * CM
ink = Image.fromarray((np.clip((np.asarray(ink.filter(ImageFilter.GaussianBlur(r)), float) - 127) * .06 * r + .5, 0, 1) * 255).astype(np.uint8))
Image.merge("RGB", (ink, Image.new("L", ink.size), ink.filter(ImageFilter.GaussianBlur(r)))).save(os.path.join(T, "perfume-plate.png"), optimize=True)
print(ink.size)
