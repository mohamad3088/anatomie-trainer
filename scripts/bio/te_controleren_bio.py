"""Het biochemiedeel van TE_CONTROLEREN.md (aangeroepen door scripts/te_controleren.py)."""
import json, pathlib

ALGEMEEN = [
    "Geen officiële antwoordsleutel: alle antwoorden zijn uitgewerkt met de samenvatting.",
    "ATP bij vetzuurafbraak: de formule uit de werkzitting (8,5n − 6) telt de activering anders dan de ‘twee fosfoanhydridebindingen’ uit de tekst. Kijk na welke telling op het examen verwacht wordt.",
    "De standaard examendatum (18 januari 2027) en de duur van 120 minuten zijn gokken. Pas ze aan in de app.",
    "De namen van de tussenproducten van de β-oxidatie op de padkaart zijn beschrijvend.",
    "De stellingen en oorzaak-gevolgketens zijn door Claude uit de samenvatting afgeleid, niet door een docent nagekeken.",
]


def regels(root: pathlib.Path) -> list[str]:
    alle = json.loads((root / "src/vakken/biochemie/inhoud/examenvragen.json").read_text(encoding="utf-8"))
    twijfel = [x for x in alle if x.get("teControleren") and not x.get("onbruikbaar")]
    weg = [x for x in alle if x.get("onbruikbaar")]
    uit = ["# Biochemie", "", "## Algemeen", ""] + [f"- {a}" for a in ALGEMEEN]
    for titel, lijst in [("Examenvragen met twijfel", twijfel), ("Niet gebruikte examenvragen (te onvolledig)", weg)]:
        uit += ["", f"## {titel} ({len(lijst)})", ""]
        for x in lijst:
            reden = x.get("teControleren")
            tekst = " ".join(x["tekst"].split())[:140]
            uit.append(f"- `{x['id']}` {tekst}" + (f" — *{reden}*" if isinstance(reden, str) else ""))
    return uit + [""]
