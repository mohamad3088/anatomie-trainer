"""Voegt figuren (met geschatte labels en maskers) toe aan een hoofdstuk-JSON. Idempotent op figuur-id.
Gebruik: from figpatch import voeg_toe; voeg_toe("H2", [ (id, bestand, titel, bron, labels, maskers), ... ])"""
import json, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
def voeg_toe(h, figs):
    p = ROOT / "src" / "content" / f"{h}.json"
    d = json.loads(p.read_text(encoding="utf-8"))
    ids = {s["id"] for s in d["structuren"]}
    huidig = {f["id"]: f for f in d.get("figuren", [])}
    for id_, best, titel, bron, labels, maskers in figs:
        for a, x, y in labels:
            assert a in ids, f"{h}: onbekende structuur {a}"
            assert 0 <= x <= 1 and 0 <= y <= 1
        huidig[id_] = {"id": id_, "bestand": best, "titel": titel, "bron": bron, "hoofdstuk": h,
                       "labels": [{"structuurId": a, "x": x, "y": y} for a, x, y in labels],
                       "maskers": [{"x": a, "y": b, "w": c, "h": e} for a, b, c, e in maskers],
                       "labelsGeschat": True}
    d["figuren"] = list(huidig.values())
    p.write_text(json.dumps(d, ensure_ascii=False, indent=2), encoding="utf-8")
    print(h, len(d["figuren"]), "figuren")
