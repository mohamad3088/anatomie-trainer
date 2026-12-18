"""Hulpfuncties voor de mondzorg-vragenbron. Elke deelmodule (h01.py ...) vult de lijsten."""
import hashlib, re

FAM, MIS, STEL, KET, OEF, EL, ING, CON = [], [], [], [], [], [], [], {}


def hfd(sectie):
    m = re.match(r"pm(\d+)-", sectie)
    return f"PM{m.group(1)}"


def _pos(key):
    return int(hashlib.md5(key.encode()).hexdigest(), 16) % 5


def mc(id, vraag, juist, fouten, sectie, bron, concepten, uitleg="", tc=False, twijfel=None, pos=None):
    """juist = tekst van de juiste optie; fouten = [(tekst, waarom), ...] (4 stuks)."""
    assert len(fouten) == 4, id
    opties = [{"tekst": t, "juist": False, "waarom": w} for t, w in fouten]
    p = _pos(id) if pos is None else pos
    opties.insert(p, {"tekst": juist, "juist": True})
    d = {"id": id, "vraag": vraag, "opties": opties, "uitleg": uitleg, "sectie": sectie,
         "bron": bron, "concepten": concepten, "hoofdstuk": hfd(sectie)}
    if tc:
        d["teControleren"] = True
        d["twijfel"] = twijfel or ""
    return d


def con(slug, naam, hoofdstuk):
    CON[slug] = {"slug": slug, "naam": naam, "hoofdstuk": hoofdstuk}


def lid(naam, sectie, bron, definitie, kenmerk, mechanisme=None, indicatie=None, voordeel=None, nadeel=None):
    return {"naam": naam, "definitie": definitie, "mechanisme": mechanisme, "indicatie": indicatie,
            "voordeel": voordeel, "nadeel": nadeel, "kenmerk": kenmerk, "bron": bron, "sectie": sectie}


def fam(slug, titel, sectie, bron, concepten, leden, paren=None, mc_=None, tc=False, twijfel=None):
    d = {"id": f"fam:{slug}", "titel": titel, "sectie": sectie, "hoofdstuk": hfd(sectie), "bron": bron,
         "concepten": concepten, "leden": leden, "verschillen": paren or [], "mc": mc_ or []}
    if tc:
        d["teControleren"] = True; d["twijfel"] = twijfel or ""
    FAM.append(d)


def verschil(a, b, tekst):
    return {"a": a, "b": b, "verschil": tekst}


def mis(slug, fout, juist, waarom, sectie, bron, concepten, spiegelVan=None, tc=False, twijfel=None, groep=None):
    d = {"id": f"mis:{slug}", "fout": fout, "juist": juist, "waarom": waarom, "sectie": sectie,
         "hoofdstuk": hfd(sectie), "bron": bron, "concepten": concepten, "groep": groep or concepten[0]}
    if spiegelVan:
        d["spiegelVan"] = spiegelVan
    if tc:
        d["teControleren"] = True; d["twijfel"] = twijfel or ""
    MIS.append(d)


def stel(slug, tekst, waar, waarom, sectie, bron, concepten, spiegelVan=None, groep=None, tc=False, twijfel=None):
    d = {"id": f"stel:{slug}", "tekst": tekst, "waar": waar, "waarom": waarom, "sectie": sectie,
         "hoofdstuk": hfd(sectie), "bron": bron, "concepten": concepten, "groep": groep or concepten[0]}
    if spiegelVan:
        d["spiegelVan"] = spiegelVan
    if tc:
        d["teControleren"] = True; d["twijfel"] = twijfel or ""
    STEL.append(d)


def stap(tekst, waarom=None):
    d = {"tekst": tekst}
    if waarom:
        d["waarom"] = waarom
    return d


def og(als, dan, waarom):
    return {"als": als, "dan": dan, "waarom": waarom}


def ket(slug, titel, sectie, bron, concepten, stappen, oorzaakGevolg, mc_=None, intro="", tc=False, twijfel=None):
    d = {"id": f"ket:{slug}", "titel": titel, "intro": intro, "sectie": sectie, "hoofdstuk": hfd(sectie),
         "bron": bron, "concepten": concepten, "stappen": stappen, "oorzaakGevolg": oorzaakGevolg, "mc": mc_ or []}
    if tc:
        d["teControleren"] = True; d["twijfel"] = twijfel or ""
    KET.append(d)


def item(tekst, categorie, waarom, sectie, bron):
    return {"tekst": tekst, "categorie": categorie, "waarom": waarom, "sectie": sectie, "bron": bron}


def oef(slug, type, titel, uitleg, sectie, bron, concepten, categorieen, items, mc_=None, tc=False, twijfel=None):
    d = {"id": f"oef:{slug}", "type": type, "titel": titel, "uitleg": uitleg, "sectie": sectie,
         "hoofdstuk": hfd(sectie), "bron": bron, "concepten": concepten, "categorieen": categorieen,
         "items": items, "mc": mc_ or []}
    if tc:
        d["teControleren"] = True; d["twijfel"] = twijfel or ""
    OEF.append(d)


def el(slug, term, definitie, sectie, bron, concepten, familie=None, lijktOp=None, merkInBron=None,
       tc=False, twijfel=None, nietMeerGedoceerd=False, z2=False):
    d = {"id": f"el:{slug}", "term": term, "definitie": definitie, "familie": familie, "lijktOp": lijktOp or [],
         "sectie": sectie, "hoofdstuk": hfd(sectie), "bron": bron, "concepten": concepten, "z2": z2}
    if merkInBron:
        d["merkInBron"] = merkInBron
    if nietMeerGedoceerd:
        d["nietMeerGedoceerd"] = True
    if tc:
        d["teControleren"] = True; d["twijfel"] = twijfel or ""
    EL.append(d)


def ing(slug, naam, soort, functie, nuttigVoor, vermijdenVoor, sectie, bron, concepten, opmerking="",
        ppm=None, tc=False, twijfel=None):
    d = {"id": f"ing:{slug}", "naam": naam, "soort": soort, "functie": functie, "nuttigVoor": nuttigVoor,
         "vermijdenVoor": vermijdenVoor, "opmerking": opmerking, "sectie": sectie, "hoofdstuk": hfd(sectie),
         "bron": bron, "concepten": concepten}
    if ppm is not None:
        d["ppm"] = ppm
    if tc:
        d["teControleren"] = True; d["twijfel"] = twijfel or ""
    ING.append(d)
