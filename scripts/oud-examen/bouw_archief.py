"""Schrijft het oude-vragenarchief van de site: src/vakken/archief/data/<vak>.json + meta.json.

Bron: de geëxtraheerde examenvragen van de oud examen analyse (../recyclage voor geneeskunde, alleen het nieuwe curriculum;
../recyclage_thk voor tandheelkunde, 2020-2021 en later). Dezelfde vraag over de jaren heen (oordeel "letterlijk" in
work/<vak>_letterlijk.json) wordt één item met al haar versies. Antwoord en uitleg komen uit ../archief_werk/uitleg/*.json
(geschreven per taak, zie ../archief_werk/INSTRUCTIES.md); ontbreekt de uitleg, dan staat het antwoord op onzeker.

Gebruik: python -I -X utf8 scripts/oud-examen/bouw_archief.py
"""
import json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from archief_clusters import VAKKEN, W, bouw  # noqa: E402

SITE = pathlib.Path(__file__).resolve().parents[2]
UIT = SITE/"src"/"vakken"/"archief"/"data"
BRON = {
    "geneeskunde": "studentenreconstructies van de examens, nieuw curriculum",
    "tandheelkunde": "studentenreconstructies van Apollonia Leuven, 2020-2021 tot 2025-2026",
}

def uitleg():
    alles = {}
    for f in sorted((W/"uitleg").glob("*.json")):
        try:
            alles.update(json.loads(f.read_text(encoding="utf8")))
        except Exception as e:  # noqa: BLE001
            print("  ! kan", f.name, "niet lezen:", e)
    return alles

def tekst(x):
    return x.strip() if isinstance(x, str) else ""

def main():
    UIT.mkdir(parents=True, exist_ok=True)
    u = uitleg()
    meta = {}
    for aid in VAKKEN:
        d = bouw(aid)
        vragen, zonder = [], 0
        for c in d["clusters"]:
            e = u.get(c["id"]) or {}
            heeft_bron = any(v["antwoord"] for v in c["versies"])
            if not e: zonder += 1
            vragen.append({
                "id": c["id"], "type": c["type"], "partim": c["partim"], "concept": c["concept"], "niveau": c["niveau"],
                "keer": c["keer"], "conceptKeer": max(c["conceptKeer"], c["keer"]), "laatst": c["laatst"],
                "versies": [{k: v for k, v in w.items() if v or k in ("bron", "vraag", "opties", "antwoord")} for w in c["versies"]],
                "juist": tekst(e.get("juist")),
                "onzeker": bool(e.get("onzeker", True)) or not heeft_bron and not e,
                "waarom": tekst(e.get("waarom")),
                "fout": [tekst(f) for f in e.get("fout", []) if tekst(f)],
            })
        naam = d["naam"] or aid
        (UIT/f"{aid}.json").write_text(json.dumps({"vak": aid, "naam": naam, "opleiding": d["opleiding"], "bron": BRON[d["opleiding"]], "vragen": vragen}, ensure_ascii=False, separators=(",", ":")), encoding="utf8")
        meta[aid] = {"vragen": len(vragen), "versies": sum(len(v["versies"]) for v in vragen), "klassiekers": sum(v["keer"] > 1 for v in vragen), "naam": naam, "bron": BRON[d["opleiding"]]}
        print(f"{aid:16} {len(vragen):4} vragen, {meta[aid]['klassiekers']:3} klassiekers, {sum(v['onzeker'] for v in vragen):4} onzeker, {zonder:4} zonder uitleg")
    (UIT/"meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=1), encoding="utf8")

if __name__ == "__main__":
    main()
