# Schrijft tanden.json, kenmerken.json en regels.json voor Morfologie der tanden.
import json, os, sys

UIT = r"C:\Users\Hussam Maiasa\Desktop\geneeskunde\anatomie-trainer-morf\src\vakken\morfologie\inhoud"

def K(a, tekst, bron, regel=None):
    d = {"aanzicht": a, "tekst": tekst}
    if regel:
        d["uitzondering"] = True
        d["regel"] = regel
    d["bron"] = bron
    return d

H22 = "H2 › 2.2 algemene kenmerken snijtanden"
H23 = "H2 › 2.3 tabel 11 vs 12"
H24 = "H2 › 2.4 tabel 41 vs 42"
H25 = "H2 › 2.5 tabel boven- vs ondersnijtanden"
H32 = "H3 › 3.2 algemene kenmerken hoektanden"
H33 = "H3 › 3.3 tabel 13 vs 43"
H42 = "H4 › 4.2 algemene kenmerken premolaren"
H43 = "H4 › 4.3 tabel boven- vs onderpremolaren"
H44 = "H4 › 4.4 tabel 14 vs 15"
H45 = "H4 › 4.5 tabel 44 vs 45"
H52 = "H5 › 5.2 algemene kenmerken molaren"
H53 = "H5 › 5.3 tabel boven- vs ondermolaren"
H54 = "H5 › 5.4 tabel 46 vs 47"
H55 = "H5 › 5.5 tabel 16 vs 17"
H55a = "H5 › 5.5 per aanzicht"
H64 = "H6 › 6.4 melktanden vs definitieve tanden"
H64f = "H6 › 6.4 melkfronttanden"
H64m = "H6 › 6.4 melkmolaren"
H65s = "H6 › 6.5 melksnijtanden"
H65h = "H6 › 6.5 melkhoektanden"
H65t = "H6 › 6.5 tweede melkmolaren"
H65e = "H6 › 6.5 eerste melkmolaren"
Z1 = "Z1 › elke tand in één zin"
DB_M = "H6 › 6.2 doorbraaktijden melkgebit"
DB_D = "H6 › 6.2 doorbraaktijden definitief gebit"

def afm(k, w, mdm, mdc, vlm, vlc, cm, cd):
    return {"kroon": k, "wortel": w, "mdMax": mdm, "mdCerv": mdc, "vlMax": vlm, "vlCerv": vlc, "curvM": cm, "curvD": cd}

def gespiegeld(rijen):
    return [{"kenmerk": r["kenmerk"], "deze": r["ander"], "ander": r["deze"], "bron": r["bron"]} for r in rijen]

def rij(kenmerk, deze, ander, bron):
    return {"kenmerk": kenmerk, "deze": deze, "ander": ander, "bron": bron}

# ---------------------------------------------------------------- vergelijkingen (deze = eerste tand)
V_11_12 = [
    rij("grootte", "breedste snijtand, grotere kroon, breder cervicaal", "smaller en kleiner", H23),
    rij("vorm (vestibulair)", "kroon C-I > M-D maar meer vierkant", "meer uitgerokken, rechthoekig", H23),
    rij("incisale hoeken", "M-I hoek bijna 90°, D-I hoek afgerond", "beide hoeken meer afgerond", H23),
    rij("snijrand", "loopt lichtjes schuin op naar distaal", "loopt schuiner op naar distaal", H23),
    rij("distaal contactpunt", "dichter bij de incisale rand", "meer naar het middenderde", H23),
    rij("wortel/kroon", "kleinste verhouding wortel/kroon (relatief korte wortel)", "relatief langere wortel", H23),
    rij("wortel", "vrij recht, ronder in doorsnede", "wortelpunt buigt naar distaal", H23),
    rij("cingulum", "iets naar distaal gelegen", "centraal", H23),
    rij("marginale kammen", "mesiale langer dan distale (door het distale cingulum)", "mesiale langer dan distale (door de schuine snijrand)", H23),
    rij("linguale fossa/put", "breder, minder diep; zelden een put", "dieper; vaak een linguale put", H23),
    rij("incisaal aanzicht", "rechthoekig (M-D duidelijk > V-L); vestibulair vlak draait distaal om naar linguaal", "meer vierkant/rond; vestibulaire contour symmetrisch", H23),
    rij("proximaal", "iets meer uitgesproken concaviteit midden-incisaal", "minder concaaf", H23),
]
V_41_42 = [
    rij("grootte", "smalste tand van de hele tandenboog", "iets breder en met langere wortel", H24),
    rij("symmetrie", "volledig symmetrisch: mesiaal even recht als distaal", "distaal vlak meer gebogen; kroon lijkt naar distaal gekanteld", H24),
    rij("incisale hoeken", "M-I en D-I hoek gelijk (beide recht)", "D-I hoek meer afgerond dan M-I hoek", H24),
    rij("contactpunten", "M en D op dezelfde hoogte, vrij incisaal", "distaal contact meer naar apicaal", H24),
    rij("cingulum", "centraal → beide marginale kammen even lang", "iets naar distaal → mesiale marginale kam langer", H24),
    rij("snijrand (incisaal)", "recht, symmetrisch", "buigt aan de distale zijde om naar linguaal: de distolinguale twist", H24),
    rij("mesiaal/distaal herkennen", "erg moeilijk; enkel via de lichte distale buiging van de wortelpunt", "makkelijk: gebogen distaal vlak, afgeronde D-I hoek, twist", H24),
]
V_13_43 = [
    rij("breedte", "breder M-D", "smaller M-D, slanker", H33),
    rij("mesiale krooncontour (vestibulair)", "iets convex, steekt mesiaal uit; duidelijke hoek tussen kroon en wortel", "recht: de kroon loopt bijna in het verlengde van de wortel", H33),
    rij("cuspidehoek", "scherper, ±105°", "stomper, ±120°", H33),
    rij("mesiale cuspidearm", "schuiner", "meer horizontaal", H33),
    rij("vestibulaire kam", "duidelijk", "minder uitgesproken", H33),
    rij("contactpunten", "meer naar cervicaal", "meer naar incisaal", H33),
    rij("wortelpunt", "scherper, buigt naar distaal", "stomper, vaker recht", H33),
    rij("palataal vlak", "uitgesproken cingulum, marginale kammen en driehoekige kam", "vlakker, zachter reliëf; driehoekige kam weinig zichtbaar", H33),
    rij("cingulum", "breed en centraal", "vaak iets naar distaal", H33),
    rij("cuspidetop (proximaal)", "iets vestibulair van de wortellengteas", "iets linguaal van de wortellengteas", H33),
    rij("maximale vestibulaire contour (proximaal)", "in het cervicaal derde, iets meer naar incisaal; meer gebogen", "meer naar cervicaal, minder gebogen", H33),
    rij("incisale rand (incisaal)", "recht verloop M-D", "buigt aan de distale zijde iets naar linguaal", H33),
    rij("vestibulaire contour (incisaal)", "asymmetrisch: een deuk distovestibulair (midden-cervicaal derde)", "symmetrisch afgerond", H33),
    rij("slijtfacet", "linguaal", "vestibulair", H33),
]
V_14_15 = [
    rij("top V-cuspide", "distaal van de middellijn → mesiale arm langer (enige PM)", "mesiaal → mesiale arm korter", H44),
    rij("cuspidehoek V", "scherp, ±105°", "stomp, ±120°", H44),
    rij("vestibulaire kam", "prominent", "minder uitgesproken", H44),
    rij("aantal wortels", "gewoonlijk 2 (V en P; linguale wortel korter), met furcatie", "gewoonlijk 1", H44),
    rij("hoogte V- t.o.v. P-cuspide", "V duidelijk hoger", "bijna even hoog", H44),
    rij("top P-cuspide", "iets mesiaal", "iets mesiaal (bij beide)", H44),
    rij("mesiale concaviteit", "concaviteit in de kroon cervicaal (mesiaal) + indeuking wortel", "geen concaviteit in de kroon", H44),
    rij("indeuking in de wortel", "mesiaal dieper", "distaal duidelijker", H44),
    rij("mesiale marginale groeve", "bijna altijd aanwezig", "weinig of niet", H44),
    rij("centrale groeve", "lang", "kort: ±1/3 van de M-D breedte", H44),
    rij("occlusale outline", "asymmetrisch: V-top naar distaal, P-top naar mesiaal; meer taper naar linguaal", "symmetrisch", H44),
    rij("indeuking vestibulair vlak", "mesiaal van de vestibulaire kam", "distaal van de vestibulaire kam", H44),
]
V_44_45 = [
    rij("cuspidehoek V", "scherp, ±110°", "stomp, ±130°", H45),
    rij("kroon (vestibulair)", "langer, meer taper naar cervicaal; vestibulaire kam prominent", "korter, minder taper", H45),
    rij("contactpunt en marginale kam mesiaal", "lager (meer cervicaal) dan distaal: uitzondering", "hoger dan distaal (algemene regel)", H45),
    rij("linguale cuspide", "zeer klein, niet functioneel", "relatief groter en functioneel; vaak 2 linguale cuspides (ML > DL)", H45),
    rij("hoogteverschil V-L", "zeer groot: schuin occlusaal vlak", "kleiner, meer horizontaal occlusaal vlak", H45),
    rij("mesiale marginale kam", "schuin, ±45°, parallel aan de vestibulaire driehoekige kam", "meer horizontaal", H45),
    rij("mesiolinguale groeve", "ja: scheidt mesiale marginale kam van linguale cuspide", "nee (bij 3 cuspides wel een groeve tussen de 2 linguale cuspides)", H45),
    rij("kanteling naar linguaal", "sterk", "minder", H45),
    rij("occlusale outline", "diamant (ruit): mesiolinguaal \"ingedeukt\", M-L vlak maakt 45° met het L-vlak", "vierkant; bij 3 cuspides L-helft soms breder dan V-helft", H45),
    rij("kammen", "prominente transversale kam", "3 cuspides: 3 driehoekige kammen, niet verbonden; 2 cuspides: transversale kam", H45),
    rij("fossae en groeven", "geen echte centrale groeve; mesiale en distale put = \"slangenogen\"", "3 cuspides: Y-vormige groeve met centrale fossa/put (enige PM met centrale fossa); 2 cuspides: U- of H-vorm", H45),
]
V_46_47 = [
    rij("grootte", "groter (breedste tand M-D van het gebit)", "kleiner", H54),
    rij("cuspides", "5: 3 V (MV, mid-V/DV, D) + 2 L (ML, DL)", "4: MV, DV, ML, DL", H54),
    rij("grootte V-cuspides", "MV > DV > D (kleinst, kortst)", "MV > DV", H54),
    rij("hoogte cuspides", "ML > DL > MV > mid-V > D", "ML > DL > MV > DV", H54),
    rij("vestibulaire groeven", "2: mesiovestibulair (eindigt in een vestibulaire put, cariësgevoelig) en distovestibulair", "1: de vestibulaire groeve", H54),
    rij("occlusale groeve", "W-vormig", "kruisvormig: V- en L-groeve in elkaars verlengde, rechte centrale groeve", H54),
    rij("occlusale outline", "vijfhoek (de middelste V-cuspide bolt uit)", "rechthoek", H54),
    rij("distaal vlak (vestibulair)", "meer convex door de distale (5de) cuspide", "minder convex; mesiaal bij beide vrij recht", H54),
    rij("vestibulaire cervicale kam", "meest uitgesproken in het midden", "meest uitgesproken mesiaal", H54),
    rij("wortels", "meer divergerend, duidelijk gescheiden, iets meer gebogen; furcatie dicht bij de cervixlijn", "meer parallel, vaak versmolten; furcatie verder van de cervixlijn", H54),
    rij("taper naar linguaal", "meer (door 3 V-cuspides)", "minder", H54),
    rij("bijgroeven", "minder", "meer", H54),
]
V_16_17 = [
    rij("grootte", "groter (breedste tand V-L)", "kleiner", H55),
    rij("cuspides", "4: MP > MV > DV > DP (grootte) + vaak de knobbel van Carabelli", "4, maar DP (DL) cuspide duidelijk kleiner, variabel, soms afwezig (dan 3 cuspides)", H55),
    rij("knobbel van Carabelli", "op de MP (ML) cuspide, in ±70%, sterk wisselend in grootte", "nooit", H55),
    rij("vestibulaire cuspides", "MV en DV bijna even groot", "DV duidelijk kleiner dan MV", H55),
    rij("palatale cuspides", "MP en DP bijna even hoog; DP groot", "DP veel kleiner", H55),
    rij("versmalling V → L", "gering (door de grote DP)", "duidelijk", H55),
    rij("occlusale outline", "parallellogram", "meer getwist parallellogram met scherpere MV- en DL-hoeken; zonder DP-cuspide hartvormig", H55),
    rij("schuine kam", "aanwezig (iets meer uitgesproken)", "aanwezig", H55),
    rij("wortels", "meer divergerend, gescheiden; furcatie dichter bij de cervixlijn", "meer parallel, vaak versmolten; furcatie lager", H55),
]
V_55_16 = [
    rij("grootte", "kleiner (\"kleine eerste definitieve molaar\")", "groter (breedste tand V-L)", "H6 › 6.5 tweede melkmolaren; H1 › 1.5 relatieve groottes"),
    rij("MV- t.o.v. MP-cuspide", "MV-cuspide bijna even groot als de MP-cuspide", "MP is de grootste cuspide (MP > MV > DV > DP)", "H6 › 6.5 tweede bovenmelkmolaar; H5 › 5.5 tabel 16 vs 17"),
    rij("palatale groeve", "P-groeve zonder fossa", "palatale groeve dieper, eindigt vaak in een put", "H6 › 6.5 tweede bovenmelkmolaar; H5 › 5.5 per aanzicht"),
]
V_85_46 = [
    rij("grootte", "kleiner", "groter (breedste tand M-D van het gebit)", "H6 › 6.5 tweede melkmolaren; H5 › 5.4 tabel 46 vs 47"),
    rij("vestibulaire cuspides", "middelste V-cuspide de breedste; MV- en D-cuspide ongeveer even groot", "MV > DV > D, met de distale de kleinste", "H6 › 6.5 tweede ondermelkmolaar"),
    rij("linguale cuspides", "2 gelijke cuspides (ML, DL)", "ML breder dan DL", "H6 › 6.5 tweede ondermelkmolaar; H5 › 5.4 linguaal aanzicht"),
]
V_53_13 = [
    rij("breedte vs hoogte", "ongeveer even breed als hoog", "rechthoekig (M-D < C-I)", "H6 › 6.5 melkhoektanden; H3 › 3.3"),
    rij("mesiaal contactpunt", "meer cervicaal dan het distale (uitzondering)", "hoger dan het distale (algemene regel)", "H6 › 6.5 melkhoektanden; H3 › 3.2"),
    rij("mesiale cuspidearm", "langer dan de distale: cuspidetop distaal van de middellijn (uitzondering)", "korter dan de distale: cuspidetop iets mesiaal", "H6 › 6.5 melkhoektanden; H3 › 3.2"),
    rij("wortelpunt", "naar vestibulair gebogen, stomp", "scherper, buigt naar distaal", "H6 › 6.5 melkhoektanden; H3 › 3.3"),
]
V_54_14 = [
    rij("wortels", "3 (P langste, DV kortste), lang, dun, afgeplat, sterk divergerend, furcatie juist boven de kroon", "gewoonlijk 2 (V en P; linguale wortel korter)", "H6 › 6.5 eerste bovenmelkmolaar; H4 › 4.4"),
    rij("groeven", "de groeven vormen een H", "lange centrale groeve, mesiale marginale groeve", "H6 › 6.5 eerste bovenmelkmolaar; H4 › 4.4"),
]
V_51_52 = [
    rij("breedte", "breder M-D (ongeveer even breed als hoog)", "minder breed M-D, even hoog (langer C-I dan breed)", H65s),
    rij("vestibulair vlak", "convex M-D", "vlakker", H65s),
    rij("cingulum", "uitgesproken", "minder uitgesproken", H65s),
    rij("incisaal", "veel breder M-D dan V-L", "niet zo (in tegenstelling tot 51)", H65s),
]
V_81_82 = [
    rij("breedte", "smaller (de laterale is breder dan de centrale)", "breder dan de centrale", H65s),
    rij("incisale hoeken", "rechte hoeken M en D", "rechte M-I hoek en stompe D-I hoek", H65s),
]
V_53_83 = [
    rij("bolling", "boller", "minder bol", H65h),
    rij("breedte vs hoogte", "ongeveer even breed als hoog", "langer dan breed (zoals de definitieve onderhoektand), puntig", H65h),
    rij("cuspidearmen", "mesiale cuspidearm langer (uitzondering)", "kortere mesiale en langere distale cuspidearm", H65h),
    rij("linguaal", "uitgesproken linguale kam, 2 uitgesproken marginale kammen, kleiner cingulum", "minder uitgesproken marginale kammen en klein cingulum", H65h),
    rij("incisaal", "breder M-D dan V-L", "diamantvormig", H65h),
]

def vgl(met, rijen):
    return {"met": met, "verschillen": rijen}

# ---------------------------------------------------------------- tanden
T = []

T.append({
    "id": "t11", "fdi": 11, "gebit": "definitief", "groep": "snijtand", "kaak": "boven",
    "naam": "centrale bovensnijtand", "afk": "CBST",
    "kern": "breedste snijtand, vierkant, rechte wortel, cingulum distaal, vestibulair vlak draait distaal naar linguaal",
    "wortels": 1, "cuspides": None,
    "kenmerken": [
        K("algemeen", "breedste snijtand, grotere kroon, breder cervicaal", H23),
        K("V", "kroon C-I > M-D maar meer vierkant", H23),
        K("V", "mesiaal vlak recht, distaal vlak afgerond (meer convex)", H22),
        K("V", "M-I hoek bijna 90°, D-I hoek afgerond", H23),
        K("V", "snijrand loopt lichtjes schuin op naar distaal", H23),
        K("V", "mesiaal contactpunt in het incisaal derde, distaal contactpunt dichter bij de incisale rand dan bij 12", H23),
        K("L", "cingulum iets naar distaal gelegen", H23),
        K("L", "mesiale marginale kam langer dan de distale (door het distale cingulum)", H23),
        K("L", "linguale fossa breder, minder diep; zelden een put", H23),
        K("M", "wigvormig; maximale contour V en L in het cervicaal derde; S-vormige linguale outline", H22),
        K("M", "snijrand iets vestibulair van de wortelas", H25),
        K("M", "iets meer uitgesproken concaviteit midden-incisaal", H23),
        K("O", "incisaal rechthoekig (M-D duidelijk > V-L); vestibulair vlak draait distaal om naar linguaal", H23),
        K("wortel", "wortel vrij recht (buiging naar distaal minder uitgesproken)", "H2 › 2.2 de wortel; Z1 › regels", "r-wortelpunt-distaal"),
        K("wortel", "wortel meer rond in doorsnede (niet breder V-L dan M-D)", "H2 › 2.2 de wortel; Z1 › regels", "r-wortel-vl"),
        K("wortel", "kleinste verhouding wortel/kroon (relatief korte wortel)", H23),
        K("algemeen", "slijtfacet linguaal", H25),
    ],
    "argumenten": [
        "breedste snijtand, kroon meer vierkant",
        "wortel vrij recht en ronder in doorsnede",
        "M-I hoek bijna 90°, D-I hoek afgerond; snijrand loopt slechts lichtjes schuin op naar distaal",
        "cingulum iets naar distaal gelegen",
        "incisaal: vestibulair vlak draait distaal om naar linguaal",
    ],
    "verwar": ["t12"],
    "vergelijk": [vgl("t12", V_11_12)],
    "tekening": "TOL_11.jpg", "figuren": ["TOL_kader11.jpg", "TOL_snij_app2.jpg", "H2_s006.jpg", "H2_s008.jpg"],
    "doorbraak": {"van": 7, "tot": 8, "eenheid": "jaar", "bron": DB_D},
    "voorganger": "t51",
    "afmetingen": afm(11.2, 13, 8.6, 6.4, 7.1, 6.3, 2.8, 2.3),
})

T.append({
    "id": "t12", "fdi": 12, "gebit": "definitief", "groep": "snijtand", "kaak": "boven",
    "naam": "laterale bovensnijtand", "afk": "LBST",
    "kern": "smaller, alle hoeken afgerond, schuine snijrand, centraal cingulum met diepe put, wortel naar distaal",
    "wortels": 1, "cuspides": None,
    "kenmerken": [
        K("algemeen", "smaller en kleiner dan de centrale bovensnijtand", H23),
        K("V", "meer uitgerokken, rechthoekig", H23),
        K("V", "beide incisale hoeken meer afgerond", H23),
        K("V", "snijrand loopt schuiner op naar distaal", H23),
        K("V", "distaal contactpunt meer naar het middenderde", H23),
        K("L", "cingulum centraal", H23),
        K("L", "mesiale marginale kam langer dan de distale (door de schuine snijrand)", H23),
        K("L", "linguale fossa dieper; vaak een linguale put", H23),
        K("M", "minder concaaf", H23),
        K("M", "snijrand iets vestibulair van de wortelas", H25),
        K("O", "incisaal meer vierkant/rond; vestibulaire contour symmetrisch", H23),
        K("wortel", "wortelpunt buigt naar distaal", H23),
        K("wortel", "relatief langere wortel", H23),
        K("algemeen", "slijtfacet linguaal", H25),
    ],
    "argumenten": [
        "smaller en kleiner, kroon meer uitgerokken",
        "beide incisale hoeken afgerond",
        "snijrand loopt schuiner op naar distaal",
        "wortelpunt buigt naar distaal",
        "cingulum centraal met vaak een diepe linguale put",
    ],
    "verwar": ["t11"],
    "vergelijk": [vgl("t11", gespiegeld(V_11_12))],
    "tekening": "TOL_12.jpg", "figuren": ["TOL_snij_app2.jpg"],
    "doorbraak": {"van": 8, "tot": 9, "eenheid": "jaar", "bron": DB_D},
    "voorganger": "t52",
    "afmetingen": afm(9.8, 13.4, 6.6, 4.7, 6.2, 5.8, 2.5, 1.9),
})

T.append({
    "id": "t41", "fdi": 41, "gebit": "definitief", "groep": "snijtand", "kaak": "onder",
    "naam": "centrale ondersnijtand", "afk": "COST",
    "kern": "smalste tand, perfect symmetrisch, geen twist",
    "wortels": 1, "cuspides": None,
    "kenmerken": [
        K("algemeen", "smalste tand van de hele tandenboog", H24),
        K("V", "volledig symmetrisch: mesiaal even recht als distaal", "H2 › 2.4 tabel 41 vs 42; Z1 › regels", "r-mesiaal-recht"),
        K("V", "M-I en D-I hoek gelijk (beide recht)", "H2 › 2.4 tabel 41 vs 42; Z1 › regels", "r-incisale-hoeken"),
        K("V", "contactpunten M en D op dezelfde hoogte, vrij incisaal", "H2 › 2.4 tabel 41 vs 42; Z1 › regels", "r-contact-mesiaal-hoger"),
        K("L", "cingulum centraal → beide marginale kammen even lang", H24),
        K("L", "linguaal glad, zonder groeven of putten; zachte kammen en cingulum", H25),
        K("M", "snijrand iets linguaal van de wortelas", H25),
        K("O", "snijrand recht, symmetrisch: geen distolinguale twist", H24),
        K("wortel", "mesiaal/distaal enkel te herkennen via de lichte distale buiging van de wortelpunt", H24),
        K("wortel", "wortel M-D smal, V-L breed (afgeplat)", H25),
        K("algemeen", "slijtfacet vestibulair", H25),
    ],
    "argumenten": [
        "smalste tand van de tandenboog",
        "volledig symmetrisch: mesiaal even recht als distaal",
        "M-I en D-I hoek gelijk (beide recht)",
        "contactpunten mesiaal en distaal op dezelfde hoogte",
        "cingulum centraal en geen distolinguale twist",
    ],
    "verwar": ["t42"],
    "vergelijk": [vgl("t42", V_41_42)],
    "tekening": "TOL_41.jpg", "figuren": ["TOL_snij_app2.jpg"],
    "doorbraak": {"van": 6, "tot": 7, "eenheid": "jaar", "bron": DB_D},
    "voorganger": "t81",
    "afmetingen": afm(8.8, 12.6, 5.3, 3.5, 5.7, 5.4, 2, 1.6),
})

T.append({
    "id": "t42", "fdi": 42, "gebit": "definitief", "groep": "snijtand", "kaak": "onder",
    "naam": "laterale ondersnijtand", "afk": "LOST",
    "kern": "distaal gebogen, D-I hoek afgerond, cingulum distaal, distolinguale twist",
    "wortels": 1, "cuspides": None,
    "kenmerken": [
        K("algemeen", "iets breder dan de centrale ondersnijtand en met langere wortel", H24),
        K("V", "distaal vlak meer gebogen; kroon lijkt naar distaal gekanteld", H24),
        K("V", "D-I hoek meer afgerond dan M-I hoek", H24),
        K("V", "distaal contact meer naar apicaal", H24),
        K("L", "cingulum iets naar distaal → mesiale marginale kam langer", H24),
        K("L", "linguaal glad, zonder groeven of putten; zachte kammen en cingulum", H25),
        K("M", "de distolinguale hoek van de snijrand steekt iets aan de linguale kant uit", "H2 › 2.4 (les)"),
        K("M", "snijrand iets linguaal van de wortelas", H25),
        K("O", "snijrand buigt aan de distale zijde om naar linguaal: de distolinguale twist", H24),
        K("wortel", "wortelpunt buigt naar distaal", "H2 › 2.4 (les, voorbeeld 32)"),
        K("algemeen", "slijtfacet vestibulair", H25),
    ],
    "argumenten": [
        "distaal vlak meer gebogen, kroon lijkt naar distaal gekanteld",
        "D-I hoek meer afgerond dan M-I hoek",
        "distaal contactpunt meer naar apicaal",
        "cingulum iets naar distaal, mesiale marginale kam langer",
        "distolinguale twist van de snijrand",
    ],
    "verwar": ["t41"],
    "vergelijk": [vgl("t41", gespiegeld(V_41_42))],
    "tekening": "TOL_42.jpg", "figuren": ["H2_s039.jpg", "TOL_snij_app2.jpg"],
    "doorbraak": {"van": 7, "tot": 8, "eenheid": "jaar", "bron": DB_D},
    "voorganger": "t82",
    "afmetingen": afm(9.4, 13.5, 5.7, 3.8, 6.1, 5.8, 2.1, 1.5),
})

T.append({
    "id": "t13", "fdi": 13, "gebit": "definitief", "groep": "hoektand", "kaak": "boven",
    "naam": "bovenhoektand", "afk": "BHT",
    "kern": "langste tand, 105°, prominente V-kam, rijk palataal reliëf, deuk distovestibulair",
    "wortels": 1, "cuspides": 1,
    "kenmerken": [
        K("algemeen", "langste tand van de mond (kroon + wortel)", "H3 › 3.1; H1 › 1.5 relatieve groottes"),
        K("V", "kroon is een vijfhoek met één cuspide", H32),
        K("V", "mesiale cuspidearm korter dan de distale: top iets mesiaal van de middellijn", H32),
        K("V", "cuspidehoek scherper, ±105°", H33),
        K("V", "mesiale krooncontour iets convex; duidelijke hoek tussen kroon en wortel", H33),
        K("V", "vestibulaire (labiale) kam duidelijk, prominenter dan bij de onderhoektand", H33),
        K("V", "kroonoutline meer convex distaal dan mesiaal; distaal contactpunt meer naar cervicaal", H32),
        K("L", "uitgesproken cingulum, marginale kammen en driehoekige kam", H33),
        K("L", "cingulum breed en centraal", H33),
        K("M", "cuspidetop iets vestibulair van de wortellengteas", H33),
        K("M", "maximale vestibulaire contour in het cervicaal derde, iets meer naar incisaal; meer gebogen", H33),
        K("O", "incisale rand recht verloop M-D", H33),
        K("O", "vestibulaire contour asymmetrisch: een deuk distovestibulair (midden-cervicaal derde)", H33),
        K("wortel", "wortelpunt scherper, buigt naar distaal (meer uitgesproken dan bij de onderhoektand)", "H3 › 3.2; H3 › 3.3"),
        K("wortel", "langste wortel (16,5 mm)", "H1 › 1.10 tabel afmetingen"),
        K("algemeen", "slijtfacet linguaal, op de cuspidetop vaak diamantvormig", H32),
    ],
    "argumenten": [
        "cuspidehoek scherp, ±105°",
        "mesiaal duidelijke hoek (knik) tussen kroon en wortel",
        "duidelijke, prominente vestibulaire kam",
        "uitgesproken palataal reliëf: breed, centraal cingulum, marginale kammen en driehoekige kam",
        "incisaal: rechte snijrand en een deuk distovestibulair",
    ],
    "verwar": ["t43"],
    "vergelijk": [vgl("t43", V_13_43), vgl("t53", gespiegeld(V_53_13))],
    "tekening": "TOL_13.jpg", "figuren": ["H3_s026.jpg", "H3_s030.jpg", "H3_s044.jpg", "TOL_hoek_app4.jpg"],
    "doorbraak": {"van": 11, "tot": 12, "eenheid": "jaar", "bron": DB_D},
    "voorganger": "t53",
    "afmetingen": afm(10.6, 16.5, 7.6, 5.6, 8.1, 7.6, 2.1, 1.4),
})

T.append({
    "id": "t43", "fdi": 43, "gebit": "definitief", "groep": "hoektand", "kaak": "onder",
    "naam": "onderhoektand", "afk": "OHT",
    "kern": "langste kroon, 120°, mesiaal loopt de kroon recht over in de wortel, snijrand distaal naar linguaal",
    "wortels": 1, "cuspides": 1,
    "kenmerken": [
        K("algemeen", "langste kroon (11 mm)", "H1 › 1.5 relatieve groottes; H1 › 1.10"),
        K("V", "smaller M-D, slanker dan de bovenhoektand", H33),
        K("V", "mesiale krooncontour recht: de kroon loopt bijna in het verlengde van de wortel", H33),
        K("V", "cuspidehoek stomper, ±120°", H33),
        K("V", "mesiale cuspidearm meer horizontaal; mesiale arm korter dan de distale", "H3 › 3.3; H3 › 3.2"),
        K("V", "vestibulaire kam minder uitgesproken", H33),
        K("V", "contactpunten meer naar incisaal", H33),
        K("L", "vlakker, zachter reliëf; driehoekige kam weinig zichtbaar", H33),
        K("L", "cingulum vaak iets naar distaal", H33),
        K("M", "cuspidetop iets linguaal van de wortellengteas", H33),
        K("M", "maximale vestibulaire contour meer naar cervicaal, minder gebogen", H33),
        K("O", "incisale rand buigt aan de distale zijde iets naar linguaal", H33),
        K("O", "vestibulaire contour symmetrisch afgerond", H33),
        K("wortel", "wortelpunt stomper, vaker recht", "H3 › 3.3; Z1 › regels", "r-wortelpunt-distaal"),
        K("algemeen", "slijtfacet vestibulair", H33),
    ],
    "argumenten": [
        "mesiaal loopt de kroon bijna recht over in de wortel",
        "cuspidehoek stomp, ±120°",
        "smaller M-D en slanker, met de langste kroon",
        "vlakker palataal reliëf met cingulum iets naar distaal",
        "snijrand buigt aan de distale zijde iets naar linguaal; cuspidetop linguaal van de wortelas",
    ],
    "verwar": ["t13"],
    "vergelijk": [vgl("t13", gespiegeld(V_13_43))],
    "tekening": "TOL_43.jpg", "figuren": ["H3_s030.jpg", "H3_s044.jpg", "TOL_hoek_app4.jpg"],
    "doorbraak": {"van": 9, "tot": 10, "eenheid": "jaar", "bron": DB_D},
    "voorganger": "t83",
    "afmetingen": afm(11, 15.9, 6.8, 5.2, 7.7, 7.5, 2.4, 1.6),
})

T.append({
    "id": "t14", "fdi": 14, "gebit": "definitief", "groep": "premolaar", "kaak": "boven",
    "naam": "eerste bovenpremolaar", "afk": "1ste BPM",
    "kern": "2 wortels, mesiale arm langer, 105°, mesiale concaviteit en marginale groeve, lange centrale groeve, asymmetrisch",
    "wortels": 2, "cuspides": 2,
    "kenmerken": [
        K("V", "top V-cuspide distaal van de middellijn → mesiale arm langer (enige PM)", "H4 › 4.4 tabel 14 vs 15; Z1 › regels", "r-mesiale-arm"),
        K("V", "cuspidehoek V scherp, ±105°", H44),
        K("V", "vestibulaire kam prominent", H44),
        K("V", "indeuking vestibulair vlak mesiaal van de vestibulaire kam", H44),
        K("M", "kroon staat recht boven de wortel: trapezium", H43),
        K("M", "V-cuspide duidelijk hoger dan de P-cuspide", H44),
        K("M", "mesiale concaviteit in de kroon cervicaal + indeuking wortel (mesiaal dieper)", H44),
        K("M", "mesiale marginale groeve bijna altijd aanwezig", H44),
        K("M", "mesiale marginale kam hoger dan de distale; marginale kammen horizontaal", H42),
        K("O", "rechthoekig, uitgerokken (V-L > M-D)", H43),
        K("O", "centrale groeve lang", H44),
        K("O", "occlusale outline asymmetrisch: V-top naar distaal, P-top naar mesiaal; meer taper naar linguaal", H44),
        K("O", "transversale kam", "H1 › 1.6 kammen; H4 › 4.4 tekening"),
        K("wortel", "gewoonlijk 2 wortels (V en P; linguale wortel korter), met furcatie", H44),
        K("wortel", "apicaal derde buigt iets naar distaal", H42),
    ],
    "argumenten": [
        "2 wortels (vestibulair en palataal)",
        "top van de V-cuspide distaal: mesiale cuspidearm langer",
        "cuspidehoek scherp, ±105°",
        "lange centrale groeve",
        "occlusaal rechthoekig uitgerokken en asymmetrisch",
    ],
    "verwar": ["t15", "t44"],
    "vergelijk": [vgl("t15", V_14_15), vgl("t54", gespiegeld(V_54_14))],
    "tekening": "TOL_14.jpg", "figuren": ["H4_p020.jpg", "H4_p022.jpg", "H4_p024.jpg", "H4_p026.jpg", "H4_p028.jpg", "H4_p029.jpg", "H4_p032.jpg", "H4_p049.jpg"],
    "doorbraak": {"van": 10, "tot": 11, "eenheid": "jaar", "bron": DB_D},
    "voorganger": "t54",
    "afmetingen": afm(8.6, 13.4, 7.1, 4.8, 9.2, 8.2, 1.1, 0.7),
})

T.append({
    "id": "t15", "fdi": 15, "gebit": "definitief", "groep": "premolaar", "kaak": "boven",
    "naam": "tweede bovenpremolaar", "afk": "2de BPM",
    "kern": "1 wortel, 120°, V en P bijna even hoog, korte centrale groeve, symmetrisch",
    "wortels": 1, "cuspides": 2,
    "kenmerken": [
        K("V", "top V-cuspide mesiaal → mesiale arm korter", H44),
        K("V", "cuspidehoek V stomp, ±120°", H44),
        K("V", "vestibulaire kam minder uitgesproken", H44),
        K("V", "indeuking vestibulair vlak distaal van de vestibulaire kam", H44),
        K("M", "kroon staat recht boven de wortel: trapezium", H43),
        K("M", "V- en P-cuspide bijna even hoog", H44),
        K("M", "geen concaviteit in de kroon; mesiale marginale groeve weinig of niet", H44),
        K("O", "rechthoekig, uitgerokken (V-L > M-D)", H43),
        K("O", "centrale groeve kort: ±1/3 van de M-D breedte", H44),
        K("O", "occlusale outline symmetrisch", H44),
        K("O", "transversale kam", "H4 › 4.4 tekening"),
        K("wortel", "gewoonlijk 1 wortel; indeuking in de wortel distaal duidelijker", H44),
    ],
    "argumenten": [
        "1 wortel",
        "cuspidehoek stomp, ±120°",
        "V- en P-cuspide bijna even hoog",
        "korte centrale groeve (±1/3 van de M-D breedte)",
        "symmetrische occlusale outline",
    ],
    "verwar": ["t14"],
    "vergelijk": [vgl("t14", gespiegeld(V_14_15))],
    "tekening": "TOL_15.jpg", "figuren": ["H4_p024.jpg", "H4_p026.jpg", "H4_p032.jpg", "H4_p049.jpg"],
    "doorbraak": {"van": 10, "tot": 12, "eenheid": "jaar", "bron": DB_D},
    "voorganger": "t55",
    "afmetingen": afm(7.7, 14, 6.6, 4.7, 9, 8.1, 0.9, 0.6),
})

T.append({
    "id": "t44", "fdi": 44, "gebit": "definitief", "groep": "premolaar", "kaak": "onder",
    "naam": "eerste onderpremolaar", "afk": "1ste OPM",
    "kern": "schuin occlusaal vlak, niet-functionele L-cuspide, 110°, mesiaal contact lager, 45°-kam, diamant, slangenogen",
    "wortels": 1, "cuspides": 2,
    "kenmerken": [
        K("V", "cuspidehoek V scherp, ±110°", H45),
        K("V", "kroon langer, meer taper naar cervicaal; vestibulaire kam prominent", H45),
        K("V", "mesiaal contactpunt lager (meer cervicaal) dan distaal", "H4 › 4.5 tabel 44 vs 45; Z1 › regels", "r-contact-mesiaal-hoger"),
        K("M", "mesiale marginale kam lager dan de distale", "H4 › 4.5 tabel 44 vs 45; Z1 › regels", "r-marginale-kam-hoger"),
        K("M", "mesiale marginale kam schuin, ±45°, parallel aan de vestibulaire driehoekige kam", "H4 › 4.5 tabel 44 vs 45; Z1 › regels", "r-marginale-kammen-horizontaal"),
        K("M", "linguale cuspide zeer klein, niet functioneel", H45),
        K("M", "zeer groot hoogteverschil V-L: schuin occlusaal vlak", H45),
        K("M", "kroon sterk naar linguaal gekipt: parallellogram", "H4 › 4.5 tabel 44 vs 45; H4 › 4.3"),
        K("L", "mesiolinguale groeve: scheidt mesiale marginale kam van linguale cuspide", H45),
        K("O", "occlusale outline diamant (ruit): mesiolinguaal \"ingedeukt\", M-L vlak maakt 45° met het L-vlak", H45),
        K("O", "prominente transversale kam", H45),
        K("O", "geen echte centrale groeve; mesiale en distale put = \"slangenogen\"", H45),
        K("wortel", "wortelpunt buigt naar distaal", "H4 › 4.5 (les, voorbeeld 44)"),
    ],
    "argumenten": [
        "mesiaal contactpunt en marginale kam lager dan distaal",
        "mesiale marginale kam schuin, ±45°",
        "zeer kleine, niet-functionele linguale cuspide met schuin occlusaal vlak",
        "diamantvormige occlusale outline met twee slangenogen",
        "cuspidehoek ±110°",
    ],
    "verwar": ["t45", "t14"],
    "vergelijk": [vgl("t45", V_44_45)],
    "tekening": "TOL_44.jpg", "figuren": ["H4_p020.jpg", "H4_p022.jpg", "H4_p033.jpg", "H4_p039.jpg", "H4_p040.jpg", "H4_p042.jpg", "H4_p044.jpg", "H4_p045.jpg", "H4_p047.jpg", "H4_p049.jpg"],
    "doorbraak": {"van": 10, "tot": 12, "eenheid": "jaar", "bron": DB_D},
    "voorganger": "t84",
    "afmetingen": afm(8.8, 14.4, 7, 4.8, 7.7, 7, 0.9, 0.6),
})

T.append({
    "id": "t45", "fdi": 45, "gebit": "definitief", "groep": "premolaar", "kaak": "onder",
    "naam": "tweede onderpremolaar", "afk": "2de OPM",
    "kern": "vaak 3 cuspides (ML > DL), Y-groeve met centrale fossa (of U/H), 130°, vierkant",
    "wortels": 1, "cuspides": 3, "cuspidesVariant": "soms 2 (dan U- of H-groeve en transversale kam)",
    "kenmerken": [
        K("V", "cuspidehoek V stomp, ±130°", H45),
        K("V", "kroon korter, minder taper", H45),
        K("V", "mesiaal contactpunt hoger dan distaal (algemene regel)", H45),
        K("M", "vaak 3 cuspides: 1 vestibulaire + 2 linguale (ML > DL)", "H4 › 4.2 proximaal; H4 › 4.5; Z1 › regels", "r-premolaar-2-cuspides"),
        K("M", "linguale cuspide relatief groter en functioneel", H45),
        K("M", "kleiner hoogteverschil V-L, meer horizontaal occlusaal vlak", H45),
        K("M", "mesiale marginale kam meer horizontaal en hoger dan de distale", H45),
        K("M", "minder kanteling naar linguaal: parallellogram", "H4 › 4.5 tabel 44 vs 45; H4 › 4.3"),
        K("O", "occlusale outline vierkant; bij 3 cuspides L-helft soms breder dan V-helft", H45),
        K("O", "3 cuspides: Y-vormige groeve met centrale fossa/put (enige PM met centrale fossa); 2 cuspides: U- of H-vorm", H45),
        K("O", "3 cuspides: 3 driehoekige kammen, niet verbonden; 2 cuspides: transversale kam", H45),
        K("O", "de grootste linguale cuspide is de mesiolinguale: die kant is mesiaal", "H4 › 4.5 (les, voorbeeld 45)"),
        K("wortel", "apicaal derde buigt iets naar distaal", H42),
    ],
    "argumenten": [
        "vaak 3 cuspides: 1 vestibulaire en 2 linguale (ML > DL)",
        "Y-vormige groeve met centrale fossa",
        "cuspidehoek stomp, ±130°",
        "vierkante occlusale outline",
        "functionele linguale cuspide(s) met minder schuin occlusaal vlak",
    ],
    "verwar": ["t44"],
    "vergelijk": [vgl("t44", gespiegeld(V_44_45))],
    "tekening": "TOL_45.jpg", "figuren": ["H4_p033.jpg", "H4_p039.jpg", "H4_p046.jpg", "H4_p047.jpg", "H4_p049.jpg"],
    "doorbraak": {"van": 11, "tot": 12, "eenheid": "jaar", "bron": DB_D},
    "voorganger": "t85",
    "afmetingen": afm(8.2, 14.7, 7.1, 5, 8.2, 7.3, 0.8, 0.5),
})

T.append({
    "id": "t16", "fdi": 16, "gebit": "definitief", "groep": "molaar", "kaak": "boven",
    "naam": "eerste bovenmolaar", "afk": "1ste BM",
    "kern": "3 wortels (divergent), MP > MV > DV > DP, knobbel van Carabelli (70%), schuine kam, parallellogram",
    "wortels": 3, "cuspides": 4, "cuspidesVariant": "4 + vaak een knobbel van Carabelli (±70%)",
    "kenmerken": [
        K("algemeen", "breedste tand V-L", "H5 › 5.5 tabel 16 vs 17; H1 › 1.5"),
        K("algemeen", "4 cuspides: MP > MV > DV > DP (grootte)", H55),
        K("V", "MV en DV bijna even groot; MV breder en hoger dan DV", "H5 › 5.5 tabel 16 vs 17; H5 › 5.5 per aanzicht"),
        K("V", "top van de MP-cuspide (de hoogste) steekt tussen MV en DV door", H55a),
        K("V", "vestibulaire groeve niet diep en niet cariësgevoelig", H55a),
        K("V", "distaal vlak meer convex; mesiaal hoger dan distaal", "H5 › 5.7 (les, voorbeeld 16)"),
        K("L", "MP de hoogste en grootste cuspide, vaak met de knobbel van Carabelli (±70%)", "H5 › 5.5 per aanzicht; H5 › 5.5 tabel 16 vs 17"),
        K("L", "MP en DP bijna even hoog; DP groot", H55),
        K("L", "palatale groeve dieper, eindigt vaak in een put, cariësgevoelig", H55a),
        K("M", "kroon staat recht (niet gekipt)", H55a),
        K("M", "van mesiaal zie je maar 2 wortels: de MV-wortel verbergt de DV-wortel", H55a),
        K("M", "mesiale marginale kam hoger dan de distale", H55a),
        K("O", "occlusale outline parallellogram", H55),
        K("O", "schuine kam van MP naar DV (iets meer uitgesproken)", "H5 › 5.5 tabel 16 vs 17; H5 › 5.5 per aanzicht"),
        K("O", "4 fossae: centrale (grootste), distaal schuine (sigaarvormig), mesiale driehoekige en distale driehoekige", H55a),
        K("O", "versmalling van V naar L gering (door de grote DP)", "H5 › 5.5 tabel 16 vs 17; Z1 › regels", "r-kroon-smaller-linguaal"),
        K("wortel", "3 wortels: palataal (langste, banaanvormig), MV (breder en langer dan DV), DV (kortste)", H53),
        K("wortel", "wortels meer divergerend, gescheiden; furcatie dichter bij de cervixlijn", H55),
    ],
    "argumenten": [
        "knobbel van Carabelli op de MP-cuspide",
        "grote DP-cuspide: MP en DP bijna even hoog",
        "MV en DV bijna even groot",
        "divergerende wortels met furcatie dicht bij de cervixlijn",
        "occlusale outline parallellogram met geringe versmalling naar palataal",
    ],
    "verwar": ["t17"],
    "vergelijk": [vgl("t17", V_16_17), vgl("t55", gespiegeld(V_55_16))],
    "tekening": "TOL_16.jpg", "figuren": ["H5_s015.jpg", "H5_s016.jpg", "H5_s038.jpg", "H5_s039.jpg", "H5_s050.jpg", "H5_s051.jpg", "H5_s055.jpg", "TOL_mol_app8.jpg"],
    "doorbraak": {"van": 6, "tot": 7, "eenheid": "jaar", "bron": DB_D},
    "afmetingen": afm(7.5, 13.7, 10.4, 7.9, 11.5, 10.7, 0.7, 0.3),
})

T.append({
    "id": "t17", "fdi": 17, "gebit": "definitief", "groep": "molaar", "kaak": "boven",
    "naam": "tweede bovenmolaar", "afk": "2de BM",
    "kern": "kleine of afwezige DP, nooit Carabelli, meer getwist parallellogram (of hartvorm), wortels parallel/versmolten",
    "wortels": 3, "wortelsVariant": "vaak versmolten",
    "cuspides": 4, "cuspidesVariant": "DP soms afwezig (dan 3 cuspides, hartvorm)",
    "kenmerken": [
        K("algemeen", "kleiner dan de eerste bovenmolaar", H55),
        K("algemeen", "4 cuspides, maar DP (DL) cuspide duidelijk kleiner, variabel, soms afwezig (dan 3 cuspides)", H55),
        K("V", "DV duidelijk kleiner dan MV", H55),
        K("L", "MP de grootste cuspide; DP veel kleiner", "H5 › 5.5 per aanzicht; Z2 A8"),
        K("L", "nooit een knobbel van Carabelli", H55),
        K("M", "kroon staat recht (niet gekipt); mesiale marginale kam hoger dan de distale", H55a),
        K("O", "meer getwist parallellogram met scherpere MV- en DL-hoeken; zonder DP-cuspide hartvormig", H55),
        K("O", "versmalling V → L duidelijk", H55),
        K("O", "schuine kam aanwezig", H55),
        K("O", "4 fossae bij 4 cuspides; zonder DP-cuspide slechts drie", H55a),
        K("wortel", "wortels meer parallel, vaak versmolten; furcatie lager", H55),
    ],
    "argumenten": [
        "DP-cuspide klein of afwezig",
        "nooit een knobbel van Carabelli",
        "meer getwist parallellogram of hartvorm",
        "wortels parallel, vaak versmolten",
        "DV duidelijk kleiner dan MV",
    ],
    "verwar": ["t16"],
    "vergelijk": [vgl("t16", gespiegeld(V_16_17))],
    "tekening": "TOL_17.jpg", "figuren": ["H5_s015.jpg", "H5_s040.jpg", "H5_s055.jpg", "TOL_mol_app8.jpg"],
    "doorbraak": {"van": 12, "tot": 13, "eenheid": "jaar", "bron": DB_D},
    "afmetingen": afm(7.6, 13.5, 9.8, 7.6, 11.4, 10.7, 0.6, 0.2),
})

T.append({
    "id": "t46", "fdi": 46, "gebit": "definitief", "groep": "molaar", "kaak": "onder",
    "naam": "eerste ondermolaar", "afk": "1ste OM",
    "kern": "5 cuspides, W-groeve, vijfhoek, 2 V-groeven met V-put, divergente wortels",
    "wortels": 2, "cuspides": 5,
    "kenmerken": [
        K("algemeen", "groter: breedste tand M-D van het gebit", H54),
        K("algemeen", "5 cuspides: 3 V (MV, mid-V/DV, D) + 2 L (ML, DL)", H54),
        K("V", "grootte V-cuspides MV > DV > D (kleinst, kortst)", H54),
        K("V", "2 vestibulaire groeven: mesiovestibulair (eindigt in een vestibulaire put, cariësgevoelig) en distovestibulair", H54),
        K("V", "distaal vlak meer convex door de distale (5de) cuspide; mesiaal vrij recht", H54),
        K("V", "vestibulaire cervicale kam meest uitgesproken in het midden", H54),
        K("L", "hoogte cuspides ML > DL > MV > mid-V > D: linguale cuspides hoger dan de vestibulaire", H54),
        K("L", "ML breder dan DL; linguale groeve ondiep en weinig cariësgevoelig", "H5 › 5.4 linguaal en proximaal aanzicht"),
        K("M", "kroon naar linguaal gekipt, hangt over de wortel", H53),
        K("M", "distale marginale kam ligt lager dan de mesiale (idem voor de contactpunten)", "H5 › 5.4 linguaal en proximaal aanzicht"),
        K("O", "occlusale groeve W-vormig", H54),
        K("O", "occlusale outline vijfhoek (de middelste V-cuspide bolt uit)", H54),
        K("O", "3 fossae: centrale (grootste en diepste), mesiale en distale driehoekige fossa", "H5 › 5.4 fossae, groeven en contacten"),
        K("O", "meer taper naar linguaal (door 3 V-cuspides); minder bijgroeven", H54),
        K("wortel", "2 wortels: mesiaal (langer en breder) en distaal (korter en smaller)", H53),
        K("wortel", "wortels meer divergerend, duidelijk gescheiden, iets meer gebogen; furcatie dicht bij de cervixlijn", H54),
        K("wortel", "3 kanalen: MV en ML in de mesiale wortel, D in de distale", "H5 › 5.4 linguaal en proximaal aanzicht"),
    ],
    "argumenten": [
        "5 cuspides: 3 vestibulaire en 2 linguale",
        "W-vormige occlusale groeve",
        "vijfhoekige occlusale outline",
        "2 vestibulaire groeven met een vestibulaire put",
        "divergerende wortels met furcatie dicht bij de cervixlijn",
    ],
    "verwar": ["t47"],
    "vergelijk": [vgl("t47", V_46_47), vgl("t85", gespiegeld(V_85_46))],
    "tekening": "TOL_46.jpg", "figuren": ["H5_s015.jpg", "H5_s017.jpg", "H5_s028.jpg", "H5_s030.jpg", "H5_s055.jpg", "TOL_mol_app8.jpg"],
    "doorbraak": {"van": 6, "tot": 7, "eenheid": "jaar", "bron": DB_D},
    "afmetingen": afm(7.7, 14, 11.4, 9.2, 10.2, 9, 0.5, 0.2),
})

T.append({
    "id": "t47", "fdi": 47, "gebit": "definitief", "groep": "molaar", "kaak": "onder",
    "naam": "tweede ondermolaar", "afk": "2de OM",
    "kern": "4 cuspides, kruis, rechthoek, parallelle wortels",
    "wortels": 2, "wortelsVariant": "vaak versmolten", "cuspides": 4,
    "kenmerken": [
        K("algemeen", "kleiner dan de eerste ondermolaar", H54),
        K("algemeen", "4 cuspides: MV, DV, ML, DL", H54),
        K("V", "MV > DV; 1 vestibulaire groeve", H54),
        K("V", "distaal vlak minder convex; mesiaal vrij recht", H54),
        K("V", "vestibulaire cervicale kam meest uitgesproken mesiaal", H54),
        K("L", "hoogte cuspides ML > DL > MV > DV; de ML is de hoogste en grootste", "H5 › 5.4 tabel 46 vs 47; Z2 A6"),
        K("M", "kroon naar linguaal gekipt, hangt over de wortel", H53),
        K("O", "kruisvormige groeve: V- en L-groeve in elkaars verlengde, rechte centrale groeve", H54),
        K("O", "occlusale outline rechthoek", H54),
        K("O", "3 fossae: centrale, mesiale en distale driehoekige fossa", "H5 › 5.4 fossae, groeven en contacten"),
        K("O", "minder taper naar linguaal; meer bijgroeven", H54),
        K("wortel", "2 wortels (mesiaal langer en breder)", H53),
        K("wortel", "wortels meer parallel, vaak versmolten; furcatie verder van de cervixlijn", H54),
    ],
    "argumenten": [
        "4 cuspides",
        "kruisvormige groeve met rechte centrale groeve",
        "rechthoekige occlusale outline",
        "1 vestibulaire groeve",
        "wortels parallel, vaak versmolten",
    ],
    "verwar": ["t46"],
    "vergelijk": [vgl("t46", gespiegeld(V_46_47))],
    "tekening": "TOL_47.jpg", "figuren": ["H5_s015.jpg", "H5_s017.jpg", "H5_s029.jpg", "H5_s030.jpg", "H5_s055.jpg", "TOL_mol_app8.jpg"],
    "doorbraak": {"van": 12, "tot": 13, "eenheid": "jaar", "bron": DB_D},
    "afmetingen": afm(7.5, 13.8, 10.8, 9.1, 9.9, 8.8, 0.5, 0.2),
})

H56 = "H5 › 5.6 derde molaar"
for fdi, kaak, naam, afk, wortels in [(18, "boven", "derde bovenmolaar (wijsheidstand)", "3de BM", 3), (48, "onder", "derde ondermolaar (wijsheidstand)", "3de OM", 2)]:
    ken = [
        K("algemeen", "kleiner (kroon en wortel), met een kleiner occlusaal vlak", H56),
        K("O", "meer bijkomende fissuren en groeven", H56),
        K("O", "de morfologie kan op die van de eerste of tweede molaar lijken", H56),
        K("wortel", "wortels vaak vergroeid, furcatie vaak laag (soms geen furcatie)", H56),
        K("wortel", "wortels dunner en puntiger; gebogen wortels buigen naar distaal", H56),
    ]
    if kaak == "boven":
        ken.insert(3, K("O", "een derde bovenmolaar kan zelfs een knobbel van Carabelli hebben", H56))
    T.append({
        "id": f"t{fdi}", "fdi": fdi, "gebit": "definitief", "groep": "molaar", "kaak": kaak,
        "naam": naam, "afk": afk, "kort": True,
        "kern": "kleiner, meer bijkomende fissuren en groeven, morfologie zoals de eerste of tweede molaar, wortels vaak vergroeid met lage furcatie",
        "wortels": wortels, "wortelsVariant": "vaak vergroeid, furcatie vaak laag (soms geen furcatie)",
        "cuspides": None, "cuspidesVariant": "kan op de eerste of tweede molaar lijken",
        "kenmerken": ken,
        "argumenten": [], "verwar": [],
        "doorbraak": {"van": 17, "tot": 22, "eenheid": "jaar", "bron": DB_D},
        "teControleren": True,
        "twijfel": f"aantal wortels ({wortels}) afgeleid uit H5 › 5.3 ({'bovenmolaren 3' if kaak == 'boven' else 'ondermolaren 2'}); § 5.6 zegt alleen 'vaak vergroeid'. Aantal cuspides niet gegeven.",
    })

# ---- melktanden
T.append({
    "id": "t51", "fdi": 51, "gebit": "melk", "groep": "snijtand", "kaak": "boven",
    "naam": "centrale bovenmelksnijtand", "afk": "melk-CBST",
    "kern": "breder dan hoog (enige melksnijtand), uitgesproken cingulum en cervicale kam",
    "wortels": 1, "cuspides": None,
    "kenmerken": [
        K("V", "breder M-D dan hoog (ongeveer even breed als hoog): enige melksnijtand die niet langer C-I dan breed is", "H6 › 6.5 melksnijtanden; Z1"),
        K("V", "lange snijrand met scherpe M-I hoek en stompe D-I hoek (zoals definitief)", H65s),
        K("V", "vestibulair convex M-D; geen labiale depressies, mamelons of perikymata (glad oppervlak)", "H6 › 6.5 melksnijtanden; H6 › 6.4 melkfronttanden"),
        K("L", "uitgesproken cingulum, marginale kammen en linguale fossa", H65s),
        K("M", "proximaal sterk convex; uitgesproken cervicale kam vestibulair en linguaal", "H6 › 6.5 melksnijtanden; H6 › 6.4 melkfronttanden"),
        K("O", "incisaal veel breder M-D dan V-L (in tegenstelling tot 52)", H65s),
        K("wortel", "wortel dun M-D, buigt in het apicaal derde naar vestibulair (labiaal)", "H6 › 6.4 melkfronttanden; Z1 › regels", "r-wortelpunt-distaal"),
    ],
    "argumenten": [
        "breder M-D dan hoog (ongeveer even breed als hoog)",
        "uitgesproken cingulum (meer dan bij 52)",
        "incisaal veel breder M-D dan V-L",
        "vestibulair convex M-D",
    ],
    "verwar": ["t52"],
    "vergelijk": [vgl("t52", V_51_52)],
    "figuren": ["H6_p038.jpg", "H6_p080.jpg"],
    "doorbraak": {"van": 7.5, "tot": 7.5, "eenheid": "maand", "bron": DB_M},
    "opvolger": "t11",
    "teControleren": True,
    "twijfel": "Z1 zegt 'breder dan hoog', H6 › 6.5 zegt 'breder M-D (ongeveer even breed als hoog)'.",
})

T.append({
    "id": "t52", "fdi": 52, "gebit": "melk", "groep": "snijtand", "kaak": "boven",
    "naam": "laterale bovenmelksnijtand", "afk": "melk-LBST",
    "kern": "zoals 51, maar minder breed M-D, even hoog, vestibulair vlakker, cingulum minder uitgesproken",
    "wortels": 1, "cuspides": None,
    "kenmerken": [
        K("V", "zoals 51, maar minder breed M-D, even hoog: langer C-I dan breed M-D", H65s),
        K("V", "vestibulair vlakker", H65s),
        K("L", "cingulum minder uitgesproken", H65s),
        K("M", "uitgesproken cervicale kam vestibulair en linguaal", H64f),
        K("O", "incisaal niet veel breder M-D dan V-L (in tegenstelling tot 51)", H65s),
        K("wortel", "wortel dun M-D, buigt in het apicaal derde naar vestibulair (labiaal)", "H6 › 6.4 melkfronttanden; Z1 › regels", "r-wortelpunt-distaal"),
    ],
    "argumenten": [
        "langer C-I dan breed M-D",
        "vestibulair vlakker",
        "cingulum minder uitgesproken",
        "incisaal niet veel breder M-D dan V-L",
    ],
    "verwar": ["t51"],
    "vergelijk": [vgl("t51", gespiegeld(V_51_52))],
    "figuren": ["H6_p080.jpg"],
    "doorbraak": {"van": 9, "tot": 9, "eenheid": "maand", "bron": DB_M},
    "opvolger": "t12",
})

T.append({
    "id": "t53", "fdi": 53, "gebit": "melk", "groep": "hoektand", "kaak": "boven",
    "naam": "bovenmelkhoektand", "afk": "melk-BHT",
    "kern": "even breed als hoog, mesiaal contact lager, mesiale arm langer",
    "wortels": 1, "cuspides": 1,
    "kenmerken": [
        K("V", "groter dan de melksnijtanden, ongeveer even breed als hoog", H65h),
        K("V", "mesiaal contactpunt ligt meer cervicaal dan het distale (enige andere tand zo: eerste definitieve onderpremolaar)", "H6 › 6.5 melkhoektanden; Z1 › regels", "r-contact-mesiaal-hoger"),
        K("V", "cuspidetop distaal van de middellijn: mesiale cuspidearm langer dan de distale (enige andere tand zo: eerste definitieve bovenpremolaar)", "H6 › 6.5 melkhoektanden; Z1 › regels", "r-mesiale-arm"),
        K("L", "uitgesproken linguale kam (driehoekige kam), 2 uitgesproken marginale kammen, kleiner cingulum", H65h),
        K("M", "dikke cervicale bollingen en een uitgesproken S-vorm palataal", H65h),
        K("M", "cuspidetop vestibulair van de wortelas", H65h),
        K("O", "incisaal breder M-D dan V-L", H65h),
        K("wortel", "wortelpunt naar vestibulair gebogen; stompe wortelpunt", "H6 › 6.5 melkhoektanden; Z1 › regels", "r-wortelpunt-distaal"),
        K("algemeen", "cervixlijn zoals definitief (mesiaal meer gebogen)", H65h),
    ],
    "argumenten": [
        "mesiaal contactpunt lager (meer cervicaal) dan distaal",
        "mesiale cuspidearm langer: cuspidetop distaal van de middellijn",
        "ongeveer even breed als hoog",
        "wortelpunt naar vestibulair gebogen en stomp",
        "dikke cervicale bollingen",
    ],
    "verwar": ["t13"],
    "vergelijk": [vgl("t13", V_53_13), vgl("t83", V_53_83)],
    "figuren": ["H6_p043.jpg", "H6_p050.jpg", "H6_p080.jpg"],
    "doorbraak": {"van": 18, "tot": 18, "eenheid": "maand", "bron": DB_M},
    "opvolger": "t13",
})

T.append({
    "id": "t54", "fdi": 54, "gebit": "melk", "groep": "melkmolaar", "kaak": "boven",
    "naam": "eerste bovenmelkmolaar", "afk": "1ste BMM",
    "kern": "lijkt op een bovenpremolaar, H-groeve, 3 dunne divergente wortels",
    "wortels": 3, "cuspides": 4,
    "cuspidesVariant": "Engelse dia's: grote MV en MP, zeer kleine DV en DP (4); cursusdia: 2 V- en 1 P-knobbel, soms een kleine DP-knobbel",
    "kenmerken": [
        K("algemeen", "lijkt een beetje op een eerste bovenpremolaar (vorm en afmeting)", H65e),
        K("algemeen", "breder M-D dan de premolaar die hem vervangt", "H6 › 6.4 melkmolaren; Z1 › regels", "r-melk-kleiner"),
        K("O", "twee prominente cuspides (MV en MP) plus zeer kleine DV- en DP-cuspides; volgens de cursusdia 2 V-knobbels en 1 P-knobbel, soms een kleine DP-knobbel", H65e),
        K("O", "de groeven vormen een H", H65e),
        K("O", "breder V-L dan M-D", H65e),
        K("V", "vestibulair gezien breder dan hoog (zoals een molaar)", H65e),
        K("V", "cervicale kam; een lichte sleuf distaal van het midden die twee knobbels scheidt", H65e),
        K("L", "P-vlak kleiner dan het V-vlak, met een goed ontwikkelde, afgeronde MP-knobbel", H65e),
        K("M", "M > D (mesiaal vlak hoger)", H65e),
        K("O", "3 fossae (centraal, mesiaal = diepste, distaal) en 3 groeven (V, M, D)", H65e),
        K("wortel", "3 wortels (P langste, DV kortste), lang, dun, afgeplat, met verticale groeven aan de binnenkant", H65e),
        K("wortel", "furcatie juist boven de kroon, sterk divergerend", H65e),
        K("wortel", "pulpakamer met 2–4 hoorns, 3 kanalen", H65e),
    ],
    "argumenten": [
        "3 dunne, lange, sterk divergerende wortels",
        "H-vormige groeve",
        "furcatie juist boven de kroon",
        "vestibulair gezien breder dan hoog, met cervicale kam",
    ],
    "verwar": ["t14"],
    "vergelijk": [vgl("t14", V_54_14)],
    "figuren": ["H6_p070.jpg", "H6_p079.jpg", "H6_p080.jpg"],
    "doorbraak": {"van": 14, "tot": 14, "eenheid": "maand", "bron": DB_M},
    "opvolger": "t14",
    "teControleren": True,
    "twijfel": "Tegenstrijdigheid in de bron (Z3): Engelse dia's 4 cuspides en H-groeve; Nederlandse cursusdia '2 V en 1 P knobbel, soms een kleine DP-knobbel'. Hier 4 gekozen.",
})

T.append({
    "id": "t55", "fdi": 55, "gebit": "melk", "groep": "melkmolaar", "kaak": "boven",
    "naam": "tweede bovenmelkmolaar", "afk": "2de BMM",
    "kern": "kleine 16: schuine kam, Carabelli, MV ≈ MP",
    "wortels": 3, "cuspides": 4, "cuspidesVariant": "4 + vaak een knobbel van Carabelli",
    "kenmerken": [
        K("algemeen", "lijkt sterk op de eerste definitieve bovenmolaar (16), maar is kleiner", H65t),
        K("algemeen", "tweede melkmolaar altijd groter dan de eerste; breder M-D dan de premolaar die hem vervangt", "H6 › 6.4 melkmolaren; Z1 › regels", "r-melk-kleiner"),
        K("O", "4 cuspides + vaak een knobbel van Carabelli (op de MP-cuspide)", H65t),
        K("O", "schuine kam van DV naar MP", H65t),
        K("O", "MV-cuspide bijna even groot als de MP-cuspide (bij 16 is de MP de grootste)", H65t),
        K("V", "cervicale kam, grote MV- en kleinere DV-cuspide gescheiden door een V-groeve, V-fossa", H65t),
        K("L", "MP (hoogste, grootste) en DP, soms Carabelli; P-groeve zonder fossa", H65t),
        K("M", "hoge marginale kam, mesiaal hoger dan distaal", H65t),
        K("O", "3 fossae (centraal, mesiaal, distaal)", H65t),
        K("wortel", "3 wortels (P langste, MV, DV kortste)", H65t),
        K("wortel", "pulpakamer met 4 hoorns, 3 kanalen", H65t),
    ],
    "argumenten": [
        "MV-cuspide bijna even groot als de MP-cuspide",
        "kleiner, met een uitgesproken cervicale kam",
        "palatale groeve zonder fossa",
    ],
    "verwar": ["t16"],
    "vergelijk": [vgl("t16", V_55_16)],
    "figuren": ["H6_p060.jpg", "H6_p056.jpg", "H6_p079.jpg", "H6_p080.jpg"],
    "doorbraak": {"van": 24, "tot": 30, "eenheid": "maand", "bron": DB_M},
    "opvolger": "t15",
})

T.append({
    "id": "t81", "fdi": 81, "gebit": "melk", "groep": "snijtand", "kaak": "onder",
    "naam": "centrale ondermelksnijtand", "afk": "melk-COST",
    "kern": "kleinste en smalste melktand, snijrand met rechte hoeken M en D",
    "wortels": 1, "cuspides": None,
    "kenmerken": [
        K("algemeen", "ondersnijtanden zijn de kleinste en smalste tanden van het melkgebit; de laterale is breder dan de centrale", "H6 › 6.5 ondersnijtanden (71, 72, 81, 82)"),
        K("V", "langer C-I dan breed M-D", H65s),
        K("V", "snijrand met rechte hoeken M en D", "H6 › 6.5 ondersnijtanden (71, 72, 81, 82)", "r-incisale-hoeken"),
        K("L", "weinig uitgesproken marginale kammen, convex cingulum", "H6 › 6.5 ondersnijtanden (71, 72, 81, 82)"),
        K("M", "uitgesproken cervicale kam vestibulair en linguaal", H64f),
        K("O", "incisaal ongeveer even breed M-D als V-L", "H6 › 6.5 ondersnijtanden (71, 72, 81, 82)"),
        K("wortel", "wortel dun M-D, buigt in het apicaal derde naar vestibulair (labiaal)", "H6 › 6.4 melkfronttanden; Z1 › regels", "r-wortelpunt-distaal"),
    ],
    "argumenten": [
        "uitgesproken cervicale kam (insnoering bij de glazuur-cementgrens)",
        "wortel dun, apicaal derde buigt naar vestibulair",
        "kleiner en witter dan de definitieve centrale ondersnijtand",
    ],
    "verwar": ["t41"],
    "vergelijk": [vgl("t82", V_81_82)],
    "figuren": ["H6_p080.jpg"],
    "doorbraak": {"van": 6, "tot": 6, "eenheid": "maand", "bron": DB_M},
    "opvolger": "t41",
})

T.append({
    "id": "t82", "fdi": 82, "gebit": "melk", "groep": "snijtand", "kaak": "onder",
    "naam": "laterale ondermelksnijtand", "afk": "melk-LOST",
    "kern": "breder dan de centrale ondermelksnijtand, rechte M-I hoek en stompe D-I hoek",
    "wortels": 1, "cuspides": None,
    "kenmerken": [
        K("algemeen", "de laterale ondermelksnijtand is breder dan de centrale (zoals definitief)", "H6 › 6.5 ondersnijtanden (71, 72, 81, 82)"),
        K("V", "langer C-I dan breed M-D", H65s),
        K("V", "rechte M-I hoek en stompe D-I hoek", "H6 › 6.5 ondersnijtanden (71, 72, 81, 82)"),
        K("L", "weinig uitgesproken marginale kammen, convex cingulum", "H6 › 6.5 ondersnijtanden (71, 72, 81, 82)"),
        K("M", "uitgesproken cervicale kam vestibulair en linguaal", H64f),
        K("O", "incisaal ongeveer even breed M-D als V-L", "H6 › 6.5 ondersnijtanden (71, 72, 81, 82)"),
        K("wortel", "wortel dun M-D, buigt in het apicaal derde naar vestibulair (labiaal)", "H6 › 6.4 melkfronttanden; Z1 › regels", "r-wortelpunt-distaal"),
    ],
    "argumenten": [
        "uitgesproken cervicale kam (insnoering bij de glazuur-cementgrens)",
        "wortel dun, apicaal derde buigt naar vestibulair",
        "kleiner en witter dan de definitieve laterale ondersnijtand",
    ],
    "verwar": ["t42"],
    "vergelijk": [vgl("t81", gespiegeld(V_81_82))],
    "figuren": ["H6_p080.jpg"],
    "doorbraak": {"van": 7, "tot": 7, "eenheid": "maand", "bron": DB_M},
    "opvolger": "t42",
})

T.append({
    "id": "t83", "fdi": 83, "gebit": "melk", "groep": "hoektand", "kaak": "onder",
    "naam": "ondermelkhoektand", "afk": "melk-OHT",
    "kern": "lijkt op de bovenmelkhoektand maar minder bol, langer dan breed, kortere mesiale arm, incisaal diamantvormig",
    "wortels": 1, "cuspides": 1,
    "kenmerken": [
        K("algemeen", "lijkt op de bovenmelkhoektand maar minder bol", H65h),
        K("V", "zoals de definitieve onderhoektand langer dan breed, puntig", H65h),
        K("V", "kortere mesiale en langere distale cuspidearm", H65h),
        K("L", "minder uitgesproken marginale kammen en klein cingulum", H65h),
        K("M", "cuspidetop linguaal van de wortelas", H65h),
        K("O", "incisaal diamantvormig", H65h),
        K("wortel", "wortelpunt naar vestibulair gebogen; stompe wortelpunt", "H6 › 6.5 melkhoektanden; Z1 › regels", "r-wortelpunt-distaal"),
        K("algemeen", "cervixlijn zoals definitief (mesiaal meer gebogen)", H65h),
    ],
    "argumenten": [
        "langer dan breed, puntig",
        "kortere mesiale en langere distale cuspidearm",
        "incisaal diamantvormig",
        "minder bol dan de bovenmelkhoektand, linguaal minder uitgesproken marginale kammen",
    ],
    "verwar": ["t53"],
    "vergelijk": [vgl("t53", gespiegeld(V_53_83))],
    "figuren": ["H6_p051.jpg", "H6_p080.jpg"],
    "doorbraak": {"van": 16, "tot": 16, "eenheid": "maand", "bron": DB_M},
    "opvolger": "t43",
})

T.append({
    "id": "t84", "fdi": 84, "gebit": "melk", "groep": "melkmolaar", "kaak": "onder",
    "naam": "eerste ondermelkmolaar", "afk": "1ste OMM",
    "kern": "lijkt op niets: liggende 8, prominente mesiale marginale kam en MV-bolling",
    "wortels": 2, "cuspides": 4,
    "kenmerken": [
        K("algemeen", "lijkt op geen enkele andere tand", H65e),
        K("algemeen", "breder M-D dan de premolaar die hem vervangt", "H6 › 6.4 melkmolaren; Z1 › regels", "r-melk-kleiner"),
        K("O", "4 cuspides (MV, DV, ML, DL); brede MV- en smallere DV-cuspide, brede ML- en smallere DL-cuspide", H65e),
        K("V", "zeer prominente mesiovestibulaire cervicale kam, met de cervixlijn die in de mesiale helft van het V-vlak naar apicaal duikt", H65e),
        K("M", "sterk ontwikkelde mesiale marginale kam, die soms op een 5de knobbel lijkt", H65e),
        K("O", "prominente mesiale transversale kam; prominente ML-cuspide", H65e),
        K("O", "outline een liggende 8; M-D > V-L", H65e),
        K("O", "occlusaal vlak breder V-L in de distale helft (de cuspidetoppen liggen mesiaal dichter bij elkaar)", H65e),
        K("O", "3 fossae (centraal = diepste, M en D ondiep); centrale groeve en marginale groeven, andere groeven weinig uitgesproken", H65e),
        K("wortel", "2 wortels (M en D), afgeplat, divergerend", H65e),
        K("wortel", "pulpakamer met 4 hoorns, 3 kanalen (MV, ML, D)", H65e),
    ],
    "argumenten": [
        "occlusale outline een liggende 8",
        "4 cuspides",
        "sterk ontwikkelde mesiale marginale kam die soms op een 5de knobbel lijkt, met een prominente mesiale transversale kam",
    ],
    "verwar": ["t85"],
    "figuren": ["H6_p077.jpg", "H6_p079.jpg", "H6_p080.jpg"],
    "doorbraak": {"van": 12, "tot": 12, "eenheid": "maand", "bron": DB_M},
    "opvolger": "t44",
    "teControleren": True,
    "twijfel": "Tegenstrijdigheid (Z3): de dia zegt 'M > D' én 'occlusaal vlak breder V-L in de distale helft'; de prof zegt in de les 'het mesiaal vlak is breder dan het distaal vlak'. Genoteerd zoals de Engelse dia.",
})

T.append({
    "id": "t85", "fdi": 85, "gebit": "melk", "groep": "melkmolaar", "kaak": "onder",
    "naam": "tweede ondermelkmolaar", "afk": "2de OMM",
    "kern": "kleine 46: 5 cuspides, W, middelste V-cuspide de breedste",
    "wortels": 2, "cuspides": 5,
    "kenmerken": [
        K("algemeen", "lijkt sterk op de eerste definitieve ondermolaar (46), maar is kleiner", H65t),
        K("algemeen", "tweede melkmolaar altijd groter dan de eerste; breder M-D dan de premolaar die hem vervangt", "H6 › 6.4 melkmolaren; Z1 › regels", "r-melk-kleiner"),
        K("O", "5 cuspides: 3 V (MV, DV/mid-V, D) + 2 L (ML, DL); W-vormige groeve", H65t),
        K("V", "middelste V-cuspide de breedste; MV- en D-cuspide ongeveer even groot (bij 46: MV > DV > D)", H65t),
        K("V", "MV-groeve met fossa, DV-groeve, sterk ontwikkelde cervicale kam", H65t),
        K("L", "2 gelijke cuspides (ML, DL) met een linguale groeve", H65t),
        K("O", "occlusaal V > L, 3 fossae (centrale = diepste, M, D)", H65t),
        K("wortel", "2 wortels; pulpakamer met 5 hoorns; 3 kanalen (MV, ML, D), zoals de definitieve molaren", H65t),
    ],
    "argumenten": [
        "middelste V-cuspide de breedste; MV- en D-cuspide ongeveer even groot",
        "kleiner, met een sterk ontwikkelde cervicale kam",
        "2 gelijke linguale cuspides (ML en DL)",
    ],
    "verwar": ["t46"],
    "vergelijk": [vgl("t46", V_85_46)],
    "figuren": ["H6_p065.jpg", "H6_p056.jpg", "H6_p079.jpg", "H6_p080.jpg"],
    "doorbraak": {"van": 20, "tot": 20, "eenheid": "maand", "bron": DB_M},
    "opvolger": "t45",
})

# volgorde: definitief 11-18, 41-48, melk 51-55, 81-85
T.sort(key=lambda t: t["fdi"])

# ---------------------------------------------------------------- kenmerkentabel
KOL = []
def kol(id, naam, zin, vraag, groepen=None):
    d = {"id": id, "naam": naam, "zin": zin, "vraag": vraag}
    if groepen: d["groepen"] = groepen
    KOL.append(d)

kol("cuspidehoek", "cuspidehoek (V-cuspide)", "De vestibulaire cuspidehoek is ±{w}.", "Bij welke tand is de vestibulaire cuspidehoek ±{w}?", ["hoektand", "premolaar"])
kol("aantalCuspides", "aantal cuspides", "Het aantal cuspides is gewoonlijk {w}.", "Bij welke tand is het aantal cuspides gewoonlijk {w}?")
kol("aantalWortels", "aantal wortels", "Het aantal wortels is gewoonlijk {w}.", "Bij welke tand is het aantal wortels gewoonlijk {w}?")
kol("topVCuspide", "top van de V-cuspide t.o.v. de middellijn", "De top van de (vestibulaire) cuspide ligt {w} van de middellijn.", "Bij welke tand ligt de top van de (vestibulaire) cuspide {w} van de middellijn?", ["hoektand", "premolaar"])
kol("mesialeArm", "mesiale cuspidearm t.o.v. distale", "De mesiale cuspidearm is {w}.", "Bij welke tand is de mesiale cuspidearm {w}?", ["hoektand", "premolaar"])
kol("contactMvsD", "mesiaal contactpunt t.o.v. distaal", "Het mesiale contactpunt ligt {w}.", "Bij welke tand ligt het mesiale contactpunt {w}?")
kol("marginaleKamM", "mesiale marginale kam t.o.v. distale", "De mesiale marginale kam ligt {w}.", "Bij welke tand ligt de mesiale marginale kam {w}?", ["premolaar", "molaar", "melkmolaar"])
kol("marginaleKammenStand", "verloop van de marginale kammen", "De marginale kammen lopen {w}.", "Bij welke tand lopen de marginale kammen {w}?")
kol("proximaleVlakkenV", "mesiaal en distaal vlak (vestibulair aanzicht)", "Bij vestibulair aanzicht is de kroon {w}.", "Bij welke tand is de kroon bij vestibulair aanzicht {w}?")
kol("incisaleHoeken", "incisale hoeken", "De incisale hoeken: {w}.", "Bij welke snijtand gelden deze incisale hoeken: {w}?", ["snijtand"])
kol("twist", "twist van de snijrand", "De snijrand vertoont {w}.", "Bij welke tand vertoont de snijrand {w}?", ["snijtand"])
kol("cingulum", "ligging van het cingulum", "Het cingulum ligt {w}.", "Bij welke tand ligt het cingulum {w}?", ["snijtand", "hoektand"])
kol("linguaalRelief", "linguaal (palataal) reliëf", "Het linguale (palatale) reliëf is {w}.", "Bij welke tand is het linguale (palatale) reliëf {w}?", ["snijtand", "hoektand"])
kol("lingualePut", "linguale put", "Een linguale put is {w} aanwezig.", "Bij welke tand is een linguale put {w} aanwezig?", ["snijtand"])
kol("cuspidetopTovAs", "cuspidetop/snijrand t.o.v. de wortelas (proximaal)", "Bij proximaal aanzicht ligt de cuspidetop of snijrand iets {w} van de wortelas.", "Bij welke tand ligt de cuspidetop of snijrand bij proximaal aanzicht iets {w} van de wortelas?", ["snijtand", "hoektand"])
kol("slijtfacet", "ligging van het slijtfacet", "Het slijtfacet ligt {w}.", "Bij welke tand ligt het slijtfacet {w}?", ["snijtand", "hoektand"])
kol("wortelDoorsnede", "wortel in doorsnede", "De wortel is in doorsnede {w}.", "Bij welke tand is de wortel in doorsnede {w}?", ["snijtand", "hoektand"])
kol("wortelbuiging", "wortelbuiging", "De wortelpunt is {w}.", "Bij welke tand is de wortelpunt {w}?")
kol("mesialeOvergang", "mesiale overgang kroon-wortel (vestibulair)", "Mesiaal gaat de kroon {w} over in de wortel.", "Bij welke tand gaat de kroon mesiaal {w} over in de wortel?", ["hoektand"])
kol("vestibulaireKam", "vestibulaire kam", "De vestibulaire kam is {w}.", "Bij welke tand is de vestibulaire kam {w}?", ["hoektand", "premolaar"])
kol("proximaleVorm", "vorm bij proximaal aanzicht", "Bij proximaal aanzicht heeft de kroon de vorm van een {w}.", "Bij welke tand heeft de kroon bij proximaal aanzicht de vorm van een {w}?")
kol("kantelingLinguaal", "stand van de kroon (proximaal)", "Bij proximaal aanzicht staat de kroon {w}.", "Bij welke tand staat de kroon bij proximaal aanzicht {w}?", ["premolaar", "molaar"])
kol("hoogteVL", "hoogteverschil V- en L-cuspide", "Het hoogteverschil tussen de vestibulaire en de linguale cuspide is {w}.", "Bij welke tand is het hoogteverschil tussen de vestibulaire en de linguale cuspide {w}?", ["premolaar"])
kol("lingualeCuspide", "functie van de linguale cuspide", "De linguale cuspide is {w}.", "Bij welke tand is de linguale cuspide {w}?", ["premolaar"])
kol("mesialeConcaviteit", "mesiale concaviteit in de kroon", "Er is {w} mesiale concaviteit in de kroon (cervicaal).", "Bij welke tand is er {w} mesiale concaviteit in de kroon (cervicaal)?", ["premolaar"])
kol("mesialeMarginaleGroeve", "mesiale marginale groeve", "Een mesiale marginale groeve is {w} aanwezig.", "Bij welke tand is een mesiale marginale groeve {w} aanwezig?", ["premolaar"])
kol("mesiolingualeGroeve", "mesiolinguale groeve", "Er is {w} mesiolinguale groeve die de mesiale marginale kam van de linguale cuspide scheidt.", "Bij welke tand is er {w} mesiolinguale groeve die de mesiale marginale kam van de linguale cuspide scheidt?", ["premolaar"])
kol("centraleGroeve", "centrale groeve", "De centrale groeve is {w}.", "Bij welke tand is de centrale groeve {w}?", ["premolaar"])
kol("symmetrieOcclusaal", "symmetrie van de occlusale outline", "De occlusale outline is {w}.", "Bij welke tand is de occlusale outline {w}?", ["premolaar"])
kol("outlineOcclusaal", "vorm van de occlusale outline", "De occlusale outline heeft de vorm van een {w}.", "Bij welke tand heeft de occlusale outline de vorm van een {w}?", ["premolaar", "molaar", "melkmolaar"])
kol("groevevorm", "vorm van het occlusale groevepatroon", "Het occlusale groevepatroon heeft de vorm van een {w}.", "Bij welke tand heeft het occlusale groevepatroon de vorm van een {w}?", ["premolaar", "molaar", "melkmolaar"])
kol("fossae", "aantal occlusale fossae", "Het aantal occlusale fossae is {w}.", "Bij welke tand is het aantal occlusale fossae {w}?", ["premolaar", "molaar", "melkmolaar"])
kol("centraleFossa", "centrale fossa", "Er is {w} centrale fossa.", "Bij welke premolaar is er {w} centrale fossa?", ["premolaar"])
kol("transversaleKam", "transversale kam", "Er is {w} transversale kam.", "Bij welke tand is er {w} transversale kam?", ["premolaar", "melkmolaar"])
kol("schuineKam", "schuine kam", "Er is {w} schuine kam.", "Bij welke tand is er {w} schuine kam?", ["molaar", "melkmolaar"])
kol("carabelli", "knobbel van Carabelli", "Een knobbel van Carabelli is {w} aanwezig.", "Bij welke tand is een knobbel van Carabelli {w} aanwezig?", ["molaar", "melkmolaar"])
kol("hoogsteCuspide", "hoogste cuspide", "De hoogste cuspide is de {w}-cuspide.", "Bij welke tand is de {w}-cuspide de hoogste?", ["premolaar", "molaar", "melkmolaar"])
kol("grootsteCuspide", "grootste cuspide", "De grootste cuspide is de {w}-cuspide.", "Bij welke tand is de {w}-cuspide de grootste?", ["molaar", "melkmolaar"])
kol("vestibulaireGroeven", "aantal vestibulaire groeven", "Het aantal vestibulaire groeven is {w}.", "Bij welke tand is het aantal vestibulaire groeven {w}?", ["molaar"])
kol("cervicaleKam", "vestibulaire cervicale kam het meest uitgesproken", "De vestibulaire cervicale kam is het meest uitgesproken {w}.", "Bij welke tand is de vestibulaire cervicale kam het meest uitgesproken {w}?", ["molaar", "melkmolaar"])
kol("versmallingLinguaal", "versmalling van V naar L", "De versmalling van de kroon van vestibulair naar linguaal is {w}.", "Bij welke tand is de versmalling van de kroon van vestibulair naar linguaal {w}?", ["molaar"])
kol("wortelsStand", "stand van de wortels", "De wortels zijn {w}.", "Bij welke tand zijn de wortels {w}?", ["molaar", "melkmolaar"])
kol("furcatie", "ligging van de furcatie", "De furcatie ligt {w}.", "Bij welke tand ligt de furcatie {w}?", ["molaar"])
kol("aantalKanalen", "aantal wortelkanalen", "Het aantal wortelkanalen is {w}.", "Bij welke tand is het aantal wortelkanalen {w}?", ["premolaar", "molaar", "melkmolaar"])
kol("pulpahoorns", "aantal pulpahoorns", "De pulpakamer heeft {w} pulpahoorns.", "Bij welke tand heeft de pulpakamer {w} pulpahoorns?", ["melkmolaar"])
kol("breedteVsHoogte", "breedte t.o.v. hoogte (vestibulair aanzicht)", "Bij vestibulair aanzicht is de kroon {w}.", "Bij welke tand is de kroon bij vestibulair aanzicht {w}?")
kol("superlatief", "uiterste in het gebit", "Het is {w}.", "Welke tand is {w}?")

C = []
def c(tand, kolom, waarde, bron, uitz=False, tc=False):
    d = {"tand": tand, "kolom": kolom, "waarde": waarde}
    if uitz: d["uitzondering"] = True
    d["bron"] = bron
    if tc: d["teControleren"] = True
    C.append(d)

# cuspidehoek
for t, w, b in [("t13", "105°", H33), ("t43", "120°", H33), ("t14", "105°", H44), ("t15", "120°", H44), ("t44", "110°", H45), ("t45", "130°", H45)]:
    c(t, "cuspidehoek", w, b)
# aantalCuspides (= record)
REC = {t["id"]: t for t in T}
CB = {"t13": "H1 › 1.6 cuspides; H3 › 3.2", "t43": "H1 › 1.6 cuspides; H3 › 3.2", "t14": H42, "t15": H42, "t44": H42,
      "t16": H55, "t17": H55, "t46": H54, "t47": H54, "t53": "H1 › 1.6 cuspides; H6 › 6.5 melkhoektanden", "t83": "H1 › 1.6 cuspides; H6 › 6.5 melkhoektanden",
      "t54": H65e, "t55": H65t, "t84": H65e, "t85": H65t}
for t, b in CB.items():
    c(t, "aantalCuspides", str(REC[t]["cuspides"]), b, tc=(t == "t54"))
c("t45", "aantalCuspides", "3", "H4 › 4.2 proximaal; Z1 › regels", uitz=True)
# aantalWortels
WB = {"t11": "H2 › 2.2 de wortel", "t12": "H2 › 2.2 de wortel", "t41": "H2 › 2.2 de wortel", "t42": "H2 › 2.2 de wortel",
      "t13": H32, "t43": H32, "t14": H44, "t15": H44, "t44": "H4 › 4.5; Z2 open vraag 2", "t45": "H4 › 4.5; Z2 A18",
      "t16": H53, "t17": H53, "t46": H53, "t47": H53, "t54": H65e, "t55": H65t, "t84": H65e, "t85": H65t}
for t, b in WB.items():
    c(t, "aantalWortels", str(REC[t]["wortels"]), b)
# topVCuspide / mesialeArm
for t, top, b, u in [("t13", "mesiaal", H32, False), ("t43", "mesiaal", H32, False), ("t14", "distaal", H44, True), ("t15", "mesiaal", H44, False),
                     ("t44", "mesiaal", "H4 › 4.2; Z2 open vraag 2", False), ("t45", "mesiaal", H42, False), ("t53", "distaal", H65h, True), ("t83", "mesiaal", H65h, False)]:
    c(t, "topVCuspide", top, b + ("; Z1 › regels" if u else ""), uitz=u)
    c(t, "mesialeArm", "langer dan de distale" if top == "distaal" else "korter dan de distale", b + ("; Z1 › regels" if u else ""), uitz=u)
# contactMvsD
HOGER, LAGER, GELIJK = "hoger dan het distale", "lager dan het distale", "even hoog als het distale"
for t, w, b, u in [("t11", HOGER, H22, False), ("t12", HOGER, H22, False), ("t41", GELIJK, H24 + "; Z1 › regels", True), ("t42", HOGER, H24, False),
                   ("t13", HOGER, H32, False), ("t43", HOGER, H32, False), ("t14", HOGER, H42, False), ("t15", HOGER, H42, False),
                   ("t44", LAGER, H45 + "; Z1 › regels", True), ("t45", HOGER, H45, False), ("t16", HOGER, H52, False), ("t17", HOGER, H52, False),
                   ("t46", HOGER, "H5 › 5.2; H5 › 5.4 linguaal en proximaal aanzicht", False), ("t47", HOGER, "H5 › 5.2; H5 › 5.4 linguaal en proximaal aanzicht", False),
                   ("t53", LAGER, H65h + "; Z1 › regels", True)]:
    c(t, "contactMvsD", w, b, uitz=u)
# marginaleKamM
for t, w, b, u in [("t14", "hoger dan de distale", H42, False), ("t15", "hoger dan de distale", H42, False), ("t44", "lager dan de distale", H45 + "; Z1 › regels", True),
                   ("t45", "hoger dan de distale", H45, False), ("t16", "hoger dan de distale", H55a, False), ("t17", "hoger dan de distale", H55a, False),
                   ("t46", "hoger dan de distale", "H5 › 5.4 linguaal en proximaal aanzicht", False), ("t47", "hoger dan de distale", "H5 › 5.4 linguaal en proximaal aanzicht", False),
                   ("t55", "hoger dan de distale", H65t, False)]:
    c(t, "marginaleKamM", w, b, uitz=u)
# marginaleKammenStand
for t in ["t11", "t12", "t41", "t42"]:
    c(t, "marginaleKammenStand", "verticaal", H22)
for t in ["t13", "t43"]:
    c(t, "marginaleKammenStand", "verticaal", H32)
for t in ["t14", "t15", "t45"]:
    c(t, "marginaleKammenStand", "horizontaal", H42)
c("t44", "marginaleKammenStand", "mesiaal schuin (±45°)", H42 + "; Z1 › regels", uitz=True)
for t in ["t16", "t17", "t46", "t47"]:
    c(t, "marginaleKammenStand", "horizontaal", "H2 › 2.2 proximaal aanzicht; Z1 › regels")
# proximaleVlakkenV
MR = "mesiaal rechter, distaal meer convex"
for t, b in [("t11", H22), ("t12", H22), ("t42", H24), ("t13", H32), ("t43", "H3 › 3.2; H3 › 3.4"), ("t16", "H5 › 5.7 (les, voorbeeld 16)"),
             ("t46", "H5 › 5.4 tabel 46 vs 47; H5 › 5.7 (les, voorbeeld 46)"), ("t47", H54)]:
    c(t, "proximaleVlakkenV", MR, b)
c("t41", "proximaleVlakkenV", "symmetrisch (mesiaal even recht als distaal)", H24 + "; Z1 › regels", uitz=True)
# incisaleHoeken
c("t11", "incisaleHoeken", "M-I hoek recht, D-I hoek afgerond", H23)
c("t42", "incisaleHoeken", "M-I hoek recht, D-I hoek afgerond", H24)
c("t12", "incisaleHoeken", "beide hoeken afgerond", H23)
c("t41", "incisaleHoeken", "beide hoeken recht", H24 + "; Z1 › regels", uitz=True)
c("t51", "incisaleHoeken", "M-I hoek recht, D-I hoek afgerond", H65s)
c("t81", "incisaleHoeken", "beide hoeken recht", "H6 › 6.5 ondersnijtanden (71, 72, 81, 82)", uitz=True)
c("t82", "incisaleHoeken", "M-I hoek recht, D-I hoek afgerond", "H6 › 6.5 ondersnijtanden (71, 72, 81, 82)")
# twist
c("t42", "twist", "een distolinguale twist", H24 + "; Z2 A5")
c("t41", "twist", "geen twist", H24)
# cingulum
for t, w, b in [("t11", "iets naar distaal", H23), ("t12", "centraal", H23), ("t41", "centraal", H24), ("t42", "iets naar distaal", H24),
                ("t13", "centraal", H33), ("t43", "iets naar distaal", H33)]:
    c(t, "cingulum", w, b)
# linguaalRelief
for t in ["t11", "t12"]:
    c(t, "linguaalRelief", "uitgesproken", H25)
c("t13", "linguaalRelief", "uitgesproken", H33)
for t in ["t41", "t42"]:
    c(t, "linguaalRelief", "zacht (vlakker)", H25)
c("t43", "linguaalRelief", "zacht (vlakker)", H33)
# linguale put
c("t11", "lingualePut", "zelden", H23)
c("t12", "lingualePut", "vaak", H23)
# cuspidetopTovAs
for t in ["t11", "t12"]:
    c(t, "cuspidetopTovAs", "vestibulair", H25)
for t in ["t41", "t42"]:
    c(t, "cuspidetopTovAs", "linguaal", H25)
c("t13", "cuspidetopTovAs", "vestibulair", H33)
c("t43", "cuspidetopTovAs", "linguaal", H33)
c("t53", "cuspidetopTovAs", "vestibulair", H65h)
c("t83", "cuspidetopTovAs", "linguaal", H65h)
# slijtfacet
for t in ["t11", "t12"]:
    c(t, "slijtfacet", "linguaal", H25)
for t in ["t41", "t42"]:
    c(t, "slijtfacet", "vestibulair", H25)
c("t13", "slijtfacet", "linguaal", H33)
c("t43", "slijtfacet", "vestibulair", H33)
# wortelDoorsnede
c("t11", "wortelDoorsnede", "rond", "H2 › 2.2 de wortel; Z1 › regels", uitz=True)
for t in ["t12", "t41", "t42"]:
    c(t, "wortelDoorsnede", "breder V-L dan M-D", "H2 › 2.2 de wortel; H2 › 2.5")
for t in ["t13", "t43"]:
    c(t, "wortelDoorsnede", "breder V-L dan M-D", H32)
# wortelbuiging
DIST, RECHT, VEST = "naar distaal gebogen", "meestal recht", "naar vestibulair gebogen"
c("t11", "wortelbuiging", RECHT, H23 + "; Z1 › regels", uitz=True)
c("t12", "wortelbuiging", DIST, H23)
c("t41", "wortelbuiging", DIST, H24 + " (lichte distale buiging)")
c("t42", "wortelbuiging", DIST, "H2 › 2.4 (les, voorbeeld 32)")
c("t13", "wortelbuiging", DIST, H33)
c("t43", "wortelbuiging", RECHT, H33 + "; Z1 › regels", uitz=True)
for t in ["t14", "t15", "t44", "t45"]:
    c(t, "wortelbuiging", DIST, H42)
for t in ["t51", "t52", "t81", "t82"]:
    c(t, "wortelbuiging", VEST, "H6 › 6.4 melkfronttanden; Z1 › regels", uitz=True)
for t in ["t53", "t83"]:
    c(t, "wortelbuiging", VEST, H65h + "; Z1 › regels", uitz=True)
# mesialeOvergang
c("t13", "mesialeOvergang", "met een duidelijke knik", H33)
c("t43", "mesialeOvergang", "bijna recht", H33)
# vestibulaireKam
c("t13", "vestibulaireKam", "prominent", H33 + "; Z1")
c("t43", "vestibulaireKam", "minder uitgesproken", H33)
c("t14", "vestibulaireKam", "prominent", H44)
c("t15", "vestibulaireKam", "minder uitgesproken", H44)
c("t44", "vestibulaireKam", "prominent", H45)
# proximaleVorm
for t in ["t11", "t12", "t41", "t42"]:
    c(t, "proximaleVorm", "wig", H22)
for t in ["t13", "t43"]:
    c(t, "proximaleVorm", "wig", H32)
for t in ["t14", "t15"]:
    c(t, "proximaleVorm", "trapezium", H43)
for t in ["t44", "t45"]:
    c(t, "proximaleVorm", "parallellogram", H43)
# kantelingLinguaal
for t in ["t14", "t15"]:
    c(t, "kantelingLinguaal", "recht", H43)
for t in ["t44", "t45"]:
    c(t, "kantelingLinguaal", "naar linguaal gekipt", H43)
for t in ["t16", "t17"]:
    c(t, "kantelingLinguaal", "recht", H53)
for t in ["t46", "t47"]:
    c(t, "kantelingLinguaal", "naar linguaal gekipt", H53)
# hoogteVL
c("t14", "hoogteVL", "duidelijk (V hoger)", H44)
c("t15", "hoogteVL", "bijna nul (V en P bijna even hoog)", H44)
c("t44", "hoogteVL", "zeer groot", H45)
c("t45", "hoogteVL", "kleiner dan bij de eerste onderpremolaar", H45)
# lingualeCuspide
c("t44", "lingualeCuspide", "zeer klein en niet functioneel", H45 + "; Z2 A7")
c("t45", "lingualeCuspide", "relatief groter en functioneel", H45)
# mesialeConcaviteit / mesialeMarginaleGroeve / mesiolinguale
c("t14", "mesialeConcaviteit", "een", H44)
c("t15", "mesialeConcaviteit", "geen", H44)
c("t14", "mesialeMarginaleGroeve", "bijna altijd", H44)
c("t15", "mesialeMarginaleGroeve", "weinig of niet", H44)
c("t44", "mesiolingualeGroeve", "een", H45)
c("t45", "mesiolingualeGroeve", "geen", H45)
# centraleGroeve
c("t14", "centraleGroeve", "lang", H44)
c("t15", "centraleGroeve", "kort (±1/3 van de M-D breedte)", H44 + "; Z2 A10")
c("t44", "centraleGroeve", "afwezig (geen echte centrale groeve)", H45)
# symmetrieOcclusaal
c("t14", "symmetrieOcclusaal", "asymmetrisch", H44)
c("t15", "symmetrieOcclusaal", "symmetrisch", H44)
# outlineOcclusaal
c("t14", "outlineOcclusaal", "uitgerokken rechthoek", H43)
c("t15", "outlineOcclusaal", "uitgerokken rechthoek", H43)
c("t44", "outlineOcclusaal", "diamant (ruit)", H45)
c("t45", "outlineOcclusaal", "vierkant", H45)
c("t16", "outlineOcclusaal", "parallellogram", "H5 › 5.5 tabel 16 vs 17; H5 › 5.7")
c("t17", "outlineOcclusaal", "parallellogram", "H5 › 5.7 (meer getwist; zonder DP hartvormig)")
c("t46", "outlineOcclusaal", "vijfhoek", H54)
c("t47", "outlineOcclusaal", "rechthoek", H54)
c("t84", "outlineOcclusaal", "liggende 8", H65e)
# groevevorm
c("t45", "groevevorm", "Y", H45 + " (bij 3 cuspides)")
c("t46", "groevevorm", "W", H54)
c("t47", "groevevorm", "kruis", H54)
c("t54", "groevevorm", "H", H65e)
c("t85", "groevevorm", "W", H65t)
# fossae
for t, w, b in [("t14", "2", "H1 › 1.6 groeven, fossae en putten"), ("t15", "2", "H1 › 1.6 groeven, fossae en putten"), ("t44", "2", "H4 › 4.5 figuur dia 44"),
                ("t45", "3", "H1 › 1.6 groeven, fossae en putten; H4 › 4.5 (bij 3 cuspides)"), ("t16", "4", H55a), ("t17", "4", H55a + " (bij 4 cuspides)"),
                ("t46", "3", "H5 › 5.4 fossae, groeven en contacten"), ("t47", "3", "H5 › 5.4 fossae, groeven en contacten"),
                ("t54", "3", H65e), ("t55", "3", H65t), ("t84", "3", H65e), ("t85", "3", H65t)]:
    c(t, "fossae", w, b)
# centraleFossa
c("t45", "centraleFossa", "een", H45)
for t in ["t14", "t15", "t44"]:
    c(t, "centraleFossa", "geen", H45 + " (enige PM met centrale fossa is de 2de OPM)")
# transversaleKam
c("t14", "transversaleKam", "een", "H1 › 1.6 kammen; H4 › 4.4 tekening")
c("t15", "transversaleKam", "een", "H4 › 4.4 tekening")
c("t44", "transversaleKam", "een", H45)
c("t45", "transversaleKam", "geen", "H4 › 4.5 (les, voorbeeld 45: 3 cuspides)")
c("t84", "transversaleKam", "een", H65e + " (mesiale transversale kam)")
# schuineKam
for t, b in [("t16", H55), ("t17", H55), ("t55", H65t)]:
    c(t, "schuineKam", "een", b)
for t in ["t46", "t47"]:
    c(t, "schuineKam", "geen", "H1 › 1.6 kammen (typisch voor bovenmolaren); Z2 C10")
# carabelli
c("t16", "carabelli", "vaak", H55 + " (±70%)")
c("t55", "carabelli", "vaak", H65t)
c("t17", "carabelli", "nooit", H55)
for t in ["t46", "t47", "t84", "t85"]:
    c(t, "carabelli", "nooit", "Z2 A12 (ondermolaren hebben nooit een knobbel van Carabelli)")
# hoogsteCuspide / grootsteCuspide
for t, w, b in [("t14", "V", H44), ("t44", "V", H45), ("t16", "MP", H55a), ("t17", "MP", H55a), ("t46", "ML", H54), ("t47", "ML", H54 + "; Z2 A6"), ("t55", "MP", H65t)]:
    c(t, "hoogsteCuspide", w, b)
for t, w, b in [("t16", "MP", H55), ("t17", "MP", H55a + "; Z2 A8"), ("t47", "ML", "Z2 A6"), ("t55", "MP", H65t)]:
    c(t, "grootsteCuspide", w, b)
# vestibulaireGroeven
c("t46", "vestibulaireGroeven", "2", H54)
c("t47", "vestibulaireGroeven", "1", H54)
# cervicaleKam
c("t46", "cervicaleKam", "in het midden", H54)
c("t47", "cervicaleKam", "mesiaal", H54)
c("t84", "cervicaleKam", "mesiaal", H65e + " (zeer prominente mesiovestibulaire cervicale kam)")
for t in ["t54", "t55", "t85"]:
    c(t, "cervicaleKam", "mesiaal", H64m + " (cervicale bolling het sterkst mesiovestibulair)")
# versmallingLinguaal
c("t16", "versmallingLinguaal", "gering", H55 + "; Z1 › regels", uitz=True)
c("t17", "versmallingLinguaal", "duidelijk", H55)
# wortelsStand
for t, b in [("t16", H55), ("t46", H54), ("t54", H65e), ("t84", H65e), ("t55", H64m), ("t85", H64m)]:
    c(t, "wortelsStand", "divergerend", b)
for t, b in [("t17", H55), ("t47", H54)]:
    c(t, "wortelsStand", "parallel, vaak versmolten", b)
# furcatie
c("t16", "furcatie", "dicht bij de cervixlijn", H55)
c("t46", "furcatie", "dicht bij de cervixlijn", H54)
c("t17", "furcatie", "verder van de cervixlijn", H55)
c("t47", "furcatie", "verder van de cervixlijn", H54)
# aantalKanalen
for t, w, b in [("t14", "2", "H4 › 4.4 tekening (twee wortels met pulpakanalen)"), ("t46", "3", "H5 › 5.4 linguaal en proximaal aanzicht"),
                ("t47", "3", "Z2 open vraag 3 (gelijkenissen 46 en 47)"), ("t54", "3", H65e), ("t55", "3", H65t), ("t84", "3", H65e), ("t85", "3", H65t)]:
    c(t, "aantalKanalen", w, b)
# pulpahoorns
for t, w, b in [("t54", "2–4", H65e), ("t55", "4", H65t), ("t84", "4", H65e), ("t85", "5", H65t)]:
    c(t, "pulpahoorns", w, b)
# breedteVsHoogte
HB, BH = "hoger dan breed", "breder dan hoog"
for t in ["t11", "t12", "t41", "t42", "t13", "t43"]:
    c(t, "breedteVsHoogte", HB, "H1 › 1.10 (snijtanden en hoektanden zijn hoger dan breed)")
for t in ["t16", "t17", "t46", "t47"]:
    c(t, "breedteVsHoogte", BH, "H5 › 5.2; H1 › 1.10")
for t in ["t52", "t81", "t82"]:
    c(t, "breedteVsHoogte", HB, H65s + " (alle melksnijtanden langer C-I dan breed M-D, behalve 51)")
c("t53", "breedteVsHoogte", "ongeveer even breed als hoog", H65h)
c("t83", "breedteVsHoogte", HB, H65h + " (langer dan breed)")
c("t54", "breedteVsHoogte", BH, H65e)
for t in ["t55", "t84", "t85"]:
    c(t, "breedteVsHoogte", BH, H64m + " (melkmolaren breder M-D dan hoog)")
# superlatief
for t, w in [("t13", "de langste tand van de mond (kroon + wortel)"), ("t43", "de tand met de langste kroon"), ("t46", "de breedste tand M-D"),
             ("t16", "de breedste tand V-L"), ("t41", "de smalste tand M-D")]:
    c(t, "superlatief", w, "H1 › 1.5 relatieve groottes")
c("t11", "superlatief", "de breedste snijtand", H23)

KT = {"kolommen": KOL, "cellen": C}

# ---------------------------------------------------------------- regels
ZR = "Z1 › de algemene regels en hun uitzonderingen"
ZV = "Z1 › vaste regels voor alle tanden"
R = [
    {"id": "r-mesiaal-recht", "regel": "Mesiaal vlak rechter, distaal meer convex", "uitzonderingen": [{"tanden": ["t41"], "tekst": "centrale ondersnijtand (symmetrisch)"}], "bron": ZR + "; H2 › 2.2", "kolom": "proximaleVlakkenV"},
    {"id": "r-incisale-hoeken", "regel": "M-I hoek recht, D-I hoek afgerond", "uitzonderingen": [
        {"tanden": ["t41"], "tekst": "centrale ondersnijtand (beide recht)"},
        {"tanden": ["t81"], "tekst": "centrale ondermelksnijtand: snijrand met rechte hoeken M en D (H6 › 6.5, niet in Z1)"}], "bron": ZR + "; H2 › 2.2", "kolom": "incisaleHoeken"},
    {"id": "r-contact-mesiaal-hoger", "regel": "Mesiaal contactpunt hoger (meer incisaal/occlusaal) dan distaal", "uitzonderingen": [
        {"tanden": ["t41"], "tekst": "centrale ondersnijtand (gelijk)"},
        {"tanden": ["t44"], "tekst": "eerste onderpremolaar (mesiaal lager)"},
        {"tanden": ["t53"], "tekst": "bovenmelkhoektand (mesiaal lager)"}], "bron": ZR + "; H1 › 1.5 contactpunten", "kolom": "contactMvsD"},
    {"id": "r-mesiale-arm", "regel": "Mesiale cuspidearm korter (top iets mesiaal)", "uitzonderingen": [
        {"tanden": ["t14"], "tekst": "eerste bovenpremolaar (mesiale arm langer)"},
        {"tanden": ["t53"], "tekst": "bovenmelkhoektand (mesiale arm langer)"}], "bron": ZR + "; H3 › 3.2; H4 › 4.2", "kolom": "mesialeArm"},
    {"id": "r-marginale-kam-hoger", "regel": "Mesiale marginale kam hoger dan distale", "uitzonderingen": [{"tanden": ["t44"], "tekst": "eerste onderpremolaar"}], "bron": ZR + "; H4 › 4.2", "kolom": "marginaleKamM"},
    {"id": "r-marginale-kammen-horizontaal", "regel": "Marginale kammen bij posterieure tanden horizontaal", "uitzonderingen": [{"tanden": ["t44"], "tekst": "eerste onderpremolaar (schuin, 45°)"}], "bron": ZR + "; H4 › 4.2", "kolom": "marginaleKammenStand"},
    {"id": "r-wortel-vl", "regel": "Wortel breder V-L dan M-D (fronttanden)", "uitzonderingen": [{"tanden": ["t11"], "tekst": "centrale bovensnijtand (rond)"}], "bron": ZR + "; H2 › 2.2 de wortel", "kolom": "wortelDoorsnede"},
    {"id": "r-wortelpunt-distaal", "regel": "Wortelpunt buigt naar distaal", "uitzonderingen": [
        {"tanden": ["t11", "t43"], "tekst": "centrale bovensnijtand en onderhoektand vaak recht"},
        {"tanden": ["t51", "t52", "t53", "t81", "t82", "t83"], "tekst": "melkfronttanden buigen naar vestibulair"}], "bron": ZR + "; H2 › 2.2; H3 › 3.2; H6 › 6.4", "kolom": "wortelbuiging"},
    {"id": "r-premolaar-2-cuspides", "regel": "Premolaren hebben 2 cuspides", "uitzonderingen": [{"tanden": ["t45"], "tekst": "tweede onderpremolaar (vaak 3)"}], "bron": ZR + "; H4 › 4.2", "kolom": "aantalCuspides"},
    {"id": "r-kroon-smaller-linguaal", "regel": "Kroon smaller naar linguaal", "uitzonderingen": [{"tanden": ["t16"], "tekst": "eerste bovenmolaar met grote DP-cuspide"}], "bron": ZR + "; H5 › 5.2", "kolom": "versmallingLinguaal"},
    {"id": "r-melk-kleiner", "regel": "Melktanden kleiner dan de definitieve tand met dezelfde naam", "uitzonderingen": [
        {"tanden": ["t54", "t55", "t84", "t85"], "tekst": "melkmolaren zijn wel breder M-D dan de premolaren die hen vervangen (geen tand met dezelfde naam)"}], "bron": ZR + "; H6 › 6.4"},
    {"id": "r-maximale-contour", "regel": "Maximale contour: vestibulair aanzicht (M-D) in het incisaal/occlusaal derde; proximaal aanzicht (V-L) in het cervicaal derde (posterieur: linguaal in het middenderde)", "uitzonderingen": [], "bron": ZV + "; H1 › 1.5"},
    {"id": "r-cervixlijn", "regel": "Cervixlijn: vestibulair convex naar apicaal, proximaal concaaf naar apicaal, mesiaal dieper dan distaal; de curvatuur neemt af van snijtanden naar molaren", "uitzonderingen": [], "bron": ZV + "; H1 › 1.7"},
    {"id": "r-convergentie", "regel": "Kroon en wortel convergeren naar de cervixlijn en naar de apex", "uitzonderingen": [], "bron": ZV + "; H2 › 2.2"},
    {"id": "r-contactpunten-posterieur", "regel": "Contactpunten posterieur: op de overgang midden-vestibulair derde", "uitzonderingen": [], "bron": ZV + "; H1 › 1.5; H4 › 4.2"},
    {"id": "r-slijtfacet", "regel": "Slijtfacetten: boventanden linguaal, ondertanden vestibulair", "uitzonderingen": [], "bron": ZV + "; H2 › 2.1; H3 › 3.2", "kolom": "slijtfacet"},
    {"id": "r-cuspidetop-as", "regel": "Cuspidetop/snijrand t.o.v. de wortelas (proximaal): boven vestibulair, onder linguaal", "uitzonderingen": [], "bron": ZV + "; H2 › 2.5; H3 › 3.3", "kolom": "cuspidetopTovAs"},
    {"id": "r-ondertanden-gekipt", "regel": "Ondertanden (premolaren, molaren) zijn naar linguaal gekipt; boventanden staan recht", "uitzonderingen": [], "bron": ZV + "; H4 › 4.3; H5 › 5.3", "kolom": "kantelingLinguaal"},
]

os.makedirs(UIT, exist_ok=True)
for naam, data in [("tanden.json", T), ("kenmerken.json", KT), ("regels.json", R)]:
    with open(os.path.join(UIT, naam), "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write("\n")
print("geschreven", len(T), len(KOL), len(C), len(R))
