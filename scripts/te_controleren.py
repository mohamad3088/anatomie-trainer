"""Genereert TE_CONTROLEREN.md uit alle src/content/H*.json (structuren met teControleren + figuren met geschatte labelposities)."""
import json, pathlib
root = pathlib.Path(__file__).resolve().parents[1]
regels = ["# Te controleren", "", "Automatisch gegenereerd door `python scripts/te_controleren.py`. Verwijder de markering `teControleren` in de labeleditor/inhoudsoverzicht of in de JSON zodra je iets hebt nagekeken.", ""]
for f in sorted((root / "src" / "content").glob("H*.json"), key=lambda p: (len(p.stem), p.stem)):
    d = json.loads(f.read_text(encoding="utf-8"))
    tc = [s for s in d["structuren"] if s.get("teControleren")]
    geschat = [x for x in d["figuren"] if x.get("labelsGeschat")]
    regels += [f"## {d['hoofdstuk']} — {d['titel']}", ""]
    regels += [f"### Structuren met twijfel ({len(tc)})", ""]
    for s in tc:
        regels.append(f"- **{s['naam']}** (`{s['id']}`, {s['type']}) — bron: {s['bron']}")
    regels += ["", f"### Figuren waarvan de labelposities visueel geschat zijn ({len(geschat)})", "",
               "Controleer ze in de labeleditor (`/editor`, vink ‘Posities nagekeken’ aan).", ""]
    for x in geschat:
        regels.append(f"- {x['titel']} (`{x['id']}`, {len(x['labels'])} labels) — {x['bron']}")
    regels.append("")
import sys
sys.path.insert(0, str(root / "scripts" / "bio"))
from te_controleren_bio import regels as bio_regels
regels += bio_regels(root)
# het celbiologiedeel komt rechtstreeks uit de code van de app
import subprocess
cel = subprocess.run(["node", "scripts/cel/rapporten.mjs", "--te-controleren"], cwd=root, capture_output=True, encoding="utf-8", check=True)
regels += ["", *cel.stdout.rstrip().splitlines()]
histo = subprocess.run(["node", "scripts/histo/rapporten.mjs", "--te-controleren"], cwd=root, capture_output=True, encoding="utf-8", check=True)
regels += ["", *histo.stdout.rstrip().splitlines()]
psy = subprocess.run(["node", "scripts/psy/rapporten.mjs", "--te-controleren"], cwd=root, capture_output=True, encoding="utf-8", check=True)
regels += ["", *psy.stdout.rstrip().splitlines()]
nefro = subprocess.run(["node", "scripts/nefro/rapporten.mjs", "--te-controleren"], cwd=root, capture_output=True, encoding="utf-8", check=True)
regels += ["", *nefro.stdout.rstrip().splitlines()]
adem = subprocess.run(["node", "scripts/adem/rapporten.mjs", "--te-controleren"], cwd=root, capture_output=True, encoding="utf-8", check=True)
regels += ["", *adem.stdout.rstrip().splitlines()]
biostat = subprocess.run(["node", "scripts/biostat/rapporten.mjs", "--te-controleren"], cwd=root, capture_output=True, encoding="utf-8", check=True)
regels += ["", *biostat.stdout.rstrip().splitlines()]
onco = subprocess.run(["node", "scripts/onco/rapporten.mjs", "--te-controleren"], cwd=root, capture_output=True, encoding="utf-8", check=True)
regels += ["", *onco.stdout.rstrip().splitlines()]
# twijfels van de vragenmakers (blijven in de bronmap staan)
for f in sorted((root.parent / "3e bachelor" / "Oncologie" / "vragen").glob("TE_CONTROLEREN_*.md")):
    regels += ["", f"### Vragenmaker: {f.stem.replace('TE_CONTROLEREN_', '')}", "", *f.read_text(encoding="utf-8").splitlines()]
epi = subprocess.run(["node", "scripts/epi/rapporten.mjs", "--te-controleren"], cwd=root, capture_output=True, encoding="utf-8", check=True)
regels += ["", *epi.stdout.rstrip().splitlines()]
for f in sorted((root.parent / "3e bachelor" / "Epidemiologie" / "vragen").glob("TE_CONTROLEREN_*.md")):
    regels += ["", f"### Vragenmaker epidemiologie: {f.stem.replace('TE_CONTROLEREN_', '')}", "", *f.read_text(encoding="utf-8").splitlines()]
zorg = subprocess.run(["node", "scripts/zorg/rapporten.mjs", "--te-controleren"], cwd=root, capture_output=True, encoding="utf-8", check=True)
regels += ["", *zorg.stdout.rstrip().splitlines()]
for f in sorted((root.parent / "3e bachelor" / "inleiding tot de anesthesiologie, heelkunde en intensieve geneeskunde" / "vragen").glob("TE_CONTROLEREN_*.md")):
    regels += ["", f"### Vragenmaker zorgtraject: {f.stem.replace('TE_CONTROLEREN_', '')}", "", *f.read_text(encoding="utf-8").splitlines()]
thk = subprocess.run(["node", "scripts/thk/rapporten.mjs", "--te-controleren"], cwd=root, capture_output=True, encoding="utf-8", check=True)
regels += ["", *thk.stdout.rstrip().splitlines()]
thkbio = subprocess.run(["node", "scripts/thkbio/rapporten.mjs", "--te-controleren"], cwd=root, capture_output=True, encoding="utf-8", check=True)
regels += ["", *thkbio.stdout.rstrip().splitlines()]
morf = subprocess.run(["python", "scripts/morf/te_controleren.py"], cwd=root, capture_output=True, encoding="utf-8", check=True)
regels += ["", *morf.stdout.rstrip().splitlines()]
pmz = subprocess.run(["node", "scripts/pmz/rapporten.mjs", "--te-controleren"], cwd=root, capture_output=True, encoding="utf-8", check=True)
regels += ["", *pmz.stdout.rstrip().splitlines()]
chem = subprocess.run(["node", "scripts/chem/rapporten.mjs", "--te-controleren"], cwd=root, capture_output=True, encoding="utf-8", check=True)
regels += ["", *chem.stdout.rstrip().splitlines()]
biofys = subprocess.run(["node", "scripts/biofys/rapporten.mjs", "--te-controleren"], cwd=root, capture_output=True, encoding="utf-8", check=True)
regels += ["", *biofys.stdout.rstrip().splitlines()]
bloed = subprocess.run(["node", "scripts/bloed/rapporten.mjs", "--te-controleren"], cwd=root, capture_output=True, encoding="utf-8", check=True)
regels += ["", *bloed.stdout.rstrip().splitlines()]
for f in sorted((root.parent / "2e bachelor" / "MFP bloedsomloop" / "vragen").glob("TE_CONTROLEREN_*.md")):
    regels += ["", f"### Vragenmaker bloedsomloop: {f.stem.replace('TE_CONTROLEREN_', '')}", "", *f.read_text(encoding="utf-8").splitlines()]
(root / "TE_CONTROLEREN.md").write_text("\n".join(regels), encoding="utf-8")
print("TE_CONTROLEREN.md geschreven")
