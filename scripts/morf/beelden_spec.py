"""Specificatie van de beeldbank (Morfologie der tanden).

Elke Woelfel-afbeelding in de dia's is een schermafdruk uit de Woelfel-app met bovenaan het label
"Tooth <n> <aanzicht>" (universele nummering). Dat label wordt weggesneden; het nummer wordt omgezet naar FDI.
"""
from __future__ import annotations

SPEC: list[dict] = []

UNIV = {8: 11, 7: 12, 6: 13, 5: 14, 4: 15, 3: 16, 2: 17, 9: 21, 10: 22, 11: 23, 12: 24, 13: 25, 14: 26, 15: 27,
        24: 31, 23: 32, 22: 33, 21: 34, 20: 35, 19: 36, 18: 37, 25: 41, 26: 42, 27: 43, 28: 44, 29: 45, 30: 46, 31: 47}
AANZ_EN = {"V": "Facial", "L": "Lingual", "M": "Mesial", "D": "Distal", "O": "Occlusal"}
VOLGORDE = ["V", "L", "M", "D", "O"]
DECK = {"h2": "DEFINITIEVE SNIJTANDEN", "h3": "DEFINITIEVE HOEKTANDEN", "h4": "DEFINITIEVE PREMOLAREN",
        "h5": "DEFINITIEVE MOLAREN", "h6": "MELK-EN WISSELGEBIT"}
HFD = {"h2": "H2", "h3": "H3", "h4": "H4", "h5": "H5", "h6": "H6"}


def tand_id(fdi: int) -> str:
    q, n = divmod(fdi, 10)
    q = {1: 1, 2: 1, 3: 4, 4: 4, 5: 5, 6: 5, 7: 8, 8: 8}[q]
    return f"t{q}{n}"


def item(id_, bestand, fdi, panelen, soort, antwoordBron, bron, moeilijkheid, **kw):
    d = dict(id=id_, bestand=bestand, fdi=fdi, tand=tand_id(fdi), panelen=panelen, soort=soort,
             antwoordBron=antwoordBron, bron=bron, moeilijkheid=moeilijkheid)
    d.update(kw)
    SPEC.append(d)


# ---------------------------------------------------------------- Woelfel-app (dia's met foto's)
def woelfel(key, dia, pagina, univ, xrefs, antwoordBron, les=None, enkel=("V", "O")):
    fdi = UNIV[univ]
    labels = ", ".join(f"Tooth {univ} {AANZ_EN[a]}" for a in VOLGORDE if a in xrefs)
    bron = (f"dia {HFD[key]} {dia} (p{pagina}, {DECK[key]}); Woelfel-foto, label in de ingebedde afbeelding: "
            f"Tooth {univ} (universeel) = {fdi}")
    if les:
        bron += f"; {les}"
    pan = [dict(bron=("x", key, xrefs[a]), crop="auto", aanzicht=a) for a in VOLGORDE if a in xrefs]
    basis = f"{key}_d{dia:02d}"
    item(f"b-{key}-{dia:03d}-set", f"beeld/{basis}_set.jpg", fdi, pan, "foto", antwoordBron, bron, 2)
    for a in enkel:
        if a in xrefs:
            item(f"b-{key}-{dia:03d}-{a.lower()}", f"beeld/{basis}_{a.lower()}.jpg", fdi,
                 [dict(bron=("x", key, xrefs[a]), crop="auto", aanzicht=a)], "foto", antwoordBron, bron, 3)


LES2 = "les 2 transcript (prof: \"Dit is tand nummer 11\" / \"tand nummer 12\" / \"31\" / \"32\")"
LES3 = "les 3 transcript (prof benoemt 13, 43, 23, 33)"
LES4 = "les 4 transcript (prof benoemt 14, 15, 44, 45)"
LES5 = "les 5 transcript (prof benoemt 16, 17, 46, 47)"

# H2 snijtanden
woelfel("h2", 61, 31, 8, dict(V=700, M=702, D=704, L=706, O=708), "les", LES2, enkel=("V", "L", "O"))
woelfel("h2", 62, 31, 7, dict(V=712, M=710, D=714, L=716, O=718), "les", LES2, enkel=("V", "L", "O"))
woelfel("h2", 65, 33, 9, dict(V=761, L=763, D=765, M=767, O=769), "dia", enkel=("V", "M"))
woelfel("h2", 66, 33, 10, dict(V=771, D=773, M=775, L=777), "dia", enkel=("V", "L"))
woelfel("h2", 69, 35, 24, dict(V=816, D=818, M=820, L=822, O=824), "les", LES2, enkel=("V", "L", "O"))
woelfel("h2", 70, 35, 23, dict(M=826, V=828, D=830, L=832, O=834), "les", LES2, enkel=("V", "L", "O"))
woelfel("h2", 73, 37, 25, dict(V=876, D=878, M=880, L=882, O=884), "dia", enkel=("V", "M"))
woelfel("h2", 74, 37, 26, dict(V=886, D=888, M=890, L=892, O=894), "dia", enkel=("V", "O"))
# H3 hoektanden
woelfel("h3", 40, 20, 6, dict(V=400, D=404, M=406, L=408, O=453), "les", LES3, enkel=("V", "L", "O"))
woelfel("h3", 41, 21, 27, dict(V=435, D=437, M=439, L=441, O=443), "les", LES3, enkel=("V", "L", "O"))
woelfel("h3", 42, 21, 11, dict(V=445, M=447, D=449, L=451, O=410), "les", LES3, enkel=("V", "M"))
woelfel("h3", 43, 22, 22, dict(V=490, D=492, M=494, L=496, O=498), "les", LES3, enkel=("V", "M"))
# H4 premolaren
woelfel("h4", 58, 58, 5, dict(O=753, V=755, D=757, M=759, L=761), "les", LES4, enkel=("V", "M", "O"))
woelfel("h4", 59, 59, 4, dict(V=783, D=785, M=787, L=789, O=791), "les", LES4, enkel=("V", "M", "O"))
woelfel("h4", 60, 60, 28, dict(V=813, D=815, M=817, L=819, O=821), "les", LES4, enkel=("V", "M", "O"))
woelfel("h4", 61, 61, 29, dict(V=843, D=845, M=847, L=849, O=851), "les", LES4, enkel=("V", "L", "O"))
woelfel("h4", 62, 62, 12, dict(V=873, D=875, M=877, L=879, O=881), "dia", enkel=("V", "O"))
woelfel("h4", 63, 63, 13, dict(V=903, D=905, M=907, L=909, O=911), "dia", enkel=("V", "O"))
woelfel("h4", 64, 64, 21, dict(V=933, D=935, M=937, L=939, O=941), "dia", enkel=("V", "O"))
woelfel("h4", 65, 65, 20, dict(V=964, D=966, M=968, L=970, O=972), "dia", enkel=("V", "O"))
# H5 molaren
woelfel("h5", 65, 33, 3, dict(V=817, D=819, M=821, L=823, O=825), "les", LES5, enkel=("V", "L", "O"))
woelfel("h5", 66, 33, 2, dict(V=827, D=829, M=831, L=833, O=835), "les", LES5, enkel=("V", "L", "O"))
woelfel("h5", 68, 34, 30, dict(V=882, D=884, M=886, L=888, O=890), "les", LES5, enkel=("V", "L", "O"))
woelfel("h5", 69, 35, 31, dict(V=927, D=929, M=931, L=933, O=935), "les", LES5, enkel=("V", "L", "O"))
woelfel("h5", 71, 36, 14, dict(V=982, L=984, D=986, M=988, O=990), "dia", enkel=("V", "O"))
woelfel("h5", 72, 36, 15, dict(V=992, L=994, D=996, M=998, O=1000), "dia", enkel=("V", "O"))
woelfel("h5", 74, 37, 19, dict(V=1047, D=1049, M=1051, L=1053, O=1055), "dia", enkel=("V", "O"))
woelfel("h5", 75, 38, 18, dict(V=1092, D=1094, M=1096, L=1098, O=1100), "dia", enkel=("V", "O"))


# ---------------------------------------------------------------- echte foto's van getrokken tanden (Toledo-dia's)
# De prof toont ze zonder nummer ("zoek zelf"); benoemd op morfologie, daarom antwoordBron "zelf" en teControleren.
# Of het de linker of rechter tand is, valt op deze foto's niet zeker te zeggen: fdi = type (kwadrant 1/4),
# en geen mesiale kant aangegeven.
AANZ_ECHT = ["V", "L", "M", "D", "O"]


def echt(key, dia, pagina, fdi, xrefs, uitleg, antwoordBron="zelf", enkel=(), extra=""):
    bron = f"dia {HFD[key]} {dia} (p{pagina}, {DECK[key]}); eigen foto's van een getrokken tand, P = L-aanzicht{extra}"
    pan = [dict(bron=("x", key, xrefs[a]), crop=None, aanzicht=a, mesiaal=None) for a in AANZ_ECHT if a in xrefs]
    basis = f"{key}_d{dia:02d}"
    tc = dict(uitleg=uitleg, teControleren=True)
    item(f"b-{key}-{dia:03d}-set", f"beeld/{basis}_set.jpg", fdi, pan, "foto", antwoordBron, bron, 2, **tc)
    for a in enkel:
        item(f"b-{key}-{dia:03d}-{a.lower()}", f"beeld/{basis}_{a.lower()}.jpg", fdi,
             [dict(bron=("x", key, xrefs[a]), crop=None, aanzicht=a, mesiaal=None)], "foto", antwoordBron, bron, 3, **tc)


echt("h2", 77, 39, 11, dict(V=936, L=938, M=945, D=940, O=942),
     "Bovensnijtand: (1) de kroon staat onderaan, de wortel bovenaan zoals bij boventanden en de wortel is kegelvormig "
     "en rond; (2) de kroon is breed tegenover haar lengte (ongeveer 8/10) met bijna rechte hoeken aan de snijrand, "
     "typisch voor de centrale en niet voor de smallere, afgeronde laterale; (3) palatinaal duidelijk cingulum en "
     "marginale kammen, proximaal de driehoekige snijtandvorm. Kant (11 of 21) niet zeker.")
echt("h2", 79, 40, 12, dict(V=992, L=1000, M=994, D=996, O=998),
     "Laterale bovensnijtand: (1) kroon onderaan, smalle kroon met afgeronde hoeken aan de snijrand; (2) palatinaal "
     "een diepe linguale put/groeve aan het cingulum (donkere lijn), typisch voor 12/22; (3) incisaal een eerder ronde, "
     "kleine omtrek. Kant (12 of 22) niet zeker.")
echt("h4", 70, 70, 15, dict(V=1058, L=1060, M=1056, D=1054, O=1062),
     "Tweede bovenpremolaar volgens de verborgen dia-tekst \"15\": (1) kroon onderaan (boventand) met twee knobbels "
     "(V en P) die ongeveer even hoog zijn in het proximale aanzicht; (2) occlusaal een ovale omtrek met korte centrale "
     "groeve; (3) let op: deze tand heeft twee wortelpunten, wat eerder bij 14 hoort, daarom te controleren.",
     antwoordBron="dia", extra="; in de dia staat de tekst \"15\" (niet zichtbaar op de foto)")
echt("h4", 71, 71, 15, dict(V=1089, L=1091, M=1087, D=1085, O=1093),
     "Tweede bovenpremolaar: (1) kroon onderaan (boventand) met één enkele, lange wortel; (2) proximaal twee knobbels "
     "(V en P) van bijna gelijke hoogte, bij 14 is de V-knobbel duidelijk hoger; (3) occlusaal een ovale, symmetrische "
     "omtrek met korte centrale groeve. Kant (15 of 25) niet zeker.")
echt("h4", 72, 72, 14, dict(V=1119, L=1121, M=1115, D=1117, O=1123), enkel=("O",),
     uitleg="Eerste bovenpremolaar: (1) kroon onderaan (boventand) en in het mesiale en distale aanzicht twee "
     "gescheiden wortels (V en P); (2) de V-knobbel is duidelijk hoger dan de P-knobbel; (3) occlusaal een hoekige, "
     "zeshoekige omtrek met lange centrale groeve. Kant (14 of 24) niet zeker.")
echt("h4", 75, 75, 45, dict(V=1166, L=1168, M=1160, D=1162, O=1164), enkel=("O",),
     uitleg="Tweede onderpremolaar: (1) kroon bovenaan (ondertand) met één wortel; (2) occlusaal drie knobbels "
     "(één V en twee L) met een Y-vormig groevenpatroon, typisch voor 45/35 (driecuspidaal type); (3) de linguale "
     "knobbels zijn goed ontwikkeld en bijna even hoog als de V-knobbel, anders dan bij 44. Kant (45 of 35) niet zeker.")
echt("h5", 79, 40, 47, dict(V=1203, L=1211, M=1205, D=1209, O=1207), enkel=("O",),
     uitleg="Tweede ondermolaar: (1) kroon bovenaan (ondertand) met twee wortels (M en D) die dicht bij elkaar "
     "staan; (2) occlusaal vier knobbels met een kruisvormig (+) groevenpatroon en rechthoekige omtrek, zonder "
     "distale knobbel; (3) vestibulair maar één V-groeve (twee V-knobbels), de 46 heeft er drie. Kant (47 of 37) niet zeker.")


# ---------------------------------------------------------------- melktanden (H6, Woelfel-boek en tekeningen)
WK = "Woelfel (Lippincott)"


def melk(id_, bestand, fdi, panelen, soort, bron, moeilijkheid, **kw):
    item(id_, bestand, fdi, panelen, soort, kw.pop("antwoordBron", "dia"), bron, moeilijkheid, **kw)


# PRIMARY DENTITION (facial) p25 x401: linkerhelft = RIGHTS (rechterhelft ook als RIGHTS gelabeld: drukfout, niet gebruikt)
FAC = {55: (0.037, 0.17, 0.156, 0.53), 54: (0.163, 0.16, 0.288, 0.53), 53: (0.29, 0.12, 0.362, 0.545),
       52: (0.366, 0.19, 0.432, 0.535), 51: (0.433, 0.17, 0.508, 0.535),
       85: (0.11, 0.56, 0.235, 0.92), 84: (0.236, 0.56, 0.361, 0.92), 83: (0.362, 0.54, 0.429, 0.93),
       82: (0.435, 0.55, 0.4885, 0.9), 81: (0.4885, 0.55, 0.535, 0.9)}
for f, b in FAC.items():
    melk(f"b-h6-025-{f}", f"beeld/h6_p25_fac_{f}.jpg", f,
         [dict(bron=("x", "h6", 401), crop=dict(box=b, licht=True, drempel=95), aanzicht="V")], "foto",
         f"dia H6 p25 (MELK-EN WISSELGEBIT), figuur 'PRIMARY DENTITION (facial)' uit {WK}: rij en volgorde in de "
         f"helft 'RIGHTS' geven {f}; losgesneden uit de reeks", 3, achtergrond=(0, 0, 0))

# PRIMARY DENTITION (lingual) p35 x486: links LEFTS, rechts RIGHTS
LIN = {65: (0.036, 0.15, 0.163, 0.55), 64: (0.165, 0.17, 0.275, 0.55), 63: (0.279, 0.17, 0.368, 0.55),
       62: (0.368, 0.17, 0.436, 0.55), 61: (0.436, 0.17, 0.52, 0.55),
       51: (0.52, 0.17, 0.608, 0.55), 52: (0.608, 0.15, 0.674, 0.55), 53: (0.674, 0.12, 0.756, 0.55),
       54: (0.756, 0.17, 0.877, 0.55), 55: (0.877, 0.17, 0.992, 0.55),
       75: (0.09, 0.565, 0.224, 0.94), 74: (0.224, 0.565, 0.346, 0.94), 73: (0.346, 0.565, 0.418, 0.94),
       72: (0.418, 0.565, 0.475, 0.94), 71: (0.475, 0.565, 0.523, 0.94),
       81: (0.523, 0.565, 0.571, 0.94), 82: (0.571, 0.565, 0.628, 0.94), 83: (0.628, 0.565, 0.703, 0.94),
       84: (0.703, 0.565, 0.826, 0.94), 85: (0.826, 0.565, 0.955, 0.94)}
for f, b in LIN.items():
    helft = "LEFTS" if f // 10 in (6, 7) else "RIGHTS"
    melk(f"b-h6-035-{f}", f"beeld/h6_p35_lin_{f}.jpg", f,
         [dict(bron=("x", "h6", 486), crop=dict(box=b, licht=True, drempel=125), aanzicht="L")], "foto",
         f"dia H6 p35 (MELK-EN WISSELGEBIT), figuur 'PRIMARY DENTITION (lingual)' uit {WK}: rij en volgorde in de "
         f"helft '{helft}' geven {f}; losgesneden uit de reeks", 3)

# losse Woelfel-foto's met onderschrift (onderschrift en letters weggesneden)
melk("b-h6-033-52", "beeld/h6_p33_52.jpg", 52,
     [dict(bron=("x", "h6", 474), crop=dict(box=(0.05, 0.03, 0.345, 0.81), licht=True, drempel=60), aanzicht="V")],
     "foto", f"dia H6 p33, {WK} fig. A 'Primary maxillary lateral incisor (right)' (D links, M rechts)", 3)
melk("b-h6-033-51", "beeld/h6_p33_51.jpg", 51,
     [dict(bron=("x", "h6", 474), crop=dict(box=(0.51, 0.03, 0.945, 0.81), licht=True, drempel=60), aanzicht="V")],
     "foto", f"dia H6 p33, {WK} fig. B 'Primary maxillary central incisor (right)' (D links, M rechts)", 3)
melk("b-h6-042-83", "beeld/h6_p42_83.jpg", 83,
     [dict(bron=("x", "h6", 611), crop=dict(box=(0.045, 0.03, 0.385, 0.84), licht=True, drempel=60), aanzicht="V")],
     "foto", f"dia H6 p42, {WK} fig. A 'Primary mandibular canine (right)' (D links, M rechts)", 3)
melk("b-h6-042-53", "beeld/h6_p42_53.jpg", 53,
     [dict(bron=("x", "h6", 611), crop=dict(box=(0.565, 0.03, 0.95, 0.84), licht=True, drempel=60), aanzicht="V")],
     "foto", f"dia H6 p42, {WK} fig. B 'Primary maxillary canine (right)' (D links, M rechts)", 3)


def melkset(pagina, xref, fdi, naam, delen, enkel_o=True):
    bron = f"dia H6 p{pagina} (MELK-EN WISSELGEBIT), {WK} '{naam}' (Buccal/proximaal/Occlusal); letters weggesneden"
    pan = [dict(bron=("x", "h6", xref), crop=dict(box=b, licht=True, drempel=60), aanzicht=a) for a, b in delen]
    melk(f"b-h6-{pagina:03d}-set", f"beeld/h6_p{pagina}_set.jpg", fdi, pan, "foto", bron, 2, achtergrond=(0, 0, 0))
    if enkel_o:
        o = [p for p in pan if p["aanzicht"] == "O"]
        melk(f"b-h6-{pagina:03d}-o", f"beeld/h6_p{pagina}_o.jpg", fdi, o, "foto", bron, 3, achtergrond=(0, 0, 0))


melkset(58, 769, 55, "Primary Maxillary Second Molar",
        [("V", (0.025, 0.06, 0.255, 0.8)), ("M", (0.335, 0.06, 0.578, 0.8)), ("O", (0.66, 0.06, 0.97, 0.8))])
melkset(62, 853, 85, "Primary Mandibular Second Molar",
        [("V", (0.025, 0.05, 0.285, 0.83)), ("D", (0.365, 0.05, 0.595, 0.83)), ("O", (0.68, 0.05, 0.97, 0.83))])
melkset(68, 962, 54, "Primary Maxillary First Molar",
        [("V", (0.02, 0.05, 0.26, 0.82)), ("D", (0.335, 0.05, 0.565, 0.82)), ("O", (0.65, 0.03, 0.962, 0.85))])
melkset(74, 1076, 84, "Primary Mandibular First Molar",
        [("V", (0.025, 0.01, 0.28, 0.87)), ("M", (0.365, 0.01, 0.56, 0.87)), ("O", (0.65, 0.1, 0.98, 0.76))])

# tekeningenvellen (5 aanzichten; V linksboven, L rechtsboven, O midden). Proximale tekeningen niet gebruikt
# (mesiaal/distaal niet zeker te onderscheiden). Occlusale oriëntatie niet zeker: geen mesiale kant.
TEK = [
    (38, 516, 51, "Centrale bovensnijtand", None,
     dict(V=(0.02, 0.03, 0.27, 0.47), L=(0.70, 0.03, 0.95, 0.46), O=(0.35, 0.43, 0.61, 0.58))),
    (39, 541, 52, "Laterale bovensnijtand (52)", None,
     dict(V=(0.03, 0.05, 0.25, 0.46), L=(0.77, 0.04, 0.98, 0.46), O=(0.41, 0.44, 0.62, 0.59))),
    (40, 569, 81, "Ondersnijtanden (centrale, 81)", None,
     dict(V=(0.02, 0.0, 0.18, 0.41), L=(0.81, 0.0, 0.98, 0.41), O=(0.44, 0.44, 0.58, 0.57))),
    (40, 571, 82, "Ondersnijtanden (laterale, 82)", None,
     dict(V=(0.03, 0.0, 0.18, 0.42), L=(0.78, 0.0, 0.97, 0.42), O=(0.40, 0.43, 0.55, 0.56))),
    (50, 687, 53, "Bovenhoektand (53)", None,
     dict(V=(0.0, 0.02, 0.19, 0.44), L=(0.71, 0.02, 0.92, 0.44), O=(0.355, 0.40, 0.60, 0.62))),
    (51, 701, 73, "Onderhoektand",
     "Type uit de dia (onderhoektand); kant zelf bepaald: de cuspidetop ligt in het V-aanzicht iets links van het "
     "midden, en bij de onderhoektand is de mesiale arm de kortste, dus mesiaal links = linkerkant (73).",
     dict(V=(0.03, 0.0, 0.22, 0.47), L=(0.74, 0.0, 0.95, 0.47), O=(0.42, 0.43, 0.6, 0.56))),
    (59, 783, 65, "2de bovenmelkmolaar",
     "Type uit de dia (2de bovenmelkmolaar); kant zelf bepaald: in het V-aanzicht is de linkse V-knobbel de grootste "
     "(MV), dus mesiaal links = linkerkant (65).",
     dict(V=(0.0, 0.02, 0.33, 0.42), L=(0.6, 0.02, 0.92, 0.42), O=(0.34, 0.38, 0.58, 0.62))),
    (64, 871, 85, "2de ondermelkmolaar",
     "Type uit de dia (2de ondermelkmolaar); kant zelf bepaald: van de drie V-knobbels is de linkse de kleinste "
     "(D-knobbel), dus mesiaal rechts = rechterkant (85).",
     dict(V=(0.06, 0.04, 0.37, 0.43), L=(0.65, 0.04, 0.97, 0.43), O=(0.36, 0.41, 0.66, 0.62))),
    (70, 982, 54, "1ste bovenmelkmolaar",
     "Type uit de dia (1ste bovenmelkmolaar); kant zelf bepaald: de lichte V-sleuf ligt distaal van het midden en "
     "de kleinere knobbel ligt links, dus mesiaal rechts = rechterkant (54).",
     dict(V=(0.06, 0.02, 0.33, 0.4), L=(0.68, 0.02, 0.96, 0.4), O=(0.39, 0.39, 0.63, 0.6))),
    (76, 1094, 84, "1ste ondermelkmolaar",
     "Type uit de dia (1ste ondermelkmolaar); kant zelf bepaald: de kroon is rechts hoger met de sterke "
     "cervicale kam (mesiaal kenmerk), dus mesiaal rechts = rechterkant (84).",
     dict(V=(0.03, 0.04, 0.33, 0.45), L=(0.6, 0.04, 0.92, 0.45), O=(0.31, 0.40, 0.60, 0.62))),
]
for pagina, xref, fdi, titel, kant, boxen in TEK:
    pan = [dict(bron=("x", "h6", xref), crop=dict(box=boxen[a], licht=False, drempel=215, wit=215), aanzicht=a,
                **({"mesiaal": None} if a == "O" else {})) for a in ("V", "L", "O")]
    kw = dict(achtergrond=(255, 255, 255))
    if kant:
        kw.update(uitleg=kant, teControleren=True)
    melk(f"b-h6-{pagina:03d}-tek{fdi}", f"beeld/h6_p{pagina}_tek_{fdi}.jpg", fdi, pan, "tekening",
         f"dia H6 p{pagina} (MELK-EN WISSELGEBIT), dia-titel '{titel}'; tekeningenvel met V, L en occlusaal aanzicht", 1,
         **kw)
