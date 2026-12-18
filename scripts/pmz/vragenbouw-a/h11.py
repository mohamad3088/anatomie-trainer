from common import *

con("volksgezondheid", "Maatschappelijke gezondheidszorg en definities van gezondheid", "PM11")
con("his-hes", "HIS tegenover HES en andere databronnen", "PM11")
con("ohdres", "OHDRES en de Belgische Gezondheidsenquête", "PM11")
con("mondgezondheid-cijfers", "Wat de Belgische cijfers leren (ongelijkheid, zorgnood)", "PM11")

S_DEF = "pm11-overleven-naar-welzijn"; B_DEF = "H11 · Van overleven naar welzijn"
S_HH = "pm11-hes-his"; B_HH = "H11 · HES en HIS"
S_SC = "pm11-sciensano-belgische-gezondheidsenquete"; B_SC = "H11 · Sciensano en de Belgische Gezondheidsenquête"
S_OH = "pm11-ohdres-2023-2024-drie"; B_OH = "H11 · OHDRES 2023–2024: drie gekoppelde datasets"
S_CI = "pm11-wat-leren-cijfers"; B_CI = "H11 · Wat leren de cijfers?"
S_AB = "pm11-andere-bronnen-mondgezondheidsdata"; B_AB = "H11 · Andere bronnen van mondgezondheidsdata"

fam("his-hes", "Health Interview Survey of Health Examination Survey?", S_HH, B_HH, ["his-hes"], [
    lid("Health Examination Survey (HES)", S_HH, B_HH, "Gegevens op basis van klinisch onderzoek of testen: de onderzoeker meet zelf (bloeddruk, DMFT).",
        "Objectief, vraagt training en calibratie.", indicatie="Bv. NHANES (VS), het mondonderzoek van OHDRES."),
    lid("Health Interview Survey (HIS)", S_HH, B_HH, "Gegevens over gezondheid en gewoonten op basis van interview of vragenlijst (zelfrapportering).",
        "Zelfrapportering.", indicatie="Bv. de Belgische Gezondheidsenquête."),
], paren=[verschil("Health Examination Survey (HES)", "Health Interview Survey (HIS)", "Een HES meet klinisch (de onderzoeker onderzoekt), een HIS vraagt (de persoon rapporteert zelf).")],
 mc_=[
    mc("fam:his-hes.mc1",
       "Een onderzoeker meet bij een representatieve steekproef de DMFT en de DPSI-score. Wat voor gegevensverzameling is dat?",
       "Een Health Examination Survey",
       [("Een Health Interview Survey", "Een HIS steunt op interview of vragenlijst, niet op klinisch onderzoek."),
        ("Een registratie van zorgconsumptie via het IMA", "Die toont terugbetaalde prestaties, geen klinische metingen."),
        ("Een kadaster van tandartsen", "Dat beschrijft de zorgverstrekkers, niet de bevolking."),
        ("Een gevalsbeschrijving", "Dat is één patiënt, geen survey.")],
       S_HH, B_HH, ["his-hes"]),
    mc("fam:his-hes.mc2",
       "Welke vraag beantwoord je het best met een Health Interview Survey?",
       "Hoeveel mensen zeggen dat ze het voorbije jaar naar de tandarts gingen",
       [("Hoeveel tanden met cariës, vullingen of extracties de gemiddelde 35-jarige heeft", "Dat vraagt een klinisch onderzoek (HES)."),
        ("Hoe diep de pockets zijn bij 65-plussers", "Dat moet gemeten worden (HES, DPSI)."),
        ("Hoeveel erosie er voorkomt volgens de BEWE-index", "BEWE is een klinische score (HES)."),
        ("Hoeveel tandartsen er per gemeente actief zijn", "Dat staat in het kadaster van de FOD Volksgezondheid.")],
       S_HH, B_HH, ["his-hes"]),
])

fam("databronnen", "Welke databron levert wat?", S_AB, B_AB, ["his-hes"], [
    lid("Sciensano", S_SC, B_SC, "Federaal onderzoeksinstituut voor volksgezondheid.", "HIS, HES, OHDRES; beleidsadvies, infectieziekten."),
    lid("RIZIV en IMA", S_AB, B_AB, "Ziekteverzekering en Intermutualistisch Agentschap.", "Consumptie van terugbetaalde zorg."),
    lid("FOD Volksgezondheid", S_AB, B_AB, "Federaal ministerie.", "Kadaster van tandartsen (aantal, spreiding, leeftijd); PlanCAD voor de Planningscommissie."),
    lid("Ministerie van Onderwijs", S_AB, B_AB, "Onderwijsdatabanken.", "Tandartsen en mondhygiënisten in opleiding."),
    lid("CLB's en Kind en Gezin", S_AB, B_AB, "Preventieve diensten voor kinderen.", "Gedetecteerde problemen en geregistreerde gewoonten."),
], mc_=[
    mc("fam:databronnen.mc1",
       "Waar vind je hoeveel terugbetaalde tandheelkundige prestaties er in België uitgevoerd werden?",
       "Bij het RIZIV en het Intermutualistisch Agentschap",
       [("In de Belgische Gezondheidsenquête van Sciensano", "De HIS bevraagt zelfgerapporteerd tandartsbezoek, geen terugbetaalde prestaties."),
        ("In het kadaster van de FOD Volksgezondheid", "Dat beschrijft de zorgverstrekkers."),
        ("In de opleidingsdatabanken van het ministerie van Onderwijs", "Die gaan over studenten in opleiding."),
        ("Bij Kind en Gezin", "Kind en Gezin registreert gewoonten en problemen bij jonge kinderen.")],
       S_AB, B_AB, ["his-hes"]),
])

fam("gezondheidsdefinities", "Hoe evolueerde de definitie van gezondheid?", S_DEF, B_DEF, ["volksgezondheid"], [
    lid("Winslow (1920)", S_DEF, B_DEF, "Ziekte voorkomen, leven verlengen, fysieke gezondheid en efficiëntie bevorderen via georganiseerde inspanningen.",
        "Focus op levensduur en fysieke gezondheid; nog geen levenskwaliteit."),
    lid("Pickett & Hanlon (1990)", S_DEF, B_DEF, "Publieke middelen inzetten om afhankelijkheid door ziekte of letsel te voorkomen.", "Focus op afhankelijkheid voorkomen."),
    lid("Institute of Medicine (1988)", S_DEF, B_DEF, "Omstandigheden verzekeren waarin mensen gezond kunnen zijn.", "Focus op een gezonde omgeving."),
    lid("WHO (1948)", S_DEF, B_DEF, "Een toestand van volledig lichamelijk, geestelijk en sociaal welzijn, niet slechts de afwezigheid van ziekte.",
        "Multidimensionaliteit."),
], mc_=[
    mc("fam:gezondheidsdefinities.mc1",
       "Wat is het kernidee van de WHO-definitie van gezondheid?",
       "Multidimensionaliteit: lichamelijk, geestelijk en sociaal welzijn",
       [("Gezondheid is in de eerste plaats de afwezigheid van ziekte of gebrek", "Dat is het biomedische model dat de WHO net verruimt."),
        ("Gezondheid is een zo lang mogelijke levensverwachting", "Dat is het model van overleving."),
        ("Gezondheid is afhankelijkheid voorkomen", "Dat is de focus van Pickett & Hanlon."),
        ("Gezondheid is vooral fysieke efficiëntie", "Dat sluit aan bij Winslow.")],
       S_DEF, B_DEF, ["volksgezondheid"]),
])

# misvattingen
mis("mondgezondheid-eiland", "Mondgezondheid staat los van de algemene volksgezondheid.",
    "Mondgezondheid is geen apart eiland maar een deel van de algemene volksgezondheid; de definities van public health en oral public health lijken sterk op elkaar.",
    "Ook andere zorgverleners moeten aandacht hebben voor de mond.", S_DEF, B_DEF, ["volksgezondheid"])
mis("specialisme", "Maatschappelijke mondzorg is in België een erkend tandheelkundig specialisme.",
    "Het is geen erkend specialisme en er is geen specifieke opleiding; de rol wordt deels opgenomen door beroepsverenigingen en organen zoals Gezonde Mond.",
    "Vrij recent aan de universiteiten opgericht.", "pm11-mondgezondheid-lang-vergeten-kind", "H11 · Mondgezondheid: lang een vergeten kind", ["volksgezondheid"])
mis("his-klinisch", "De Belgische Gezondheidsenquête (HIS) is een klinisch onderzoek van de deelnemers.",
    "De HIS is een interview- en vragenlijstenquête; het klinische mondonderzoek gebeurt apart in OHDRES (HES).",
    "Beide werden in 2023–2024 gekoppeld.", S_SC, B_SC, ["his-hes"])
mis("ima-alles", "Via de IMA-gegevens zie je alle tandzorg die iemand kreeg.",
    "Alleen zorg die via de verplichte ziekteverzekering terugbetaald wordt, is zichtbaar; wat iemand volledig zelf betaalt, niet.",
    "Beperking van de zorgconsumptiedata.", S_OH, B_OH, ["ohdres"])
mis("ouderen-klagen", "Omdat 75-plussers het minst klagen over hun mond, is hun mondgezondheid het best.",
    "Paradoxaal is hun mondgezondheid objectief het slechtst; wie geen probleem ervaart, heeft weinig motivatie om iets te doen.",
    "Onderzoek de discrepantie kwantitatief én kwalitatief.", S_CI, B_CI, ["mondgezondheid-cijfers"])
mis("zorgnood-ouderen-enkel", "Niet-ingevulde tandheelkundige zorgnood komt bijna alleen bij ouderen voor.",
    "Ook jongvolwassenen (25–34 jaar) melden vaak een niet-ingevulde zorgnood: na 19 jaar valt de bijna volledige terugbetaling weg en krijgt de mond minder aandacht.",
    "Naast de 75-plussers.", S_CI, B_CI, ["mondgezondheid-cijfers"])
mis("ongelijkheid-verdwenen", "Door de betere preventie zijn de sociale verschillen in mondgezondheid verdwenen.",
    "Sterke sociale ongelijkheden blijven bestaan; wie geen diploma secundair heeft, is veel vaker tandeloos, en dat verschil blijft door alle enquêtes heen.",
    "Opleiding is een sterke determinant.", S_CI, B_CI, ["mondgezondheid-cijfers"])

# stellingen
stel("winslow-levenskwaliteit", "De definitie van Winslow (1920) had al veel aandacht voor levenskwaliteit en psychisch welzijn.", False,
     "Winslow focust op levensduur, fysieke gezondheid en efficiëntie.", S_DEF, B_DEF, ["volksgezondheid"])
stel("uhc", "Universal health coverage betekent dat iedereen in de maatschappij recht heeft op basiszorg.", True,
     "In België volgens het solidariteitsprincipe.", S_DEF, B_DEF, ["volksgezondheid"])
stel("hiap", "Health in all policies betekent dat gezondheid meeweegt bij alle beleidsbeslissingen, ook bij mobiliteit en stadsplanning.", True,
     "Bv. de bouw van een luchthaven.", S_DEF, B_DEF, ["volksgezondheid"])
stel("top10-individu", "De verwezenlijkingen in de top 10 van maatschappelijke gezondheidszorg zijn zaken die je als individu niet kan organiseren.", True,
     "Bv. een drinkwaternet.", "pm11-top-10-maatschappelijke-gezondheidszorg", "H11 · Top 10 van maatschappelijke gezondheidszorg", ["volksgezondheid"])
stel("argentinie", "Een maatregel voor de algemene gezondheid kan een mondprobleem veroorzaken, zoals suikerrijke voedselsteun die de cariës deed stijgen.", True,
     "Voorbeeld uit Argentinië.", "pm11-top-10-maatschappelijke-gezondheidszorg", "H11 · Top 10 van maatschappelijke gezondheidszorg", ["volksgezondheid"])
stel("lalonde-zorg-overheid", "In het model van Lalonde worden de gezondheidszorgvoorzieningen vooral door de overheid beïnvloed.", True,
     "Biologie is weinig veranderbaar, leefstijl door het individu.", "pm11-wat-bepaalt-gezondheid-model", "H11 · Wat bepaalt gezondheid? Het model van Lalonde", ["lalonde"])
stel("steekproef-representatief-his", "Een steekproef voor een gezondheidsenquête moet representatief zijn voor de bevolking.", True,
     "Alleen op de universiteit rekruteren mist de ouderen.", "pm11-waarom-data", "H11 · Waarom data?", ["his-hes"])
stel("nhanes", "NHANES is de Health Examination Survey van de VS, met onderzoek in mobiele eenheden.", True,
     "Georganiseerd door de CDC.", S_HH, B_HH, ["his-hes"])
stel("riziv-opdrachtgever", "Het RIZIV is de opdrachtgever van de Belgische Gezondheidsenquête.", True,
     "Sciensano organiseert ze.", S_SC, B_SC, ["his-hes", "ohdres"])
stel("his-4-5", "De Belgische Gezondheidsenquête wordt om de 4 à 5 jaar herhaald.", True, "Sinds 1997.", S_SC, B_SC, ["ohdres"])
stel("ohdres-drie", "OHDRES 2023–2024 koppelt interviewdata, klinische data en zorgconsumptiedata via het rijksregisternummer.", True,
     "Zo krijg je een gezondheidsprofiel per persoon.", S_OH, B_OH, ["ohdres"])
stel("cariesvrij-stijgt", "Het aandeel cariësvrije Belgen (DMFT = 0) steeg, vooral bij jongeren.", True,
     "Preventie werkt; extra aandacht voor adolescenten en jongvolwassenen.", S_CI, B_CI, ["mondgezondheid-cijfers", "cariestrends"])
stel("leeftijd-afname", "De mondgezondheid neemt af met de leeftijd.", True, "Een uitdaging voor de toekomst.", S_CI, B_CI, ["mondgezondheid-cijfers"])
stel("plancad", "PlanCAD koppelt verschillende databronnen voor de Planningscommissie van de FOD Volksgezondheid.", True,
     "Analytisch model en databestand.", S_AB, B_AB, ["his-hes"])

# begrippen
el("volksgezondheid", "Volksgezondheid (public health)", "De wetenschap en kunst van ziekte voorkomen, gezondheid bevorderen en levenskwaliteit verbeteren via georganiseerde inspanningen en geïnformeerde keuzes van maatschappij, organisaties, gemeenschappen en individuen.",
   S_DEF, B_DEF, ["volksgezondheid"])
el("who-gezondheid", "Gezondheid (WHO, 1948)", "Een toestand van volledig lichamelijk, geestelijk en sociaal welzijn en niet slechts de afwezigheid van ziekte of gebrek; kernidee multidimensionaliteit.",
   S_DEF, B_DEF, ["volksgezondheid"], familie="fam:gezondheidsdefinities")
el("uhc", "Universal health coverage", "Iedereen die deel uitmaakt van de maatschappij heeft recht op basiszorg; in België betaald uit belastingen en sociale bijdragen volgens het solidariteitsprincipe.",
   S_DEF, B_DEF, ["volksgezondheid"])
el("hiap", "Health in all policies", "Gezondheid hoort mee aan tafel bij alle beleidsbeslissingen, ook bij stadsplanning en mobiliteit.",
   S_DEF, B_DEF, ["volksgezondheid"])
el("hes", "Health Examination Survey (HES)", "Gegevensverzameling op basis van klinisch onderzoek of testen door de onderzoeker (bv. NHANES, het mondonderzoek van OHDRES).",
   S_HH, B_HH, ["his-hes"], familie="fam:his-hes", lijktOp=["Health Interview Survey"], z2=True)
el("his", "Health Interview Survey (HIS)", "Gegevensverzameling over gezondheid en gewoonten via interview of vragenlijst (zelfrapportering), bv. de Belgische Gezondheidsenquête.",
   S_HH, B_HH, ["his-hes"], familie="fam:his-hes", lijktOp=["Health Examination Survey"], z2=True)
el("nhanes", "NHANES", "National Health and Nutrition Examination Survey: de Health Examination Survey van de VS (CDC), met interviews en onderzoek in mobiele eenheden.",
   S_HH, B_HH, ["his-hes"])
el("sciensano", "Sciensano", "Belgisch federaal onderzoeksinstituut voor volksgezondheid dat gezondheidsgegevens verzamelt en vertaalt naar beleidsadvies; organiseert de Belgische Gezondheidsenquête.",
   S_SC, B_SC, ["his-hes"], familie="fam:databronnen")
el("ima", "Intermutualistisch Agentschap (IMA)", "Databank van de ziekenfondsen met de terugbetaalde zorg (consumptie van zorg); toont niet wat volledig zelf betaald wordt.",
   S_OH, B_OH, ["ohdres"], familie="fam:databronnen")
el("plancad", "PlanCAD", "Analytisch model en databestand dat databronnen koppelt voor de Planningscommissie van de FOD Volksgezondheid.",
   S_AB, B_AB, ["his-hes"])
