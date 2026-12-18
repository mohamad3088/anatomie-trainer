from common import *

con("beleid", "Beleid: wie maakt het (WHO, FDI, overheden)", "PM12")
con("bevoegdheden", "Federaal tegenover Vlaams: wie is bevoegd voor wat", "PM12")
con("regelgeving", "Van beleid naar regelgeving: decreet en koninklijk besluit", "PM12")
con("adviesorganen", "Adviesorganen: HGR, KCE, Raad voor Tandheelkunde, TTR, Sciensano", "PM12")
con("gezonde-mond", "Gezonde Mond en settinggericht beleid", "PM12")
con("common-risk-factor", "Common risk factor approach", "PM12")
con("gezondheidsbevordering", "Gezondheidsbevordering en determinanten van gezondheidsgedrag", "PM12")

S_WHO = "pm12-wereldgezondheidsorganisatie"; B_WHO = "H12 · De Wereldgezondheidsorganisatie (WHO)"
S_FDI = "pm12-fdi-world-dental-federation"; B_FDI = "H12 · De FDI World Dental Federation"
S_GG = "pm12-gemeenschappen-gewesten-zes-regeringen"; B_GG = "H12 · Gemeenschappen, gewesten en zes regeringen"
S_FV = "pm12-federaal-tegenover-gemeenschappen"; B_FV = "H12 · Federaal tegenover gemeenschappen"
S_BZ = "pm12-beleid-naar-zorg-terrein"; B_BZ = "H12 · Van beleid naar zorg op het terrein"
S_AO = "pm12-adviesorganen-voor-mondgezondheidsbeleid"; B_AO = "H12 · Adviesorganen voor het mondgezondheidsbeleid"
S_GM = "pm12-gezonde-mond-vlaams-instituut"; B_GM = "H12 · Gezonde Mond: het Vlaams Instituut Mondgezondheid"
S_PN = "pm12-preventieniveaus-toegepast-caries"; B_PN = "H12 · De preventieniveaus, toegepast op cariës"
S_CRF = "pm12-common-risk-factor-approach"; B_CRF = "H12 · De common risk factor approach"
S_GB = "pm12-gezondheidsbevordering-controle-geven-aan"; B_GB = "H12 · Gezondheidsbevordering: controle geven aan het individu"
S_GD = "pm12-wat-bepaalt-gezondheidsgedrag"; B_GD = "H12 · Wat bepaalt gezondheidsgedrag?"

fam("who-fdi", "WHO of FDI?", S_FDI, B_FDI, ["beleid"], [
    lid("WHO", S_WHO, B_WHO, "Gezondheidsagentschap van de Verenigde Naties (Genève, 194 lidstaten).",
        "Heeft alleen de gezondheid van de bevolking als belang; richtlijnen, monitoring, resolutie mondgezondheid 2021."),
    lid("FDI World Dental Federation", S_FDI, B_FDI, "Federatie van ± 200 nationale tandheelkundige verenigingen.",
        "Wil betere mondgezondheid, maar verdedigt ook de belangen van tandartsen; World Oral Health Day."),
], paren=[verschil("WHO", "FDI World Dental Federation", "De WHO dient alleen de volksgezondheid; de FDI is een federatie van beroepsverenigingen die ook de belangen van tandartsen verdedigt.")],
 mc_=[
    mc("fam:who-fdi.mc1",
       "Wat is het belangrijkste verschil in insteek tussen de WHO en de FDI?",
       "De FDI verdedigt naast de mondgezondheid ook de belangen van tandartsen.",
       [("De WHO houdt zich niet bezig met mondgezondheid.", "De WHO stemde in 2021 net een resolutie over mondgezondheid."),
        ("De adviezen van de FDI zijn juridisch bindend voor de lidstaten, die van de WHO niet.", "Geen van beide geeft juridisch bindende adviezen."),
        ("De FDI is een agentschap van de Verenigde Naties.", "De WHO is het VN-agentschap; de FDI is een beroepsfederatie."),
        ("De WHO vertegenwoordigt de nationale tandartsenverenigingen.", "Dat doet de FDI.")],
       S_FDI, B_FDI, ["beleid"]),
])

fam("federaal-vlaams", "Federaal of Vlaams?", S_FV, B_FV, ["bevoegdheden"], [
    lid("Federaal niveau", S_FV, B_FV, "De individuele zorg tussen zorgverlener en patiënt en het geld daarvoor.",
        "RIZIV, nomenclatuur, terugbetaling, accreditering, workforceplanning (quota)."),
    lid("Vlaamse Gemeenschap", S_FV, B_FV, "Alles wat rond de mensen georganiseerd wordt.",
        "Preventieprogramma's, gezondheidseducatie, schoolgezondheidszorg, woonzorgcentra; via het Departement Zorg en Gezonde Mond."),
], mc_=[
    mc("fam:federaal-vlaams.mc1",
       "Welk beleidsniveau is bevoegd voor de terugbetaling van tandzorg?",
       "Het federale niveau, via het RIZIV",
       [("De Vlaamse Gemeenschap, via het Departement Zorg", "Vlaanderen is bevoegd voor preventie, niet voor terugbetaling."),
        ("Het Vlaams Gewest, want het gaat om zorg op Vlaams grondgebied", "Gewesten zijn bevoegd voor territoriale materies zoals economie en milieu."),
        ("De WHO", "De WHO geeft niet-bindende adviezen."),
        ("Gezonde Mond", "Dat is een partnerorganisatie voor preventie in Vlaanderen.")],
       S_FV, B_FV, ["bevoegdheden"]),
    mc("fam:federaal-vlaams.mc2",
       "Een minister wil een programma voor mondgezondheidsbevordering in Vlaamse scholen opzetten. Wie is daarvoor bevoegd?",
       "De Vlaamse minister bevoegd voor Volksgezondheid",
       [("De federale minister van Volksgezondheid, via de FOD Volksgezondheid", "Federaal gaat over terugbetaling, nomenclatuur en quota."),
        ("Het RIZIV", "Het RIZIV regelt de terugbetaling van zorg."),
        ("De Raad voor Tandheelkunde", "Dat is een adviesorgaan zonder beslissingsmacht."),
        ("De Waalse Regering", "Die is bevoegd voor gewestelijke materies in Wallonië.")],
       S_FV, B_FV, ["bevoegdheden"]),
])

fam("decreet-kb", "Decreet of koninklijk besluit?", S_BZ, B_BZ, ["regelgeving"], [
    lid("Decreet", S_BZ, B_BZ, "Een 'Vlaamse wet'.", "Ontwerp door de regering → advies Raad van State → stemming in het Vlaams Parlement → Belgisch Staatsblad."),
    lid("Koninklijk besluit", S_BZ, B_BZ, "Federale uitvoeringsregelgeving.",
        "Ontwerp → Inspectie van Financiën → Raad van State → ministerraad → ondertekening door de koning → Belgisch Staatsblad."),
], mc_=[
    mc("fam:decreet-kb.mc1",
       "Welke stap hoort bij een koninklijk besluit maar niet bij een decreet?",
       "Ondertekening door de koning en de bevoegde ministers",
       [("Een advies van de Raad van State over het ontwerp vóór de goedkeuring", "Dat hoort bij beide."),
        ("Publicatie in het Belgisch Staatsblad", "Dat hoort bij beide."),
        ("Stemming in het Vlaams Parlement", "Dat hoort net bij een decreet."),
        ("Een ontwerp opgesteld door de regering", "Beide starten met een ontwerp.")],
       S_BZ, B_BZ, ["regelgeving"]),
])

fam("adviesorganen", "Welk adviesorgaan?", S_AO, B_AO, ["adviesorganen"], [
    lid("Hoge Gezondheidsraad (HGR)", S_AO, B_AO, "Belangrijkste onafhankelijke wetenschappelijke adviesorgaan voor volksgezondheid.",
        "Adviseert wat wetenschappelijk aanbevolen is; enkel adviserend.", indicatie="Bv. advies over fluoride ter voorkoming van cariës."),
    lid("Kenniscentrum (KCE)", S_AO, B_AO, "Federaal centrum voor onafhankelijk onderzoek.",
        "Onderzoekt welke zorg werkt en hoe ze best georganiseerd en gefinancierd wordt (HTA, richtlijnen); enkel adviserend.",
        indicatie="Bv. richtlijn rationeel antibioticagebruik in de tandartspraktijk."),
    lid("Raad voor Tandheelkunde", S_AO, B_AO, "Wettelijk adviesorgaan bij de federale minister.",
        "Adviseert over de uitoefening van de tandheelkunde (opleiding, bekwaamheden, kwaliteit, specialisaties)."),
    lid("Technisch Tandheelkundige Raad (TTR)", S_AO, B_AO, "Werkgroep binnen het RIZIV.", "Adviseert over nomenclatuur, prestaties en terugbetaling."),
    lid("Sciensano", S_AO, B_AO, "Federaal onderzoeksinstituut.", "Geen adviesorgaan in strikte zin; levert epidemiologische gegevens."),
], mc_=[
    mc("fam:adviesorganen.mc1",
       "Welk orgaan adviseert over wat een tandheelkundige behandeling kost en hoeveel de patiënt terugkrijgt?",
       "De Technisch Tandheelkundige Raad",
       [("De Hoge Gezondheidsraad", "De HGR adviseert wat wetenschappelijk aanbevolen is."),
        ("De Raad voor Tandheelkunde bij de federale minister", "Die adviseert over de uitoefening van het beroep."),
        ("Sciensano", "Sciensano levert gegevens, geen terugbetalingsadvies."),
        ("Het KCE", "Het KCE onderzoekt welke zorg werkt en hoe ze georganiseerd en gefinancierd wordt, maar adviseert niet over de nomenclatuurtarieven.")],
       S_AO, B_AO, ["adviesorganen"], tc=True,
       twijfel="Het KCE onderzoekt ook financiering; de TTR is volgens de bron het orgaan voor nomenclatuur en terugbetaling. Afleider KCE nakijken op dubbelzinnigheid."),
    mc("fam:adviesorganen.mc2",
       "Welke van deze organen heeft beslissingsmacht over het mondgezondheidsbeleid?",
       "Geen van deze adviesorganen: de politiek beslist",
       [("De Hoge Gezondheidsraad, als belangrijkste wetenschappelijk adviesorgaan", "De HGR is enkel adviserend."),
        ("Het KCE", "Het KCE is enkel adviserend."),
        ("De Raad voor Tandheelkunde", "Een wettelijk adviesorgaan, geen beslissingsorgaan."),
        ("Sciensano", "Sciensano levert gegevens ter onderbouwing.")],
       S_AO, B_AO, ["adviesorganen"]),
])

fam("gedragsdeterminanten", "Context, competenties of drijfveren?", S_GD, B_GD, ["gezondheidsbevordering"], [
    lid("Context", S_GD, B_GD, "Mag en kan het hier?", "Aanbod, sociale normen, betaalbaarheid, marketing, regels."),
    lid("Competenties", S_GD, B_GD, "Kan ik het?", "Motorische vaardigheden, kennis, health literacy, gedragsregulatie."),
    lid("Drijfveren", S_GD, B_GD, "Wil ik het?", "Eigen-effectiviteit, attitude, uitkomstverwachting, risicoperceptie, gewoonten; het moeilijkst te beïnvloeden."),
], mc_=[
    mc("fam:gedragsdeterminanten.mc1",
       "Een patiënt zegt: 'Ik doe moeite, maar de tandarts vindt toch altijd weer tandsteen.' Welke determinant van gezondheidsgedrag speelt hier?",
       "Een drijfveer: een lage uitkomstverwachting",
       [("De context: het aanbod van mondzorg ontbreekt", "Hij gaat naar de tandarts; het aanbod is er."),
        ("Een competentie: hij kan niet poetsen door artrose", "Er is geen sprake van een motorisch probleem."),
        ("De context: een sociale norm waarin tandsteen normaal is", "Dat is een ander voorbeeld uit de les; hier gaat het over zijn verwachting."),
        ("Een competentie: onvoldoende health literacy", "Hij begrijpt wat hij moet doen, maar verwacht er geen resultaat van.")],
       S_GD, B_GD, ["gezondheidsbevordering"]),
])

# misvattingen
mis("who-bindend", "Adviezen van de WHO zijn juridisch bindend voor de lidstaten.",
    "Ze zijn niet juridisch bindend; een land dat serieus genomen wil worden, engageert zich wel om ze te volgen.",
    "Er volgt geen boete.", S_WHO, B_WHO, ["beleid"])
mis("cariës-zeldzaam-ncd", "Mondziekten zijn wereldwijd een kleine groep niet-overdraagbare ziekten naast hart- en vaatziekten en diabetes.",
    "Mondziekten zijn de meest voorkomende niet-overdraagbare ziekte: bijna de helft van de wereldbevolking heeft er een.",
    "WHO Global Oral Health Status Report 2022.", S_WHO, B_WHO, ["beleid"])
mis("gewest-gezondheid", "Preventieve mondzorg in Vlaanderen valt onder het Vlaams Gewest.",
    "Gezondheidsbevordering en preventie zijn gemeenschapsbevoegdheden (verbonden met mensen); gewesten gaan over grondgebied (economie, milieu, mobiliteit).",
    "Vlaamse Gemeenschap en Gewest hebben wel één regering.", S_GG, B_GG, ["bevoegdheden"])
mis("vlaams-terugbetaling", "De Vlaamse minister beslist over de terugbetaling van tandzorg.",
    "Terugbetaling, nomenclatuur, accreditering en quota zijn federaal (RIZIV); Vlaanderen doet preventie en gezondheidseducatie.",
    "Federaal = individuele zorg en het geld daarvoor.", S_FV, B_FV, ["bevoegdheden"])
mis("hgr-beslist", "De Hoge Gezondheidsraad beslist welke preventieve maatregelen ingevoerd worden.",
    "De HGR is enkel adviserend; de politiek beslist.",
    "Wetenschap is niet gelijk aan politiek.", S_AO, B_AO, ["adviesorganen"])
mis("sciensano-advies", "Sciensano is het belangrijkste adviesorgaan voor het mondgezondheidsbeleid.",
    "Sciensano is geen adviesorgaan in strikte zin: het levert epidemiologische gegevens. Het belangrijkste onafhankelijke wetenschappelijke adviesorgaan is de Hoge Gezondheidsraad.",
    "Verwar gegevens en advies niet.", S_AO, B_AO, ["adviesorganen"])
mis("overheid-voert-zelf-uit", "De Vlaamse overheid voert haar preventieve mondzorgbeleid zelf uit.",
    "Ze werkt met een partnerorganisatie: Gezonde Mond, het Vlaams Instituut Mondgezondheid.",
    "Een consortium van opleidingen en beroepsverenigingen.", S_GM, B_GM, ["gezonde-mond"])
mis("gezonde-mond-patienten", "De website van Gezonde Mond richt zich vooral rechtstreeks tot patiënten.",
    "Ze richt zich vooral op intermediairs: mensen die de schakel vormen naar een doelgroep (zorgverleners, leerkrachten, buurtwerkers).",
    "Daarnaast info voor tandartsen en mondhygiënisten.", S_GM, B_GM, ["gezonde-mond"])
mis("na-vulling-klaar", "Na een geslaagde vulling is de preventie bij die patiënt afgerond.",
    "De grootste risicofactor voor cariës is al cariës gehad hebben; na een curatieve behandeling begint de secundaire en tertiaire preventie pas.",
    "Cariës voorspelt cariës.", S_PN, B_PN, ["preventieniveaus"])
mis("mond-apart", "Mondgezondheid bevorder je het best met aparte mondgezondheidscampagnes.",
    "Volgens de common risk factor approach pak je de gedeelde risicofactoren (vrije suikers, tabak, alcohol, hygiëne) samen met de algemene gezondheid aan.",
    "Een suikertaks helpt mond én lichaam.", S_CRF, B_CRF, ["common-risk-factor"])
mis("kennis-volstaat", "Als patiënten weten wat ze moeten doen, veranderen ze hun gedrag.",
    "Weten is meestal niet het probleem; gedrag hangt af van context, competenties en vooral drijfveren.",
    "Motivatie is het moeilijkst.", S_GD, B_GD, ["gezondheidsbevordering"])
mis("autoritair-werkt", "Een autoritaire aanpak ('ik leg uit, de volgende keer controleer ik') is de beste manier om gedrag te veranderen.",
    "Een autoritaire aanpak werkt niet; geef de patiënt autonomie en eigenaarschap en versterk zijn eigen-effectiviteit.",
    "Motiverende gespreksvoering.", S_GD, B_GD, ["gezondheidsbevordering", "motiverende-gespreksvoering"])
mis("preventie-politiek-makkelijk", "Omdat preventie kostenefficiënt is, kiezen beleidsmakers er vanzelf voor.",
    "Het rendement van preventie is uitgesteld, terwijl beleid vaak op korte termijn denkt; en de winst van Vlaamse preventie komt bij de federale ziekteverzekering terecht.",
    "Wie betaalt, plukt de vruchten niet.", "pm12-take-home-mondgezondheid-is", "H12 · Take-home; Federaal tegenover gemeenschappen", ["bevoegdheden", "beleid"])

# stellingen
stel("beleid-def", "Beleid is de systematische manier waarop een overheid of organisatie keuzes maakt, maatregelen neemt en middelen inzet om doelen te bereiken.", True,
     "Doel, plan, middelen.", "pm12-wat-is-beleid-wie", "H12 · Wat is beleid, en wie maakt het?", ["beleid"])
stel("who-2021", "In 2021 stemde de World Health Assembly een resolutie om mondgezondheid van een curatieve naar een preventieve aanpak te brengen.", True,
     "Gevolgd door de GOHAP en de Bangkok-verklaring.", S_WHO, B_WHO, ["beleid"])
stel("bangkok", "De Bangkok-verklaring van de WHO stelt: 'No health without oral health'.", True, "2024.", S_WHO, B_WHO, ["beleid"])
stel("zes-regeringen", "België heeft zes regeringen, en dus meerdere ministers van Volksgezondheid.", True,
     "Vlaamse Gemeenschap en Gewest zijn samengevoegd.", S_GG, B_GG, ["bevoegdheden"])
stel("vaccin-organisatie", "Bij vaccinatie is het federale niveau bevoegd voor registratie en terugbetaling, de gemeenschappen voor de organisatie van de campagnes.", True,
     "Zelfde logica als bij mondzorg.", S_FV, B_FV, ["bevoegdheden"])
stel("wzc-erkenning", "De erkenning en financiering van woonzorgcentra is een bevoegdheid van de gemeenschappen.", True,
     "Terugbetaling van prestaties is federaal.", S_FV, B_FV, ["bevoegdheden"])
stel("workforce-federaal", "De workforceplanning (aantal tandartsen) is een federale bevoegdheid.", True,
     "Net als terugbetaling en accreditering.", S_FV, B_FV, ["bevoegdheden", "beroep-erkenning"])
stel("evaluatie-pervers", "Beleidsmaatregelen die logisch lijken, kunnen geen of zelfs een pervers effect hebben; daarom is evaluatie essentieel.", True,
     "Het proces is iteratief.", S_BZ, B_BZ, ["regelgeving"])
stel("wzc-mondzorgbeleid", "Sinds 2023 moet een Vlaams woonzorgcentrum volgens een decreet een mondzorgbeleid hebben.", True,
     "Mondzorg zit nu ook in BelRAI.", S_BZ, "H12 · Voorbeeld: mondzorg in woonzorgcentra", ["regelgeving", "kwetsbare-ouderen"])
stel("antibiotica-te-veel", "Tandartsen schrijven nog te veel antibiotica voor, wat resistentie bevordert.", True,
     "KCE-richtlijn rationeel voorschrijven.", S_AO, B_AO, ["adviesorganen"])
stel("raad-tandheelkunde", "De Raad voor Tandheelkunde adviseert de federale minister over de uitoefening van de tandheelkunde, zoals opleiding en nieuwe specialisaties.", True,
     "Wettelijk adviesorgaan.", S_AO, B_AO, ["adviesorganen"])
stel("settinggericht", "Settinggericht mondgezondheidsbeleid kiest de setting waarin je de doelgroep het best bereikt, zoals de school of de sportclub.", True,
     "Bv. sportclubs voor 25- tot 34-jarigen.", S_GM, B_GM, ["gezonde-mond"])
stel("primordiaal-suiker", "Kinderen laten opgroeien met weinig toegevoegde suiker is primordiale preventie van cariës.", True,
     "Voorkomen dat risicogedrag ontstaat.", S_PN, B_PN, ["preventieniveaus"])
stel("crf-sheiham", "De common risk factor approach stelt dat mondziekten hun belangrijkste modificeerbare risicofactoren delen met de grote niet-overdraagbare ziekten.", True,
     "Vrije suikers, tabak, alcohol, hygiëne.", S_CRF, B_CRF, ["common-risk-factor"])
stel("crf-rookstop", "Een rookstopadvies van de tandarts is ook cardiovasculaire preventie.", True,
     "Common risk factor approach.", S_CRF, B_CRF, ["common-risk-factor", "vijf-as"])
stel("empowerment", "Gezondheidsbevordering steunt op participatie, empowerment en autonomie.", True,
     "De patiënt wordt eigenaar van zijn gezondheid.", S_GB, B_GB, ["gezondheidsbevordering"])
stel("motivatie-moeilijkst", "Van context, competenties en drijfveren zijn de drijfveren (motivatie) het moeilijkst aan te pakken.", True,
     "Context en competenties zijn met geduld makkelijker.", S_GD, B_GD, ["gezondheidsbevordering"])

# ketens
ket("beleid-terrein", "Van beleid naar zorg op het terrein", S_BZ, B_BZ, ["regelgeving"], [
    stap("Beleidsvoorbereiding: een maatschappelijke behoefte identificeren en onderbouwen"),
    stap("Beleidsbeslissing door de bevoegde minister"),
    stap("Omzetting in regelgeving (decreet of koninklijk besluit)"),
    stap("Financiering"),
    stap("Uitvoering (campagnes, partnerorganisaties, zorgverleners)"),
    stap("Toezicht en evaluatie"),
], [og("De evaluatie toont een pervers effect", "wordt het beleid bijgestuurd", "Het proces is iteratief.")])
ket("decreet-stappen", "Hoe een decreet tot stand komt", S_BZ, B_BZ, ["regelgeving"], [
    stap("Ontwerp door de Vlaamse Regering"),
    stap("Advies van de Raad van State"),
    stap("Bespreking en stemming in het Vlaams Parlement"),
    stap("Publicatie in het Belgisch Staatsblad"),
], [])
ket("wzc-voorbeeld", "Mondzorg in woonzorgcentra: van onderzoek tot inspectie", S_BZ, "H12 · Voorbeeld: mondzorg in woonzorgcentra", ["regelgeving", "kwetsbare-ouderen"], [
    stap("Onderzoek toont slechte mondgezondheid in woonzorgcentra"),
    stap("Beleidsaandacht binnen de ouderenzorg"),
    stap("Opname van mondzorg in de kwaliteitsrichtlijnen (decreet: mondzorgbeleid verplicht)"),
    stap("Integratie in de zorgplanning via BelRAI"),
    stap("Inspectie en kwaliteitsopvolging"),
], [og("Er is geen onderzoek dat het probleem zichtbaar maakt", "komt er geen beleidsaandacht", "De academische wereld speelt een sleutelrol.")])

# oefeningen
oef("federaal-vlaams", "sorteer", "Federaal of Vlaams?", "Sorteer de bevoegdheid.", S_FV, B_FV, ["bevoegdheden"],
    ["Federaal", "Vlaanderen (gemeenschap)"], [
        item("Terugbetaling van tandzorg", "Federaal", "RIZIV.", S_FV, B_FV),
        item("Nomenclatuur en RIZIV-conventies", "Federaal", "Individuele zorg en geld.", S_FV, B_FV),
        item("Accreditering van tandartsen", "Federaal", "Kwaliteit gekoppeld aan honorarium.", S_FV, B_FV),
        item("Workforceplanning: aantal tandartsen (quota)", "Federaal", "Planningscommissie.", S_FV, B_FV),
        item("Preventieprogramma's voor mondgezondheid", "Vlaanderen (gemeenschap)", "Gezondheidsbevordering.", S_FV, B_FV),
        item("Schoolgezondheidszorg", "Vlaanderen (gemeenschap)", "Rond de mensen.", S_FV, B_FV),
        item("Erkenning en financiering van woonzorgcentra", "Vlaanderen (gemeenschap)", "Ouderenzorg.", S_FV, B_FV),
        item("Organisatie van vaccinatiecampagnes", "Vlaanderen (gemeenschap)", "Uitnodigingen, centra.", S_FV, B_FV),
        item("Registratie en terugbetaling van vaccins", "Federaal", "Geneesmiddelenbeleid.", S_FV, B_FV),
    ])
oef("organen", "koppel", "Welk orgaan doet wat?", "Koppel het orgaan aan zijn taak.", S_AO, B_AO, ["adviesorganen"],
    ["Hoge Gezondheidsraad", "KCE", "Raad voor Tandheelkunde", "Technisch Tandheelkundige Raad", "Sciensano", "Gezonde Mond", "RIZIV"], [
        item("Onafhankelijk wetenschappelijk advies over wat vanuit gezondheid aanbevolen is (bv. fluoride)", "Hoge Gezondheidsraad", "Belangrijkste adviesorgaan.", S_AO, B_AO),
        item("Onderzoek naar welke zorg werkt en hoe ze georganiseerd en gefinancierd wordt; klinische richtlijnen", "KCE", "HTA, antibioticarichtlijn.", S_AO, B_AO),
        item("Advies over de uitoefening van de tandheelkunde en nieuwe specialisaties", "Raad voor Tandheelkunde", "Wettelijk adviesorgaan.", S_AO, B_AO),
        item("Advies over nomenclatuur, prestaties en terugbetaling", "Technisch Tandheelkundige Raad", "Werkgroep binnen het RIZIV.", S_AO, B_AO),
        item("Epidemiologische gegevens (HIS, OHDRES)", "Sciensano", "Geen adviesorgaan in strikte zin.", S_AO, B_AO),
        item("Partnerorganisatie voor het preventieve mondzorgbeleid in Vlaanderen", "Gezonde Mond", "Vlaams Instituut Mondgezondheid.", S_GM, B_GM),
        item("Terugbetaling van tandzorg", "RIZIV", "Federaal.", S_FV, B_FV),
    ], mc_=[
        mc("oef:organen.mc1",
           "Welk orgaan publiceerde de richtlijn voor het rationeel voorschrijven van antibiotica in de tandartspraktijk?",
           "Het Kenniscentrum (KCE)",
           [("De Hoge Gezondheidsraad", "De HGR adviseerde o.a. over fluoride en infectiebeheersing."),
            ("Sciensano", "Sciensano levert gegevens."),
            ("De Technisch Tandheelkundige Raad", "Die adviseert over nomenclatuur en terugbetaling."),
            ("Gezonde Mond", "Die voert preventiebeleid uit in Vlaanderen.")],
           S_AO, B_AO, ["adviesorganen"]),
    ])
oef("preventieniveau-caries", "sorteer", "Welk preventieniveau?", "Sorteer de maatregel bij cariës.", S_PN, B_PN, ["preventieniveaus"],
    ["Primordiaal", "Primair", "Secundair", "Tertiair"], [
        item("Een kind laten opgroeien met weinig toegevoegde suiker", "Primordiaal", "Voorkomen dat risicogedrag ontstaat.", S_PN, B_PN),
        item("Dagelijks poetsen met fluoridetandpasta", "Primair", "Voorkomen dat de ziekte ontstaat.", S_PN, B_PN),
        item("Een patiënt die cariës had blijven coachen en fluoridelak geven", "Secundair", "Recidief voorkomen (H12).", S_PN, B_PN),
        item("Een behandeling goed uitvoeren zodat er geen complicaties volgen", "Tertiair", "Complicaties voorkomen.", S_PN, B_PN),
    ], tc=True, twijfel="H12 definieert secundaire preventie als 'herhaling voorkomen'; in H1 kan de definitie anders geformuleerd zijn (vroege opsporing). Sectie en bron volgen H12.")

# begrippen
el("beleid", "Beleid", "De systematische manier waarop een overheid of organisatie keuzes maakt, maatregelen neemt en middelen inzet om bepaalde doelen te bereiken.",
   "pm12-wat-is-beleid-wie", "H12 · Wat is beleid, en wie maakt het?", ["beleid"])
el("who", "WHO (Wereldgezondheidsorganisatie)", "Gezondheidsagentschap van de Verenigde Naties (1948, Genève, 194 lidstaten) met als missie het hoogst mogelijke gezondheidsniveau voor iedereen; adviezen zijn niet juridisch bindend.",
   S_WHO, B_WHO, ["beleid"], familie="fam:who-fdi", lijktOp=["FDI"])
el("gohap", "GOHAP", "Global strategy and action plan on oral health 2023–2030 van de WHO, na de resolutie van 2021 om mondgezondheid preventief aan te pakken.",
   S_WHO, B_WHO, ["beleid"])
el("fdi", "FDI World Dental Federation", "Federatie van ± 200 nationale tandheelkundige verenigingen die de mondgezondheid wil verbeteren en ook de belangen van tandartsen verdedigt; organiseert World Oral Health Day (20 maart).",
   S_FDI, B_FDI, ["beleid"], familie="fam:who-fdi", lijktOp=["WHO"])
el("gemeenschap", "Gemeenschap", "Deelstaat gebaseerd op taal en cultuur (verband met mensen), bevoegd voor o.a. onderwijs, gezondheidsbevordering en preventie.",
   S_GG, B_GG, ["bevoegdheden"], lijktOp=["Gewest"])
el("gewest", "Gewest", "Deelstaat gebaseerd op grondgebied, bevoegd voor o.a. economie, werkgelegenheid, milieu, ruimtelijke ordening en mobiliteit.",
   S_GG, B_GG, ["bevoegdheden"], lijktOp=["Gemeenschap"])
el("departement-zorg", "Departement Zorg", "Vlaamse administratie onder de Vlaamse minister van Volksgezondheid die het preventieve gezondheidsbeleid (ook mondzorg) voorbereidt.",
   S_GG, B_GG, ["bevoegdheden"])
el("decreet", "Decreet", "Een 'Vlaamse wet': ontwerp door de regering, advies van de Raad van State, stemming in het Vlaams Parlement en publicatie in het Belgisch Staatsblad.",
   S_BZ, B_BZ, ["regelgeving"], familie="fam:decreet-kb", lijktOp=["Koninklijk besluit"])
el("kb", "Koninklijk besluit", "Federale regelgeving: ontwerp, Inspectie van Financiën, Raad van State, ministerraad, ondertekening door de koning en de ministers, publicatie in het Belgisch Staatsblad.",
   S_BZ, B_BZ, ["regelgeving"], familie="fam:decreet-kb", lijktOp=["Decreet"])
el("belrai", "BelRAI", "Beoordelingsinstrument waarop het zorgplan van een oudere gebaseerd wordt; mondzorg zit er nu in.",
   S_BZ, "H12 · Voorbeeld: mondzorg in woonzorgcentra", ["regelgeving", "kwetsbare-ouderen"])
el("hgr", "Hoge Gezondheidsraad (HGR)", "Belangrijkste onafhankelijke wetenschappelijke adviesorgaan voor volksgezondheid in België; adviseert wat wetenschappelijk aanbevolen is, zonder beslissingsmacht.",
   S_AO, B_AO, ["adviesorganen"], familie="fam:adviesorganen")
el("kce", "Federaal Kenniscentrum (KCE)", "Onafhankelijk onderzoekscentrum dat nagaat welke zorg werkt en hoe ze best georganiseerd en gefinancierd wordt (HTA, klinische richtlijnen); enkel adviserend.",
   S_AO, B_AO, ["adviesorganen"], familie="fam:adviesorganen")
el("raad-tandheelkunde", "Raad voor Tandheelkunde", "Wettelijk adviesorgaan dat de federale minister adviseert over de uitoefening van de tandheelkunde (opleiding, bekwaamheden, kwaliteit, specialisaties).",
   S_AO, B_AO, ["adviesorganen"], familie="fam:adviesorganen")
el("ttr", "Technisch Tandheelkundige Raad (TTR)", "Werkgroep binnen het RIZIV die adviseert over nomenclatuur, prestaties en terugbetaling van tandzorg.",
   S_AO, B_AO, ["adviesorganen"], familie="fam:adviesorganen")
el("gezonde-mond", "Gezonde Mond (Vlaams Instituut Mondgezondheid)", "Partnerorganisatie van de Vlaamse overheid (2017) voor het preventieve mondzorgbeleid, een consortium van opleidingen en beroepsverenigingen; richt zich vooral op intermediairs.",
   S_GM, B_GM, ["gezonde-mond"])
el("settinggericht", "Settinggericht beleid", "Mondgezondheidsbeleid dat de setting kiest waarin je de doelgroep het best bereikt (kinderopvang, school, woonzorgcentrum, werkplek, sportclub).",
   S_GM, B_GM, ["gezonde-mond"])
el("common-risk-factor", "Common risk factor approach", "Mondziekten delen hun modificeerbare risicofactoren (vrije suikers, tabak, alcohol, hygiëne) met de grote niet-overdraagbare ziekten; pak ze daarom samen met de algemene gezondheid aan (Sheiham & Watt, 2000).",
   S_CRF, B_CRF, ["common-risk-factor"], z2=True)
el("gezondheidsbevordering", "Gezondheidsbevordering", "Elk individu meer grip geven op de determinanten van zijn gezondheid, met participatie, empowerment en autonomie.",
   S_GB, B_GB, ["gezondheidsbevordering"])
el("eigen-effectiviteit", "Eigen-effectiviteit (self-efficacy)", "Het gevoel in staat te zijn een gedrag uit te voeren ('ik kan dit'); een drijfveer van gezondheidsgedrag.",
   S_GD, B_GD, ["gezondheidsbevordering"])
el("health-literacy", "Health literacy (gezondheidsvaardigheden)", "Functionele, kritische en interactieve vaardigheden om gezondheidsinformatie te begrijpen en te gebruiken; een competentie.",
   S_GD, B_GD, ["gezondheidsbevordering"])
