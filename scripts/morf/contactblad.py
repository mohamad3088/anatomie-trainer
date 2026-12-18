"""Contactblad van afbeeldingen (voor visuele controle). Gebruik: python -I contactblad.py <uit.png> <kolommen> <tegelbreedte> <tegelhoogte> <bestand>..."""
import os
import sys

from PIL import Image, ImageDraw

uit, K, TW, TH = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
fs = sys.argv[5:]
rijen = (len(fs) + K - 1) // K
blad = Image.new("RGB", (K * TW, rijen * (TH + 14)), "white")
d = ImageDraw.Draw(blad)
for i, f in enumerate(fs):
    im = Image.open(f).convert("RGB")
    im.thumbnail((TW - 4, TH - 4))
    cx, cy = (i % K) * TW, (i // K) * (TH + 14)
    blad.paste(im, (cx + 2, cy + 2))
    d.text((cx + 2, cy + TH), os.path.basename(f)[:40], fill="red")
blad.save(uit)
