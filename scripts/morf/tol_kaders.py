"""Leidt per TOL_xx de kaders af uit de lange verticale kaderlijnen (paren van links naar rechts)."""
import sys, subprocess, os
from PIL import Image
import importlib.util

def kaders(pad):
    out = subprocess.run([sys.executable, "-I", os.path.join(os.path.dirname(os.path.abspath(__file__)), "tol_lijnen.py"), pad],
                         capture_output=True, text=True).stdout.splitlines()
    vs = []
    for l in out:
        if l.startswith("V "):
            x = float(l.split("x=")[1].split()[0]); y0, y1 = map(float, l.split("y=")[1].split("-"))
            vs.append((x, y0, y1))
    cl = []
    for x, y0, y1 in sorted(vs):
        if cl and x - cl[-1][0] < 0.004:
            c = cl[-1]; cl[-1] = (c[0], min(c[1], y0), max(c[2], y1))
        else:
            cl.append((x, y0, y1))
    return cl

if __name__ == "__main__":
    for p in sys.argv[1:]:
        print(os.path.basename(p), [tuple(round(v, 4) for v in c) for c in kaders(p)])
