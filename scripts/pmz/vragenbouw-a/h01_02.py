from common import *

# ---------------- concepten ----------------
con("preventieniveaus", "Niveaus van preventie", "PM1")
con("multifactorieel", "Cariës is multifactorieel (cariësbalans)", "PM1")
con("de-remineralisatie", "Demineralisatie en remineralisatie", "PM1")
con("cariesgraden", "Klinische graden van cariës", "PM1")
con("gingivitis-parodontitis", "Gingivitis en parodontitis", "PM1")
con("erosie", "Erosie en soort zuur", "PM1")
con("mond-lichaam", "Mondgezondheid en algemene gezondheid", "PM1")
con("grand-rapids", "Grand Rapids-studie en het fluorideverhaal", "PM2")
con("texas-teeth", "Texas teeth (fluorose)", "PM2")
con("studieopzet", "Studieopzetten", "PM2")
con("epi-maten", "Prevalentie en incidentie", "PM2")
con("causaliteit", "Causaliteit (Bradford Hill)", "PM2")
con("risicofactoren", "Risicofactor, risico-indicator, risicomarker", "PM2")
con("lalonde", "Determinanten van gezondheid (Lalonde)", "PM2")

S_NIV = "pm1-niveaus-preventie"; B_NIV = "H1 · De niveaus van preventie"

# ---------------- families ----------------
fam("preventieniveaus", "Primordiaal, primair, secundair of tertiair?", S_NIV, B_NIV, ["preventieniveaus"], [
    lid("Primordiale preventie", S_NIV, B_NIV,
        "Voorkomen dat risicofactoren ontstaan, vooral via beleid en omgeving.",
        "Werkt nog vóór het risico er is: het risicogedrag ontstaat niet eens.",
        mechanisme="Beleid, regelgeving en een gezonde (voedings)omgeving.",
        indicatie="Bevolking; bv. water als standaarddrank op school, suikertaks."),
    lid("Primaire preventie", S_NIV, B_NIV,
        "Ziekte voorkomen bij gezonde personen door de oorzakelijke factoren weg te nemen.",
        "Er is een risico maar nog geen ziekte; je neutraliseert het risico.",
        mechanisme="Oorzaken wegnemen: plaquecontrole, fluoride, voedingsadvies.",
        indicatie="Individu (poetsinstructie), groep (drinkwaterfluoridering) of gemeenschap (suikervervangers promoten)."),
    lid("Secundaire preventie", S_NIV, B_NIV,
        "Een al verstoorde gezondheid vroeg opsporen en vroeg behandelen zodat ze niet verder evolueert of terugkomt.",
        "Er is al ziekte, maar nog geen blijvende schade die hersteld moet worden.",
        mechanisme="Vroege diagnose en vroege behandeling.",
        indicatie="Individu; bv. RX-diagnose van interdentale cariës, fluoridelak op een actieve witte vlek."),
    lid("Tertiaire preventie", S_NIV, B_NIV,
        "De aangerichte schade beperken en overgaan naar rehabilitatie.",
        "De schade is er al en wordt hersteld (restauratieve tandheelkunde).",
        mechanisme="Herstel en rehabilitatie.",
        indicatie="Individu; bv. vulling, endodontie, gebitsprothese, parodontale chirurgie."),
], paren=[
    verschil("Primordiale preventie", "Primaire preventie",
             "Primordiaal voorkomt dat de risicofactor ontstaat (beleid, omgeving); primair neutraliseert een bestaand risico bij gezonde personen."),
    verschil("Secundaire preventie", "Tertiaire preventie",
             "Secundair vangt de ziekte vroeg (witte vlek, beginnende gingivitis); tertiair herstelt schade die er al is (caviteit restaureren)."),
], mc_=[
    mc("fam:preventieniveaus.mc1",
       "Een tandarts brengt fluoridelak aan op een actieve witte vlek bij een patiënt met cariësactiviteit. Op welk preventieniveau zit deze maatregel volgens de cursus?",
       "Secundaire preventie",
       [("Primaire preventie", "Primair richt zich tot gezonde personen; hier is er al een (beginnend) letsel."),
        ("Tertiaire preventie", "Tertiair herstelt schade (vulling, prothese); een witte vlek remineraliseren is vroeg ingrijpen, geen herstel."),
        ("Primordiale preventie", "Primordiaal werkt via beleid en omgeving om risicofactoren te voorkomen, niet op een letsel bij één patiënt."),
        ("Primaire primaire preventie", "Dat gaat over het tijdstip vóór de aandoening kan optreden (pre-eruptief fluoride, bacteriën bij de moeder onderdrukken).")],
       S_NIV, B_NIV, ["preventieniveaus"],
       uitleg="Kijk naar de doelgroep, niet naar het middel: fluoride bij een patiënt met een actief letsel is secundair."),
    mc("fam:preventieniveaus.mc2",
       "Een school besluit geen frisdrank meer te verkopen en water als standaarddrank aan te bieden. Welk preventieniveau is dit?",
       "Primordiale preventie",
       [("Primaire preventie", "Primair neutraliseert een bestaand risico (bv. poetsinstructie); hier voorkom je dat het risicogedrag ontstaat via de omgeving."),
        ("Secundaire preventie", "Secundair spoort een al aanwezige aandoening vroeg op."),
        ("Tertiaire preventie", "Tertiair beperkt bestaande schade."),
        ("Geen preventie, want het richt zich niet tot één patiënt", "Preventie kan zich ook tot een groep of de omgeving richten.")],
       S_NIV, B_NIV, ["preventieniveaus"]),
    mc("fam:preventieniveaus.mc3",
       "Een patiënt eet vaak suiker, heeft plaque langs de tandvleesrand, een actief witte-vlekletsel en één gecaviteerd dentineletsel. Welke uitspraak over de preventieniveaus klopt?",
       "Bij één patiënt pas je primaire, secundaire en tertiaire preventie tegelijk toe.",
       [("Je kiest het hoogste niveau dat van toepassing is: alleen tertiaire preventie.", "De niveaus sluiten elkaar niet uit; voedingsadvies (primair) en het witte-vlekletsel behandelen (secundair) blijven nodig."),
        ("Zodra er een caviteit is, heeft primaire preventie geen zin meer.", "Voedingsadvies, fluoride en plaquecontrole blijven nodig om nieuwe letsels te voorkomen."),
        ("Het witte-vlekletsel restaureren is tertiaire preventie.", "Een actief witte-vlekletsel behandel en volg je vroeg op (secundair), je restaureert het niet."),
        ("Voedingsadvies is secundaire preventie omdat er al cariës is.", "Voedingsadvies om nieuwe ziekte te voorkomen is primair.")],
       S_NIV, B_NIV, ["preventieniveaus"]),
])

fam("caries-erosie-slijtage", "Cariës, erosie of slijtage?", "pm1-erosieve-tandschade", "H1 · Erosieve tandschade", ["erosie"], [
    lid("Cariës", "pm1-tandbederf", "H1 · Tandbederf (cariës)",
        "Gevolg van een ecologische shift in de biofilm die een onevenwicht in de mineraalbalans tussen plaquevloeistof en tand geeft.",
        "Het zuur is bacterieel: zonder biofilm geen cariës.",
        mechanisme="Bacteriën vergisten suikers tot zuur; pH onder 5,2–5,5 geeft demineralisatie.",
        indicatie="Waar biofilm blijft liggen: fissuren, interdentaal, langs de tandvleesrand."),
    lid("Erosie", "pm1-erosieve-tandschade", "H1 · Erosieve tandschade",
        "Irreversibel verlies van hard tandweefsel door zuren van niet-bacteriële oorsprong.",
        "Het zuur is niet-bacterieel (dranken, voeding, maagzuur); de biofilm is niet nodig en beschermt zelfs een beetje.",
        mechanisme="Zuur maakt rechtstreeks contact met de tand en lost het oppervlak op.",
        indicatie="Gladde vlakken en knobbels; palatinaal bij maagzuur."),
    lid("Tandtrauma", "pm1-trauma-andere-aandoeningen", "H1 · Trauma en andere aandoeningen",
        "Schade aan tanden en omgevende weefsels door een mechanische impact (fractuur of luxatie).",
        "Een acuut ongeval of contactsport, geen chemisch proces.",
        indicatie="Vooral jonge kinderen, (contact)sport en (verkeers)ongevallen."),
], paren=[
    verschil("Cariës", "Erosie", "De herkomst van het zuur: bacterieel bij cariës, niet-bacterieel bij erosie. Cariës is lokaal en in een vroeg stadium omkeerbaar, erosie geeft breed glad weefselverlies dat niet terugkomt."),
], mc_=[
    mc("fam:caries-erosie-slijtage.mc1",
       "Wat is het kernverschil tussen cariës en erosieve tandschade?",
       "De herkomst van het zuur: bacterieel bij cariës, niet-bacterieel bij erosie.",
       [("Bij cariës daalt de pH, bij erosie niet.", "Beide berusten op demineralisatie door een lage pH."),
        ("Erosie is in een vroeg stadium volledig omkeerbaar, cariës in geen enkel stadium.", "Omgekeerd: cariës graad 1 is reversibel, verloren erosief weefsel niet."),
        ("Erosie heeft een biofilm nodig, cariës niet.", "Omgekeerd: zonder biofilm geen cariës; bij erosie beschermt de biofilm zelfs een beetje."),
        ("Fluoride en speeksel beschermen alleen tegen cariës.", "Speeksel en fluoride beschermen tegen beide; dat is net het gemeenschappelijke.")],
       "pm1-erosieve-tandschade", "H1 · Cariës tegenover erosie", ["erosie"]),
])

fam("gingivitis-parodontitis", "Gingivitis of parodontitis?", "pm1-gingivitis-parodontitis", "H1 · Gingivitis en parodontitis", ["gingivitis-parodontitis"], [
    lid("Gingivitis", "pm1-gingivitis-parodontitis", "H1 · Gingivitis en parodontitis",
        "Ontsteking van het tandvlees door biofilm langs de tandvleesrand: rood, gezwollen, bloedt makkelijk.",
        "Reversibel: verdwijnt zonder blijvende schade als de mondhygiëne verbetert.",
        mechanisme="Bacteriële opstapeling langs de tandvleesrand lokt een ontsteking uit."),
    lid("Parodontitis", "pm1-gingivitis-parodontitis", "H1 · Gingivitis en parodontitis",
        "Afbraak van de steunweefsels (kaakbot, parodontaal ligament) door bacteriële toxines en eigen ontstekingsmediatoren.",
        "Irreversibel; tanden komen los te staan. Voornaamste oorzaak van tandverlies bij volwassenen.",
        mechanisme="Gramnegatieve anaeroben in de pocket (A. actinomycetemcomitans, P. gingivalis, P. intermedia)."),
], paren=[verschil("Gingivitis", "Parodontitis", "Gingivitis blijft beperkt tot het tandvlees en is omkeerbaar; parodontitis breekt bot en ligament af en is niet omkeerbaar. Parodontitis wordt altijd voorafgegaan door gingivitis, maar niet elke gingivitis wordt parodontitis.")],
 mc_=[
    mc("fam:gingivitis-parodontitis.mc1",
       "Welke uitspraak over gingivitis en parodontitis is juist?",
       "Parodontitis wordt altijd voorafgegaan door gingivitis, maar gingivitis gaat niet altijd over in parodontitis.",
       [("Gingivitis gaat altijd over in parodontitis als je niets doet.", "Wie parodontitis krijgt, is moeilijk te voorspellen; niet elke gingivitis evolueert."),
        ("Parodontitis kan ontstaan zonder voorafgaande gingivitis.", "Parodontitis wordt altijd voorafgegaan door gingivitis."),
        ("Gingivitis laat blijvende schade aan het kaakbot na.", "Gingivitis is reversibel; botafbraak hoort bij parodontitis."),
        ("Bij parodontitis spelen vooral grampositieve zuurvormers een rol, net zoals bij cariës in de fissuren.", "Dat zijn de cariësbacteriën; bij parodontitis gaat het om gramnegatieve anaeroben.")],
       "pm1-gingivitis-parodontitis", "H1 · Gingivitis en parodontitis", ["gingivitis-parodontitis"]),
])

S_ST = "pm2-soorten-epidemiologisch-onderzoek"
fam("studieopzet", "Welk studietype?", "pm2-analytisch-onderzoek", "H2 · Analytisch onderzoek", ["studieopzet"], [
    lid("Cohortonderzoek", "pm2-observationeel-onderzoek", "H2 · Cohortonderzoek",
        "Observationeel: een groep wordt in de tijd gevolgd; je vertrekt van de blootstelling en kijkt wie ziek wordt.",
        "Van oorzaak naar gevolg; levert incidentie en relatief risico (RR).",
        voordeel="Hoge bewijskracht: je ziet de volgorde in de tijd.",
        nadeel="Groot, lang, duur; uitval."),
    lid("Case-control onderzoek", "pm2-observationeel-onderzoek", "H2 · Case-control onderzoek",
        "Observationeel: je vertrekt van de aandoening (cases tegenover controles) en kijkt terug naar de blootstelling.",
        "Altijd retrospectief; levert een odds ratio (OR) en hooguit risico-indicatoren.",
        voordeel="Snel, goedkoop; vaak de enige haalbare vorm bij zeldzame aandoeningen.",
        nadeel="Recall bias en confounders."),
    lid("Cross-sectioneel onderzoek", "pm2-cross-sectioneel-tegenover-longitudinaal", "H2 · Cross-sectioneel tegenover longitudinaal",
        "Aandoening en blootstelling worden op één moment gemeten in een representatieve groep.",
        "Een momentopname: levert prevalenties.",
        nadeel="Geen volgorde in de tijd, dus geen incidentie."),
    lid("Gerandomiseerde klinische trial (RCT)", "pm2-experimenteel-onderzoek", "H2 · Klinische trial",
        "Experimenteel: de onderzoeker wijst de behandeling toe, zuiver door toeval.",
        "De onderzoeker bepaalt de blootstelling; randomisatie verdeelt bekende en onbekende confounders.",
        voordeel="Laag risico op bias, zeker met blinding.",
        nadeel="Duur, niet altijd ethisch."),
    lid("Interventiestudie", "pm2-experimenteel-onderzoek", "H2 · Interventiestudie",
        "Experimenteel: meet het effect van een interventie in de bevolking (bv. fluoridemondspoelingen op school, Grand Rapids).",
        "Een groep krijgt wel of geen interventie; vraagt een vergelijkbare controlegroep en een nulmeting.",
        nadeel="Zonder goede controlegroep (historische controle) kunnen andere factoren het resultaat verklaren."),
], paren=[
    verschil("Cohortonderzoek", "Case-control onderzoek", "Cohorte vertrekt van de blootstelling en geeft RR; case-control vertrekt van de ziekte, kijkt terug en geeft OR (gevoelig voor recall bias)."),
    verschil("Cross-sectioneel onderzoek", "Cohortonderzoek", "Cross-sectioneel meet één keer (prevalentie); een cohorte volgt dezelfde personen in de tijd (incidentie)."),
], mc_=[
    mc("fam:studieopzet.mc1",
       "Onderzoekers selecteren 100 kinderen met veel cariës en 100 cariësvrije kinderen van dezelfde leeftijd, en bevragen de ouders over vroegere snoepgewoonten. Welke uitspraak past bij deze studie?",
       "Ze levert een odds ratio en is gevoelig voor recall bias.",
       [("Ze levert een relatief risico, want ze vergelijkt twee groepen.", "Het RR hoort bij een cohorte die van de blootstelling vertrekt; hier vertrek je van de ziekte."),
        ("Het is een prospectieve studie omdat de ouders nu bevraagd worden.", "Je kijkt terug naar de blootstelling in het verleden: retrospectief."),
        ("Ze toont aan dat snoepen een risicofactor is.", "Case-control levert hooguit risico-indicatoren; een risicofactor vraagt een longitudinale bevestiging."),
        ("Het is een experimentele studie.", "De onderzoeker grijpt niet in: observationeel.")],
       "pm2-observationeel-onderzoek", "H2 · Case-control onderzoek", ["studieopzet"]),
    mc("fam:studieopzet.mc2",
       "Een onderzoeker meet in 2020 en in 2025 de cariësprevalentie bij 12-jarigen in dezelfde regio, telkens bij een nieuwe steekproef. Hoe noem je deze opzet?",
       "Opeenvolgende cross-sectionele studies",
       [("Een longitudinale studie", "Longitudinaal vraagt dat dezelfde personen opnieuw onderzocht worden; hier zijn het telkens andere kinderen."),
        ("Een cohortstudie", "Een cohorte volgt dezelfde groep individuen in de tijd."),
        ("Een case-control studie", "Er worden geen cases en controles geselecteerd op basis van de ziekte."),
        ("Een interventiestudie", "Er wordt geen interventie ingevoerd en geen controlegroep vergeleken.")],
       "pm2-cross-sectioneel-tegenover-longitudinaal", "H2 · Cross-sectioneel tegenover longitudinaal", ["studieopzet"]),
    mc("fam:studieopzet.mc3",
       "Waarom kan een case-control studie geen risicofactor aantonen, maar hooguit een risico-indicator?",
       "Een risicofactor vraagt een bevestiging van de volgorde in de tijd in een longitudinale opzet.",
       [("Omdat een case-control studie altijd te klein is.", "Het probleem is de opzet (retrospectief), niet per se de grootte."),
        ("Omdat case-control studies geen controlegroep hebben.", "Ze hebben net een controlegroep; een gevalsbeschrijving heeft er geen."),
        ("Omdat een odds ratio nooit groter dan 1 kan zijn.", "Een OR kan groter of kleiner dan 1 zijn."),
        ("Omdat risicofactoren niet te wijzigen zijn.", "Risicofactoren zijn net te wijzigen; niet-wijzigbare factoren zijn risicomarkers.")],
       "pm2-observationeel-onderzoek", "H2 · Case-control onderzoek", ["studieopzet", "risicofactoren"]),
])

fam("prevalentie-incidentie", "Prevalentie of incidentie?", "pm2-prevalentie", "H2 · Prevalentie", ["epi-maten"], [
    lid("Prevalentie", "pm2-prevalentie", "H2 · Prevalentie",
        "Aantal personen met de aandoening op een moment, gedeeld door het totaal aantal personen.",
        "Een foto: hoeveel mensen zijn nu ziek? Komt uit cross-sectioneel onderzoek; tussen 0 en 1."),
    lid("Incidentie", "pm2-incidentie", "H2 · Incidentie",
        "Aantal nieuwe gevallen in een periode, gedeeld door het aantal personen, per tijdseenheid.",
        "Een film: hoe snel worden mensen ziek? Vraagt een longitudinale opzet."),
], paren=[verschil("Prevalentie", "Incidentie", "Prevalentie telt alle gevallen op één moment (cross-sectioneel), incidentie de nieuwe gevallen per tijdseenheid (longitudinaal). Geen van beide kan negatief zijn.")],
 mc_=[
    mc("fam:prevalentie-incidentie.mc1",
       "In een regio wonen 510 adolescenten. In één jaar wordt bij 62 van hen voor het eerst tandbederf vastgesteld. Welke maat bereken je hiermee?",
       "De incidentie: ongeveer 0,12 per jaar",
       [("De prevalentie: ongeveer 12%", "Prevalentie telt alle gevallen op één moment, niet de nieuwe gevallen in een periode."),
        ("De odds ratio: 62/448", "Een odds ratio vergelijkt de odds op blootstelling bij cases en controles."),
        ("Het relatief risico: 62/510", "Een RR vergelijkt het risico bij blootgestelden en niet-blootgestelden."),
        ("De DMFT: 0,12", "De DMFT telt aangetaste, ontbrekende en gevulde tanden per persoon.")],
       "pm2-incidentie", "H2 · Incidentie", ["epi-maten"]),
    mc("fam:prevalentie-incidentie.mc2",
       "Kan de prevalentie of de incidentie van cariës negatief zijn?",
       "Nee, het zijn verhoudingen van tellingen van personen en dus altijd minstens 0.",
       [("Ja, de incidentie wordt negatief als de prevalentie daalt.", "Een dalende prevalentie is mogelijk, maar de maat zelf blijft ≥ 0."),
        ("Ja, als er meer mensen genezen dan ziek worden.", "Genezing verlaagt de prevalentie, maar maakt ze niet negatief."),
        ("Alleen de prevalentie kan negatief zijn, want ze is een momentopname van de groep.", "De prevalentie ligt tussen 0 en 1."),
        ("Ja, bij remineralisatie van witte vlekken.", "Ook dan blijft het aantal nieuwe gevallen minstens 0.")],
       "pm2-incidentie", "H2 · Incidentie", ["epi-maten"]),
])

fam("risicofactor-indicator-marker", "Risicofactor, risico-indicator of risicomarker?", "pm2-risicofactoren-risico-indicatoren-risicomarkers",
    "H2 · Risicofactoren, risico-indicatoren en risicomarkers", ["risicofactoren"], [
    lid("Risicofactor", "pm2-risicofactoren-risico-indicatoren-risicomarkers", "H2 · Risicofactoren",
        "Omgevings-, gedrags- of biologische factor, bevestigd via temporele sequentie, die bij aanwezigheid de kans verhoogt en bij afwezigheid verlaagt.",
        "Longitudinaal bevestigd, in de causale keten en te wijzigen: de basis van preventie (bv. suikerfrequentie, roken)."),
    lid("Risico-indicator", "pm2-risicofactoren-risico-indicatoren-risicomarkers", "H2 · Risicofactoren",
        "Factor die (nog) niet in een longitudinale opzet bevestigd kon worden.",
        "Typisch het resultaat van case-control onderzoek."),
    lid("Risicomarker", "pm2-risicofactoren-risico-indicatoren-risicomarkers", "H2 · Risicofactoren",
        "Kenmerk geassocieerd met een grotere kans op de aandoening, maar geen deel van de causale keten.",
        "Niet te wijzigen: leeftijd, geslacht, etniciteit."),
], mc_=[
    mc("fam:risicofactor-indicator-marker.mc1",
       "Leeftijd hangt samen met een grotere kans op parodontitis. Hoe noem je leeftijd in dit verband?",
       "Een risicomarker",
       [("Een risicofactor", "Een risicofactor zit in de causale keten en is te wijzigen; leeftijd niet."),
        ("Een risico-indicator", "Een risico-indicator is een mogelijk oorzakelijke factor die nog niet longitudinaal bevestigd is."),
        ("Een confounder die je altijd moet negeren", "Leeftijd kan wel een confounder zijn, maar je negeert ze niet; je brengt ze in rekening."),
        ("Een determinant uit de organisatie van de gezondheidszorg", "Leeftijd is een biologische factor in het model van Lalonde.")],
       "pm2-risicofactoren-risico-indicatoren-risicomarkers", "H2 · Risicofactoren, risico-indicatoren en risicomarkers", ["risicofactoren"]),
])

fam("lalonde", "Welke determinant (Lalonde)?", "pm2-determinanten-gezondheid-model-lalonde", "H2 · Het model van Lalonde", ["lalonde"], [
    lid("Biologische factoren", "pm2-determinanten-gezondheid-model-lalonde", "H2 · Lalonde",
        "Geslacht, genetische aanleg, leeftijd, erfelijkheid, ook karakter.", "Zit in de persoon zelf (bv. speekselflow, tandbouw)."),
    lid("Organisatie van de gezondheidszorg", "pm2-determinanten-gezondheid-model-lalonde", "H2 · Lalonde",
        "Kwaliteit en toegankelijkheid van curatieve en preventieve zorg.", "Gaat het kind naar de tandarts, is dat betaalbaar?"),
    lid("Leefstijl", "pm2-determinanten-gezondheid-model-lalonde", "H2 · Lalonde",
        "Gedrag dat met gezondheid te maken heeft: voeding, beweging, stress, alcohol, ook houding en kennis.", "Snoepgedrag, poetsen."),
    lid("Fysieke en sociale omgeving", "pm2-determinanten-gezondheid-model-lalonde", "H2 · Lalonde",
        "Woonomgeving, school, luchtkwaliteit; opleidingsniveau, gezin, media, normen.", "Opleiding van de ouders, frisdrankautomaat op school."),
], mc_=[
    mc("fam:lalonde.mc1",
       "Op een school staat een frisdrankautomaat waar kinderen dagelijks gebruik van maken. Tot welke groep determinanten van Lalonde behoort de automaat zelf?",
       "Fysieke en sociale omgeving",
       [("Leefstijl", "Het snoep- of drinkgedrag is leefstijl; de automaat die het aanbod bepaalt, is omgeving."),
        ("Biologische factoren", "Biologisch gaat over de persoon zelf: leeftijd, aanleg, speekselflow."),
        ("Organisatie van de gezondheidszorg", "Dat gaat over kwaliteit en toegankelijkheid van zorg."),
        ("Geen determinant, want het is geen gedrag", "Lalonde voegde net de omgeving toe als determinant naast leefstijl.")],
       "pm2-determinanten-gezondheid-model-lalonde", "H2 · Het model van Lalonde", ["lalonde"]),
])

# ---------------- misvattingen ----------------
mis("pijn-weg-genezen", "Een tand met diepe cariës die plots geen pijn meer doet, is genezen.",
    "Een tand die plots geen pijn meer doet, heeft vaak een afgestorven pulpa (graad 4); de infectie verspreidt zich verder.",
    "In graad 4 is de pulpa necrotisch, dus de pijn verdwijnt tijdelijk; daarna volgen abces en eventueel flegmone.",
    "pm1-tandbederf", "H1 · Klinisch beeld: vier graden", ["cariesgraden"])
mis("gingivitis-wordt-parodontitis", "Gingivitis evolueert altijd naar parodontitis als ze niet behandeld wordt.",
    "Parodontitis wordt altijd voorafgegaan door gingivitis, maar gingivitis gaat niet altijd over in parodontitis.",
    "Wie parodontitis krijgt, is moeilijk te voorspellen (hormonen, diabetes, roken, genetische aanleg spelen mee).",
    "pm1-gingivitis-parodontitis", "H1 · Gingivitis en parodontitis", ["gingivitis-parodontitis"])
mis("verband-is-oorzaak", "Omdat parodontitis samenhangt met hart- en vaatziekten, verlaagt een parodontale behandeling het risico op een hartinfarct.",
    "Bij hart- en vaatziekten is er een verband, maar niet aangetoond dat parodontale behandeling het risico verlaagt; alleen bij diabetes verbetert behandeling de algemene aandoening.",
    "Een associatie is geen bewezen oorzaak; oorzakelijkheid vraagt meer (Bradford Hill).",
    "pm1-mond-naar-lichaam", "H1 · Van mond naar lichaam", ["mond-lichaam"])
mis("fluoride-altijd-primair", "Een fluoridemaatregel is altijd primaire preventie.",
    "Het preventieniveau hangt af van de doelgroep: drinkwaterfluoridering bij gezonden is primair, fluoridelak op een actieve witte vlek secundair.",
    "Kijk naar wie je behandelt en in welk stadium, niet naar het middel.",
    S_NIV, B_NIV, ["preventieniveaus"])
mis("remin-even-snel", "Remineralisatie verloopt even snel als demineralisatie, dus een snoepje herstelt zich binnen enkele minuten.",
    "Demineraliseren gaat in minuten, remineraliseren duurt 0,5 tot 2 à 3 uur; daarom is de frequentie van suikerinname bepalend.",
    "Door die asymmetrie in tijd is er bij frequente zuurstoten nooit genoeg rust om te herstellen.",
    "pm1-tandbederf", "H1 · Demineralisatie en remineralisatie: de pH-curve", ["de-remineralisatie"])
mis("caries-klassieke-infectie", "Cariës is een klassieke infectieziekte: je loopt één ziekteverwekker op die de gaatjes maakt.",
    "Cariës is het resultaat van een ecologische shift in een biofilm met bacteriën die iedereen heeft.",
    "Het gaat om een verstoord evenwicht in een gemeenschap, niet om één exogene ziekteverwekker.",
    "pm1-tandbederf", "H1 · Tandbederf (cariës)", ["multifactorieel"])
mis("primordiaal-is-primair-primair", "Primordiale preventie en de 'primaire primaire preventie' van de cursustekst betekenen in de dia's precies hetzelfde: maatregelen vóór de tand doorbreekt.",
    "Primordiale preventie voorkomt het ontstaan van risicofactoren via beleid en omgeving; 'primaire primaire preventie' in de cursustekst gaat over het tijdstip (pre-eruptief fluoride, bacteriën bij de moeder onderdrukken).",
    "De samenvatting wijst op het verschil: het ene gaat over beleid en omgeving, het andere over het moment van ingrijpen. (Z2 stelt ze wel gelijk.)",
    S_NIV, B_NIV, ["preventieniveaus"], tc=True, twijfel="H1 maakt een onderscheid, Z2 (begrippen) stelt primaire primaire preventie gelijk aan primordiale preventie.")
mis("erosie-bacterieel", "Erosie ontstaat door zuren die bacteriën in de plaque maken.",
    "Erosie ontstaat door zuren van niet-bacteriële oorsprong: zure dranken en voeding, maagzuur, omgeving.",
    "Bacterieel zuur hoort bij cariës; bij erosie is de biofilm niet nodig.",
    "pm1-erosieve-tandschade", "H1 · Erosieve tandschade", ["erosie"])
mis("gingivitis-blijvend", "Gingivitis laat altijd blijvende schade aan het tandvlees na.",
    "Gingivitis is reversibel: met betere mondhygiëne verdwijnt de ontsteking zonder blijvende schade.",
    "Blijvende schade (bot, ligament) hoort bij parodontitis.",
    "pm1-gingivitis-parodontitis", "H1 · Gingivitis en parodontitis", ["gingivitis-parodontitis"])
mis("cohort-or", "Een cohortstudie levert een odds ratio.",
    "Een cohortstudie levert de incidentie en een relatief risico; een case-control studie levert een odds ratio.",
    "Cohorte vertrekt van de blootstelling en volgt vooruit (risico's berekenbaar); case-control vertrekt van de ziekte.",
    "pm2-observationeel-onderzoek", "H2 · Cohortonderzoek", ["studieopzet"])
mis("herhaalde-meting-longitudinaal", "Wie in dezelfde populatie meerdere keren meet, doet altijd longitudinaal onderzoek.",
    "Longitudinaal vraagt dat dezelfde personen opnieuw onderzocht worden; telkens een nieuwe steekproef geeft opeenvolgende cross-sectionele studies.",
    "Het criterium is: dezelfde personen.",
    "pm2-cross-sectioneel-tegenover-longitudinaal", "H2 · Cross-sectioneel tegenover longitudinaal", ["studieopzet"])
mis("observationeel-ingrijpen", "Bij observationeel onderzoek bepaalt de onderzoeker wie blootgesteld wordt.",
    "Bij observationeel onderzoek grijpt de onderzoeker niet in; de blootstelling gebeurt vanzelf.",
    "Als de onderzoeker de blootstelling kiest, is het experimenteel onderzoek.",
    "pm2-observationeel-onderzoek", "H2 · Observationeel onderzoek", ["studieopzet"])
mis("bradford-alles", "Om causaliteit aan te nemen moeten alle criteria van Bradford Hill voldaan zijn.",
    "De criteria moeten niet allemaal voldaan zijn; alleen de volgorde in de tijd is absoluut noodzakelijk.",
    "Bijvoorbeeld tabak is niet specifiek en toch duidelijk oorzakelijk.",
    "pm2-causaliteit-criteria-bradford-hill", "H2 · Causaliteit en de criteria van Bradford Hill", ["causaliteit"])
mis("specificiteit-sluit-uit", "Als een blootstelling ook met andere ziekten samenhangt, is ze zeker niet oorzakelijk.",
    "Een gebrek aan specificiteit maakt causaliteit minder waarschijnlijk, maar sluit ze niet uit (cf. tabak).",
    "Specificiteit is geen onmisbaar criterium.",
    "pm2-causaliteit-criteria-bradford-hill", "H2 · Causaliteit en de criteria van Bradford Hill", ["causaliteit"])
mis("risicomarker-wijzigbaar", "Een risicomarker zoals leeftijd kan je wegnemen om de ziekte te voorkomen.",
    "Een risicomarker zit niet in de causale keten en is niet te wijzigen; risicofactoren kan je wel wijzigen.",
    "Leeftijd, geslacht en etniciteit zijn risicomarkers.",
    "pm2-risicofactoren-risico-indicatoren-risicomarkers", "H2 · Risicofactoren, risico-indicatoren en risicomarkers", ["risicofactoren"])
mis("voor-na-studie-sterk", "Een voor/na-meting met een historische controlegroep bewijst het effect van een interventie even sterk als een interventiestudie met gelijktijdige controlegroep.",
    "Bij een historische controle kunnen andere factoren (nieuwe tandpasta, mediacampagne) het resultaat verklaren.",
    "Een interventiestudie vraagt een vergelijkbare controlegroep die alleen verschilt doordat ze de interventie niet krijgt, en een nulmeting.",
    "pm2-experimenteel-onderzoek", "H2 · Interventiestudie", ["studieopzet"])
mis("grand-rapids-systemisch", "Grand Rapids bewees dat fluoride werkt doordat het tijdens de tandontwikkeling in het glazuur wordt ingebouwd.",
    "Grand Rapids toonde dat ±1 ppm fluoride in het drinkwater de cariës bij kinderen sterk deed dalen; vandaag weten we dat het effect vooral lokaal in de mond is.",
    "De studie toonde een effect, niet het mechanisme; het werkingsmechanisme is lokaal en post-eruptief (H7).",
    "pm2-grand-rapids-studie", "H2 · De Grand Rapids-studie (1945); Z2 deel A", ["grand-rapids"])

# ---------------- stellingen ----------------
stel("who-drie-dimensies", "Volgens de WHO-definitie heeft gezondheid een lichamelijke, een psychische en een sociale dimensie; dat geldt ook voor mondgezondheid.", True,
     "Gezondheid is volledig lichamelijk, geestelijk en maatschappelijk welzijn, niet alleen afwezigheid van ziekte.",
     "pm1-wat-betekent-gezondheid", "H1 · Wat betekent (mond)gezondheid?", ["mond-lichaam"])
stel("diabetes-behandeling", "Bij diabetes is aangetoond dat een parodontale behandeling de algemene aandoening verbetert, omdat de insulineresistentie daalt.", True,
     "Ontsteking verhoogt de insulineresistentie; de parodontitis behandelen verlaagt ze.",
     "pm1-mond-naar-lichaam", "H1 · Van mond naar lichaam", ["mond-lichaam"])
stel("sucrose-10", "Een sucroseconcentratie van 10% in een voedingsmiddel volstaat om een zuurstoot uit te lokken.", True,
     "Sucrose is bijzonder efficiënt; ook zetmeel telt mee.",
     "pm1-tandbederf", "H1 · Demineralisatie en remineralisatie", ["de-remineralisatie"])
stel("graad1-reversibel", "Een cariësletsel in het glazuur (graad 1, krijtwitte vlek) is reversibel.", True,
     "Tijdig opsporen en remineraliseren kan het letsel stoppen.",
     "pm1-tandbederf", "H1 · Klinisch beeld: vier graden", ["cariesgraden"])
stel("graad2-pulpa", "In graad 2 prikkelt het letsel de uitlopers van de pulpa via de dentinekanaaltjes, wat gevoeligheid geeft.", True,
     "Het letsel is voorbij de glazuur-dentinegrens; warm, koud, zoet en zuur geven gevoeligheid.",
     "pm1-tandbederf", "H1 · Klinisch beeld: vier graden", ["cariesgraden"])
stel("paro-tandverlies", "Parodontale aantasting is de voornaamste oorzaak van tandverlies bij volwassenen.", True,
     "Staat in de Let op bij gingivitis en parodontitis.",
     "pm1-gingivitis-parodontitis", "H1 · Gingivitis en parodontitis", ["gingivitis-parodontitis"])
stel("secundair-individueel", "Volgens de cursustekst is secundaire preventie altijd individueel.", True,
     "Vroege diagnose en vroege behandeling gebeuren bij de individuele patiënt.",
     S_NIV, B_NIV, ["preventieniveaus"])
stel("tertiair-groep", "Tertiaire preventie kan zich, net als primaire preventie, tot een hele gemeenschap richten.", False,
     "Tertiaire preventie (vulling, prothese) is altijd individueel; alleen primaire preventie richt zich ook tot groep of gemeenschap.",
     S_NIV, B_NIV, ["preventieniveaus"])
stel("erosie-ph", "Producten met een pH onder 5,0 à 5,7 kunnen bij contact tandweefsel oplossen.", True,
     "Frisdrank, sportdrank, vruchtensap en wijn zijn voorbeelden.",
     "pm1-erosieve-tandschade", "H1 · Erosieve tandschade", ["erosie"])
stel("speeksel-erosie", "Bij een verminderde speekselproductie stijgt het erosierisico sterk.", True,
     "Speeksel neutraliseert zuren.", "pm1-erosieve-tandschade", "H1 · Erosieve tandschade", ["erosie"])
stel("dean-1ppm", "Dean zag bij ±1 ppm fluoride in het drinkwater een belangrijke cariësreductie zonder storende vlekvorming.", True,
     "De curves van DMFT en fluorose-index kruisen rond 1 ppm: het optimum.",
     "pm2-voorbeeld-fluorideverhaal", "H2 · Een voorbeeld: het fluorideverhaal", ["grand-rapids"])
stel("gr-interventie", "De Grand Rapids-studie is een interventiestudie: fluoride werd aan het drinkwater toegevoegd en het tandbederf bij kinderen werd opgevolgd.", True,
     "Ze vergeleek met de situatie vóór de fluoridering en met het natuurlijk gefluorideerde Aurora.",
     "pm2-grand-rapids-studie", "H2 · De Grand Rapids-studie (1945)", ["grand-rapids"])
stel("gr-cohort", "De Grand Rapids-studie is een case-control studie.", False,
     "Het is een interventiestudie (epidemiologisch experiment): de blootstelling (fluoride) werd ingevoerd.",
     "pm2-grand-rapids-studie", "H2 · De Grand Rapids-studie (1945)", ["grand-rapids", "studieopzet"])
stel("rct-confounders", "Randomisatie verdeelt zowel bekende als onbekende confounders gelijk over de groepen.", True,
     "Daarom kan een verschil in uitkomst aan de behandeling toegeschreven worden.",
     "pm2-experimenteel-onderzoek", "H2 · Klinische trial", ["studieopzet"])
stel("case-report-zwak", "Een gevalsbeschrijving levert zwakke evidentie, maar kan bij zeldzame aandoeningen de basis zijn voor verder onderzoek.", True,
     "Geen controles, kleine aantallen, hoog risico op bias.",
     "pm2-gevalsbeschrijving", "H2 · Gevalsbeschrijving", ["studieopzet"])
stel("steekproef-representatief", "Bij bevolkingsonderzoek moet de steekproef representatief zijn voor de populatie waarover je iets wil zeggen.", True,
     "Het voorbeeld van Legros en Magitot (één foetus) toont wat er misgaat.",
     "pm2-bevolkingsonderzoek", "H2 · Bevolkingsonderzoek", ["studieopzet"])
stel("dosis-respons-drempel", "Een dosis-responsrelatie ontbreekt soms bij een toxische stof met een drempelwaarde, zonder dat dat causaliteit uitsluit.", True,
     "Bradford Hill noemt die uitzondering bij dosis-respons.",
     "pm2-causaliteit-criteria-bradford-hill", "H2 · Causaliteit en de criteria van Bradford Hill", ["causaliteit"])
stel("eindpunt-finaliteit", "Welk eindpunt (aandoening, gevolgen, impact op functioneren) een studie best meet, hangt af van de finaliteit van het onderzoek.", True,
     "Een beleidsmaker die prothesen plant, heeft meer aan tandverlies dan aan het aantal gaatjes.",
     "pm2-aandoening-of-gevolgen-meten", "H2 · Aandoening of gevolgen meten?", ["epi-maten"])

# ---------------- ketens ----------------
ket("ecologische-shift", "Van suiker naar mineraalverlies: de ecologische shift", "pm1-tandbederf", "H1 · Tandbederf (cariës)",
    ["multifactorieel", "de-remineralisatie"], [
        stap("Koolhydraten zijn beschikbaar"),
        stap("Bacteriën vormen zuur"),
        stap("De pH in de biofilm daalt"),
        stap("De zuurminnende flora krijgt een voordeel", "Dit maakt er een vicieuze cirkel van: de volgende keer daalt de pH sneller."),
        stap("Netto mineraalverlies uit de tand"),
    ], [
        og("De pH daalt vaak", "zuurvormende en zuurbestendige bacteriën halen het", "Selectie door de lage pH (vicieuze cirkel)."),
        og("De suikerinname stopt", "de pH stijgt langzaam terug, mee door de speekselbuffer", "Zonder substraat stopt de zuurproductie."),
        og("Zuurstoten volgen elkaar snel op", "er is te weinig tijd voor remineralisatie en op termijn ontstaat cavitatie", "Remineraliseren duurt 0,5 tot 2 à 3 uur."),
    ], mc_=[
        mc("ket:ecologische-shift.mc1",
           "In de ecologische shift bij cariës volgt na 'de pH in de biofilm daalt' welke stap?",
           "De zuurminnende flora krijgt een voordeel.",
           [("Er komen koolhydraten beschikbaar.", "Dat is de eerste stap, die aan de pH-daling voorafgaat."),
            ("De speekselbuffer herstelt meteen de neutrale pH.", "Het herstel volgt pas als de suikerinname stopt; het is geen stap van de shift."),
            ("De zuurminnende flora verdwijnt.", "Omgekeerd: een lage pH selecteert net de zuurminnende bacteriën."),
            ("Er treedt meteen cavitatie op.", "Eerst is er netto mineraalverlies; cavitatie volgt pas na herhaalde aanvallen.")],
           "pm1-tandbederf", "H1 · Tandbederf (cariës)", ["multifactorieel"]),
    ])
ket("ziekteverloop", "Van gezond evenwicht naar complicaties", "pm1-gezond-evenwicht-naar-klachten", "H1 · Van gezond evenwicht naar klachten",
    ["mond-lichaam"], [
        stap("Gezond evenwicht"), stap("Biologische verandering", "Speelt zich bij mondaandoeningen af in de tandplaque, buiten de weefsels."),
        stap("Klinisch detecteerbaar"), stap("Klachten"), stap("Complicaties"),
    ], [
        og("De eerste veranderingen spelen zich in de plaque af", "is er klinisch nog niets te zien", "Ze gebeuren buiten de lichaamsweefsels."),
        og("De tandarts gebruikt alleen visuele inspectie", "ontdekt hij de ziekte in een later stadium dan met radiografie of laserfluorescentie", "Het stadium van vaststelling hangt af van de technieken (cariës-ijsberg)."),
    ])
ket("caries-graden", "Het verloop van een cariësletsel", "pm1-tandbederf", "H1 · Klinisch beeld: vier graden", ["cariesgraden"], [
    stap("Graad 1: glazuur, krijtwitte vlek, geen klachten", "Reversibel: remineraliseren."),
    stap("Graad 2: dentine, gevoelig voor warm, koud, zuur en zoet", "Meestal restauratie."),
    stap("Graad 3: nabij de pulpa, hevige pijn", "Wortelkanaalbehandeling."),
    stap("Graad 4: pulpa necrotisch, eerst pijnloos, dan abces", "Drainage en oorzaak aanpakken."),
], [
    og("De ontsteking zit in de bijna gesloten pulpaholte (graad 3)", "stijgt de druk door oedeem en is pijnstilling moeilijk", "Pijnstillers dringen slecht door."),
    og("De pulpa sterft af (graad 4)", "verdwijnt de pijn tijdelijk", "Het zenuwweefsel is dood, maar de bacteriën verspreiden zich voorbij de wortelpunt."),
], mc_=[
    mc("ket:caries-graden.mc1",
       "Waarom is pijnstilling bij een cariësletsel van graad 3 zo moeilijk?",
       "De ontsteking zit in een bijna gesloten pulpaholte: het oedeem doet de druk stijgen en pijnstillers dringen slecht door.",
       [("De pulpa is al afgestorven, dus pijnstillers hebben geen aangrijpingspunt.", "Dat is graad 4; daar verdwijnt de pijn tijdelijk."),
        ("Het letsel zit nog in het glazuur, waar geen zenuwen zitten.", "Dat is graad 1, zonder klachten."),
        ("Het zuur van de bacteriën breekt de pijnstiller in de mond af.", "Het probleem is de druk en de slechte doordringing in de pulpaholte."),
        ("De dentinekanaaltjes zijn volledig afgesloten door tertiair dentine.", "Dat staat niet in de cursus als verklaring.")],
       "pm1-tandbederf", "H1 · Klinisch beeld: vier graden", ["cariesgraden"]),
])
ket("fluorideverhaal", "Het fluorideverhaal: van observatie tot interventie", "pm2-voorbeeld-fluorideverhaal", "H2 · Een voorbeeld: het fluorideverhaal",
    ["grand-rapids", "texas-teeth"], [
        stap("Observatie: gevlekte tanden (Colorado stain, Texas teeth)"),
        stap("Hypothese: iets in het drinkwater tijdens de tandmineralisatie"),
        stap("Verband in de bevolking: gevlekte tanden hebben minder tandbederf"),
        stap("Oorzakelijke stof gevonden (fluoride in het water) en biologisch bewijs in een ratexperiment"),
        stap("Dean: disease mapping, optimum rond 1 ppm"),
        stap("Interventie: drinkwaterfluoridering in Grand Rapids"),
    ], [
        og("Het dorp Pozzuoli veranderde van drinkwaterbron", "hadden de kinderen geen gevlekte tanden meer", "Het bevestigde dat het drinkwater de oorzaak was."),
        og("De fluorideconcentratie in het water stijgt", "daalt de DMFT en stijgt de fluorose-index", "De curves kruisen rond 1 ppm."),
    ])

# ---------------- begrippen ----------------
el("mondgezondheid", "Mondgezondheid (WHO-definitie)", "Een toestand van volledig lichamelijk, geestelijk en maatschappelijk welzijn van de mond, niet alleen de afwezigheid van ziekte. Iemand zonder gaatjes die zich schaamt om te lachen, is niet volledig mondgezond.",
   "pm1-wat-betekent-gezondheid", "H1 · Wat betekent (mond)gezondheid?", ["mond-lichaam"])
el("caries", "Cariës (Fejerskov)", "Het resultaat van een ecologische shift in de biofilm op het tandoppervlak, die leidt tot een onevenwicht in de mineraalbalans tussen plaquevloeistof en tand. Herhaald netto mineraalverlies geeft uiteindelijk cavitatie.",
   "pm1-tandbederf", "H1 · Tandbederf (cariës)", ["multifactorieel"], familie="fam:caries-erosie-slijtage", lijktOp=["Erosie"])
el("demineralisatie", "Demineralisatie", "Netto verlies van mineraal uit het glazuur wanneer de pH in de biofilm onder de kritische grens (5,2–5,5) zakt door bacteriële zuren. Verloopt snel, in minuten.",
   "pm1-tandbederf", "H1 · Demineralisatie en remineralisatie: de pH-curve", ["de-remineralisatie"], lijktOp=["Remineralisatie"])
el("remineralisatie", "Remineralisatie", "Het terug inbouwen van mineralen wanneer de pH weer boven de kritische grens komt (suikerinname gestopt, speekselbuffer). Verloopt traag: 0,5 tot 2 à 3 uur.",
   "pm1-tandbederf", "H1 · Demineralisatie en remineralisatie: de pH-curve", ["de-remineralisatie"], lijktOp=["Demineralisatie"])
el("zuurstoot", "Zuurstoot", "De snelle pH-daling in de biofilm na suikerinname, doordat cariogene bacteriën zuren maken als nevenproduct van hun metabolisme.",
   "pm1-tandbederf", "H1 · Demineralisatie en remineralisatie: de pH-curve", ["de-remineralisatie"])
el("cariesbalans", "Cariësbalans", "Het idee (Featherstone) dat cariës het resultaat is van een evenwicht tussen pathologische factoren (cariogene bacteriën, frequente suiker, weinig speeksel) en beschermende factoren (speeksel, fluoride, goede mondhygiëne). Doorslaan naar de pathologische kant geeft netto demineralisatie.",
   "pm1-tandbederf", "H1 · Cariës is multifactorieel; Z2 deel B", ["multifactorieel"], z2=True)
el("gingivitis", "Gingivitis", "Ontsteking van het tandvlees door biofilm langs de tandvleesrand: rood, gezwollen, bloedt makkelijk. Reversibel bij betere mondhygiëne.",
   "pm1-gingivitis-parodontitis", "H1 · Gingivitis en parodontitis", ["gingivitis-parodontitis"], familie="fam:gingivitis-parodontitis", lijktOp=["Parodontitis"])
el("parodontitis", "Parodontitis", "Ontsteking die uitbreidt naar de steunweefsels: kaakbot en parodontaal ligament worden afgebroken door bacteriële toxines en eigen ontstekingsmediatoren. Niet omkeerbaar; voornaamste oorzaak van tandverlies bij volwassenen.",
   "pm1-gingivitis-parodontitis", "H1 · Gingivitis en parodontitis", ["gingivitis-parodontitis"], familie="fam:gingivitis-parodontitis", lijktOp=["Gingivitis"])
el("erosie", "Erosie", "Irreversibel verlies van hard tandweefsel (glazuur, dentine, cement) door zuren van niet-bacteriële oorsprong. Oorzaken: zure dranken en voeding, maagzuur, aangezuurd zwembadwater, beroepsblootstelling.",
   "pm1-erosieve-tandschade", "H1 · Erosieve tandschade", ["erosie"], familie="fam:caries-erosie-slijtage", lijktOp=["Cariës"])
el("tandtrauma", "Tandtrauma", "Schade aan de tanden en omgevende weefsels (parodontium, kaakbot, slijmvliezen), als fractuur of als luxatie (verplaatsing). Vooral bij jonge kinderen, contactsport en ongevallen.",
   "pm1-trauma-andere-aandoeningen", "H1 · Trauma en andere aandoeningen", ["erosie"], familie="fam:caries-erosie-slijtage")
el("mih", "MIH (Molar Incisor Hypomineralisation)", "Een ontwikkelingsstoornis van het glazuur van molaren en snijtanden, in de volksmond 'kaasmolaren'.",
   "pm1-trauma-andere-aandoeningen", "H1 · Trauma en andere aandoeningen", ["erosie"])
el("ecc", "Early Childhood Caries (ECC)", "Cariës bij jonge kinderen, met grote impact: minder goed eten, slecht slapen, concentratieproblemen en een verband met minder groei en een slechte voedingstoestand.",
   "pm1-impact-slechte-mondgezondheid", "H1 · Impact van slechte mondgezondheid", ["multifactorieel"])
el("aspiratiepneumonie", "Aspiratiepneumonie", "Longontsteking doordat ouderen zich verslikken en voedsel met bacteriën uit de mond in de luchtpijp terechtkomt. Een grotere biofilmmassa en zwakkere immuniteit verhogen het risico.",
   "pm1-mond-naar-lichaam", "H1 · Van mond naar lichaam", ["mond-lichaam"])
el("flegmone", "Flegmone", "Uitbreiding van een tandinfectie naar de omliggende weefsels (zwelling), na een tandabces bij een necrotische pulpa (graad 4).",
   "pm1-tandbederf", "H1 · Klinisch beeld: vier graden", ["cariesgraden"])
el("primaire-preventie", "Primaire preventie", "Preventie bij gezonde personen: de oorzakelijke factoren wegnemen zodat de mond gezond blijft. Kan zich richten tot individu, groep of gemeenschap.",
   S_NIV, B_NIV, ["preventieniveaus"], familie="fam:preventieniveaus", lijktOp=["Secundaire preventie", "Primordiale preventie"])
el("secundaire-preventie", "Secundaire preventie", "Preventie bij wie de gezondheid al verstoord is: vroege diagnose en vroege behandeling zodat de afwijking niet verder evolueert of terugkomt (bv. RX-diagnose, fluoridelak). Altijd individueel.",
   S_NIV, B_NIV, ["preventieniveaus"], familie="fam:preventieniveaus", lijktOp=["Tertiaire preventie"])
el("tertiaire-preventie", "Tertiaire preventie", "De aangerichte schade beperken en rehabiliteren, bv. vulling, gebitsprothese, parodontale chirurgie. Altijd individueel.",
   S_NIV, B_NIV, ["preventieniveaus"], familie="fam:preventieniveaus", lijktOp=["Secundaire preventie"])
el("primordiale-preventie", "Primordiale preventie", "Voorkomen dat risicofactoren ontstaan, vooral via beleid en omgeving (suikertaks, water als standaarddrank op school).",
   S_NIV, B_NIV, ["preventieniveaus"], familie="fam:preventieniveaus", lijktOp=["Primaire preventie"])
el("primaire-primaire-preventie", "Primaire primaire preventie", "Maatregelen genomen vóór het moment waarop de aandoening kan optreden, bv. pre-eruptief fluoride of cariogene bacteriën bij de moeder onderdrukken om de overdracht te beperken. Z2 stelt dit gelijk aan primordiale preventie.",
   S_NIV, B_NIV, ["preventieniveaus"], familie="fam:preventieniveaus", z2=True, tc=True,
   twijfel="H1 onderscheidt het van primordiale preventie (tijdstip tegenover beleid); Z2 stelt het gelijk.")
el("grand-rapids", "Grand Rapids-studie", "Interventiestudie (vanaf 1945) waarin fluoride tot ±1 ppm aan het drinkwater van Grand Rapids werd toegevoegd; na 10 en 15 jaar daalde het cariësniveau bij kinderen tot bij dat van het natuurlijk gefluorideerde Aurora. Basis voor drinkwaterfluoridering.",
   "pm2-grand-rapids-studie", "H2 · De Grand Rapids-studie (1945)", ["grand-rapids"], z2=True)
el("texas-teeth", "Texas teeth", "Vroege naam (naast Colorado stain en mottled enamel) voor gevlekte, bruine tanden door te veel fluoride in het drinkwater: tandfluorose.",
   "pm2-voorbeeld-fluorideverhaal", "H2 · Een voorbeeld: het fluorideverhaal", ["texas-teeth"], z2=True)
el("dean-index", "Dean-index", "Index voor de ernst van fluorose, ontwikkeld door H. Trendley Dean bij zijn studies naar het fluoridegehalte van drinkwater.",
   "pm2-voorbeeld-fluorideverhaal", "H2 · Een voorbeeld: het fluorideverhaal", ["texas-teeth"])
el("cross-sectioneel", "Cross-sectioneel onderzoek", "Aandoening en blootstelling worden op één moment gemeten in een representatieve groep: een momentopname die prevalenties geeft.",
   "pm2-cross-sectioneel-tegenover-longitudinaal", "H2 · Cross-sectioneel tegenover longitudinaal", ["studieopzet"], familie="fam:studieopzet", lijktOp=["Longitudinaal onderzoek"])
el("longitudinaal", "Longitudinaal onderzoek", "Dezelfde groep individuen wordt minstens twee keer onderzocht, zodat je veranderingen en incidenties kan bepalen.",
   "pm2-cross-sectioneel-tegenover-longitudinaal", "H2 · Cross-sectioneel tegenover longitudinaal", ["studieopzet"], familie="fam:studieopzet", lijktOp=["Cross-sectioneel onderzoek"])
el("prospectief", "Prospectief onderzoek", "Je volgt personen vooruit in de tijd: je vertrekt van de blootstelling en stelt op het eindpunt vast wie de aandoening ontwikkelt.",
   "pm2-prospectief-tegenover-retrospectief", "H2 · Prospectief tegenover retrospectief", ["studieopzet"], lijktOp=["Retrospectief onderzoek"])
el("retrospectief", "Retrospectief onderzoek", "Je vertrekt van de aandoening en gaat terug in de tijd om de blootstelling te achterhalen, door te bevragen of op te zoeken.",
   "pm2-prospectief-tegenover-retrospectief", "H2 · Prospectief tegenover retrospectief", ["studieopzet"], lijktOp=["Prospectief onderzoek"])
el("descriptief", "Descriptief onderzoek", "Beschrijft hoe vaak een aandoening voorkomt (prevalentie, incidentie) zonder een hypothese te toetsen.",
   "pm2-descriptief-tegenover-analytisch", "H2 · Descriptief tegenover analytisch", ["studieopzet"], lijktOp=["Analytisch onderzoek"])
el("analytisch", "Analytisch onderzoek", "Relateert de uitkomst aan de blootstelling om de determinanten van een aandoening te zoeken; observationeel of experimenteel.",
   "pm2-descriptief-tegenover-analytisch", "H2 · Descriptief tegenover analytisch", ["studieopzet"], lijktOp=["Descriptief onderzoek"])
el("observationeel", "Observationeel onderzoek", "Onderzoek waarin de onderzoeker alleen observeert en niet ingrijpt: hij bepaalt niet wie blootgesteld wordt (cohorte, case-control).",
   "pm2-observationeel-onderzoek", "H2 · Observationeel onderzoek", ["studieopzet"], familie="fam:studieopzet", lijktOp=["Experimenteel onderzoek"])
el("cohort", "Cohortonderzoek", "Een groep wordt in de tijd gevolgd; je vertrekt van de blootstelling en kijkt wie de aandoening krijgt. Levert incidentie en relatief risico; hoge bewijskracht, maar duur en lang.",
   "pm2-observationeel-onderzoek", "H2 · Cohortonderzoek", ["studieopzet"], familie="fam:studieopzet", lijktOp=["Case-control onderzoek"])
el("case-control", "Case-control onderzoek", "Je vertrekt van de aandoening (cases tegenover controles) en kijkt terug naar de blootstelling. Altijd retrospectief, levert een odds ratio, gevoelig voor recall bias.",
   "pm2-observationeel-onderzoek", "H2 · Case-control onderzoek", ["studieopzet"], familie="fam:studieopzet", lijktOp=["Cohortonderzoek"])
el("recall-bias", "Recall bias", "Herinneringsbias: deelnemers herinneren zich hun vroegere blootstelling niet of anders (cases vaak beter of overdreven). Typisch voor retrospectieve studies zoals case-control.",
   "pm2-observationeel-onderzoek", "H2 · Case-control onderzoek; Z2 deel B", ["studieopzet"], z2=True)
el("rct", "Gerandomiseerde klinische trial (RCT)", "Experiment in een klinische setting waarin patiënten zuiver door toeval over de behandelingen verdeeld worden; idealiter geblindeerd. Laag risico op bias.",
   "pm2-experimenteel-onderzoek", "H2 · Klinische trial", ["studieopzet"], familie="fam:studieopzet")
el("blinding", "Blinding", "Patiënt, behandelaar en wie de gegevens verzamelt of analyseert weten niet tot welke groep iemand behoort (enkel-, dubbel- of drievoudig blind), zodat verwachting de resultaten niet kleurt.",
   "pm2-experimenteel-onderzoek", "H2 · Klinische trial", ["studieopzet"])
el("interventiestudie", "Interventiestudie", "Meet het effect van een interventie in de bevolking; vraagt een vergelijkbare controlegroep die alleen verschilt doordat ze de interventie niet krijgt, en een nulmeting.",
   "pm2-experimenteel-onderzoek", "H2 · Interventiestudie", ["studieopzet"], familie="fam:studieopzet")
el("confounder", "Confounder", "Een verstorende variabele die de uitkomst beïnvloedt en zo een verband kan vertekenen; je legt ze vast in een nulmeting om ze in rekening te brengen.",
   "pm2-experimenteel-onderzoek", "H2 · Interventiestudie", ["studieopzet"])
el("prevalentie", "Prevalentie", "Het aantal personen met de aandoening op een bepaald moment gedeeld door het totaal aantal personen; tussen 0 en 1, uit cross-sectioneel onderzoek.",
   "pm2-prevalentie", "H2 · Prevalentie", ["epi-maten"], familie="fam:prevalentie-incidentie", lijktOp=["Incidentie"])
el("incidentie", "Incidentie", "Het aantal nieuwe gevallen in een periode gedeeld door het aantal personen, per tijdseenheid; vraagt een longitudinale opzet.",
   "pm2-incidentie", "H2 · Incidentie", ["epi-maten"], familie="fam:prevalentie-incidentie", lijktOp=["Prevalentie"])
el("relatief-risico", "Relatief risico (RR)", "Het risico op de aandoening bij blootgestelden gedeeld door het risico bij niet-blootgestelden: a/(a+b) gedeeld door c/(c+d). Hoort bij cohortonderzoek.",
   "pm2-observationeel-onderzoek", "H2 · Cohortonderzoek", ["studieopzet"], lijktOp=["Odds ratio"])
el("odds-ratio", "Odds ratio (OR)", "De odds op blootstelling bij cases gedeeld door de odds bij controles: (a·d)/(b·c). Hoort bij case-control onderzoek.",
   "pm2-observationeel-onderzoek", "H2 · Case-control onderzoek", ["studieopzet"], lijktOp=["Relatief risico"])
el("causaliteit", "Causaliteit", "De blootstelling leidt tot de aandoening. Onweerlegbaar aantonen kan alleen experimenteel; anders afleiden met de criteria van Bradford Hill.",
   "pm2-causaliteit-criteria-bradford-hill", "H2 · Causaliteit en de criteria van Bradford Hill", ["causaliteit"])
el("bradford-hill", "Criteria van Bradford Hill", "Criteria om uit niet-experimentele studies causaliteit af te leiden (volgorde in de tijd, consistentie, sterkte, specificiteit, dosis-respons, plausibiliteit). Niet alle moeten voldaan zijn, behalve de volgorde in de tijd.",
   "pm2-causaliteit-criteria-bradford-hill", "H2 · Causaliteit en de criteria van Bradford Hill", ["causaliteit"])
el("risicofactor", "Risicofactor", "Omgevings-, gedrags- of biologische factor, bevestigd via temporele sequentie, die bij aanwezigheid de kans op de aandoening verhoogt en bij afwezigheid verlaagt. Te wijzigen: de basis van preventie.",
   "pm2-risicofactoren-risico-indicatoren-risicomarkers", "H2 · Risicofactoren", ["risicofactoren"], familie="fam:risicofactor-indicator-marker", lijktOp=["Risico-indicator", "Risicomarker"])
el("risico-indicator", "Risico-indicator", "Factor die (nog) niet in een longitudinale opzet bevestigd kon worden omdat dat onpraktisch of onethisch is; typisch het resultaat van case-control onderzoek.",
   "pm2-risicofactoren-risico-indicatoren-risicomarkers", "H2 · Risicofactoren", ["risicofactoren"], familie="fam:risicofactor-indicator-marker", lijktOp=["Risicofactor"])
el("risicomarker", "Risicomarker", "Kenmerk geassocieerd met een grotere kans op de aandoening dat geen deel uitmaakt van de causale keten en niet te wijzigen is: leeftijd, geslacht, etniciteit.",
   "pm2-risicofactoren-risico-indicatoren-risicomarkers", "H2 · Risicofactoren", ["risicofactoren"], familie="fam:risicofactor-indicator-marker", lijktOp=["Risicofactor"])
el("lalonde", "Model van Lalonde", "Model met vier groepen gezondheidsdeterminanten: biologische factoren, organisatie van de gezondheidszorg, leefstijl en fysieke en sociale omgeving. Lalonde voegde leefstijl en omgeving toe aan de klassieke visie.",
   "pm2-determinanten-gezondheid-model-lalonde", "H2 · Het model van Lalonde", ["lalonde"], familie="fam:lalonde")
el("piramide-evidentie", "Piramide van evidentie", "Rangschikking van studies volgens bewijskracht: onderaan expertmening en case reports, dan case-control, cohort, RCT en bovenaan systematische reviews en meta-analyses.",
   "pm2-piramide-evidentie", "H2 · De piramide van evidentie", ["studieopzet"])

ket("cariesbalans", "De cariësbalans: welke kant weegt zwaarder?", "pm1-tandbederf", "H1 · Tandbederf (cariës); H4 · De- en remineralisatie",
    ["multifactorieel", "de-remineralisatie"], [
        stap("Pathologische factoren wegen op de ene schaal: cariogene bacteriën, frequente suiker, weinig speeksel"),
        stap("Beschermende factoren wegen op de andere: speeksel, fluoride, goede mondhygiëne"),
        stap("Weegt de pathologische kant zwaarder, dan is er netto demineralisatie"),
        stap("Gebeurt dat herhaaldelijk, dan ontstaat uiteindelijk cavitatie"),
        stap("Weegt de beschermende kant zwaarder, dan wint de tand mineraal terug (remineralisatie)"),
    ], [
        og("De suikerfrequentie stijgt", "slaat de balans door naar demineralisatie", "Meer zuuraanvallen per dag."),
        og("De speekselvloed daalt (bv. door medicatie)", "verliest de beschermende kant gewicht", "Minder buffer en minder mineralen."),
        og("Er wordt dagelijks fluoride gebruikt", "weegt de beschermende kant zwaarder", "Fluoride remt demineralisatie en bevordert remineralisatie."),
    ], mc_=[
        mc("ket:cariesbalans.mc1",
           "Een patiënt eet niet meer suiker dan vroeger, maar krijgt sinds kort actieve cariës. Hij neemt nieuwe medicatie. Wat is de meest waarschijnlijke verklaring volgens de cariësbalans?",
           "De beschermende kant verloor gewicht door minder speeksel",
           [("De pathologische kant werd zwaarder door meer suiker", "Zijn suikerinname is niet veranderd."),
            ("Cariës hangt alleen af van de hoeveelheid suiker, dus het moet toeval zijn", "Cariës is multifactorieel: ook speeksel telt."),
            ("Medicatie maakt het glazuur rechtstreeks zachter", "De bron beschrijft het effect via verminderde speekselvloed."),
            ("De fluoride in zijn tandpasta werkt niet meer na een tijd", "Fluoride verliest zijn werking niet door gewenning.")],
           "pm1-tandbederf", "H1 · Tandbederf (cariës)", ["multifactorieel", "de-remineralisatie"]),
    ])
