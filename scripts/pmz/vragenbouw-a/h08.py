from common import *

con("voedingsanamnese", "Voedingsanamnese en voedingsdagboek", "PM8")
con("zoetstoffen", "Indeling van koolhydraten en zoetstoffen naar cariogeniciteit", "PM8")
con("maltodextrine", "Glucosepolymeren (maltodextrine) en andere suikervervangers", "PM8")
con("prebiotica-probiotica", "Prebiotica en probiotica", "PM8")
con("polyolen", "Polyolen (sorbitol en andere suikeralcoholen)", "PM8")
con("xylitol", "Xylitol: mechanisme, evidentie en dosis", "PM8")
con("kauwgom", "Kauwgom: chew effect tegenover polyol effect", "PM8")
con("beschermende-voeding", "Beschermende voeding: kaas, caseïne, plantaardige factoren", "PM8")
con("voedingsadvies", "Mondgezond voedingsadvies op maat", "PM8")

S_AN = "pm8-hoe-vraag-je-ernaar"; B_AN = "H8 · Hoe vraag je ernaar?"
S_DB = "pm8-hoe-lees-je-dagboek"; B_DB = "H8 · Hoe lees je een dagboek?"
S_OV = "pm8-overzicht"; B_OV = "H8 · Het overzicht"
S_SV = "pm8-sucrosevervangers-prebiotica"; B_SV = "H8 · Sucrosevervangers en prebiotica"
S_NC = "pm8-niet-cariogene-zoetstoffen-intens"; B_NC = "H8 · Niet-cariogene zoetstoffen: intens of bulk"
S_KG = "pm8-kauwgom"; B_KG = "H8 · Kauwgom"
S_PR = "pm8-probiotica"; B_PR = "H8 · Probiotica"
S_KA = "pm8-kaas-caseine-cpp-acp"; B_KA = "H8 · Kaas, caseïne en CPP-ACP"

fam("zoetstofgroepen", "Cariogeen koolhydraat, bulking agent of niet-cariogene zoetstof?", S_OV, B_OV, ["zoetstoffen"], [
    lid("Cariogene koolhydraten", S_OV, B_OV, "Mono- en disachariden, sommige zetmeelderivaten en bepaalde oligosachariden (glucosepolymeren, FOS).", "Worden door plaquebacteriën tot zuur omgezet."),
    lid("Niet-cariogene bulking agents", S_OV, B_OV, "Fructanen (inuline), polydextrose.", "Geven alleen volume, geen zoetheid, niet cariogeen."),
    lid("Intense zoetstoffen", S_NC, B_NC, "Niet-calorisch, 30–3000× zoeter dan sucrose (aspartaam, acesulfaam-K, cyclamaat, saccharine, stevia).",
        "Niet tot zuur gemetaboliseerd; geen bulk, dus vaak met bulking agents gecombineerd."),
    lid("Bulkzoetstoffen (polyolen)", S_NC, B_NC, "Suikeralcoholen met ± 2 kcal/g (sorbitol, xylitol, mannitol, maltitol, isomalt, erytritol).",
        "Geven zoetheid én bulk; laag tot niet-cariogeen.", nadeel="Osmotische diarree bij hoge dosis; niet onder 3 jaar."),
], paren=[verschil("Intense zoetstoffen", "Bulkzoetstoffen (polyolen)", "Intense zoetstoffen zijn calorievrij en veel zoeter maar geven geen bulk; polyolen leveren ± 2 kcal/g, zijn ongeveer even zoet als suiker en geven ook bulk, maar laxeren bij hoge doses.")],
 mc_=[
    mc("fam:zoetstofgroepen.mc1",
       "Welke zoetstof is een bulkzoetstof (polyol) en geen intense zoetstof?",
       "Sorbitol",
       [("Aspartaam", "Aspartaam is een intense, niet-calorische zoetstof."),
        ("Stevia (steviolglycosiden)", "Stevia is een natuurlijke intense zoetstof."),
        ("Cyclamaat", "Cyclamaat is een synthetische intense zoetstof."),
        ("Saccharine", "Saccharine is een intense zoetstof.")],
       S_NC, B_NC, ["zoetstoffen", "polyolen"]),
    mc("fam:zoetstofgroepen.mc2",
       "Waarom staat er op een product met aspartaam de waarschuwing 'bron van fenylalanine'?",
       "Bij de afbraak ontstaat fenylalanine, dat gevaarlijk is voor mensen met fenylketonurie.",
       [("Fenylalanine is cariogeen en verlaagt de plaque-pH.", "Intense zoetstoffen worden niet tot zuur omgezet; de waarschuwing is medisch, niet tandheelkundig."),
        ("Fenylalanine geeft osmotische diarree bij kinderen onder 3 jaar.", "Diarree is een nadeel van polyolen."),
        ("Fenylalanine maakt het product erosief.", "Erosie komt van het zuur in de drank, niet van de zoetstof."),
        ("Het is een algemene allergiewaarschuwing voor alle zoetstoffen.", "De waarschuwing is specifiek voor aspartaam.")],
       S_NC, "H8 · Intense zoetstoffen en stevia", ["zoetstoffen"]),
])

fam("sorbitol-xylitol", "Sorbitol of xylitol?", "pm8-niet-cariogene-zoetstoffen-intens", "H8 · Polyolen: sorbitol en xylitol", ["polyolen", "xylitol"], [
    lid("Sorbitol", S_NC, "H8 · Sorbitol: traag fermenteerbaar, meestal veilig", "Suikeralcohol met zes koolstofatomen.",
        "Traag gefermenteerd via induceerbare enzymen; de pH zakt zelden onder 5,7: laag cariogeen.",
        nadeel="Plaque kan zich bij droge mond of chronische hoge inname deels aanpassen; diarree vanaf ± 50 g/dag."),
    lid("Xylitol", S_NC, "H8 · Xylitol: de ster", "Suikeralcohol met vijf koolstofatomen, uit hout (berk).",
        "Niet gefermenteerd; S. mutans neemt het op en stapelt xylitol-5-fosfaat op: bacteriostatisch.",
        indicatie="Kauwgom 4–10 g/dag over 3–5 momenten.", nadeel="Laxerend boven ± 40 g."),
], paren=[verschil("Sorbitol", "Xylitol", "Sorbitol wordt traag gefermenteerd (laag cariogeen); xylitol wordt helemaal niet gefermenteerd en remt S. mutans actief via xylitol-5-fosfaat.")],
 mc_=[
    mc("fam:sorbitol-xylitol.mc1",
       "Waarom is xylitol meer dan alleen een niet-cariogene zoetstof?",
       "S. mutans neemt het op en stapelt xylitol-5-fosfaat op, wat de bacterie remt.",
       [("Het wordt traag gefermenteerd, zodat de pH tijdens het kauwen boven de kritische waarde blijft.", "Dat is het mechanisme van sorbitol."),
        ("Het bindt fluoride en vormt zo een CaF₂-reservoir.", "Xylitol heeft geen interactie met fluoride."),
        ("Het is een levende bacterie die S. mutans verdringt.", "Dat is een probioticum."),
        ("Het voedt de lactobacillen in de dikke darm.", "Dat is de werking van een prebioticum.")],
       "pm8-niet-cariogene-zoetstoffen-intens", "H8 · Xylitol: de ster", ["xylitol"]),
    mc("fam:sorbitol-xylitol.mc2",
       "Welk xylitoladvies steunt op de evidentie?",
       "4–10 g per dag, verdeeld over 3–5 kauwgommomenten",
       [("Eén xylitolkauwgom per week", "Te weinig en te zelden."),
        ("Een tandpasta met xylitol volstaat", "In tandpasta is de dosis te laag."),
        ("Minstens 50 g per dag voor een maximaal effect", "Boven ± 40 g werkt xylitol laxerend."),
        ("Xylitolkauwgom vanaf de eerste doorgebroken tand, al bij baby's", "Polyolen worden niet aangeraden onder 3 jaar.")],
       "pm8-niet-cariogene-zoetstoffen-intens", "H8 · Xylitol: de ster", ["xylitol"]),
])

fam("prebio-probio", "Prebioticum of probioticum?", S_SV, B_SV, ["prebiotica-probiotica"], [
    lid("Prebiotica", S_SV, B_SV, "Stoffen (bv. oligosachariden) die goede darmbacteriën voeden.",
        "Goed voor de darm, maar dezelfde lactobacillen en bifidobacteriën in de plaque kunnen ze tot zuur omzetten."),
    lid("Probiotica", S_PR, B_PR, "Levende goede bacteriën (meestal Lactobacillus, Bifidobacterium) via de voeding.",
        "Koloniseren de mond niet blijvend; kunnen zelf acidogeen zijn; onvoldoende bewijs voor cariëspreventie."),
], mc_=[
    mc("fam:prebio-probio.mc1",
       "Waarom is een prebioticum dat goed is voor de darm niet automatisch goed voor de tanden?",
       "De lactobacillen en bifidobacteriën die het voedt, leven ook in de plaque en kunnen er zuur van maken.",
       [("Prebiotica zijn levende bacteriën die de mond koloniseren.", "Dat zijn probiotica; prebiotica zijn stoffen."),
        ("Prebiotica verlagen de speekselsecretie.", "Dat staat nergens in de bron."),
        ("Prebiotica zijn intense zoetstoffen die erosief zijn.", "Prebiotica zijn fermenteerbare oligosachariden."),
        ("Prebiotica remmen de werking van fluoride.", "Er is geen interactie met fluoride beschreven.")],
       S_SV, B_SV, ["prebiotica-probiotica"]),
])

fam("anamnesemethoden", "Verbaal, 24-uursrecall of meerdaags dagboek?", S_AN, B_AN, ["voedingsanamnese"], [
    lid("Verbale anamnese", S_AN, B_AN, "Open gesprek over een gewone dag, focus op frequentie en tijdstip.", "Eenvoudigst; niet-veroordelende taal."),
    lid("24-uursrecall", S_AN, B_AN, "Retrospectief: wat at en dronk de patiënt gisteren?", "Snelle indruk, handig in de praktijk."),
    lid("3–4 dagen dagboek", S_AN, B_AN, "Prospectief thuis ingevuld, inclusief een weekenddag.", "Meer detail; vatbaar voor het Hawthorne-effect."),
], mc_=[
    mc("fam:anamnesemethoden.mc1",
       "Waarom is de correlatie tussen een voedingsdagboek en de cariësincidentie zwak?",
       "De patiënt past zijn gedrag aan tijdens de registratie, en andere cariësfactoren staan niet in het dagboek.",
       [("Omdat voeding geen rol speelt bij cariës.", "Voeding speelt wel een rol, maar cariës is multifactorieel."),
        ("Omdat het dagboek alleen hoeveelheden registreert en geen tijdstippen.", "Je laat net tijdstip, soort en context noteren."),
        ("Omdat patiënten altijd meer opschrijven dan ze werkelijk eten.", "Ze geven eerder een mooier beeld; de vertekening gaat de andere kant op."),
        ("Omdat het dagboek alleen bij volwassenen gebruikt mag worden.", "Het is net zinvol bij jonge kinderen met cariësactiviteit.")],
       S_DB, B_DB, ["voedingsanamnese"]),
])

# misvattingen
mis("bmi-risico", "Een slank, sportief kind heeft een laag cariësrisico.",
    "Het cariësrisico zie je niet aan het BMI of een gezond uiterlijk: een sportief kind kan veel sportdrank en tussendoortjes nemen.",
    "Vraag altijd naar het eet- en drinkpatroon.", "pm8-inleiding", "H8 · Inleiding", ["voedingsanamnese"])
mis("dagboek-waarheid", "Een voedingsdagboek geeft een getrouw beeld van wat de patiënt normaal eet.",
    "Patiënten passen hun gedrag aan zodra ze geobserveerd worden (Hawthorne-effect); wat in het dagboek staat, is zelden 100% de werkelijkheid.",
    "Het invullen zelf maakt ook bewust.", S_AN, B_AN, ["voedingsanamnese"])
mis("hoeveelheden-noteren", "Bij een voedingsanamnese focus je op de exacte hoeveelheden suiker.",
    "Focus op frequentie en tijdstip; hoeveelheden worden toch niet nauwkeurig opgegeven.",
    "Frequentie weegt zwaarder dan hoeveelheid.", S_AN, B_AN, ["voedingsanamnese"])
mis("snoep-beperken", "Om cariës te controleren volstaat het om snoep te beperken.",
    "Suiker zit verborgen in ontbijtgranen, chips, ketchup en verpakt brood; 'geen suiker toegevoegd' betekent vaak nog natuurlijke suikers.",
    "Kijk naar het hele patroon.", "pm8-waarom-moet-tandarts-dit", "H8 · Waarom moet de tandarts dit kennen?", ["zoetstoffen"])
mis("suikervrij-label", "'Suikervrij' op het etiket betekent dat het product niet cariogeen kan zijn.",
    "'Suikervrij' betekent vrij van sucrose, niet vrij van fermenteerbare suikervervangers zoals maltodextrine of FOS.",
    "Lees altijd het etiket.", S_SV, B_SV, ["zoetstoffen", "maltodextrine"])
mis("maltodextrine-veilig", "Maltodextrine is een veilige suikervervanger omdat het geen sucrose is.",
    "Glucosepolymeren zijn potentieel cariogeen: korte ketens zijn direct fermenteerbaar, lange worden door speekselamylase afgebroken. Behandel ze als vrije suikers.",
    "Ze zitten in sportdranken, energiesupplementen en babyvoeding.", S_SV, "H8 · Glucosepolymeren (maltodextrine)", ["maltodextrine"])
mis("fos-darm-tand", "Fructo-oligosachariden zijn goed voor de darm, dus ook voor de tanden.",
    "FOS zijn prebiotisch maar experimenteel even cariogeen als sucrose.",
    "Wat goed is voor de darm, is niet automatisch goed voor de tanden.", S_SV, "H8 · IMO's, sucromalt en FOS", ["maltodextrine", "prebiotica-probiotica"])
mis("energiesupplement", "Een energiesupplement dat de pediater voorschreef, heeft geen invloed op de tanden.",
    "Zulke supplementen zitten vol glucosepolymeren en kunnen de cariësactiviteit verhogen; de indicatie kan terecht zijn, maar bespreek de mondzorg.",
    "Hetzelfde geldt voor pre-workoutproducten.", S_SV, "H8 · Glucosepolymeren (maltodextrine)", ["maltodextrine"])
mis("intens-zoet-veilig-drank", "Een frisdrank met een intense zoetstof is volledig onschadelijk voor de tanden.",
    "De zoetstof is niet-cariogeen, maar de drank blijft even erosief door het zuur: cola zero is even erosief als gewone cola.",
    "Erosie gaat over zuur, niet over suiker.", S_NC, "H8 · Intense zoetstoffen en stevia", ["zoetstoffen", "erosie"])
mis("polyolen-baby", "Xylitol- of sorbitolsnoepjes zijn een goed tussendoortje voor een peuter van 2 jaar.",
    "Polyolen worden niet aanbevolen onder 3 jaar, wegens osmotische diarree en winderigheid.",
    "Ook geen kauwgom onder 3 jaar.", S_NC, "H8 · Polyolen (suikeralcoholen)", ["polyolen"])
mis("sorbitol-xylitol-gelijk", "Sorbitol en xylitol werken op dezelfde manier: beide zijn gewoon niet fermenteerbaar.",
    "Sorbitol wordt traag gefermenteerd via induceerbare enzymen; xylitol wordt niet gefermenteerd en remt S. mutans bovendien actief.",
    "Daarom is xylitol 'de ster'.", S_NC, "H8 · Sorbitol en xylitol", ["polyolen", "xylitol"])
mis("xylitol-tandpasta", "Een tandpasta met xylitol levert voldoende xylitol voor een cariëswerend effect.",
    "In tandpasta is de dosis te laag; daarvoor is kauwgom met een hoog xylitolgehalte nodig (4–10 g per dag).",
    "Het meeste bewijs is er voor kauwgom.", S_NC, "H8 · Xylitol: de ster", ["xylitol"])
mis("kauwgom-polyol", "Het effect van suikervrije kauwgom komt volledig van de polyol.",
    "Een groot deel komt van het kauwen en de speekselstimulatie: placebokauwgom zonder polyol gaf vaak een vergelijkbare cariësreductie (chew effect).",
    "Xylitol is een extra factor bovenop het kauwen.", S_KG, B_KG, ["kauwgom"])
mis("kauwgom-voor-maaltijd", "Suikervrije kauwgom kauw je best vóór de maaltijd.",
    "Best na een maaltijdmoment, 3–5× per dag, bij hoogrisicopatiënten.",
    "Dan helpt de speekselstimulatie het zuur te neutraliseren.", S_KG, B_KG, ["kauwgom"])
mis("probiotica-aanraden", "Probiotica zijn een bewezen middel om cariës te voorkomen.",
    "Er is onvoldoende bewijs: probiotica koloniseren de mond niet blijvend en kunnen zelf acidogeen zijn.",
    "Mogelijk gunstig, geen vervanging voor fluoride en plaquecontrole.", S_PR, B_PR, ["prebiotica-probiotica"])
mis("probiotica-kolonisatie", "Na een kuur probiotica blijven de goede bacteriën blijvend in de plaque.",
    "Na een korte inname koloniseren probiotica de mond niet en verdwijnen ze zodra je stopt.",
    "Daarom gebruikt de prof eerst CHX om de bestaande flora te onderdrukken, als hij ze al inzet.", S_PR, B_PR, ["prebiotica-probiotica"])
mis("vegan-melk", "Plantaardige 'melk' is even tandvriendelijk als koemelk.",
    "Plantaardige drinks missen calcium, fosfaat en caseïne en bevatten soms toegevoegde suikers: niet automatisch tandvriendelijk, lees het etiket.",
    "Koemelk is niet-cariogeen.", "pm8-zuivel-melk-borstvoeding-plantaardige", "H8 · Zuivel: melk, borstvoeding en plantaardige melk", ["beschermende-voeding", "sojamelk"])
mis("polyfenolen-bewezen", "Polyfenolen uit thee en cacao zijn klinisch bewezen cariëswerend.",
    "Er is geen harde klinische evidentie dat plantaardige factoren (fytaten, polyfenolen) op zichzelf cariës controleren.",
    "Wees voorzichtig met gezondheidsclaims.", "pm8-plantaardige-factoren", "H8 · Plantaardige factoren", ["beschermende-voeding"])
mis("alle-suiker-bannen", "Het doel van voedingsadvies is alle suikers uit de voeding te bannen.",
    "Het doel is een evenwichtige voeding op vaste tijdstippen met beperkte snackmomenten, met haalbare kleine stappen.",
    "Geen lijstjes 'goed' en 'slecht', maar voedingspatronen.", "pm8-anamnese-naar-individueel-plan", "H8 · Van anamnese naar een individueel plan", ["voedingsadvies"])
mis("sportdrank-kind", "Een kind van 10 heeft bij de voetbaltraining best een sportdrank nodig.",
    "Een kind van 10 heeft geen sportdrank nodig; water volstaat.",
    "500 ml sportdrank is een suiker- en zuurmoment.", "pm8-casus-tienjarige-voetballer", "H8 · Casus: de tienjarige voetballer", ["voedingsadvies"])

# stellingen
stel("hawthorne", "Het Hawthorne-effect betekent dat patiënten hun gedrag aanpassen omdat ze weten dat ze geobserveerd worden.", True,
     "Daarom is een dagboek zelden 100% de werkelijkheid.", S_AN, B_AN, ["voedingsanamnese"])
stel("dagboek-weekend", "Een meerdaags voedingsdagboek bevat best een weekenddag.", True, "3–4 dagen, prospectief.", S_AN, B_AN, ["voedingsanamnese"])
stel("dagboek-wanneer", "Een uitgebreid voedingsdagboek is zinvol bij een jong kind met cariësactiviteit en bij de start van een periode met verhoogd risico (bv. een beugel).", True,
     "Ook bij stijgende cariësactiviteit of nieuwe erosie.", "pm8-wanneer-vraag-je-naar", "H8 · Wanneer vraag je naar voeding?", ["voedingsanamnese"])
stel("moment-zwaar", "In het scoresysteem voor het cariogene potentieel telt een product tussen de maaltijden vijf keer zo zwaar als bij de hoofdmaaltijd.", True,
     "Bij een maaltijd is de speekselstroom hoog.", S_DB, B_DB, ["voedingsanamnese"])
stel("sipping", "Een uur lang om de vijf minuten van een cola nippen geeft een uur lang herhaalde zuuraanvallen.", True,
     "Sipping.", S_DB, B_DB, ["voedingsanamnese", "suikerfrequentie"])
stel("astmapuf", "Een astmapuf kan door zijn zuurheid cariës en erosie in de hand werken.", True,
     "Medicatie hoort in de anamnese.", "pm8-wanneer-vraag-je-naar", "H8 · Wanneer vraag je naar voeding?", ["voedingsanamnese"])
stel("yoghurt-poetsen", "Na natuuryoghurt of melk mag je meteen poetsen; na iets zuurs wacht je een halfuur tot een uur.", True,
     "Melk en yoghurt zijn niet zuur en brengen calcium en fosfaat aan.", "pm8-casus-tienjarige-voetballer", "H8 · Casus: de tienjarige voetballer", ["voedingsadvies"])
stel("imo-onder-5", "Isomalto-oligosachariden zijn minder acidogeen dan sucrose, maar de plaque-pH kan toch onder 5,0 zakken.", True,
     "α1-6-bindingen, minder gevoelig voor amylase.", S_SV, "H8 · IMO's, sucromalt en FOS", ["maltodextrine"])
stel("tagatose", "Tagatose en trehalose worden beschouwd als laag of niet-cariogeen.", True,
     "Niet volledig risicovrij, maar veel gunstiger dan sucrose.", S_SV, "H8 · Waarschijnlijk laag of niet-cariogene suikers", ["maltodextrine"])
stel("stevia-veilig", "Sucralose en stevia zijn volgens studies veilig voor de tanden.", True,
     "Intense zoetstoffen worden niet tot zuur gemetaboliseerd.", S_NC, "H8 · Intense zoetstoffen en stevia", ["zoetstoffen"])
stel("polyolen-2kcal", "Polyolen leveren gemiddeld 2 kcal/g, tegenover 4 kcal/g voor suiker.", True,
     "Daarom ook interessant voor diabetici.", S_NC, "H8 · Polyolen (suikeralcoholen)", ["polyolen"])
stel("sorbitol-5-7", "Na sorbitol zakt de plaque-pH zelden onder 5,7.", True, "Laag cariogeen.", S_NC, "H8 · Sorbitol: traag fermenteerbaar, meestal veilig", ["polyolen"])
stel("turku", "In de Turku-studie gaf een bijna volledige vervanging van sucrose door xylitol nagenoeg geen nieuwe cariës.", True,
     "0 nieuwe DMFS tegenover 7,2 bij sucrose.", S_NC, "H8 · Xylitol: de ster", ["xylitol"])
stel("xylitol-moeder", "Moeders die xylitolkauwgom gebruikten, gaven minder mutans-streptokokken door aan hun kind.", True,
     "De eerste cariëslaesies van de kinderen kwamen later.", S_NC, "H8 · Xylitol: de ster", ["xylitol", "transmissie"])
stel("kaas-anticariogeen", "Kaas is anticariogeen door sterke speekselstimulatie en meer calcium en fosfaat in de plaque.", True,
     "5 g kaas per dag na het ontbijt gaf minder cariës.", S_KA, B_KA, ["beschermende-voeding"])
stel("cpp-nanoclusters", "Caseïnofosfopeptiden vormen nanoclusters met amorf calciumfosfaat, die een reservoir van calcium en fosfaat aan het tandoppervlak vormen.", True,
     "Het milieu blijft gesupersatureerd ten opzichte van glazuur.", S_KA, B_KA, ["beschermende-voeding", "cpp-acp-caseine"])
stel("borstvoeding-epi", "Epidemiologisch gaat borstvoeding samen met minder cariës, ondanks het hogere lactosegehalte.", True,
     "Waarschijnlijk mee door sociaal-economische factoren en minder suikergebruik.", "pm8-zuivel-melk-borstvoeding-plantaardige", "H8 · Zuivel: melk, borstvoeding en plantaardige melk", ["borstvoeding"])
stel("vezels-speeksel", "Vezelrijke, kauwintensieve voeding verhoogt de speekselstroom en wordt daarom aangemoedigd.", True,
     "Hoop of hype: dat deel is wel nuttig.", "pm8-hoop-of-hype", "H8 · Hoop of hype?", ["beschermende-voeding"])
stel("kauwgom-40", "Suikervrije kauwgom met xylitol of sorbitol gaf tot 40% minder cariës dan geen kauwgom.", True,
     "Deels door het kauwen zelf.", S_KG, B_KG, ["kauwgom"])
stel("kauwgom-kaak", "Bij een kauwgomadvies let je ook op overbelasting van de kaakgewrichten.", True, "Langdurig kauwen.", S_KG, B_KG, ["kauwgom"])
stel("ontbijt-caries", "Kinderen die vaak niet ontbijten, hebben meer cariës en een hogere kans op overgewicht.", True,
     "Common risk factor approach.", "pm8-structuur-levensstijl", "H8 · Structuur van de levensstijl", ["voedingsadvies", "common-risk-factor"])
stel("tussendoortjes-2", "Het advies is 3 hoofdmaaltijden en hoogstens 2 tussendoortjes.", True,
     "Het glazuur krijgt zo herstelperiodes.", "pm8-structuur-levensstijl", "H8 · Structuur van de levensstijl", ["voedingsadvies"])
stel("dietist", "Bij complexe voedingsproblemen verwijst de tandarts door naar een diëtist.", True,
     "Bv. samenwerking met diëtist en endocrinoloog bij diabetes.", "pm8-anamnese-naar-individueel-plan", "H8 · Van anamnese naar een individueel plan", ["voedingsadvies"])

# ketens
ket("voedingsplan", "Van voedingsanamnese naar een plan", "pm8-anamnese-naar-individueel-plan", "H8 · Van anamnese naar een individueel plan", ["voedingsadvies", "voedingsanamnese"], [
    stap("Open vraag naar een gewone dag, niet-veroordelend"),
    stap("Tel suiker- en zuurmomenten; let op avond, nacht en sipping"),
    stap("Begrijp waarom de patiënt iets eet (honger, verveling, stress, gemak)"),
    stap("Stel haalbare, individuele alternatieven voor in kleine stappen"),
    stap("Bespreek ook fluoridetandpasta en de andere preventie; verwijs zo nodig naar een diëtist"),
], [og("Je gebruikt veroordelende taal", "maakt de patiënt zijn verhaal mooier", "Niet-veroordelend vragen."),
    og("Je vraagt alles in één keer te veranderen", "is de verandering zelden haalbaar", "Kleine stappen.")])
ket("xylitol-mechanisme", "Hoe xylitol S. mutans remt", S_NC, "H8 · Xylitol: de ster", ["xylitol"], [
    stap("S. mutans neemt xylitol op"),
    stap("Het wordt gefosforyleerd tot xylitol-5-fosfaat, dat de bacterie niet verder kan gebruiken"),
    stap("Xylitol-5-fosfaat stapelt zich intracellulair op en de bacterie verspilt energie"),
    stap("Bacteriostatisch effect: minder S. mutans, minder zuur"),
], [og("Een moeder kauwt dagelijks xylitolkauwgom", "draagt ze minder mutans-streptokokken over aan haar kind", "Verticale transmissie daalt.")])

# oefeningen
oef("zoetstoffen-sorteer", "sorteer", "Hoe cariogeen is deze zoetstof?", "Sorteer naar cariogeniciteit.", S_OV, B_OV, ["zoetstoffen"],
    ["Cariogeen", "Laag of niet-cariogeen"], [
        item("Maltodextrine", "Cariogeen", "Glucosepolymeer; behandel als vrije suiker.", S_SV, B_SV),
        item("Fructo-oligosachariden (FOS)", "Cariogeen", "Experimenteel even cariogeen als sucrose.", S_SV, B_SV),
        item("Glucosestroop", "Cariogeen", "Glucosepolymeer.", S_SV, B_SV),
        item("Sucrose", "Cariogeen", "Disacharide.", S_OV, B_OV),
        item("Xylitol", "Laag of niet-cariogeen", "Niet gefermenteerd.", S_NC, B_NC),
        item("Sorbitol", "Laag of niet-cariogeen", "Traag gefermenteerd.", S_NC, B_NC),
        item("Stevia", "Laag of niet-cariogeen", "Intense zoetstof.", S_NC, B_NC),
        item("Tagatose", "Laag of niet-cariogeen", "Lijkt op galactose; niet-cariogeen beschouwd.", S_SV, B_SV),
        item("Inuline", "Laag of niet-cariogeen", "Bulking agent: alleen volume.", S_OV, B_OV),
    ], mc_=[
        mc("oef:zoetstoffen-sorteer.mc1",
           "Een sportdrank met het label 'suikervrij' bevat maltodextrine. Hoe beoordeel je die voor de tanden?",
           "Als potentieel cariogeen: behandel maltodextrine in je advies zoals vrije suiker.",
           [("Als veilig, want er zit geen sucrose in.", "Suikervrij betekent alleen vrij van sucrose."),
            ("Als niet-cariogeen, want maltodextrine is een polyol.", "Maltodextrine is een glucosepolymeer, geen polyol."),
            ("Als bacteriostatisch tegen S. mutans, zoals xylitol.", "Maltodextrine wordt net gefermenteerd."),
            ("Als enkel een bulking agent zonder invloed op de plaque-pH.", "Bulking agents zijn bv. inuline en polydextrose.")],
           S_SV, "H8 · Glucosepolymeren (maltodextrine)", ["maltodextrine"]),
    ])

# begrippen
el("mga", "MondGezondheidsAnamnese (MGA)", "Anamnese van de mondgezondheid waarvan de voedingsanamnese een vast onderdeel is, bij kinderen en volwassenen.",
   "pm8-wanneer-vraag-je-naar", "H8 · Wanneer vraag je naar voeding?", ["voedingsanamnese"])
el("24-uursrecall", "24-uursrecall", "Retrospectieve voedingsanamnese waarbij de patiënt ter plaatse noteert wat hij gisteren at en dronk; snelle indruk.",
   S_AN, B_AN, ["voedingsanamnese"], familie="fam:anamnesemethoden")
el("hawthorne", "Hawthorne-effect", "Mensen passen hun gedrag aan zodra ze weten dat ze geobserveerd worden; daardoor geeft een voedingsdagboek zelden de volledige werkelijkheid.",
   S_AN, B_AN, ["voedingsanamnese"])
el("sipping", "Sipping", "Langdurig nippen aan een (suiker- of zuurhoudende) drank, wat herhaalde zuuraanvallen geeft.",
   S_DB, B_DB, ["voedingsanamnese"])
el("bulking-agent", "Bulking agent", "Niet-cariogene koolhydraatstof die alleen volume geeft (bv. inuline, polydextrose).",
   S_OV, B_OV, ["zoetstoffen"], familie="fam:zoetstofgroepen")
el("prebiotica", "Prebiotica", "Stoffen (vaak oligosachariden) die goede darmbacteriën voeden; niet automatisch goed voor de tanden omdat dezelfde bacteriën in de plaque zuur kunnen maken.",
   S_SV, B_SV, ["prebiotica-probiotica"], familie="fam:prebio-probio", lijktOp=["Probiotica"], z2=True)
el("probiotica", "Probiotica", "Levende goede bacteriën via de voeding om de plaque minder virulent te maken; koloniseren de mond niet blijvend, onvoldoende bewijs voor cariëspreventie.",
   S_PR, B_PR, ["prebiotica-probiotica"], familie="fam:prebio-probio", lijktOp=["Prebiotica"], z2=True)
el("maltodextrine", "Maltodextrine (glucosepolymeren)", "Mengsel van mono- tot oligosachariden en dextrines uit zure hydrolyse van zetmeel; korte ketens direct fermenteerbaar, lange na amylase. Potentieel cariogeen: behandel als vrije suiker.",
   S_SV, "H8 · Glucosepolymeren (maltodextrine); Z2 deel B", ["maltodextrine"], z2=True)
el("fos", "Fructo-oligosachariden (FOS)", "Prebiotische oligosachariden, goed voor de darm maar experimenteel even cariogeen als sucrose; zitten vaak in 'suikervrije' producten.",
   S_SV, "H8 · IMO's, sucromalt en FOS", ["maltodextrine"])
el("intense-zoetstof", "Intense zoetstof", "Niet-calorische zoetstof die 30–3000× zoeter is dan sucrose (aspartaam, acesulfaam-K, cyclamaat, saccharine, stevia); niet tot zuur gemetaboliseerd, dus niet-cariogeen.",
   S_NC, B_NC, ["zoetstoffen"], familie="fam:zoetstofgroepen", lijktOp=["Bulkzoetstof"])
el("bulkzoetstof", "Bulkzoetstof", "Calorische zoetstof (± 2 kcal/g), vooral suikeralcoholen, die zoetheid én bulk geeft; laag tot niet-cariogeen.",
   S_NC, B_NC, ["polyolen"], familie="fam:zoetstofgroepen", lijktOp=["Intense zoetstof"])
el("stevia", "Stevia", "Natuurlijke intense zoetstof (steviolglycosiden uit Stevia rebaudiana); niet-calorisch en veilig voor de tanden.",
   S_NC, "H8 · Intense zoetstoffen en stevia; Z2 deel B", ["zoetstoffen"], z2=True)
el("cyclamaat", "Cyclamaat", "Synthetische intense zoetstof, niet-calorisch en niet-cariogeen.",
   S_NC, "H8 · Intense zoetstoffen en stevia; Z2 deel B", ["zoetstoffen"], z2=True)
el("aspartaam", "Aspartaam", "Synthetische intense zoetstof (bv. in light-frisdrank); bij afbraak ontstaat fenylalanine, gevaarlijk bij fenylketonurie, vandaar de verplichte vermelding 'bron van fenylalanine'.",
   S_NC, "H8 · Intense zoetstoffen en stevia", ["zoetstoffen"])
el("polyolen", "Polyolen (suikeralcoholen)", "Bulkzoetstoffen zoals sorbitol, xylitol, mannitol, maltitol en isomalt; ± 2 kcal/g, laag tot niet-cariogeen; osmotische diarree bij hoge dosis, niet onder 3 jaar.",
   S_NC, "H8 · Polyolen (suikeralcoholen)", ["polyolen"])
el("sorbitol", "Sorbitol", "Suikeralcohol met zes koolstofatomen die door plaquebacteriën traag gefermenteerd wordt via induceerbare enzymen; de pH zakt zelden onder 5,7: laag cariogeen.",
   S_NC, "H8 · Sorbitol: traag fermenteerbaar, meestal veilig", ["polyolen"], familie="fam:sorbitol-xylitol", lijktOp=["Xylitol"])
el("xylitol", "Xylitol", "Suikeralcohol met vijf koolstofatomen uit hout, niet gefermenteerd; in S. mutans stapelt xylitol-5-fosfaat op (bacteriostatisch). Kauwgom 4–10 g/dag over 3–5 momenten; laxerend boven ± 40 g.",
   S_NC, "H8 · Xylitol: de ster; Z2 deel B", ["xylitol"], familie="fam:sorbitol-xylitol", lijktOp=["Sorbitol"], z2=True)
el("chew-effect", "Chew effect tegenover polyol effect", "Een groot deel van de cariësreductie door suikervrije kauwgom komt van het kauwen en de speekselstimulatie (chew effect); de polyol (vooral xylitol) is een extra factor.",
   S_KG, B_KG, ["kauwgom"])
el("fytaten", "Fytaten en polyfenolen", "Plantaardige stoffen die zich aan het glazuur zouden binden (fytaten) of antimicrobieel zouden werken (polyfenolen); geen harde klinische evidentie.",
   "pm8-plantaardige-factoren", "H8 · Plantaardige factoren", ["beschermende-voeding"])

# ingrediënten
ing("xylitol", "Xylitol", "zoetstof", "Niet-fermenteerbare polyol die S. mutans remt.", ["hoog cariësrisico", "moeder met hoog risico (transmissie)"],
    ["kinderen onder 3 jaar", "hoge dosis (> ± 40 g: laxerend)"], S_NC, "H8 · Xylitol: de ster", ["xylitol"], opmerking="In tandpasta te lage dosis; kauwgom 4–10 g/dag.")
ing("sorbitol", "Sorbitol", "zoetstof", "Traag fermenteerbare polyol; ook humectans in tandpasta.", ["suikervervanger in kauwgom en medicatie"],
    ["kinderen onder 3 jaar", "hoge dosis (± 50 g: diarree)"], S_NC, "H8 · Sorbitol: traag fermenteerbaar, meestal veilig", ["polyolen"])
ing("maltodextrine", "Maltodextrine", "suikervervanger", "Glucosepolymeer dat energie levert; potentieel cariogeen.", [],
    ["hoog cariësrisico (behandel als vrije suiker)"], S_SV, "H8 · Glucosepolymeren (maltodextrine)", ["maltodextrine"])
ing("stevia", "Stevia (steviolglycosiden)", "zoetstof", "Niet-calorische intense zoetstof, niet-cariogeen.", ["suikervervanging, diabetes"], [], S_NC, "H8 · Intense zoetstoffen en stevia", ["zoetstoffen"])
ing("aspartaam", "Aspartaam", "zoetstof", "Niet-calorische intense zoetstof, niet-cariogeen.", ["suikervervanging"], ["fenylketonurie"], S_NC, "H8 · Intense zoetstoffen en stevia", ["zoetstoffen"])
