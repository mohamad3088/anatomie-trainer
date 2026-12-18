from common import *

con("sealant", "Fissuursealant (indicatie, werking, succes)", "PM9")
con("sealant-vs-fluoride", "Sealant tegenover fluoridevernis en niet-operatieve aanpak", "PM9")
con("infiltratie", "Kunstharsinfiltratie (cariësinfiltratie)", "PM9")
con("sealing-infiltratie", "Sealing tegenover infiltratie (plaats, techniek, indicatie)", "PM9")
con("sap-p11-4", "Biomimetische remineralisatie met SAP P11-4", "PM9")
con("tabak", "Tabak, mond en second-/third-hand smoking", "PM9")
con("vijf-as", "Rookstopinterventie volgens de 5 A's", "PM9")
con("mondbeschermer", "Mondbeschermers", "PM9")

S_SE = "pm9-wat-is-sealant"; B_SE = "H9 · Wat is een sealant?"
S_TP = "pm9-therapeutisch-of-preventief"; B_TP = "H9 · Therapeutisch of preventief"
S_WW = "pm9-wanneer-wel-wanneer-niet"; B_WW = "H9 · Wanneer wel, wanneer niet?"
S_EF = "pm9-hoe-effectief-zijn-sealants"; B_EF = "H9 · Hoe effectief zijn sealants?"
S_SU = "pm9-wat-bepaalt-succes"; B_SU = "H9 · Wat bepaalt het succes?"
S_GC = "pm9-grens-gecaviteerde-laesies"; B_GC = "H9 · De grens: gecaviteerde laesies"
S_IC = "pm9-concept"; B_IC = "H9 · Kunstharsinfiltratie: het concept"
S_IT = "pm9-techniek-stap-voor-stap"; B_IT = "H9 · De techniek stap voor stap"
S_PA = "pm9-biologische-paradox"; B_PA = "H9 · Een biologische paradox"
S_SAP = "pm9-zelfassemblerende-peptiden"; B_SAP = "H9 · Zelfassemblerende peptiden (SAP P11-4)"
S_SHS = "pm9-second-third-hand-smoking"; B_SHS = "H9 · Second- en third-hand smoking"
S_5A = "pm9-rol-tandarts-5-as"; B_5A = "H9 · De rol van de tandarts: de 5 A's"
S_MBT = "pm9-types"; B_MBT = "H9 · Mondbeschermers: de types"
S_MBO = "pm9-ontwerp-effectiviteit-onderhoud"; B_MBO = "H9 · Ontwerp, effectiviteit en onderhoud"

fam("micro-invasief", "Sealing, infiltratie, fluoridelak, SAP of restauratie?", S_IC, B_IC, ["sealing-infiltratie"], [
    lid("Fissuursealant", S_SE, B_SE, "Dun laagje hars of glasionomeer in pits en fissuren, zonder te boren.",
        "Occlusaal OP de fissuren: sluit plaqueretentieve zones af en sluit bacteriën op.",
        indicatie="Actieve niet- of micro-gecaviteerde occlusale laesies in doorbrekende molaren bij onvoldoende plaquecontrole.",
        nadeel="Geen effect op de globale cariësactiviteit; niet bij diepe dentinelaesies."),
    lid("Kunstharsinfiltratie", S_IC, B_IC, "Vloeibare ongevulde hars die na etsen met 15% HCl de poriën van de laesie vult.",
        "Approximaal IN de laesie, via capillaire krachten.", indicatie="Actieve, niet-gecaviteerde approximale laesies als de niet-operatieve aanpak onvoldoende werkt; ook witte vlekken (fluorose).",
        nadeel="Offert de oppervlaktelaag op (biologische paradox)."),
    lid("Fluoridelak", S_EF, B_EF, "22.600 ppm NaF in hars, professioneel aangebracht.", "Non-inferieur aan een sealant bij toepassing om de 6 maanden.",
        nadeel="Werkt alleen als je de patiënt echt zo vaak ziet."),
    lid("SAP P11-4", S_SAP, B_SAP, "Zelfassemblerende peptiden die in de laesie een 3D-matrix vormen waarop hydroxyapatiet groeit.",
        "Biomimetische remineralisatie van vroege, niet-gecaviteerde laesies.", nadeel="Zeer lage zekerheid over het effect; niet voor caviteiten."),
    lid("Restauratie (composiet)", S_GC, B_GC, "Gewone vulling.", "Aangewezen bij laesies in het middelste of diepe dentine.",
        voordeel="In de Deense RCT moest maar 9% hersteld worden tegenover 63% van de sealants."),
], paren=[
    verschil("Fissuursealant", "Kunstharsinfiltratie", "Een sealant ligt occlusaal op de fissuren; een infiltrant zit approximaal in de laesie na sterke etsing met HCl."),
    verschil("Fissuursealant", "Fluoridelak", "Even effectief (non-inferioriteit) als lak om de 6 maanden, maar lak vraagt dat de patiënt regelmatig komt; sealants worden in België terugbetaald."),
], mc_=[
    mc("fam:micro-invasief.mc1",
       "Een 14-jarige heeft op de bitewing een actieve, niet-gecaviteerde approximale laesie in het glazuur, die ondanks instructie blijft evolueren. Welke micro-invasieve behandeling past?",
       "Kunstharsinfiltratie",
       [("Een preventieve fissuursealant", "Een sealant wordt occlusaal op de fissuren aangebracht, niet approximaal."),
        ("Een composietvulling met boor", "Bij een niet-gecaviteerde glazuurlaesie is dat te invasief."),
        ("Een sealantrestauratie over de laesie", "Sealants horen in het fissuur-groefsysteem; bovendien gaat het hier om een approximale laesie."),
        ("Zilverdiaminefluoride", "SDF is een noodoplossing voor dentine- en wortelcariës bij wie niet behandelbaar is.")],
       "pm9-kritische-kanttekeningen", "H9 · Kritische kanttekeningen; Een biologische paradox", ["sealing-infiltratie"]),
    mc("fam:micro-invasief.mc2",
       "Waarom kan fluoridevernis om de 6 maanden een alternatief zijn voor een sealant?",
       "Studies tonen geen duidelijk verschil in cariëscontrole (non-inferioriteit).",
       [("Omdat fluoridevernis de fissuren mechanisch afsluit.", "Vernis vormt een CaF₂-reservoir; het sluit de fissuur niet af."),
        ("Omdat sealants in België niet terugbetaald worden.", "Sealants worden net terugbetaald, vernis 4× per jaar niet."),
        ("Omdat vernis ook werkt als de patiënt maar om de twee jaar komt.", "Vernis werkt alleen als je de patiënt echt zo vaak ziet."),
        ("Omdat sealants de globale cariësactiviteit verhogen.", "Sealants hebben geen effect op de globale activiteit, ze verhogen ze ook niet.")],
       S_EF, B_EF, ["sealant-vs-fluoride"]),
])

fam("sealanttypes", "Therapeutische of preventieve sealant?", S_TP, B_TP, ["sealant"], [
    lid("Therapeutische sealant", S_TP, B_TP, "Op actieve, niet- of micro-gecaviteerde fissuurcariës.", "Doel: verdere progressie stoppen."),
    lid("Preventieve sealant", S_TP, B_TP, "Op klinisch ogenschijnlijk intacte occlusale vlakken.", "Doel: voorkomen dat een laesie ontstaat; slechts selectief bij hoog risico."),
], mc_=[
    mc("fam:sealanttypes.mc1",
       "Wat hebben een therapeutische en een preventieve sealant gemeen?",
       "Beide zijn symptomatisch en hebben geen effect op de globale cariësactiviteit.",
       [("Beide worden op gecaviteerde dentinelaesies aangebracht.", "Geen sealantrestauraties bij laesies in het middelste of diepe dentine."),
        ("Beide vervangen de poetsinstructie en het voedingsadvies.", "Een sealant is altijd een deel van een plan met niet-operatieve behandeling."),
        ("Beide worden standaard op alle fissuren van alle kinderen geplaatst, ongeacht het cariësrisico.", "Preventief slechts selectief bij hoog risico."),
        ("Beide moeten bij verlies onmiddellijk vervangen worden.", "Verlies is geen automatische indicatie om te vervangen.")],
       S_TP, B_TP, ["sealant"]),
])

fam("sealantmateriaal", "Harsgebaseerd of glasionomeer?", "pm9-materiaal-techniek-kosten", "H9 · Materiaal, techniek en kosten", ["sealant"], [
    lid("Harsgebaseerde sealant", "pm9-materiaal-techniek-kosten", "H9 · Materiaal, techniek en kosten", "Micromechanische retentie in geëtst glazuur.", "Hogere adhesie, maar droog werken is een must."),
    lid("Glasionomeersealant", "pm9-materiaal-techniek-kosten", "H9 · Materiaal, techniek en kosten", "Chemische binding.", "Minder vochtgevoelig: interessant als je niet volledig droog kan werken."),
], mc_=[
    mc("fam:sealantmateriaal.mc1",
       "Wat bepaalt volgens de cursus het succes van een sealant het meest?",
       "Een goede techniek met drooglegging en isolatie",
       [("De keuze voor hars in plaats van glasionomeer", "Er is geen duidelijke superioriteit van één materiaal."),
        ("Dat de tandarts het zelf aanbrengt en niet de assistent", "De nauwkeurigheid telt meer dan wie het uitvoert."),
        ("Het uitboren van de diepte van de fissuur", "Dat is niet nodig; de bacteriën onderaan zijn weinig actief."),
        ("Een zo dik mogelijke laag over de hele kauwvlakte", "Het sealant hoort alleen in het fissuur-groefsysteem, zonder storende occlusie.")],
       S_SU, B_SU, ["sealant"]),
])

fam("roken", "First-, second- of third-hand smoking?", S_SHS, B_SHS, ["tabak"], [
    lid("First-hand smoking", S_SHS, B_SHS, "De roker zelf.", "Mondkanker, parodontitis, slechte wondheling, verkleuring, halitose."),
    lid("Second-hand smoking", S_SHS, B_SHS, "Passief roken: de rook inademen die een roker uitademt.", "Tandje de Voorste: een deel van de cariës bij peuters verklaard door rookblootstelling."),
    lid("Third-hand smoking", S_SHS, B_SHS, "Contact met rookresten op oppervlakken, kleding en meubels.", "Het kind krijgt ze via handen, kruipen en voorwerpen in de mond, ook als de roker weg is."),
], mc_=[
    mc("fam:roken.mc1",
       "Een kind kruipt op een tapijt in de woonkamer waar de ouders 's avonds roken en steekt speelgoed in de mond, terwijl er overdag niet gerookt wordt. Welke blootstelling is dit?",
       "Third-hand smoking",
       [("Second-hand smoking", "Dat is het inademen van rook terwijl er gerookt wordt."),
        ("First-hand smoking", "Dat is de roker zelf."),
        ("Passief roken", "Passief roken is een synoniem voor second-hand smoking."),
        ("Geen relevante blootstelling, want er wordt niet gerookt in de buurt van het kind", "Rookresten blijven op oppervlakken achter.")],
       S_SHS, B_SHS, ["tabak"]),
])

fam("mondbeschermers", "Boil-and-bite of custom made?", S_MBT, B_MBT, ["mondbeschermer"], [
    lid("Stock", S_MBT, B_MBT, "Kant-en-klaar, one size fits all.", "Globale ADA/FDI-indeling."),
    lid("Boil-and-bite", S_MBT, B_MBT, "Thermoplast dat in heet water zacht wordt; de patiënt bijt erin.",
        "Goedkoop en makkelijk te krijgen.", nadeel="Verlies van dikte, minder comfortabel, twijfelachtige bescherming."),
    lid("Custom made", S_MBT, B_MBT, "Individueel na afdruk of scan (labo, CAD/CAM, 3D-print).",
        "Perfecte pasvorm, hoogste bescherming.", nadeel="Duurder, kost tijd."),
], mc_=[
    mc("fam:mondbeschermers.mc1",
       "Welke mondbeschermer raad je aan aan een tiener die intensief rugby speelt?",
       "Een custom made mondbeschermer, ook te dragen tijdens de training",
       [("Een boil-and-bite, alleen tijdens wedstrijden", "Bij intensieve contactsport liefst custom made, en ook tijdens de training."),
        ("Geen mondbeschermer, want het bewijs voor hersenschudding is niet sluitend", "Het bewijs voor minder dento-alveolaire letsels is sterk."),
        ("Een stock-mondbeschermer, want die past iedereen", "Stock heeft de slechtste pasvorm."),
        ("Een custom made die alleen de voortanden bedekt", "Hij moet minstens tot de meest distale molaar reiken.")],
       "pm9-rol-tandarts", "H9 · De rol van de (kinder)tandarts", ["mondbeschermer"]),
])

# misvattingen
mis("sealant-vervangt", "Met sealants op alle molaren hoeft een kind niet beter te poetsen.",
    "Sealants zijn symptomatisch en hebben geen effect op de globale cariësactiviteit; ze zijn altijd een deel van een plan met niet-operatieve behandeling.",
    "Wie niet beter poetst, krijgt elders gaatjes.", S_TP, B_TP, ["sealant"])
mis("diepe-fissuur", "Diepe, smalle fissuren moeten altijd preventief gesealed worden omdat hun vorm het risico bepaalt.",
    "Plaqueaccumulatie en bereikbaarheid voor reiniging zijn belangrijker dan de vorm; de bacteriën onderin zijn vaak weinig actief.",
    "Preventief sealen slechts selectief.", "pm9-oude-nieuwe-inzichten-vorm", "H9 · Oude en nieuwe inzichten: vorm of plaque?", ["sealant"])
mis("sealant-eerst", "Bij een actieve occlusale laesie plaats je meteen een sealant.",
    "Eerst altijd een poging tot niet-operatieve behandeling (poetsinstructie, fluoride, voeding); een sealant als de laesie actief blijft of de plaquecontrole niet haalbaar is.",
    "Een sealant is nooit de eerste stap.", S_WW, B_WW, ["sealant"])
mis("sealant-verlies", "Een verloren sealant moet je altijd onmiddellijk vervangen.",
    "Verlies is geen automatische indicatie en geen sterke voorspeller van nieuwe cariës; beoordeel het eruptiestadium en de plaquecontrole.",
    "Defecte, plaqueretentieve randen kan je polijsten of verwijderen.", S_SU, B_SU, ["sealant"])
mis("sealant-diep-dentine", "Een sealant over een diepe dentinelaesie is een goed minimaal invasief alternatief voor een vulling.",
    "Geen sealantrestauraties bij laesies in het middelste of diepe dentine: in de Deense RCT moest na 7 jaar 63% van de sealants hersteld worden, tegenover 9% van de composieten.",
    "Bij micro-cavitatie is de progressie wel laag.", S_GC, B_GC, ["sealant"])
mis("hars-beter", "Een harsgebaseerde sealant is altijd beter dan een glasionomeersealant.",
    "Er is geen duidelijke superioriteit van één materiaal; de techniek is belangrijker. Glasionomeer is minder vochtgevoelig.",
    "Goede isolatie, reinigen, etsen.", "pm9-materiaal-techniek-kosten", "H9 · Materiaal, techniek en kosten", ["sealant"])
mis("tandarts-beter", "Een sealant door een tandarts houdt beter dan een sealant door een assistent.",
    "De nauwkeurigheid van de procedure is belangrijker dan wie ze uitvoert.",
    "Operator-variabele.", S_SU, B_SU, ["sealant"])
mis("infiltratie-occlusaal", "Kunstharsinfiltratie is hetzelfde als een sealant, maar met een ander materiaal.",
    "Een sealant ligt occlusaal op de fissuren; een infiltrant dringt approximaal in de poriën van de laesie na etsing met 15% HCl.",
    "Verschil in plaats en techniek.", S_IT, B_IT, ["sealing-infiltratie"])
mis("infiltratie-eerst", "Kunstharsinfiltratie is de eerste keuze bij elke niet-gecaviteerde approximale laesie.",
    "Eerst maximale niet-operatieve therapie; infiltratie alleen als die onvoldoende werkt of een gedragsverandering weinig realistisch is.",
    "Infiltratie offert de oppervlaktelaag op.", S_PA, B_PA, ["infiltratie"])
mis("infiltratie-bewaart-oppervlak", "Kunstharsinfiltratie bewaart de oppervlaktelaag, net zoals fluoride.",
    "Infiltratie breekt de oppervlaktelaag net gedeeltelijk af met 15% HCl; faalt ze, dan is remineralisatie moeilijk en volgt vaak een restauratie.",
    "De biologische paradox.", S_PA, B_PA, ["infiltratie"])
mis("cochrane-infiltratie", "De Cochrane-review bewijst dat infiltratie beter is dan elke denkbare niet-operatieve aanpak.",
    "De controlegroepen kregen geen intensieve opvolging; met een ideale, site-specifieke niet-operatieve aanpak kunnen de meeste laesies ook zonder infiltratie geïnactiveerd worden.",
    "Kritisch kijken naar de controlegroep.", "pm9-kritische-kanttekeningen", "H9 · Kritische kanttekeningen", ["infiltratie"])
mis("sap-bewezen", "SAP P11-4 is duidelijk beter dan fluoride om witte vlekken te herstellen.",
    "SAP alleen tegenover fluoride geeft geen consistent voordeel; SAP + fluoride is mogelijk beter, maar met zeer lage zekerheid. Fluoride first.",
    "SAP is een minimaal invasieve aanvulling bij esthetische white spots en goede compliance.",
    "pm9-zelfassemblerende-peptiden", "H9 · Zelfassemblerende peptiden (SAP P11-4)", ["sap-p11-4"])
mis("roken-bloeden", "Een roker met weinig tandvleesbloeding heeft waarschijnlijk geen parodontitis.",
    "Roken maskeert de ontsteking: het tandvlees bloedt minder (vasoconstrictie) ondanks actieve parodontitis.",
    "Een 'stille' ziekte.", "pm9-tabak-mond", "H9 · Tabak en de mond", ["tabak"])
mis("rookstop-geen-taak", "Een rookstopadvies is niet de taak van de tandarts en heeft weinig effect.",
    "Een kort advies van de tandarts laat 10–15% minstens een jaar stoppen, vergelijkbaar met huisartsen.",
    "De tandarts ziet patiënten regelmatig en vaak nog gezond.", S_5A, B_5A, ["vijf-as"])
mis("5a-bloed", "Een bloedonderzoek hoort bij de rookstopinterventie van de tandarts.",
    "De 5 A's zijn Ask, Advise, Assess, Assist en Arrange; een bloedonderzoek hoort er niet bij.",
    "De interventie duurt maximaal 3 minuten.", S_5A, B_5A, ["vijf-as"])
mis("5a-nee-stop", "Als een roker niet wil stoppen, laat je het onderwerp voortaan rusten.",
    "Respecteer het, noteer het en kom er bij het volgende bezoek op terug.",
    "Assist bij 'nee'.", S_5A, B_5A, ["vijf-as"])
mis("mondbeschermer-wedstrijd", "Een mondbeschermer is alleen nodig tijdens wedstrijden.",
    "Promoot mondbeschermers tijdens training én wedstrijd.",
    "Ook op training gebeuren trauma's.", "pm9-waarom-2", "H9 · Mondbeschermers: waarom?", ["mondbeschermer"])
mis("mondbeschermer-hersenschudding", "Een mondbeschermer voorkomt aantoonbaar hersenschuddingen.",
    "Het sterke bewijs gaat over minder dento-alveolaire letsels; het effect op hersenschudding is niet sluitend.",
    "Mogelijk gunstig.", S_MBO, B_MBO, ["mondbeschermer"])
mis("mondbeschermer-levenslang", "Een goede mondbeschermer gaat jaren mee, ook bij een kind met een beugel.",
    "Vervang om de 1–2 jaar, vaker bij groei of orthodontie; controleer op scheurtjes en pasvorm.",
    "Dagelijks reinigen.", S_MBO, B_MBO, ["mondbeschermer"])

# stellingen
stel("sealant-opsluiten", "Bacteriën die onder een goed aangelegde sealant achterblijven, verliezen zonder nutriënten hun vitaliteit.", True,
     "De laesie groeit niet verder.", S_SE, B_SE, ["sealant"])
stel("eruptie-risico", "De eruptiefase van molaren is een hoog-risicoperiode omdat het occlusale vlak nog geen contact heeft met de antagonist.", True,
     "Het wordt niet schoongekauwd.", S_WW, B_WW, ["sealant"])
stel("sealant-melkmolaren", "Het bewijs voor sealants is het sterkst voor de eerste blijvende molaren.", True,
     "Minder bewijs voor melkmolaren, premolaren en tweede molaren.", S_EF, B_EF, ["sealant"])
stel("hilgert", "Dagelijks gesuperviseerd poetsen gaf in een Braziliaanse studie dezelfde cariësuitkomst als een sealant op hoog-risicofissuren.", True,
     "Niet-operatief kan minstens even effectief zijn, mits goede uitvoering.", "pm9-sealant-of-geoptimaliseerde-plaquecontrole", "H9 · Sealant of geoptimaliseerde plaquecontrole?", ["sealant-vs-fluoride"])
stel("sealant-gemiste-afspraken", "Bij een patiënt die vaak afspraken mist, is een sealant een betere keuze dan fluoridevernis om de 6 maanden.", True,
     "Vernis werkt alleen als je de patiënt zo vaak ziet.", S_EF, B_EF, ["sealant-vs-fluoride"])
stel("speeksel-microlekkage", "Speeksel op de tand tijdens het sealen geeft slechte hechting en microlekkage.", True,
     "Drooglegging is cruciaal.", S_SU, B_SU, ["sealant"])
stel("micro-cav-sealant", "Bij micro-gecaviteerde laesies met een kleine opening tonen studies een lage progressie na sealing.", True,
     "Bij grotere caviteiten minder gunstig.", S_GC, B_GC, ["sealant"])
stel("kosteneffectief", "Een niet-operatieve aanpak is vaak economisch gunstiger dan sealants.", True,
     "Sealant en vernis kosten ongeveer even veel per vermeden laesie.", "pm9-materiaal-techniek-kosten", "H9 · Materiaal, techniek en kosten", ["sealant-vs-fluoride"])
stel("hcl-15", "Bij cariësinfiltratie wordt sterk geëtst met 15% HCl om de oppervlaktelaag te verwijderen die de poriën afsluit.", True,
     "Daarna drogen met ethanol en de infiltrant aanbrengen.", S_IT, B_IT, ["infiltratie"])
stel("ethanol", "Het drogen met ethanol bij infiltratie maakt de laesie hydrofoob en beter toegankelijk voor de hars.", True,
     "Stap 4.", S_IT, B_IT, ["infiltratie"])
stel("infiltratie-fluorose", "Infiltratie kan witte vlekken bij fluorose esthetisch wegwerken.", True,
     "Het poreuze glazuur onder het oppervlak wordt gevuld.", S_IT, B_IT, ["infiltratie", "fluorose"])
stel("infiltratie-7jaar", "Een 7-jaar follow-up toont dat het effect van cariësinfiltratie behouden blijft.", True,
     "Cochrane: micro-invasief beter dan niet-invasief.", "pm9-werkt", "H9 · Werkt het?", ["infiltratie"])
stel("infiltratie-narcose", "Bij een patiënt die je maar om de twee jaar onder narcose behandelt, is infiltratie een goede interventie.", True,
     "De ideale niet-operatieve opvolging is daar niet haalbaar.", "pm9-kritische-kanttekeningen", "H9 · Kritische kanttekeningen", ["infiltratie"])
stel("sap-mechanisme", "SAP P11-4-monomeren diffunderen in de laesie, waar het zure milieu hun zelfassemblage tot een 3D-matrix triggert.", True,
     "De matrix bindt calcium en fosfaat en laat hydroxyapatiet groeien.", S_SAP, B_SAP, ["sap-p11-4"])
stel("sap-fluoride", "SAP P11-4 kan samen met een fluoridevernis gebruikt worden, zonder aangetoonde negatieve interferentie.", True,
     "De combinatie is vaak additief.", S_SAP, B_SAP, ["sap-p11-4"])
stel("biomimetisch-doel", "Biomimetische remineralisatie wil nieuw hydroxyapatiet laten groeien in de laesie zelf, in plaats van ze af te dichten.", True,
     "Met peptiden of nano-hydroxyapatiet als steiger.", "pm9-biomimetische-glazuurremineralisatie", "H9 · Biomimetische glazuurremineralisatie", ["sap-p11-4"])
stel("tandje-voorste", "In Tandje de Voorste werd een deel van de cariës bij drie- en vijfjarigen verklaard door blootstelling aan tabaksrook, ook na correctie voor confounders.", True,
     "25% op 3 jaar, 44% op 5 jaar.", S_SHS, B_SHS, ["tabak"])
stel("rook-mechanisme-bewezen", "Het mechanisme waarmee passief roken cariës veroorzaakt, is bewezen.", False,
     "De mechanismen (glazuurstoornissen, luchtweginfecties, sneller S. mutans, mondademen) zijn nog niet bewezen.", S_SHS, B_SHS, ["tabak"])
stel("5a-3min", "Een korte rookstopinterventie volgens de 5 A's duurt maximaal 3 minuten.", True,
     "Ask, Advise, Assess, Assist, Arrange.", S_5A, B_5A, ["vijf-as"])
stel("advise-kort", "Bij Advise focus je op kortetermijnvoordelen zoals adem, wondheling en esthetiek.", True,
     "Duidelijk en persoonlijk.", S_5A, B_5A, ["vijf-as"])
stel("mb-dikte", "Een mondbeschermer is idealiter ± 3–4 mm dik labiaal en occlusaal en reikt tot de meest distale molaar.", True,
     "Meestal EVA.", S_MBO, B_MBO, ["mondbeschermer"])
stel("mb-risicofactoren", "Protrusie, een open beet en eerdere trauma's verhogen het risico op tandtrauma bij sport.", True,
     "Vraag systematisch naar sport.", "pm9-rol-tandarts", "H9 · De rol van de (kinder)tandarts", ["mondbeschermer", "tandtrauma-epi"])

# ketens
ket("infiltratie-stappen", "Cariësinfiltratie stap voor stap", S_IT, B_IT, ["infiltratie"], [
    stap("Isolatie (cofferdam) en toegang tot het approximale vlak"),
    stap("Etsen met 15% HCl (± 2 minuten) om de oppervlaktelaag te verwijderen"),
    stap("Spoelen en drogen"),
    stap("Drogen met ethanol"),
    stap("Vloeibare ongevulde hars aanbrengen; capillaire krachten trekken ze in de poriën"),
    stap("Overtollig materiaal verwijderen (lucht, floss)"),
    stap("Lichtuitharding, eventueel een tweede applicatie"),
], [og("De oppervlaktelaag wordt niet weggeëtst", "kan de hars de poriën niet bereiken", "De sterk gemineraliseerde laag sluit de poriën af."),
    og("De isolatie is onvoldoende en de laesie gaat toch verder", "is het oppervlak opgeofferd en volgt vaak een restauratie", "Biologische paradox.")],
 mc_=[
    mc("ket:infiltratie-stappen.mc1",
       "Waarom wordt bij cariësinfiltratie eerst met 15% HCl geëtst?",
       "Om de goed gemineraliseerde oppervlaktelaag te verwijderen die de poriën afsluit",
       [("Om de bacteriën in de laesie te doden", "Het doel is toegang tot de poriën, niet desinfectie."),
        ("Om de laesie hydrofoob te maken", "Dat doet het drogen met ethanol."),
        ("Om een CaF₂-reservoir te vormen", "Dat doet een fluoridetoepassing."),
        ("Om de hars te laten uitharden", "Uitharden gebeurt met licht.")],
       S_IT, B_IT, ["infiltratie"]),
])
ket("vijf-as", "De 5 A's van een korte rookstopinterventie", S_5A, B_5A, ["vijf-as"], [
    stap("Ask: vraag iedere patiënt naar de rookstatus en noteer"),
    stap("Advise: geef een duidelijk, persoonlijk stopadvies"),
    stap("Assess: wil de patiënt nu stoppen?"),
    stap("Assist: bij ja stopdatum, folder, doorverwijzen; bij nee respecteren en noteren"),
    stap("Arrange: follow-up na 1–2 weken en 1–2 maanden"),
], [og("De patiënt wil nu niet stoppen", "respecteer je dat, noteer je het en kom je er later op terug", "Assist bij nee.")],
 mc_=[
    mc("ket:vijf-as.mc1",
       "Een roker zegt dat hij wil stoppen. Wat doe je in de stap 'Assist'?",
       "Een stopdatum vastleggen, een folder meegeven en doorverwijzen naar rookstopbegeleiding",
       [("Vragen of hij rookt en het noteren in het dossier", "Dat is Ask."),
        ("Een follow-up plannen na 1–2 weken", "Dat is Arrange."),
        ("Nagaan of hij nu wil stoppen", "Dat is Assess."),
        ("Een bloedonderzoek aanvragen naar cotinine", "Een bloedonderzoek hoort niet bij de interventie van de tandarts.")],
       S_5A, B_5A, ["vijf-as"]),
    mc("ket:vijf-as.mc2",
       "Wat is de juiste volgorde van de 5 A's?",
       "Ask, Advise, Assess, Assist, Arrange",
       [("Advise, Ask, Assist, Assess, Arrange", "Je vraagt eerst naar de rookstatus."),
        ("Ask, Assess, Advise, Arrange, Assist", "Advies komt vóór het peilen van de bereidheid; Arrange is de laatste stap."),
        ("Assess, Ask, Advise, Assist, Arrange", "Ask is de eerste stap."),
        ("Ask, Advise, Assist, Assess, Arrange", "Je peilt eerst de bereidheid (Assess) vóór je helpt (Assist).")],
       S_5A, B_5A, ["vijf-as"]),
])
ket("sap-toepassing", "SAP P11-4 aanbrengen", S_SAP, B_SAP, ["sap-p11-4"], [
    stap("Reinigen (bv. 3% NaOCl)"),
    stap("Etsen met 35% fosforzuur"),
    stap("P11-4 aanbrengen en 3–5 minuten laten diffunderen"),
    stap("Fluoridevernis"),
    stap("Herbeoordelen na 3–6 maanden"),
], [og("De laesie is gecaviteerd", "is SAP niet geïndiceerd", "Alleen vroege, niet-gecaviteerde laesies.")])

# begrippen
el("fissuursealant", "Fissuursealant", "Dun laagje composiethars of glasionomeer in pits en fissuren, zonder boren: sluit plaqueretentieve zones af, maakt het reliëf vlakker en sluit bacteriën op. Tijdelijke controle tijdens de eruptie, altijd met niet-operatieve behandeling.",
   S_SE, B_SE, ["sealant"], familie="fam:micro-invasief", lijktOp=["Kunstharsinfiltratie"])
el("therapeutische-sealant", "Therapeutische sealant", "Sealant op actieve, niet- of micro-gecaviteerde fissuurcariës om de progressie te stoppen.",
   S_TP, B_TP, ["sealant"], familie="fam:sealanttypes", lijktOp=["Preventieve sealant"])
el("preventieve-sealant", "Preventieve sealant", "Sealant op klinisch intacte fissuren om een laesie te voorkomen; slechts selectief bij hoog risico.",
   S_TP, B_TP, ["sealant"], familie="fam:sealanttypes", lijktOp=["Therapeutische sealant"])
el("non-inferioriteit", "Non-inferioriteit", "Een behandeling is niet slechter dan de vergelijking; bv. fluoridevernis om de 6 maanden tegenover een sealant.",
   S_EF, B_EF, ["sealant-vs-fluoride"])
el("vierhandentandheelkunde", "Vierhandentandheelkunde", "Werken met tandarts en assistent samen, o.a. voor goede drooglegging bij een sealant.",
   S_SU, B_SU, ["sealant"])
el("kunstharsinfiltratie", "Kunstharsinfiltratie (cariësinfiltratie)", "Micro-invasieve therapie voor approximale niet-gecaviteerde laesies: na etsen met 15% HCl en drogen met ethanol vult een vloeibare hars via capillaire krachten de poriën van de laesie.",
   S_IC, B_IC, ["infiltratie"], familie="fam:micro-invasief", lijktOp=["Fissuursealant"], merkInBron="Icon")
el("biologische-paradox", "Biologische paradox van infiltratie", "Bijna alle cariëscontrole bewaart de oppervlaktelaag, maar infiltratie breekt die net af; faalt de infiltratie, dan is remineralisatie moeilijk en volgt vaak een restauratie.",
   S_PA, B_PA, ["infiltratie"])
el("biomimetische-remineralisatie", "Biomimetische remineralisatie", "Remineralisatie die de natuurlijke glazuurmatrix nabootst met biomaterialen (peptiden, nano-hydroxyapatiet) als steiger, zodat nieuw hydroxyapatiet in de laesie zelf groeit.",
   "pm9-biomimetische-glazuurremineralisatie", "H9 · Biomimetische glazuurremineralisatie", ["sap-p11-4"])
el("sap-p11-4", "SAP P11-4 (zelfassemblerend peptide)", "Peptide dat in een vroege, niet-gecaviteerde laesie diffundeert en door het zure milieu zelfassembleert tot een 3D-matrix die Ca²⁺ en PO₄³⁻ bindt; daarop groeit hydroxyapatiet. Zeer lage zekerheid over het effect.",
   S_SAP, B_SAP, ["sap-p11-4"], familie="fam:micro-invasief", merkInBron="Curodont Repair")
el("second-hand", "Second-hand smoking", "Passief roken: het inademen van de rook die een roker uitademt.",
   S_SHS, B_SHS, ["tabak"], familie="fam:roken", lijktOp=["Third-hand smoking"])
el("third-hand", "Third-hand smoking", "Blootstelling aan rookresten op oppervlakken, kleding en meubels, bij kinderen via handen, kruipen en voorwerpen in de mond.",
   S_SHS, B_SHS, ["tabak"], familie="fam:roken", lijktOp=["Second-hand smoking"], z2=True)
el("vijf-as", "5 A's", "Korte rookstopinterventie (max. 3 minuten): Ask, Advise, Assess, Assist, Arrange.",
   S_5A, B_5A, ["vijf-as"])
el("boil-and-bite", "Boil-and-bite-mondbeschermer", "Thermoplastische mondbeschermer die in heet water zacht wordt en waarin de patiënt bijt; goedkoop maar met twijfelachtige bescherming.",
   S_MBT, B_MBT, ["mondbeschermer"], familie="fam:mondbeschermers", lijktOp=["Custom made mondbeschermer"])
el("custom-mondbeschermer", "Custom made mondbeschermer", "Individueel vervaardigde mondbeschermer na afdruk of scan; perfecte pasvorm en hoogste bescherming, maar duurder.",
   S_MBT, B_MBT, ["mondbeschermer"], familie="fam:mondbeschermers", lijktOp=["Boil-and-bite-mondbeschermer"])
el("avulsie", "Avulsie", "Tandtrauma waarbij de tand volledig uit de alveole komt.",
   "pm9-waarom-2", "H9 · Mondbeschermers: waarom?", ["mondbeschermer"], lijktOp=["Luxatie"])
el("luxatie", "Luxatie", "Tandtrauma waarbij de tand verplaatst maar in het bot blijft.",
   "pm9-waarom-2", "H9 · Mondbeschermers: waarom?", ["mondbeschermer"], lijktOp=["Avulsie"])

# ingrediënten
ing("infiltrant", "Infiltrant (ongevulde hars)", "micro-invasief materiaal", "Vult de poriën van een approximale laesie via capillaire krachten.",
    ["actieve niet-gecaviteerde approximale laesie", "witte vlekken bij fluorose"], ["gecaviteerde laesie"], S_IC, B_IC, ["infiltratie"])
ing("p11-4", "Zelfassemblerend peptide P11-4", "remineraliserend", "Vormt een 3D-matrix in de laesie waarop hydroxyapatiet groeit.",
    ["esthetische white spots na orthodontie"], ["gecaviteerde laesies"], S_SAP, B_SAP, ["sap-p11-4"])
ing("glasionomeer", "Glasionomeercement (sealant)", "sealantmateriaal", "Chemisch hechtend sealantmateriaal, minder vochtgevoelig.",
    ["sealen als je niet volledig droog kan werken"], [], "pm9-materiaal-techniek-kosten", "H9 · Materiaal, techniek en kosten", ["sealant"])
