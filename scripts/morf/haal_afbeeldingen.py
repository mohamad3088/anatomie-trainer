"""Haal de ingebedde afbeeldingen (per xref, ontdubbeld) uit een reeks pagina's en maak contactbladen.

Gebruik: python -I haal_afbeeldingen.py <pdf> <eerste> <laatste> <uitmap> <prefix>
Schrijft <uitmap>/<prefix>_x<xref>.png en <uitmap>/<prefix>_blad<N>.png (contactblad met xref-nummers).
"""
import sys
import pymupdf
from PIL import Image, ImageDraw

pdf, a, b, uit, prefix = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4], sys.argv[5]
doc = pymupdf.open(pdf)
gezien = {}
for p in range(a, min(b, doc.page_count) + 1):
    for info in doc[p - 1].get_image_info(xrefs=True):
        x = info["xref"]
        if x == 0 or x in gezien:
            continue
        try:
            pix = pymupdf.Pixmap(doc, x)
            if pix.n - pix.alpha >= 4:
                pix = pymupdf.Pixmap(pymupdf.csRGB, pix)
            if pix.alpha:
                pix = pymupdf.Pixmap(pix, 0)
            pad = f"{uit}/{prefix}_x{x}.png"
            pix.save(pad)
            gezien[x] = (p, pad, pix.width, pix.height)
        except Exception as e:  # noqa
            print("fout", x, e)

for x, (p, pad, w, h) in gezien.items():
    print(f"x{x} p{p} {w}x{h}")

# contactbladen: 6 kolommen, tegels 220x300
items = list(gezien.items())
T_W, T_H, K = 220, 300, 6
for n in range(0, len(items), 24):
    deel = items[n:n + 24]
    rijen = (len(deel) + K - 1) // K
    blad = Image.new("RGB", (K * T_W, rijen * (T_H + 20)), "white")
    d = ImageDraw.Draw(blad)
    for i, (x, (p, pad, w, h)) in enumerate(deel):
        im = Image.open(pad).convert("RGB")
        im.thumbnail((T_W - 6, T_H - 6))
        cx, cy = (i % K) * T_W, (i // K) * (T_H + 20)
        blad.paste(im, (cx + 3, cy + 3))
        d.text((cx + 3, cy + T_H), f"x{x} p{p}", fill="red")
    blad.save(f"{uit}/{prefix}_blad{n // 24 + 1}.png")
