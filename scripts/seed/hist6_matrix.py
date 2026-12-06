"""Aanvulling: territoriale en interterritoriale matrix (kwam op het examen van jan 2026). Idempotent."""
import json, pathlib
p = pathlib.Path(__file__).resolve().parents[2] / "src" / "content" / "Hist6.json"
d = json.loads(p.read_text(encoding="utf-8"))
bron = "samenvatting Histologie H6 kraakbeen (groei)"
nieuw = [
 {"id": "weefsel-territoriale-matrix", "naam": "territoriale matrix", "type": "weefsel", "hoofdstuk": "Hist6", "prof": "Histologie",
  "eigenschappen": {"inhoud": "De matrix vlak rond een isogene groep van chondrocyten: de jongste matrix."}, "bron": bron,
  "verwar": ["weefsel-interterritoriale-matrix"], "synoniemen": ["territoriaal matrix"]},
 {"id": "weefsel-interterritoriale-matrix", "naam": "interterritoriale matrix", "type": "weefsel", "hoofdstuk": "Hist6", "prof": "Histologie",
  "eigenschappen": {"inhoud": "De matrix verder weg van de isogene groepen, tussen de territoria: de oudere matrix."}, "bron": bron,
  "verwar": ["weefsel-territoriale-matrix"], "synoniemen": ["interterritoriaal matrix"]},
]
ids = {s["id"] for s in d["structuren"]}
for n in nieuw:
    if n["id"] not in ids: d["structuren"].append(n)
p.write_text(json.dumps(d, ensure_ascii=False, indent=2), encoding="utf-8")
print("Hist6", len(d["structuren"]), "structuren")
