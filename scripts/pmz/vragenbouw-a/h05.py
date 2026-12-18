from common import *

con("suikerfrequentie", "Frequentie wint van hoeveelheid", "PM5")
con("sucrose-vrije-suikers", "Sucrose en vrije suikers", "PM5")
con("borstvoeding", "Borstvoeding en moedermelk", "PM5")
con("sojamelk", "Sojamelk en plantaardige drinks", "PM5")
con("zuivel", "Zuivel beschermt (caseïne, calcium, fosfaat)", "PM5")
con("cariogeniteit", "Acidogeen tegenover cariogeen", "PM5")
con("jong-kind", "Jong kind: nachtfles en zuigflescariës", "PM5")
con("voeding-mondaandoeningen", "Voeding, gedrag en mondaandoeningen (risicogroepen)", "PM5")
con("alcohol-mondkanker", "Alcohol, tabak en mondkanker", "PM5")
con("poetsen-voor-na-eten", "Poetsen vóór of na het eten (zuur, fluoride)", "PM5")
con("voeding-pre-eruptief", "Voeding vóór de doorbraak", "PM5")

S_FR = "pm5-d-hoeveel-of-hoe"; B_FR = "H5 · D. Hoeveel of hoe vaak? Frequentie wint"
S_AC = "pm5-acidogeen-of-cariogeen"; B_AC = "H5 · Acidogeen of cariogeen?"
S_EDR = "pm5-wat-maakt-drank-erosief"; B_EDR = "H5 · Wat maakt een drank erosief?"

fam("acidogeen-cariogeen", "Acidogeen of cariogeen?", S_AC, B_AC, ["cariogeniteit"], [
    lid("Acidogeen", S_AC, B_AC, "Een product dat de plaque-pH doet dalen.",
        "Gemeten met plaque-pH (micro-elektrode, telemetrie) tegenover 10% sucrose en 10% sorbitol; zegt nog niets over echte letsels.",
        voordeel="Sneller en goedkoper te meten.", nadeel="Geeft de Stephan-curve, geen gaatjes."),
    lid("Cariogeen", S_AC, B_AC, "Een product dat een pH-daling én demineralisatie tot een letsel geeft.",
        "Gemeten in situ (mineraalverlies van glazuurblokjes), met dierproeven of klinische studies.",
        voordeel="Klinisch relevanter.", nadeel="Duurder en trager."),
    lid("Cariostatisch", "pm5-welke-melk-is-minst", "H5 · Welke melk is het minst riskant?",
        "Een product dat cariës stopt, door remineralisatie.", "Bv. naturel koemelk."),
], mc_=[
    mc("fam:acidogeen-cariogeen.mc1",
       "Een product mag het tandvriendelijk logo dragen. Wat is daarmee aangetoond?",
       "Dat de plaque-pH tijdens en tot 30 minuten na het eten niet onder 5,7 daalt: een uitspraak over het acidogene effect.",
       [("Dat het product in klinische studies geen cariës veroorzaakt.", "Het logo steunt op plaque-pH-metingen, niet op klinische cariësstudies."),
        ("Dat het product geen suiker bevat.", "Het criterium is de pH-daling, niet de afwezigheid van suiker."),
        ("Dat het product niet erosief is.", "Het logo zegt iets over de pH in de plaque, niet over erosie door zuren in het product."),
        ("Dat het product cariostatisch is.", "Cariostatisch betekent dat het cariës stopt; dat toont het logo niet aan.")],
       S_AC, B_AC, ["cariogeniteit"]),
    mc("fam:acidogeen-cariogeen.mc2",
       "Met welke methode meet je de cariogeniteit van een voedingsmiddel, en niet alleen de acidogeniteit?",
       "Een in-situmodel met glazuurstukjes in een apparaatje in de mond, waarna je het mineraalverlies meet",
       [("Telemetrie met een elektrode in een prothese", "Telemetrie meet de plaque-pH: dat is acidogeniteit."),
        ("Een plaque-pH-meting met een micro-elektrode na het testvoedsel", "Ook dat meet alleen de pH-daling."),
        ("Vergelijken met 10% sucrose en 10% sorbitol in een pH-meting", "Dat zijn de referenties voor de acidogeniteitstest."),
        ("De titreerbare aciditeit van het product bepalen", "Dat zegt iets over het erosieve potentieel van een drank.")],
       S_AC, B_AC, ["cariogeniteit"]),
])

fam("melksoorten", "Welke melk?", "pm5-welke-melk-is-minst", "H5 · Welke melk is het minst riskant?", ["zuivel", "borstvoeding"], [
    lid("Koemelk (naturel)", "pm5-welke-melk-is-minst", "H5 · Welke melk is het minst riskant?",
        "Lactose ±4,8 g/100 ml, met caseïne, calcium, fosfaat en vet.", "Niet-cariogeen, zelfs cariostatisch; de plaque-pH blijft rond 6,5."),
    lid("Moedermelk", "pm5-moedermelk-tegenover-koemelk", "H5 · Moedermelk tegenover koemelk",
        "Lactose ±7 g/100 ml, minder calcium, fosfaat en eiwit dan koemelk.", "Laag risico; hoger na 12 maanden, op vraag en 's nachts."),
    lid("Flesvoeding", "pm5-welke-melk-is-minst", "H5 · Welke melk is het minst riskant?",
        "Zeer variabel koolhydraatgehalte, afhankelijk van de formule.", "Tot 30% van het effect van een sucrose-oplossing; vooral 's nachts riskant."),
    lid("Sojadrink", "pm5-welke-melk-is-minst", "H5 · Welke melk is het minst riskant?",
        "Plantaardige drink, vaak gezoet met glucose of maltodextrines.", "Geen caseïne: meer acidogeen dan koemelk; kies ongezoet."),
], mc_=[
    mc("fam:melksoorten.mc1",
       "Waarom is gezoete sojadrink voor de tanden geen evenwaardig alternatief voor koemelk?",
       "Ze mist caseïne en is vaak gezoet met glucose of maltodextrines, waardoor ze meer acidogeen is.",
       [("Ze bevat meer lactose dan koemelk.", "Sojadrink bevat geen lactose; het probleem zijn toegevoegde suikers."),
        ("Ze bevat te veel calcium, wat tandsteen geeft.", "Het ontbreken van de beschermende melkcomponenten is het probleem, niet een overmaat calcium."),
        ("Ze is altijd zuurder dan cola.", "Dat staat nergens; het gaat om de suikers en het ontbreken van caseïne."),
        ("Plantaardige eiwitten remmen het speeksel.", "Dat is geen argument uit de cursus.")],
       "pm5-welke-melk-is-minst", "H5 · Welke melk is het minst riskant?", ["sojamelk"]),
    mc("fam:melksoorten.mc2",
       "Wanneer stijgt volgens de cursus het cariësrisico van borstvoeding?",
       "Na 12 maanden, bij voeding op vraag en 's nachts, zeker bij slechte plaquecontrole",
       [("Vanaf de eerste levensweek, omdat moedermelk meer lactose bevat dan koemelk en dus cariogener is", "Tot ±12 maanden is het risico laag."),
        ("Alleen als de moeder zelf cariës heeft", "Verticale transmissie speelt mee, maar het risico van borstvoeding zelf hangt af van duur, frequentie en tijdstip."),
        ("Nooit: moedermelk is altijd cariostatisch", "Koemelk is cariostatisch; moedermelk heeft meer lactose en minder Ca en P."),
        ("Alleen als de baby ook flesvoeding krijgt", "Langdurige nachtelijke borstvoeding op vraag geeft op zichzelf al hetzelfde effect als de nachtfles.")],
       "pm5-moedermelk-tegenover-koemelk", "H5 · Moedermelk tegenover koemelk", ["borstvoeding"]),
])

fam("tandslijtage", "Erosie, abrasie of attritie?", "pm5-bescherming-kwetsbaarheid", "H5 · Bescherming en kwetsbaarheid", ["erosie"], [
    lid("Erosie", "pm5-wat-is-erosie", "H5 · Wat is erosie?", "Chemische, zuurgedreven oplossing van glazuur en dentine, niet bacterieel.",
        "Zuur verweekt het oppervlak; glad, glanzend weefselverlies, cupping."),
    lid("Abrasie", "pm5-bescherming-kwetsbaarheid", "H5 · Bescherming en kwetsbaarheid", "Slijtage door wegschuren, bv. door poetsen.",
        "Mechanisch; schuurt een door zuur verweekt oppervlak makkelijk weg."),
    lid("Attritie", "pm5-bescherming-kwetsbaarheid", "H5 · Bescherming en kwetsbaarheid", "Slijtage door bruxisme (tandenknarsen).",
        "Mechanisch, door het gebit zelf."),
], paren=[verschil("Erosie", "Abrasie", "Erosie is chemisch (zuur), abrasie mechanisch (poetsen). Samen geven ze een snelle progressie: zuur verweekt, poetsen schuurt weg.")],
 mc_=[
    mc("fam:tandslijtage.mc1",
       "Waarom raadt men aan niet onmiddellijk na een zure drank te poetsen?",
       "Het zuur verweekt het glazuuroppervlak, dat daarna makkelijk weggeschuurd wordt (erosie plus abrasie).",
       [("De fluoride van de tandpasta wordt door het zuur geïnactiveerd.", "Het argument is het wegschuren van verweekt glazuur."),
        ("Poetsen verhoogt de speekselvloed te sterk.", "Speekselstimulatie is net gunstig na een zure drank."),
        ("Het zuur reageert met de schuurmiddelen tot een nieuwe zuurstof.", "Dat staat niet in de cursus."),
        ("De biofilm moet eerst terugkomen om het glazuur te beschermen.", "Het advies is eerst spoelen met water, niet wachten op biofilm.")],
       "pm5-bescherming-kwetsbaarheid", "H5 · Bescherming en kwetsbaarheid", ["erosie", "poetsen-voor-na-eten"]),
])

fam("zuurbronnen", "Extrinsiek of intrinsiek zuur?", "pm5-waar-komt-zuur-vandaan", "H5 · Waar komt het zuur vandaan?", ["erosie"], [
    lid("Extrinsiek zuur", "pm5-waar-komt-zuur-vandaan", "H5 · Waar komt het zuur vandaan?",
        "Zuur van buiten het lichaam: frisdrank, energiedrank, sappen, sportdrank, water met citroen, azijn, wijn, kombucha; ook werk en hobby (wijnproeven, chloorzwemmen).",
        "Via voeding, drank of omgeving."),
    lid("Intrinsiek zuur", "pm5-waar-komt-zuur-vandaan", "H5 · Waar komt het zuur vandaan?",
        "Zuur uit het lichaam: maagzuur bij reflux (GORZ) of frequent braken (eetstoornissen, zwangerschap).",
        "Typisch eerst palatinaal in de bovenkaak."),
], mc_=[
    mc("fam:zuurbronnen.mc1",
       "Een patiënt heeft erosie die vooral op de palatinale vlakken van de boventanden zit. Aan welke oorzaak denk je eerst?",
       "Intrinsiek zuur: reflux of frequent braken",
       [("Frequent nippen aan cola", "Extrinsiek zuur tast eerder de labiale en occlusale vlakken aan."),
        ("Cariës door frequente suikerinname", "Cariës begint onder plaque (fissuren, cervicaal, interproximaal) en is geen erosie."),
        ("Te hard poetsen met een harde tandenborstel", "Abrasie is mechanisch en geeft geen typisch palatinaal patroon."),
        ("Chloorzwemmen", "Dat is een extrinsieke bron die de tanden van buitenaf raakt.")],
       "pm5-reflux", "H5 · Reflux (GORZ)", ["erosie", "voeding-mondaandoeningen"]),
])

# misvattingen
mis("hoeveelheid-telt", "De totale hoeveelheid suiker per dag bepaalt het cariësrisico, niet hoe vaak je ze eet.",
    "Frequentie weegt zwaarder dan hoeveelheid: dezelfde suiker over 8 momenten geeft ±2 uur 40 onder pH 5,5, over 3 momenten ±1 uur.",
    "Elke inname is een nieuwe zuuraanval en het speeksel krijgt geen tijd om te herstellen.",
    S_FR, B_FR, ["suikerfrequentie"])
mis("suikervrij-tandvriendelijk", "Een product met het label 'suikervrij' is altijd tandvriendelijk.",
    "Suikervrij is niet altijd tandvriendelijk: sommige oligo- en polysachariden (vezels 'goed voor de darm') zijn toch fermenteerbaar.",
    "Ook light-dranken zijn suikerarm maar even erosief.",
    "pm5-andere-factoren-kleverigheid-consistentie", "H5 · Andere factoren: kleverigheid, consistentie, contacttijd", ["cariogeniteit", "zoetstoffen"])
mis("fruit-vrij-veilig", "Suikers in vers fruit zijn geen vrije suikers, dus je kan onbeperkt vaak fruit eten zonder effect op de tanden.",
    "'Geen vrije suiker' betekent niet 'goede suiker': wie 6 à 7 keer per dag fruit eet, krijgt ook het effect van die suikers (frequentie).",
    "Het verschil met sap is dat daarin alle suikers vrij zijn.",
    "pm5-vrije-suikers", "H5 · Vrije suikers", ["sucrose-vrije-suikers"])
mis("rozijnen-gezond", "Rozijntjes zijn een onschuldig, tandvriendelijk tussendoortje voor een peuter.",
    "Gedroogde vruchten zijn geconcentreerd en kleverig: ze plakken lang in de plaque en geven een langere pH-dip.",
    "Kleverigheid en retentie verlengen de contacttijd.",
    "pm5-vrije-suikers", "H5 · Vrije suikers; Andere factoren", ["sucrose-vrije-suikers"])
mis("light-niet-erosief", "Light- en zero-frisdranken zijn niet erosief omdat ze geen suiker bevatten.",
    "Light en zero zijn even erosief als de gewone versie: ze zijn suikerarm, maar even zuur.",
    "Erosie hangt af van het zuur, niet van de suiker.",
    S_EDR, B_EDR, ["erosie"])
mis("ph-alleen-erosie", "Hoe lager de pH van een drank, hoe erosiever; meer hoef je niet te weten.",
    "Niet alleen de pH telt: ook de titreerbare aciditeit, chelatoren (citraat bindt calcium), het Ca/P-gehalte en de temperatuur.",
    "Daarom kan vruchtensap ondanks een hogere pH erosiever zijn dan frisdrank.",
    S_EDR, B_EDR, ["erosie"])
mis("cola-erger-dan-sap", "Cola is altijd erosiever dan vruchtensap, omdat cola een lagere pH heeft.",
    "Ondanks minder lage pH-waarden is het erosief vermogen van vruchtensappen hoger dan dat van frisdranken.",
    "Citroenzuur in sap bindt calcium en heeft een hoge titreerbare aciditeit.",
    S_EDR, B_EDR, ["erosie"], spiegelVan=["mis:ph-alleen-erosie"])
mis("borstvoeding-caries", "Borstvoeding geeft altijd een verhoogd cariësrisico.",
    "Tot ±12 maanden geeft borstvoeding geen verhoogd risico; het risico zit in langdurige nachtelijke voeding op vraag.",
    "Borstvoeding blijft de beste zuigelingenvoeding en wordt aangemoedigd.",
    "pm5-moedermelk-tegenover-koemelk", "H5 · Moedermelk tegenover koemelk; Z2 deel A", ["borstvoeding"])
mis("sojamelk-alternatief", "Sojamelk is voor de tanden een even veilig alternatief als koemelk.",
    "Sojamelk mist caseïne, calcium en fosfaat van koemelk en is vaak gezoet; ze is meer acidogeen.",
    "Kies ongezoet en drink het bij de maaltijd.",
    "pm5-welke-melk-is-minst", "H5 · Welke melk is het minst riskant?", ["sojamelk"])
mis("melk-met-suiker", "Omdat melk beschermt, zijn ook chocomelk en gearomatiseerde melkdranken tandvriendelijk.",
    "Naturel koemelk bij de maaltijd is veilig; gezoete of gearomatiseerde melkdranken niet.",
    "Chocomelk bevat zelfs meer suiker dan cola.",
    "pm5-welke-melk-is-minst", "H5 · Welke melk is het minst riskant?", ["zuivel"])
mis("acidogeen-is-cariogeen", "Een acidogeen product veroorzaakt per definitie cariës.",
    "Acidogeen betekent dat de plaque-pH daalt; cariogeen betekent dat er echt een letsel ontstaat. Dat is niet hetzelfde.",
    "Acidogeniteit meet je met plaque-pH, cariogeniteit in situ, bij dieren of klinisch.",
    S_AC, B_AC, ["cariogeniteit"])
mis("suiker-hyperactief", "Suiker maakt kinderen hyperactief.",
    "In geblindeerde studies hing het effect af van de omgeving (een feestje), niet van de suiker zelf.",
    "Een mythe uit de les (Wolraich e.a., 1995).",
    "pm5-a-waarom-moet-tandarts", "H5 · A. Waarom moet een tandarts over voeding praten?", ["voeding-mondaandoeningen"])
mis("veilige-suikerdrempel", "Onder een bepaalde hoeveelheid suiker per dag is er geen cariësrisico meer.",
    "Er is geen 'veilige' drempel: meer suiker geeft meer cariës; de WHO raadt < 10% (en liefst < 5%) van de energie uit vrije suikers aan.",
    "Ook met fluoride blijft suiker de drijvende factor.",
    "pm5-hoeveel-suiker-is-te", "H5 · Hoeveel suiker is te veel?", ["sucrose-vrije-suikers"])
mis("fluoride-compenseert-suiker", "Met voldoende fluoride maakt de suikerinname niet meer uit.",
    "Ook met fluoride blijft suiker de drijvende factor van cariës (Moynihan en Kelly, 2014).",
    "Fluoride verschuift de balans, maar heft het effect van frequente suiker niet op.",
    "pm5-hoeveel-suiker-is-te", "H5 · Hoeveel suiker is te veel?", ["sucrose-vrije-suikers"], spiegelVan=["mis:veilige-suikerdrempel"])
mis("onderste-frontjes-nachtfles", "Bij zuigflescariës worden de onderste voortanden het eerst aangetast.",
    "De bovenincisieven worden eerst aangetast; de onderste voortanden blijven vaak gespaard door de tong en het speeksel van de onderkaakklieren.",
    "Typisch beeld van de nachtfles.",
    "pm5-nachtfles-zuigflescaries", "H5 · De nachtfles: zuigflescariës", ["jong-kind"])
mis("alcohol-licht-veilig", "Licht alcoholgebruik verhoogt het risico op mondkanker niet.",
    "Er is een dosis-respons, maar ook licht gebruik verhoogt het risico tegenover niet-drinkers.",
    "Alcohol is een groep 1-carcinogeen; ethanol is de veroorzaker, het type drank is minder belangrijk.",
    "pm5-alcohol-mondkanker", "H5 · Alcohol en mondkanker", ["alcohol-mondkanker"])
mis("alcohol-tabak-optellen", "De risico's van roken en drinken op mondkanker tellen gewoon op.",
    "Ze vermenigvuldigen zich ongeveer: zware rokers ±6×, zware drinkers ±7×, beide samen ±38×.",
    "Alcohol maakt het slijmvlies doorlaatbaarder voor tabakscarcinogenen.",
    "pm5-alcohol-mondkanker", "H5 · Alcohol en mondkanker", ["alcohol-mondkanker"])
mis("melkgebit-sterker", "Het melkgebit is minder kwetsbaar voor erosie dan het blijvende gebit.",
    "Het melkgebit is kwetsbaarder door het dunnere glazuur, ook voor cariës.",
    "Dentine en cement zijn bovendien gevoeliger dan glazuur.",
    "pm5-bescherming-kwetsbaarheid", "H5 · Bescherming en kwetsbaarheid", ["erosie"])

# stellingen
stel("sucrose-glucanen", "Sucrose is extra cariogeen omdat het zowel fermenteerbaar is als het substraat voor de glucanen van de biofilmmatrix.", True,
     "Bacteriën gebruiken sucrose om zuur te maken én om hun huis groter en resistenter te maken.",
     "pm5-waarom-is-sucrose-grootste", "H5 · Waarom is sucrose de grootste boosdoener?", ["sucrose-vrije-suikers"])
stel("lactose-vrij", "Lactose in melk is een vrije suiker volgens de WHO.", False,
     "Suikers in hele verse vruchten, groenten, granen en melk (lactose) zijn geen vrije suikers.",
     "pm5-vrije-suikers", "H5 · Vrije suikers", ["sucrose-vrije-suikers"])
stel("honing-vrij", "Suikers die van nature in honing en vruchtensap zitten, tellen als vrije suikers.", True,
     "WHO-definitie: toegevoegde suikers plus suikers in honing, siropen, vruchtensappen en concentraten.",
     "pm5-vrije-suikers", "H5 · Vrije suikers", ["sucrose-vrije-suikers"])
stel("chocolade-in-een-keer", "Wie chocolade wil eten, eet het grote stuk beter in één keer dan verdeeld over vijf, zes momenten.", True,
     "Minder eetmomenten betekent minder zuuraanvallen.", S_FR, B_FR, ["suikerfrequentie"])
stel("vipeholm", "In de Vipeholm-studie gaf suiker tussen de maaltijden, vooral kleverige snoep, meer cariës dan dezelfde suiker bij de maaltijd.", True,
     "Historische bevestiging van 'frequentie wint'.", S_FR, B_FR, ["suikerfrequentie"])
stel("stacking", "Een tweede suikerinname terwijl de pH nog laag is, geeft een diepere en langere pH-dip (stacking-effect).", True,
     "Contacttijd is de sleutel.", "pm5-andere-factoren-kleverigheid-consistentie", "H5 · Andere factoren", ["suikerfrequentie"])
stel("zetmeel-acidogeen", "Vast, zetmeelrijk voedsel zoals chips en koekjes blijft langer acidogeen doordat amylase het hydrolyseert.", True,
     "Consistentie en matrix tellen mee.", "pm5-andere-factoren-kleverigheid-consistentie", "H5 · Andere factoren", ["suikerfrequentie"])
stel("lucas-fles-schrappen", "Voor Lucas levert het schrappen van de fles in bed de grootste winst op.", True,
     "'s Nachts is er geen speeksel; de pH blijft urenlang laag.", "pm5-reken-mee-met-lucas", "H5 · Reken mee met Lucas", ["jong-kind"])
stel("caseine-remin", "Caseïne en CPP-ACP maken calcium en fosfaat beschikbaar aan het glazuur en bevorderen zo de remineralisatie.", True,
     "Daarom beschermen naturel zuivelproducten.", "pm5-e-kan-voeding-ook", "H5 · E. Kan voeding ook beschermen? Zuivel", ["zuivel", "cpp-acp-caseine"])
stel("lactose-acidogeen", "Lactose is minder acidogeen dan sucrose, glucose of fructose.", True,
     "Een 7% lactose-oplossing doet de plaque-pH dalen tot ±6, 7% sucrose tot in de demineralisatiezone.",
     "pm5-melk-tegenover-suiker-plaque", "H5 · Melk tegenover suiker in de plaque-pH", ["zuivel"])
stel("erosie-onder-oppervlak", "Een erosieletsel begint onder het oppervlak, net als een witte vlek bij cariës.", False,
     "Erosie geeft weefselverlies aan het oppervlak (glad, glanzend); cariës begint onder het oppervlak.",
     "pm5-caries-of-erosie-wie", "H5 · Cariës of erosie: wie maakt het zuur?", ["erosie"])
stel("calcium-drank-minder-erosief", "Dranken met toegevoegd calcium zijn minder erosief.", True,
     "De drank is al 'verzadigd' aan calcium.", S_EDR, B_EDR, ["erosie"])
stel("warm-erosiever", "Warme zure dranken zijn erosiever dan koude.", True, "Temperatuur is een factor.", S_EDR, B_EDR, ["erosie"])
stel("rietje", "Met een rietje drinken geeft minder contact van de zure drank met de tanden.", True,
     "Consumptiewijze bepaalt de contacttijd.", "pm5-waarom-is-nippen-erger", "H5 · Waarom is nippen erger dan in één keer drinken?", ["erosie"])
stel("fier-restauratie", "Restauratieranden die 'fier' uitsteken zijn een klinisch teken van erosie.", True,
     "De tand eromheen lost op, de vulling niet.", "pm5-erosie-herkennen-opvolgen", "H5 · Erosie herkennen en opvolgen", ["erosie", "bewe"])
stel("reflux-zelf", "Bij erosie door reflux behandelt de tandarts de reflux zelf met medicatie.", False,
     "Reflux of droge mond: doorverwijzen naar de arts; dat behandelt de tandarts niet zelf.",
     "pm5-zuurmanagement-vier-stappen", "H5 · Zuurmanagement in vier stappen", ["erosie"])
stel("foliumzuur-schisis", "Peri-conceptueel foliumzuur (≥ 400 µg/dag) verlaagt het risico op schisis met ongeveer een derde.", True,
     "Advies aan een vrouw met kinderwens.", "pm5-schisis-foliumzuur", "H5 · Schisis en foliumzuur", ["voeding-pre-eruptief"])
stel("vitd-mineralisatie", "Vitamine D is nodig voor het calcium- en fosfaatmetabolisme en de glazuurmineralisatie.", True,
     "Vitamine A is nodig voor de ameloblasten, vitamine C voor de collageensynthese.", "pm5-bouwstenen-tand", "H5 · De bouwstenen van een tand", ["voeding-pre-eruptief"])
stel("scheurbuik-collageen", "Bij scheurbuik is de collageensynthese verstoord, waardoor tandvlees bloedt en tanden loskomen.", True,
     "Vitamine C-deficiëntie.", "pm5-scheurbuik-vitamine-c-tekort", "H5 · Scheurbuik: vitamine C-tekort", ["voeding-pre-eruptief"])
stel("diabetes-tweerichting", "Orale ontsteking kan de glykemische controle bij diabetes negatief beïnvloeden.", True,
     "Tweerichtingsverkeer: diabetes geeft ernstiger parodontitis, ontsteking verstoort de glykemie.",
     "pm5-diabetes-tweerichtingsverkeer", "H5 · Diabetes: tweerichtingsverkeer", ["voeding-mondaandoeningen", "mond-lichaam"])
stel("sporters-mondademen", "Bij sporters dragen dehydratatie en mondademhaling bij aan cariës en erosie.", True,
     "Naast frequente sportdranken, gels en repen.", "pm5-gezondheidsfreaks-sporters", "H5 · Gezondheidsfreaks en sporters", ["voeding-mondaandoeningen"])
stel("alcohol-roken-prioriteit", "Combineert een patiënt alcohol met roken, dan heeft het aanpakken daarvan de hoogste prioriteit.", True,
     "De risico's vermenigvuldigen zich.", "pm5-alcohol-mondkanker", "H5 · Alcohol en mondkanker", ["alcohol-mondkanker"])

# ketens
ket("suiker-frequentie", "Waarom frequentie wint", S_FR, B_FR, ["suikerfrequentie", "stephan-curve"], [
    stap("Suikerinname"),
    stap("Zuuraanval: 20 à 30 minuten onder pH 5,5"),
    stap("Het speeksel buffert en herstelt traag (30 minuten tot 2 uur)"),
    stap("Een nieuwe inname vóór het herstel: nieuwe zuuraanval"),
    stap("Meer eetmomenten = meer tijd onder de kritische pH = netto mineraalverlies"),
], [
    og("Dezelfde suiker wordt over 8 in plaats van 3 momenten verdeeld", "verdubbelt de tijd onder pH 5,5 ruim (van ±1 uur naar ±2 uur 40)", "Elke inname is een nieuwe zuuraanval."),
    og("De suikerinname gebeurt vlak voor het slapen", "blijft de pH veel langer laag", "'s Nachts is er nauwelijks speeksel."),
], mc_=[
    mc("ket:suiker-frequentie.mc1",
       "Twee kinderen eten per dag precies dezelfde hoeveelheid suiker. Het ene in 3 momenten bij de maaltijden, het andere verspreid over 8 momenten. Wat verwacht je?",
       "Het tweede kind zit ruim twee keer zo lang onder de kritische pH en heeft een hoger cariësrisico.",
       [("Geen verschil, want de hoeveelheid suiker is gelijk.", "Frequentie weegt zwaarder dan hoeveelheid."),
        ("Het eerste kind heeft meer risico, omdat elke maaltijd meer suiker bevat.", "Een grotere portie per moment geeft geen extra zuuraanvallen."),
        ("Het tweede kind heeft minder risico, want kleine porties geven kleinere pH-dalingen dan één grote maaltijd.", "Elke inname geeft een zuuraanval van 20–30 minuten; meer momenten = langer onder de kritische pH."),
        ("Alleen het eerste kind loopt risico op erosie.", "Erosie hangt af van zuur, niet van suikerfrequentie.")],
       S_FR, B_FR, ["suikerfrequentie"]),
])
ket("alcohol-mechanisme", "Hoe alcohol mondkanker bevordert", "pm5-alcohol-mondkanker", "H5 · Alcohol en mondkanker", ["alcohol-mondkanker"], [
    stap("Ethanol komt in de mond"),
    stap("Mondbacteriën en slijmvliescellen vormen acetaldehyde in speeksel en biofilm"),
    stap("Acetaldehyde geeft DNA-adducten en oxidatieve stress"),
    stap("Mutaties"),
], [
    og("De patiënt rookt ook", "dringen tabakscarcinogenen dieper door in het slijmvlies", "Alcohol heeft een 'solvent'-effect."),
    og("De patiënt stopt met alcohol en roken", "daalt het risico over de jaren", "Staat op de dia."),
])
ket("zuurmanagement", "Zuurmanagement in vier stappen", "pm5-zuurmanagement-vier-stappen", "H5 · Zuurmanagement in vier stappen", ["erosie"], [
    stap("Minder vaak, liefst bij de maaltijd"),
    stap("Koel, met een rietje, vlot doorslikken"),
    stap("Daarna water of een stukje kaas"),
    stap("Reflux of droge mond: doorverwijzen naar de arts"),
], [
    og("De patiënt laat de zure drank rondgaan in de mond", "stijgt de contacttijd en de erosie", "Nippen en swirlen zijn erger dan in één keer doorslikken."),
    og("Na de zure drank eet de patiënt een stukje kaas", "wordt het zuur geneutraliseerd en de remineralisatie geholpen", "Kaas stimuleert speeksel en levert calcium en fosfaat."),
], mc_=[
    mc("ket:zuurmanagement.mc1",
       "Noor (19) drinkt de hele dag citroenwater en sportdrank en heeft gevoelige, glazige voortanden. Welk advies past het best?",
       "Zure dranken minder vaak en bij de maaltijd, koel met een rietje, daarna water of kaas, en reflux of een eetstoornis uitsluiten.",
       [("Na elke zure drank meteen grondig poetsen om het zuur te verwijderen.", "Meteen poetsen schuurt het verweekte glazuur weg."),
        ("Overschakelen op light-sportdrank, want die bevat geen suiker.", "Light-dranken zijn even zuur en dus even erosief."),
        ("Het citroenwater vervangen door vers appelsiensap.", "Ook vruchtensap is sterk erosief (citroenzuur, hoge titreerbare aciditeit)."),
        ("De dranken over meer kleine slokjes verdelen.", "Nippen verlengt de contacttijd en verhoogt de erosie.")],
       "pm5-terug-naar-lucas-noor", "H5 · Terug naar Lucas en Noor", ["erosie"]),
])

# begrippen
el("vrije-suikers", "Vrije suikers (WHO)", "Alle suikers die aan voeding toegevoegd worden door fabrikant, kok of consument, plus de suikers die van nature in honing, siropen, vruchtensappen en concentraten zitten. Suikers in hele vruchten, groenten, granen en melk zijn geen vrije suikers.",
   "pm5-vrije-suikers", "H5 · Vrije suikers", ["sucrose-vrije-suikers"])
el("sucrose", "Sucrose", "Riet- of bietsuiker; de meest cariogene suiker omdat ze zowel fermenteerbaar is (zuur) als het substraat voor de glucanen van de biofilmmatrix.",
   "pm5-waarom-is-sucrose-grootste", "H5 · Waarom is sucrose de grootste boosdoener?", ["sucrose-vrije-suikers"])
el("stacking", "Stacking-effect", "Een tweede inname terwijl de plaque-pH nog laag is, geeft een diepere en langere pH-dip.",
   "pm5-andere-factoren-kleverigheid-consistentie", "H5 · Andere factoren: kleverigheid, consistentie, contacttijd", ["suikerfrequentie"])
el("vipeholm", "Vipeholm-studie", "Zweedse studie (1946–1951) waarin suiker in verschillende frequenties gegeven werd: suiker tussen de maaltijden, vooral kleverig snoep, gaf veel meer cariës dan bij de maaltijd. Vandaag ethisch ondenkbaar.",
   S_FR, B_FR, ["suikerfrequentie"])
el("zuigflescaries", "Zuigflescariës (babyfles­cariës)", "Vorm van early childhood caries door frequente flesvoeding met suikerhoudende drank, vooral 's nachts: eerst de bovenincisieven, de onderste voortanden blijven vaak gespaard. Preventie: 's nachts alleen water, tijdig een beker.",
   "pm5-nachtfles-zuigflescaries", "H5 · De nachtfles: zuigflescariës; Z2 deel B", ["jong-kind"], z2=True)
el("cariostatisch", "Cariostatisch", "Een product dat cariës stopt, door remineralisatie; bv. naturel koemelk.",
   "pm5-welke-melk-is-minst", "H5 · Welke melk is het minst riskant?", ["zuivel"], familie="fam:acidogeen-cariogeen")
el("acidogeen", "Acidogeen", "Een product dat de plaque-pH doet dalen; gemeten met plaque-pH-metingen (micro-elektrode, telemetrie). Zegt nog niet dat er een letsel ontstaat.",
   S_AC, B_AC, ["cariogeniteit"], familie="fam:acidogeen-cariogeen", lijktOp=["Cariogeen"])
el("cariogeen", "Cariogeen", "Een product dat een pH-daling én demineralisatie tot een echt letsel geeft; gemeten in situ, met dierproeven of klinisch.",
   S_AC, B_AC, ["cariogeniteit"], familie="fam:acidogeen-cariogeen", lijktOp=["Acidogeen"])
el("tandvriendelijk-logo", "Tandvriendelijk logo", "Logo dat een product mag dragen als de plaque-pH tijdens en tot 30 minuten na het eten niet onder 5,7 daalt: een uitspraak over het acidogene effect.",
   S_AC, B_AC, ["cariogeniteit"])
el("telemetrie", "Plaque-pH-telemetrie", "Methode waarbij een elektrode in een prothese de plaque-pH dagenlang doorgeeft; meet de acidogeniteit van voedsel.",
   S_AC, B_AC, ["cariogeniteit"])
el("caseine", "Caseïne", "Het belangrijkste melkeiwit: beschermt het glazuur, remt demineralisatie en vormt met calciumfosfaat CPP-ACP. Verklaart mee waarom kaas en melk anticariogeen zijn; tegenaangewezen bij koemelkeiwitallergie.",
   "pm5-e-kan-voeding-ook", "H5 · E. Kan voeding ook beschermen? Zuivel; Z2 deel B", ["zuivel", "cpp-acp-caseine"], z2=True)
el("sojamelk", "Sojamelk", "Plantaardige drink zonder caseïne, vaak gezoet met glucose of maltodextrines: meer acidogeen en cariogeen dan koemelk. Kies ongezoet en drink het bij de maaltijd.",
   "pm5-welke-melk-is-minst", "H5 · Welke melk is het minst riskant?", ["sojamelk"], familie="fam:melksoorten", z2=True)
el("borstvoeding", "Borstvoeding en cariës", "Moedermelk bevat meer lactose en minder calcium en fosfaat dan koemelk; tot ±12 maanden geen verhoogd risico. Het risico stijgt bij langdurige nachtelijke voeding op vraag; borstvoeding blijft aangemoedigd.",
   "pm5-moedermelk-tegenover-koemelk", "H5 · Moedermelk tegenover koemelk; Z2 deel A", ["borstvoeding"], familie="fam:melksoorten", z2=True)
el("tanderosie", "Tanderosie", "Chemische, zuurgedreven oplossing van glazuur en dentine, niet bacterieel. Cumulatief en vaak asymptomatisch tot een laat stadium.",
   "pm5-wat-is-erosie", "H5 · Wat is erosie?", ["erosie"], familie="fam:tandslijtage")
el("cupping", "Cupping-effect", "Kuiltjes op de knobbels van molaren door erosie ('het lijkt op een kopje').",
   "pm5-caries-of-erosie-wie", "H5 · Cariës of erosie: wie maakt het zuur?", ["erosie"])
el("titreerbare-aciditeit", "Titreerbare aciditeit", "De zuurlading van een drank: hoeveel zuur er in voorraad is om te neutraliseren. Bepaalt naast de pH het erosieve vermogen.",
   S_EDR, B_EDR, ["erosie"])
el("chelator", "Chelator (citraat)", "Een stof die calcium bindt en zo actief mineralen uit het glazuur haalt; citroenzuur is daarom erosiever dan veel andere zuren met dezelfde pH.",
   S_EDR, B_EDR, ["erosie"])
el("extrinsiek-zuur", "Extrinsieke erosie", "Erosie door zuur van buiten het lichaam: dranken, voeding, beroep of hobby (wijnproeven, chloorzwemmen).",
   "pm5-waar-komt-zuur-vandaan", "H5 · Waar komt het zuur vandaan?", ["erosie"], familie="fam:zuurbronnen", lijktOp=["Intrinsieke erosie"])
el("intrinsiek-zuur", "Intrinsieke erosie", "Erosie door zuur uit het lichaam: maagzuur bij reflux of frequent braken; typisch palatinaal in de bovenkaak.",
   "pm5-waar-komt-zuur-vandaan", "H5 · Waar komt het zuur vandaan?", ["erosie"], familie="fam:zuurbronnen", lijktOp=["Extrinsieke erosie"])
el("gerd", "GORZ (GERD, reflux)", "Gastro-oesofageale refluxziekte: maagzuur (pH ±2) komt in de mond en geeft intrinsieke erosie, eerst palatinaal aan de boventanden. Doorverwijzen naar de arts.",
   "pm5-reflux", "H5 · Reflux (GORZ); Z2 deel B", ["erosie", "voeding-mondaandoeningen"], z2=True)
el("orthorexia", "Orthorexia nervosa", "Een eetstoornis waarbij iemand obsessief bezig is met gezond eten, waardoor de voeding eenzijdig en deficiënt wordt.",
   "pm5-eetstoornissen", "H5 · Eetstoornissen", ["voeding-mondaandoeningen"])
el("boulimia", "Boulimia nervosa", "Eetstoornis met eetbuien afgewisseld met zelfopgewekt braken of laxeren; het braken geeft erosie, typisch palatinaal in de bovenkaak.",
   "pm5-eetstoornissen", "H5 · Eetstoornissen", ["voeding-mondaandoeningen"])
el("scheurbuik", "Scheurbuik", "Ziekte door vitamine C-deficiëntie met verstoorde collageensynthese: gingivale zwelling, bloeding, loskomen van tanden en slechte wondheling.",
   "pm5-scheurbuik-vitamine-c-tekort", "H5 · Scheurbuik: vitamine C-tekort", ["voeding-pre-eruptief"])
el("acetaldehyde", "Acetaldehyde", "De eerste metaboliet van ethanol, door mondbacteriën en slijmvliescellen gevormd in speeksel en biofilm; geeft DNA-adducten en oxidatieve stress en zo mutaties (mondkanker).",
   "pm5-alcohol-mondkanker", "H5 · Alcohol en mondkanker", ["alcohol-mondkanker"])
el("schisis", "Schisis", "Gespleten lip en/of verhemelte; een tekort aan foliumzuur is de belangrijkste omgevingsrisicofactor. Peri-conceptueel foliumzuur verlaagt het risico met ongeveer een derde.",
   "pm5-schisis-foliumzuur", "H5 · Schisis en foliumzuur", ["voeding-pre-eruptief"])
