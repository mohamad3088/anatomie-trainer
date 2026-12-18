"""Morfologie der tanden: lijst van alles met teControleren (voor TE_CONTROLEREN.md). Print Markdown."""
import json, sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
inh = Path(__file__).resolve().parents[2] / "src" / "vakken" / "morfologie" / "inhoud"
laad = lambda n: json.loads((inh / f"{n}.json").read_text(encoding="utf-8"))

def lijst(items, sleutel):
    return [i for i in items if i.get("teControleren")]

uit = ["## Morfologie der tanden", ""]
def blok(titel, items, tekst):
    if not items: return
    uit.extend([f"### {titel} ({len(items)})", ""])
    for i in items: uit.append(f"- {tekst(i)}")
    uit.append("")

blok("Tandrecords", [t for t in laad("tanden") if t.get("teControleren")], lambda t: f"**{t['fdi']}** {t['naam']}: {t.get('twijfel', '')}")
blok("Kenmerkentabel", [c for c in laad("kenmerken")["cellen"] if c.get("teControleren")], lambda c: f"{c['tand']} · {c['kolom']} = {c['waarde']} ({c.get('bron', '')})")
blok("Meerkeuzevragen", [v for v in laad("vragen") if v.get("teControleren")], lambda v: f"`{v['id']}` {v['stam'][:120]}{' — ' + v['twijfel'] if v.get('twijfel') else ''}")
blok("Open vragen", [v for v in laad("open") if v.get("teControleren")], lambda v: f"`{v['id']}` {v.get('vraag', v.get('stam', ''))[:120]}{' — ' + v['twijfel'] if v.get('twijfel') else ''}")
blok("Leeftijdsgevallen", [v for v in laad("leeftijd") if v.get("teControleren")], lambda v: f"`{v['id']}` {v.get('leeftijdVan')}–{v.get('leeftijdTot')}{' — ' + v['twijfel'] if v.get('twijfel') else ''}")
blok("Herkenningsbeelden", [b for b in laad("beelden") if b.get("teControleren")], lambda b: f"`{b['id']}` fdi {b['fdi']} ({b['antwoordBron']}): {b.get('uitleg', '')[:160]}")
print("\n".join(uit).rstrip())
