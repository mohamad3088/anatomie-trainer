"""Hulpfuncties om de inhoud (seed) compact te schrijven. Schrijft src/content/<H>.json.
LET OP: seed-scripts zijn een eenmalig vertrekpunt. Na handmatig bijwerken via de labeleditor niet opnieuw draaien."""
import json, pathlib, re
ROOT = pathlib.Path(__file__).resolve().parents[2]

def sid(prefix, naam):
    s = naam.lower()
    s = re.sub(r"^(musculus|nervus|arteria|vena|os|ligamentum)\s+", "", s)
    s = re.sub(r"^(m|n|a|v|lig|nn|mm)\.\s+", "", s)
    for a, b in [("ï", "i"), ("ë", "e"), ("ö", "o"), ("é", "e")]:
        s = s.replace(a, b)
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return f"{prefix}-{s}"

class Bouwer:
    def __init__(self, hoofdstuk, prof, titel, vak="anatomie", lesuren=None):
        self.h, self.prof, self.titel, self.vak, self.lesuren = hoofdstuk, prof, titel, vak, lesuren
        self.structuren, self.figuren, self.leerstukken = [], [], []
        self.functievragen, self.casussen, self.volgordes = [], [], []
        self.ids = {}
        self.alias = {}
        self.extern = {}  # naam(lower) -> id in andere hoofdstukken
        for p in (ROOT / "src" / "content").glob("H*.json"):
            if p.stem != hoofdstuk:
                for x in json.loads(p.read_text(encoding="utf-8"))["structuren"]:
                    self.extern[x["naam"].lower()] = x["id"]

    def s(self, prefix, naam, typ, bron, o=None, i=None, inn=None, f=None, v=None, inh=None, seg=None,
          kl=None, et=None, lo=None, ez=None, vw=None, syn=None, nl=None, tc=False, key=None, prof=None):
        id_ = f"{prefix}-{key}" if key else sid(prefix, naam)
        e = {}
        if isinstance(f, str): f = [f]
        if isinstance(kl, str): kl = [kl]
        if isinstance(lo, str): lo = [lo]
        for k, val in [("origo", o), ("insertie", i), ("innervatie", inn), ("functie", f), ("verloop", v),
                       ("inhoud", inh), ("segmenten", seg), ("klinisch", kl)]:
            if val: e[k] = val
        d = {"id": id_, "naam": naam, "type": typ, "hoofdstuk": self.h, "prof": prof or self.prof,
             "eigenschappen": e, "bron": bron}
        if syn: d["synoniemen"] = syn
        if nl: d["nederlands"] = nl
        if et: d["etymologie"] = et
        if lo: d["letOp"] = lo
        if ez: d["ezelsbruggetje"] = ez
        if vw: d["verwar"] = vw
        if tc: d["teControleren"] = True
        if naam.lower() in self.extern:  # staat al in een ander hoofdstuk: niet dupliceren
            self.alias[id_] = self.extern[naam.lower()]
            return self.extern[naam.lower()]
        assert id_ not in self.ids, "dubbel id " + id_
        self.ids[id_] = naam
        self.structuren.append(d)
        return id_

    def fig(self, id_, bestand, titel, bron, labels, maskers=None, geschat=True):
        d = {"id": id_, "bestand": bestand, "titel": titel, "bron": bron, "hoofdstuk": self.h,
             "labels": [{"structuurId": a, "x": x, "y": y} for a, x, y in labels]}
        if maskers: d["maskers"] = [{"x": a, "y": b, "w": c, "h": e} for a, b, c, e in maskers]
        if geschat: d["labelsGeschat"] = True
        self.figuren.append(d)

    def stuk(self, id_, titel, tekst, ids, bron, fig=None):
        d = {"id": id_, "titel": titel, "tekst": tekst, "structuurIds": ids, "bron": bron, "hoofdstuk": self.h}
        if fig: d["figuurId"] = fig
        self.leerstukken.append(d)

    def func(self, id_, beweging, regio, primair, bron, secundair=None):
        d = {"id": id_, "beweging": beweging, "regio": regio, "primair": primair, "bron": bron}
        if secundair: d["secundair"] = secundair
        self.functievragen.append(d)

    def casus(self, id_, tekst, vraag, antwoord, bron):
        self.casussen.append({"id": id_, "tekst": tekst, "vraag": vraag, "antwoord": antwoord, "bron": bron, "hoofdstuk": self.h})

    def volg(self, id_, titel, vraag, items, bron):
        self.volgordes.append({"id": id_, "titel": titel, "vraag": vraag, "items": items, "bron": bron, "hoofdstuk": self.h})

    def _alle(self):
        return set(self.ids)

    def _herschrijf(self):
        a = self.alias.get
        for s in self.structuren: s["verwar"] = [a(r, r) for r in s["verwar"]] if s.get("verwar") else s.get("verwar")
        ext = set(self.extern.values())
        for s in self.structuren:
            if s.get("verwar") is not None:
                ok = [r for r in s["verwar"] if r in self.ids or r in ext or r in self._alle()]
                if len(ok) != len(s["verwar"]): print("  verwar genegeerd bij", s["id"], [r for r in s["verwar"] if r not in ok])
                s["verwar"] = ok
            if not s.get("verwar"): s.pop("verwar", None)
        for f in self.figuren:
            for l in f["labels"]: l["structuurId"] = a(l["structuurId"], l["structuurId"])
        for f in self.functievragen:
            f["primair"] = [a(r, r) for r in f["primair"]]
            if f.get("secundair"): f["secundair"] = [a(r, r) for r in f["secundair"]]
        for l in self.leerstukken: l["structuurIds"] = [a(r, r) for r in l["structuurIds"]]

    def check(self):
        self._herschrijf()
        refs = []
        for s in self.structuren: refs += [(s["id"], r) for r in s.get("verwar", [])]
        for f in self.figuren: refs += [(f["id"], l["structuurId"]) for l in f["labels"]]
        for f in self.functievragen: refs += [(f["id"], r) for r in f["primair"] + f.get("secundair", [])]
        for l in self.leerstukken: refs += [(l["id"], r) for r in l["structuurIds"]]
        extern = set()
        for p in (ROOT / "src" / "content").glob("H*.json"):
            if p.stem != self.h:
                extern |= {x["id"] for x in json.loads(p.read_text(encoding="utf-8"))["structuren"]}
        bad = [(a, b) for a, b in refs if b not in self.ids and b not in extern]
        if bad: raise SystemExit("Onbekende ids: " + str(bad[:20]))

    def schrijf(self):
        self.check()
        out = {"hoofdstuk": self.h, "titel": self.titel, "vak": self.vak, "structuren": self.structuren,
               "figuren": self.figuren, "functievragen": self.functievragen, "casussen": self.casussen,
               "volgordes": self.volgordes, "leerstukken": self.leerstukken}
        if self.lesuren: out["lesuren"] = self.lesuren
        (ROOT / "src" / "content" / f"{self.h}.json").write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
        tc = [s for s in self.structuren if s.get("teControleren")]
        print(self.h, len(self.structuren), "structuren,", len(tc), "te controleren")
        return tc
