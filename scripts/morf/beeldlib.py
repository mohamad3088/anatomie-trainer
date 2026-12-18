"""Gedeelde hulpfuncties voor de beeldbank van Morfologie der tanden.

Bronnen (alleen lezen) staan in ../tandheelkunde/Morfologie der tanden/.
Een bron is één van:
  ("x", pdfsleutel, xref)            ingebedde afbeelding uit een dia-PDF
  ("f", relatief pad)                 los bestand (schets, scan, png)
Een uitsnede (crop) is None (alles), "auto" (Woelfel-app: grootste tandvlek) of (x0, y0, x1, y1) relatief 0-1.
"""
from __future__ import annotations

import os
from collections import deque

import pymupdf
from PIL import Image

HIER = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.normpath(os.path.join(HIER, "..", ".."))
BRON = os.path.normpath(os.path.join(SITE, "..", "tandheelkunde", "Morfologie der tanden"))

PDFS = {
    "h2": "H2 Snijtanden/Toledo/DEFINITIEVE SNIJTANDEN(1).pdf",
    "h3": "H3 Hoektanden/Toledo/DEFINITIEVE HOEKTANDEN(1).pdf",
    "h4": "H4 Premolaren/Toledo/DEFINITIEVE PREMOLAREN.pdf",
    "h5": "H5 Molaren/Toledo/DEFINITIEVE MOLAREN.pdf",
    "h6": "H6 Melk- en wisselgebit/Toledo/MELK-EN WISSELGEBIT.pdf",
}
_docs: dict[str, pymupdf.Document] = {}
_cache: dict[tuple, Image.Image] = {}


def laad(bron) -> Image.Image:
    if bron in _cache:
        return _cache[bron]
    if bron[0] == "x":
        key, xref = bron[1], bron[2]
        if key not in _docs:
            _docs[key] = pymupdf.open(os.path.join(BRON, PDFS[key]))
        pix = pymupdf.Pixmap(_docs[key], xref)
        if pix.n - pix.alpha >= 4:
            pix = pymupdf.Pixmap(pymupdf.csRGB, pix)
        if pix.alpha:
            pix = pymupdf.Pixmap(pix, 0)
        im = Image.frombytes("RGB" if pix.n == 3 else "L", (pix.width, pix.height), pix.samples).convert("RGB")
    elif bron[0] == "f":
        im = Image.open(os.path.join(BRON, bron[1])).convert("RGB")
    else:
        raise ValueError(bron)
    _cache[bron] = im
    return im


def _tandmasker(im: Image.Image):
    """Masker van pixels die bij een tand horen op de grijze Woelfel-achtergrond."""
    w, h = im.size
    px = im.load()
    m = bytearray(w * h)
    for y in range(h):
        for x in range(w):
            r, g, b = px[x, y]
            lum = (r + g + b) / 3
            if lum > 165 or (r - b > 22 and lum > 85):
                m[y * w + x] = 1
    return m


def _componenten(m, w, h):
    lab = [0] * (w * h)
    comps = []
    for i0 in range(w * h):
        if not m[i0] or lab[i0]:
            continue
        cid = len(comps) + 1
        q = deque([i0])
        lab[i0] = cid
        n = 0
        sx = sy = 0
        y0, x0 = divmod(i0, w)
        bx0 = bx1 = x0
        by0 = by1 = y0
        while q:
            j = q.popleft()
            n += 1
            jy, jx = divmod(j, w)
            sx += jx
            sy += jy
            if jx < bx0: bx0 = jx
            if jx > bx1: bx1 = jx
            if jy < by0: by0 = jy
            if jy > by1: by1 = jy
            for k in (j + 1 if jx + 1 < w else -1, j - 1 if jx > 0 else -1, j + w if jy + 1 < h else -1, j - w if jy > 0 else -1):
                if k >= 0 and m[k] and not lab[k]:
                    lab[k] = cid
                    q.append(k)
        comps.append(dict(n=n, cx=sx / n, cy=sy / n, bbox=(bx0, by0, bx1, by1)))
    return lab, comps


def auto_crop(im: Image.Image, marge=0.06):
    """Woelfel-app: grootste tandvlek, met marge; tekst, pijlen en kaderlijnen binnen de uitsnede
    worden overschilderd met de achtergrondkleur van die rij. Geeft een nieuwe afbeelding."""
    w, h = im.size
    m = _tandmasker(im)
    lab, comps = _componenten(m, w, h)
    kand = [(c["n"], i) for i, c in enumerate(comps)
            if 0.05 * w < c["cx"] < 0.95 * w and 0.06 * h < c["cy"] < 0.88 * h
            and (c["bbox"][2] - c["bbox"][0]) < 0.85 * w]
    _, ti = max(kand)
    bx0, by0, bx1, by1 = comps[ti]["bbox"]
    mx = int((bx1 - bx0) * marge) + 4
    my = int((by1 - by0) * marge) + 4
    x0, y0, x1, y1 = max(0, bx0 - mx), max(0, by0 - my), min(w, bx1 + mx + 1), min(h, by1 + my + 1)
    uit = im.crop((x0, y0, x1, y1))
    px = uit.load()
    src = im.load()
    tid = ti + 1
    for y in range(y0, y1):
        rij = [src[x, y] for x in range(x0, x1) if not m[y * w + x]]
        if rij:
            rij.sort(key=lambda c: sum(c))
            bg = rij[len(rij) // 2]
        else:
            bg = (90, 90, 90)
        for x in range(x0, x1):
            l = lab[y * w + x]
            if l and l != tid:
                c = comps[l - 1]
                bx = c["bbox"]
                dun = (bx[2] - bx[0]) < 8 or (bx[3] - bx[1]) < 8
                buiten = not (bx0 <= c["cx"] <= bx1 and by0 <= c["cy"] <= by1)
                kader = (bx[2] - bx[0]) > 0.8 * w
                if dun or buiten or kader or c["n"] < 400:
                    px[x - x0, y - y0] = bg
            elif l == tid and y < 0.085 * h:
                r, g, b = src[x, y]
                if (r + g + b) / 3 > 185 and r - b < 20:
                    px[x - x0, y - y0] = bg
    return uit


def snij(bron, crop) -> Image.Image:
    im = laad(bron)
    w, h = im.size
    if crop is None:
        return im.copy()
    if crop == "auto":
        return auto_crop(im)
    if isinstance(crop, dict):
        return isoleer(im, **crop)
    x0, y0, x1, y1 = crop
    return im.crop((int(x0 * w), int(y0 * h), int(x1 * w), int(y1 * h)))


def isoleer(im: Image.Image, box, licht=True, drempel=110, wit=None):
    """Uitsnede `box` (relatief) waarin alleen de tand blijft staan: de grootste vlek plus vlekken die de
    linker- of rechterrand van de uitsnede niet raken. Stukken van buurtanden, tekst en vuil worden
    overgeschilderd met de achtergrondkleur. licht=True: lichte tand op donkere achtergrond (foto);
    licht=False: donkere tekening op wit papier (dan wordt ook het papier boven `wit` puur wit)."""
    w, h = im.size
    x0, y0, x1, y1 = box
    uit = im.crop((int(x0 * w), int(y0 * h), int(x1 * w), int(y1 * h)))
    W, H = uit.size
    px = uit.load()
    m = bytearray(W * H)
    achter = []
    for y in range(H):
        for x in range(W):
            r, g, b = px[x, y]
            lum = (r + g + b) / 3
            if (lum > drempel) if licht else (lum < drempel):
                m[y * W + x] = 1
            elif x % 7 == 0 and y % 7 == 0:
                achter.append((r, g, b))
    lab, comps = _componenten(m, W, H)
    groot = max(range(len(comps)), key=lambda i: comps[i]["n"])
    nmax = comps[groot]["n"]
    hou = set()
    for i, c in enumerate(comps):
        bx = c["bbox"]
        raakt = bx[0] <= 1 or bx[2] >= W - 2
        gb = comps[groot]["bbox"]
        binnen = gb[0] <= bx[0] and gb[1] <= bx[1] and bx[2] <= gb[2] and bx[3] <= gb[3]
        if i == groot or (not raakt and (c["n"] >= 0.02 * nmax or binnen)):
            hou.add(i + 1)
    if licht:
        achter.sort(key=lambda c: sum(c))
        bg = achter[len(achter) // 2] if achter else (0, 0, 0)
    else:
        bg = (255, 255, 255)
    # buren iets ruimer wegwerken (2 px rand)
    weg = bytearray(W * H)
    for i in range(W * H):
        if lab[i] and lab[i] not in hou:
            weg[i] = 1
    for y in range(H):
        for x in range(W):
            i = y * W + x
            if weg[i] or (not m[i] and _buur(weg, W, H, x, y, 2)):
                px[x, y] = bg
            elif not licht and wit is not None and not m[i]:
                r, g, b = px[x, y]
                if (r + g + b) / 3 > wit:
                    px[x, y] = (255, 255, 255)
    return uit


def _buur(weg, W, H, x, y, r):
    for dy in range(-r, r + 1):
        yy = y + dy
        if 0 <= yy < H:
            for dx in range(-r, r + 1):
                xx = x + dx
                if 0 <= xx < W and weg[yy * W + xx]:
                    return True
    return False


def mesiaal(fdi: int, aanzicht: str):
    """Waar de mesiale kant ligt bij de standaardoriëntatie (V: zoals je naar de patiënt kijkt;
    L: van binnenuit; O: vestibulair/buccaal boven, boventand van onder bekeken, ondertand van boven)."""
    q = fdi // 10
    rechts_kw = q in (1, 4, 5, 8)
    boven = q in (1, 2, 5, 6)
    if aanzicht == "V":
        return "rechts" if rechts_kw else "links"
    if aanzicht == "L":
        return "links" if rechts_kw else "rechts"
    if aanzicht == "O":
        if boven:
            return "rechts" if rechts_kw else "links"
        return "links" if rechts_kw else "rechts"
    return None
