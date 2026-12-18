from common import *

con("mondzorgprofessionals", "Mondzorgprofessionals: erkend tegenover beschermd", "PM13")
con("beroep-erkenning", "Diploma, visum, erkenning en RIZIV-nummer", "PM13")
con("accreditering", "Accreditering en beroepsverenigingen", "PM13")
con("mondhygienist", "Mondhygiënist: autonoom, op voorschrift, toevertrouwd", "PM13")
con("zorgaanbod-planning", "Planning van het zorgaanbod: contingentering en quota", "PM13")
con("conventionering", "Conventionering, supplementen en toegankelijkheid", "PM13")
con("riziv-verzekering", "RIZIV, ziekenfondsen, terugbetaling en remgeld", "PM13")

S_WE = "pm13-wetgeving-erkenning"; B_WE = "H13 · Wetgeving en erkenning"
S_RN = "pm13-riziv-nummer"; B_RN = "H13 · Het RIZIV-nummer"
S_AC = "pm13-accreditering"; B_AC = "H13 · Accreditering"
S_BV = "pm13-beroepsverenigingen"; B_BV = "H13 · Beroepsverenigingen"
S_MH = "pm13-mondhygienist"; B_MH = "H13 · De mondhygiënist"
S_MKA = "pm13-mond-kaak-aangezichtschirurg"; B_MKA = "H13 · De mond-, kaak- en aangezichtschirurg (MKA)"
S_TT = "pm13-tandartsassistent-tandtechnicus"; B_TT = "H13 · De tandartsassistent en de tandtechnicus"
S_HT = "pm13-hoeveel-tandartsen-hebben-we"; B_HT = "H13 · Hoeveel tandartsen hebben we nodig?"
S_CQ = "pm13-contingentering-quota"; B_CQ = "H13 · Contingentering en quota"
S_GT = "pm13-zijn-er-genoeg-tandartsen"; B_GT = "H13 · Zijn er genoeg tandartsen?"
S_RZ = "pm13-riziv-ziekenfondsen"; B_RZ = "H13 · Het RIZIV en de ziekenfondsen"
S_FS = "pm13-fee-for-service-directe"; B_FS = "H13 · Fee for service, directe betaling en derdebetalersregeling"
S_TB = "pm13-wat-wordt-terugbetaald"; B_TB = "H13 · Wat wordt terugbetaald?"
S_RG = "pm13-voorbeeld-nomenclatuurnummer-remgeld"; B_RG = "H13 · Voorbeeld: een nomenclatuurnummer en het remgeld"
S_BI = "pm13-bijkomende-verzekeringen"; B_BI = "H13 · Bijkomende verzekeringen"
S_TW = "pm13-teamwerk-buiten-praktijk"; B_TW = "H13 · Teamwerk in en buiten de praktijk"

fam("mh-handelingen", "Autonoom, op voorschrift of toevertrouwd?", S_MH, B_MH, ["mondhygienist"], [
    lid("Autonome handeling", S_MH, B_MH, "Zelfstandig, zonder voorschrift en zonder tandarts in de buurt.",
        "Preventie en gezondheidsbevordering, professionele reiniging, topische anesthesie bij ASA 1, mondbeschermer, fluoride aanbrengen."),
    lid("Handeling op voorschrift", S_MH, B_MH, "Zelfstandig, maar pas na een voorschrift van een tandarts of MKA-arts.",
        "Topische anesthesie bij ASA > 1, fissuren verzegelen, scalen en rootplanen tot DPSI 3−, afdrukken, low-level laser."),
    lid("Toevertrouwde handeling", S_MH, B_MH, "Technische handeling die de tandarts delegeert; de tandarts blijft verantwoordelijk en is in de buurt.",
        "Subgingivaal reinigen bij DPSI 3+, extern bleken, medische beeldvorming, vierhandentandheelkunde, bloedafname."),
], paren=[verschil("Handeling op voorschrift", "Toevertrouwde handeling", "Op voorschrift werkt de mondhygiënist zelfstandig na een voorschrift; bij een toevertrouwde handeling delegeert de tandarts, blijft verantwoordelijk en moet in de buurt zijn.")],
 mc_=[
    mc("fam:mh-handelingen.mc1",
       "Een mondhygiënist wil fissuren verzegelen bij een kind. Onder welk regime valt dat?",
       "Op voorschrift van een tandarts of MKA-arts",
       [("Autonoom, want het is preventie", "Een adhesief materiaal aanbrengen vraagt een voorschrift."),
        ("Toevertrouwd, met de tandarts in de buurt", "Het staat bij de handelingen op voorschrift."),
        ("Het mag een mondhygiënist niet", "Het mag, op voorschrift."),
        ("Alleen bij ASA 1-patiënten zonder voorschrift", "ASA 1 geldt voor topische anesthesie, niet voor sealants.")],
       S_MH, B_MH, ["mondhygienist"]),
    mc("fam:mh-handelingen.mc2",
       "Welke handeling mag een mondhygiënist autonoom uitvoeren?",
       "Fluoride aanbrengen",
       [("Subgingivaal tandsteen verwijderen bij DPSI 3+", "Dat is een toevertrouwde handeling."),
        ("Een afdruk of intra-orale scan nemen", "Dat gebeurt op voorschrift."),
        ("Topische anesthesie bij een ASA 3-patiënt", "Bij ASA > 1 is een voorschrift nodig."),
        ("Vitale tanden extern bleken", "Dat is een toevertrouwde handeling.")],
       S_MH, B_MH, ["mondhygienist"]),
])

fam("tandarts-stappen", "Diploma, visum, erkenning of RIZIV-nummer?", S_WE, B_WE, ["beroep-erkenning"], [
    lid("Diploma", S_WE, B_WE, "Toegekend door de universiteit.", "Bevestigt dat je het wettelijke diploma bezit."),
    lid("Visum", S_WE, B_WE, "Toegekend door de FOD Volksgezondheid (federaal).", "De 'license to practice': je mag het beroep in België uitoefenen."),
    lid("Erkenning", S_WE, B_WE, "Toegekend door de bevoegde gemeenschap (in Vlaanderen het Departement Zorg).",
        "Bevestigt de bijzondere beroepstitel: algemeen tandarts, parodontoloog of orthodontist."),
    lid("RIZIV-nummer", S_RN, B_RN, "Toegekend door het RIZIV.", "Geeft je patiënten toegang tot terugbetaling door de nationale zorgverzekering."),
], mc_=[
    mc("fam:tandarts-stappen.mc1",
       "Een tandarts werkt zonder RIZIV-nummer. Wat is het gevolg?",
       "Zijn patiënten krijgen niets terugbetaald.",
       [("Hij mag het beroep in België niet uitoefenen.", "Dat hangt af van het visum, niet van het RIZIV-nummer."),
        ("Hij mag de titel 'tandarts' niet dragen.", "De titel hangt aan het diploma."),
        ("Hij moet een NARIC-procedure doorlopen.", "NARIC gaat over niet-EU-diploma's."),
        ("Hij mag alleen nog preventie doen.", "Het nummer bepaalt de terugbetaling, niet de handelingen.")],
       S_RN, B_RN, ["beroep-erkenning"]),
    mc("fam:tandarts-stappen.mc2",
       "Welke instantie kent het visum toe dat je toelaat het beroep van tandarts in België uit te oefenen?",
       "De FOD Volksgezondheid",
       [("De universiteit", "Die kent het diploma toe."),
        ("Het Departement Zorg van de Vlaamse overheid", "Dat erkent de bijzondere beroepstitel."),
        ("Het RIZIV", "Dat kent het RIZIV-nummer toe."),
        ("De beroepsvereniging", "Die behartigt belangen, maar kent geen visum toe.")],
       S_WE, B_WE, ["beroep-erkenning"]),
])

fam("directe-derdebetaler", "Directe betaling of derdebetalersregeling?", S_FS, B_FS, ["riziv-verzekering"], [
    lid("Directe betaling", S_FS, B_FS, "De patiënt betaalt de zorgverlener en vordert het verzekerde deel terug bij zijn ziekenfonds.",
        "De patiënt ziet wat zorg kost, maar moet voorschieten (financiële drempel)."),
    lid("Derdebetalersregeling", S_FS, B_FS, "De zorgverlener wordt rechtstreeks door de ziekteverzekering vergoed; de patiënt betaalt alleen het remgeld.",
        "Toegankelijker, maar zorg lijkt 'bijna niets' te kosten."),
])

fam("zorgberoepen-status", "Welk mondzorgberoep?", S_TT, B_TT, ["mondzorgprofessionals"], [
    lid("Mondhygiënist", S_MH, B_MH, "Erkend paramedisch én beschermd beroep; professionele bachelor.", "Preventieve mondzorg en gedelegeerde taken."),
    lid("Tandartsassistent", S_TT, B_TT, "Geen erkend gezondheidszorgberoep, wel een erkende beroepskwalificatie; niet beschermd.",
        "Administratie, ondersteuning aan de stoel, hygiëne en logistiek."),
    lid("Tandtechnicus", S_TT, B_TT, "Geen erkend gezondheidszorgberoep, wel een erkende beroepskwalificatie; niet beschermd.",
        "Vervaardigt prothesen en apparatuur op voorschrift; behandelt niet rechtstreeks bij de patiënt."),
    lid("Mond-, kaak- en aangezichtschirurg", S_MKA, B_MKA, "Erkende medische specialisatie (geneeskunde + tandheelkunde + specialisatie).",
        "Dento-alveolaire en reconstructieve chirurgie, implantologie, schisis, hoofd-halskanker."),
], mc_=[
    mc("fam:zorgberoepen-status.mc1",
       "Waarom mag een tandartsassistent geen professionele reiniging uitvoeren, ook al heeft de tandarts het haar aangeleerd?",
       "Mondhygiënist is een beschermd beroep.",
       [("Omdat de tandartsassistent geen RIZIV-nummer heeft.", "Het gaat om bescherming van de handeling, niet om terugbetaling."),
        ("Omdat een reiniging een toevertrouwde handeling van de tandarts is.", "De reiniging is net een autonome handeling van de mondhygiënist."),
        ("Omdat de tandartsassistent een erkend beroep is met beperkte taken.", "De tandartsassistent is geen erkend gezondheidszorgberoep."),
        ("Omdat een reiniging alleen door een MKA-chirurg mag.", "Een reiniging doen tandartsen en mondhygiënisten.")],
       S_MH, B_MH, ["mondzorgprofessionals", "mondhygienist"]),
])

# misvattingen
mis("erkend-beschermd", "Een erkend beroep is automatisch ook een beschermd beroep.",
    "Beschermd betekent dat wie het diploma niet heeft, de handelingen wettelijk niet mag uitvoeren; een beroep kan erkend zijn zonder beschermd te zijn.",
    "Tandarts en mondhygiënist zijn beschermd.", S_WE, B_WE, ["mondzorgprofessionals"])
mis("visum-riziv", "Met een visum kunnen je patiënten terugbetaling krijgen.",
    "Het visum laat je het beroep uitoefenen; terugbetaling vraagt een RIZIV-nummer, waarvoor visum én erkenning nodig zijn.",
    "Geen prestaties attesteren vóór het RIZIV-nummer.", S_RN, B_RN, ["beroep-erkenning"])
mis("endo-titel", "Endodontist is in België een erkende bijzondere beroepstitel.",
    "Alleen algemeen tandarts, parodontoloog en orthodontist zijn erkende titels; andere disciplines zijn een bijzondere beroepsbekwaamheid.",
    "Er liggen voorstellen om ze te erkennen.", S_RN, B_RN, ["beroep-erkenning"])
mis("accreditering-verplicht", "Accreditering is een wettelijke voorwaarde om als tandarts te mogen werken.",
    "Accreditering is een vrijwillig kwaliteitslabel van het RIZIV; bijna iedereen doet het wegens het accrediteringshonorarium.",
    "Voorwaarden o.a. navorming, peerreview, wachtdienst.", S_AC, B_AC, ["accreditering"])
mis("mh-woonzorg", "De meeste mondhygiënisten werken in woonzorgcentra, waarvoor het beroep mee opgericht werd.",
    "De meesten werken in de tandartspraktijk, omdat het wettelijke en financiële kader ontbreekt om hen in zorgorganisaties te vergoeden.",
    "De zorgverzekering stuurt welke zorg gegeven wordt.", S_MH, B_MH, ["mondhygienist", "riziv-verzekering"])
mis("technicus-rechtstreeks", "Een patiënt kan zijn gebroken prothese bij de tandtechnicus laten herstellen met terugbetaling.",
    "De tandtechnicus heeft geen toegang tot de RIZIV-nomenclatuur; terugbetaling volgt alleen als de tandarts de herstelling voorschrijft.",
    "De tandarts kijkt ook waarom de prothese brak.", S_TT, B_TT, ["mondzorgprofessionals", "riziv-verzekering"])
mis("quota-geweigerd", "Afgestudeerde tandartsen boven het quotum krijgen in België geen RIZIV-nummer.",
    "Er werd nog nooit een afgestudeerde een RIZIV-nummer geweigerd; politiek werd steeds een compromis gevonden.",
    "Het toelatingsexamen is het selectie-instrument.", S_CQ, B_CQ, ["zorgaanbod-planning"])
mis("aantal-vte", "Het aantal tandartsen met een visum toont hoeveel tandheelkundige zorg er beschikbaar is.",
    "Lang niet iedereen met een visum is actief, en het aantal tandartsen is niet het aantal voltijdse equivalenten.",
    "Gewijzigde work-life balance.", S_GT, B_GT, ["zorgaanbod-planning"])
mis("gedeconventioneerd-minder-terug", "Bij een gedeconventioneerde tandarts krijgt de patiënt minder terugbetaald.",
    "De patiënt krijgt hetzelfde bedrag terug, maar betaalt het supplement bovenop zelf.",
    "Impact op de toegankelijkheid.", S_GT, B_GT, ["conventionering"])
mis("remgeld-supplement", "Remgeld en supplement zijn hetzelfde.",
    "Remgeld is het verschil tussen honorarium en terugbetaald bedrag; een supplement van een niet-geconventioneerde tandarts komt daar nog bovenop.",
    "Strikte definitie van de dia.", S_RG, B_RG, ["riziv-verzekering", "conventionering"])
mis("kronen-terugbetaald", "Kronen en bruggen behoren tot het basispakket van de ziekteverzekering.",
    "Kronen, bruggen, de meeste implantaten en esthetische behandelingen worden niet terugbetaald.",
    "Eventueel via een aanvullende verzekering.", S_TB, B_TB, ["riziv-verzekering"])
mis("riziv-betaalt-patient", "Het RIZIV betaalt de patiënt rechtstreeks terug.",
    "Het ziekenfonds is de tussenschakel: het RIZIV geeft geld aan de ziekenfondsen, die de patiënt terugbetalen.",
    "Aansluiting bij een ziekenfonds is verplicht.", S_RZ, B_RZ, ["riziv-verzekering"])

# stellingen
stel("tandarts-beschermd", "De titel 'tandarts' is wettelijk beschermd.", True, "Net als het beroep van mondhygiënist.", S_WE, B_WE, ["mondzorgprofessionals"])
stel("naric", "Een tandarts met een niet-EU-diploma doorloopt de NARIC-procedure, die over volledige of gedeeltelijke gelijkwaardigheid beslist.", True,
     "Vaak moet een deel van de opleiding hernomen worden.", S_WE, B_WE, ["beroep-erkenning"])
stel("geen-attest-voor-nummer", "Je mag geen prestaties attesteren voordat je RIZIV-nummer toegekend is.", True,
     "Na melding van de erkenning.", S_RN, B_RN, ["beroep-erkenning"])
stel("erkende-specialist-terugbetaling", "Sommige behandelingen worden alleen terugbetaald als een erkende specialist ze uitvoert.", True,
     "Bv. bepaalde parodontale behandelingen.", S_RN, B_RN, ["beroep-erkenning", "riziv-verzekering"])
stel("accr-300", "Voor accreditering moet een tandarts minstens 300 verstrekkingen per jaar binnen de verplichte ziekteverzekering uitvoeren.", True,
     "Naast navorming, peerreview, wachtdienst.", S_AC, B_AC, ["accreditering"])
stel("bv-lobby", "Belangenbehartiging, zoals mee onderhandelen over nomenclatuur en honoraria, is een taak van een beroepsvereniging.", True,
     "Naast navorming en praktijkondersteuning.", S_BV, B_BV, ["accreditering"])
stel("mh-voorschrift-arts", "Vandaag kan alleen een tandarts of MKA-arts een reiniging door een mondhygiënist voorschrijven.", True,
     "Een rol in de eerste lijn wordt overwogen.", S_TW, B_TW, ["mondhygienist"])
stel("ouderen-huisarts", "Ouderen die minder goed voor zichzelf zorgen, gaan vaker naar de huisarts maar vaker niet meer naar de tandarts.", True,
     "Daarom is samenwerking in de eerste lijn nodig.", S_TW, B_TW, ["mondzorgprofessionals", "kwetsbare-ouderen"])
stel("mka-domein", "Schisis en speekselklierpathologie behoren tot het domein van de mond-, kaak- en aangezichtschirurg.", True,
     "Erkende medische specialisatie.", S_MKA, B_MKA, ["mondzorgprofessionals"])
stel("contingentering-doel", "Contingentering wil een overaanbod vermijden en de uitgaven van de ziekteverzekering beheersbaar houden.", True,
     "Via quota op RIZIV-nummers.", S_CQ, B_CQ, ["zorgaanbod-planning"])
stel("planningscommissie-adviseert", "De Planningscommissie van de FOD Volksgezondheid adviseert de minister over contingentering.", True,
     "Sinds kort bepalen deelregeringen subquota.", S_HT, B_HT, ["zorgaanbod-planning"])
stel("buitenlands-buiten-quota", "Tandartsen met een buitenlands diploma vallen buiten de quota.", True,
     "Hun kwaliteit blijft een aandachtspunt.", S_GT, B_GT, ["zorgaanbod-planning"])
stel("conventie-60", "Het akkoord tussen tandartsen en ziekenfondsen treedt pas in werking als minstens 60% van de tandartsen toetreedt.", True,
     "Lage conventionering in parodontologie en orthodontie.", S_GT, B_GT, ["conventionering"])
stel("rvt-uit-boot", "Door de hoge deconventionering en de regels rond supplementen vallen patiënten met verhoogde tegemoetkoming uit de boot.", True,
     "Een plan van aanpak is nodig.", S_GT, B_GT, ["conventionering"])
stel("fee-for-service", "De Belgische zorg werkt volgens het fee-for-service-principe: elke prestatie heeft een prijs.", True,
     "Tegenover een vast salaris.", S_FS, B_FS, ["riziv-verzekering"])
stel("riziv-financiering", "Het RIZIV wordt o.a. gefinancierd door sociale zekerheidsbijdragen, de overheid en de remgelden van patiënten.", True,
     "Solidariteitsprincipe.", S_RZ, B_RZ, ["riziv-verzekering"])
stel("basispakket-nomenclatuur", "Zorg buiten de nomenclatuur (het basispakket) is ten laste van de patiënt.", True,
     "Aanvullende verzekering mogelijk.", S_RZ, B_RZ, ["riziv-verzekering"])
stel("kind-volledig", "Voor jongeren tot 18/19 jaar worden preventieve en restauratieve zorgen binnen de nomenclatuur volledig terugbetaald, behalve orthodontie.", True,
     "Volwassenen: 75% tussenkomst.", S_TB, B_TB, ["riziv-verzekering"])
stel("voorkeur-remgeld", "Een rechthebbende met voorkeurregeling betaalt voor een raadpleging geen remgeld.", True,
     "Zonder voorkeurregeling wel.", S_RG, B_RG, ["riziv-verzekering"])
stel("aanvullende-verzekering", "De aanvullende verzekering van het ziekenfonds kan een tussenkomst geven voor kroon- en brugwerk.", True,
     "Naast de verplichte verzekering.", S_BI, B_BI, ["riziv-verzekering"])

# ketens
ket("weg-naar-riziv", "Van student tot tandarts met RIZIV-nummer", S_WE, B_WE, ["beroep-erkenning"], [
    stap("Diploma van de universiteit"),
    stap("Visum van de FOD Volksgezondheid (license to practice)"),
    stap("Erkenning van de bijzondere beroepstitel door de gemeenschap (Departement Zorg)"),
    stap("De erkenningscommissie meldt de erkenning aan het RIZIV"),
    stap("Het RIZIV kent het RIZIV-nummer toe; pas dan mag je prestaties attesteren"),
], [og("Je diploma komt van buiten de EU", "doorloop je eerst de NARIC-procedure", "Volledige of gedeeltelijke gelijkwaardigheid.")],
 mc_=[
    mc("ket:weg-naar-riziv.mc1",
       "Welke voorwaarden moeten vervuld zijn om een RIZIV-nummer als tandarts te krijgen?",
       "Een visum en een erkenning als tandarts",
       [("Alleen een universitair diploma", "Een diploma volstaat niet: visum en erkenning zijn nodig."),
        ("Accreditering en lidmaatschap van een beroepsvereniging", "Accreditering is vrijwillig en komt later."),
        ("Een conventie met het RIZIV", "Conventie gaat over tarieven, niet over het nummer."),
        ("Een geslaagd toelatingsexamen en een visum", "Het toelatingsexamen gaat de opleiding vooraf; erkenning is ook nodig.")],
       S_RN, B_RN, ["beroep-erkenning"]),
])
ket("tekort-tandartsen", "Hoe het huidige tandartsentekort ontstond", S_GT, B_GT, ["zorgaanbod-planning"], [
    stap("Historisch overaanbod, gevolgd door jarenlange lage instroom"),
    stap("Ongunstige leeftijdspiramide met nu een hoge uitstroom"),
    stap("Gewijzigde work-life balance: aantal tandartsen ≠ aantal VTE"),
    stap("Veeleisend beroep en strengere regelgeving → vervroegde uitstroom"),
    stap("Grotere zorgvraag door beter besef van mondgezondheid en een COVID-achterstand"),
], [og("Er is geen overaanbod", "kunnen tandartsen zich deconventioneren zonder patiënten te verliezen", "Gevolg voor de toegankelijkheid.")])
ket("remgeld-berekening", "Wat betaalt de patiënt?", S_RG, B_RG, ["riziv-verzekering", "conventionering"], [
    stap("De tandarts rekent het honorarium aan volgens de nomenclatuur"),
    stap("Het ziekenfonds betaalt het verzekerde deel terug"),
    stap("Het verschil tussen honorarium en terugbetaling is het remgeld"),
    stap("Bij een niet-geconventioneerde tandarts komt er een supplement bovenop"),
], [og("De patiënt heeft een voorkeurregeling", "is het remgeld voor een raadpleging nul", "Verhoogde tegemoetkoming.")],
 mc_=[
    mc("ket:remgeld-berekening.mc1",
       "Een raadpleging kost € 31,84 en de patiënt zonder voorkeurregeling krijgt € 25,84 terug. Hoeveel bedraagt het remgeld?",
       "€ 6",
       [("€ 31,84", "Dat is het volledige honorarium."),
        ("€ 25,84", "Dat is het terugbetaalde bedrag."),
        ("€ 0", "Dat geldt met voorkeurregeling."),
        ("€ 6 plus een supplement, altijd", "Een supplement komt er alleen bij een niet-geconventioneerde tandarts bij.")],
       S_RG, B_RG, ["riziv-verzekering"]),
])

# oefening
oef("terugbetaald", "sorteer", "Terugbetaald of niet?", "Sorteer de tandheelkundige zorg.", S_TB, B_TB, ["riziv-verzekering"],
    ["Terugbetaald (basispakket)", "Niet terugbetaald"], [
        item("Preventief mondonderzoek", "Terugbetaald (basispakket)", "Preventieve mondzorg.", S_TB, B_TB),
        item("Tandsteenverwijdering", "Terugbetaald (basispakket)", "Preventieve mondzorg.", S_TB, B_TB),
        item("Vulling", "Terugbetaald (basispakket)", "Restauratieve zorg.", S_TB, B_TB),
        item("Wortelkanaalbehandeling", "Terugbetaald (basispakket)", "In de nomenclatuur.", S_TB, B_TB),
        item("Tandextractie", "Terugbetaald (basispakket)", "Kleine chirurgie.", S_TB, B_TB),
        item("Kroon of brug", "Niet terugbetaald", "Buiten het basispakket.", S_TB, B_TB),
        item("Esthetische behandeling", "Niet terugbetaald", "Buiten het basispakket.", S_TB, B_TB),
        item("Implantaat bij een 40-jarige", "Niet terugbetaald", "De meeste implantaten niet.", S_TB, B_TB),
    ])
oef("mh-sorteer", "sorteer", "Wat mag de mondhygiënist?", "Sorteer de handeling.", S_MH, B_MH, ["mondhygienist"],
    ["Autonoom", "Op voorschrift", "Toevertrouwd"], [
        item("Poetsinstructie en voedingsadvies", "Autonoom", "Preventie.", S_MH, B_MH),
        item("Professionele reiniging", "Autonoom", "Kerntaak.", S_MH, B_MH),
        item("Een mondbeschermer maken", "Autonoom", "Preventie.", S_MH, B_MH),
        item("Fissuren verzegelen", "Op voorschrift", "Adhesief materiaal zonder invasieve techniek.", S_MH, B_MH),
        item("Scalen en rootplanen tot DPSI 3−", "Op voorschrift", "Supra- en subgingivaal.", S_MH, B_MH),
        item("Afdruk of intra-orale scan", "Op voorschrift", "", S_MH, B_MH),
        item("Subgingivaal reinigen bij DPSI 3+", "Toevertrouwd", "Tandarts blijft verantwoordelijk.", S_MH, B_MH),
        item("Vitale tanden extern bleken", "Toevertrouwd", "", S_MH, B_MH),
        item("Medische beeldvorming", "Toevertrouwd", "", S_MH, B_MH),
    ])

# begrippen
el("beschermd-beroep", "Beschermd beroep", "Beroep waarvan de handelingen wettelijk alleen mogen worden uitgevoerd door wie het diploma heeft (bv. tandarts, mondhygiënist).",
   S_WE, B_WE, ["mondzorgprofessionals"], lijktOp=["Erkend beroep"])
el("visum", "Visum", "De 'license to practice' van de FOD Volksgezondheid: je mag het beroep in België uitoefenen.",
   S_WE, B_WE, ["beroep-erkenning"], familie="fam:tandarts-stappen", lijktOp=["Erkenning", "RIZIV-nummer"])
el("erkenning-titel", "Erkenning (bijzondere beroepstitel)", "Bevestiging door de gemeenschap van de titel algemeen tandarts, parodontoloog of orthodontist.",
   S_WE, B_WE, ["beroep-erkenning"], familie="fam:tandarts-stappen", lijktOp=["Visum"])
el("riziv-nummer", "RIZIV-nummer", "Uniek nummer dat het RIZIV toekent na visum en erkenning; geeft patiënten toegang tot terugbetaling.",
   S_RN, B_RN, ["beroep-erkenning"], familie="fam:tandarts-stappen")
el("naric", "NARIC", "Procedure die bij een niet-EU-diploma de volledige of gedeeltelijke gelijkwaardigheid van de opleiding beoordeelt.",
   S_WE, B_WE, ["beroep-erkenning"])
el("accreditering", "Accreditering", "Vrijwillig kwaliteitslabel van het RIZIV met accrediteringshonorarium; vraagt o.a. navorming, peerreview, wachtdienst en een minimum aantal verstrekkingen.",
   S_AC, B_AC, ["accreditering"])
el("beroepsvereniging", "Beroepsvereniging", "Vereniging die de belangen van de beroepsgroep behartigt, navorming organiseert, de praktijk ondersteunt en het beroep mee ontwikkelt.",
   S_BV, B_BV, ["accreditering"])
el("mondhygienist", "Mondhygiënist", "Erkend paramedisch en beschermd beroep (professionele bachelor) met preventieve mondzorg en gedelegeerde taken als kern.",
   S_MH, B_MH, ["mondhygienist"], familie="fam:zorgberoepen-status")
el("toevertrouwde-handeling", "Toevertrouwde handeling", "Technische handeling die de tandarts aan de mondhygiënist delegeert; de tandarts blijft verantwoordelijk en is in de buurt.",
   S_MH, B_MH, ["mondhygienist"], familie="fam:mh-handelingen", lijktOp=["Handeling op voorschrift"])
el("tandtechnicus", "Tandtechnicus", "Vervaardigt prothesen, kronen en apparatuur op voorschrift; geen erkend gezondheidszorgberoep, niet beschermd, geen toegang tot de nomenclatuur.",
   S_TT, B_TT, ["mondzorgprofessionals"], familie="fam:zorgberoepen-status")
el("contingentering", "Contingentering", "Vastleggen van een maximum aantal nieuwe zorgverleners (quota) dat toegang krijgt tot het beroep of tot terugbetaling; het toelatingsexamen is het selectie-instrument.",
   S_CQ, B_CQ, ["zorgaanbod-planning"])
el("planningscommissie", "Planningscommissie Medisch Aanbod", "Commissie van de FOD Volksgezondheid die de behoefte aan zorgverleners bepaalt en de minister adviseert over quota.",
   S_HT, B_HT, ["zorgaanbod-planning"])
el("vte", "Voltijds equivalent (VTE)", "Uitdrukking van de werkelijke arbeidscapaciteit; het aantal tandartsen is niet het aantal VTE.",
   S_GT, B_GT, ["zorgaanbod-planning"])
el("conventie", "Conventie (akkoord)", "Akkoord tussen tandartsen en ziekenfondsen over de tarieven; wie niet toetreedt, mag een supplement aanrekenen.",
   S_GT, B_GT, ["conventionering"])
el("riziv", "RIZIV", "Rijksinstituut voor Ziekte- en Invaliditeitsverzekering: openbare instelling die de middelen voor geneeskundige verzorging beheert en het basispakket (nomenclatuur) vastlegt.",
   S_RZ, B_RZ, ["riziv-verzekering"])
el("ziekenfonds", "Ziekenfonds (mutualiteit)", "Verplichte tussenschakel tussen het RIZIV en de burger, die de patiënt terugbetaalt en eigen accenten kan leggen.",
   S_RZ, B_RZ, ["riziv-verzekering"])
el("nomenclatuur", "Nomenclatuur", "Lijst van geneeskundige verstrekkingen die de ziekteverzekering vergoedt: het basispakket.",
   S_RZ, B_RZ, ["riziv-verzekering"])
el("fee-for-service", "Fee for service", "Betalingssysteem waarin elke prestatie een prijs heeft, tegenover een vast salaris.",
   S_FS, B_FS, ["riziv-verzekering"])
el("derdebetaler", "Derdebetalersregeling", "De zorgverlener wordt rechtstreeks door de ziekteverzekering vergoed; de patiënt betaalt alleen het remgeld.",
   S_FS, B_FS, ["riziv-verzekering"], familie="fam:directe-derdebetaler", lijktOp=["Directe betaling"])
el("remgeld", "Remgeld", "Het verschil tussen het honorarium en het terugbetaalde bedrag.",
   S_RG, B_RG, ["riziv-verzekering"], lijktOp=["Supplement"])
el("supplement", "Supplement", "Bedrag dat een niet-geconventioneerde tandarts bovenop het officiële tarief aanrekent; volledig ten laste van de patiënt.",
   S_RG, B_RG, ["conventionering"], lijktOp=["Remgeld"])
el("verhoogde-tegemoetkoming", "Verhoogde tegemoetkoming (voorkeurregeling)", "Statuut met hogere terugbetaling, bv. geen remgeld voor een raadpleging.",
   S_RG, B_RG, ["riziv-verzekering"])
el("aanvullende-verzekering", "Aanvullende verzekering", "Extra verzekering van het ziekenfonds, bovenop de verplichte, met bv. tussenkomsten voor kroon- en brugwerk of orthodontie.",
   S_BI, B_BI, ["riziv-verzekering"])
