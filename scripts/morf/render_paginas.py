"""Render pagina's van de dia-PDF's naar een scratch-map (PNG) en print de tekst per pagina.

Gebruik: python -I render_paginas.py <pdf> <uitmap> <prefix> <eerste> <laatste> [zoom]
Pagina-nummers zijn 1-gebaseerd.
"""
import sys
import pymupdf

pdf, uit, prefix, a, b = sys.argv[1:6]
zoom = float(sys.argv[6]) if len(sys.argv) > 6 else 2.0
doc = pymupdf.open(pdf)
print("pagina's:", doc.page_count)
for p in range(int(a), min(int(b), doc.page_count) + 1):
    page = doc[p - 1]
    pix = page.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom))
    pad = f"{uit}/{prefix}_p{p:03d}.png"
    pix.save(pad)
    tekst = " | ".join(page.get_text().split("\n"))[:300]
    print(p, pix.width, pix.height, tekst)
