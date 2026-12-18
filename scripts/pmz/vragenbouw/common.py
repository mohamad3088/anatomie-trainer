"""Compacte helpers voor de vragen van Preventieve mondzorg."""


def M(id, sectie, concepten, vraag, juist, fouten, uitleg, tc=None):
    """MC-vraag. fouten = lijst van (tekst, waarom)."""
    assert len(fouten) == 4, (id, len(fouten))
    if isinstance(concepten, str):
        concepten = [concepten]
    d = {
        "id": id,
        "vraag": vraag,
        "_juist": juist,
        "_fouten": fouten,
        "uitleg": uitleg,
        "sectie": sectie,
        "concepten": concepten,
    }
    if tc:
        d["teControleren"] = True
        d["twijfel"] = tc
    return d


def O(id, sectie, concepten, vraag, model, checklist, tc=None):
    """Open vraag. checklist = lijst van (punt, gewicht)."""
    if isinstance(concepten, str):
        concepten = [concepten]
    d = {
        "id": id,
        "vraag": vraag,
        "model": model,
        "checklist": [{"punt": p, "gewicht": g} for p, g in checklist],
        "sectie": sectie,
        "concepten": concepten,
    }
    if tc:
        d["teControleren"] = True
        d["twijfel"] = tc
    return d


def E(exid, sectie, concepten, vraag, model, checklist, mcs, tc=None):
    """Oude examenvraag. mcs = lijst van M(...)-dicts zonder id (id wordt gezet)."""
    d = O("ex:" + exid, sectie, concepten, vraag, model, checklist, tc)
    for i, m in enumerate(mcs, 1):
        m["id"] = f"ex:{exid}.mc{i}"
    d["_mc"] = mcs
    return d


def m(sectie, concepten, vraag, juist, fouten, uitleg, tc=None):
    """MC-afgeleide van een oude vraag (id volgt later)."""
    return M(None, sectie, concepten, vraag, juist, fouten, uitleg, tc)
