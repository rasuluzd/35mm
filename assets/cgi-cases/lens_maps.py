# The engravings on the lens, drawn flat: python lens_maps.py  ->  textures/lens-<ring>.png
# Red is cut and filled with white paint, green is cut and filled with amber, blue is the depth of the cut with soft walls.
# Every strip runs once round its ring, so x is the angle; lens.py knows where each strip sits along the barrel.
import math
import os

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "textures")
W = 16384
FONT = r"C:\Windows\Fonts\bahnschrift.ttf"


class Strip:
    def __init__(self, name, radius, height):
        self.name, self.unit = name, W / (math.tau * radius)  # pixels to a centimetre
        self.size = (W, round(height * self.unit))
        self.ink = [Image.new("L", self.size), Image.new("L", self.size)]

    def text(self, body, degrees, up, size, amber=False, weight="SemiBold", track=0.0, upside=False):
        """`up` is how far the middle of the line stands above the strip's foot, `size` the height of a capital, both in cm."""
        font = ImageFont.truetype(FONT, round(size * self.unit / 0.7))
        font.set_variation_by_name(weight)
        gap = track * size * self.unit
        wide = sum(font.getlength(c) for c in body) + gap * (len(body) - 1)
        tile = Image.new("L", (round(wide) + 40, round(size * self.unit * 2)))
        pen, x = ImageDraw.Draw(tile), 20
        for c in body:
            if c == "∞":  # not in the font: two loops
                r = size * self.unit * 0.27
                for k in (0, 1):
                    pen.ellipse([x + k * r * 1.72, tile.height / 2 - r, x + k * r * 1.72 + 2 * r, tile.height / 2 + r], outline=255, width=round(r * 0.42))
            else:
                pen.text((x, tile.height / 2 + size * self.unit / 2), c, 255, font=font, anchor="ls")
            x += font.getlength(c) + gap
        if upside:
            tile = tile.rotate(180)
        self.paste(tile, degrees, up, amber)

    def line(self, degrees, low, high, width, amber=False):
        h, w = round((high - low) * self.unit), round(width * self.unit)
        tile = Image.new("L", (w + 20, h + 20))
        ImageDraw.Draw(tile).rounded_rectangle([10, 10, 10 + w, 10 + h], w / 2, 255)
        self.paste(tile, degrees, (low + high) / 2, amber)

    def dot(self, degrees, up, radius, amber=True):
        r = round(radius * self.unit)
        tile = Image.new("L", (2 * r + 20,) * 2)
        ImageDraw.Draw(tile).ellipse([10, 10, 10 + 2 * r, 10 + 2 * r], 255)
        self.paste(tile, degrees, up, amber)

    def paste(self, tile, degrees, up, amber):
        x, y = round(W * (degrees / 360 + 0.5) - tile.width / 2), round(self.size[1] - up * self.unit - tile.height / 2)
        ink = self.ink[amber]
        for turn in (-W, 0, W):
            ink.paste(255, (x + turn, y), tile)

    def save(self):
        # A cutter is round, so no corner in an engraving is sharp.
        r = 0.006 * self.unit
        inks = [Image.fromarray((np.clip((np.asarray(i.filter(ImageFilter.GaussianBlur(r)), float) - 127) * 0.09 * r + 0.5, 0, 1) * 255).astype(np.uint8)) for i in self.ink]
        depth = Image.fromarray(np.maximum(*map(np.asarray, inks))).filter(ImageFilter.GaussianBlur(r * 0.8))
        Image.merge("RGB", (*inks, depth)).save(os.path.join(OUT, f"lens-{self.name}.png"), optimize=True)
        print(self.name, self.size)


# Angles are degrees round the barrel; 0 is the index mark.
stops = Strip("stops", 3.42, 0.62)
for i, stop in enumerate(("16", "11", "8", "5.6", "4", "2.8", "2", "1.4")):
    at = (i - 6) * 15
    stops.text(stop, at, 0.27, 0.20)
    stops.line(at, 0.47, 0.60, 0.016)
    if i:
        stops.dot(at - 7.5, 0.55, 0.012, amber=False)
stops.save()

index = Strip("index", 3.47, 0.60)
for stop, away in (("16", 27), ("11", 19.5), ("8", 13), ("5.6", 6.5)):
    for side in (-1, 1):
        index.line(side * away, 0.36, 0.60, 0.014)
        index.text(stop, side * away, 0.20, 0.125)
index.line(0, 0.0, 0.60, 0.022, amber=True)
index.text("35MM", 118, 0.30, 0.20, track=0.12)
index.text("OSLO", 180, 0.30, 0.20, track=0.12)
index.text("1:1.4/35", -118, 0.30, 0.20, track=0.06)
index.save()

scale = Strip("scale", 3.56, 0.95)
for metres, feet, at in (("∞", "∞", 0), ("10", "30", 13), ("5", "15", 25), ("3", "10", 38), ("2", "7", 53), ("1.5", "5", 68), ("1", "3.5", 87),
                         ("0.8", "2.7", 104), ("0.6", "2", 124), ("0.5", "1.7", 141), ("0.4", "1.3", 160), ("0.35", "1.1", 176)):
    scale.text(metres, at - 6, 0.34, 0.20)
    scale.text(feet, at - 6, 0.68, 0.16, amber=True)
    scale.line(at - 6, 0.03, 0.15, 0.014)
scale.text("m", 188, 0.34, 0.16)
scale.text("ft", 188, 0.68, 0.14, amber=True)
scale.save()

barrel = Strip("barrel", 3.62, 1.10)
for at in (-90, 90):
    barrel.text("35MM", at, 0.62, 0.42, weight="Bold", track=0.06)
    barrel.text("OSLO", at, 0.20, 0.13, track=0.5)
barrel.save()

# The ring round the front glass is read clockwise with its feet to the middle; lens.py runs this one the other way.
name = Strip("name", 3.05, 0.62)
name.text("35MM", 0, 0.30, 0.27, weight="Bold", track=0.10)
name.text("1:1.4 / 35", 92, 0.30, 0.21, track=0.08)
name.text("OSLO", 180, 0.30, 0.21, track=0.34)
name.text("Ø 72", -92, 0.30, 0.21, track=0.08)
name.dot(46, 0.30, 0.035)
name.dot(-46, 0.30, 0.035)
name.save()
