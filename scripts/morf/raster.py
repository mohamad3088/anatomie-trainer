"""Teken een raster (elke 0.05, labels per 0.1) over een bron, voor het aflezen van relatieve coördinaten.
Gebruik: python -I raster.py <uit.png> <breedte> <bron-sleutel...>  (bv. x h6 474  of  f "pad")"""
import sys
sys.path.insert(0, __import__("os").path.dirname(__import__("os").path.abspath(__file__)))
import beeldlib as bl
from PIL import ImageDraw

uit, B = sys.argv[1], int(sys.argv[2])
a = sys.argv[3:]
bron = ("x", a[1], int(a[2])) if a[0] == "x" else ("f", a[1])
im = bl.laad(bron).copy()
w, h = im.size
s = B / w
im = im.resize((B, int(h * s)))
d = ImageDraw.Draw(im)
W, H = im.size
for i in range(1, 20):
    f = i / 20
    kl = (255, 0, 0) if i % 2 == 0 else (0, 160, 255)
    d.line((f * W, 0, f * W, H), fill=kl, width=1)
    d.line((0, f * H, W, f * H), fill=kl, width=1)
    if i % 2 == 0:
        d.text((f * W + 2, 2), f"{f:.1f}", fill=(255, 0, 0))
        d.text((2, f * H + 2), f"{f:.1f}", fill=(255, 0, 0))
im.save(uit)
print(w, h)
