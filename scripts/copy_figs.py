"""Kopieert figuren fX_Y.* van een hoofdstuk naar public/figs/ en schrijft public/figs/index.json (nr -> dia)."""
import sys, shutil, json, pathlib, re
bron = pathlib.Path(__file__).resolve().parents[2] / "histologie en anatomie 1" / "anatomie" / "_werk"
doel = pathlib.Path(__file__).resolve().parents[1] / "public" / "figs"
doel.mkdir(parents=True, exist_ok=True)
hoofdstukken = sys.argv[1:] or ["8"]
idx = {}
for lijn in (bron / "figmap.txt").read_text(encoding="utf-8").splitlines():
    nr, _, rest = lijn.partition("|")
    idx[nr] = rest
n = 0
for f in sorted((bron / "figs").iterdir()):
    m = re.match(r"f(\d+)_(\d+)\.", f.name)
    if m and m.group(1) in hoofdstukken:
        shutil.copy2(f, doel / f.name); n += 1
(doel / "index.json").write_text(json.dumps({k: v for k, v in idx.items() if k.split(".")[0] in hoofdstukken}, indent=1), encoding="utf-8")
print(n, "figuren gekopieerd")
