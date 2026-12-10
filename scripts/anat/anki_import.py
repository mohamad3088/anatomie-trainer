"""Zet de Anki-deck "Anatomie ARMIK drive" (.apkg, nieuw formaat) om naar JSON + verkleinde afbeeldingen.

Image-occlusion-kaarten worden opgeslagen als afbeelding + relatieve rechthoeken (0–1); cloze-kaarten als
opgeschoond HTML. Het .apkg-bestand wordt alleen gelezen (Python >= 3.14 voor compression.zstd).

Gebruik (vanuit anatomie-trainer/):  python -I scripts/anat/anki_import.py "C:/pad/naar/deck.apkg"
"""
import io
import json
import re
import sqlite3
import sys
import tempfile
import zipfile
from compression import zstd
from html import escape
from pathlib import Path

from PIL import Image

sys.stdout.reconfigure(encoding="utf-8")
WORTEL = Path(__file__).resolve().parents[2]
UIT_JSON = WORTEL / "src" / "vakken" / "anatomie" / "inhoud" / "anki.json"
UIT_FIGS = WORTEL / "public" / "figs-anki"
MAX_ZIJDE = 1800

HOOFDSTUK = {"de rug": "De rug", "hoofd hals": "Hoofd en hals", "thorax": "Thorax", "buikwand en bekken": "Buikwand en bekken"}
TAG_HOOFDSTUK = {"rug": "De rug", "buikwand": "Buikwand en bekken", "thorax": "Thorax", "hals_nek_hoofd": "Hoofd en hals"}
PREFIX_HOOFDSTUK = {"BOVENSTE LIDMAAT": "Bovenste lidmaat (Anatomie II)", "ONDERSTE LIDMAAT": "Onderste lidmaat (Anatomie II)", "ONDERSTE COMPARTIMENT": "Onderste lidmaat (Anatomie II)"}
SOORT = {"botten": "Botten", "spieren": "Spieren", "ligamenten": "Ligamenten", "zenuw": "Zenuwen", "organen": "Organen"}


def varint(b, i):
    r = s = 0
    while True:
        x = b[i]
        i += 1
        r |= (x & 0x7F) << s
        s += 7
        if not x & 0x80:
            return r, i


def media_lijst(raw):
    i, uit = 0, []
    while i < len(raw):
        _, i = varint(raw, i)
        ln, i = varint(raw, i)
        sub, i = raw[i : i + ln], i + ln
        j, naam = 0, None
        while j < len(sub):
            t, j = varint(sub, j)
            if t & 7 == 2:
                l, j = varint(sub, j)
                if t >> 3 == 1:
                    naam = sub[j : j + l].decode()
                j += l
            elif t & 7 == 0:
                _, j = varint(sub, j)
        uit.append(naam)
    return uit


TOEGESTAAN = {"div", "b", "u", "i", "br", "span", "sup", "sub", "img", "p", "ul", "ol", "li", "strong", "em"}


def schoon(html: str, bestandsnaam) -> str:
    """Enkel eenvoudige opmaak en afbeeldingen (via bestandsnaam -> webp) overhouden."""
    html = re.sub(r"[\uf000-\uf8ff\ufffd]", "•", html)

    def tag(m):
        sluit, naam, rest = m.group(1), m.group(2).lower(), m.group(3)
        if naam not in TOEGESTAAN:
            return ""
        if naam == "img" and not sluit:
            s = re.search(r'src="([^"]+)"', rest)
            f = bestandsnaam(s.group(1)) if s else None
            return f'<img src="{escape(f)}">' if f else ""
        return f"</{naam}>" if sluit else f"<{naam}>"

    html = re.sub(r"<script.*?</script>|<style.*?</style>", "", html, flags=re.S | re.I)
    html = re.sub(r"<(/?)([a-zA-Z0-9]+)([^>]*)>", tag, html)
    return re.sub(r"(<br>\s*){3,}", "<br><br>", html).strip()


def getal(x):
    return round(float(x), 1)


def attrs(tekst):
    return dict(re.findall(r'([\w:-]+)="([^"]*)"', tekst))


def svg_vormen(svg: str):
    """Maskers (met draaiing) en vaste labels uit een image-occlusion-svg, in pixels van de originele afbeelding.

    Maskers: [x, y, breedte, hoogte] of [x, y, breedte, hoogte, graden, cx, cy] bij een gedraaid masker.
    Labels (witte vakjes met tekst, altijd zichtbaar): {"r": [[x, y, b, h]], "t": [[x, y, grootte, tekst, transform, vet]]}.
    """
    w = float(re.search(r'width="([\d.]+)', svg).group(1))
    h = float(re.search(r'height="([\d.]+)', svg).group(1))
    labels = None
    m = re.search(r"<title>Labels</title>(.*?)</g>", svg, re.S)
    if m:
        svg = svg[: m.start()] + svg[m.end() :]
        r = [[getal(a["x"]), getal(a["y"]), getal(a["width"]), getal(a["height"])] for a in (attrs(x) for x in re.findall(r"<rect\b([^>]*)/?>", m.group(1))) if "x" in a and a.get("fill", "").lower() == "#ffffff"]
        t = []
        for tm in re.finditer(r"<text\b([^>]*)>(.*?)</text>", m.group(1), re.S):
            a = attrs(tm.group(1))
            t.append([getal(a.get("x", 0)), getal(a.get("y", 0)), getal(a.get("font-size", 24)), re.sub(r"<[^>]+>", "", tm.group(2)).strip(), (a.get("transform") or "").strip(), 1 if a.get("font-weight") == "bold" else 0])
        if r or t:
            labels = {"r": r, "t": t}
    vormen, actief = [], []
    for rm in re.finditer(r"<rect\b([^>]*)/?>", svg):
        a = attrs(rm.group(1))
        if not all(k in a for k in ("x", "y", "width", "height")):
            continue
        vorm = [getal(a["x"]), getal(a["y"]), getal(a["width"]), getal(a["height"])]
        d = re.match(r"rotate\(\s*([-\d.eE+]+)[ ,]+([-\d.eE+]+)[ ,]+([-\d.eE+]+)", a.get("transform", ""))
        if d and abs(float(d.group(1))) > 0.01:
            vorm += [getal(d.group(1)), getal(d.group(2)), getal(d.group(3))]
        if "qshape" in a.get("class", ""):
            actief.append(len(vormen))
        vormen.append(vorm)
    return vormen, actief, w, h, labels


def main():
    pad = Path(sys.argv[1])
    z = zipfile.ZipFile(pad)
    namen = media_lijst(zstd.decompress(z.read("media")))
    kaal = lambda b: b  # noqa: E731
    with tempfile.TemporaryDirectory() as tmp:
        db = Path(tmp) / "col.sqlite"
        db.write_bytes(zstd.decompress(z.read("collection.anki21b")))
        c = sqlite3.connect(db)
        decks = {r[0]: r[1].split("\x1f") for r in c.execute("select id,name from decks")}
        rijen = c.execute("select n.id,n.mid,n.flds,n.tags,min(k.did) from notes n join cards k on k.nid=n.id group by n.id order by n.id").fetchall()
        c.close()

    index = {n: str(k) for k, n in enumerate(namen)}
    UIT_FIGS.mkdir(parents=True, exist_ok=True)
    gemaakt = {}

    def lees(naam):
        d = z.read(index[naam])
        try:
            return zstd.decompress(d)
        except Exception:
            return d

    def webp(naam):
        if naam not in index or naam.lower().endswith(".svg"):
            return None
        if naam in gemaakt:
            return gemaakt[naam]
        uit = re.sub(r"[^A-Za-z0-9]+", "_", naam.rsplit(".", 1)[0]).strip("_")[:60] + ".webp"
        doel = UIT_FIGS / uit
        if not doel.exists():
            im = Image.open(io.BytesIO(lees(naam)))
            im = im.convert("RGBA" if im.mode in ("RGBA", "LA", "P") else "RGB")
            im.thumbnail((MAX_ZIJDE, MAX_ZIJDE))
            im.save(doel, "WEBP", quality=80, method=4)
        gemaakt[naam] = uit
        return uit

    kaarten, soorten = [], set()
    for nid, mid, flds, tags, did in rijen:
        f = flds.split("\x1f")
        tags = [t for t in tags.split() if t not in ("check", "???")]
        pad_deck = decks.get(did, [])[1:]
        hoofdstuk = HOOFDSTUK.get(pad_deck[0].lower()) if pad_deck else None
        if not hoofdstuk:
            hoofdstuk = next((TAG_HOOFDSTUK[t] for t in tags if t in TAG_HOOFDSTUK), "Overig")
        if hoofdstuk == "Overig":  # kaarten in de hoofdmap: het onderwerp staat vóór de dubbele punt
            tekst0 = re.sub(r"<[^>]+>|&nbsp;", " ", f[1] if len(f) >= 11 else f[0]).strip()
            m = re.match(r"^([^:]{2,40}):", re.sub(r"\s+", " ", tekst0))
            hoofdstuk = PREFIX_HOOFDSTUK.get(m.group(1).strip().upper(), "Overig") if m else "Overig"
        soort = SOORT.get(pad_deck[1].lower(), pad_deck[1]) if len(pad_deck) > 1 else ""
        soorten.add(soort)
        if len(f) >= 11:  # Image Occlusion Enhanced+
            plaatje = re.search(r'src="([^"]+)"', f[2])
            q = re.search(r'src="([^"]+)"', f[3])
            if not plaatje or not q or q.group(1) not in index:
                continue
            vormen, actief, w, h, labels = svg_vormen(lees(q.group(1)).decode("utf-8", "replace"))
            img = webp(plaatje.group(1))
            if not img or not actief:
                continue
            kaart = {"i": nid, "t": "io", "h": hoofdstuk, "s": soort, "kop": schoon(f[1], webp), "img": img, "w": int(round(w)), "hh": int(round(h)), "v": vormen, "a": actief}
            if labels:
                kaart["lab"] = labels
            extra = [schoon(x, webp) for x in (f[4], f[5], f[6], f[7], f[8])]
            if any(extra):
                kaart["extra"] = [x for x in extra if x]
        else:  # Cloze+
            kaart = {"i": nid, "t": "cl", "h": hoofdstuk, "s": soort, "tekst": schoon(f[0], webp)}
            if len(f) > 1 and f[1].strip():
                kaart["extra"] = [schoon(f[1], webp)]
        kaarten.append(kaart)

    UIT_JSON.parent.mkdir(parents=True, exist_ok=True)
    UIT_JSON.write_text(json.dumps({"bron": "Anatomie ARMIK drive (Anki)", "kaarten": kaarten}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(len(kaarten), "kaarten;", sum(k["t"] == "io" for k in kaarten), "afbeeldingskaarten;", len(gemaakt), "afbeeldingen")
    print("json", round(UIT_JSON.stat().st_size / 1e6, 2), "MB; figuren", round(sum(p.stat().st_size for p in UIT_FIGS.glob("*.webp")) / 1e6, 1), "MB")


main()
