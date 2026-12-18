import json
OUT = r'C:/Users/Hussam Maiasa/Desktop/geneeskunde/anatomie-trainer-morf/src/vakken/morfologie/inhoud/'
V = {v["id"]: v for v in json.load(open(OUT + 'vragen.json', encoding='utf-8'))}
L = []

def q4(*types):  # types per kwadrantcijfer (1..8 of 1..5) -> alle 4 kwadranten
    return types

def melk(*t):  # t uit 1..5 -> 5x,6x,7x,8x
    return [k * 10 + x for k in (5, 6, 7, 8) for x in t]

def defi(*t):
    return [k * 10 + x for k in (1, 2, 3, 4) for x in t]

def g(id, van, tot, aanwezig, redenering, bron, beeld=None, vraag=None, opties=None, tc=False):
    d = {"id": id, "leeftijdVan": van, "leeftijdTot": tot, "aanwezig": sorted(set(aanwezig))}
    if beeld: d["beeld"] = beeld
    if vraag: d["vraag"] = vraag
    if opties: d["opties"] = opties
    d["redenering"] = redenering
    d["bron"] = bron
    if tc: d["teControleren"] = True
    L.append(d)

B62 = "H6 › 6.2 doorbraaktijden melkgebit"
B62D = "H6 › 6.2 doorbraaktijden definitief gebit"
B63 = "H6 › 6.3"

# ------------------------------------------------------------ voorbeeld uit de les
g("lf-h6-model", 8, 9,
  defi(1, 2, 6) + melk(3, 4, 5),
  "Boven- en onderkaak: definitieve centrale en laterale snijtanden, melkhoektand, eerste en tweede melkmolaar, eerste definitieve molaar. Laatst doorgebroken: de laterale bovensnijtand (8–9 jaar) → ondergrens. Eerste die ontbreekt: de definitieve onderhoektand (9–10 jaar) → bovengrens. Dus ±8–9 jaar.",
  "H6 › 6.3 voorbeeld uit de les (model, dia 23)", beeld="leeftijd/h6_d23.jpg",
  vraag="Schat de leeftijd van dit kind (model van boven- en onderkaak).",
  opties=[{"tekst": "6–7 jaar", "juist": False, "waarom": "Op 6–7 jaar zijn alleen de eerste molaren en de centrale ondersnijtanden gewisseld; hier staan ook al definitieve laterale snijtanden boven."},
          {"tekst": "7–8 jaar", "juist": False, "waarom": "De laterale bovensnijtand (8–9 jaar) is al doorgebroken, dus minstens 8 jaar."},
          {"tekst": "8–9 jaar", "juist": True},
          {"tekst": "9–10 jaar", "juist": False, "waarom": "Dan zou de definitieve onderhoektand (9–10 jaar) er al staan; hier staan nog melkhoektanden."},
          {"tekst": "10–11 jaar", "juist": False, "waarom": "Dan zouden ook de onderhoektanden en de eerste premolaren gewisseld zijn; hier staan nog alle melkmolaren."}])

g("lf-melk-20", 2, 6, melk(1, 2, 3, 4, 5),
  "Alle 20 melktanden aanwezig, nog geen enkele definitieve tand. Laatst doorgebroken: de tweede bovenmelkmolaar (24–30 maanden) → ondergrens ±2 jaar. Eerste die ontbreekt: de eerste definitieve molaar en de centrale ondersnijtand (6–7 jaar) → bovengrens 6 jaar. Antwoord in de les: ±4–5 jaar (2–6 jaar).",
  "H6 › 6.3 (les); H6 › 6.2 het grote schema")

# ------------------------------------------------------------ stadia (ontwikkelingsschema, dia 84–88)
g("lf-6m", 0.5, 0.58, [71, 81],
  "Enkel de centrale ondersnijtanden (6 maanden). Eerste die ontbreekt: de laterale ondersnijtand (7 maanden). Dus ±6 maanden.",
  B62 + "; " + B63 + " stadia")
g("lf-9m", 0.75, 1.0, melk(1, 2),
  "Alle melksnijtanden, ook de laterale bovensnijtand (9 maanden, de laatste snijtand). Eerste die ontbreekt: de eerste ondermelkmolaar (12 maanden). Dus ±9–12 maanden.",
  B62 + "; " + B63 + " stadia")
g("lf-12m", 1.0, 1.17, melk(1, 2) + [74, 84],
  "Alle melksnijtanden + de eerste ondermelkmolaren (12 maanden). Eerste die ontbreekt: de eerste bovenmelkmolaar (14 maanden). Dus ±12–14 maanden.",
  B62 + "; " + B63 + " stadia")
g("lf-18m", 1.5, 1.67, melk(1, 2, 3, 4),
  "Snijtanden, eerste melkmolaren (12–14 maanden) en hoektanden; de bovenhoektand (18 maanden) is de laatste. Eerste die ontbreekt: de tweede ondermelkmolaar (20 maanden). Dus ±18–20 maanden.",
  B62 + "; " + B63 + " stadia")
g("lf-24m", 2.0, 2.5, melk(1, 2, 3, 4, 5),
  "Ook de tweede melkmolaren zijn doorgebroken (onder 20 maanden, boven 24–30 maanden): alle 20 melktanden. Dus minstens ±2 jaar; volledig in occlusie rond 2½–3 jaar.",
  B62 + "; " + B63 + " stadia")
g("lf-3j", 2.5, 6, melk(1, 2, 3, 4, 5),
  "Alle 20 melktanden in occlusie (rond 3 jaar). Geen enkele definitieve tand: de eerste molaar (6–7 jaar) ontbreekt nog → bovengrens 6 jaar. Op tanden alleen niet te onderscheiden van 4–5 jaar; vanaf 5 jaar begint de wortelresorptie van de melksnijtanden (alleen op een radiografie of schema te zien).",
  "H6 › 6.2 het grote schema; " + B63 + " stadia")
g("lf-6-7j", 6, 7, [m for m in melk(1, 2, 3, 4, 5) if m not in (71, 81)] + [31, 41] + defi(6),
  "Eerste definitieve molaren (6–7 jaar) distaal van de tweede melkmolaren en de definitieve centrale ondersnijtanden (6–7 jaar); de rest zijn melktanden. Eerste die ontbreekt: de laterale ondersnijtand en de centrale bovensnijtand (7–8 jaar). Dus ±6–7 jaar.",
  B62D + "; " + B63 + " stadia")
g("lf-8-9j", 8, 9, defi(1, 2, 6) + melk(3, 4, 5),
  "Alle definitieve snijtanden (de laterale bovensnijtand, 8–9 jaar, als laatste) en eerste molaren; hoektanden en melkmolaren zijn nog melktanden. Eerste die ontbreekt: de onderhoektand (9–10 jaar). Dus ±8–9 jaar.",
  B62D + "; " + B63 + " stadia")
g("lf-9-10j", 9, 10, defi(1, 2, 6) + [33, 43] + [53, 63] + melk(4, 5),
  "Definitieve snijtanden, eerste molaren en onderhoektanden (9–10 jaar); boven staat nog de melkhoektand, alle melkmolaren staan er nog. Eerste die ontbreekt: de eerste premolaren (boven 10–11, onder 10–12 jaar). Dus ±9–10 jaar.",
  B62D + "; " + B63 + " stadia", tc=True)
g("lf-11-12j", 11, 12, defi(1, 2, 3, 4, 5, 6),
  "Alle premolaren (de tweede onderpremolaar, 11–12 jaar, als laatste) en de bovenhoektanden (11–12 jaar) zijn doorgebroken: geen melktanden meer. Eerste die ontbreekt: de tweede molaar (12–13 jaar). Dus ±11–12 jaar.",
  B62D + "; " + B63 + " stadia")
g("lf-12-13j", 12, 13, defi(1, 2, 3, 4, 5, 6, 7),
  "Ook de tweede molaren (12–13 jaar) zijn doorgebroken: 28 definitieve tanden. Eerste die ontbreekt: de derde molaar (17–22 jaar). Dus minstens ±12–13 jaar.",
  B62D + "; " + B63 + " stadia")
g("lf-15j", 13, 17, defi(1, 2, 3, 4, 5, 6, 7),
  "Alle 28 definitieve tanden, volledig in occlusie rond 15 jaar; nog geen wijsheidstanden (17–22 jaar). Op de tanden alleen: ouder dan ±12–13 en jonger dan ±17 jaar.",
  B62D + "; H6 › 6.2 het grote schema; " + B63 + " stadia")

# ------------------------------------------------------------ dia 83: wisselgebit bovenkaak
g("lf-h6-d83", 12, 13, [11, 13, 14, 55, 16, 17, 21, 23, 24, 65, 26, 27],
  "Bovenkaak (Z2: definitieve centrale snijtand, geen laterale snijtand, definitieve hoektand, eerste premolaar, tweede melkmolaar, eerste en tweede molaar). De tweede molaren (12–13 jaar) staan al in de boog, net als de bovenhoektanden (11–12) en de eerste premolaren; de tweede bovenmelkmolaren staan er nog (de tweede premolaar, 10–12 jaar, is nog niet door). Laatst doorgebroken: de tweede molaar → ±12 jaar; de achterblijvende melkmolaar wijst op een late tweede premolaar.",
  "Z2 A14; H6 › 6.6; H6 › 6.2 doorbraaktijden definitief gebit; H6 › 6.3", beeld="leeftijd/h6_d83.jpg",
  vraag="Schat de leeftijd op basis van deze bovenkaak (wisselgebit).",
  opties=[{"tekst": "6–7 jaar", "juist": False, "waarom": "Op 6–7 jaar zijn alleen de eerste molaren doorgebroken; hier staan ook al hoektanden, premolaren en tweede molaren."},
          {"tekst": "8–9 jaar", "juist": False, "waarom": "Op 8–9 jaar staan nog melkhoektanden en beide melkmolaren; hier zijn de hoektanden al definitief."},
          {"tekst": "10–11 jaar", "juist": False, "waarom": "De tweede molaren (12–13 jaar) staan al in de boog, dus ouder dan 10–11."},
          {"tekst": "12–13 jaar", "juist": True},
          {"tekst": "> 17 jaar", "juist": False, "waarom": "Dan zouden alle melktanden gewisseld zijn; hier staat nog een tweede melkmolaar."}],
  tc=True)

# ------------------------------------------------------------ proefexamen
def pe(id, vid, van, tot, aanwezig, beeld):
    v = V[vid]
    g(id, van, tot, aanwezig, v["uitleg"], v["bron"], beeld=beeld, vraag=v["stam"],
      opties=v["opties"], tc=True)

pe("lf-pe-04", "pe-04", 9, 10, defi(1, 2, 6) + [33, 43, 53, 63] + melk(4, 5), "proef/d04.png")
pe("lf-pe-09", "pe-09", 6, 7, [51, 52, 53, 54, 55, 61, 62, 63, 64, 65, 16, 26], "proef/d09.png")
pe("lf-pe-18", "pe-18", 11, 12, [m for m in defi(1, 2, 3, 4, 5, 6) if m not in (13, 23)] + [53, 63], "proef/d18.png")

json.dump(L, open(OUT + 'leeftijd.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(L))
