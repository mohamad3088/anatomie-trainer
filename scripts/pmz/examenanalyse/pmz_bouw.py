import sys, os, json
S = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, S)
from pmz_data import V, ZITTINGEN

doel = sys.argv[1]
tab = open(os.path.join(S, "pmz_tabellen.md"), encoding="utf8").read()
blok = json.load(open(os.path.join(S, "pmz_blok.json"), encoding="utf8"))

def tabel(start):
    lines = tab.split("\n"); out = []; aan = False
    for ln in lines:
        if ln.startswith(start): aan = True
        if aan:
            if not ln.startswith("|"): break
            out.append(ln)
    return "\n".join(out)

ond = tabel("| # | Onderwerp")
hfd = tabel("| Hoofdstuk | Vragen")
proef = tabel("| Hoofdstuk | Aandeel")
niv = tabel("| Niveau |")

rows = ["| Id | Vraag (eigen woorden) | Type | Zittingen | Hoofdstuk · sectie | Onderwerp | Gedoceerd | Niveau | Opmerking |",
        "|---|---|---|---|---|---|---|---|---|"]
for r in V:
    ged = "nee" if r[7] else "ja"
    opm = (r[9] or "").replace("|", "/")
    rows.append(f"| `{r[0]}` | {r[1]} | {r[2]} | {', '.join(r[3])} | {r[4]} · {r[5]} | `{r[6]}` | {ged} | {r[8]} | {opm} |")

n = len(V); no = sum(r[2]=="open" for r in V); nb = n-no
voork = sum(len(r[3]) for r in V)
nng = sum(r[7] for r in V)
on = blok["onderwerpen"]
aantal = (f"**{n} vragen** ({no} open, {nb} begrippen) uit **{len(ZITTINGEN)} zittingen** in **{len(set(z[:5] for z in ZITTINGEN))} academiejaren** "
          f"(2008–2009 en 2013–2014 tot 2025–2026), samen **{voork} voorkomens**. **{nng}** vragen gaan over leerstof die niet meer gedoceerd wordt. "
          f"Ze vallen onder **{len(on)} onderwerpen**.")
top = ", ".join(f"`{x['slug']}` ({x['aantal']})" for x in on[:10])
kort = "\n".join([
 f"- Examen 2027: schriftelijk, **meerkeuze met giscorrectie** (+1 / 0 / −⅓), 22/01/2027 om 8u30. Aantal vragen en duur onbekend: we nemen **20 vragen** aan (te controleren). Vroeger alleen open vragen.",
 f"- {aantal}",
 f"- Top 10 klassiekers (aantal zittingen): {top}.",
 "- Zwaarste hoofdstukken in de oude examens: **PM6 biofilmcontrole** (bijna een derde), **PM7 fluoride** en **PM4 biofilm en speeksel**. Fluoride is over PM6 en PM7 samen het grootste thema.",
 "- **PM10–PM13** (individuele strategie, maatschappelijke mondzorg, organisatie) komen in de oude examens bijna alleen als begrip voor, maar zijn nu drie van de twaalf lessen: het proefexamen weegt daarom half op de oude examens en half op de lessen.",
 "- Stijl: vooral **mechanisme en verschil uitleggen** (niveau B) en **begrippen met het verband met de mond** (A). De prof wil **concepten, geen lijstjes of jaartallen**.",
 "- Niet meer gedoceerd: pompelmoes, ozon, sanguinaria. Het antwoord op 'CHX-lak of fluoridelak eerst?' is een eigen aanvulling.",
])
md = open(os.path.join(S, "pmz_sjabloon.md"), encoding="utf8").read()
for k, v in {"{{KORT}}": kort, "{{AANTALLEN}}": aantal, "{{VRAGEN}}": "\n".join(rows), "{{ONDERWERPEN}}": ond,
             "{{HOOFDSTUK}}": hfd, "{{PROEF}}": proef, "{{NIVEAU}}": niv,
             "{{JSON}}": json.dumps(blok, ensure_ascii=False, indent=1)}.items():
    assert k in md, k
    md = md.replace(k, v)
assert "{{" not in md
open(doel, "w", encoding="utf8", newline="\n").write(md)
print("geschreven", doel, len(md), "tekens")
