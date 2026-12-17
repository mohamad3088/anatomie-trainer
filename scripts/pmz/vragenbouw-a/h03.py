from common import *

con("dmf-index", "DMF-index en cariëservaring", "PM3")
con("ijsberg", "IJsbergfenomeen (Pitts-berg) en diagnostische drempels", "PM3")
con("cariesmeting", "Cariës meten: fluoridebom, registratie, betrouwbaarheid", "PM3")
con("paro-indexen", "Indexen voor tandvlees en parodontium (GI, CPITN, DPSI)", "PM3")
con("bewe", "BEWE-index voor erosie", "PM3")
con("polarisatie", "Polarisatiefenomeen en hoogrisicostrategie", "PM3")
con("kansengroepen", "Kansengroepen, personen met een beperking, kwetsbare ouderen", "PM3")
con("tandtrauma-epi", "Epidemiologie van tandtrauma", "PM3")
con("cariestrends", "Cariëstrends in België en wereldwijd", "PM3")

S_DMF = "pm3-hoe-meet-je-caries"; B_DMF = "H3 · Hoe meet je cariës? De DMF-index"
S_IJS = "pm3-ijsbergfenomeen"; B_IJS = "H3 · Het ijsbergfenomeen (de Pitts-berg)"

fam("mondindexen", "Welke index meet wat?", "pm3-epidemiologie-tandvleesaandoeningen", "H3 · Epidemiologie van tandvleesaandoeningen",
    ["paro-indexen", "dmf-index"], [
    lid("DMF-index", S_DMF, B_DMF, "Som van aangetaste (D), omwille van cariës ontbrekende (M) en gevulde (F) tanden of vlakken.",
        "Meet de cariëservaring; cumulatief, kan bij een persoon niet dalen."),
    lid("Gingivitis Index (GI)", "pm3-gingivitis-gingivitis-index", "H3 · Gingivitis: de Gingivitis Index (GI)",
        "Score 0–3 op 6 meetpunten per tand op basis van kleur, volume en bloedingsneiging.",
        "Meet alleen het tandvlees, niet de structuren eronder; moeilijk te kalibreren.",
        nadeel="Sterk onderzoekerafhankelijk, beperkte validiteit."),
    lid("CPITN / CPI", "pm3-parodontitis-cpitn-dpsi", "H3 · Parodontitis: CPITN en DPSI",
        "Hoogste score per sextant (0–4) met een WHO-sonde met bolvormig uiteinde.",
        "Meet de pocketdiepte, negeert recessies; per sextant, dus alleen zinvol voor epidemiologie.",
        nadeel="Koppeling aan behandelnood klopte niet meer, daarom CPI."),
    lid("DPSI", "pm3-parodontitis-cpitn-dpsi", "H3 · Parodontitis: CPITN en DPSI",
        "Dutch Periodontal Screening Index: scores 0, 1, 2, 3-, 3+, 4.",
        "Neemt recessies mee (3- tegenover 3+), dus het totale aanhechtingsverlies; terugbetaald door het RIZIV."),
    lid("BEWE", "pm3-bewe-index", "H3 · De BEWE-index",
        "Basic Erosive Wear Examination: hoogste score 0–3 per sextant, opgeteld tot een totaalscore.",
        "Meet erosieve slijtage; beperkte reproduceerbaarheid bij lichte aantasting."),
], paren=[
    verschil("CPITN / CPI", "DPSI", "CPITN meet alleen de pocketdiepte; DPSI neemt ook recessie mee (3+ tegenover 3-), en dus het werkelijke aanhechtingsverlies."),
], mc_=[
    mc("fam:mondindexen.mc1",
       "Waarom ontstond de DPSI naast de CPITN?",
       "De CPITN negeert recessies, terwijl het totale aanhechtingsverlies (pocket plus recessie) bepaalt hoeveel bot er nog rond de tand zit.",
       [("De CPITN meet alleen tandvleesbloeding en geen pockets.", "De CPITN meet wel pocketdiepte (score 3 en 4)."),
        ("De CPITN scoort per tand en is daardoor te tijdrovend.", "De CPITN scoort net per sextant."),
        ("De DPSI is bedoeld om erosie te meten.", "Erosie meet je met de BEWE."),
        ("De CPITN gebruikt geen sonde.", "Hij gebruikt een WHO-sonde met bolvormig uiteinde.")],
       "pm3-parodontitis-cpitn-dpsi", "H3 · Parodontitis: CPITN en DPSI", ["paro-indexen"]),
    mc("fam:mondindexen.mc2",
       "Een patiënt heeft een pocket van 5 mm met bloeding en op dezelfde plaats een zichtbare recessie. Welke DPSI-score hoort daarbij?",
       "3+",
       [("3-", "3- is een pocket van 4–5 mm zonder zichtbare recessie op die plaats."),
        ("4-", "Er bestaat geen 4-; 4 is een pocket van ≥ 6 mm, ongeacht recessies."),
        ("2", "Score 2 is bloeding plus tandsteen of overhangende restauraties, zonder pocket > 3 mm."),
        ("4", "Score 4 vraagt een pocket van ≥ 6 mm.")],
       "pm3-parodontitis-cpitn-dpsi", "H3 · DPSI", ["paro-indexen"]),
])

fam("strategie-populatie-hoogrisico", "Populatieaanpak of hoogrisicostrategie?", "pm3-polarisatiefenomeen", "H3 · Het polarisatiefenomeen", ["polarisatie"], [
    lid("Globale (populatie)aanpak", "pm3-polarisatiefenomeen", "H3 · Het polarisatiefenomeen",
        "Preventie gericht naar iedereen.", "Past bij een aandoening die breed verspreid is in de bevolking (symmetrische verdeling)."),
    lid("Gerichte (hoogrisico)strategie", "pm3-polarisatiefenomeen", "H3 · Het polarisatiefenomeen",
        "Preventie gericht op de hoogrisicogroepen.", "Past bij een sterk scheve verdeling: 80% van de laesies bij 20% van de kinderen."),
], mc_=[
    mc("fam:strategie-populatie-hoogrisico.mc1",
       "Welke preventiestrategie past volgens H3 het best bij een sterk scheve verdeling van cariës in de bevolking?",
       "Een gerichte strategie met focus op de hoogrisicogroepen",
       [("Een globale aanpak gericht naar iedereen, omdat de gemiddelde DMFT nog daalt", "Een globale aanpak past bij een breed verspreide aandoening; bij polarisatie zegt het gemiddelde weinig."),
        ("Geen extra preventie meer, want de meeste kinderen zijn cariësvrij", "De kleine groep met veel cariës heeft net gerichte preventie nodig."),
        ("Alleen tertiaire preventie bij de kinderen met cariës", "Preventie moet de risicogroep ook primair en secundair bereiken."),
        ("Drinkwaterfluoridering als enige maatregel", "Dat is een populatiemaatregel; de cursus vraagt een hoogrisicostrategie.")],
       "pm3-polarisatiefenomeen", "H3 · Het polarisatiefenomeen", ["polarisatie"]),
])

mis("dmf0-cariesvrij", "Een DMF-score van 0 betekent dat iemand cariësvrij is.",
    "Een DMF-score van 0 betekent 'vrij van visuele tekenen van tandbederf'; het cariësproces zelf kan je niet vaststellen.",
    "Cariësvrij is niet hetzelfde als caviteitsvrij: onder de waterlijn van de ijsberg zitten initiële letsels.",
    S_IJS, B_IJS, ["ijsberg"])
mis("dmf-daalt", "De DMF-score van een persoon daalt als zijn gaatjes gevuld worden.",
    "De DMF-score is cumulatief: een gevulde of getrokken tand blijft meetellen, dus de score kan alleen stijgen of gelijk blijven.",
    "D wordt F, maar beide tellen mee in de cariëservaring.",
    S_DMF, B_DMF, ["dmf-index"])
mis("d3-volledig", "Met de klassieke D3-drempel meet je de volledige cariëslast van een bevolking.",
    "Met de D3-drempel onderschat je de werkelijke ziektelast: de talrijke initiële letsels (D1–D2) blijven onder de waterlijn.",
    "De prevalentie hangt af van de gekozen drempel en techniek.",
    S_IJS, B_IJS, ["ijsberg"])
mis("fluoride-meer-zichtbaar", "Door het algemene fluoridegebruik worden cariësletsels sneller zichtbaar bij een visueel onderzoek.",
    "Fluoride houdt het glazuuroppervlak hard terwijl het letsel eronder in de dentine doorgroeit (fluoridebom): visuele scores onderschatten cariës.",
    "Daarom zijn vergelijkingen met de periode vóór het algemene fluoridegebruik lastig.",
    "pm3-uitdagingen-meten-caries", "H3 · Uitdagingen bij het meten van cariës", ["cariesmeting"])
mis("een-meting-activiteit", "Eén DMF-meting volstaat om te weten hoe actief cariës is.",
    "Cariësactiviteit meten vraagt twee metingen: pas de toename (cariësincidentie) zegt hoe actief cariës was.",
    "Eén DMF-score is een stand van zaken.",
    "pm3-standaardisatie-methodologie", "H3 · Standaardisatie van de methodologie", ["dmf-index"])
mis("cpitn-individueel", "De CPITN is het ideale instrument om de parodontale toestand van een individuele patiënt op te volgen.",
    "Scoren per sextant is alleen zinvol voor epidemiologie, niet voor de individuele patiënt; de CPITN is een oppervlakkige screening.",
    "Bovendien negeert hij recessies.",
    "pm3-parodontitis-cpitn-dpsi", "H3 · CPITN", ["paro-indexen"])
mis("polarisatie-iedereen-evenveel", "Doordat cariës gemiddeld daalde, hebben alle kinderen nu ongeveer evenveel minder cariës.",
    "De verdeling werd scheef: een grote groep heeft weinig of geen cariës, een kleine groep nog heel veel (80% van de laesies bij 20% van de kinderen).",
    "Het gemiddelde zegt dus weinig; dat is het polarisatiefenomeen.",
    "pm3-polarisatiefenomeen", "H3 · Het polarisatiefenomeen", ["polarisatie"])
mis("beperking-andere-problemen", "Personen met een beperking hebben vooral andere soorten mondproblemen dan de algemene bevolking.",
    "Het type problemen is niet anders, maar de prevalentie en ernst liggen veel hoger, terwijl bijna alles te voorkomen is.",
    "De verklaring zijn barrières bij de persoon zelf, de verzorgers en de tandartsen.",
    "pm3-personen-met-beperking", "H3 · Personen met een beperking", ["kansengroepen"])
mis("oost-west-water", "De oost-westgradiënt in cariës in Vlaanderen komt door verschillen in fluoride in het drinkwater.",
    "De gradiënt verwijst naar sociaal-economische en demografische determinanten, niet naar het water of de geografie op zich.",
    "Zo interpreteert Z2 het kaartje van Signal Tandmobiel.",
    "pm3-tandbederf-belgie", "H3 · Tandbederf in België; Z2 deel A", ["polarisatie"], tc=True,
    twijfel="De verklaring van de gradiënt staat alleen in Z2, niet in H3 zelf.")

stel("dmf-som", "Een gebit met 1 aangetaste, 2 omwille van cariës ontbrekende en 6 gevulde tanden heeft een DMFT van 9.", True,
     "DMFT = D + M + F = 1 + 2 + 6.", S_DMF, B_DMF, ["dmf-index"])
stel("dmf-melkgebit", "In het melkgebit schrijf je de index met kleine letters (dmf).", True,
     "Hoofdletters voor het blijvende gebit, kleine letters voor het melkgebit.", S_DMF, B_DMF, ["dmf-index"])
stel("m-andere-reden", "Een tand die om orthodontische redenen getrokken werd, telt mee als M in de DMF-index.", False,
     "M telt alleen tanden die omwille van cariës verwijderd werden.", S_DMF, B_DMF, ["dmf-index"])
stel("f-trauma", "Restauraties om andere redenen dan cariës (trauma, verkleuring) worden soms ten onrechte als F geteld.", True,
     "Dat is een van de uitdagingen bij het meten van cariës.", "pm3-uitdagingen-meten-caries", "H3 · Uitdagingen bij het meten van cariës", ["cariesmeting"])
stel("d1-reversal", "Op niveau D1 is herstel (reversal) mogelijk, zodat vroegdiagnostiek toelaat te 'genezen' in plaats van te 'herstellen'.", True,
     "Op D1–D2 kan een letsel ook gestopt worden met mondhygiëne en fluoride.",
     "pm3-diagnostische-drempels-d1-tot", "H3 · Diagnostische drempels: D1 tot D4", ["ijsberg"])
stel("composiet-onzichtbaar", "Adhesieve restauraties in tandkleur worden soms niet gezien en dan niet als F gescoord.", True,
     "Ook sealants bemoeilijken de detectie.", "pm3-uitdagingen-meten-caries", "H3 · Uitdagingen bij het meten van cariës", ["cariesmeting"])
stel("gi-onder-tandvlees", "De Gingivitis Index houdt rekening met de structuren onder het tandvlees.", False,
     "De GI kijkt naar kleur, volume en bloeding van het tandvlees; structuren eronder vallen erbuiten.",
     "pm3-gingivitis-gingivitis-index", "H3 · Gingivitis: de Gingivitis Index (GI)", ["paro-indexen"])
stel("paro-kinderen-zeldzaam", "Parodontitis is zeldzaam bij kinderen; als ze toch voorkomt, past ze vaak in een algemene aandoening zoals diabetes.", True,
     "Andere voorbeelden: hypofosfatasie, syndroom van Papillon-Lefèvre.",
     "pm3-hoe-vaak-komen-tandvleesaandoeningen", "H3 · Hoe vaak komen tandvleesaandoeningen voor?", ["paro-indexen"])
stel("trauma-luxatie-jong", "Bij jonge kinderen zijn tandtrauma's vooral luxaties, omdat het bot nog soepel is; later zijn fracturen frequenter.", True,
     "Meestal zijn de centrale bovenincisieven getroffen.", "pm3-epidemiologie-tandtrauma", "H3 · Epidemiologie van tandtrauma", ["tandtrauma-epi"])
stel("bewe-som", "De totale BEWE-score is de som van de hoogste scores van de zes sextanten.", True,
     "0–2 geen, 3–8 gering, 9–13 gemiddeld, ≥ 14 hoge slijtage.", "pm3-bewe-index", "H3 · De BEWE-index", ["bewe"])
stel("kansengroepen-minste-preventie", "Kansengroepen maken het minst gebruik van aangeboden preventieve zorg.", True,
     "Ze gaan ook minder regelmatig naar de tandarts en drinken meer gesuikerde dranken.",
     "pm3-kansengroepen", "H3 · Kansengroepen", ["kansengroepen"])

ket("polarisatie-ontstaan", "Hoe ontstaat polarisatie?", "pm3-polarisatiefenomeen", "H3 · Het polarisatiefenomeen", ["polarisatie"], [
    stap("Vroeger: de meeste kinderen hadden veel cariës (symmetrische verdeling)"),
    stap("Preventieve maatregelen komen op gang (fluoridetandpasta, voorlichting, tandartsbezoek)"),
    stap("Wie al gezond leeft, met meer kennis en middelen, pikt ze vooral op"),
    stap("Bij hen daalt de cariës het sterkst; kansengroepen blijven achter"),
    stap("Scheve verdeling: een kleine groep met een grote ziektelast"),
], [
    og("De verdeling is sterk scheef", "is een hoogrisicostrategie nodig", "Een gemiddelde verbergt de kleine groep met veel cariës."),
], mc_=[
    mc("ket:polarisatie-ontstaan.mc1",
       "Waarom leidde de invoering van preventieve maatregelen tot polarisatie van cariës?",
       "Ze werden vooral opgepikt door wie al gezond leefde, zodat de cariës daar sterker daalde dan bij kansengroepen.",
       [("Fluoridetandpasta werkt biologisch minder goed bij kinderen uit kansengroepen.", "Het verschil zit in wie de maatregelen bereiken, niet in de werking."),
        ("De cariës steeg in de hele bevolking, maar het sterkst in de kansengroepen.", "De cariës daalde gemiddeld; de verdeling werd scheef."),
        ("De preventie richtte zich uitsluitend op hoogrisicogroepen.", "Het was net een brede aanpak die de risicogroepen minder bereikte."),
        ("Door betere registratie werden meer kleine letsels geteld.", "Dat is een meetprobleem, geen verklaring voor polarisatie.")],
       "pm3-polarisatiefenomeen", "H3 · Het polarisatiefenomeen", ["polarisatie"]),
])

oef("d-drempels", "koppel", "Diagnostische drempels D1–D4", "Koppel elk letsel aan de drempel waarop het meegeteld wordt.",
    "pm3-diagnostische-drempels-d1-tot", "H3 · Diagnostische drempels: D1 tot D4", ["ijsberg"],
    ["D1", "D2", "D3", "D4"], [
        item("Beginnend glazuurletsel (witte vlek), alleen te zien met fijne diagnostiek", "D1", "Onderaan de ijsberg; reversal mogelijk.", "pm3-diagnostische-drempels-d1-tot", "H3 · Diagnostische drempels"),
        item("Glazuurletsel met oppervlaktedefect", "D2", "Met fijne visuo-tactiele diagnostiek.", "pm3-diagnostische-drempels-d1-tot", "H3 · Diagnostische drempels"),
        item("Letsel in de dentine (caviteit), de klassieke epidemiologische drempel", "D3", "D3MFT.", "pm3-diagnostische-drempels-d1-tot", "H3 · Diagnostische drempels"),
        item("Letsel tot in de pulpa", "D4", "Bovenaan de ijsberg.", "pm3-diagnostische-drempels-d1-tot", "H3 · Diagnostische drempels"),
    ], mc_=[
        mc("oef:d-drempels.mc1",
           "Een epidemiologische studie telt alleen letsels vanaf D3. Wat is het gevolg voor de gemeten cariësprevalentie?",
           "Ze onderschat de werkelijke ziektelast, omdat de initiële letsels onder de waterlijn niet meetellen.",
           [("Ze overschat de ziektelast, omdat ook pulpaletsels meetellen.", "Pulpaletsels (D4) zijn een klein deel; het probleem is wat je niet telt."),
            ("Ze geeft de volledige ziektelast, want D1-letsels zijn geen cariës.", "D1-letsels zijn wel cariës, en net de omkeerbare."),
            ("Ze maakt vergelijking met andere studies altijd onmogelijk.", "Vergelijken kan als de andere studies dezelfde criteria gebruiken."),
            ("Ze meet dan de cariësactiviteit in plaats van de cariëservaring.", "Activiteit vraagt twee metingen, los van de drempel.")],
           "pm3-ijsbergfenomeen", B_IJS, ["ijsberg"]),
        mc("oef:d-drempels.mc2",
           "Wat is de belangrijkste implicatie van het ijsbergfenomeen voor de dagelijkse praktijk?",
           "Een patiënt 'zonder gaatjes' kan actieve beginnende letsels hebben die nog omkeerbaar zijn en die je preventief aanpakt.",
           [("Je hoeft alleen caviteiten te behandelen, want beginnende letsels genezen vanzelf.", "Ze kunnen stoppen of herstellen, maar alleen met preventie (fluoride, hygiëne, voeding)."),
            ("Je moet elke witte vlek meteen restaureren.", "Onderwaterletsels pak je net niet-operatief aan."),
            ("Radiografie is overbodig zolang je goed kijkt.", "Waar nodig zijn bitewings nodig om letsels onder de waterlijn te vinden."),
            ("De DMF-score is het beste instrument om individuele risico's te voorspellen.", "Het ijsbergfenomeen toont net dat de DMF de onderwaterletsels mist.")],
           S_IJS, B_IJS, ["ijsberg"]),
    ])

el("dmf", "DMF-index (DMFT, DMFS)", "De som van tanden (T) of vlakken (S) die Decayed, Missing omwille van cariës en Filled omwille van cariës zijn: een maat voor de cariëservaring. Kleine letters (dmf) voor het melkgebit; cumulatief.",
   S_DMF, B_DMF, ["dmf-index"], familie="fam:mondindexen", z2=True)
el("carieservaring", "Cariëservaring", "De mate waarin iemand tot op het moment van het onderzoek met cariës te maken had, gemeten via de zichtbare gevolgen (caviteiten, vullingen, extracties).",
   S_DMF, B_DMF, ["dmf-index"])
el("ijsberg", "IJsbergfenomeen (Pitts-berg)", "Metafoor: van elke aandoening is maar een fractie gekend. Bij cariës zitten onder de waterlijn de talrijke initiële letsels (D1–D2) die je met een visueel onderzoek op cavitatieniveau mist (Nigel Pitts, 2004).",
   S_IJS, B_IJS, ["ijsberg"], z2=True)
el("fluoridebom", "Fluoridebom (verborgen cariës)", "Een dentinelaesie onder een intact lijkend, door fluoride hard gebleven glazuuroppervlak. Visueel gemist (onderschatting), zichtbaar op een bitewing.",
   "pm3-uitdagingen-meten-caries", "H3 · Uitdagingen bij het meten van cariës; Z2 deel A", ["cariesmeting"], z2=True)
el("icdas", "ICDAS", "International Caries Detection and Assessment System: eenvoudig, logisch opgebouwd, evidence-based systeem voor cariësdetectie in onderwijs, praktijk, onderzoek en volksgezondheid.",
   "pm3-standaardisatie-methodologie", "H3 · Standaardisatie van de methodologie", ["cariesmeting"])
el("calibratie", "Calibratie", "Het afstemmen van onderzoekers zodat ze dezelfde letsels op dezelfde manier scoren; nodig om studies te standaardiseren en vergelijkbaar te maken.",
   "pm3-standaardisatie-methodologie", "H3 · Standaardisatie van de methodologie", ["cariesmeting"])
el("signal-tandmobiel", "Signal Tandmobiel", "Longitudinale Vlaamse studie bij 4468 kinderen die tijdens de 6 jaar lagere school jaarlijks onderzocht werden door gekalibreerde tandartsen; toonde onder meer een oost-westgradiënt in cariëservaring.",
   "pm3-tandbederf-belgie", "H3 · Signal Tandmobiel", ["cariesmeting"])
el("tandje-de-voorste", "Tandje de Voorste", "Interventiestudie met Kind & Gezin bij jonge kinderen; de nulmeting toonde een sterk verband tussen tandbederf, zichtbare plaque en gesuikerde dranken 's avonds of tussen de maaltijden.",
   "pm3-tandbederf-belgie", "H3 · Tandje de Voorste", ["cariesmeting"])
el("ohdres", "OHDRES", "Oral Health Data Registration and Evaluation System: nationaal RIZIV-initiatief dat de gezondheidsenquête (HIS), een klinisch mondonderzoek en de zorgconsumptie (IMA) koppelt.",
   "pm3-tandbederf-belgie", "H3 · OHDRES: nationale dataregistratie", ["cariesmeting"])
el("gi", "Gingivitis Index (Silness en Löe)", "Index die het tandvlees op 6 punten per tand scoort van 0 (gezond) tot 3 (ernstige ontsteking, spontane bloeding) op basis van kleur, volume en bloedingsneiging.",
   "pm3-gingivitis-gingivitis-index", "H3 · Gingivitis: de Gingivitis Index (GI)", ["paro-indexen"], familie="fam:mondindexen")
el("ramfjord", "Ramfjord-tanden", "Set referentietanden om de gingivitisindex te scoren: 16, 21, 24, 36, 41 en 44.",
   "pm3-gingivitis-gingivitis-index", "H3 · Gingivitis: de Gingivitis Index (GI)", ["paro-indexen"])
el("cpitn", "CPITN (CPI)", "Community Periodontal Index (of Treatment Needs) van WHO en FDI: hoogste score 0–4 per sextant met een WHO-sonde. Oppervlakkige screening voor epidemiologie; negeert recessies.",
   "pm3-parodontitis-cpitn-dpsi", "H3 · Parodontitis: CPITN en DPSI", ["paro-indexen"], familie="fam:mondindexen", lijktOp=["DPSI"])
el("dpsi", "DPSI", "Dutch Periodontal Screening Index: scores 0, 1, 2, 3-, 3+ en 4; neemt recessies mee en dus het totale aanhechtingsverlies. Terugbetaald door het RIZIV.",
   "pm3-parodontitis-cpitn-dpsi", "H3 · Parodontitis: CPITN en DPSI", ["paro-indexen"], familie="fam:mondindexen", lijktOp=["CPITN"])
el("bewe", "BEWE-index", "Basic Erosive Wear Examination: per sextant de hoogste score 0–3 voor erosief weefselverlies, opgeteld tot een totaal (≥ 14 = hoge slijtage). Beperkte reproduceerbaarheid bij lichte aantasting.",
   "pm3-bewe-index", "H3 · De BEWE-index", ["bewe"], familie="fam:mondindexen")
el("polarisatie", "Polarisatiefenomeen", "Bij een dalende gemiddelde cariësprevalentie concentreert de ziekte zich in een kleine groep: ±80% van de laesies bij ±20% van de kinderen. Het noodzaakt een hoogrisicostrategie.",
   "pm3-polarisatiefenomeen", "H3 · Het polarisatiefenomeen", ["polarisatie"], familie="fam:strategie-populatie-hoogrisico", z2=True)
el("kansengroepen", "Kansengroepen", "Mensen met een lage opleiding, laag inkomen of aan de rand van de samenleving; ze hebben een hogere prevalentie van bijna alle mondaandoeningen en gebruiken preventieve zorg het minst.",
   "pm3-kansengroepen", "H3 · Kansengroepen", ["kansengroepen"])
el("fdi-nummering", "ISO/FDI-tandnummering", "Tweecijfersysteem: het eerste cijfer is het kwadrant (1–4 blijvend, 5–8 melkgebit, met de klok mee vanaf rechtsboven), het tweede de positie vanaf de middellijn. Bv. 36 = eerste molaar linksonder.",
   "pm3-tandnummering-tandvlakken", "H3 · Tandnummering en tandvlakken", ["dmf-index"])
