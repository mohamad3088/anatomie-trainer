"""Lijst de ingebedde afbeeldingen (bbox in punten) en tekstblokken per pagina.

Gebruik: python -I afbeeldingen_op_pagina.py <pdf> <eerste> <laatste>
"""
import sys
import pymupdf

pdf, a, b = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
doc = pymupdf.open(pdf)
for p in range(a, min(b, doc.page_count) + 1):
    page = doc[p - 1]
    print(f"== p{p}  {page.rect.width:.0f}x{page.rect.height:.0f}")
    for info in page.get_image_info(xrefs=True):
        x0, y0, x1, y1 = info["bbox"]
        print(f"  img xref={info['xref']} {info['width']}x{info['height']} bbox=({x0:.1f},{y0:.1f},{x1:.1f},{y1:.1f})")
    for blk in page.get_text("blocks"):
        t = blk[4].strip().replace("\n", " ")
        if t:
            print(f"  txt ({blk[0]:.0f},{blk[1]:.0f},{blk[2]:.0f},{blk[3]:.0f}) {t[:60]}")
