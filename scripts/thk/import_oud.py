"""Oude examenvragen voor Ontleedkunde THK: de genummerde vragen 1–60 uit Z2 (met antwoord en uitleg) → inhoud/oud.json.
Bron (alleen lezen): ../tandheelkunde/Ontleedkunde/_bron_samenvatting/Z2_oefenvragen.md (zelf gebaseerd op Apollonia).
Gebruik: python -I -X utf8 scripts/thk/import_oud.py
"""
import json, re, sys
from pathlib import Path

WORTEL = Path(__file__).resolve().parents[2]
Z2 = WORTEL.parent / "tandheelkunde" / "Ontleedkunde" / "_bron_samenvatting" / "Z2_oefenvragen.md"
UIT = WORTEL / "src" / "vakken" / "ontleedkunde-thk" / "inhoud" / "oud.json"
DEEL = {"A": ("2025–2026", True), "B": ("2024–2025", True), "C": ("2023–2024", True), "D": ("extra", False)}

vragen, deel, kop = [], None, ""
huidig = None
for regel in Z2.read_text(encoding="utf-8").splitlines():
    m = re.match(r"^### Deel ([A-D])", regel)
    if m:
        deel = m.group(1); continue
    m = re.match(r"^#### (.+)", regel)
    if m:
        kop = m.group(1).strip(); huidig = None; continue
    m2 = re.match(r"^\*\*(\d+)\.\s*(.+?):\*\*\s*(.+)$", regel)  # "**30. Benoemen:** lijst" (vraag en antwoord op één regel)
    if m2 and deel:
        vragen.append({"id": f"z2-{int(m2.group(1)):02d}", "nr": int(m2.group(1)), "deel": deel, "jaar": DEEL[deel][0], "echt": DEEL[deel][1],
                       "onderwerp": kop, "vraag": m2.group(2).strip() + " (lijst van gevraagde structuren)", "antwoord": m2.group(3).strip()})
        huidig = None; continue
    m = re.match(r"^\*\*(\d+)\.\s*(.+?)\*\*\s*$", regel)
    if m and deel:
        huidig = {"id": f"z2-{int(m.group(1)):02d}", "nr": int(m.group(1)), "deel": deel, "jaar": DEEL[deel][0], "echt": DEEL[deel][1],
                  "onderwerp": kop, "vraag": m.group(2).strip(), "antwoord": ""}
        vragen.append(huidig); continue
    if huidig and regel.strip() and not regel.startswith("#"):
        huidig["antwoord"] = (huidig["antwoord"] + "\n" + regel).strip()
    elif huidig and not regel.strip() and huidig["antwoord"]:
        huidig = None

nrs = [v["nr"] for v in vragen]
if nrs != list(range(1, len(nrs) + 1)) or len(nrs) < 60:
    print("nummering klopt niet:", nrs); sys.exit(1)
leeg = [v["id"] for v in vragen if not v["antwoord"]]
if leeg:
    print("zonder antwoord:", leeg); sys.exit(1)
UIT.write_text(json.dumps({"vragen": vragen}, ensure_ascii=False, indent=1), encoding="utf-8")
print(len(vragen), "vragen;", {d: sum(v["deel"] == d for v in vragen) for d in DEEL})
