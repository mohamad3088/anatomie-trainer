"""Schrijft EXAMENANALYSE_BIOCHEMIE.md uit src/vakken/biochemie/inhoud/examenvragen.json."""
import collections, json, pathlib, re

root = pathlib.Path(__file__).resolve().parents[2]
alle = json.loads((root / "src/vakken/biochemie/inhoud/examenvragen.json").read_text(encoding="utf-8"))
v = [x for x in alle if not x.get("onbruikbaar")]
mc = [x for x in v if len(x["opties"]) >= 2]

LABEL = {"feiten": "Feiten en begrippen", "regulatie": "Regulatie", "rekenen": "Rekenen", "paden": "Metabole paden",
         "experimenten": "Experimenten", "sequenties": "Sequenties en code", "grafieken": "Grafieken en figuren"}
sessies = list(dict.fromkeys(x["sessie"] for x in alle))
hfd = lambda x: int(re.match(r"h(\d+)", x["sectie"]).group(1))
pct = lambda n, t: f"{round(100 * n / t)} %" if t else "-"


def tabel(kop, rijen):
    return ["| " + " | ".join(kop) + " |", "|" + "---|" * len(kop)] + ["| " + " | ".join(map(str, r)) + " |" for r in rijen] + [""]


niet = sum(bool(re.search(r"\b(niet|fout|foute|onjuist|incorrect|behalve)\b", x["tekst"], re.I)) for x in mc)
stel = sum(bool(re.search(r"stelling\s*(I|1)\b", x["tekst"], re.I)) for x in mc)
opties = collections.Counter(len(x["opties"]) for x in mc)

uit = [
    "# Examenanalyse biochemie en moleculaire biologie", "",
    "Automatisch geteld met `python scripts/bio/examenanalyse.py` uit de studentenreconstructies.",
    "De indeling per hoofdstuk en vaardigheid is handmatig toegekend en dus een benadering;",
    "reconstructies zijn onvolledig en soms verkeerd onthouden.", "",
    f"- {len(alle)} vragen uit {len(sessies)} examenzittingen",
    f"- {len(alle) - len(v)} onbruikbaar (te onvolledig), {len(v)} bruikbaar, waarvan {len(mc)} meerkeuze",
    f"- {sum(bool(x.get('teControleren')) for x in v)} bruikbare vragen staan als *te controleren*", "",
    "## Vorm", "",
    f"- Vragen naar wat NIET klopt of fout is (op trefwoord geteld): {niet} ({pct(niet, len(mc))})",
    f"- Twee stellingen I/II (op trefwoord geteld): {stel} ({pct(stel, len(mc))})", "",
]
uit += tabel(["Aantal opties in de reconstructie", "Vragen"], sorted(opties.items()))
uit += ["## Vaardigheid", ""]
per = collections.Counter(x["vaardigheid"] for x in v)
uit += tabel(["Vaardigheid", "Vragen", "Aandeel"], [[LABEL[k], n, pct(n, len(v))] for k, n in per.most_common()])
uit += ["## Hoofdstuk", ""]
h = collections.Counter(hfd(x) for x in v)
bio = sum(n for k, n in h.items() if k <= 10)
uit += [f"Biochemie (H1–H10): {pct(bio, len(v))}. Moleculaire biologie (H16–H25): {pct(len(v) - bio, len(v))}.", ""]
uit += ["Let op: de opdracht ging uit van ongeveer half biochemie en half moleculaire biologie, en zo staat de",
        "simulatie standaard ingesteld. Deze telling wijst eerder op 1/3 – 2/3; je kunt dat bij *Verdeling aanpassen* veranderen.", ""]
uit += tabel(["Hoofdstuk", "Vragen", "Aandeel"], [[f"H{k}", n, pct(n, len(v))] for k, n in sorted(h.items())])
uit += ["## Per zitting (bruikbare vragen)", ""]
uit += tabel(["Zitting", "Totaal", "Biochemie", "Rekenen", "Regulatie", "Te controleren"], [
    [s, len(r), sum(hfd(x) <= 10 for x in r), sum(x["vaardigheid"] == "rekenen" for x in r),
     sum(x["vaardigheid"] == "regulatie" for x in r), sum(bool(x.get("teControleren")) for x in r)]
    for s in sessies for r in [[x for x in v if x["sessie"] == s]]])
(root / "EXAMENANALYSE_BIOCHEMIE.md").write_text("\n".join(uit), encoding="utf-8")
print("EXAMENANALYSE_BIOCHEMIE.md geschreven")
