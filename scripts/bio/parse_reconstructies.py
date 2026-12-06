"""Zet bronnen/biochemie/RECONSTRUCTIES_BCMB.txt om naar vragen (zonder antwoorden).
Uitvoer: bronnen/biochemie/vragen_ruw.json (niet in git).  Antwoorden staan in scripts/bio/sleutel/*.txt."""
import json, re, sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
root = Path(__file__).resolve().parents[2]
lijnen = (root / "bronnen/biochemie/RECONSTRUCTIES_BCMB.txt").read_text(encoding="utf-8-sig").splitlines()

# (code, label, eerste regel, laatste regel)
SESSIES = [
    ("2526aug", "2025-2026 augustus", 4, 274),
    ("2526jan1", "2025-2026 januari (moment 1)", 276, 645),
    ("2526jan2", "2025-2026 januari (moment 2)", 647, 984),
    ("2425aug", "2024-2025 augustus", 986, 1224),
    ("2425jan", "2024-2025 januari", 1226, 1503),
    ("2324aug", "2023-2024 augustus", 1505, 1711),
    ("2324jan", "2023-2024 januari", 1713, 2095),
]
VRAAG = re.compile(r"^\s*(?:\d\.\s*-?\s*)?Vraag\s*(\d+)\s*[:.)]?\s*(.*)$", re.I)
OPTIE = re.compile(r"^\s*(?:(\d{1,2})\s*[.)]|([a-eA-E])\s*[.)])(?!\d)\s*(?:-\s+)?(.*)$")

uit = []
for code, label, a, b in SESSIES:
    huidige = None
    for regel in lijnen[a - 1 : b]:
        m = VRAAG.match(regel)
        if m:
            # "4. Vraag 5: ..." = lege optie gevolgd door de volgende vraag
            huidige = {"sessie": code, "label": label, "nr": int(m[1]), "tekst": [m[2].strip()], "opties": []}
            uit.append(huidige)
            continue
        if not huidige or not regel.strip():
            continue
        o = OPTIE.match(regel)
        if o:
            huidige["opties"].append(o[3].strip())
        elif huidige["opties"] and regel.startswith("   "):
            huidige["opties"][-1] += " " + regel.strip()
        elif huidige["opties"]:
            huidige.setdefault("na", []).append(regel.strip())
        else:
            huidige["tekst"].append(regel.strip())
for q in uit:
    q["tekst"] = "\n".join(t for t in q["tekst"] if t)
    q["id"] = f"{q['sessie']}-{q['nr']}"
    while q["opties"] and not q["opties"][-1].strip(" -?…."):
        q["opties"].pop()
(root / "bronnen/biochemie/vragen_ruw.json").write_text(json.dumps(uit, ensure_ascii=False, indent=1), encoding="utf-8")

with open(root / "bronnen/biochemie/vragen_ruw.txt", "w", encoding="utf-8") as f:
    for q in uit:
        f.write(f"\n@{q['id']}  {q['tekst']}\n")
        for i, o in enumerate(q["opties"], 1):
            f.write(f"  {i}) {o}\n")
        for n in q.get("na", []):
            f.write(f"  NA: {n}\n")
from collections import Counter
print(len(uit), Counter(q["sessie"] for q in uit))
print("opties:", Counter(len(q["opties"]) for q in uit))
ids = [q["id"] for q in uit]
print("dubbel:", [i for i, n in Counter(ids).items() if n > 1])
