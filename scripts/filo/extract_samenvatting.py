"""Zet de samenvatting Antropologische thema's uit de hedendaagse filosofie (ATHF, 1e bachelor tandheelkunde) om naar JSON.
De 4 dia-uitsneden worden naar public/figs-filo/ gekopieerd (mogen online: toestemming van de gebruiker, 17/12/2026).

Vertrekt van scripts/spijs/extract_samenvatting.py (zelfde blokken: p, kop4, ul/ol, tabel, formule, figuur, callout;
herkomstmarkeringen in `m` per blok en `im` per lijstitem of tabelrij), met twee verschillen:
- elke ###-kop is een sectie; een ####-kop blijft binnen die sectie als tussenkop (`kop4`). Een filosofisch
  argument loopt meestal over de hele ###-sectie, en zo blijven de sectie-id's kort en stabiel;
- de markeringen zijn *(dia)*, *(les)*, *(oud examen)* en *(aanvulling)*; een "*!! Let op:*" midden in een lijst
  of alinea wordt vette tekst (zoals bij zorgtraject).
Op het einde controleert het script dat elk woord van de bron in de JSON staat (woordelijk overgenomen); ontbreekt
er iets, dan stopt het. De bron wordt alleen gelezen.
Gebruik (vanuit de projectmap):  python scripts/filo/extract_samenvatting.py
"""
import json, re, shutil, sys, unicodedata
from collections import Counter
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
WORTEL = Path(__file__).resolve().parents[2]
BRON = WORTEL.parent / "tandheelkunde" / "Antropologische thema's uit de hedendaagse filosofie" / "_bron_samenvatting"
UIT = WORTEL / "src" / "vakken" / "filosofie" / "inhoud" / "samenvatting.json"
FIGS = WORTEL / "public" / "figs-filo"
HOOFDSTUKKEN = range(0, 12)  # H0 (vak en examen) tot H11

SLEUTELS = ["les", "dia", "aanvulling", "oud examen"]
# een herkomstmarkering: *(les)*, *(oud examen)*, eventueel met een toevoeging na een komma
MARKER = re.compile(r"\*\(((?:" + "|".join(SLEUTELS) + r")\b[^()*]*)\)\*")
INLINE_CALLOUT = re.compile(r"\*!! (Let op|Ezelsbruggetje):\*")


def slug(t: str) -> str:
    t = MARKER.sub("", t)
    t = unicodedata.normalize("NFKD", t).encode("ascii", "ignore").decode().lower()
    t = re.sub(r"\(.*?\)", "", t)
    delen = [d for d in re.split(r"[^a-z0-9]+", t) if d and d not in ("de", "het", "een", "en", "van", "in", "op", "via", "bij", "der", "s")]
    # een volgnummer ("3. Karl Popper …") hoort niet in de id
    if delen and delen[0].isdigit():
        delen = delen[1:]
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
        if lm and not s.startswith("*!!") and not MARKER.match(s) and not re.match(r"^\*\*", s):
            genummerd = lm.group(2)[0].isdigit()
            start = int(lm.group(2)[:-1]) if genummerd else None
            items = []
            while i < n:
                x = re.match(r"^(\s*)([-*]|\d+\.)\s+(.*)$", regels[i])
                if x and not regels[i].strip().startswith("*!!") and not MARKER.match(regels[i].strip()):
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
        while i < n and regels[i].strip() and not re.match(r"^\s*([-*]\s|\d+\.\s|\||```|#|!\[|\*!!)", regels[i]):
            buf.append(regels[i].strip())
            i += 1
        t = " ".join(buf)
        blokken.append(metm({"t": "p", "tekst": t}, t))
    return blokken


def lees(pad: Path, code: str, hoofdletter: str):
    regels = pad.read_text(encoding="utf-8").splitlines()
    titel = ""
    secties, huidige, kop = [], [], None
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
            sec["m"] = markers(t)
            sec["kop"] = t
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
            huidige = []
            continue
        # een "!! Let op:" midden in een lijst of alinea (geen eigen kader) wordt gewone vette tekst
        if not r.strip().startswith("*!!"):
            r = INLINE_CALLOUT.sub(lambda m: f"**{m.group(1)}:**", r)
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
        # id's en markers zijn afgeleid, niet uit de bron: niet meetellen; `kop` herhaalt de titel
        return " ".join(alle_tekst(v) for k, v in x.items() if k not in ("id", "m", "im", "t", "lo", "soort", "tex", "start", "kop"))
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
    return {w: n - uit.get(w, 0) for w, n in bron.items() if n > uit.get(w, 0) and w not in ("let", "op", "ezelsbruggetje")}


def main():
    hoofdstukken = [lees(BRON / f"H{i}.md", f"fi{i}", f"FI{i}") for i in HOOFDSTUKKEN]
    delen = {
        "grotelijn": lees(BRON / "Z1_grotelijn.md", "fiz1", "FIZ1"),
        "oefenvragen": lees(BRON / "Z2_oefenvragen.md", "fiz2", "FIZ2"),
        "nietverwerkt": lees(BRON / "Z3_nietverwerkt.md", "fiz3", "FIZ3"),
    }
    UIT.parent.mkdir(parents=True, exist_ok=True)
    figs = set()
    for h in hoofdstukken + list(delen.values()):
        for s in h["secties"]:
            for b in s["blokken"]:
                if b["t"] == "figuur":
                    figs.add(b["bestand"])
    ontbreekt = [f for f in sorted(figs) if not (BRON / "figuren" / f).exists()]
    if ontbreekt:
        print("figuren ontbreken in de bron:", ontbreekt)
    FIGS.mkdir(parents=True, exist_ok=True)
    for f in sorted(figs - set(ontbreekt)):
        shutil.copy2(BRON / "figuren" / f, FIGS / f)
    # "Let op"-kaders nummeren per hoofdstuk: FI<n>-LO<k>
    for h in hoofdstukken:
        k = 0
        for s in h["secties"]:
            for b in s["blokken"]:
                if b["t"] == "callout" and b["soort"] == "letop":
                    k += 1
                    b["lo"] = f"{h['id']}-LO{k}"
    UIT.write_text(json.dumps({"hoofdstukken": hoofdstukken, **delen}, ensure_ascii=False, indent=1), encoding="utf-8")
    for h in hoofdstukken + list(delen.values()):
        print(h["id"], h["titel"], "-", len(h["secties"]), "secties")
    print("figuren gekopieerd naar public/figs-filo:", len(figs) - len(ontbreekt))
    bronnen = [BRON / f"H{i}.md" for i in HOOFDSTUKKEN] + [BRON / n for n in ("Z1_grotelijn.md", "Z2_oefenvragen.md", "Z3_nietverwerkt.md")]
    tekort = controleer_woorden(bronnen, hoofdstukken + list(delen.values()))
    if tekort:
        print("WOORDEN ONTBREKEN in de JSON:", dict(list(tekort.items())[:40]))
        sys.exit(1)
    print("woordcontrole: geen woord ontbreekt")
    if ontbreekt:
        sys.exit(1)


main()
