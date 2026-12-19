"""Zet de samenvatting MFP bloed en bloedsomloop (Markdown, 2e bachelor) om naar gestructureerde JSON + figuren.

Gebaseerd op scripts/biofys/extract_samenvatting.py (zelfde blokken: p, kop4, ul/ol, tabel, formule, figuur, callout;
herkomstmarkeringen in `m`/`im`). Verschillen:
- Sectie-id's volgen EXACT de regel van `../2e bachelor/MFP bloedsomloop/vragen/_scripts/secties.py` (de vragenbank
  gebruikt die id's, zie vragen/SECTIES.json): elke ### en elke #### is een sectie, ook een ###-kop zonder eigen tekst
  (dan `blokken: []`; Lezen toont er de subsecties). Tekst vóór de eerste ### wordt de sectie `bl<H>-inleiding`.
- `slug()` hieronder is een letterlijke kopie van secties.py: nooit aanpassen zonder de vragenbank mee te nemen.
- Op het einde: elk woord van de bron staat in de JSON (woordelijk overgenomen), elke id uit SECTIES.json bestaat,
  alle figuren bestaan. Anders stopt het script met een fout.
De bron wordt alleen gelezen. Gebruik (vanuit de map van de site):  python scripts/bloed/extract_samenvatting.py
"""
import json, re, shutil, sys, unicodedata
from collections import Counter
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
WORTEL = Path(__file__).resolve().parents[2]
VAKMAP = WORTEL.parent / "2e bachelor" / "MFP bloedsomloop"
BRON = VAKMAP / "_bron_samenvatting"
SECTIES_JSON = VAKMAP / "vragen" / "SECTIES.json"
UIT = WORTEL / "src" / "vakken" / "bloedsomloop" / "inhoud" / "samenvatting.json"
FIGS = WORTEL / "public" / "figs-bloed"
CODE = "bl"

# herkomstmarkeringen (LEESMIJ.md) en de labels van de oude examenvragen in Z2; een toevoeging mag volgen: *(kennisclip 3.06)*
SLEUTELS = ["les", "dia", "werkzitting", "kennisclip", "cursus", "proefexamen", "aanvulling", "ter info", "te lezen bij interesse",
            "oude examens", "fysiologie", "morfologie", "hematologie", "biofysica"]
MARKER = re.compile(r"\*\(((?:" + "|".join(re.escape(k) for k in SLEUTELS) + r")\b[^()*\n]*)\)\*")


def slug(kop):
    """Letterlijk uit vragen/_scripts/secties.py."""
    k = re.sub(r'\*\([^)]*\)\*', '', kop)
    k = k.replace('*', '').strip().lower()
    k = unicodedata.normalize('NFKD', k).encode('ascii', 'ignore').decode()
    k = re.sub(r'[^a-z0-9]+', '-', k).strip('-')
    return k[:48].strip('-')


def markers(t: str):
    uit = set()
    for m in MARKER.findall(t):
        for k in SLEUTELS:
            if re.match(re.escape(k) + r"\b", m):
                uit.add(k.lower().replace(" ", "-"))
    return sorted(uit)


def metm(b: dict, tekst: str):
    m = markers(tekst)
    if m:
        b["m"] = m
    return b


LIJST = re.compile(r"^(\s*)([-*]|\d+\.)\s+(.*)$")


def lees_blokken(regels):
    blokken, i, bijschrift = [], 0, None
    n = len(regels)
    while i < n:
        r = regels[i]
        s = r.strip()
        if not s:
            i += 1
            continue
        if s.startswith("```"):
            taal = s[3:].strip()
            buf = []
            i += 1
            while not regels[i].strip().startswith("```"):
                buf.append(regels[i])
                i += 1
            i += 1
            blokken.append({"t": "formule", "tekst": "\n".join(buf).strip(), "tex": taal == "latex"})
            continue
        if re.match(r"!\[.*?\]\(figuren/(.+?)\)", s):
            # een of meer figuren na elkaar, daarna eventueel een *Bron: ...*-regel voor de hele groep
            groep = []
            while i < n:
                if not regels[i].strip():
                    i += 1
                    continue
                m = re.match(r"!\[.*?\]\(figuren/(.+?)\)", regels[i].strip())
                if not m:
                    break
                groep.append(m.group(1))
                i += 1
            bron = ""
            j = i
            while j < n and not regels[j].strip():
                j += 1
            if j < n and regels[j].strip().startswith("*Bron:"):
                bron = regels[j].strip().strip("*")
                i = j + 1
            for bestand in groep:
                blokken.append({"t": "figuur", "bestand": bestand, "bijschrift": bijschrift or "", "bron": bron})
            bijschrift = None
            continue
        # vetgedrukte regel vlak voor een figuur = bijschrift
        if re.fullmatch(r"\*\*[^*]+\*\*", s):
            j = i + 1
            while j < n and not regels[j].strip():
                j += 1
            if j < n and regels[j].strip().startswith("!["):
                bijschrift = s.strip("*")
                i += 1
                continue
        if s.startswith("|"):
            rijen = []
            while i < n and regels[i].strip().startswith("|"):
                cellen = [c.strip() for c in re.split(r"(?<!\\)\|", regels[i].strip().strip("|"))]
                if not all(re.fullmatch(r":?-{2,}:?", c) for c in cellen):
                    rijen.append([c.replace("\\|", "|") for c in cellen])
                i += 1
            b = {"t": "tabel", "rijen": rijen}
            im = [markers(" ".join(r)) for r in rijen]
            if any(im):
                b["im"] = im
                b["m"] = sorted({x for l in im for x in l})
            blokken.append(b)
            continue
        lm = LIJST.match(r)
        # "*(les)* tekst" of "**vet**" aan het begin van een alinea is geen lijstpunt
        if lm and not s.startswith("*!!") and not re.match(r"^\*[(*]", s):
            genummerd = lm.group(2)[0].isdigit()
            start = int(lm.group(2)[:-1]) if genummerd else None
            items = []
            while i < n:
                x = LIJST.match(regels[i])
                if x and not regels[i].strip().startswith("*!!") and not re.match(r"^\*[(*]", regels[i].strip()):
                    diep = len(x.group(1)) >= 2
                    if not diep and x.group(2)[0].isdigit() != genummerd:
                        break
                    # een genummerd punt in een lijst met bolletjes houdt zijn nummer
                    nr = f"{x.group(2)} " if diep and x.group(2)[0].isdigit() else ""
                    items.append(("↳ " if diep else "") + nr + x.group(3).strip())
                    i += 1
                elif regels[i].startswith("  ") and regels[i].strip() and items:
                    items[-1] += " " + regels[i].strip()
                    i += 1
                else:
                    break
            b = {"t": "ol" if genummerd else "ul", "items": items}
            if genummerd and start != 1:
                b["start"] = start
            im = [markers(x) for x in items]
            if any(im):
                b["im"] = im
                b["m"] = sorted({x for l in im for x in l})
            blokken.append(b)
            continue
        cm = re.match(r"^\*!! (Let op|Ezelsbruggetje):\*\s*(.*)$", s) or re.match(r"^\*!! (Let op|Ezelsbruggetje):\s*(.*?)\*?$", s)
        if cm:
            soort = "letop" if cm.group(1) == "Let op" else "ezelsbruggetje"
            buf = [cm.group(2).strip()]
            i += 1
            # een kader loopt door tot de volgende lege regel
            while i < n and regels[i].strip() and not re.match(r"^\s*(\||```|#|!\[)", regels[i]):
                buf.append(regels[i].strip())
                i += 1
            tekst = " ".join(buf).strip()
            blokken.append({"t": "callout", "soort": soort, "tekst": tekst, "m": sorted({soort, *markers(tekst)})})
            continue
        buf = [s]
        i += 1
        while i < n and regels[i].strip() and not re.match(r"^\s*([-*]\s|\d+\.\s|\||```|#|!\[)", regels[i]):
            buf.append(regels[i].strip())
            i += 1
        t = " ".join(buf)
        blokken.append(metm({"t": "p", "tekst": t}, t))
    return blokken


def lees(pad: Path, code: str, hoofdletter: str):
    """Eén bestand → hoofdstuk. Elke ### en #### is een sectie (id's zoals secties.py), ook zonder eigen tekst."""
    regels = pad.read_text(encoding="utf-8").splitlines()
    titel = ""
    secties = []
    gezien = {}
    incode = False
    # (niveau, kop, regels) per sectie; niveau 0 = tekst vóór de eerste ###
    stukken = [[0, None, []]]
    for r in regels:
        if r.startswith("```"):
            incode = not incode
        if not incode and r.startswith("## "):
            titel = re.sub(r"^Hoofdstuk \d+:\s*", "", r[3:].strip())
            continue
        m = re.match(r"^(###|####) (.+)$", r) if not incode else None
        if m:
            stukken.append([len(m.group(1)), m.group(2), []])
            continue
        stukken[-1][2].append(r)
    ouder, ouder_titel = None, None
    for niveau, kop, buf in stukken:
        blokken = lees_blokken(buf)
        if niveau == 0:
            if not blokken:
                continue
            sid, t = f"{code}-inleiding", "Inleiding"
        else:
            basis = f"{code}-{slug(kop)}"
            gezien[basis] = gezien.get(basis, 0) + 1
            sid = basis if gezien[basis] == 1 else f"{basis}-{gezien[basis]}"
            t = kop
        sec = {"id": sid, "titel": MARKER.sub("", t).replace("*", "").strip(), "niveau": niveau or 3}
        if MARKER.search(t):
            # markering in de kop: als data bewaren (titel zonder markering)
            sec["m"] = markers(t)
            sec["kop"] = t.strip()
        if niveau == 3:
            ouder, ouder_titel = sid, sec["titel"]
        if niveau == 4 and ouder:
            sec["ouder"] = ouder
            sec["groep"] = ouder_titel
        sec["blokken"] = blokken
        secties.append(sec)
    return {"id": hoofdletter, "titel": titel, "secties": secties}


WOORD = re.compile(r"[0-9A-Za-zÀ-ÖØ-öø-ÿĀ-žΑ-ωµ]+")


def woorden(t: str) -> Counter:
    return Counter(w.lower() for w in WOORD.findall(t))


def alle_tekst(x) -> str:
    if isinstance(x, str):
        return x
    if isinstance(x, list):
        return " ".join(alle_tekst(y) for y in x)
    if isinstance(x, dict):
        # id's, markers en afgeleide velden komen niet uit de bron: niet meetellen ("kop" is de kop mét markering: wel)
        return " ".join(alle_tekst(v) for k, v in x.items() if k not in ("id", "m", "im", "t", "lo", "soort", "tex", "start", "niveau", "ouder", "groep"))
    return ""


def controleer_woorden(bestanden, delen):
    """Elk woord uit de bron (met zijn aantal) moet in de JSON staan. Markdown-tekens en kopnummers tellen niet."""
    bron = Counter()
    for pad in bestanden:
        t = pad.read_text(encoding="utf-8")
        t = re.sub(r"^## Hoofdstuk \d+:\s*", "## ", t, flags=re.M)
        t = re.sub(r"!\[[^\]]*\]\(figuren/", "(", t)
        t = re.sub(r"^```\w*", "", t, flags=re.M)
        t = re.sub(r"^\d+\.\s", "", t, flags=re.M)  # nummers van een genummerde lijst (staan in `start`)
        bron += woorden(t)
    uit = woorden(" ".join(alle_tekst(h) for h in delen))
    # "Let op"/"Ezelsbruggetje" van een kader staan in het veld soort, niet in de tekst; "Inleiding" is geen bronwoord
    return {w: n - uit.get(w, 0) for w, n in bron.items() if n > uit.get(w, 0) and w not in ("let", "op", "ezelsbruggetje")}


def main():
    hoofdstukken = [lees(BRON / f"H{i}.md", f"{CODE}{i}", f"BL{i}") for i in range(17)]
    delen = {
        "grotelijn": lees(BRON / "Z1_grotelijn.md", f"{CODE}z1", "BLZ1"),
        "oefenvragen": lees(BRON / "Z2_oefenvragen.md", f"{CODE}z2", "BLZ2"),
        "nietverwerkt": lees(BRON / "Z3_nietverwerkt.md", f"{CODE}z3", "BLZ3"),
    }
    alle = hoofdstukken + list(delen.values())
    fouten = []

    # 1. de id's van de vragenbank (SECTIES.json) moeten allemaal bestaan, met dezelfde kop
    ids = {s["id"]: s for h in alle for s in h["secties"]}
    if len(ids) != sum(len(h["secties"]) for h in alle):
        fouten.append("dubbele sectie-id's")
    if SECTIES_JSON.exists():
        verwacht = json.loads(SECTIES_JSON.read_text(encoding="utf-8"))
        for v in verwacht:
            if v["sectie"] not in ids:
                fouten.append(f"sectie-id uit SECTIES.json ontbreekt: {v['sectie']} ({v['kop']})")
        extra = set(ids) - {v["sectie"] for v in verwacht} - {f"{h['id'].lower()}-inleiding" for h in alle}
        if extra:
            fouten.append(f"sectie-id's die niet in SECTIES.json staan: {sorted(extra)[:10]}")
        print(f"SECTIES.json: {len(verwacht)} id's, alle aanwezig" if not any("SECTIES" in f for f in fouten) else "SECTIES.json: VERSCHILLEN")
    else:
        print("SECTIES.json niet gevonden (controle overgeslagen):", SECTIES_JSON)

    # 2. figuren
    figs = {b["bestand"] for h in alle for s in h["secties"] for b in s["blokken"] if b["t"] == "figuur"}
    ontbreekt = [f for f in sorted(figs) if not (BRON / "figuren" / f).exists()]
    if ontbreekt:
        fouten.append(f"figuren ontbreken in de bron: {ontbreekt}")
    ongebruikt = sorted({p.name for p in (BRON / "figuren").glob("*") if p.is_file()} - figs)
    if ongebruikt:
        print("figuren in de bron die de tekst niet gebruikt (niet gekopieerd):", ongebruikt)
    FIGS.mkdir(parents=True, exist_ok=True)
    for f in sorted(figs - set(ontbreekt)):
        shutil.copy2(BRON / "figuren" / f, FIGS / f)

    # "Let op"-kaders nummeren per hoofdstuk: BL<n>-LO<k> (stellingen en klassieke fouten kunnen ernaar verwijzen)
    for h in hoofdstukken:
        k = 0
        for s in h["secties"]:
            for b in s["blokken"]:
                if b["t"] == "callout" and b["soort"] == "letop":
                    k += 1
                    b["lo"] = f"{h['id']}-LO{k}"

    UIT.parent.mkdir(parents=True, exist_ok=True)
    UIT.write_text(json.dumps({"hoofdstukken": hoofdstukken, **delen}, ensure_ascii=False, indent=1), encoding="utf-8")
    for h in alle:
        print(h["id"], h["titel"], "-", len(h["secties"]), "secties")
    formules = sum(1 for h in alle for s in h["secties"] for b in s["blokken"] if b["t"] == "formule")
    print(f"MFP bloedsomloop: {sum(len(h['secties']) for h in alle)} secties, {formules} formules, {len(figs) - len(ontbreekt)} figuren gekopieerd naar {FIGS.relative_to(WORTEL)}")

    # 3. woordelijk
    bronnen = [BRON / f"H{i}.md" for i in range(17)] + [BRON / n for n in ("Z1_grotelijn.md", "Z2_oefenvragen.md", "Z3_nietverwerkt.md")]
    tekort = controleer_woorden(bronnen, alle)
    if tekort:
        fouten.append(f"WOORDEN ONTBREKEN in de JSON: {dict(list(tekort.items())[:40])}")
    else:
        print("woordcontrole: geen woord ontbreekt")
    if fouten:
        print("\n".join(fouten))
        sys.exit(1)


main()
