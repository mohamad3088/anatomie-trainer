"""Uitvergroot stuk van een afbeelding met raster (relatieve coördinaten van de hele afbeelding).
Gebruik: python -I zoom.py <bron> <uit.png> x0 y0 x1 y1 [stap]"""
import sys
from PIL import Image, ImageDraw
im = Image.open(sys.argv[1]).convert("RGB"); W, H = im.size
x0, y0, x1, y1 = map(float, sys.argv[3:7]); stap = float(sys.argv[7]) if len(sys.argv) > 7 else 0.01
c = im.crop((int(x0 * W), int(y0 * H), int(x1 * W), int(y1 * H)))
f = 900 / c.size[0]; c = c.resize((900, int(c.size[1] * f))); d = ImageDraw.Draw(c)
k = round(x0 / stap) * stap
while k <= x1:
    X = (k - x0) * W * f
    if X >= 0: d.line((X, 0, X, c.size[1]), fill=(0, 200, 0)); d.text((X + 2, 2), f"{k:.2f}", fill=(0, 120, 0))
    k += stap
k = round(y0 / stap) * stap
while k <= y1:
    Y = (k - y0) * H * f
    if Y >= 0: d.line((0, Y, c.size[0], Y), fill=(0, 200, 0)); d.text((2, Y + 2), f"{k:.2f}", fill=(0, 120, 0))
    k += stap
c.save(sys.argv[2])
