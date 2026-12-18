"""Zoekt in de TOL_xx-tekeningen de grijze/zwarte kaderlijnen (lange rechte lijnen) en de stippellijnen.
Gebruik: python -I tol_lijnen.py <TOL.jpg>   (print relatieve coördinaten)"""
import sys
from PIL import Image

im = Image.open(sys.argv[1]).convert("RGB")
W, H = im.size
px = im.load()


def donker(x, y):
    r, g, b = px[x, y]
    return max(r, g, b) < 140 and max(r, g, b) - min(r, g, b) < 40


def runs(seq):
    out, start = [], None
    for i, v in enumerate(seq + [False]):
        if v and start is None:
            start = i
        elif not v and start is not None:
            out.append((start, i - 1))
            start = None
    return out


vert = []
for x in range(W):
    col = [donker(x, y) for y in range(H)]
    for a, b in runs(col):
        if b - a > 0.12 * H:
            vert.append((x, a, b))
hor = []
dash = []
for y in range(H):
    row = [donker(x, y) for x in range(W)]
    rs = runs(row)
    for a, b in rs:
        if b - a > 60:
            hor.append((y, a, b))
    korte = [r for r in rs if 2 <= r[1] - r[0] <= 14]
    if len(korte) >= 8:
        dash.append((y, korte[0][0], korte[-1][1], len(korte)))


def groepeer(lijst, sleutel=0):
    g = []
    for item in lijst:
        if g and item[sleutel] - g[-1][-1][sleutel] <= 2 and abs(item[1] - g[-1][-1][1]) < 30:
            g[-1].append(item)
        else:
            g.append([item])
    return g


print(W, H)
for grp in groepeer(vert):
    xs = [i[0] for i in grp]
    print(f"V x={sum(xs)/len(xs)/W:.4f} y={grp[0][1]/H:.4f}-{grp[0][2]/H:.4f}")
for grp in groepeer(hor):
    ys = [i[0] for i in grp]
    print(f"H y={sum(ys)/len(ys)/H:.4f} x={grp[0][1]/W:.4f}-{grp[0][2]/W:.4f}")
for grp in groepeer(dash):
    ys = [i[0] for i in grp]
    print(f"S y={sum(ys)/len(ys)/H:.4f} x={min(i[1] for i in grp)/W:.4f}-{max(i[2] for i in grp)/W:.4f} n={grp[0][3]}")
