import json, os
OUT = r'C:/Users/Hussam Maiasa/Desktop/geneeskunde/anatomie-trainer-morf/src/vakken/morfologie/inhoud/'
os.makedirs(OUT, exist_ok=True)

def J(t, w=None):
    return {"tekst": t, "juist": True}
def F(t, w):
    return {"tekst": t, "juist": False, "waarom": w}

V = []
def q(id, soort, hst, stam, opties, uitleg, bron, tanden=None, beeld=None, pe=None, z2=None, twijfel=None):
    d = {"id": id, "soort": soort, "hoofdstuk": hst, "stam": stam}
    if beeld: d["beeld"] = beeld
    d["opties"] = opties
    d["uitleg"] = uitleg
    d["bron"] = bron
    if tanden: d["tanden"] = tanden
    if pe: d["proefexamen"] = {"dia": pe[0], "volgorde": pe[1]}
    if z2: d["z2"] = z2
    if twijfel:
        d["teControleren"] = True
        d["twijfel"] = twijfel
    V.append(d)

# ---------------------------------------------------------------- proefexamen
q("pe-02", "doorbraak", "MO6",
  "Welke tand breekt door distaal van de 2de bovenmelkmolaar op 7-jarige leeftijd?",
  [F("Eerste bovenpremolaar", "Premolaren breken pas op 10–12 jaar door en komen onder de melkmolaren, niet erachter."),
   F("Tweede bovenpremolaar", "Ook die breekt pas op 10–12 jaar door, op de plaats van (onder) de tweede melkmolaar."),
   J("Definitieve eerste bovenmolaar"),
   F("Definitieve tweede bovenmolaar", "De tweede molaar komt pas op 12–13 jaar."),
   F("Eerste boven melkmolaar", "Die staat mesiaal van de tweede melkmolaar en is al op 14 maanden doorgebroken.")],
  "De eerste definitieve molaar breekt door op 6–7 jaar, achter (distaal van) de tweede melkmolaar. Hij heeft geen voorganger.",
  "Z2 A1; H6 › 6.6", ["t16", "t55"], pe=(2, 1), z2="A1")

q("pe-03", "herkennen", "MO6", "Welke tand herkent u op dit beeld?",
  [F("23", "Een definitieve hoektand is duidelijk hoger dan breed, met een lange kroon en minder cervicale bolling; deze tand is bijna even breed als hoog met een korte, stompe kroon."),
   F("13", "Zelfde reden als 23: dit is een melkhoektand, geen definitieve."),
   J("53"),
   F("63", "Het type klopt (bovenmelkhoektand), maar in de les staan deze tekeningen als 53 (dia 50); het kwadrant is dus het eerste."),
   F("54", "54 is een eerste bovenmelkmolaar met 3 wortels en een occlusaal vlak; hier is er één cuspide en één wortel.")],
  "Hoektand (één cuspide, vijfhoek), maar bijna even breed als hoog, sterke cervicale bolling, korte stompe kroon en een dunne wortel die naar vestibulair buigt: een melkhoektand. Uitgesproken cingulum, marginale kammen en linguale kam: boven. Dezelfde tekeningen staan in de les als bovenhoektand (53).",
  "Z2 A13; H6 › 6.5 melkhoektanden; dia H6 p50", ["t53"], beeld="proef/d03.png", pe=(3, 2), z2="A13")

q("pe-04", "doorbraak", "MO6", "Wat is de vermoedelijke leeftijd van deze patiënt?",
  [F("6-7j", "Op 6–7 jaar is de onderhoektand (9–10 jaar) nog niet gewisseld; op het schema staat de definitieve onderhoektand al in de boog."),
   F("7-8j", "Ook op 7–8 jaar is de onderhoektand nog een melktand."),
   F("8-9j", "Op 8–9 jaar staat de melkonderhoektand er nog (de definitieve breekt door op 9–10 jaar)."),
   J("9-10j"),
   F("10-11j", "Dan zouden de eerste premolaren (10–11 / 10–12 jaar) al doorgebroken zijn; op het schema staan nog beide melkmolaren boven en onder.")],
  "Laatst doorgebroken: de definitieve onderhoektand (9–10 jaar) → ondergrens. Eerste die ontbreekt: de eerste premolaren (10–11 jaar); ook de bovenhoektand (11–12) zit nog boven de melkhoektand → bovengrens. Dus ±9–10 jaar.",
  "Z2 A23; H6 › 6.2 doorbraaktijden definitief gebit; H6 › 6.3", ["t43", "t83", "t84", "t85"], beeld="proef/d04.png", pe=(4, 3), z2="A23",
  twijfel="Z2 kiest geen letter. Op het (kleine) schema zijn de melkmolaren en de bovenmelkhoektand grijs (melk); de onderhoektand rechts lijkt definitief en doorgebroken, de bovenhoektand nog niet. Daaruit 9–10 jaar. De examenanalist kwam onafhankelijk ook op 9–10 jaar.")

q("pe-05", "herkennen", "MO6", "Welke melktanden en definitieve tanden zijn aanwezig in dit linkerbovenkwadrant?",
  [F("21, 22, 23, 64, 65, 26", "Er staat geen laterale bovensnijtand, de eerste premolaar is al doorgebroken (geen 64) en ook de tweede definitieve molaar staat er."),
   F("21, 62, 63, 64, 65, 26", "De hoektand en de eerste premolaar zijn al definitief; 62 en 63 zijn melktanden die er niet meer staan."),
   F("21, 23, 24, 55, 26, 27", "55 is de tweede melkmolaar van het rechterbovenkwadrant; die kan niet in het linkerkwadrant staan."),
   F("11, 12, 14, 55, 16, 17", "Dit zijn nummers van het rechterbovenkwadrant (1x en 5x)."),
   J("21, 23, 24, 65, 26, 27")],
  "Dit is het lesmodel 'Identify the teeth in this mixed dentition' (dia 83): definitieve centrale snijtand, geen laterale, definitieve hoektand, eerste premolaar, tweede melkmolaar, eerste en tweede definitieve molaar. Links boven: 21, 23, 24, 65, 26, 27.",
  "Z2 A14; H6 › 6.6", ["t11", "t13", "t14", "t55", "t16", "t17"], beeld="proef/d05.png", pe=(5, 4), z2="A14")

q("pe-06", "doorbraak", "MO6", "Welke definitieve tand zit klaar onder tandnummer 74?",
  [F("14", "14 staat in de bovenkaak (kwadrant 1)."),
   F("45", "45 is een tweede premolaar aan de rechterkant; die zit onder 85."),
   F("35", "35 is de tweede premolaar; die vervangt 75 (tweede melkmolaar)."),
   J("34"),
   F("44", "44 is de rechterkant: die zit onder 84.")],
  "74 = linker eerste ondermelkmolaar (kwadrant 7 → definitief kwadrant 3). Een eerste melkmolaar wordt opgevolgd door de eerste premolaar (zelfde tweede cijfer 4): 34.",
  "Z2 A2; H1 › 1.2", ["t84", "t44"], pe=(6, 5), z2="A2")

q("pe-07", "herkennen", "MO6", "Welke tand herkent u op dit beeld?",
  [F("14", "Een definitieve premolaar heeft een volledige wortel; hier is de wortel geresorbeerd en is de kroon melkwit met cervicale bolling: een melktand."),
   J("64"),
   F("84", "De eerste ondermelkmolaar is breder M-D dan V-L (liggende 8); deze kroon is uitgerokken zoals een bovenpremolaar."),
   F("24", "Zelfde reden als 14: dit is een melktand (geresorbeerde wortel, cervicale bolling)."),
   F("85", "De tweede ondermelkmolaar heeft 5 cuspides met een W-groeve; zijdelings zie je hier maar twee cuspides.")],
  "Geresorbeerde wortel, melkwitte kroon en sterke cervicale bolling: melktand. De kroon lijkt op een bovenpremolaar (uitgerokken, twee hoofdcuspides): eerste bovenmelkmolaar. Van de opties is 64 de enige eerste bovenmelkmolaar.",
  "Z2 A19–22; H6 › 6.5 eerste melkmolaren", ["t54"], beeld="proef/d07.png", pe=(7, 6), z2="A19-22",
  twijfel="Z2 geeft geen antwoord; mijn keuze op een kleine kopie. Argumenten: (1) wortel geresorbeerd, kroon wit met cervicale bolling → melktand, dus niet 14/24; (2) occlusaal uitgerokken, premolaarachtig, zijdelings twee cuspides → eerste bovenmelkmolaar, niet 84 (liggende 8) of 85 (5 cuspides, W); (3) 64 is de enige eerste bovenmelkmolaar bij de opties (54 staat er niet bij), dus het kwadrant hoeft niet bepaald te worden.")

q("pe-08", "regels", "MO6", "Welke kenmerken zijn van toepassing voor een eerste ondermelkmolaar?",
  [F("De wortels zijn geresorbeerd bij doorbraak van de eerste definitieve ondermolaar", "De eerste molaar breekt op 6 jaar door; de eerste melkmolaar wisselt pas op 10–12 jaar (door de eerste premolaar)."),
   F("Gelijkt op een eerste definitieve ondermolaar.", "Dat is de tweede ondermelkmolaar; de eerste lijkt op geen enkele tand."),
   F("Heeft 2 cuspides.", "Hij heeft 4 cuspides (MV, DV, ML, DL)."),
   J("Heeft een prominente mesiale marginale kam."),
   F("Heeft een occlusaal vlak dat groter is in de mesiale helft dan in de distale helft.", "Omgekeerd: het occlusaal vlak is breder in de distale helft.")],
  "De eerste ondermelkmolaar heeft een sterk ontwikkelde mesiale marginale kam die soms op een 5de knobbel lijkt.",
  "Z2 A3; H6 › 6.5 eerste ondermelkmolaar", ["t84"], pe=(8, 7), z2="A3")

q("pe-09", "doorbraak", "MO6", "Wat is de vermoedelijke leeftijd van deze patiënt?",
  [F("3-5 jaar", "Op 3–5 jaar staan er enkel melktanden; hier staat achter de twee melkmolaren al een (gelere, grotere) eerste definitieve molaar."),
   J("5-7 jaar"),
   F("8-9 jaar", "Op 8–9 jaar zijn de bovensnijtanden definitief: veel groter dan de laterale en geler; hier zijn alle snijtanden nog klein en melkwit."),
   F("10-11 jaar", "Dan zouden de onderhoektanden (9–10) en eerste premolaren (10–12) al doorgebroken zijn; hier staan nog melkhoektanden en melkmolaren."),
   F("> 11 jaar", "Na 11 jaar zijn bijna alle melktanden gewisseld; hier staan nog melksnijtanden en melkmolaren.")],
  "Laatst doorgebroken: de eerste definitieve molaar achter de tweede melkmolaar (6–7 jaar) → ondergrens ±6. Eerste die ontbreekt: de definitieve centrale bovensnijtand (7–8 jaar); de bovensnijtanden zijn nog melktanden → bovengrens ±7.",
  "Z2 A23; H6 › 6.3", beeld="proef/d09.png", pe=(9, 8), z2="A23",
  twijfel="Z2 kiest geen letter. Mijn eerste keuze was 8–9 jaar; de examenanalist koos 5–7 jaar. Na herbekijken kies ik 5–7: (1) per kant staan achter de melkhoektand drie posterieure tanden, de laatste groter en geler → 2 melkmolaren + eerste molaar (≥6 j); (2) de snijtanden boven zijn klein en melkwit, de centrale nauwelijks groter dan de laterale (zoals 51 t.o.v. 52), dus nog geen definitieve bovensnijtanden (<7–8 j); (3) onder geen duidelijk grotere definitieve snijtanden. Op de kleine foto onzeker.")

q("pe-10", "herkennen", "MO5", "Welke tanden herkent u op dit beeld van links naar rechts?",
  [F("16, 44", "Het type klopt (bovenmolaar, eerste onderpremolaar), maar de kwadranten niet: de MP-cuspide van de molaar en de mesiolinguale indeuking van de premolaar wijzen naar links (2de en 3de kwadrant)."),
   J("26, 34"),
   F("26, 44", "De molaar klopt, maar de mesiolinguale indeuking van de premolaar ligt rechtsonder (met V boven): mesiaal rechts → derde kwadrant."),
   F("17, 14", "14 is een bovenpremolaar: rechthoekig en uitgerokken V-L; de rechtse tand is diamantvormig met een klein linguaal deel (onderpremolaar)."),
   F("17, 34", "De linkse tand heeft een grote DP-cuspide (breed palataal); een tweede bovenmolaar heeft een kleine DP en versmalt duidelijk naar palataal.")],
  "Links: bovenmolaar (ruitvorm, schuine kam) met grote DP-cuspide → eerste bovenmolaar. Rechts: diamantvorm met transversale kam, mesiolinguale indeuking en klein linguaal deel → eerste onderpremolaar.",
  "Z2 A19–22; H5 › 5.5; H4 › 4.5", ["t16", "t44"], beeld="proef/d10.png", pe=(10, 9), z2="A19-22",
  twijfel="Z2 geeft alleen het type. Mijn eerste keuze was 26, 44; de examenanalist koos 26, 34. Na herbekijken (contrast verhoogd): (1) molaar: hoger dan breed (V-L > M-D), grootste cuspide (MP) rechtsboven met palataal boven → mesiaal rechts → 26; (2) premolaar: grote V-cuspide boven, de rechtsonderkant van de outline is recht afgesneden (mesiolinguale indeuking) → mesiaal rechts; (3) bij een ondertand met V boven is mesiaal rechts het derde kwadrant → 34. Kwadranten op de kleine kopie onzeker.")

q("pe-11", "regels", "MO2", "Bij welke fronttand vertoont de incisale rand een disto-linguale twist?",
  [F("LBST", "Bij de laterale bovensnijtand loopt de snijrand schuiner op naar distaal, maar de term distolinguale twist hoort bij de laterale ondersnijtand."),
   J("LOST"),
   F("COST", "De centrale ondersnijtand is volledig symmetrisch, zonder twist."),
   F("BHT", "De bovenhoektand heeft een rechte incisale rand en een deuk distovestibulair."),
   F("OHT", "Bij de onderhoektand buigt de distale rand iets naar linguaal, maar de cursus gebruikt 'distolinguale twist' voor de laterale ondersnijtand.")],
  "Bij de laterale ondersnijtand buigt de snijrand aan de distale zijde om naar linguaal: de distolinguale twist.",
  "Z2 A5; H2 › 2.4", ["t42"], pe=(11, 10), z2="A5")

q("pe-12", "herkennen", "MO5", "Welke tanden herkent u op dit beeld van links naar rechts?",
  [F("36, 27", "Ook als de types kloppen, past deze kwadrantcombinatie niet bij de mesiale kanten die je op de foto's ziet (zie uitleg)."),
   F("36, 17", "De bovenmolaar is als 17 herkend, maar de ondermolaar ligt aan de andere kant."),
   F("46, 27", "De ondermolaar is als 46 herkend, maar de bovenmolaar ligt aan de andere kant."),
   F("47, 17", "De linkse tand heeft 5 cuspides met een vijfhoekige outline (eerste ondermolaar); 47 heeft 4 cuspides en een kruis."),
   J("46, 17")],
  "Links: brede vijfhoek met 5 cuspides → eerste ondermolaar. Rechts: getwist parallellogram met kleine DP-cuspide → tweede bovenmolaar.",
  "Z2 A19–22; H5 › 5.4; H5 › 5.5", ["t46", "t17"], beeld="proef/d12.png", pe=(12, 11), z2="A19-22",
  twijfel="Z2 geeft alleen het type. Op de kleine kopie zijn de kwadranten niet betrouwbaar af te lezen. Argumenten: (1) linkse tand 5 cuspides en vijfhoek → eerste ondermolaar (36/46), niet 47; (2) rechtse tand ruit met kleine DP → tweede bovenmolaar (17/27); (3) de combinatie 46 + 17 deelt de meeste elementen met de andere opties (46 in c, 17 in b en d). Kwadranten onzeker.")

q("pe-13", "regels", "MO5", "Welke cuspide is het hoogste en het grootste bij een 2de ondermolaar?",
  [F("MV", "Bij ondermolaren zijn de linguale cuspides hoger dan de vestibulaire."),
   F("DV", "De DV is de laagste cuspide van de tweede ondermolaar (ML > DL > MV > DV)."),
   J("ML"),
   F("DL", "De DL is de tweede hoogste, na de ML."),
   F("D", "Een distale cuspide heeft enkel de eerste ondermolaar.")],
  "Volgorde bij de tweede ondermolaar: ML > DL > MV > DV.",
  "Z2 A6; H5 › 5.4", ["t47"], pe=(13, 12), z2="A6")

q("pe-14", "herkennen", "MO5", "Welke tanden herkent u op dit beeld van links naar rechts?",
  [F("26, 35", "De linkse tand heeft een kruisvormige groeve en 4 cuspides in een rechthoek: een tweede ondermolaar, geen bovenmolaar (die heeft een schuine kam en ruitvorm)."),
   J("47, 45"),
   F("37, 35", "Het type klopt (tweede ondermolaar, tweede onderpremolaar), maar de mesiale kant (zie uitleg) wijst op het vierde kwadrant."),
   F("47, 24", "De rechtse tand is rond/vierkant met een Y-groeve (3 cuspides); 24 is een eerste bovenpremolaar, rechthoekig met lange centrale groeve."),
   F("47, 25", "25 is een bovenpremolaar (rechthoekig, uitgerokken V-L, 2 cuspides); de rechtse tand heeft 3 cuspides en een Y-groeve.")],
  "Links: rechthoek, 4 cuspides, kruisvormige groeve → tweede ondermolaar. Rechts: vierkant/rond met Y-groeve (3 cuspides) → tweede onderpremolaar.",
  "Z2 A19–22; H5 › 5.4; H4 › 4.5", ["t47", "t45"], beeld="proef/d14.png", pe=(14, 13), z2="A19-22",
  twijfel="Z2 geeft alleen het type. (1) Molaar met kruis en 4 cuspides → 37/47; (2) premolaar met 3 cuspides en Y-groeve → 35/45; (3) opties b en c verschillen alleen in kwadrant; 47 komt in drie opties voor, daarom koos ik b. Kwadrant op de kleine kopie niet zeker.")

q("pe-15", "herkennen", "MO6", "Welke tand herkent u op dit beeld?",
  [J("54"),
   F("64", "Type klopt (eerste bovenmelkmolaar), maar de sleuf ligt distaal van het midden aan de linkerkant en de langere MV-wortel rechts: mesiaal rechts in het V-aanzicht → eerste kwadrant."),
   F("84", "Ondermelkmolaren hebben 2 wortels; hier zijn er drie."),
   F("74", "Ook 74 is een ondermelkmolaar met 2 wortels."),
   F("14", "14 heeft hooguit 2 wortels en geen dunne, sterk divergerende melkwortels met de furcatie vlak tegen de kroon.")],
  "Drie dunne, lange, sterk divergerende wortels met de furcatie vlak tegen de kroon → bovenmelkmolaar; premolaarachtige kroon, breder V-L dan M-D, H-groeve → eerste bovenmelkmolaar. Zelfde tekeningen als dia 70–73 van de les.",
  "Z2 A15; H6 › 6.5 eerste bovenmelkmolaar; dia H6 p70–71", ["t54"], beeld="proef/d15.png", pe=(15, 14), z2="A15",
  twijfel="Z2 laat het kwadrant open (54 of 64). Mijn redenering: (1) de tekening linksboven staat in de les naast 'V:' (dia 70) en is dus het vestibulair aanzicht; (2) daarin ligt de lichte sleuf links van het midden ('distaal van het midden' → distaal links) en duikt de cervixlijn rechts dieper naar apicaal (mesiovestibulaire bolling); (3) de rechtse vestibulaire wortel is langer (MV > DV). Mesiaal rechts in een V-aanzicht = eerste kwadrant → 54.")

q("pe-16", "doorbraak", "MO6", "Hoeveel tanden zijn er zichtbaar in de mond van een kind van 3 jaar?",
  [F("Geen", "De eerste melktand breekt al door op 6 maanden."),
   F("10", "Op 12–13 maanden staan er ±10 tanden; op 3 jaar zijn alle melktanden er."),
   J("20"),
   F("24", "Definitieve tanden komen pas vanaf 6 jaar; het melkgebit telt 20 tanden."),
   F("28", "28 is het definitieve gebit zonder wijsheidstanden (vanaf ±12–13 jaar).")],
  "Tussen 2 en 6 jaar zijn alle 20 melktanden aanwezig; de laatste (tweede bovenmelkmolaar, 24–30 maanden) is op 3 jaar doorgebroken.",
  "Z2 A4; H6 › 6.2", pe=(16, 15), z2="A4")

q("pe-17", "herkennen", "MO6", "Welke tand herkent u op dit beeld?",
  [F("36", "36 heeft dezelfde occlusale vorm, maar is groter, met dikkere, minder divergerende wortels en zonder uitgesproken cervicale kam."),
   F("46", "Zelfde reden als 36: dit is een melkmolaar (dunne, sterk divergerende wortels, sterke cervicale bolling)."),
   J("85"),
   F("75", "Type klopt (tweede ondermelkmolaar), maar de langere mesiale wortel ligt rechts in het vestibulair aanzicht → vierde kwadrant."),
   F("65", "65 is een bovenmelkmolaar met 3 wortels; hier zijn er twee.")],
  "Twee sterk divergerende, dunne wortels, sterke cervicale bolling, occlusaal 5 cuspides met W-groeve maar klein → tweede ondermelkmolaar (dia 65 van de les).",
  "Z2 A16; H6 › 6.5 tweede ondermelkmolaar; dia H6 p65", ["t85"], beeld="proef/d17.png", pe=(17, 16), z2="A16",
  twijfel="Z2 laat het kwadrant open (75 of 85). Mijn redenering: (1) linksboven staat het vestibulair aanzicht (drie V-cuspides; occlusaal liggen de 3 V-cuspides onderaan); (2) daarin is de rechtse wortel langer: de mesiale wortel is langer en breder → mesiaal rechts; (3) in het linguaal aanzicht (rechtsboven) is de linkse wortel de langste, wat klopt. Mesiaal rechts in een V-aanzicht van een ondertand = vierde kwadrant → 85.")

q("pe-18", "doorbraak", "MO6", "Wat is de vermoedelijke leeftijd van deze patiënt?",
  [F("8-9 jaar", "Op 8–9 jaar zijn er nog geen premolaren; hier zijn ze doorgebroken."),
   F("10-11 jaar", "Op het schema zijn ook de tweede premolaren (onder 11–12 jaar) al doorgebroken, dus minstens ±11 jaar."),
   J("11-12 jaar"),
   F("12-13 jaar", "Op 12–13 jaar zijn de tweede molaren doorgebroken en is de bovenhoektand gewisseld; hier staat nog de melkhoektand boven."),
   F("> 14 jaar", "Dan staan alle definitieve tanden (behalve de wijsheidstanden) in de mond; hier zit de bovenhoektand nog in het bot.")],
  "Laatst doorgebroken: de tweede premolaren (11–12 jaar) → ondergrens. Eerste die ontbreekt: de bovenhoektand (11–12 jaar; de melkhoektand staat er nog) en de tweede molaren (12–13) → bovengrens. Dus ±11–12 jaar.",
  "Z2 A23; H6 › 6.2; H6 › 6.3", ["t13", "t53", "t15", "t45", "t17"], beeld="proef/d18.png", pe=(18, 17), z2="A23",
  twijfel="Z2 kiest geen letter. Op het schema is alleen de bovenmelkhoektand grijs (melk), met de definitieve hoektand erboven in het bot; premolaren en eerste molaren staan in de boog, de tweede molaren nog niet. Of de tweede premolaren al volledig doorgebroken zijn, is op de kopie niet helemaal zeker (dan zou 10–11 ook kunnen). De examenanalist kwam onafhankelijk ook op 11–12 jaar.")

q("pe-19", "regels", "MO4", "Welke PM heeft een niet functionele linguale cuspide?",
  [F("1ste BPM", "Bij bovenpremolaren is de palatale cuspide juist een steuncuspide."),
   F("2de BPM", "Ook hier is de palatale cuspide een steuncuspide, bijna even hoog als de vestibulaire."),
   J("1ste OPM"),
   F("2de OPM (2 cuspides)", "Bij de tweede onderpremolaar is de linguale cuspide groter en wel functioneel."),
   F("2de OPM (3 cuspides)", "Ook met 3 cuspides zijn de linguale cuspides van de 2de OPM functioneel.")],
  "De linguale cuspide van de eerste onderpremolaar is zeer klein en niet functioneel; daardoor het schuine occlusaal vlak.",
  "Z2 A7; H4 › 4.5", ["t44"], pe=(19, 18), z2="A7")

q("pe-20", "herkennen", "MO6", "Welke tand herkent u op dit beeld?",
  [F("54", "Type klopt (eerste bovenmelkmolaar), maar in het V-aanzicht ligt de mesiovestibulaire bolling en de langere wortel links → tweede kwadrant."),
   J("64"),
   F("55", "Een tweede bovenmelkmolaar lijkt op een kleine 16 (ruitvorm, schuine kam); deze kroon is premolaarachtig en breder V-L dan M-D."),
   F("65", "Zelfde reden als 55: dit is een eerste, geen tweede bovenmelkmolaar."),
   F("24", "Een premolaar heeft geen dunne, sterk divergerende (deels geresorbeerde) melkwortels en geen uitgesproken cervicale bolling.")],
  "Sterk divergerende, deels geresorbeerde wortels en cervicale bolling → bovenmelkmolaar. Premolaarachtige kroon (V-L breder dan M-D, M- en D-aanzicht breed) → eerste bovenmelkmolaar.",
  "Z2 A17; H6 › 6.5 eerste bovenmelkmolaar", ["t54"], beeld="proef/d20.png", pe=(20, 19), z2="A17",
  twijfel="Z2 kon het nummer niet bepalen. Mijn redenering: (1) M- en D-aanzicht zijn breed, het V-aanzicht smal en occlusaal is de tand uitgerokken → eerste bovenmelkmolaar (niet 55/65, die zijn ruitvormig met schuine kam); (2) in het V-aanzicht is de linkse wortel de langste (MV > DV) en ligt de sterkste cervicale bolling links (mesiovestibulair); (3) mesiaal links in een V-aanzicht van een boventand = tweede kwadrant → 64.")

q("pe-21", "regels", "MO5", "Welke knobbel is het grootst bij een 2de bovenmolaar?",
  [F("MV", "De MV is groot, maar de MP is de hoogste en grootste cuspide van beide bovenmolaren."),
   J("MP"),
   F("DV", "Bij de tweede bovenmolaar is de DV duidelijk kleiner dan de MV."),
   F("DL", "De DL(=DP)-cuspide is bij de tweede bovenmolaar juist klein of afwezig."),
   F("Knobbel van Carabelli", "Een tweede bovenmolaar heeft nooit een knobbel van Carabelli.")],
  "De mesiopalatale cuspide is bij beide bovenmolaren de hoogste en grootste.",
  "Z2 A8; H5 › 5.5", ["t17"], pe=(21, 20), z2="A8")

q("pe-22", "herkennen", "MO4", "Welke tand herkent u op dit beeld?",
  [F("34", "34 is een eerste onderpremolaar: klein niet-functioneel linguaal knobbeltje en diamantvorm; hier zie je 2 linguale cuspides."),
   F("44", "Zelfde reden als 34: de eerste onderpremolaar heeft geen 3 cuspides."),
   F("55", "55 is een tweede bovenmelkmolaar met 3 dunne divergerende wortels; dit is een definitieve tand met één slanke wortel."),
   F("35", "Type klopt (tweede onderpremolaar), maar de grootste linguale cuspide (ML) ligt links in het occlusaal beeld met V boven → mesiaal links → vierde kwadrant."),
   J("45")],
  "Eén slanke wortel, kroon naar linguaal gekipt, vierkant occlusaal vlak → onderpremolaar. Drie cuspides (1 V + 2 L) met Y-groeve → tweede onderpremolaar.",
  "Z2 A18; H4 › 4.5", ["t45"], beeld="proef/d22.png", pe=(22, 21), z2="A18",
  twijfel="Z2 laat het nummer open. Mijn redenering: (1) occlusaal 3 cuspides (2 linguaal) → tweede onderpremolaar (35/45); (2) met de grote V-cuspide boven ligt de grootste linguale cuspide (ML) links en de linguale groeve rechts van het midden → mesiaal links; (3) bij een ondertand met V boven is mesiaal links het vierde kwadrant → 45. Op de kleine kopie onzeker.")

q("pe-23", "regels", "MO4", "Bij welke definitieve tand is het mesiaal proximaal contactpunt meer naar cervicaal gelegen dan het distaal proximaal contactpunt?",
  [J("Eerste onderpremolaar"),
   F("Eerste bovenpremolaar", "De eerste bovenpremolaar heeft een andere uitzondering: de langere mesiale cuspidearm."),
   F("Bovenmelkhoektand", "Die heeft het kenmerk ook, maar is een melktand; de vraag zegt 'definitieve'."),
   F("Onder melkhoektand", "Een melktand, en bovendien volgt hij de algemene regel."),
   F("Tweede onderpremolaar", "Volgt de algemene regel: mesiaal contactpunt hoger dan distaal.")],
  "De eerste onderpremolaar is de enige definitieve tand met een lager mesiaal contactpunt (en lagere mesiale marginale kam).",
  "Z2 A9; H4 › 4.2; H4 › 4.5", ["t44"], pe=(23, 22), z2="A9")

q("pe-24", "herkennen", "MO5", "Welke tand herkent u op dit beeld?",
  [F("37", "Type klopt (tweede ondermolaar), maar met de bredere vestibulaire helft boven ligt het rechte, mesiale vlak links → vierde kwadrant."),
   J("47"),
   F("17", "Een bovenmolaar heeft een schuine kam en een ruitvorm; hier zie je een rechthoek met een kruisvormige groeve."),
   F("27", "Zelfde reden als 17."),
   F("46", "46 heeft 5 cuspides en een W-groeve; hier zijn er 4 met een kruis.")],
  "4 cuspides en een kruisvormige groeve in een rechthoek → tweede ondermolaar (37 of 47).",
  "Z2 A19–22; H5 › 5.4", ["t47"], beeld="proef/d24.png", pe=(24, 23), z2="A19-22",
  twijfel="Z2 geeft 37 of 47. Mijn redenering: (1) de kroon is breder dan hoog op de foto, dus M-D horizontaal met de lange centrale groeve; (2) het linkse vlak is rechter, het rechtse boller (distaal meer convex) → mesiaal links; (3) de bovenste helft is iets breder (kroon versmalt naar linguaal) → V boven. Bij een ondertand met V boven en mesiaal links = vierde kwadrant → 47.")

q("pe-25", "regels", "MO4", "Welke PM heeft een korte centrale groeve?",
  [F("1ste BPM", "Bij de eerste bovenpremolaar is de centrale groeve juist lang."),
   J("2de BPM"),
   F("1ste OPM", "De eerste onderpremolaar heeft geen echte centrale groeve, maar twee putjes ('slangenogen')."),
   F("2de OPM (3 cuspides)", "Die heeft een Y-vormige groeve met centrale fossa."),
   F("2de OPM (U vormige occlusale groeve)", "Met 2 cuspides heeft de 2de OPM een U- of H-vormige groeve, geen korte centrale groeve.")],
  "Bij de tweede bovenpremolaar is de centrale groeve slechts ±1/3 van de M-D breedte.",
  "Z2 A10; H4 › 4.4", ["t15"], pe=(25, 24), z2="A10")

q("pe-50", "theorie", "MO6", "Aan de hand van welke kenmerken kan je melktanden onderscheiden van definitieve tanden? Wat klopt niet.",
  [F("Melktanden hebben een meer uitgesproken cervicale bolling.", "Klopt wel: een uitgesproken cervicale kroonbolling is een typisch herkenningsteken."),
   F("Melktanden hebben relatief dunnere en langere wortels.", "Klopt wel: vóór de resorptie zijn de wortels relatief lang t.o.v. de kroon en dun."),
   F("Melktanden zijn witter.", "Klopt wel: melktanden zijn 'melkwit'."),
   J("Melkfronttanden zijn groter dan hun definitieve opvolgers."),
   F("Melktanden hebben een relatief grotere pulpakamer.", "Klopt wel: grote pulpakamer met hoge pulpahoorns.")],
  "Melktanden zijn altijd kleiner dan de definitieve tand met dezelfde naam. (Melkmolaren zijn wel breder M-D dan de premolaren die hen vervangen, maar dat zijn geen tanden met dezelfde naam.)",
  "Z2 A11; H6 › 6.4", pe=(50, 25), z2="A11")

q("pe-51", "regels", "MO6", "Welke van de volgende melkmolaren heeft een knobbel van Carabelli?",
  [F("Eerste bovenmelkmolaar", "Die lijkt op een eerste bovenpremolaar (H-groeve), zonder knobbel van Carabelli."),
   F("Eerste ondermelkmolaar", "Ondermolaren hebben nooit een knobbel van Carabelli."),
   J("Tweede bovenmelkmolaar"),
   F("Tweede ondermelkmolaar", "Ondermolaren hebben nooit een knobbel van Carabelli; de tweede ondermelkmolaar lijkt op 46.")],
  "De tweede bovenmelkmolaar lijkt op de eerste definitieve bovenmolaar, inclusief schuine kam en vaak een knobbel van Carabelli (op de MP-cuspide).",
  "Z2 A12; H6 › 6.5 tweede bovenmelkmolaar", ["t55"], pe=(51, 26), z2="A12")

# ---------------------------------------------------------------- Z2 deel C
q("z2-c1", "theorie", "MO1", "Welke tand heeft de langste kroon?",
  [F("bovenhoektand", "De bovenhoektand is de langste tand in zijn geheel (kroon + wortel), niet de tand met de langste kroon."),
   J("onderhoektand"),
   F("centrale bovensnijtand", "Kroon 11,2 mm tegenover 11 mm bij de onderhoektand volgens de tabel... maar de cursus noemt de onderhoektand de langste kroon; de CBST is vooral de breedste snijtand."),
   F("eerste bovenmolaar", "Molaren zijn breder dan hoog; hun kroon is kort (7,5 mm).")],
  "De onderhoektand heeft de langste kroon; de bovenhoektand is de langste tand (kroon + wortel).",
  "Z2 C1; H1 › 1.5 relatieve groottes", ["t43", "t13"], z2="C1",
  twijfel="De afmetingentabel in H1 geeft voor de centrale bovensnijtand een kroonhoogte van 11,2 mm en voor de onderhoektand 11 mm, terwijl H1 (relatieve groottes, dia) en de tekst onder de tabel de onderhoektand de langste kroon noemen. Antwoord volgt de dia/Z2.")
# fix the awkward waarom of C1 option c (keep it clean)
V[-1]["opties"][2]["waarom"] = "Volgens de cursus (dia relatieve groottes) heeft de onderhoektand de langste kroon; de centrale bovensnijtand is vooral de breedste snijtand."

q("z2-c2", "theorie", "MO1", "Welke tand is het breedst in buccolinguale (V-L) zin?",
  [F("eerste ondermolaar", "De eerste ondermolaar is de breedste tand M-D, niet V-L."),
   J("eerste bovenmolaar"),
   F("tweede bovenmolaar", "Iets kleiner dan de eerste bovenmolaar (11,4 tegenover 11,5 mm V-L)."),
   F("eerste bovenpremolaar", "Breder V-L dan M-D, maar veel kleiner dan een molaar (9,2 mm).")],
  "M-D is de eerste ondermolaar de breedste; V-L de eerste bovenmolaar.",
  "Z2 C2; H1 › 1.5 relatieve groottes", ["t16"], z2="C2")

q("z2-c3", "regels", "MO4", "Bij welke tand ligt de top van de vestibulaire cuspide distaal van de middellijn?",
  [F("bovenhoektand", "Bij de bovenhoektand ligt de top iets mesiaal (mesiale arm korter), zoals bij alle hoektanden."),
   J("eerste bovenpremolaar"),
   F("tweede bovenpremolaar", "Volgt de algemene regel: top mesiaal, mesiale arm korter."),
   F("eerste onderpremolaar", "Zijn uitzondering is het lagere mesiale contactpunt, niet de cuspidetop.")],
  "De eerste bovenpremolaar is de enige definitieve tand met een langere mesiale cuspidearm. In het melkgebit heeft ook de bovenmelkhoektand dat kenmerk.",
  "Z2 C3; H4 › 4.2; H4 › 4.4", ["t14"], z2="C3")

q("z2-c4", "regels", "MO4", "Welke cuspidehoek past bij de tweede onderpremolaar?",
  [F("105°", "105° is de eerste bovenpremolaar (en de bovenhoektand)."),
   F("110°", "110° is de eerste onderpremolaar."),
   F("120°", "120° is de tweede bovenpremolaar (en de onderhoektand)."),
   J("130°")],
  "1ste BPM 105°, 2de BPM 120°, 1ste OPM 110°, 2de OPM 130°; BHT 105°, OHT 120°.",
  "Z2 C4; H4 › 4.5", ["t45"], z2="C4")

q("z2-c5", "regels", "MO4", "Een premolaar met 3 cuspides is altijd een …",
  [F("eerste bovenpremolaar", "Bovenpremolaren hebben 2 cuspides (V en P)."),
   F("tweede bovenpremolaar", "Heeft 2 bijna even hoge cuspides."),
   F("eerste onderpremolaar", "Heeft een grote V- en een zeer kleine L-cuspide: 2 cuspides."),
   J("tweede onderpremolaar")],
  "Enkel de tweede onderpremolaar heeft (vaak) 1 V- en 2 L-cuspides, met een Y-vormige groeve en centrale fossa.",
  "Z2 C5; H4 › 4.2; H4 › 4.5", ["t45"], z2="C5")

q("z2-c6", "theorie", "MO1", "Welke uitspraak over de cervixlijn is correct?",
  [F("vestibulair concaaf naar apicaal", "Vestibulair is ze convex naar apicaal."),
   F("proximaal convex naar apicaal", "Proximaal is ze concaaf naar apicaal."),
   F("de proximale curvatuur is distaal groter dan mesiaal", "Omgekeerd: mesiaal is de curvatuur groter."),
   J("de proximale curvatuur is het grootst bij de fronttanden")],
  "Vestibulair convex naar apicaal, proximaal concaaf, mesiaal dieper; de curvatuur is het grootst bij de snijtanden en neemt af naar de molaren.",
  "Z2 C6; H1 › 1.7", z2="C6")

q("z2-c7", "theorie", "MO1", "Waar ligt de maximale contour van een tand bij proximaal aanzicht?",
  [F("incisaal/occlusaal derde", "Dat is de maximale contour bij vestibulair aanzicht (M-D)."),
   F("middenderde, vestibulair en linguaal", "Alleen linguaal bij posterieure tanden ligt ze in het middenderde; vestibulair altijd cervicaal."),
   J("cervicaal derde, vestibulair en linguaal (bij posterieure tanden linguaal meer naar het midden)"),
   F("op de cervixlijn", "Ze ligt in het cervicaal derde, boven de cervixlijn, zodat ze het voedsel over de tandvleesrand afbuigt.")],
  "Bij fronttanden V en L in het cervicaal derde; bij premolaren en molaren vestibulair cervicaal, linguaal in het middenderde.",
  "Z2 C7; H1 › 1.5", z2="C7")

q("z2-c8", "regels", "MO5", "Welke wortel van een bovenmolaar zie je niet bij mesiaal aanzicht?",
  [F("palatale", "De lange palatale wortel zie je mesiaal wel, aan de linguale kant."),
   F("mesiovestibulaire", "Die staat vooraan en verbergt net de DV-wortel."),
   J("distovestibulaire"),
   F("je ziet ze alle drie", "Van mesiaal zie je maar 2 wortels.")],
  "De DV-wortel is korter en smaller en wordt verborgen door de MV-wortel.",
  "Z2 C8; H5 › 5.5 per aanzicht", ["t16", "t17"], z2="C8")

q("z2-c9", "regels", "MO5", "In welk percentage van de eerste bovenmolaren is een knobbel van Carabelli aanwezig?",
  [F("10%", "Te laag: de knobbel is bij de meerderheid aanwezig."),
   F("30%", "Te laag: de cursus zegt ±70%."),
   J("70%"),
   F("100%", "Niet altijd: ±70%, wisselend in grootte.")],
  "±70%, sterk wisselend in grootte; nooit bij de tweede bovenmolaar.",
  "Z2 C9; H5 › 5.5", ["t16"], beeld="fig/H5_s039.jpg", z2="C9")

q("z2-c10", "regels", "MO5", "Welke uitspraak over de schuine kam is correct?",
  [F("typisch voor ondermolaren", "De schuine kam is typisch voor bovenmolaren."),
   F("verbindt de MV- en de ML-cuspide", "Dat zou een transversale kam zijn (rechte lijn); de schuine kam loopt DV → MP."),
   J("verbindt de DV- en de MP-cuspide van bovenmolaren"),
   F("komt enkel voor bij de eerste bovenmolaar", "Ook de tweede bovenmolaar (en de tweede bovenmelkmolaar) heeft een schuine kam.")],
  "De schuine kam loopt van de distovestibulaire naar de mesiopalatale cuspide, bij beide bovenmolaren en bij de tweede bovenmelkmolaar.",
  "Z2 C10; H1 › 1.6; H5 › 5.3", ["t16", "t17"], z2="C10")

q("z2-c11", "doorbraak", "MO6", "Welke melktand breekt als eerste door?",
  [F("centrale bovensnijtand", "Die komt op 7½ maand, na de centrale en laterale ondersnijtand."),
   J("centrale ondersnijtand"),
   F("eerste ondermelkmolaar", "Die komt pas op 12 maanden, na alle snijtanden."),
   F("laterale ondersnijtand", "Die komt op 7 maanden, net na de centrale ondersnijtand.")],
  "Centrale ondersnijtand 6 maanden, dan laterale ondersnijtand (7), centrale bovensnijtand (7½), laterale bovensnijtand (9).",
  "Z2 C11; H6 › 6.2 doorbraaktijden melkgebit", ["t81"], z2="C11")

q("z2-c12", "doorbraak", "MO6", "Welke definitieve tand breekt in de onderkaak door vóór de premolaren, maar in de bovenkaak erna?",
  [F("de laterale snijtand", "Die breekt in beide kaken vóór de premolaren door (boven 8–9, onder 7–8)."),
   J("de hoektand"),
   F("de tweede molaar", "Die komt in beide kaken na de premolaren (12–13)."),
   F("de eerste molaar", "Die komt in beide kaken als eerste (6–7).")],
  "Onderhoektand 9–10 jaar, bovenhoektand 11–12 jaar; premolaren 10–12 jaar.",
  "Z2 C12; H6 › 6.2 doorbraaktijden definitief gebit", ["t13", "t43"], z2="C12")

q("z2-c13", "doorbraak", "MO6", "Een kind heeft alle definitieve snijtanden, de eerste molaren, de onderhoektanden en de eerste premolaren. De bovenhoektanden en tweede molaren zijn nog niet doorgebroken. Leeftijd?",
  [F("6–7 j", "Op 6–7 jaar zijn alleen de eerste molaren en centrale ondersnijtanden er."),
   F("8–9 j", "Op 8–9 jaar zijn er nog geen onderhoektanden en premolaren."),
   J("10–11 j"),
   F("13–14 j", "Dan zouden bovenhoektanden (11–12) en tweede molaren (12–13) er al staan.")],
  "Onderhoektand (9–10) en eerste premolaar (10–11 / 10–12) zijn er; bovenhoektand (11–12) en tweede molaar (12–13) nog niet.",
  "Z2 C13; H6 › 6.3", z2="C13")

q("z2-c16", "regels", "MO2", "Welke uitspraak over de centrale ondersnijtand is fout?",
  [F("het is de smalste tand van de tandenboog", "Klopt: 5,3 mm M-D, de smalste tand."),
   F("de contactpunten liggen mesiaal en distaal op dezelfde hoogte", "Klopt: dat is net zijn uitzondering."),
   J("het cingulum ligt iets naar distaal"),
   F("er is geen distolinguale twist", "Klopt: de twist hoort bij de laterale ondersnijtand.")],
  "Bij de COST ligt het cingulum centraal; iets naar distaal geldt voor de LOST en de CBST.",
  "Z2 C16; H2 › 2.4", ["t41"], z2="C16")

q("z2-c17", "regels", "MO3", "Welke uitspraak over de onderhoektand is correct?",
  [F("de cuspidetop ligt vestibulair van de wortelas", "Dat geldt voor de bovenhoektand; bij de onderhoektand ligt de top linguaal van de as."),
   J("de mesiale krooncontour loopt bijna recht over in de wortel"),
   F("incisaal heeft hij een deuk distovestibulair", "Dat is de bovenhoektand; de onderhoektand is incisaal symmetrisch afgerond."),
   F("het slijtfacet ligt linguaal", "Bij ondertanden ligt het slijtfacet vestibulair; linguaal is de bovenhoektand.")],
  "Het sterkste herkenningsteken van de onderhoektand: mesiaal loopt de kroon bijna recht over in de wortel.",
  "Z2 C17; H3 › 3.3", ["t43"], z2="C17")

q("z2-c18", "regels", "MO4", "Wat geldt NIET voor de eerste bovenpremolaar?",
  [F("meestal twee wortels", "Klopt: gewoonlijk 2 wortels (V en P)."),
   F("mesiale marginale groeve", "Klopt: bijna altijd aanwezig."),
   J("symmetrisch occlusaal vlak"),
   F("mesiale concaviteit in de kroon", "Klopt: cervicaal op het mesiaal vlak.")],
  "Het occlusaal vlak van 14 is asymmetrisch; de tweede bovenpremolaar is symmetrisch.",
  "Z2 C18; H4 › 4.4", ["t14"], z2="C18")

exec(open(os.path.join(os.path.dirname(__file__), 'extra_vragen.py'), encoding='utf-8').read())

ZELFDE = {"pe-03": "53", "pe-07": "64", "pe-12": "46, 17", "pe-14": "47, 45", "pe-15": "54", "pe-17": "85", "pe-20": "64", "pe-22": "45", "pe-24": "47"}
for v in V:
    if v["id"] in ZELFDE:
        zin = "De examenanalist kwam onafhankelijk op hetzelfde antwoord (" + ZELFDE[v["id"]] + ")."
        v["twijfel"] = (v.get("twijfel", "") + " " + zin).strip()

json.dump(V, open(OUT + 'vragen.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(V))
