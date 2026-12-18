"""Zet de samenvatting Morfologie der tanden (Markdown, 1e bachelor tandheelkunde) om naar gestructureerde JSON.
Leest (alleen lezen) H0–H6 en Z1 uit ../tandheelkunde/Morfologie der tanden/_bron_samenvatting/ (Z2 oefenvragen en
Z3 niet verwerkt NIET: Z2 zit in de vragenbank, Z3 is verantwoording). Kopieert ALLE figuren uit figuren/ (ook TOL_*.jpg,
de tekeningen voor de tekentrainer) naar public/figs-morf/fig/ (eigen samenvatting: mag online, toestemming van de gebruiker).

Kopie van scripts/spijs/extract_samenvatting.py (zelfde blokken: p, kop4, ul/ol, tabel, formule, figuur, callout;
markers in `m`/`im`). Elke ####-kop is een eigen sectie. Op het einde controleert het script dat elk woord van
de bron in de JSON staat (de samenvatting wordt woordelijk overgenomen); ontbreekt er iets, dan stopt het.
Gebruik (vanuit anatomie-trainer/):  python scripts/morf/extract_samenvatting.py
"""
import json, re, shutil, sys, unicodedata
from collections import Counter
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
WORTEL = Path(__file__).resolve().parents[2]
BRON = WORTEL.parent / "tandheelkunde" / "Morfologie der tanden" / "_bron_samenvatting"
UIT = WORTEL / "src" / "vakken" / "morfologie" / "inhoud" / "samenvatting.json"
FIGS = WORTEL / "public" / "figs-morf" / "fig"

SLEUTELS = ["les", "dia", "aanvulling", "werkzitting", "concept check", "proefexamen", "examen", "casus", "casuïstiek"]
# een herkomstmarkering: *(les)*, *(proefexamen 2022)*, *(les, concept check)*, *(video "…", examenstof)*
MARKER = re.compile(r"\*\(((?:" + "|".join(SLEUTELS) + r")\b[^()*]*)\)\*")


def slug(t: str) -> str:
    t = t.replace("⁺", "").replace("⁻", "").replace("²", "").replace("₂", "2").replace("₃", "3").replace("β", "beta").replace("γ", "gamma").replace("α", "alfa").replace("τ", "tau").replace("Δ", "delta")
    t = MARKER.sub("", t)
    t = re.sub(r"^\s*\d+(\.\d+)*\s+", "", t)
    t = unicodedata.normalize("NFKD", t).encode("ascii", "ignore").decode().lower()
    t = re.sub(r"\(.*?\)", "", t)
    delen = [d for d in re.split(r"[^a-z0-9]+", t) if d and d not in ("de", "het", "een", "en", "van", "in", "op", "via", "bij", "der")]
    return "-".join(delen[:4])


def markers(t: str):
    uit = set()
    for m in MARKER.findall(t):
        for k in SLEUTELS:
            if re.search(r"\b" + re.escape(k) + r"\b", m):
                uit.add(k.lower().replace(" ", "-"))
    return sorted(uit)


def metm(b: dict, tekst: str):
    m = markers(tekst)
    if m:
        b["m"] = m
    return b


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
            taal = s[3:]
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
        if s.startswith("#### "):
            blokken.append(metm({"t": "kop4", "tekst": s[5:].strip()}, s))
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
        lm = re.match(r"^(\s*)([-*]|\d+\.)\s+(.*)$", r)
        if lm and not s.startswith("*!!"):
            genummerd = lm.group(2)[0].isdigit()
            start = int(lm.group(2)[:-1]) if genummerd else None
            items = []
            while i < n:
                x = re.match(r"^(\s*)([-*]|\d+\.)\s+(.*)$", regels[i])
                if x and not regels[i].strip().startswith("*!!"):
                    diep = len(x.group(1)) >= 2
                    if not diep and x.group(2)[0].isdigit() != genummerd:
                        break
                    items.append(("↳ " if diep else "") + x.group(3).strip())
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
            tekst = cm.group(2).strip()
            b = {"t": "callout", "soort": soort, "tekst": tekst, "m": sorted({soort, *markers(tekst)})}
            blokken.append(b)
            i += 1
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
    regels = pad.read_text(encoding="utf-8").splitlines()
    titel = ""
    secties, huidige, kop, groep = [], [], None, None
    gebruikt = set()
    incode = False

    def sluit():
        blokken = lees_blokken(huidige)
        if not blokken:
            return
        t = kop or "Inleiding"
        sid = f"{code}-{slug(t) or 'inleiding'}"
        k = 2
        while sid in gebruikt:
            sid = f"{code}-{slug(t)}-{k}"
            k += 1
        gebruikt.add(sid)
        sec = {"id": sid, "titel": MARKER.sub("", t).replace("*", "").strip()}
        if MARKER.search(t):
            # markering in de kop, bv. "Casuïstiek *(les)*": als data bewaren (titel zonder markering)
            sec["m"] = markers(t)
            sec["kop"] = t
        if groep:
            sec["groep"] = groep
        sec["blokken"] = blokken
        secties.append(sec)

    for r in regels:
        if not incode and r.startswith("## "):
            titel = re.sub(r"^Hoofdstuk \d+:\s*", "", r[3:].strip())
            continue
        if r.startswith("```"):
            incode = not incode
        if not incode and r.startswith("### "):
            sluit()
            kop = r[4:].strip()
            groep = None
            huidige = []
            continue
        if not incode and r.startswith("#### "):
            # een ####-kop is een eigen sectie, onder de ###-kop waar hij bij hoort
            sluit()
            if kop and groep is None:
                groep = MARKER.sub("", kop).replace("*", "").strip()
            kop = r[5:].strip()
            huidige = []
            continue
        huidige.append(r)
    sluit()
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
        # id's en markers zijn afgeleid, niet uit de bron: niet meetellen
        return " ".join(alle_tekst(v) for k, v in x.items() if k not in ("id", "m", "im", "t", "lo", "soort", "tex", "start"))
    return ""


def controleer_woorden(bestanden, delen):
    """Elk woord uit de bron (met zijn aantal) moet in de JSON staan. Markdown-tekens en kopnummers tellen niet."""
    bron = Counter()
    for pad in bestanden:
        t = pad.read_text(encoding="utf-8")
        t = re.sub(r"^## Hoofdstuk \d+:\s*", "## ", t, flags=re.M)
        t = re.sub(r"!\[[^\]]*\]\(figuren/", "(", t)
        t = re.sub(r"^```\w*", "", t, flags=re.M)
        t = re.sub(r"^(\s*)\d+\.\s", r"\1", t, flags=re.M)  # nummers van een genummerde lijst (staan in `start`)
        bron += woorden(t)
    uit = woorden(" ".join(alle_tekst(h) for h in delen))
    # "Let op"/"Ezelsbruggetje" van een callout staan in het veld soort, niet in de tekst
    tekort = {w: n - uit.get(w, 0) for w, n in bron.items() if n > uit.get(w, 0) and w not in ("let", "op", "ezelsbruggetje")}
    return tekort


def main():
    hoofdstukken = [lees(BRON / f"H{i}.md", f"mo{i}", f"MO{i}") for i in range(0, 7)]
    grotelijn = lees(BRON / "Z1_grotelijn.md", "moz1", "MOZ1")
    delen = hoofdstukken + [grotelijn]
    UIT.parent.mkdir(parents=True, exist_ok=True)
    figs = {b["bestand"] for h in delen for s in h["secties"] for b in s["blokken"] if b["t"] == "figuur"}
    ontbreekt = [f for f in sorted(figs) if not (BRON / "figuren" / f).exists()]
    if ontbreekt:
        print("figuren ontbreken in de bron:", ontbreekt)
    # ALLE figuren (ook die niet in de tekst staan, zoals TOL_kader11 of de tekeningen voor de tekentrainer)
    FIGS.mkdir(parents=True, exist_ok=True)
    alle = sorted(p.name for p in (BRON / "figuren").iterdir() if p.is_file())
    for f in alle:
        shutil.copy2(BRON / "figuren" / f, FIGS / f)
    # "Let op"-kaders nummeren per hoofdstuk: MO<n>-LO<k>
    for h in hoofdstukken:
        k = 0
        for s in h["secties"]:
            for b in s["blokken"]:
                if b["t"] == "callout" and b["soort"] == "letop":
                    k += 1
                    b["lo"] = f"{h['id']}-LO{k}"
    UIT.write_text(json.dumps({"hoofdstukken": hoofdstukken, "grotelijn": grotelijn}, ensure_ascii=False, indent=1), encoding="utf-8")
    for h in delen:
        print(h["id"], h["titel"], "-", len(h["secties"]), "secties")
    print(f"figuren gekopieerd naar public/figs-morf/fig: {len(alle)} (waarvan {len(figs)} in de tekst)")
    bronnen = [BRON / f"H{i}.md" for i in range(0, 7)] + [BRON / "Z1_grotelijn.md"]
    tekort = controleer_woorden(bronnen, delen)
    if tekort:
        print("WOORDEN ONTBREKEN in de JSON:", dict(list(tekort.items())[:40]))
        sys.exit(1)
    print("woordcontrole: geen woord ontbreekt")
    if ontbreekt:
        sys.exit(1)


main()
