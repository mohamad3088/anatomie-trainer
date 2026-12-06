"""Druk de geëxtraheerde samenvatting af als leesbare tekst, met blok-id's.  python scripts/bio/dump.py H9 H10"""
import json, sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
d = json.loads((Path(__file__).resolve().parents[2] / "src/vakken/biochemie/inhoud/samenvatting.json").read_text(encoding="utf-8"))
for h in d["hoofdstukken"]:
    if sys.argv[1:] and h["id"] not in sys.argv[1:]:
        continue
    print(f"\n######## {h['id']} {h['titel']}")
    for s in h["secties"]:
        print(f"\n=== [{s['id']}] {s['titel']}")
        for i, b in enumerate(s["blokken"]):
            t = b["t"]
            if t in ("ul", "ol"):
                print(f"{i} {t}:")
                for x in b["items"]:
                    print("   -", x)
            elif t == "tabel":
                print(f"{i} TABEL:")
                for r in b["rijen"]:
                    print("   |", " | ".join(r))
            elif t == "figuur":
                print(f"{i} FIG {b['id']} {b['bijschrift']}")
            elif t == "callout":
                print(f"{i} <{b['soort']}> {b['tekst']}")
            elif t == "kop4":
                print(f"{i} #### {b['tekst']}")
            else:
                print(f"{i} {b['tekst']}")
