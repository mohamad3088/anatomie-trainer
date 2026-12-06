"""Voeg de geparste reconstructies (bronnen/, niet in git) samen met de antwoordsleutel.
Uitvoer: src/vakken/biochemie/inhoud/examenvragen.json
Gebruik:  python scripts/bio/parse_reconstructies.py && python scripts/bio/bouw_examenvragen.py"""
import json, re, sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
root = Path(__file__).resolve().parents[2]
ruw = {q["id"]: q for q in json.loads((root / "bronnen/biochemie/vragen_ruw.json").read_text(encoding="utf-8"))}

# opties die losse opmerkingen van studenten bevatten
SCHOON = [r"\s*⇒\s*deze", r"\s*\(was dit het antwoord ongeveer\?\)", r"\s*\(ofzo iets toch\)", r"\s*\(heel vaag[^)]*\)",
          r"\s*ofzoiets\??", r"\s*ofzo\b\??", r"\s*fzo\?", r"\s*\(\?, kon ook[^)]*\)", r"^-\s*", r"\s*\?$"]

def schoon(o: str) -> str:
    for p in SCHOON:
        o = re.sub(p, "", o, flags=re.I)
    return o.strip()

uit, gezien, fouten = [], set(), []
for pad in sorted((root / "scripts/bio/sleutel").glob("*.txt")):
    for regel in pad.read_text(encoding="utf-8").splitlines():
        if not regel.strip() or regel.startswith("#"):
            continue
        d = [x.strip() for x in regel.split("|")] + [""] * 4
        vid, sectie, vaardigheid, antw, uitleg, check, tekst, opties = d[:8]
        if vid not in ruw:
            fouten.append(f"onbekend id {vid}"); continue
        gezien.add(vid)
        q = ruw[vid]
        v = {
            "id": vid, "sessie": q["label"], "nr": q["nr"], "sectie": sectie, "vaardigheid": vaardigheid,
            "tekst": tekst or q["tekst"],
            "opties": opties.split(";;") if opties else [schoon(o) for o in q["opties"]],
            "juist": [], "uitleg": uitleg,
        }
        if check:
            v["teControleren"] = check
        if antw == "x":
            v["onbruikbaar"] = True
            v["opties"] = []
            v["tekst"] = tekst or q["tekst"] or "(vraag niet gereconstrueerd)"
        elif antw == "k":
            v["opties"] = []
        else:
            v["juist"] = [int(a) - 1 for a in antw.split(",")]
            if len(v["opties"]) < 2 or any(j >= len(v["opties"]) for j in v["juist"]):
                fouten.append(f"{vid}: antwoord {antw} past niet bij {len(v['opties'])} opties: {v['opties']}")
        uit.append(v)

for vid in ruw:
    if vid not in gezien:
        fouten.append(f"geen sleutel voor {vid}")
volgorde = {i: n for n, i in enumerate(ruw)}
uit.sort(key=lambda v: volgorde[v["id"]])
(root / "src/vakken/biochemie/inhoud/examenvragen.json").write_text(json.dumps(uit, ensure_ascii=False, indent=1), encoding="utf-8")
print(f"{len(uit)} vragen: {sum(1 for v in uit if v['juist'])} meerkeuze, "
      f"{sum(1 for v in uit if not v['juist'] and not v.get('onbruikbaar'))} open, "
      f"{sum(1 for v in uit if v.get('onbruikbaar'))} onbruikbaar, {sum(1 for v in uit if v.get('teControleren'))} te controleren")
for f in fouten:
    print("FOUT:", f)
