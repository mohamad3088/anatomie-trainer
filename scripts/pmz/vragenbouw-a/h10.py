from common import *

con("cariesmanagement", "Cariës managen in plaats van drill and fill", "PM10")
con("cariesactiviteit", "Cariësactiviteit inschatten (actief tegenover inactief)", "PM10")
con("risico-anamnese", "Risicofactoren als detective; medische anamnese en droge mond", "PM10")
con("risicosystemen", "Cariësrisicosystemen en beeldvorming", "PM10")
con("traffic-light", "Dental traffic light (groen, geel, rood)", "PM10")
con("recall", "Recall-interval volgens activiteit", "PM10")
con("ptc", "Professionele tandreiniging (PTC)", "PM10")
con("zorgplan", "Individueel zorgplan en preventieve gereedschapskist", "PM10")
con("ecc", "Early childhood caries (ECC, S-ECC)", "PM10")
con("radiotherapie", "Droge mond en radiotherapie van hoofd en hals", "PM10")
con("orthodontie-preventie", "Preventie bij orthodontie", "PM10")
con("kwetsbare-ouderen", "Kwetsbare ouderen", "PM10")
con("motiverende-gespreksvoering", "Motiverende gespreksvoering (MI) en gedragsverandering", "PM10")

S_TL = "pm10-drie-rijstroken"; B_TL = "H10 · De drie rijstroken"
S_KL = "pm10-welke-kleur-krijgen-onze"; B_KL = "H10 · Welke kleur krijgen onze vier?"
S_RC = "pm10-wanneer-zie-je-patient"; B_RC = "H10 · Wanneer zie je de patiënt terug?"
S_ACT = "pm10-huidige-activiteit-inschatten"; B_ACT = "H10 · De huidige activiteit inschatten"
S_RF = "pm10-risicofactoren-denk-als-detective"; B_RF = "H10 · Risicofactoren: denk als een detective"
S_PTC = "pm10-interdentale-reiniging-professionele-tandreiniging"; B_PTC = "H10 · Interdentale reiniging en professionele tandreiniging"
S_ZC = "pm10-zes-casussen"; B_ZC = "H10 · De zes casussen"
S_BG = "pm10-bijzondere-groepen"; B_BG = "H10 · Bijzondere groepen"
S_MI = "pm10-gedragsverandering-motivational-interviewing"; B_MI = "H10 · Gedragsverandering en motivational interviewing"
S_PL = "pm10-plan-binnen-elke-kleur"; B_PL = "H10 · Het plan binnen elke kleur"

fam("verkeerslicht", "Groen, geel of rood?", S_TL, B_TL, ["traffic-light"], [
    lid("Groen", S_TL, B_TL, "Cariës inactief of gecontroleerd: geen actieve laesies, risicofactoren onder controle.",
        "Onderhoud, positieve bekrachtiging; controle om de 12–24 maanden."),
    lid("Geel", S_TL, B_TL, "Cariës actief, de risicofactoren zijn wél beïnvloedbaar.",
        "Factoren aanpakken + gerichte professionele steun; correctieve fase 2–6 weken, herevaluatie na 6–9 maanden."),
    lid("Rood", S_TL, B_TL, "Cariës actief met (deels) niet-veranderbare risicofactoren, geen aanwijsbare oorzaak, of onvoldoende therapietrouw.",
        "Intensieve aanpak met PTC om de 2–3 weken; herevaluatie na 3–6 maanden; blijvend korte intervallen."),
], paren=[verschil("Geel", "Rood", "Beide hebben actieve laesies; geel als de risicofactoren veranderbaar zijn, rood als ze (deels) niet veranderbaar zijn, niet te vinden, of de therapietrouw onvoldoende is.")],
 mc_=[
    mc("fam:verkeerslicht.mc1",
       "Een patiënt heeft dit jaar drie nieuwe actieve laesies, maar je vindt geen duidelijke risicofactor. Welke kleur krijgt hij?",
       "Rood",
       [("Groen, want er is geen risicofactor gevonden", "De doorslag geeft de aanwezigheid van actieve laesies."),
        ("Geel, want zonder gekende factor is alles nog veranderbaar", "Actief zonder aanwijsbare oorzaak is rood, niet geel."),
        ("Geen kleur tot de oorzaak gevonden is", "Je deelt in en zet het detectivewerk voort."),
        ("Groen met een kortere recall", "Groen betekent geen actieve laesies.")],
       S_TL, B_TL, ["traffic-light"]),
    mc("fam:verkeerslicht.mc2",
       "Wat is het bepalende element om een patiënt in het verkeerslicht in te delen?",
       "Of er actieve cariëslaesies aanwezig zijn",
       [("Het aantal vullingen in het gebit", "Vullingen zijn geschiedenis; de eerste vraag is of er nu actieve laesies zijn."),
        ("De score van een cariësrisicosysteem zoals Cariogram", "Die systemen zijn niet nauwkeurig genoeg voor een individuele voorspelling."),
        ("De uitslag van een speekseltest op S. mutans", "Microbiologische tests voorspellen individueel slecht."),
        ("De leeftijd van de patiënt", "Leeftijd bepaalt de hot spots, niet de kleur.")],
       S_TL, B_TL, ["traffic-light", "cariesactiviteit"]),
    mc("fam:verkeerslicht.mc3",
       "Maria (72) heeft actieve wortelcariës en een droge mond door medicatie die ze moet blijven nemen. Welke kleur?",
       "Rood",
       [("Geel, want suiker en plaque zijn veranderbaar", "De speekselvermindering is niet veranderbaar: rood."),
        ("Groen, want wortelcariës telt niet in het verkeerslicht", "Elke actieve cariëslaesie telt."),
        ("Geel, tot de huisarts de medicatie aanpast", "Ze moet de medicatie blijven nemen; dus blijvend rood."),
        ("Groen, want ze poetst 2× per dag met fluoride", "Ze heeft actieve laesies.")],
       S_KL, B_KL, ["traffic-light"]),
    mc("fam:verkeerslicht.mc4",
       "Noor (19) heeft erosie en gevoelige tandhalzen, maar geen actieve cariës. Welke uitspraak is juist?",
       "Ze is groen voor cariës, maar haar erosie vraagt een eigen plan.",
       [("Ze is rood, want erosie is een niet-veranderbare risicofactor voor cariës.", "Het verkeerslicht is een cariësmodel; zonder actieve cariës is ze groen."),
        ("Ze is geel, want erosie is een actieve laesie.", "Erosie is geen cariës."),
        ("Ze is groen en heeft dus geen probleem.", "Groen betekent niet 'geen probleem'; de erosie moet je apart aanpakken."),
        ("Ze krijgt geen kleur, want ze is te jong.", "Het verkeerslicht geldt voor alle leeftijden.")],
       S_KL, B_KL, ["traffic-light", "erosie"]),
])

fam("activiteit-risico", "Cariësactiviteit of risicofactor?", "pm10-twee-soorten-informatie", "H10 · Twee soorten informatie", ["cariesactiviteit", "risico-anamnese"], [
    lid("Cariësactiviteit", "pm10-twee-soorten-informatie", "H10 · Twee soorten informatie", "Wat je ziet: actieve laesies, gecaviteerd of niet.",
        "Visueel-tactiel onderzoek; het sterkste bewijs is de aanwezigheid van actieve laesies."),
    lid("Risicofactor", S_RF, B_RF, "De oorzaken: veel plaque, geen fluoride, veel suiker, droge mond.",
        "Uit de medische en tandheelkundige anamnese; sommige zijn veranderbaar, andere niet."),
], mc_=[
    mc("fam:activiteit-risico.mc1",
       "Wat is de juiste volgorde bij het opstellen van een individueel cariësplan?",
       "Eerst de activiteit, dan de risicofactoren, dan het plan",
       [("Eerst de risicofactoren, dan de activiteit, dan het plan", "Het correcte model begint bij de activiteit."),
        ("Eerst een bitewing, dan meteen de vullingen plannen", "Dat is drill and fill."),
        ("Eerst een cariësrisicosysteem invullen, dan het plan", "Die systemen geven een schijn van objectiviteit."),
        ("Eerst het recall-interval op 6 maanden, dan de activiteit", "Het interval volgt de activiteit, niet de kalender.")],
       "pm10-twee-soorten-informatie", "H10 · Twee soorten informatie", ["cariesactiviteit"]),
])

fam("actief-inactief", "Actieve of inactieve laesie?", S_ACT, B_ACT, ["cariesactiviteit"], [
    lid("Actieve laesie", S_ACT, B_ACT, "Krijtwit, mat, ruw; bij wortelcariës zacht met plaque erop.", "Hogere kans op cavitatie."),
    lid("Inactieve laesie", S_ACT, B_ACT, "Hard, glanzend, soms bruin of zwart: een restletsel.", "Lager risico op progressie."),
], mc_=[
    mc("fam:actief-inactief.mc1",
       "Welke bevinding wijst op een zeer hoge cariësactiviteit?",
       "Meerdere actieve laesies op de onderincisieven",
       [("Een bruine, harde, glanzende vlek op één molaar", "Dat is een inactief restletsel."),
        ("Eén oude vulling die al tien jaar stabiel is", "Een stabiele vulling wijst niet op activiteit."),
        ("Fijne witte lijntjes symmetrisch op alle tanden", "Dat is milde fluorose, geen cariës."),
        ("Eén nieuwe inactieve laesie in drie jaar", "≥ 2 nieuwe actieve laesies per jaar wijst op hoge activiteit.")],
       S_ACT, B_ACT, ["cariesactiviteit"]),
])

# misvattingen
mis("vulling-geneest", "Een vulling geneest de cariësziekte.",
    "Vullingen nemen de symptomen weg maar genezen de ziekte niet; zonder aanpak van plaque, fluoride, voeding en speeksel volgt de restauratieve spiraal.",
    "Cariës is een chronische, biofilm-gedreven ziekte.", "pm10-drill-and-fill-naar", "H10 · Van drill and fill naar levenslange ziektecontrole", ["cariesmanagement"])
mis("zes-maanden-iedereen", "Iedereen hoort om de 6 maanden op controle te komen.",
    "Het recall-interval volgt de cariësactiviteit: groen om de 12–24 maanden, rood blijvend korter.",
    "Een groene patiënt mag de plaats van een gele of rode niet innemen.", S_RC, B_RC, ["recall"])
mis("risicosysteem-objectief", "Cariogram en CAMBRA voorspellen nauwkeurig het individuele cariësrisico.",
    "Ze structureren de risico's, maar geven een schijn van objectiviteit; tests zijn niet nauwkeurig genoeg voor een individuele voorspelling.",
    "Beter: identificeer actieve niet-gecaviteerde laesies en voorkom cavitatie.", "pm10-cariesrisicosystemen", "H10 · Cariësrisicosystemen", ["risicosystemen"])
mis("bitewing-routine", "Bitewings neem je bij elke recall op vaste intervallen.",
    "Routinescreening op vaste intervallen is gecontra-indiceerd; bij cariës-inactieven zitten er jaren tussen. Een nieuwe opname bij vermoeden van een diepe laesie.",
    "Verandert het beeld je plan? Zo niet, dan heb je het niet nodig.", "pm10-beeldvorming-verandert-je-plan", "H10 · Beeldvorming: verandert het je plan?", ["risicosystemen"])
mis("qlf-activiteit", "Een fluorescentietoestel of AI-software vertelt je of een laesie actief is.",
    "Die hulpmiddelen detecteren en volgen op, maar vervangen de activiteitsbeoordeling niet.",
    "Een kleur op het scherm zegt niet of een laesie actief is.", "pm10-beeldvorming-verandert-je-plan", "H10 · Beeldvorming: verandert het je plan?", ["risicosystemen"])
mis("verkeerslicht-basis", "Een groene patiënt heeft geen basismaatregelen meer nodig.",
    "Iedereen, ongeacht de kleur, poetst dagelijks met fluoridetandpasta en let op zijn voeding.",
    "Het verkeerslicht vervangt de basismaatregelen niet.", "pm10-idee", "H10 · Het dental traffic light: het idee", ["traffic-light"])
mis("rood-wordt-groen", "Een rode patiënt wordt na een intensieve aanpak altijd groen.",
    "Een rode patiënt kan naar groen evolueren, maar niet per definitie: een blijvend droge mond blijft een niet-veranderbare factor.",
    "Cariësontwikkeling kan wel geremd worden.", S_TL, B_TL, ["traffic-light"])
mis("bloeden-hard", "Bloedend tandvlees bij het poetsen betekent dat de patiënt te hard poetst.",
    "Bloeden betekent ontsteking en verbetert bij consequente plaquecontrole.",
    "Leg het uit bij de poetsinstructie.", "pm10-plaquecontrole-hoeksteen", "H10 · Plaquecontrole: de hoeksteen", ["zorgplan", "gingivitis-parodontitis"])
mis("frequentie-kwaliteit", "Bij plaquecontrole telt vooral hoe vaak iemand poetst.",
    "Kwaliteit gaat boven frequentie: minstens 1× per dag zorgvuldig, met een routine op vaste momenten.",
    "Daarnaast blijft 2× per dag met fluoride de basis.", "pm10-plaquecontrole-hoeksteen", "H10 · Plaquecontrole: de hoeksteen", ["zorgplan"])
mis("open-caviteit-wachten", "Bij een cariësactieve patiënt met open caviteiten wacht je met restaureren tot de mondhygiëne perfect is.",
    "Open, niet-reinigbare caviteiten worden eerst tijdelijk gerestaureerd, zodat de mond reinigbaar wordt en de niet-operatieve maatregelen kunnen werken.",
    "Principe van cariësmanagement.", "pm10-principes-cariesmanagement", "H10 · De principes van cariësmanagement", ["cariesmanagement"])
mis("fluoridevrij-even-goed", "Een fluoridevrije tandpasta beschermt een kind even goed als een met fluoride.",
    "Fluoridevrije tandpasta's beschermen niet even goed (Hoge Gezondheidsraad); voer het gesprek met luisteren, de dosis uitleggen en samen kiezen.",
    "Valkuil bij Lucas.", S_ZC, B_ZC, ["fluoride-advies", "fluoride-debat"])
mis("500ppm-volstaat", "Een kindertandpasta van 500 ppm volstaat voor een peuter met actieve ECC.",
    "500 ppm haalt de norm van 1000 ppm niet.",
    "Bij Lucas: 1000 ppm, erwtgrootte, 2×/dag, een volwassene poetst na.", S_ZC, B_ZC, ["fluoride-advies", "ecc"])
mis("5000-belgie", "In België schrijf je bij wortelcariës gewoon een tandpasta van 5000 ppm voor.",
    "5000 ppm heeft het beste bewijs voor wortelcariës maar is in België niet op de markt; extra fluoride komt dan van gel en lak bovenop 1450 ppm.",
    "Valkuil bij Maria.", S_ZC, B_ZC, ["fluoride-hoog", "wortelcaries"],
    tc=True, twijfel="H7 en H6 spreken over 5000 ppm 'op voorschrift'; H10 zegt dat het in België niet op de markt is. Beide staan in de bron; deze misvatting volgt H10.")
mis("rt-na-bestraling", "Een preventieplan bij radiotherapie van hoofd en hals start pas na de bestraling, als de mond droog wordt.",
    "Het plan start vóór de bestraling (sanering, fluoridegel in mallen) en loopt levenslang, ook als de tanden in orde lijken.",
    "Niet-behoudbare tanden nu extraheren wegens het risico op osteoradionecrose.", S_ZC, B_ZC, ["radiotherapie"])
mis("tinfluoride-ppm", "Elke tinfluoridetandpasta bevat automatisch voldoende fluoride.",
    "Niet elke tinfluoridetandpasta haalt 1350–1500 ppm: kijk naar het ppm-getal.",
    "Kies op samenstelling, niet op de claim.", S_ZC, B_ZC, ["fluoride-tandpasta", "zorgplan"])
mis("caseine-allergie-lak", "Bij een koemelkeiwitallergie mag elke fluoridelak gebruikt worden.",
    "Een fluoridelak met CPP-ACP is tegenaangewezen, want caseïne is een melkeiwit; kies een lak zonder CPP-ACP.",
    "Valkuil bij Yasmine.", S_ZC, B_ZC, ["cpp-acp-caseine", "zorgplan"])
mis("borstvoeding-ecc", "Borstvoeding in het eerste levensjaar verhoogt het risico op ECC.",
    "Borstvoeding tot ± 12 maanden geeft geen verhoogd risico; het risico stijgt bij nachtelijke borstvoeding na 12 maanden met suikerrijke voeding en snacken.",
    "'s Nachts is water de enige veilige drank.", S_BG, "H10 · Early childhood caries (ECC)", ["ecc", "borstvoeding"])
mis("ortho-altijd", "Een orthodontische behandeling kan altijd, ook bij persisterend actieve cariës.",
    "Orthodontie is onverstandig bij patiënten met persisterend actieve cariës ondanks intensieve risicocontrole.",
    "Een contract kan stopzetting bij slechte mondhygiëne voorzien.", S_BG, "H10 · Orthodontie", ["orthodontie-preventie"])
mis("mi-confrontatie", "Bij motivational interviewing confronteer je de patiënt duidelijk met zijn fouten.",
    "MI werkt zonder confrontatie of vingerwijzen, met open vragen, luisteren en samenvatten; de zorgverlener is een gids, geen politieagent.",
    "Sleutelwoorden: rapport, empathie, vertrouwen.", S_MI, B_MI, ["motiverende-gespreksvoering"])
mis("falen-biologisch", "Als cariëscontrole faalt, is de oorzaak meestal biologisch.",
    "Meestal zijn de oorzaken vooral sociaal; ook de tandarts en het vergoedingssysteem spelen mee.",
    "De tanden zijn van de patiënt.", "pm10-wanneer-faalt-cariescontrole-wat", "H10 · Wanneer faalt cariëscontrole, en wat dan?", ["cariesmanagement"])

# stellingen
stel("restauratieve-spiraal", "In de restauratieve spiraal wordt een kleine vulling een grotere vulling, dan een endo of kroon en uiteindelijk een extractie.", True,
     "Terwijl de cariësactiviteit hoog blijft.", "pm10-drill-and-fill-naar", "H10 · Van drill and fill naar levenslange ziektecontrole", ["cariesmanagement"])
stel("odder", "In Odder (Denemarken) daalde de cariësprevalentie sterk met een individueel cariëscontroleplan voor elk kind.", True,
     "Managen werkt.", "pm10-werkt-managen-twee-voorbeelden", "H10 · Werkt managen? Twee voorbeelden", ["cariesmanagement"])
stel("jonkoping-paro", "In Jönköping verbeterde het gebit van de hele regio, maar ernstige parodontitis bleef even vaak voorkomen.", True,
     "Managen helpt de meesten, niet iedereen (polarisatie).", "pm10-werkt-managen-twee-voorbeelden", "H10 · Werkt managen? Twee voorbeelden", ["cariesmanagement", "polarisatie"])
stel("2-per-jaar", "Twee of meer nieuwe actieve laesies per jaar wijzen op een hoge progressiesnelheid.", True,
     "Er is geen universele cut-off; dit is de praktische vuistregel.", S_ACT, B_ACT, ["cariesactiviteit"])
stel("adolescent-approximaal", "Adolescenten hebben meer risico op approximale cariës, bv. distaal van de tweede premolaar in de bovenkaak.", True,
     "Hot spots per leeftijd.", "pm10-waar-verwacht-je-caries", "H10 · Waar verwacht je cariës, per leeftijd?", ["cariesactiviteit"])
stel("medicatie-droge-mond", "Medicatie is de meest frequente oorzaak van een droge mond.", True,
     "Meer dan 400 geneesmiddelen; polyfarmacie bij ouderen.", S_RF, "H10 · De medische anamnese: focus op speeksel", ["risico-anamnese", "xerostomie"])
stel("spiegel-wang", "Een tandartsspiegel die aan de wang blijft hangen, is een klinisch teken van een droge mond.", True,
     "Ook plakkerige mucosa en schuimig speeksel.", S_RF, "H10 · De medische anamnese: focus op speeksel", ["risico-anamnese", "xerostomie"])
stel("inhalator-lactose", "Inhalatoren met lactose zijn een verborgen suikerbron.", True,
     "Ook siropen en zuigtabletten.", S_RF, "H10 · De medische anamnese: focus op speeksel", ["risico-anamnese"])
stel("veel-vervangen", "Veel restauraties die vaak vervangen worden, wijzen op een hoog cariësrisico.", True,
     "Een plotse omslag doet je zoeken naar een nieuwe risicofactor.", S_RF, "H10 · De tandheelkundige anamnese", ["risico-anamnese"])
stel("permanent-erkennen", "Het erkennen van permanente risicofactoren helpt om de andere factoren maximaal te optimaliseren.", True,
     "Bv. hyposialie na radiotherapie.", S_RF, "H10 · Sociale context: wat is (niet) veranderbaar?", ["risico-anamnese"])
stel("danemarken-2016", "Het dental traffic light werd in 2016 door de Deense gezondheidsautoriteiten ingevoerd.", True,
     "Ook een motivatietool voor de patiënt.", "pm10-verkeerslicht-als-motivatietool", "H10 · Het verkeerslicht als motivatietool", ["traffic-light"])
stel("lucas-geel", "Lucas (3) met actieve ECC is geel, omdat alles via de ouders veranderbaar is.", True,
     "Sap 's nachts en poetsgedrag zijn aan te pakken.", S_KL, B_KL, ["traffic-light", "ecc"])
stel("rood-zonder-standaard", "Voor rode patiënten bestaat er geen standaardprotocol.", True,
     "Per patiënt een individueel plan.", S_PL, B_PL, ["traffic-light", "zorgplan"])
stel("pdca", "Het plan wordt bij elke controle bijgestuurd volgens de PDCA-cyclus: plannen, doen, checken, aanpassen.", True,
     "Monitoring.", S_PL, B_PL, ["zorgplan"])
stel("rt-recall", "Tijdens radiotherapie zie je de patiënt om de 2–3 weken.", True, "Bijzondere situatie.", S_RC, B_RC, ["recall", "radiotherapie"])
stel("eerste-controle-2-3", "Elke cariësactieve patiënt komt een eerste keer terug na 2–3 weken, met focus op plaque, dieet en fluoride.", True,
     "Niet op boren.", S_RC, B_RC, ["recall"])
stel("groen-recall", "Een groene patiënt komt voor een mondgezondheidscontrole om de 12–24 maanden.", True,
     "Geen correctieve fase nodig.", S_RC, B_RC, ["recall", "traffic-light"])
stel("interval-reset", "Het recall-interval mag binnen dezelfde patiënt veranderen en volgt de activiteit van dat moment.", True,
     "Kort bij actieve ziekte, geleidelijk langer bij verbetering.", "pm10-compliance-registratie-interval-bijstellen", "H10 · Compliance, registratie en het interval bijstellen", ["recall"])
stel("ptc-pasta", "Bij een professionele tandreiniging gebruik je een weinig abrasieve, fluoridehoudende polijstpasta.", True,
     "Puntig borsteltje voor de fissuren, rubberen cupje voor de gladde vlakken.", S_PTC, B_PTC, ["ptc"])
stel("rt-gel-mal", "Een effectief schema na radiotherapie is dagelijks 5 minuten 1% NaF-gel in een individuele mal.", True,
     "Probleem is de compliance.", S_BG, "H10 · Droge mond en radiotherapie", ["radiotherapie"])
stel("ouderen-hulp", "In rusthuizen heeft ± 78% hulp nodig bij de mondhygiëne, maar krijgt slechts ± 7% die hulp.", True,
     "Mondzorg komt vaak te laat.", S_BG, "H10 · Kwetsbare ouderen", ["kwetsbare-ouderen"])
stel("dysfagie-aspiratie", "Bij kwetsbare ouderen met dysfagie geeft slechte mondhygiëne een risico op aspiratiepneumonie.", True,
     "Ook ondervoeding en gewichtsverlies.", S_BG, "H10 · Kwetsbare ouderen", ["kwetsbare-ouderen", "mond-lichaam"])
stel("compliance-relapse", "Compliance verbetert meestal kortdurend na instructie, maar er treedt vaak relapse op.", True,
     "Objectiveer bij elke recall.", "pm10-compliance-registratie-interval-bijstellen", "H10 · Compliance, registratie en het interval bijstellen", ["motiverende-gespreksvoering"])
stel("mi-68", "In een studie bij hoog-risico-immigranten gaf motivational interviewing ± 68% minder nieuwe laesies dan klassieke voorlichting.", True,
     "0,7 tegenover 1,9.", S_MI, B_MI, ["motiverende-gespreksvoering"])
stel("niet-operatief-vergoed", "In veel systemen worden niet-operatieve behandelingen niet vergoed, wat boren eerder stimuleert dan begeleiden.", True,
     "Een oorzaak van falende cariëscontrole.", "pm10-wanneer-faalt-cariescontrole-wat", "H10 · Wanneer faalt cariëscontrole, en wat dan?", ["cariesmanagement"])
stel("mondzorgwijzer", "Bij het kiezen van een zelfzorgproduct kijk je naar de samenstelling (ingrediëntenlijst) en het bewijsniveau, niet naar de claim.", True,
     "Mondzorgwijzer.", "pm10-plan-naar-product-mondzorgwijzer", "H10 · Van plan naar product: Mondzorgwijzer", ["zorgplan"])

# ketens
ket("ptc-procedure", "Professionele tandreiniging stap voor stap", S_PTC, B_PTC, ["ptc"], [
    stap("Plaque aankleuren met een plaqueverklikker"),
    stap("Plaque verwijderen met een weinig abrasieve fluoridehoudende polijstpasta (borsteltje voor fissuren, cupje voor gladde vlakken, approximaal met tandenstoker of rager)"),
    stap("Opnieuw aankleuren en controleren of alle plaque weg is"),
    stap("Topisch fluoride (2% NaF) of fluoridelak aanbrengen op een droge tand, vooral op de actieve laesies"),
    stap("Controlebezoeken: eerst om de 2–3 weken, langer zodra de plaquecontrole volstaat"),
], [og("De plaque wordt niet eerst aangekleurd", "mis je zones en kan de patiënt het verband met zijn laesies niet zien", "Aankleuren is ook motivatie."),
    og("De patiënt bereikt een voldoende plaquecontrole", "verleng je het interval", "Het interval volgt de activiteit.")],
 mc_=[
    mc("ket:ptc-procedure.mc1",
       "Welke stap komt in een professionele tandreiniging direct na het verwijderen van de plaque met polijstpasta?",
       "Opnieuw aankleuren om te controleren of alle plaque weg is",
       [("Meteen topisch fluoride of fluoridelak aanbrengen op de actieve laesies", "Dat komt pas na de controle met de verklikker."),
        ("De patiënt meteen laten spoelen met CHX", "Dat is geen stap van de procedure."),
        ("Een bitewing nemen", "Radiografie is geen deel van de PTC en is restrictief."),
        ("Het recall-interval op 12 maanden zetten", "In het begin is het interval 2–3 weken.")],
       S_PTC, B_PTC, ["ptc"]),
])
ket("verkeerslicht-beslissing", "Van onderzoek naar kleur en recall", S_TL, B_TL, ["traffic-light", "recall"], [
    stap("Visueel-tactiel onderzoek: zijn er actieve laesies?"),
    stap("Nee → groen: onderhoud, controle om de 12–24 maanden"),
    stap("Ja → risicofactoren nagaan in de medische en tandheelkundige anamnese"),
    stap("Factoren veranderbaar → geel; niet veranderbaar, niet gevonden of geen therapietrouw → rood"),
    stap("Correctieve fase 2–6 weken; herevaluatie na 6–9 maanden (geel) of 3–6 maanden (rood)"),
], [og("Een gele patiënt wordt groen", "gaat de controle naar 12–24 maanden", "Interval volgt de activiteit."),
    og("Een patiënt krijgt radiotherapie van hoofd en hals", "wordt hij rood met levenslang hoog risico", "Blijvend verminderde speekselvloed.")],
 mc_=[
    mc("ket:verkeerslicht-beslissing.mc1",
       "Na welke termijn herevalueer je een gele patiënt na de correctieve fase?",
       "Na 6–9 maanden",
       [("Na 12–24 maanden", "Dat is het interval voor een groene patiënt."),
        ("Na 3–6 maanden", "Dat is de herevaluatie voor een rode patiënt."),
        ("Na 2–3 weken", "Dat is de eerste controle na de start, of PTC bij rood."),
        ("Niet: een gele patiënt heeft geen herevaluatie nodig", "Geel heeft net een correctieve fase en een herevaluatie.")],
       S_RC, B_RC, ["recall"]),
])
ket("gedragsverandering", "Gedragsverandering als proces", S_MI, B_MI, ["motiverende-gespreksvoering"], [
    stap("Onverschillig"),
    stap("Overwegen"),
    stap("Beslissen en voorbereiden"),
    stap("Doen en volhouden"),
], [og("De tandarts preekt", "verandert de patiënt minder", "We veranderen sneller als we onszelf horen zeggen dat we moeten veranderen."),
    og("Je zegt tegen ouders dat het hun schuld is", "gaan ze in de verdediging", "Luister, vat samen, geef dan een concrete boodschap.")],
 mc_=[
    mc("ket:gedragsverandering.mc1",
       "Welke houding past bij motivational interviewing?",
       "Open vragen stellen, luisteren en samenvatten, en dan een concrete stap afspreken",
       [("De patiënt duidelijk zeggen dat zijn gedrag fout is en wat hij moet doen, zodat er geen misverstand is", "MI werkt net zonder confrontatie of vingerwijzen."),
        ("Een uitgebreide folder meegeven en niet verder ingaan op zijn twijfels", "MI is een samenwerking, geen eenrichtingsvoorlichting."),
        ("Alles in één keer laten veranderen om snel resultaat te zien", "Kleine stappen, kleine winsten."),
        ("De ouders zeggen dat het hun schuld is, zodat ze verantwoordelijkheid nemen", "Dan gaan ze in de verdediging.")],
       S_MI, B_MI, ["motiverende-gespreksvoering"]),
])

# oefeningen
oef("zes-kleuren", "koppel", "Welke kleur voor welke patiënt?", "Koppel de casus aan de kleur van het verkeerslicht.", S_ZC, B_ZC, ["traffic-light"],
    ["Groen", "Geel", "Rood"], [
        item("Lucas (3): actieve ECC, sap 's nachts, niemand poetst na", "Geel", "Alles veranderbaar via de ouders.", S_ZC, B_ZC),
        item("Sam (15): witte vlekken rond brackets, energiedrank, poetst haastig", "Geel", "Plaque, fluoride en dieet zijn aan te pakken.", S_ZC, B_ZC),
        item("Noor (19): erosie, geen actieve cariës", "Groen", "Groen voor cariës; erosie apart.", S_ZC, B_ZC),
        item("Maria (72): actieve wortelcariës, droge mond door noodzakelijke medicatie", "Rood", "Niet-veranderbare factor.", S_ZC, B_ZC),
        item("Jan (58): radiotherapie van hoofd en hals binnen 3 weken", "Rood", "Blijvend verminderde speekselvloed.", S_ZC, B_ZC),
        item("Yasmine (22): twee nieuwe approximale laesies, energiedrank in de examenperiode", "Geel", "Dieet en interdentale reiniging zijn veranderbaar.", S_ZC, B_ZC),
        item("Actieve laesies zonder aanwijsbare risicofactor", "Rood", "Actief zonder oorzaak is rood.", S_TL, B_TL),
        item("Alleen inactieve, glanzende restletsels", "Groen", "Geen actieve laesies.", S_TL, B_TL),
    ], mc_=[
        mc("oef:zes-kleuren.mc1",
           "Jan (58) krijgt over drie weken radiotherapie voor een orofarynxcarcinoom. Welke maatregel hoort vóór de bestraling?",
           "Niet-behoudbare tanden nu extraheren en starten met dagelijks fluoridegel in mallen",
           [("Wachten met extracties tot na de bestraling, als de mond en het tandvlees hersteld zijn", "Na bestraling is er risico op osteoradionecrose; saneer vooraf."),
            ("Alleen een rookstopadvies geven en de rest plannen na de bestraling", "Het plan start vóór de bestraling."),
            ("Een alcoholhoudende spoeling voorschrijven tijdens de bestraling", "Geen alcoholhoudende spoelmiddelen; wel een zout-sodaspoeling."),
            ("Een gewone recall om de 12 maanden afspreken", "Tijdens bestraling om de 2–3 weken.")],
           S_ZC, B_ZC, ["radiotherapie"]),
        mc("oef:zes-kleuren.mc2",
           "Yasmine (22) heeft een koemelkeiwitallergie en twee nieuwe approximale laesies. Welk product vermijd je?",
           "Een fluoridelak met CPP-ACP",
           [("Een fluoridetandpasta van 1450 ppm zonder melkeiwit", "Die is net aangewezen."),
            ("Interdentale ragers in de juiste maat", "Die zijn aangewezen bij approximale laesies."),
            ("Suikervrije kauwgom na een snack", "Dat mag."),
            ("Een gewone fluoridelak zonder CPP-ACP", "Die is net de keuze voor haar.")],
           S_ZC, B_ZC, ["cpp-acp-caseine", "zorgplan"]),
    ])

# begrippen
el("drill-and-fill", "Drill and fill", "Klassieke aanpak die boort en vult zonder het ziekteproces aan te pakken; leidt tot de restauratieve spiraal.",
   "pm10-drill-and-fill-naar", "H10 · Van drill and fill naar levenslange ziektecontrole", ["cariesmanagement"])
el("restauratieve-spiraal", "Restauratieve spiraal", "Opeenvolging van kleine vulling, grotere vulling, endo of kroon en extractie, terwijl de cariësactiviteit hoog blijft.",
   "pm10-drill-and-fill-naar", "H10 · Van drill and fill naar levenslange ziektecontrole", ["cariesmanagement"])
el("cariesactiviteit", "Cariësactiviteit", "Wat er nu gebeurt: de aanwezigheid van actieve laesies (gecaviteerd of niet), het sterkste bewijs. Een actieve laesie is krijtwit, mat en ruw.",
   S_ACT, B_ACT, ["cariesactiviteit"], familie="fam:activiteit-risico", lijktOp=["Risicofactor"])
el("risicofactor-beck", "Risicofactor (Beck)", "Omgevings-, gedrags- of biologische factor, bewezen in longitudinale studies: aanwezig verhoogt hij de kans op ziekte, verwijderd verlaagt hij ze.",
   S_RF, B_RF, ["risico-anamnese"], familie="fam:activiteit-risico", lijktOp=["Cariësactiviteit", "Risico-indicator"])
el("cambra", "Cariogram en CAMBRA", "Computersystemen die cariësrisicofactoren structureren; ze geven een schijn van objectiviteit en voorspellen individueel slecht, eerder bruikbaar voor onderzoek.",
   "pm10-cariesrisicosystemen", "H10 · Cariësrisicosystemen; Z2 deel B", ["risicosystemen"], z2=True)
el("traffic-light", "Dental traffic light", "Hulpmiddel (Denemarken, 2016) om een gepersonaliseerd cariëscontroleplan op te stellen: groen (geen actieve laesies), geel (actief, factoren veranderbaar), rood (actief, factoren niet veranderbaar, onbekend of onvoldoende therapietrouw).",
   S_TL, B_TL, ["traffic-light"], familie="fam:verkeerslicht")
el("ptc", "Professionele tandreiniging (PTC)", "Reiniging door het mondzorgteam bij cariësactieve patiënten die de plaque niet zelf onder controle krijgen: aankleuren, polijsten met fluoridepasta, controle, fluoride; eerst om de 2–3 weken.",
   S_PTC, B_PTC, ["ptc"])
el("osteoradionecrose", "Osteoradionecrose", "Afsterven van bestraald kaakbot, met risico bij extracties na radiotherapie; daarom niet-behoudbare tanden vóór de bestraling extraheren.",
   S_ZC, B_ZC, ["radiotherapie"])
el("motiverende-gespreksvoering", "Motivational interviewing (MI)", "Gespreksstijl zonder confrontatie, met open vragen, luisteren en samenvatten; sleutelwoorden rapport, empathie en vertrouwen. De zorgverlener is een gids, geen politieagent.",
   S_MI, B_MI, ["motiverende-gespreksvoering"])
el("pdca", "PDCA-cyclus", "Plannen, doen, checken, aanpassen: hoe het zorgplan bij elke controle bijgestuurd wordt.",
   S_PL, B_PL, ["zorgplan"])
el("mondzorgwijzer", "Mondzorgwijzer", "Belgische website die mondzorgproducten indeelt op basis van hun ingrediëntenlijst en het bewijsniveau, niet op de claim van de fabrikant.",
   "pm10-plan-naar-product-mondzorgwijzer", "H10 · Van plan naar product: Mondzorgwijzer", ["zorgplan"])

# ingrediënten
ing("naf-gel-1", "1% neutrale NaF-gel", "fluoridezout", "Dagelijkse fluoridegel in individuele mallen.", ["radiotherapie van hoofd en hals (levenslang)"], [],
    S_BG, "H10 · Droge mond en radiotherapie", ["radiotherapie"], ppm="± 4500 (1% NaF)", tc=True,
    twijfel="De bron geeft alleen '1% NaF'; de ppm-waarde is afgeleid (1% NaF ≈ 4500 ppm F) en staat niet letterlijk in de bron.")
ing("polijstpasta", "Fluoridehoudende polijstpasta", "professioneel", "Weinig abrasieve pasta (bv. 0,1% NaF in siliciumdioxide) voor PTC.", ["professionele tandreiniging"], [],
    S_PTC, B_PTC, ["ptc"])
