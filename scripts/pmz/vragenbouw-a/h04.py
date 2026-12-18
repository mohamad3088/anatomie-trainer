from common import *

con("biofilmvorming", "Biofilmvorming en pellikel", "PM4")
con("biofilm-eigenschappen", "Plaque als biofilm: eigenschappen en gevolgen", "PM4")
con("dualistische-biofilm", "Dualistische biofilm en kolonisatieresistentie", "PM4")
con("climax-community", "Climax community", "PM4")
con("transmissie", "Verticale en horizontale transmissie", "PM4")
con("window-of-infectivity", "Window of infectivity", "PM4")
con("ecologische-cariesbestrijding", "Ecologische plaquehypothese en ecologische cariësbestrijding", "PM4")
con("stephan-curve", "Stephan-curve en kritische pH", "PM4")
con("speeksel", "Speeksel: samenstelling, functies, buffer", "PM4")
con("speekseltests", "Speeksel meten in de praktijk", "PM4")
con("xerostomie", "Hyposialie, xerostomie en gevolgen", "PM4")

S_FAS = "pm4-fasen-biofilmvorming"; B_FAS = "H4 · De fasen van biofilmvorming"
S_PEL = "pm4-verworven-pellikel-fundament"; B_PEL = "H4 · De verworven pellikel: het fundament"

fam("pellikel-biofilm-microbioom", "Pellikel, biofilm of oraal microbioom?", "pm4-dentale-biofilm-is-niet", "H4 · De dentale biofilm is niet hetzelfde als het orale microbioom",
    ["biofilmvorming"], [
    lid("Verworven pellikel", S_PEL, B_PEL, "Dun, celvrij laagje speekseleiwitten (statherine, histatines, PRP's, mucinen) dat binnen minuten na het poetsen op het glazuur ontstaat.",
        "Bevat geen cellen; beschermt tegen zuren én is de hechtingsbasis voor de pioniers."),
    lid("Dentale biofilm (tandplaque)", "pm4-hoe-bouwen-bacterien-stad", "H4 · Hoe bouwen bacteriën een stad? De biofilm",
        "Gestructureerde gemeenschap van micro-organismen vastgehecht op een oppervlak, ingebed in een extracellulaire polymere matrix.",
        "Specifiek op tanden en harde oppervlakken; direct betrokken bij cariës en parodontitis."),
    lid("Oraal microbioom", "pm4-wie-woont-er-je", "H4 · Wie woont er in je mond? Het microbioom",
        "Alle micro-organismen in de mond (virussen, bacteriën, archaea, fungi, protozoa) op tanden, tong, mucosa, speeksel en pockets.",
        "Breder dan de biofilm: de biofilm is er een onderdeel van."),
], paren=[verschil("Verworven pellikel", "Dentale biofilm (tandplaque)", "De pellikel is een celvrij eiwitfilmpje uit speeksel; de biofilm is een bacteriële gemeenschap die op die pellikel hecht.")],
 mc_=[
    mc("fam:pellikel-biofilm-microbioom.mc1",
       "Welke uitspraak over de verworven pellikel is juist?",
       "Ze is celvrij en vormt de receptoren waaraan de pioniersbacteriën met hun adhesines hechten.",
       [("Ze bestaat uit de eerste laag pioniersbacteriën op het glazuur.", "De pellikel bevat geen cellen; de pioniers hechten erop."),
        ("Ze ontstaat pas enkele dagen na het poetsen.", "Ze vormt zich binnen enkele minuten na het poetsen."),
        ("Ze bevordert erosie doordat ze zuren vasthoudt.", "Ze is net een diffusiebarrière tegen zuren en houdt calcium en fosfaat vast."),
        ("Ze is hetzelfde als het orale microbioom.", "Het microbioom is het geheel van micro-organismen; de pellikel is een eiwitfilmpje.")],
       S_PEL, B_PEL, ["biofilmvorming"]),
])

fam("transmissie", "Verticale of horizontale transmissie?", "pm4-overdracht-verticaal-horizontaal", "H4 · Overdracht: verticaal en horizontaal", ["transmissie"], [
    lid("Verticale transmissie", "pm4-overdracht-verticaal-horizontaal", "H4 · Overdracht: verticaal en horizontaal",
        "Overdracht van orale bacteriën (S. mutans) van ouder (moeder, verzorger) naar kind via speeksel.",
        "Van generatie naar generatie: speen aflikken, lepel delen.",
        indicatie="Preventie bij de ouders: eigen cariës behandelen, bacteriële lading verlagen, speekselcontact vermijden."),
    lid("Horizontale transmissie", "pm4-overdracht-verticaal-horizontaal", "H4 · Overdracht: verticaal en horizontaal",
        "Overdracht tussen leeftijdsgenoten: broers en zussen, kinderopvang (en partners).",
        "Binnen dezelfde generatie."),
], mc_=[
    mc("fam:transmissie.mc1",
       "Een kind wordt in de crèche gekoloniseerd met S. mutans van een ander kind. Hoe noem je deze overdracht?",
       "Horizontale transmissie",
       [("Verticale transmissie", "Verticaal is van ouder of verzorger naar kind."),
        ("Kolonisatieresistentie", "Dat is net de bescherming van de residente flora tegen nieuwe kolonisatie."),
        ("Co-aggregatie", "Dat is het hechten van bacteriën aan andere bacteriën in de biofilm."),
        ("Dispersie", "Dat is het loslaten van bacteriën uit een rijpe biofilm.")],
       "pm4-overdracht-verticaal-horizontaal", "H4 · Overdracht: verticaal en horizontaal", ["transmissie"]),
])

fam("speeksel-droog", "Hyposialie, asialie of xerostomie?", "pm4-terminologie", "H4 · Terminologie", ["xerostomie"], [
    lid("Hyposialie", "pm4-terminologie", "H4 · Terminologie", "Een objectief gemeten tekort aan speeksel, onder de referentiewaarden.",
        "Objectief: gemeten (bv. < 0,1 ml/min in rust)."),
    lid("Asialie", "pm4-terminologie", "H4 · Terminologie", "De extreemste vorm: er is helemaal geen speeksel te verzamelen.", "Geen speeksel."),
    lid("Xerostomie", "pm4-terminologie", "H4 · Terminologie", "Het subjectieve gevoel van een droge mond.",
        "Subjectief: gevoeld; kan bestaan zonder meetbare hyposialie en omgekeerd."),
], mc_=[
    mc("fam:speeksel-droog.mc1",
       "Een patiënt klaagt over een droge mond, maar zijn gemeten speekselvloed ligt binnen de normale waarden. Welk begrip past?",
       "Xerostomie zonder hyposialie",
       [("Hyposialie zonder xerostomie", "Hyposialie is een gemeten tekort; dat is hier niet het geval."),
        ("Asialie", "Asialie betekent dat er helemaal geen speeksel te verzamelen is."),
        ("Hyposialie, want de klacht volstaat voor de diagnose", "Hyposialie vraagt een objectieve meting onder de referentiewaarden."),
        ("Dit is onmogelijk: xerostomie gaat altijd samen met hyposialie", "Iemand kan xerostomie hebben zonder meetbare hyposialie, en omgekeerd.")],
       "pm4-terminologie", "H4 · Terminologie", ["xerostomie"]),
])

fam("buffersystemen", "Welk buffersysteem van speeksel?", "pm4-jobs-onderhoudsdienst", "H4 · De jobs van de onderhoudsdienst (buffering)", ["speeksel"], [
    lid("Bicarbonaat (HCO₃⁻)", "pm4-jobs-onderhoudsdienst", "H4 · Buffering", "Buffer gevormd in de klieren, vooral bij stimulatie; actief tussen pH 5 en 7.",
        "De belangrijkste: ±50% van de buffercapaciteit in rust, ±90% na stimulatie."),
    lid("Fosfaat", "pm4-jobs-onderhoudsdienst", "H4 · Buffering", "Buffer vooral in ongestimuleerd rustspeeksel; actief tussen pH 6 en 8.",
        "Rustspeeksel."),
    lid("Eiwitten", "pm4-jobs-onderhoudsdienst", "H4 · Buffering", "Buffer bij lage pH (< 5).",
        "Gering in speeksel, maar belangrijk in de pellikel en biofilm waar ze geconcentreerd zijn."),
], mc_=[
    mc("fam:buffersystemen.mc1",
       "Waarom helpt kauwgom na de maaltijd de plaque-pH sneller te herstellen?",
       "Kauwen stimuleert de parotis, die bicarbonaatrijk speeksel levert.",
       [("Kauwgom bevat zelf een sterke fosfaatbuffer.", "Het effect komt van het gestimuleerde speeksel, niet van een buffer in de kauwgom."),
        ("Gestimuleerd speeksel bevat vooral meer eiwitbuffers.", "Bij stimulatie neemt vooral bicarbonaat toe (±90% van de buffercapaciteit)."),
        ("Kauwen verlaagt de kritische pH van het glazuur.", "De kritische pH is een eigenschap van het glazuur; kauwen verandert ze niet."),
        ("Kauwen stimuleert vooral de sublinguale klier, die mukeus speeksel maakt.", "Bij kauwen domineert de parotis (sereus speeksel).")],
       "pm4-jobs-onderhoudsdienst", "H4 · Buffering", ["speeksel"]),
])

fam("speekselafweer", "Welk afweerbestanddeel van speeksel?", "pm4-jobs-onderhoudsdienst", "H4 · Verdediging (antimicrobieel)", ["speeksel"], [
    lid("Lysozym", "pm4-jobs-onderhoudsdienst", "H4 · Verdediging", "Vernietigt de bacteriële celwand (muramidase) en activeert autolysines.", "Celwand; vooral grampositieven en candida."),
    lid("Lactoferrine", "pm4-jobs-onderhoudsdienst", "H4 · Verdediging", "Glycoproteïne dat ijzer bindt.", "IJzer onttrekken: bacteriostatisch tot fungicide."),
    lid("Peroxidasesysteem", "pm4-jobs-onderhoudsdienst", "H4 · Verdediging", "Zet thiocyanaat en H₂O₂ om in hypothiocyaniet (OSCN⁻).",
        "Maakt een antibacterieel product én ruimt toxisch H₂O₂ op; minder zuur in de biofilm."),
    lid("Secretoir IgA", "pm4-jobs-onderhoudsdienst", "H4 · Verdediging", "Immunoglobuline gevormd in de speekselklieren.", "Specifiek: remt adhesie, aggregeert bacteriën."),
    lid("gp340 en mucines (agglutinines)", "pm4-jobs-onderhoudsdienst", "H4 · Verdediging", "Doen vrije bacteriën samenklonteren.", "Bacteriën worden weggespoeld en doorgeslikt."),
], mc_=[
    mc("fam:speekselafweer.mc1",
       "Welk speekselbestanddeel werkt antibacterieel door ijzer te binden?",
       "Lactoferrine",
       [("Lysozym", "Lysozym breekt de bacteriële celwand af."),
        ("Secretoir IgA", "sIgA remt specifiek de adhesie en aggregeert bacteriën."),
        ("Statherine", "Statherine bindt calcium en fosfaat en helpt de remineralisatie."),
        ("Amylase", "Amylase breekt zetmeel af.")],
       "pm4-jobs-onderhoudsdienst", "H4 · Verdediging (antimicrobieel)", ["speeksel"]),
])

# ---------------- misvattingen ----------------
mis("window-vast", "Er is een vast window of infectivity tussen 19 en 31 maanden; vóór de tanddoorbraak kan S. mutans zich niet vestigen.",
    "Caufield beschreef dat venster, maar nu weten we dat er geen vast venster is: S. mutans wordt soms al vóór de tanddoorbraak gevonden.",
    "De overdracht is bovendien zowel verticaal als horizontaal (Wan e.a., 2001).",
    "pm4-window-of-infectivity", "H4 · Window of infectivity", ["window-of-infectivity"])
mis("spoeling-volstaat", "Een goede mondspoeling kan de tandplaque verwijderen zonder te poetsen.",
    "Biofilm wordt vooral mechanisch verwijderd; chemische middelen zijn aanvullend, omdat een spoeling vooral de buitenkant van de biofilm raakt.",
    "De matrix, de structuur, de trage groei en de communicatie maken de biofilm tot 1000× resistenter.",
    "pm4-waarom-is-biofilm-zo", "H4 · Waarom is biofilm zo moeilijk te verwijderen?", ["biofilm-eigenschappen"])
mis("biofilm-altijd-slecht", "De biofilm is altijd schadelijk; het doel van preventie is een steriele mond.",
    "De biofilm is normaal en nuttig; ziekte ontstaat door een verstoord evenwicht. Preventie stuurt het milieu bij, ze roeit niet één bacterie uit.",
    "De residente flora geeft kolonisatieresistentie en de biofilm beschermt tegen erosie.",
    "pm4-dualistische-karakter-biofilm", "H4 · Het dualistische karakter van de biofilm", ["dualistische-biofilm"])
mis("plaque-is-caries", "Wie veel plaque heeft, krijgt onvermijdelijk veel cariës.",
    "Plaque op zich maakt geen cariës: bij weinig en zelden suiker, goede speekselvloed en buffer en fluoride blijft de biofilm in evenwicht.",
    "Cariës is multifactorieel; die plaque kan wel gingivitis geven.",
    "pm4-terug-naar-lucas", "H4 · Terug naar Lucas", ["multifactorieel"])
mis("mutans-enige", "S. mutans is de enige bacterie die cariës veroorzaakt.",
    "Er is niet één boosdoener: ook niet-mutans streptococcen, lactobacillen, Actinomyces, Bifidobacterium en Scardovia wiggsiae spelen mee.",
    "Cariës is een dysbiose: het milieu selecteert zuurproducerende en zuurtolerante flora.",
    "pm4-caries-dysbiose-geen-klassieke", "H4 · Cariës: een dysbiose, geen klassieke infectie", ["ecologische-cariesbestrijding"])
mis("biofilm-erosie-oorzaak", "Een dikke biofilm verhoogt het risico op erosie.",
    "Bij erosie beschermt de biofilm: het zuur moet een langere weg afleggen en losgeweekte mineralen blijven gevangen voor remineralisatie.",
    "Erosie zie je daarom vooral bij goede mondhygiëne en op plaatsen met weinig biofilm.",
    "pm4-rol-biofilm-erosie-hier", "H4 · Rol van de biofilm bij erosie: hier beschermt hij", ["dualistische-biofilm", "erosie"])
mis("kritische-ph-gelijk", "Worteldentine en glazuur lossen bij dezelfde pH op.",
    "De kritische pH van glazuur is ± 5,5, die van worteldentine ± 6,2–6,7: blootliggende wortels lossen al bij een kleine pH-daling op.",
    "Daarom zijn ouderen met blootliggende wortels (Maria) zo kwetsbaar.",
    "pm4-stephan-curve", "H4 · De Stephan-curve", ["stephan-curve"])
mis("speeksel-nacht", "'s Nachts maken de speekselklieren evenveel speeksel als overdag.",
    "Tijdens de slaap is er nauwelijks speekselproductie, dus suiker vlak voor het slapen of 's nachts houdt de pH lang laag.",
    "Daarom is de fles sap van Lucas 's nachts zo schadelijk.",
    "pm4-speekselklieren-secretie", "H4 · Speekselklieren en secretie", ["speeksel"])
mis("amylase-alleen-slecht", "Alfa-amylase in speeksel is alleen schadelijk voor de tanden, omdat het zetmeel fermenteerbaar maakt.",
    "Amylase heeft een dubbele rol: het knipt zetmeel in vergistbare suikers, maar helpt ook voedselresten opruimen.",
    "Bij het begrip alfa-amylase noem je beide kanten.",
    "pm4-jobs-onderhoudsdienst", "H4 · Smaak en vertering, en de dubbele rol van amylase", ["speeksel"])
mis("speekseltest-voorspelt", "Speekseltests voor S. mutans en lactobacillen voorspellen betrouwbaar het cariësrisico van een individu.",
    "Ze hebben een beperkte voorspellende waarde voor het individu en dienen vooral voor motivatie en opvolging.",
    "Zie ook H10 over cariësrisicosystemen.",
    "pm4-bacteriele-aanwezigheid", "H4 · Bacteriële aanwezigheid", ["speekseltests"])
mis("buffer-geel-goed", "Een bufferstrip die na 5 minuten geel blijft, wijst op een goed buffervermogen.",
    "Bij de klassieke bufferstrip betekent blauw een hoog buffervermogen en geel een laag.",
    "Het testveld bevat een zuur; goed speeksel neutraliseert het en de indicator slaat om naar blauw. Volg altijd de referentiekaart van de kit.",
    "pm4-buffervermogen", "H4 · Buffervermogen", ["speekseltests"])
mis("ziekteverwekkers-afwezig", "In een gezonde biofilm zijn de cariogene bacteriën afwezig; ze komen pas binnen als iemand cariës krijgt.",
    "De ziekteverwekkers zijn al in kleine aantallen in de gezonde biofilm aanwezig; een verandering in het milieu geeft hen een concurrentievoordeel.",
    "Dat is de kern van de ecologische plaquehypothese (dysbiose).",
    "pm4-wanneer-kantelt-evenwicht-ecologische", "H4 · De ecologische plaquehypothese", ["ecologische-cariesbestrijding"])

# ---------------- stellingen ----------------
stel("kolonisatieresistentie", "De residente flora beschermt tegen pathogenen door aanhechtingsplaatsen te bezetten, te concurreren voor voedingsstoffen en remstoffen zoals bacteriocines en H₂O₂ te maken.", True,
     "Dat is kolonisatieresistentie.", "pm4-is-normale-mondflora-nuttig", "H4 · Kolonisatieresistentie", ["dualistische-biofilm"])
stel("antibiotica-candida", "Langdurige breedspectrumantibiotica of agressieve antiseptica kunnen de kolonisatieresistentie verstoren en plaats maken voor candida.", True,
     "Daarom wil preventie de biofilm in evenwicht houden, niet steriliseren.", "pm4-is-normale-mondflora-nuttig", "H4 · Kolonisatieresistentie", ["dualistische-biofilm"])
stel("mond-steriel-geboorte", "Bij de geboorte is de mond steriel.", True, "Kolonisatie volgt kort daarna via voedsel, voorwerpen en vooral speeksel.",
     "pm4-kolonisatie-vanaf-geboorte", "H4 · Kolonisatie vanaf de geboorte", ["transmissie"])
stel("mutans-harde-oppervlakken", "S. mutans koloniseert vooral vanaf de doorbraak van de eerste tanden, omdat het niet-afschilferende harde oppervlakken nodig heeft.", True,
     "Slijmvliezen schilferen af; de tong is een uitzondering door haar crypten.", "pm4-kolonisatie-vanaf-geboorte", "H4 · Kolonisatie vanaf de geboorte", ["transmissie"])
stel("vroeg-mutans-meer-caries", "Hoe vroeger S. mutans zich vestigt, hoe groter het cariësrisico op jonge leeftijd.", True,
     "Kinderen gekoloniseerd vóór 2 jaar hadden op 4 jaar veel hogere dfs-scores.", "pm4-window-of-infectivity", "H4 · Window of infectivity", ["window-of-infectivity"])
stel("climax-stabiel", "Een climax community herstelt zich na kleine omgevingsveranderingen snel, maar kan bij frequente koolhydraatconsumptie langdurig verstoord raken.", True,
     "Dynamisch maar stabiel evenwicht.", "pm4-climax-community", "H4 · De climax community", ["climax-community"])
stel("coaggregatie-reversibel", "Co-aggregatie hoort bij de reversibele beginfase van de biofilmvorming.", False,
     "Co-aggregatie gebeurt tijdens de maturatie, die irreversibel is; alleen motiliteit en de eerste zwakke adhesie zijn omkeerbaar.",
     S_FAS, B_FAS, ["biofilmvorming"])
stel("biofilm-resistent-1000", "Bacteriën in een biofilm zijn een factor 2 tot 1000 resistenter tegen antimicrobiële middelen dan losse bacteriën.", True,
     "Door de matrix, trage groei in de diepte en uitwisseling van informatie.", "pm4-waarom-is-biofilm-zo", "H4 · Waarom is biofilm zo moeilijk te verwijderen?", ["biofilm-eigenschappen"])
stel("quorum-sensing", "Met quorum sensing stemmen bacteriën in de biofilm hun gedrag af op de populatiedichtheid via signaalmoleculen.", True,
     "Communicatie is een kenmerk van de biofilm.", "pm4-hoe-is-stad-opgebouwd", "H4 · Hoe is de stad opgebouwd?", ["biofilm-eigenschappen"])
stel("alkaliproductie", "In een gezonde biofilm breken bacteriën arginine en ureum af tot ammoniak, wat de pH hoog houdt.", True,
     "Alkaliproductie; daarom zit arginine in sommige tandpasta's.", "pm4-caries-dysbiose-geen-klassieke", "H4 · Cariës: een dysbiose", ["ecologische-cariesbestrijding"])
stel("paro-gramneg", "Naarmate de biofilm zich in pockets uitbreidt, verschuift hij van grampositieve naar gramnegatieve anaerobe bacteriën.", True,
     "Later domineren zwart gepigmenteerde anaeroben en spirocheten.", "pm4-rol-biofilm-gingivitis-parodontitis", "H4 · Rol van de biofilm in gingivitis en parodontitis", ["gingivitis-parodontitis"])
stel("gingivitis-zonder-biofilm", "Gingivitis kan ook ontstaan zonder biofilm.", False,
     "Gingivitis kan alleen ontstaan in aanwezigheid van biofilm.", "pm4-rol-biofilm-gingivitis-parodontitis", "H4 · Rol van de biofilm in gingivitis en parodontitis", ["gingivitis-parodontitis"])
stel("parotis-gestimuleerd", "Bij gestimuleerd speeksel levert de parotis meer dan de helft van het volume.", True,
     "In rust domineert de submandibulaire klier (±65%).", "pm4-speekselklieren-secretie", "H4 · Speekselklieren en secretie", ["speeksel"])
stel("smaak-zuur", "Van de smaken prikkelt zuur de speekselsecretie het sterkst.", True, "Zuur > zout > bitter > zoet.",
     "pm4-speekselklieren-secretie", "H4 · Speekselklieren en secretie", ["speeksel"])
stel("statherine-oververzadigd", "Statherine en PRP's houden speeksel oververzadigd aan calcium en fosfaat zonder dat het spontaan neerslaat.", True,
     "Anders zou er overal tandsteen ontstaan.", "pm4-jobs-onderhoudsdienst", "H4 · Herstel van het glazuur", ["speeksel"])
stel("hyposialie-rust", "Een ongestimuleerde speekselvloed onder 0,1 ml/min wijst op hyposialie.", True,
     "Normaal is 0,25–0,50 ml/min in rust.", "pm4-speekselvloed", "H4 · Speekselvloed (secretiesnelheid)", ["speekseltests"])
stel("xerostomie-caries-cervicaal", "Bij speekseltekort ontstaan cariësletsels typisch langs de tandvleesranden en op de worteloppervlakken.", True,
     "Na bestraling spreekt men van stralencariës.", "pm4-gevolgen", "H4 · Gevolgen", ["xerostomie"])
stel("xerostomie-dieet", "Een patiënt met speekseltekort kiest vaak zachte, makkelijk te slikken en gesuikerde voeding, wat het cariësrisico verder verhoogt.", True,
     "Smaak, kauwen en slikken zijn moeilijker.", "pm4-gevolgen", "H4 · Gevolgen", ["xerostomie"])
stel("tom-elders", "Bij een patiënt met normale speekselvloed, goed buffervermogen en veel S. mutans zoek je de oorzaak van de cariës eerder in voeding en mondhygiëne.", True,
     "Voorbeeld Tom uit de les.", "pm4-twee-voorbeelden-uit-les", "H4 · Twee voorbeelden uit de les", ["speekseltests"])

# ---------------- ketens ----------------
ket("biofilm-fasen", "De fasen van biofilmvorming", S_FAS, B_FAS, ["biofilmvorming"], [
    stap("Verworven pellikel: speekseleiwitten adsorberen binnen minuten op het schone glazuur"),
    stap("Motiliteit: bacteriën naderen het oppervlak (zwakke fysische krachten, omkeerbaar)"),
    stap("Adhesie: eerst zwak en omkeerbaar, daarna sterk en specifiek via adhesines op de pellikel"),
    stap("Maturatie: vermenigvuldiging, matrixvorming en co-aggregatie (irreversibel)"),
    stap("Dispersie: evenwicht (climax community), een deel van de bacteriën laat los"),
    stap("Verspreiding: losgelaten bacteriën koloniseren nieuwe plaatsen, begin van een nieuwe cyclus"),
], [
    og("De biofilm rijpt en wordt dikker", "ontstaan zuurstofgradiënten waardoor dieper anaeroben kunnen leven", "Aeroob aan de oppervlakte, anaeroob in de diepte."),
    og("Je poetst de tanden", "begint de opbouw binnen minuten opnieuw met de pellikel", "Daarom moet je de biofilm elke dag mechanisch verstoren."),
    og("Latere kolonisatoren komen erbij", "hechten ze aan de pioniers in plaats van aan het glazuur", "Co-aggregatie."),
], mc_=[
    mc("ket:biofilm-fasen.mc1",
       "Waaraan hechten de pioniersbacteriën zich bij de vorming van de biofilm?",
       "Aan receptoren in de verworven pellikel, met hun adhesines",
       [("Rechtstreeks aan de hydroxyapatietkristallen van het glazuur", "Ze hechten niet rechtstreeks aan het glazuur maar aan de pellikel."),
        ("Aan gramnegatieve anaeroben die al op de tand zitten", "Anaeroben zijn latere kolonisatoren; pioniers komen eerst."),
        ("Aan tandsteen dat zich eerst vormt", "De pellikel is het fundament, niet tandsteen."),
        ("Aan de extracellulaire matrix van een vorige biofilm", "Na het poetsen start de opbouw opnieuw vanaf de pellikel.")],
       S_PEL, B_PEL, ["biofilmvorming"]),
    mc("ket:biofilm-fasen.mc2",
       "Welke fase van de biofilmvorming is als eerste irreversibel?",
       "De maturatie, met matrixvorming en co-aggregatie",
       [("De motiliteit", "Het naderen van het oppervlak gebeurt met zwakke krachten en is omkeerbaar."),
        ("De eerste zwakke adhesie", "De eerste adhesie is nog omkeerbaar; pas de sterke specifieke binding is dat niet."),
        ("De vorming van de pellikel", "De pellikel is een eiwitlaagje, geen bacteriële fase."),
        ("De dispersie", "Dispersie komt na de maturatie: bacteriën laten net los.")],
       S_FAS, B_FAS, ["biofilmvorming"]),
])
ket("ecologische-plaquehypothese", "De ecologische plaquehypothese (Marsh)", "pm4-wanneer-kantelt-evenwicht-ecologische", "H4 · De ecologische plaquehypothese",
    ["ecologische-cariesbestrijding"], [
        stap("Gastheerfactor: bv. frequent suiker eten"),
        stap("De biofilmomgeving wordt zuurder"),
        stap("Microbiële shift: zuurproducerende en zuurbestendige bacteriën worden geselecteerd"),
        stap("Netto mineraalverlies en cariës"),
    ], [
        og("De suikerfrequentie daalt", "krijgen zuurproducerende bacteriën geen concurrentievoordeel meer", "Ecologische cariësbestrijding stuurt het milieu bij."),
        og("Bacteriën breken arginine en ureum af", "stijgt de pH door ammoniak", "Alkaliproductie hoort bij gezondheid."),
    ], mc_=[
        mc("ket:ecologische-plaquehypothese.mc1",
           "Wat is volgens de ecologische plaquehypothese de oorzaak van de microbiële shift bij cariës?",
           "Een verandering in het milieu (frequente suiker, lage pH) die zuurproducerende en zuurtolerante bacteriën een voordeel geeft",
           [("De besmetting met een nieuwe ziekteverwekker die eerder afwezig was", "De cariogene bacteriën waren al in kleine aantallen aanwezig."),
            ("Een tekort aan S. mutans in de biofilm", "Net een toename van zuurproducerende bacteriën is het probleem."),
            ("Te veel alkaliproductie door arginine-afbraak", "Alkaliproductie houdt de pH hoog en hoort bij gezondheid."),
            ("Het verdwijnen van de pellikel", "De pellikel is de basis van elke biofilm, ook een gezonde.")],
           "pm4-wanneer-kantelt-evenwicht-ecologische", "H4 · De ecologische plaquehypothese", ["ecologische-cariesbestrijding"]),
    ])
ket("stephan", "Het verloop van de Stephan-curve", "pm4-stephan-curve", "H4 · De Stephan-curve", ["stephan-curve"], [
    stap("Suikerinname: bacteriën vormen zuur (vooral melkzuur) via glycolyse"),
    stap("Binnen enkele minuten zakt de pH tot het laagste punt (rond pH 5)"),
    stap("Zolang de pH onder de kritische pH zit: demineralisatie"),
    stap("Speeksel spoelt en buffert"),
    stap("De pH stijgt traag terug: remineralisatie"),
], [
    og("De speekselvloed is laag", "duurt de zuurstoot langer", "Minder speeksel = langere zuurstoot = meer kans op dysbiose."),
    og("Er komt een nieuwe suikerinname voor de pH hersteld is", "zakt de pH opnieuw voor er remineralisatie kon gebeuren", "De frequentie bepaalt hoe lang de tand onder de kritische pH zit."),
], mc_=[
    mc("ket:stephan.mc1",
       "Welke wijziging verlengt bij dezelfde suikerinname de tijd onder de kritische pH het meest?",
       "Een sterk verminderde speekselvloed",
       [("Kauwen op suikervrije kauwgom na de maaltijd", "Dat stimuleert bicarbonaatrijk speeksel en verkort de zuurstoot."),
        ("De suiker bij de maaltijd nemen in plaats van tussendoor", "Dat beperkt het aantal zuurstoten."),
        ("Een goede bicarbonaatbuffer in het speeksel", "Een goede buffer brengt de pH sneller terug."),
        ("Na de suiker een stuk kaas eten", "Kaas stimuleert speeksel en heeft een beschermend effect.")],
       "pm4-speeksel-biofilm-duo", "H4 · Speeksel en biofilm: een duo", ["stephan-curve", "speeksel"]),
])
ket("speeksel-xerostomie", "Wat gebeurt er als het speeksel wegvalt?", "pm4-gevolgen", "H4 · Gevolgen", ["xerostomie", "speeksel"], [
    stap("Oorzaak: medicatie, bestraling of ziekte"),
    stap("Minder spoelen en klaring van suiker en zuren"),
    stap("Minder buffer (bicarbonaat) en minder antimicrobiële stoffen"),
    stap("Dieet verschuift naar zachte, gesuikerde voeding"),
    stap("De biofilm verschuift naar een cariogenere flora"),
    stap("Cariës langs de tandvleesrand en op de wortels, meer gingivitis en erosie"),
], [
    og("De klaring daalt", "blijven suikers en zuren langer in de mond", "Speeksel verdunt en spoelt weg naar de keel."),
    og("Het buffervermogen daalt", "blijven ook externe zuren en maagzuur langer etsen", "Daarom stijgt ook de erosieve schade."),
    og("Er liggen wortels bloot", "volstaat een kleine pH-daling al voor demineralisatie", "Kritische pH van worteldentine ± 6,2–6,7."),
], mc_=[
    mc("ket:speeksel-xerostomie.mc1",
       "Waarom krijgt een patiënt na bestraling in het hoofd-halsgebied, met amper plaque, toch zeer snel cariës?",
       "Zonder speeksel vallen klaring, buffer, remineralisatie en afweer weg, zodat elke zuurstoot veel langer duurt.",
       [("Bestraling maakt het glazuur zelf zachter, zodat het ook bij een neutrale pH oplost en er geen zuur meer nodig is.", "De cursus verklaart de stralencariës via het speekseltekort, niet via een neutrale pH."),
        ("Bestraling doodt alle bacteriën behalve S. mutans.", "Het milieu verschuift naar een cariogenere flora, maar niet door selectieve doding."),
        ("Patiënten na bestraling poetsen niet meer.", "Ook met weinig plaque blijft het risico hoog: het probleem is het speeksel."),
        ("Door de bestraling daalt de kritische pH van glazuur naar 4,5.", "De kritische pH verandert niet door bestraling.")],
       "pm4-terug-naar-maria", "H4 · Terug naar Maria", ["xerostomie"]),
])
ket("window-transmissie", "Van moeder naar kind: overdracht en preventie", "pm4-window-of-infectivity", "H4 · Window of infectivity; Overdracht",
    ["window-of-infectivity", "transmissie"], [
        stap("De moeder heeft veel S. mutans (eigen onbehandelde cariës)"),
        stap("Speekselcontact: speen aflikken, lepel delen, kusje op de mond"),
        stap("Het kind wordt gekoloniseerd, vooral als harde oppervlakken (tanden) beschikbaar komen"),
        stap("Vroege kolonisatie met S. mutans"),
        stap("Hoger cariësrisico op jonge leeftijd"),
    ], [
        og("De moeder laat haar eigen cariës behandelen en verlaagt haar bacteriële lading", "krijgt het kind later en minder S. mutans", "Primaire primaire preventie via de ouders."),
        og("Het kind krijgt weinig suiker in de periode van kolonisatie", "krijgt S. mutans geen voordeel", "Het milieu bepaalt of de cariogene flora het haalt."),
    ], mc_=[
        mc("ket:window-transmissie.mc1",
           "Wat is de belangrijkste link tussen het window of infectivity en preventie?",
           "De kolonisatie met S. mutans uitstellen of de lading verlagen, via de ouders en met weinig suiker, omdat vroege kolonisatie meer cariës geeft.",
           [("Het kind in die periode met chloorhexidine laten spoelen om de mond steriel te houden.", "Preventie stuurt het milieu; een steriele mond is geen doel."),
            ("Wachten met poetsen tot na het venster, omdat de tanden dan sterker zijn.", "Poetsen met fluoridetandpasta start vanaf de eerste tand."),
            ("Pas na 31 maanden met preventie beginnen, want vroeger kan S. mutans zich niet vestigen.", "S. mutans wordt soms al vóór de tanddoorbraak gevonden; er is geen vast venster."),
            ("Alleen horizontale transmissie in de crèche vermijden.", "De belangrijkste bron is de ouder (verticaal); beide bestaan.")],
           "pm4-window-of-infectivity", "H4 · Window of infectivity", ["window-of-infectivity"]),
    ])
ket("peroxidase", "Het peroxidasesysteem", "pm4-jobs-onderhoudsdienst", "H4 · Verdediging (antimicrobieel)", ["speeksel"], [
    stap("Aerobe mondbacteriën maken waterstofperoxide (H₂O₂)"),
    stap("Thiocyanaat (SCN⁻) komt uit het serum in het speeksel"),
    stap("Speekselperoxidase en myeloperoxidase zetten beide om"),
    stap("Hypothiocyaniet (OSCN⁻) ontstaat: antibacterieel; toxisch H₂O₂ is weggewerkt"),
    stap("De biofilm maakt minder zuur"),
], [
    og("Een enzymtandpasta stimuleert dit systeem", "is het effect kortstondig", "De speekselvloed spoelt de gevormde stoffen snel weg."),
])

# ---------------- begrippen ----------------
el("microbioom", "Oraal microbioom", "Alle micro-organismen in de mond (virussen, bacteriën, archaea, fungi, protozoa) op tanden, tong, mucosa, speeksel en pockets. Gezond evenwicht = eubiose, verstoord = dysbiose.",
   "pm4-wie-woont-er-je", "H4 · Wie woont er in je mond? Het microbioom", ["biofilmvorming"], familie="fam:pellikel-biofilm-microbioom")
el("eubiose-dysbiose", "Eubiose en dysbiose", "Eubiose is een gezond evenwicht in het microbioom, dysbiose een verstoord evenwicht. Dysbiose wordt in verband gebracht met cariës en parodontitis, maar ook met o.a. endocarditis en diabetes.",
   "pm4-wie-woont-er-je", "H4 · Wie woont er in je mond? Het microbioom", ["ecologische-cariesbestrijding"])
el("kolonisatieresistentie", "Kolonisatieresistentie", "De bescherming die de residente flora biedt tegen transiënte, mogelijk pathogene micro-organismen: ze bezet de hechtplaatsen, gebruikt de nutriënten en maakt remstoffen (bacteriocines, H₂O₂). Breed antimicrobiële middelen kunnen ze verstoren (candida).",
   "pm4-is-normale-mondflora-nuttig", "H4 · Kolonisatieresistentie", ["dualistische-biofilm"], z2=True)
el("climax-community", "Climax community", "De stabiele eindgemeenschap van een gerijpte biofilm, met een grote soortendiversiteit in dynamisch evenwicht met de gastheer. Een drastische verstoring (frequente suiker) kan ze doen verschuiven naar een ziekmakende samenstelling.",
   "pm4-climax-community", "H4 · De climax community", ["climax-community"], z2=True)
el("verticale-transmissie", "Verticale transmissie", "Overdracht van orale bacteriën (S. mutans) van ouder of verzorger naar kind via speeksel (speen aflikken, lepel delen). Preventie: de mondgezondheid van de ouders verbeteren en speekselcontact vermijden.",
   "pm4-overdracht-verticaal-horizontaal", "H4 · Overdracht: verticaal en horizontaal", ["transmissie"], familie="fam:transmissie", lijktOp=["Horizontale transmissie"], z2=True)
el("horizontale-transmissie", "Horizontale transmissie", "Overdracht van orale bacteriën tussen leeftijdsgenoten, bv. tussen broers en zussen of in de kinderopvang.",
   "pm4-overdracht-verticaal-horizontaal", "H4 · Overdracht: verticaal en horizontaal", ["transmissie"], familie="fam:transmissie", lijktOp=["Verticale transmissie"])
el("window-of-infectivity", "Window of infectivity", "De periode (Caufield: 19–31 maanden) waarin een kind het gevoeligst zou zijn voor kolonisatie met S. mutans. Nu weten we dat er geen vast venster is; wel geeft vroege kolonisatie meer cariës.",
   "pm4-window-of-infectivity", "H4 · Window of infectivity", ["window-of-infectivity"], z2=True)
el("biofilm", "Biofilm (tandplaque)", "Een gestructureerde gemeenschap van micro-organismen die vastzit op een oppervlak en ingebed is in een extracellulaire polymere matrix. Geen losse opeenstapeling van bacteriën.",
   "pm4-hoe-bouwen-bacterien-stad", "H4 · Hoe bouwen bacteriën een stad? De biofilm", ["biofilm-eigenschappen"], familie="fam:pellikel-biofilm-microbioom")
el("pellikel", "Verworven pellikel", "Celvrij laagje speekseleiwitten (statherine, histatines, PRP's, mucinen) dat binnen minuten op het glazuur ontstaat. Beschermt tegen zuren en is de hechtingsbasis voor de pioniers.",
   S_PEL, B_PEL, ["biofilmvorming"], familie="fam:pellikel-biofilm-microbioom")
el("co-aggregatie", "Co-aggregatie", "Het specifiek hechten van bacteriën aan andere bacteriën (aan de pioniers) tijdens de maturatie van de biofilm.",
   S_FAS, B_FAS, ["biofilmvorming"])
el("eps", "Extracellulaire matrix (EPS)", "De extracellulaire polymere stoffen (polysachariden, eiwitten, extracellulair DNA, lipiden) die de bacteriën van de biofilm samenhouden: het cement van de stad.",
   "pm4-hoe-is-stad-opgebouwd", "H4 · Hoe is de stad opgebouwd?", ["biofilm-eigenschappen"])
el("quorum-sensing", "Quorum sensing", "Communicatie tussen bacteriën in de biofilm via signaalmoleculen, waarmee ze hun gedrag afstemmen op de populatiedichtheid.",
   "pm4-hoe-is-stad-opgebouwd", "H4 · Hoe is de stad opgebouwd?", ["biofilm-eigenschappen"])
el("pathogeen-synergisme", "Pathogeen synergisme", "Bacteriën in een biofilm zijn samen schadelijker dan elk apart.",
   "pm4-waarom-is-biofilm-zo", "H4 · Waarom is biofilm zo moeilijk te verwijderen?", ["biofilm-eigenschappen"])
el("ecologische-plaquehypothese", "Ecologische plaquehypothese", "Hypothese (Marsh) dat mondziekte ontstaat doordat een verandering in het milieu (bv. frequente suiker, lage pH) een verschuiving in de biofilm veroorzaakt naar zuurproducerende en zuurbestendige bacteriën, die er al in kleine aantallen waren.",
   "pm4-wanneer-kantelt-evenwicht-ecologische", "H4 · De ecologische plaquehypothese", ["ecologische-cariesbestrijding"])
el("dualistisch-karakter", "Dualistisch karakter van de biofilm", "De biofilm is beschermend (kolonisatieresistentie, bescherming tegen erosie) én schadelijk (cariës en gingivitis/parodontitis bij een verstoord evenwicht). Samenstelling en milieu bepalen welk gezicht overheerst.",
   "pm4-dualistische-karakter-biofilm", "H4 · Het dualistische karakter van de biofilm", ["dualistische-biofilm"])
el("stephan-curve", "Stephan-curve", "Het verloop van de plaque-pH na suikerinname: binnen minuten een daling tot rond pH 5, daarna een trage stijging door spoeling en buffering van het speeksel. De tijd onder de kritische pH bepaalt de demineralisatie.",
   "pm4-stephan-curve", "H4 · De Stephan-curve", ["stephan-curve"], z2=True)
el("kritische-ph", "Kritische pH", "De pH waaronder het tandweefsel oplost: ± 5,5 voor glazuur (cursus 5,2–5,5) en ± 6,2–6,7 voor worteldentine.",
   "pm4-stephan-curve", "H4 · De Stephan-curve", ["stephan-curve"])
el("alkaliproductie", "Alkaliproductie", "Het maken van basen door mondbacteriën, vooral ammoniak uit arginine en ureum, wat de pH in de biofilm hoog houdt; hoort bij een gezonde biofilm.",
   "pm4-caries-dysbiose-geen-klassieke", "H4 · Cariës: een dysbiose", ["ecologische-cariesbestrijding"])
el("arginine", "Arginine", "Een aminozuur dat arginolytische bacteriën omzetten in ammoniak, wat de plaque-pH verhoogt (ecologische cariëspreventie). In tandpasta werkt het ook tegen dentinegevoeligheid door de tubuli af te sluiten.",
   "pm4-caries-dysbiose-geen-klassieke", "H4 · Cariës: een dysbiose; H6; Z2 deel B", ["ecologische-cariesbestrijding"], z2=True, merkInBron="Pro-Argin")
el("sanguinis", "Streptococcus sanguinis", "Een pionierkolonisator van de pellikel die met gezondheid geassocieerd wordt (maakt H₂O₂ dat S. mutans remt); bij bacteriëmie kan hij endocarditis veroorzaken.",
   S_FAS, "H4 · Kolonisatie vanaf de geboorte; Z2 deel B", ["biofilmvorming"], z2=True, tc=True,
   twijfel="De H₂O₂-productie tegen S. mutans en endocarditis staan alleen in Z2; H4 noemt S. sanguinis als pionier.")
el("alfa-amylase", "Alfa-amylase", "Het meest voorkomende speekseleiwit. Cariësbevorderend: knipt zetmeel in vergistbare maltose en dextrines. Cariësbeschermend: helpt voedselresten opruimen.",
   "pm4-jobs-onderhoudsdienst", "H4 · Smaak en vertering, en de dubbele rol van amylase", ["speeksel"], z2=True)
el("mucinen", "Mucinen", "Speekselglycoproteïnen die het belangrijkste smeermiddel vormen (viscositeit, elasticiteit) en water vasthouden; als agglutinine laten ze bacteriën samenklonteren.",
   "pm4-jobs-onderhoudsdienst", "H4 · Smering en bescherming", ["speeksel"])
el("bicarbonaatbuffer", "Bicarbonaatbuffer", "De belangrijkste speekselbuffer (pH 5–7), vooral bij stimulatie: ±50% van de buffercapaciteit in rust en ±90% na stimulatie.",
   "pm4-jobs-onderhoudsdienst", "H4 · Buffering", ["speeksel"], familie="fam:buffersystemen")
el("statherine", "Statherine", "Speekseleiwit dat met PRP's calcium en fosfaat bindt, de kristalgroei van hydroxyapatiet regelt en speeksel oververzadigd houdt zonder spontane neerslag; deel van de pellikel.",
   "pm4-jobs-onderhoudsdienst", "H4 · Herstel van het glazuur", ["speeksel"])
el("lysozym", "Lysozym", "Speekselenzym dat de bacteriële celwand vernietigt (muramidase) en autolysines activeert; vooral tegen grampositieven en candida.",
   "pm4-jobs-onderhoudsdienst", "H4 · Verdediging", ["speeksel"], familie="fam:speekselafweer")
el("lactoferrine", "Lactoferrine", "Glycoproteïne in speeksel dat ijzer bindt en daardoor bacteriostatisch tot fungicide en ontstekingsremmend werkt.",
   "pm4-jobs-onderhoudsdienst", "H4 · Verdediging", ["speeksel"], familie="fam:speekselafweer")
el("siga", "Secretoir IgA (sIgA)", "Immunoglobuline gevormd in de speekselklieren dat specifiek de adhesie van bacteriën remt en ze aggregeert.",
   "pm4-jobs-onderhoudsdienst", "H4 · Verdediging", ["speeksel"], familie="fam:speekselafweer")
el("hypothiocyaniet", "Peroxidasesysteem (hypothiocyaniet)", "Speekselperoxidase en myeloperoxidase zetten thiocyanaat en H₂O₂ om in antibacterieel hypothiocyaniet (OSCN⁻), waardoor de biofilm minder zuur maakt en toxisch H₂O₂ wordt weggewerkt.",
   "pm4-jobs-onderhoudsdienst", "H4 · Verdediging", ["speeksel"], familie="fam:speekselafweer")
el("suikerklaring", "Suikerklaring", "Het verdunnen en wegspoelen van opgeloste suiker door speeksel; hoe groter de speekselvloed, hoe sneller de klaring.",
   "pm4-suikerklaring", "H4 · Suikerklaring", ["speeksel"])
el("orale-klaring", "Orale klaring", "Het fysische effect van de speekselstroom: verdunt stoffen en bemoeilijkt hechting. Bij minder speekselvloed blijven meer stoffen en bacteriën achter.",
   "pm4-jobs-onderhoudsdienst", "H4 · Verdediging", ["speeksel"])
el("bufferstrip", "Bufferstrip", "Speekseltest: een druppel gestimuleerd speeksel op een testveld met zuur; na 5 minuten wijst blauw op een hoog, geel op een laag buffervermogen.",
   "pm4-buffervermogen", "H4 · Buffervermogen", ["speekseltests"])
el("dentocult", "Bacteriële speekseltest (S. mutans, lactobacillen)", "Strip over de tongrug (S. mutans, 48 uur) of dipplaat met speeksel (lactobacillen, 4 dagen) in de broedstoof; je leest de dichtheid af. Beperkte voorspellende waarde, vooral voor motivatie.",
   "pm4-bacteriele-aanwezigheid", "H4 · Bacteriële aanwezigheid", ["speekseltests"], merkInBron="Dentocult SM/LB")
el("hyposialie", "Hyposialie", "Een objectief gemeten tekort aan speeksel, onder de referentiewaarden (in rust < 0,1 ml/min; gestimuleerd < 0,5–0,7 ml/min).",
   "pm4-terminologie", "H4 · Terminologie", ["xerostomie"], familie="fam:speeksel-droog", lijktOp=["Xerostomie"])
el("xerostomie", "Xerostomie", "Het subjectieve gevoel van een droge mond; kan bestaan zonder meetbare hyposialie en omgekeerd.",
   "pm4-terminologie", "H4 · Terminologie", ["xerostomie"], familie="fam:speeksel-droog", lijktOp=["Hyposialie"])
el("asialie", "Asialie", "De extreemste vorm van speekseltekort: er is helemaal geen speeksel te verzamelen.",
   "pm4-terminologie", "H4 · Terminologie", ["xerostomie"], familie="fam:speeksel-droog")
el("stralencaries", "Stralencariës", "Snel uitbreidende cariës langs de tandvleesranden en op de wortels na bestraling in het hoofd-halsgebied, door het speekseltekort.",
   "pm4-gevolgen", "H4 · Gevolgen", ["xerostomie"])
