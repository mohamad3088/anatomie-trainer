"""Klassiekers voor de oude-vragenpagina's van tandheelkunde: hoe vaak (in hoeveel examenjaren) het concept van een
oude vraag gevraagd werd, volgens de examenanalyse in ../recyclage_thk (skill oude-examens-studiegids).

Per vraag op de site zoeken we de best passende gereconstrueerde vraag (tekstgelijkenis, liefst uit hetzelfde jaar);
haar conceptlabel geeft het aantal jaren. Geen goede match = niet getoond.
Gebruik: python -I -X utf8 scripts/thk/klassiekers.py
Schrijft src/vakken/<vak>/inhoud/klassiekers.json: {vraag-id: {"keer": n, "jaren": [...], "concept": "..."}}.
"""
import difflib, json, re
from pathlib import Path

SITE = Path(__file__).resolve().parents[2]
REC = SITE.parent / "recyclage_thk"


def lees(p):
    return json.loads(Path(p).read_text(encoding="utf8"))


def norm(s):
    s = re.sub(r"\*\*|__|`", "", s or "").lower()
    return re.sub(r"[^a-z0-9à-ÿ]+", " ", s).strip()


def jaar(s):
    m = re.search(r"(20\d\d)\s*[-–]\s*(20\d\d)", s or "")
    if m:
        return f"{m.group(1)}-{m.group(2)}"
    m = re.search(r"(20\d\d)", s or "")
    return None if not m else None


def analyse(vak, partim=None):
    qs = lees(REC / "work" / f"{vak}_questions.json")
    lab = lees(REC / "work" / f"{vak}_concepts.json")
    jaren = {}
    for q in qs:
        if q["id"] in lab:
            jaren.setdefault(lab[q["id"]], set()).add(q["jaar"])
    rijen = [(q, lab[q["id"]], norm(f"{q.get('vraag','')} {q.get('onderwerp','')}")) for q in qs if q["id"] in lab
             and (not partim or q.get("partim") == partim)]
    return rijen, jaren


def match(tekst, j, rijen, drempel):
    t = norm(tekst)
    if not t:
        return None
    best, score = None, 0.0
    for q, l, n in rijen:
        r = difflib.SequenceMatcher(None, t[:300], n[:300]).ratio()
        if j and q["jaar"] == j:
            r += 0.08
        if r > score:
            best, score = l, r
    return best if score >= drempel else None


def schrijf(map_, uit):
    p = SITE / "src" / "vakken" / map_ / ("bank" if map_ == "biologie-thk" else "inhoud") / "klassiekers.json"
    p.write_text(json.dumps(uit, ensure_ascii=False, indent=1) + "\n", encoding="utf8")
    n = sum(1 for v in uit.values() if v["keer"] > 1)
    print(f"{map_}: {len(uit)} vragen gekoppeld, waarvan {n} klassiekers")


def maak(vragen, vak, map_, partim=None, drempel=0.6):
    rijen, jaren = analyse(vak, partim)
    uit = {}
    for vid, tekst, j in vragen:
        l = match(tekst, j, rijen, drempel)
        if l:
            js = sorted(jaren[l])
            uit[vid] = {"keer": len(js), "jaren": js, "concept": l.split(": ", 1)[-1]}
    schrijf(map_, uit)


# Ontleedkunde: de echte examenvragen (deel A-C), niet de extra vragen in examenstijl
ok = lees(SITE / "src/vakken/ontleedkunde-thk/inhoud/oud.json")["vragen"]
maak([(o["id"], o["vraag"] + " " + o.get("antwoord", "")[:200], o["jaar"].replace("–", "-")) for o in ok if o.get("echt")],
     "thk-ontleed", "ontleedkunde-thk")

# Biologie: de examenzittingen (niet de werkzittingen), tegen het biologiedeel van Wetenschappelijke fundamenten
bio = lees(SITE / "src/vakken/biologie-thk/bank/oud.json")
bio = bio if isinstance(bio, list) else bio.get("vragen", [])
maak([(o["id"], o["stam"], jaar(o["zitting"])) for o in bio if not str(o["zitting"]).startswith("werkzitting")],
     "thk-wetfund", "biologie-thk", partim="Biologie")
