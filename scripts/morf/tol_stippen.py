"""Vindt paarse (en rode) stippen en de grootste paarse/rode vlekken in TOL_xx-tekeningen; print relatieve centra."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
import beeldlib as bl

for pad in sys.argv[1:]:
    im = Image.open(pad).convert("RGB")
    W, H = im.size
    px = im.load()
    for naam, test in (("paars", lambda r, g, b: r > 120 and b > 150 and g < 120 and r - g > 50),
                       ("rood", lambda r, g, b: r > 170 and g < 90 and b < 110)):
        m = bytearray(W * H)
        for y in range(H):
            for x in range(W):
                if test(*px[x, y]):
                    m[y * W + x] = 1
        _, comps = bl._componenten(m, W, H)
        uit = []
        for c in comps:
            bx = c["bbox"]
            bw, bh = bx[2] - bx[0] + 1, bx[3] - bx[1] + 1
            if c["n"] >= 12:
                uit.append(f"({c['cx']/W:.3f},{c['cy']/H:.3f}) n={c['n']} {bw}x{bh}")
        print(os.path.basename(pad), naam, "; ".join(uit))
