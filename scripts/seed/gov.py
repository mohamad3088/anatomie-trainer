"""Grote open vragen ("Bespreek de anatomie van …") zoals op de oude examens. De modelantwoorden worden VERBATIM
samengesteld uit de bestaande structuren (geen nieuwe feiten). Idempotent op id."""
import json, glob, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2] / "src" / "content"
S = {}
for f in glob.glob(str(ROOT / "H*.json")):
    for s in json.loads(pathlib.Path(f).read_text(encoding="utf-8"))["structuren"]: S[s["id"]] = s

def T(i, *props, naam=True):
    s = S[i]; e = s["eigenschappen"]; delen = []
    for p in props or [k for k in ("origo", "insertie", "innervatie", "functie", "inhoud", "verloop", "segmenten", "klinisch") if k in e]:
        v = e.get(p)
        if not v: continue
        v = v if isinstance(v, str) else " ".join(v)
        delen.append(v if p in ("inhoud",) else f"{p}: {v}")
    return (f"{s['naam']}: " if naam else "") + "; ".join(delen)

def G(id_, h, vraag, onderdelen, bron):
    ids = sorted({i for _, items in onderdelen for i, _ in items})
    return {"id": id_, "hoofdstuk": h, "vraag": vraag, "bron": bron, "structuurIds": ids,
            "onderdelen": [{"label": lab, "tekst": " — ".join(T(i, *p) for i, p in items)} for lab, items in onderdelen]}

BR = "samenvatting + oefenvragen/oude examens (Drive)"
GOV = [
 G("gov-rectus-abdominis", "H7", "Bespreek de anatomie van de m. rectus abdominis, samen met zijn bezenuwing en functie, en bouw van de rectusschede.", [
   ("Origo en insertie", [("m-rectus-abdominis", ("origo", "insertie"))]),
   ("Bezenuwing", [("m-rectus-abdominis", ("innervatie",))]),
   ("Functie en bouw", [("m-rectus-abdominis", ("functie",))]),
   ("Rectusschede", [("weefsel-rectusschede", ("inhoud",))]),
   ("Linea alba", [("begrip-linea-alba", ())]),
   ("Klinisch", [("weefsel-rectusschede", ("klinisch",))])], BR),
 G("gov-diafragma", "H6", "Bespreek de anatomie van het diafragma, samen met de bezenuwing en de functie.", [
   ("Bouw en inhoud", [("begrip-diaphragma", ())]),
   ("Pars sternalis, costalis en lumbalis", [("begrip-pars-sternalis", ()), ("begrip-pars-costalis", ()), ("begrip-pars-lumbalis", ())]),
   ("Ligamenta arcuata", [("lig-arcuatum-medianum", ()), ("lig-arcuatum-mediale", ()), ("lig-arcuatum-laterale", ())]),
   ("Doorgangen", [("begrip-hiatus-aorticus", ()), ("begrip-foramen-venae-cavae", ()), ("begrip-hiatus-oesophageus", ())]),
   ("Bezenuwing en bloedvoorziening", [("nerv-phrenicus", ("segmenten", "verloop")), ("vat-phrenica-superior", ()), ("vat-phrenica-inferior", ())]),
   ("Klinisch", [("nerv-phrenicus", ("klinisch",))])], BR),
 G("gov-lieskanaal", "H7", "Bespreek de anatomie van het lieskanaal en hoe een directe en een indirecte liesbreuk van elkaar verschillen.", [
   ("Ligging en verloop", [("regio-canalis-inguinalis", ())]),
   ("Uitwendige en inwendige liesopening", [("begrip-uitwendige-liesopening", ()), ("begrip-inwendige-liesopening", ())]),
   ("Dak en achterwand", [("begrip-falx-inguinalis", ())]),
   ("Inhoud", [("begrip-funiculus", ())]),
   ("Indirecte liesbreuk", [("begrip-indirecte-liesbreuk", ())]),
   ("Directe liesbreuk", [("begrip-directe-liesbreuk", ()), ("begrip-trigonum-inguinale", ())])], BR),
 G("gov-intercostaalspieren", "H6", "Vergelijk de anatomie van de verschillende intercostaalspieren (vezelrichting, functie) en bespreek de intercostaalbundel.", [
   ("Mm. intercostales externi", [("m-intercostales-externi", ())]),
   ("Mm. intercostales interni", [("m-intercostales-interni", ())]),
   ("Mm. intercostales intimi", [("m-intercostales-intimi", ())]),
   ("Intercostaalbundel", [("begrip-bundel", ())]),
   ("Nn. intercostales", [("nerv-intercostales", ())])], BR),
 G("gov-doorgangen-bekken", "H3", "Bespreek de anatomische doorgangen waar structuren vanuit het bekken naar het onderste lidmaat kunnen passeren.", [
   ("Ligamenten die de foramina begrenzen", [("lig-sacrospinale", ("functie",)), ("lig-sacrotuberale", ("functie",))]),
   ("Foramen ischiadicum majus", [("botdeel-foramen-ischiadicum-majus", ())]),
   ("Foramen ischiadicum minus", [("botdeel-foramen-ischiadicum-minus", ())]),
   ("Canalis obturatorius", [("botdeel-canalis-obturatorius", ())])], BR),
 G("gov-levator-ani", "H3", "Bespreek de m. levator ani: de verschillende delen, hun functie en hun bezenuwing.", [
   ("Overzicht", [("m-levator-ani", ())]),
   ("M. puborectalis", [("m-puborectalis", ())]),
   ("M. pubococcygeus", [("m-pubococcygeus", ())]),
   ("M. iliococcygeus", [("m-iliococcygeus", ())]),
   ("Diaphragma pelvis (met m. coccygeus)", [("begrip-diaphragma-pelvis", ()), ("m-coccygeus", ())])], BR),
]
by_h = {}
for g in GOV: by_h.setdefault(g["hoofdstuk"], []).append(g)
for h, lijst in by_h.items():
    p = ROOT / f"{h}.json"; d = json.loads(p.read_text(encoding="utf-8"))
    huidig = {g["id"]: g for g in d.get("grotevragen", [])}
    for g in lijst: huidig[g["id"]] = g
    d["grotevragen"] = list(huidig.values())
    p.write_text(json.dumps(d, ensure_ascii=False, indent=2), encoding="utf-8")
    print(h, len(d["grotevragen"]), "grote vragen")
