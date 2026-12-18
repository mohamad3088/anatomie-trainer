from common import *

con("tandenborstel", "Manuele tegenover elektrische tandenborstel", "PM6")
con("poetstechniek", "Poetstechnieken en speciale borstels", "PM6")
con("interdentaal", "Interdentale reiniging", "PM6")
con("tandpasta-nut", "Waarom tandpasta; samenstelling en drie gouden regels", "PM6")
con("tandpasta-additieven", "Werkzame stoffen in tandpasta (tandsteen, plaque, gingivitis)", "PM6")
con("triclosan-gantrez", "Triclosan en Gantrez (copolymeer)", "PM6")
con("aften-sls", "Tandpasta (NLS/SLS) en aften", "PM6")
con("homeopathie", "Tandpasta en homeopathie", "PM6")
con("rda", "RDA-waarde (abrasiviteit)", "PM6")
con("whitening", "Whitening-tandpasta: extrinsiek tegenover intrinsiek", "PM6")
con("dentinegevoeligheid", "Gevoelige tanden: hydrodynamische theorie en twee strategieën", "PM6")
con("cpp-acp-caseine", "Caseïne en CPP-ACP", "PM6")
con("calciumfosfaatsystemen", "Remineralisatiesystemen naast fluoride (bioactief glas, nHAP, SAP P11-4)", "PM6")
con("speciale-monden", "Speciale monden: droge mond, orthodontie, erosie", "PM6")
con("professionele-reiniging", "Professionele reiniging (Karlstad, Axelsson, PMPR)", "PM6")
con("mondspoelingen", "Mondspoelingen: CPC, essentiële oliën, PVP-I", "PM6")
con("chloorhexidine", "Chloorhexidine (werking, vormen, indicaties, interacties)", "PM6")
con("chx-lak-fluoridelak", "CHX-lak tegenover fluoridelak", "PM6")
con("alcohol-mondspoeling", "Alcohol in mondspoelmiddel", "PM6")
con("miswak", "Miswak", "PM6")
con("plaqueverklikker", "Plaqueverklikker", "PM6")
con("efficacy-effectiveness", "Efficacy en effectiveness", "PM6")
con("biofilm-dagelijks", "Biofilm elke dag verstoren (Löe, von der Fehr)", "PM6")

S_EL = "pm6-elektrisch-of-manueel"; B_EL = "H6 · Elektrisch of manueel?"
S_ID = "pm6-welk-hulpmiddel-voor-welke"; B_ID = "H6 · Welk hulpmiddel voor welke ruimte?"
S_HM = "pm6-hulpmiddelen"; B_HM = "H6 · De hulpmiddelen"
S_TE = "pm6-poetstechnieken"; B_TE = "H6 · Poetstechnieken"
S_CHX = "pm6-chloorhexidine"; B_CHX = "H6 · Chloorhexidine (CHX)"
S_SP = "pm6-indeling-volgens-werking"; B_SP = "H6 · Indeling volgens werking"
S_GV = "pm6-twee-strategieen"; B_GV = "H6 · Twee strategieën"
S_CA = "pm6-cpp-acp"; B_CA = "H6 · CPP-ACP"
S_RDA = "pm6-abrasiviteit-rda"; B_RDA = "H6 · Abrasiviteit: de RDA"
S_IN = "pm6-wat-zit-er-tube"; B_IN = "H6 · Wat zit er in een tube?"
S_TP = "pm6-tegen-plaque-gingivitis"; B_TP = "H6 · Tegen plaque en gingivitis (Sam)"

# ---------------- families ----------------
fam("tandenborstels", "Manueel, oscillerend-roterend of sonisch?", S_EL, B_EL, ["tandenborstel"], [
    lid("Manuele borstel", "pm6-bestaat-ideale-manuele-borstel", "H6 · Bestaat de ideale manuele borstel?",
        "Borstel zonder motor; geen enkel ontwerp is consequent beter. Eén poetsbeurt verwijdert ± 42% van de plaque.",
        "Sterk techniekafhankelijk.", voordeel="Goedkoop, overal beschikbaar.", nadeel="Te veel druk of schrobben geeft slijtage en recessie."),
    lid("Oscillerend-roterende borstel", "pm6-elektrisch-poetsen-aanleren", "H6 · Elektrisch poetsen aanleren",
        "Elektrische borstel met een kleine ronde kop die draait.", "Tegen de tandvleesrand, 2–3 seconden per tand, niet zelf poetsen.",
        voordeel="Zeer klein voordeel boven sonisch (matige zekerheid).", nadeel="Duurder (toestel, opzetkopjes)."),
    lid("Sonische borstel", "pm6-elektrisch-poetsen-aanleren", "H6 · Elektrisch poetsen aanleren",
        "Elektrische borstel met een langwerpige kop en micro-trillingen.", "± 45° naar de tandvleesrand zoals Bass, langzaam verschuiven.",
        nadeel="Duurder."),
], paren=[verschil("Manuele borstel", "Oscillerend-roterende borstel", "Elektrisch geeft een kleine maar consistente extra reductie van plaque en gingivitis, met timer en druksensor; manueel is goedkoper maar meer techniekafhankelijk.")],
 mc_=[
    mc("fam:tandenborstels.mc1",
       "Wat zegt de evidentie (Cochrane, Thomassen 2022) over elektrische tegenover manuele tandenborstels?",
       "Elektrisch geeft een klein maar consistent extra effect op plaque en gingivitis.",
       [("Elektrisch halveert het aantal nieuwe cariëslaesies.", "Het effect betreft plaque en gingivitis en is klein."),
        ("Er is geen enkel verschil tussen beide.", "Er is een statistisch significant, klein voordeel voor elektrisch."),
        ("Elektrisch geeft meer weefselschade dan manueel.", "Bij correct gebruik is er geen toename van weefselschade."),
        ("Sonisch is duidelijk beter dan oscillerend-roterend.", "Omgekeerd: er is een zeer klein voordeel voor oscillerend-roterend.")],
       S_EL, B_EL, ["tandenborstel"]),
    mc("fam:tandenborstels.mc2",
       "Voor welke patiënt raad je het sterkst een elektrische tandenborstel aan?",
       "Maria, 72 jaar, met stijve handen door artritis",
       [("Een student met een goede manuele Bass-techniek en weinig plaque", "Een goed uitgevoerde manuele techniek blijft valide; elektrisch is niet verplicht voor iedereen."),
        ("Een baby van 8 maanden met de eerste ondersnijtanden", "Voor baby's bestaat een vingerborsteltje voor de ouder; elektrisch vanaf ± 3 jaar."),
        ("Elke patiënt, want elektrisch is voor iedereen verplicht", "Elektrisch is niet verplicht voor iedereen."),
        ("Een patiënt met erosie die al zacht en zonder druk poetst", "Bij hem is de techniek al goed; de winst is het grootst bij beperkte motoriek of te hard poetsen.")],
       "pm6-voor-wie-loont-elektrisch", "H6 · Voor wie loont elektrisch? (Maria)", ["tandenborstel"]),
])

fam("poetstechnieken", "Welke poetstechniek?", S_TE, B_TE, ["poetstechniek"], [
    lid("Gemodificeerde Bass", S_TE, B_TE, "Haren 45° naar apicaal, puntjes in de sulcus, korte trillende bewegingen ter plaatse en dan naar occlusaal vegen.",
        "Standaard voor volwassenen en bij gingivitis.", indicatie="Volwassenen, gingivitis."),
    lid("Fones", S_TE, B_TE, "Tanden op elkaar, grote cirkels over boven- en ondertanden tegelijk.", "Voor jonge kinderen; weinig effectief aan de rand en interdentaal, dus ouders poetsen na.",
        indicatie="Jonge kinderen."),
    lid("Rolling (press-roll)", S_TE, B_TE, "Haren evenwijdig aan de tand naar apicaal op de gingiva, aandrukken en naar occlusaal rollen.",
        "Om schrobben af te leren; overgang naar Bass."),
    lid("Gemodificeerde Stillman", S_TE, B_TE, "45° naar apicaal, deels op de gingiva; trillen en naar occlusaal rollen.", "Bij recessies, dunne gingiva, gingivamassage."),
    lid("Charters", S_TE, B_TE, "Haren 45° naar occlusaal/incisaal (omgekeerd van Bass), trillen en tussen de tanden duwen.",
        "Open interdentale ruimten, onder brugdelen, na parodontale chirurgie, beugel."),
], mc_=[
    mc("fam:poetstechnieken.mc1",
       "Noor schrobt horizontaal met een harde borstel en heeft gevoelige tandhalzen en recessies. Welke techniek helpt haar het schrobben afleren als overgang naar Bass?",
       "Rolling (press-roll)",
       [("Fones", "Fones met grote cirkels is voor jonge kinderen."),
        ("Charters", "Charters is voor open ruimten, onder brugdelen en na parodontale chirurgie."),
        ("Horizontaal met lichte druk", "Horizontaal is net het probleem; het is alleen voor jonge kinderen door de ouders."),
        ("Gemodificeerde Bass met een harde borstel", "Bass is de standaard, maar met een zachte borstel en lichte druk; een harde borstel geeft net slijtage.")],
       S_TE, B_TE, ["poetstechniek"]),
    mc("fam:poetstechnieken.mc2",
       "Waarin verschilt de techniek van Charters van de gemodificeerde Bass?",
       "De haren wijzen onder 45° naar occlusaal of incisaal in plaats van naar apicaal.",
       [("Charters gebruikt grote cirkels met de tanden op elkaar.", "Dat is Fones."),
        ("Charters rolt de borstel van de gingiva naar occlusaal.", "Dat is de Rolling-techniek."),
        ("Charters is de standaard voor volwassenen met gingivitis.", "Dat is de gemodificeerde Bass."),
        ("Charters gebruikt geen trillende bewegingen.", "Ook bij Charters tril je, en duw je de haren tussen de tanden.")],
       S_TE, B_TE, ["poetstechniek"]),
])

fam("interdentaal", "Floss, ragers, soft-picks, tandenstoker of waterflosser?", S_HM, B_HM, ["interdentaal"], [
    lid("Tandzijde of tape", S_HM, B_HM, "Draad of bredere tape, in een C-vorm rond beide tandvlakken van apicaal naar coronaal.",
        "Voor nauwe contacten met een intacte papil (embrasure type I).", nadeel="Techniekgevoelig; effect klein en variabel."),
    lid("Interdentaal borsteltje (rager)", S_HM, B_HM, "Borsteltje op een draadje, 90° inbrengen, 2–3 bewegingen, niet draaien.",
        "Eerste keus bij embrasure II–III en recessie; kies de grootste die zonder forceren past.", voordeel="Vaak effectiever dan floss (lage zekerheid).",
        nadeel="Metalen draad kan een implantaatcoating beschadigen."),
    lid("Soft-pick", S_HM, B_HM, "Rubberachtig stokje, zacht in en uit.", "Comfortabel, atraumatisch en implantaatvriendelijk; voor beginners en een gevoelige papil.",
        nadeel="Minder stevig, soms ineffectief bij zeer brede ruimten."),
    lid("Tandenstoker", S_HM, B_HM, "Driehoekig stokje in hout, bamboe of kunststof; basis van de driehoek naar de gingiva.",
        "Goedkoop, voor lichte embrasures; geen geweld.", nadeel="Trauma of insnoering bij fout gebruik."),
    lid("Waterflosser", S_HM, B_HM, "Pulsaties van lucht of water langs de gingivarand.",
        "Aanvulling bij lage vaardigheid, handig bij blokjes en bruggen; geen vervanging van ragers.", nadeel="Duurder, beperkt bewijs."),
], mc_=[
    mc("fam:interdentaal.mc1",
       "Tussen twee tanden vult de papil de ruimte volledig (embrasure type I). Welk hulpmiddel kies je?",
       "Tandzijde of tape",
       [("Een groot interdentaal borsteltje", "Dat is voor type III, een grote open ruimte."),
        ("Een waterflosser als vervanging van elke andere reiniging", "Een waterflosser is alleen een aanvulling."),
        ("Een klein interdentaal borsteltje dat je erdoor forceert", "Forceren geeft trauma; bij een intacte papil past floss."),
        ("Geen interdentale reiniging, de papil beschermt de ruimte", "Approximale vlakken zijn een frequente risicoplaats voor cariës.")],
       S_ID, B_ID, ["interdentaal"]),
    mc("fam:interdentaal.mc2",
       "Welke maat interdentaal borsteltje kies je?",
       "De grootste die zonder forceren past, met een lichte weerstand",
       [("De kleinste die past, om trauma te vermijden", "Te klein geeft geen contact en dus geen reiniging."),
        ("De grootste die je erin kan duwen, ook met kracht", "Te groot geeft trauma."),
        ("Altijd dezelfde maat voor alle ruimtes in de mond", "Maat en type verschillen per ruimte; noteer ze in het dossier."),
        ("Een maat die je bij de start één keer bepaalt en nooit meer herbekijkt", "Herbeoordeel regelmatig: maat verandert met parodontale of orthodontische wijzigingen.")],
       S_ID, B_ID, ["interdentaal"]),
    mc("fam:interdentaal.mc3",
       "Een Cochrane-review vond onvoldoende bewijs voor het effect van interdentaal reinigen. Hoe interpreteer je dat?",
       "De onderliggende studies waren niet sterk genoeg; dat bewijst niet dat interdentaal reinigen nutteloos is.",
       [("Interdentaal reinigen is nutteloos en mag je niet meer aanraden.", "Een zwakke conclusie gaat over de kwaliteit van de studies, niet over de klinische waarde."),
        ("Je raadt voortaan alleen nog een waterflosser aan.", "Een waterflosser is alleen een aanvulling, met nog minder bewijs."),
        ("Interdentaal reinigen helpt alleen tegen halitose.", "Er waren net geen gegevens over halitose."),
        ("Je kiest voortaan altijd floss boven ragers.", "Ragers zijn mogelijk beter dan floss; kies op toegang en aanleerbaarheid.")],
       "pm6-evidentie", "H6 · De evidentie", ["interdentaal"]),
])

fam("mondspoelingen", "Welke mondspoeling?", S_SP, B_SP, ["mondspoelingen", "chloorhexidine"], [
    lid("Chloorhexidine (CHX)", S_CHX, B_CHX, "Kationisch bisbiguanide; bindt aan de negatieve bacteriële celwand en verstoort het membraan.",
        "Sterk remmend door substantiviteit (8–12 uur gebonden); kort gebruik.",
        mechanisme="Laag bacteriostatisch, hoog bactericide.", indicatie="Uitgesproken gingivitis, na chirurgie, tijdelijk beperkte zelfzorg.",
        voordeel="Sterkste remming van biofilmaccumulatie.", nadeel="Bruine verkleuring, smaakstoornis, meer tandsteen; geïnactiveerd door SLS."),
    lid("Cetylpyridiniumchloride (CPC)", S_SP, B_SP, "Kationische tenside.", "Kationische tenside die membranen verstoort; goed verdragen, maar er is discussie over resistentie of tolerantie.",
        mechanisme="Membraanverstoring en anti-adhesie.", voordeel="Goed verdragen.", nadeel="Bescheiden effect; discussie over resistentie."),
    lid("Essentiële oliën (EO)", S_SP, B_SP, "Mengsel van fenolen en terpenen.", "Fenolen en terpenen, bactericide bij hogere blootstelling; alcoholvrij kan ook, want het actieve is het oliemengsel.",
        mechanisme="Anti-adhesie, bactericide bij hogere blootstelling."),
    lid("Povidonjodium (PVP-I)", "pm6-povidonjodium", "H6 · Povidonjodium (PVP-I)", "Jodiumpreparaat met breed spectrum.",
        "Ook tegen virussen en schimmels; alternatief als CHX ongewenst is.", indicatie="Vóór ingrepen, risicosituaties, candida.",
        nadeel="Niet bij jodiumintolerantie of schildklierproblemen."),
], paren=[verschil("Chloorhexidine (CHX)", "Cetylpyridiniumchloride (CPC)", "CHX remt sterk maar is voor kort gebruik (verkleuring, smaak); CPC remt matig en is geschikt voor dagelijks onderhoud over langere periodes."),
          verschil("Essentiële oliën (EO)", "Cetylpyridiniumchloride (CPC)", "Beide remmen matig en dienen voor dagelijks onderhoud; ze verschillen in stof en werking: EO is een mengsel van fenolen en terpenen, CPC een kationische tenside (met een discussie over resistentie).")],
 mc_=[
    mc("fam:mondspoelingen.mc1",
       "Sam (15) heeft een vaste beugel en wil een spoeling voor langdurig dagelijks gebruik. Welke keuze past het best?",
       "Een alcoholvrije CPC-spoeling",
       [("CHX 0,2% gedurende enkele maanden", "Hoog geconcentreerd CHX is voor korte periodes; langdurig geeft het verkleuring en smaakstoornissen."),
        ("Povidonjodium dagelijks", "PVP-I is voor specifieke situaties en vraagt aandacht voor schildklier en jodium."),
        ("Een cosmetische spoeling voor een frisse adem", "Cosmetische spoelingen doen niets tegen de biofilm."),
        ("Een spoeling met alcohol, want alcohol verhoogt het effect", "Alcoholvrije spoelingen zijn minstens even effectief.")],
       "pm6-welke-spoeling-voor-wie", "H6 · Welke spoeling voor wie?", ["mondspoelingen"]),
    mc("fam:mondspoelingen.mc2",
       "Waarom kan een mondspoeling tandpasta en poetsen niet vervangen?",
       "De biofilmmatrix bindt en neutraliseert het middel en vertraagt de diffusie, zodat de spoeling vooral de buitenkant raakt.",
       [("Spoelingen bevatten nooit een werkzame stof.", "CHX, CPC en EO zijn wel werkzaam, maar als aanvulling."),
        ("Een spoeling werkt alleen op het tandvlees, niet op de tanden.", "Het probleem is de penetratie in de biofilm, niet het weefsel."),
        ("Een spoeling doodt ook de nuttige flora, en dat is altijd schadelijk.", "Dat is een argument tegen langdurig gebruik, niet de reden waarom ze poetsen niet vervangt."),
        ("Spoelingen zijn te duur voor dagelijks gebruik.", "De reden is biologisch, niet financieel.")],
       "pm6-waarom-raakt-spoeling-stad", "H6 · Waarom raakt een spoeling de stad niet?", ["mondspoelingen", "biofilm-eigenschappen"]),
])

fam("gevoeligheid", "De zenuw rustig maken of de tubuli afsluiten?", S_GV, B_GV, ["dentinegevoeligheid"], [
    lid("Kaliumzouten (kaliumnitraat)", S_GV, B_GV, "Extracellulair K⁺ depolariseert de zenuwuiteinden.", "Maakt de zenuw rustig; effect klein en variabel, na weken."),
    lid("Tinfluoride (SnF₂)", S_GV, B_GV, "Vormt een tinrijke afzetting.", "Sluit de tubuli af, met bijkomende anti-biofilmwerking."),
    lid("Arginine + calciumcarbonaat", S_GV, B_GV, "Vormt een arginine-, calcium- en fosfaatrijke laag.", "Sluit de tubuli af; kan direct verlichten bij spot-applicatie."),
    lid("Bioactief glas", S_GV, B_GV, "Glasdeeltjes geven Ca²⁺ en PO₄³⁻ af en vormen een apatietachtige laag.", "Sluit de tubuli af; zuurbestendigheid varieert."),
    lid("Strontiumchloride", S_GV, "H6 · Twee strategieën", "Strontiumionen slaan neer in en op de dentinetubuli.", "Oudere generatie tubuli-afsluiter."),
], mc_=[
    mc("fam:gevoeligheid.mc1",
       "Welke werkzame stof tegen gevoelige tanden werkt door de zenuw rustig te maken in plaats van de tubuli af te sluiten?",
       "Kaliumnitraat",
       [("Tinfluoride", "SnF₂ vormt een tinrijke afzetting die de tubuli afsluit."),
        ("Arginine met calciumcarbonaat", "Dat vormt een laag die de tubuli afsluit."),
        ("Bioactief glas", "Dat vormt een apatietachtige laag op de tubuli."),
        ("Strontiumchloride", "Strontium slaat neer in de tubuli: afsluiten.")],
       S_GV, B_GV, ["dentinegevoeligheid"]),
])

fam("calciumfosfaat", "Fluoride, CPP-ACP, bioactief glas, nHAP of SAP P11-4?", "pm6-kan-tandpasta-herstellen-remineralisatie",
    "H6 · Kan een tandpasta herstellen? Remineralisatie is geen regeneratie", ["calciumfosfaatsystemen", "cpp-acp-caseine"], [
    lid("Fluoride", "pm6-kan-tandpasta-herstellen-remineralisatie", "H6 · Kan een tandpasta herstellen?", "Het enige echt bewezen anticariësmiddel; remt demineralisatie en bevordert remineralisatie.",
        "De basis voor iedereen; de andere systemen zijn aanvullingen."),
    lid("CPP-ACP", S_CA, B_CA, "Caseïnefosfopeptide (uit melkeiwit) stabiliseert calcium en fosfaat als nanoclusters aan het oppervlak.",
        "Witte vlekken (na orthodontie), MIH, hoog risico; na het poetsen als gel.", nadeel="Cave koemelkeiwitallergie; oppervlakkige bescherming."),
    lid("Bioactief glas", "pm6-bioactief-glas-hydroxyapatiet", "H6 · Bioactief glas en (nano)hydroxyapatiet",
        "Glasdeeltjes geven Ca²⁺, PO₄³⁻ en Na⁺ af en vormen een hydroxycarbonaatapatietlaag.", "Gevoeligheid en beginnende letsels; niet beter dan fluoride."),
    lid("(Nano)hydroxyapatiet", "pm6-bioactief-glas-hydroxyapatiet", "H6 · Bioactief glas en (nano)hydroxyapatiet",
        "Deeltjes van het glazuurkristal die aan het gedemineraliseerde oppervlak hechten en microporiën vullen.", "Gevoeligheid; verkocht als alternatief voor wie geen fluoride wil; langetermijnstudies beperkt."),
    lid("SAP P11-4", "pm6-sap-p11-4", "H6 · SAP P11-4", "Zelfassemblerend peptide dat in de subsurface-laesie een 3D-matrix vormt waarop hydroxyapatiet groeit.",
        "Remineraliseert dieper dan een oppervlakkige laag; alleen voor vroege, niet-gecaviteerde letsels."),
], paren=[
    verschil("CPP-ACP", "SAP P11-4", "CPP-ACP houdt calcium en fosfaat beschikbaar aan het oppervlak (oppervlakkig, cave melkallergie); SAP P11-4 diffundeert in de subsurface-laesie en vormt daar een matrix die dieper remineraliseert."),
    verschil("Fluoride", "CPP-ACP", "Fluoride is de bewezen basis voor iedereen; CPP-ACP is een aanvulling bij specifieke indicaties en vervangt de tandpasta niet."),
], mc_=[
    mc("fam:calciumfosfaat.mc1",
       "Bij welk product vraag je altijd eerst naar een koemelkeiwitallergie?",
       "CPP-ACP",
       [("Bioactief glas", "Bioactief glas bevat geen melkeiwit."),
        ("Nanohydroxyapatiet", "Hydroxyapatiet is het glazuurkristal, geen melkeiwit."),
        ("SAP P11-4", "Dat is een synthetisch peptide, geen caseïne."),
        ("Natriumfluoride", "Fluoride bevat geen melkeiwit.")],
       S_CA, B_CA, ["cpp-acp-caseine"]),
    mc("fam:calciumfosfaat.mc2",
       "Hoe gebruik je een CPP-ACP-gel thuis correct?",
       "Eerst poetsen met fluoridetandpasta, daarna de gel aanbrengen en gaan slapen.",
       [("In plaats van de fluoridetandpasta, omdat calciumfosfaat beter remineraliseert dan fluoride.", "CPP-ACP vervangt de tandpasta niet; fluoride blijft de basis."),
        ("Eerst de gel, daarna poetsen om de resten te verwijderen.", "Je poetst eerst en laat de gel daarna zitten."),
        ("Alleen op gecaviteerde letsels, om ze op te vullen.", "Het is voor witte vlekken; een caviteit blijft een caviteit."),
        ("Mengen met een CHX-spoeling voor een sterker effect.", "Dat staat niet in de cursus.")],
       S_CA, B_CA, ["cpp-acp-caseine"]),
])

fam("efficacy-effectiveness", "Efficacy of effectiveness?", "pm6-efficacy-effectiveness", "H6 · Efficacy en effectiveness", ["efficacy-effectiveness"], [
    lid("Efficacy", "pm6-efficacy-effectiveness", "H6 · Efficacy en effectiveness", "Werkt het onder ideale omstandigheden, op het niveau van de plaats of het individu?",
        "Experiment met perfecte poetsers die alle regels volgen."),
    lid("Effectiveness", "pm6-efficacy-effectiveness", "H6 · Efficacy en effectiveness", "Werkt het in het echte leven, op populatieniveau?",
        "Daalt de cariës echt als we de hele bevolking adviseren 2× per dag met fluoride te poetsen?"),
], mc_=[
    mc("fam:efficacy-effectiveness.mc1",
       "Een studie onderzoekt of cariës in de hele bevolking daalt nadat iedereen het advies kreeg om 2× per dag met fluoridetandpasta te poetsen. Wat meet deze studie?",
       "Effectiveness",
       [("Efficacy", "Efficacy gaat over ideale omstandigheden met perfecte deelnemers."),
        ("Substantiviteit", "Substantiviteit is hoe lang een middel aan de orale oppervlakken blijft hechten."),
        ("Prevalentie onder ideale omstandigheden", "Een studie onder ideale omstandigheden meet efficacy."),
        ("De RDA-waarde", "De RDA meet de abrasiviteit van een tandpasta.")],
       "pm6-efficacy-effectiveness", "H6 · Efficacy en effectiveness", ["efficacy-effectiveness"]),
])

fam("verkleuring", "Extrinsieke of intrinsieke verkleuring?", "pm6-whitening-tandpasta", "H6 · Whitening-tandpasta", ["whitening"], [
    lid("Extrinsieke verkleuring", "pm6-whitening-tandpasta", "H6 · Whitening-tandpasta", "Aanslag aan het oppervlak (koffie, thee, roken, CHX).",
        "Een whitening-tandpasta helpt (abrasieven, polyfosfaten, blauw covarine)."),
    lid("Intrinsieke verkleuring", "pm6-whitening-tandpasta", "H6 · Whitening-tandpasta", "Verkleuring in de tand zelf (devitale tand, ontwikkelingsdefect, witte vlek).",
        "Vraagt een geprotocolleerde bleekbehandeling bij de tandarts, of remineralisatie/infiltratie bij witte vlekken."),
], mc_=[
    mc("fam:verkleuring.mc1",
       "Kan een whitening-tandpasta witte vlekken na een beugelbehandeling wegwerken?",
       "Nee, witte vlekken zitten in het glazuur; whitening-tandpasta werkt alleen op extrinsieke verkleuring.",
       [("Ja, de peroxiden erin bleken het hele glazuur egaal.", "Peroxiden in tandpasta hebben door lage concentratie en korte contacttijd een beperkt intrinsiek effect."),
        ("Ja, door de hoge RDA worden de vlekken weggeschuurd.", "Dat beschadigt het glazuur en werkt niet op intrinsieke vlekken."),
        ("Ja, als je ze langer dan 3 maanden dagelijks gebruikt.", "Gebruik niet langer dan 3–4 weken en niet dagelijks."),
        ("Nee, maar blauw covarine maakt ze definitief onzichtbaar.", "Blauw covarine geeft alleen een tijdelijke optische witheid.")],
       "pm6-whitening-tandpasta", "H6 · Whitening-tandpasta; Z2 deel A", ["whitening"]),
])

# ---------------- misvattingen ----------------
mis("steriele-mond", "Het doel van biofilmcontrole is een steriele mond.",
    "Het doel is een dunne, jonge biofilm: een mond zonder bacteriën kan niet en is ook niet wenselijk.",
    "Kolonisatieresistentie; in een dunne biofilm bereiken fluoride en speekselmineralen het glazuur.",
    "pm6-dorp-naar-fort", "H6 · Van dorp naar fort", ["biofilm-dagelijks"])
mis("biofilm-voldoende", "Biofilm alleen volstaat om cariës te veroorzaken.",
    "Biofilm is nodig, maar niet voldoende: tijd, suiker en de gastheer bepalen mee of er ziekte ontstaat.",
    "Conclusie uit de experimenten van Löe en von der Fehr.",
    "pm6-stop-met-poetsen-wat", "H6 · Stop met poetsen: wat gebeurt er?", ["biofilm-dagelijks", "multifactorieel"])
mis("fluoridespoeling-zonder-poetsen", "Een fluoridespoeling zonder te poetsen beschermt de tanden even goed als poetsen met fluoridetandpasta.",
    "Fluoride zonder poetsen helpt weinig: je moet de biofilm mechanisch verwijderen zodat de fluoride het glazuur bereikt.",
    "Reiniging en fluoride werken additief.",
    "pm6-waarom-poetsen-met-fluoride", "H6 · Waarom poetsen met fluoride?", ["biofilm-dagelijks"])
mis("harde-borstel", "Een harde borstel en stevig schrobben geven de beste plaqueverwijdering.",
    "Horizontaal schrobben met een harde borstel geeft V-vormige cervicale slijtage, gevoelige tandhalzen en recessies; standaard is medium, zacht bij gevoeligheid of erosie.",
    "Plaque blijft daarbij interdentaal en in de sulcus zitten.",
    "pm6-poetstechnieken", "H6 · Waarom niet horizontaal schrobben? (Noor)", ["poetstechniek"])
mis("naspoelen-water", "Na het poetsen spoel je de mond goed na met water.",
    "Uitspuwen, niet naspoelen: de fluoride moet in het speeksel blijven voor de remineralisatie.",
    "Tweede gouden regel voor tandpasta.",
    "pm6-drie-gouden-regels-voor", "H6 · De drie gouden regels voor tandpasta", ["tandpasta-nut"])
mis("tandpasta-mechanica", "Zonder tandpasta kan je de plaque niet mechanisch verwijderen.",
    "Plaque verwijder je mechanisch met borstel en interdentaal hulpmiddel, ook zonder tandpasta; tandpasta levert vooral de fluoride.",
    "Niet strikt noodzakelijk voor de mechanica, wel aangewezen voor de preventieve winst.",
    "pm6-is-tandpasta-nodig", "H6 · Is tandpasta nodig?", ["tandpasta-nut"])
mis("chx-na-poetsen", "Je kan meteen na het poetsen met een gewone tandpasta spoelen met chloorhexidine.",
    "Het anionische SLS in gewone tandpasta inactiveert het kationische CHX: wacht ± 30 minuten of gebruik een SLS-vrije pasta.",
    "Daarom zit CHX ook nauwelijks in tandpasta.",
    "pm6-tegen-plaque-gingivitis", "H6 · Geen CHX of triclosan in tandpasta?", ["chloorhexidine"])
mis("chx-langdurig", "Chloorhexidine is een goede dagelijkse spoeling voor jarenlang gebruik bij gezonde mensen.",
    "CHX is bedoeld voor een korte periode (niet langer dan 10 dagen à 2 weken in hoge concentratie); voor onderhoud gebruik je CPC of essentiële oliën.",
    "Nevenwerkingen: bruine verkleuring, smaakstoornis, meer tandsteen; en langdurig breed antiseptisch gebruik verstoort de ecologie.",
    S_CHX, B_CHX, ["chloorhexidine"])
mis("chx-verkleuring-blijvend", "De bruine verkleuring door chloorhexidine is blijvend.",
    "De verkleuring is niet definitief: de tandarts kan ze wegpolijsten. Informeer de patiënt vooraf.",
    "Ze is wel de nevenwerking die langdurig gebruik het meest beperkt.",
    S_CHX, "H6 · Nevenwerkingen", ["chloorhexidine"])
mis("alcohol-werkzaam", "De alcohol in een mondspoeling zorgt voor het antibacteriële effect.",
    "Alcohol dient als oplosmiddel, smaakdrager en bewaarmiddel; alcoholvrije spoelingen zijn minstens even effectief.",
    "De klinische winst komt van het actieve middel (bv. CHX of het EO-mengsel).",
    "pm6-alcohol-mondspoelingen", "H6 · Alcohol in mondspoelingen", ["alcohol-mondspoeling"])
mis("tandpasta-aften", "Tandpasta in het algemeen veroorzaakt aften.",
    "Er is geen oorzakelijk verband tussen tandpasta en aften; wel kan SLS bij gevoelige personen de frequentie en ernst verhogen. Fluoride zelf is geen probleem.",
    "Advies: 4 weken een SLS-vrije pasta met 1450 ppm F en evalueren.",
    "pm6-tandpasta-aften", "H6 · Tandpasta en aften", ["aften-sls"])
mis("aften-fluoridevrij", "Bij recidiverende aften kies je best een fluoridevrije tandpasta.",
    "Bij aften kies je een SLS-vrije tandpasta mét fluoride (1450 ppm); fluoride zelf is geen probleem.",
    "Het schuimmiddel SLS is de verdachte, niet de fluoride.",
    "pm6-tandpasta-aften", "H6 · Tandpasta en aften", ["aften-sls"], spiegelVan=["mis:tandpasta-aften"])
mis("homeopathie-fluoride", "Fluoride neutraliseert homeopathische middelen, dus wie homeopathie gebruikt, poetst zonder fluoride.",
    "Er is geen hard bewijs dat fluoride of oliën homeopathische middelen neutraliseren; fluoride behouden is compatibel. Vermijd eventueel sterke mint en SLS.",
    "Evidence-based blijft leidend: fluoridetandpasta is de standaard.",
    "pm6-homeopathie-tandpasta", "H6 · Homeopathie en tandpasta", ["homeopathie"])
mis("rda-glazuur", "De RDA-waarde meet hoeveel glazuur een tandpasta wegschuurt.",
    "De RDA (Radiotracer Dentine Abrasivity) meet het weefselverlies op dentine; de REA meet glazuur, maar wordt zelden gerapporteerd.",
    "Lage RDA (< 70) bij erosie, blootliggende wortels en gevoeligheid.",
    S_RDA, B_RDA, ["rda"])
mis("whitening-intrinsiek", "Een whitening-tandpasta verandert de kleur van de tand zelf.",
    "Een whitening-tandpasta werkt op extrinsieke verkleuring aan het oppervlak; voor intrinsieke verkleuring is bleken bij de tandarts nodig.",
    "Peroxiden in tandpasta hebben een te lage concentratie en te korte contacttijd.",
    "pm6-whitening-tandpasta", "H6 · Whitening-tandpasta", ["whitening"])
mis("remineralisatie-regeneratie", "Met een goede remineraliserende tandpasta groeit verloren glazuur terug.",
    "Remineralisatie is geen regeneratie: glazuur is acellulair (de ameloblasten zijn verdwenen) en kan niet regenereren. Je bouwt mineralen terug in een vroeg letsel; een caviteit blijft een caviteit.",
    "Dentine kan wel bijgemaakt worden, want de odontoblasten blijven.",
    "pm6-kan-tandpasta-herstellen-remineralisatie", "H6 · Kan een tandpasta herstellen?", ["calciumfosfaatsystemen"])
mis("cpp-acp-vervangt", "CPP-ACP kan de fluoridetandpasta vervangen bij een patiënt met witte vlekken.",
    "CPP-ACP vervangt de tandpasta niet: eerst poetsen met fluoridetandpasta, dan de gel. Fluoride blijft de basis.",
    "CPP-ACP is een aanvulling op fluoride.",
    S_CA, B_CA, ["cpp-acp-caseine"])
mis("sap-caviteit", "SAP P11-4 kan een gecaviteerd letsel laten herstellen.",
    "SAP P11-4 is alleen voor vroege, niet-gecaviteerde glazuurletsels.",
    "De peptiden diffunderen in een subsurface-laesie; een caviteit heeft die structuur niet meer.",
    "pm6-sap-p11-4", "H6 · SAP P11-4", ["calciumfosfaatsystemen"])
mis("erosie-vaker-reinigen", "Een patiënt met erosie laat je vaker professioneel reinigen.",
    "Erosie ontstaat waar weinig biofilm is; vaker reinigen helpt niet. Bescherm het resterende glazuur en pak de oorzaak aan.",
    "Lage RDA, tin- of polymeerlaag, eventueel vernis.",
    "pm6-praktisch-advies-voor-noor", "H6 · Praktisch advies voor Noor", ["speciale-monden", "erosie"])
mis("extra-fluoride-erosie", "Bij erosie geef je best extra hoge fluoride, want die beschermt sterk tegen zuren.",
    "Voor cariës blijft 1450 ppm de standaard; het nut van extra fluoride tegen erosie is niet overtuigend bewezen.",
    "Tinzouten, AmF, lage RDA en gedragsverandering zijn de mechanismen.",
    "pm6-tandpasta-erosie", "H6 · Tandpasta en erosie (Noor)", ["speciale-monden"])
mis("speekselvervanger-fluoride", "Speekselvervangers en sprays bevatten altijd fluoride, dus extra fluoride is bij een droge mond niet nodig.",
    "Sommige speekselvervangers en sprays bevatten geen fluoride: compenseer met fluoridetandpasta (en eventueel extra fluoride).",
    "Let op bij Maria en andere kwetsbare groepen.",
    "pm6-droge-mond-welke-tandpasta", "H6 · Droge mond: welke tandpasta? (Maria)", ["speciale-monden", "xerostomie"])
mis("karlstad-reiniging", "Karlstad toonde dat professionele reiniging alleen 91–100% minder nieuwe cariës geeft.",
    "Het pakket (instructie, voedingsadvies, fluoride en professionele reiniging) werkte; het effect van de reiniging alleen is niet te scheiden.",
    "Let op bij het interpreteren van een combinatie-interventie.",
    "pm6-karlstad", "H6 · Karlstad (1973–1978)", ["professionele-reiniging"])
mis("tongschraper-plaque", "Een tongschraper vermindert de tandplaque en gingivitis.",
    "Een tongschraper vermindert de vluchtige zwavelverbindingen (halitose), maar heeft weinig of geen effect op tandplaque of gingivitis.",
    "Niet aan iedereen adviseren: bij dik tongbeslag, halitose, xerostomie, rokers.",
    "pm6-tong", "H6 · De tong", ["poetstechniek"])
mis("gevoeligheid-snel", "Een desensibiliserende tandpasta werkt meteen en definitief.",
    "Verwacht een effect na weken; ook de placebogroep verbetert sterk, en het effect is niet definitief: de deeltjes slijten weg.",
    "Alleen spot-applicatie van arginine-CaCO₃ kan directe verlichting geven.",
    S_GV, B_GV, ["dentinegevoeligheid"])

# ---------------- stellingen ----------------
stel("loe-reversibel", "In het experiment van Löe kreeg iedereen na 10 à 21 dagen zonder poetsen gingivitis, die binnen ongeveer een week na het hervatten verdween.", True,
     "Gingivitis is reversibel.", "pm6-stop-met-poetsen-wat", "H6 · Stop met poetsen: wat gebeurt er?", ["biofilm-dagelijks"])
stel("von-der-fehr", "Bij geen mondhygiëne en negen sucrosespoelingen per dag ontstonden na ongeveer 3 weken witte vlekken.", True,
     "Von der Fehr; ook omkeerbaar met poetsen en fluoride.", "pm6-stop-met-poetsen-wat", "H6 · Stop met poetsen: wat gebeurt er?", ["biofilm-dagelijks"])
stel("borstel-1mm", "Een tandenborstel bereikt maar ± 1 mm onder de tandvleesrand.", True,
     "Dieper vraagt professionele reiniging; interproximaal schiet de borstel ook tekort.",
     "pm6-wat-bereikt-borstel-niet", "H6 · Wat bereikt de borstel niet?", ["poetstechniek"])
stel("ouders-napoetsen", "Ouders poetsen bij hun kind na tot ongeveer 7 à 8 jaar, omdat de fijne motoriek ontbreekt.", True,
     "Fones is makkelijk aan te leren maar weinig effectief aan de rand.", S_TE, B_TE, ["poetstechniek"])
stel("borstel-3-maanden", "Een borstel of opzetkopje vervang je om de 3 maanden, of eerder bij uitgewaaierde haren.", True,
     "Splay is feedback over te veel druk of een techniekfout.", "pm6-wanneer-vervang-je-borstel", "H6 · Wanneer vervang je de borstel?", ["tandenborstel"])
stel("eerst-interdentaal", "Eerst interdentaal reinigen en dan poetsen, zodat de fluoride ook tussen de tanden het glazuur bereikt.", True,
     "Volgorde volgens de prof.", "pm6-steegjes-interdentale-reiniging", "H6 · De steegjes: interdentale reiniging", ["interdentaal"])
stel("rager-draaien", "Een interdentaal borsteltje draai je rond in de ruimte voor een betere reiniging.", False,
     "Je brengt het 90° in en maakt 2–3 bewegingen buccaal-linguaal, zonder te draaien.", S_HM, B_HM, ["interdentaal"])
stel("floss-zagen", "Bij flossen beweeg je in een C-vorm van apicaal naar coronaal, zonder te zagen in de papil.", True,
     "Techniek voor tandzijde of tape.", S_HM, B_HM, ["interdentaal"])
stel("max-1500-vrij", "In de EU is tandpasta tot maximaal 1500 ppm fluoride vrij verkrijgbaar; hoger alleen op voorschrift.", True,
     "Bv. 5000 ppm op voorschrift.", "pm6-drie-gouden-regels-voor", "H6 · De drie gouden regels voor tandpasta", ["fluoride-tandpasta"])
stel("laatste-poetsbeurt", "De laatste poetsbeurt gebeurt vlak voor het slapengaan; daarna niets meer behalve water.", True,
     "Eerste gouden regel.", "pm6-drie-gouden-regels-voor", "H6 · De drie gouden regels voor tandpasta", ["tandpasta-nut"])
stel("zouten-gelijke-ppm", "Bij gelijke ppm zijn NaF, NaMFP, AmF en SnF₂ allemaal effectief tegen cariës; verschillen komen vooral van formulering en compatibiliteit.", True,
     "SnF₂ heeft meerdere voordelen maar vraagt een goede stabilisatie.", "pm6-welk-fluoridezout", "H6 · Welk fluoridezout?", ["fluoride-tandpasta"])
stel("snf2-sam", "Voor Sam (beugel, bloedend tandvlees) past een gestabiliseerde tinfluoridepasta.", True,
     "Anti-biofilmwerking en betere gingivale parameters.", S_TP, B_TP, ["tandpasta-additieven", "speciale-monden"])
stel("pyrofosfaat-bestaand", "Anti-tandsteenpasta's met pyrofosfaat verwijderen bestaand tandsteen.", False,
     "Ze remmen de (her)vorming van tandsteen; bestaand tandsteen verwijder je professioneel.", S_TP, "H6 · Anti-tandsteen", ["tandpasta-additieven"])
stel("hydrodynamisch-open", "Volgens de hydrodynamische theorie geeft een prikkel pijn doordat de vloeistof in open dentinetubuli beweegt en zo de zenuwvezels activeert.", True,
     "Geen open tubuli, geen pijn.", "pm6-hydrodynamische-theorie", "H6 · De hydrodynamische theorie", ["dentinegevoeligheid"])
stel("rda-250", "Een RDA onder 250 wordt als veilig beschouwd bij juist gebruik; 250 is de bovengrens van de ADA.", True,
     "0–70 is zeer laag.", S_RDA, B_RDA, ["rda"])
stel("whitening-hoge-rda", "Whitening-tandpasta's hebben meestal een hogere RDA.", True,
     "Vermijd ze bij tandslijtage en erosie.", S_RDA, B_RDA, ["rda", "whitening"])
stel("tooth-mousse-mih", "CPP-ACP is geïndiceerd bij witte vlekken na orthodontie en bij MIH.", True,
     "Het beschermt het zwakke glazuur tegen afbraak en gevoeligheid.", S_CA, B_CA, ["cpp-acp-caseine"])
stel("caf2-tube", "Calciumfosfaat en fluoride kunnen elkaar in de tube inactiveren; gefunctionaliseerd TCP blijft passief tot in de mond.", True,
     "Formuleringsles bij CPP-ACP.", S_CA, B_CA, ["cpp-acp-caseine", "fluoride-tandpasta"])
stel("droge-mond-sls-vrij", "Bij een droge mond kies je een SLS-vrije fluoridetandpasta met een milde schuimer en een lage RDA.", True,
     "Advies voor Maria.", "pm6-droge-mond-welke-tandpasta", "H6 · Droge mond: welke tandpasta? (Maria)", ["speciale-monden", "xerostomie"])
stel("reiniging-fluoride-dunne-biofilm", "Professionele reiniging versterkt de fluoride-thuiszorg, omdat fluoride dieper doordringt in een dunne biofilm.", True,
     "Doel: de biofilm dun en verstoorbaar houden.", "pm6-praktijk-professionele-reiniging", "H6 · De praktijk: professionele reiniging", ["professionele-reiniging"])
stel("riziv-reiniging", "In België betaalt de ziekteverzekering voor volwassenen één mondonderzoek en één reiniging per jaar terug.", True,
     "Voor kinderen twee mondonderzoeken per jaar.", "pm6-praktijk-professionele-reiniging", "H6 · De praktijk: professionele reiniging", ["professionele-reiniging", "riziv-verzekering"])
stel("axelsson", "De 30-jarige opvolging van Axelsson toonde een lage incidentie van cariës en parodontale progressie bij PMPR gecombineerd met instructie, motivatie en fluoride.", True,
     "Onderhoud op vaste intervallen en risicogestuurde intensivering.", "pm6-axelsson-30-jaar-opvolging", "H6 · Axelsson: 30 jaar opvolging", ["professionele-reiniging"])
stel("chx-substantiviteit", "Chloorhexidine blijft 8–12 uur gebonden aan tanden, mucosa en speeksel en komt langzaam vrij.", True,
     "Dat heet substantiviteit.", S_CHX, B_CHX, ["chloorhexidine"])
stel("chx-gramneg", "Chloorhexidine werkt vooral tegen gramnegatieve anaeroben en nauwelijks tegen S. mutans.", False,
     "CHX werkt vooral tegen grampositieven zoals S. mutans, wat het nuttig maakt bij hoog cariësrisico.", S_CHX, B_CHX, ["chloorhexidine"])
stel("chx-langdurig-laagste", "Bij langdurig gebruik van chloorhexidine kies je de laagste concentratie (0,05%).", True,
     "0,2% hoog en kort, 0,12% standaard na chirurgie.", S_CHX, "H6 · Concentraties en vormen", ["chloorhexidine"])
stel("chx-parotis", "Een zeldzame nevenwerking van chloorhexidine is zwelling van de parotis door verstopte afvoergangen.", True,
     "Door meer afgeschilferde epitheelcellen.", S_CHX, "H6 · Nevenwerkingen", ["chloorhexidine"])
stel("pvpi-schimmels", "Povidonjodium werkt ook tegen schimmels en virussen en is een alternatief als CHX ongewenst is.", True,
     "Let op jodiumintolerantie en schildklierproblemen.", "pm6-povidonjodium", "H6 · Povidonjodium (PVP-I)", ["mondspoelingen"])
stel("spoeling-volgorde", "Eerst poetsen, dan spoelen, en daarna niet naspoelen met water.", True,
     "Instructie om het meeste uit een spoeling te halen.", S_CHX, "H6 · Hoe haal je het meeste uit een spoeling?", ["mondspoelingen"])
stel("miswak-oud", "De miswak is een kauwstok van Salvadora persica en geldt als de oudste 'tandenborstel'.", True,
     "Het uiteinde wordt uitgepluisd tot een borsteltje.", "pm6-mondhygiene-is-alle-tijden", "H6 · Mondhygiëne is van alle tijden", ["miswak"])
stel("ada-keurmerk", "Voor het ADA-keurmerk volstaat één studie met ± 15% minder plaque en gingivitis.", True,
     "Geen enkel manueel ontwerp is consequent beter.", "pm6-bestaat-ideale-manuele-borstel", "H6 · Bestaat de ideale manuele borstel?", ["tandenborstel"])

# ---------------- ketens ----------------
ket("hydrodynamisch", "De hydrodynamische theorie (Brännström)", "pm6-hydrodynamische-theorie", "H6 · De hydrodynamische theorie", ["dentinegevoeligheid"], [
    stap("De dentine ligt bloot (recessie, slijtage, erosie)"),
    stap("De dentinetubuli zijn open aan het oppervlak"),
    stap("Een prikkel (koud, lucht, zoet, zuur, aanraking) doet de vloeistof in de tubuli bewegen"),
    stap("De beweging activeert de zenuwvezels aan de pulpazijde: pijn"),
], [
    og("De tubuli worden afgesloten (SnF₂, arginine, bioactief glas)", "kan de vloeistof niet meer bewegen en verdwijnt de pijn", "Geen open tubuli, geen pijn."),
    og("Kaliumnitraat geeft extracellulair K⁺", "worden de zenuwuiteinden minder prikkelbaar", "Depolarisatie van de zenuw."),
    og("De patiënt blijft zure dranken drinken", "blijft de dentine blootgesteld en komt de gevoeligheid terug", "Eerst de oorzaak aanpakken."),
], mc_=[
    mc("ket:hydrodynamisch.mc1",
       "Volgens de hydrodynamische theorie: wat gebeurt er net vóór de zenuwvezels geactiveerd worden?",
       "De vloeistof in de open dentinetubuli beweegt door de prikkel.",
       [("De pulpa raakt telkens kort ontstoken door bacteriën in de open tubuli.", "De theorie verklaart gevoeligheid via vloeistofbeweging, niet via infectie."),
        ("De odontoblasten sterven af.", "De odontoblast 'voelt' de beweging en geeft ze door; hij sterft niet af."),
        ("Het glazuur lost op door de prikkel.", "Het glazuur is al weg: de dentine ligt bloot."),
        ("De tubuli sluiten zich af.", "Afgesloten tubuli geven net geen pijn.")],
       "pm6-hydrodynamische-theorie", "H6 · De hydrodynamische theorie", ["dentinegevoeligheid"]),
])
ket("chx-werking", "Hoe chloorhexidine werkt", S_CHX, B_CHX, ["chloorhexidine"], [
    stap("Kationisch (positief geladen) CHX"),
    stap("Bindt aan de negatief geladen bacteriële celwand"),
    stap("Verstoort het celmembraan: lage concentratie bacteriostatisch (lekken), hoge bactericide (neerslag cytoplasma)"),
    stap("Bindt ook aan pellikel en mucosa en komt langzaam vrij (substantiviteit, 8–12 uur)"),
], [
    og("De patiënt spoelt meteen na het poetsen met een SLS-tandpasta", "wordt het CHX geïnactiveerd", "Anionisch SLS bindt kationisch CHX."),
    og("CHX wordt langer dan 2 weken in hoge concentratie gebruikt", "nemen verkleuring, smaakstoornis en tandsteen toe", "Daarom kort voorschrijven."),
], mc_=[
    mc("ket:chx-werking.mc1",
       "Waarom bindt chloorhexidine zo goed aan tanden en slijmvliezen?",
       "Het is positief geladen en bindt aan negatief geladen oppervlakken zoals pellikel, mucosa en bacteriële celwanden.",
       [("Het is negatief geladen en bindt aan het positieve calcium van het glazuur.", "CHX is kationisch, niet anionisch."),
        ("Het vormt een CaF₂-reservoir op het glazuur.", "Dat is de werking van geconcentreerd fluoride."),
        ("Het wordt in de pellikel ingebouwd als statherine.", "Statherine is een speekseleiwit."),
        ("De alcohol in de spoeling laat het hechten.", "De substantiviteit komt van de lading, niet van alcohol.")],
       S_CHX, B_CHX, ["chloorhexidine"]),
])
ket("gevoeligheid-stappenplan", "Stappenplan bij gevoelige tanden", "pm6-praktisch-stappenplan-gevoelige-tanden", "H6 · Praktisch stappenplan bij gevoelige tanden", ["dentinegevoeligheid"], [
    stap("Anamnese en triggers: zuur, erosie of slijtage, poetsgewoonten; eerst de oorzaak aanpakken"),
    stap("Eerstelijn: zachte borstel, techniekcoaching, kalium- of occlusiepasta"),
    stap("Spot-applicatie op acute zones, naast dagelijks gebruik"),
    stap("Herbeoordeling na 4–6 weken; zo nodig vernis, occlusie, laser, vulling of tandvleestransplantaat"),
], [og("Na 4–6 weken is er geen verbetering", "kies je een andere klasse of een professionele optie", "Herbeoordeling is stap 4.")])

# ---------------- oefeningen ----------------
oef("embrasure", "koppel", "Interdentale ruimte en hulpmiddel", "Koppel de situatie aan het passende hulpmiddel.", S_ID, B_ID, ["interdentaal"],
    ["Tandzijde of tape", "Klein interdentaal borsteltje", "Groot interdentaal borsteltje", "Soft-pick", "Superfloss"], [
        item("Type I: de papil vult de ruimte volledig", "Tandzijde of tape", "Smal contact, intacte papil.", S_ID, B_ID),
        item("Type II: de papil is deels verdwenen", "Klein interdentaal borsteltje", "Lichte recessie.", S_ID, B_ID),
        item("Type III: grote open ruimte, wortel bloot", "Groot interdentaal borsteltje", "Recessie, wortelcariës (Maria).", S_ID, B_ID),
        item("Gevoelige papil, beginner of implantaat", "Soft-pick", "Atraumatisch en implantaatvriendelijk.", S_ID, B_ID),
        item("Smal contact onder een brug", "Superfloss", "Threader onder brug of bij beugel.", S_ID, B_ID),
    ])
oef("werkzame-stoffen", "koppel", "Werkzame stof en werking in tandpasta", "Koppel de werkzame stof aan wat ze doet.",
    "pm6-wat-doen-werkzame-stoffen", "H6 · Wat doen de werkzame stoffen?", ["tandpasta-additieven"],
    ["Anticariës", "Anti-plaque/gingivitis", "Anti-tandsteen", "Gevoeligheid: zenuw", "Gevoeligheid: tubuli", "Whitening (extrinsiek)"], [
        item("Fluoride", "Anticariës", "De basis bij iedereen.", "pm6-wat-doen-werkzame-stoffen", "H6 · Wat doen de werkzame stoffen?"),
        item("Gestabiliseerd tinfluoride", "Anti-plaque/gingivitis", "Anti-biofilm; ook tubuli-afsluiting en anti-erosie.", S_TP, B_TP),
        item("Pyrofosfaat met copolymeer", "Anti-tandsteen", "Grootste effect op tandsteenvorming.", S_TP, "H6 · Anti-tandsteen"),
        item("Kaliumnitraat", "Gevoeligheid: zenuw", "Depolariseert de zenuwuiteinden.", S_GV, B_GV),
        item("Arginine + calciumcarbonaat", "Gevoeligheid: tubuli", "Laag die de open tubuli afsluit.", S_GV, B_GV),
        item("Blauw covarine", "Whitening (extrinsiek)", "Tijdelijke optische witheid.", "pm6-whitening-tandpasta", "H6 · Whitening-tandpasta"),
        item("Zinkcitraat", "Anti-tandsteen", "Remt tandsteenvorming, beïnvloedt ook VSC.", S_TP, "H6 · Tegen plaque en gingivitis"),
    ], mc_=[
        mc("oef:werkzame-stoffen.mc1",
           "Welke ingrediënten in tandpasta helpen tegen de vorming van tandsteen?",
           "Pyrofosfaten (eventueel met copolymeer) en zinkzouten",
           [("Kaliumnitraat en strontiumchloride", "Die werken tegen dentinegevoeligheid."),
            ("Natriumlaurylsulfaat (SLS) en cocamidopropylbetaïne als schuimers", "Dat zijn schuimmiddelen."),
            ("Silica en calciumcarbonaat", "Dat zijn schuurmiddelen."),
            ("Glycerol en sorbitol", "Dat zijn bevochtigers.")],
           S_TP, "H6 · Anti-tandsteen", ["tandpasta-additieven"]),
    ])
oef("voorschrift-vier", "tabel", "Het voorschrift voor de vier patiënten", "Welke tandpasta past bij welke patiënt?",
    "pm6-volledige-voorschrift-voor-vier", "H6 · Het volledige voorschrift voor de vier patiënten", ["speciale-monden"],
    ["Lucas (3)", "Sam (15, beugel)", "Noor (19, erosie)", "Maria (72, droge mond)"], [
        item("1000 ppm, rijstkorrel; CPP-ACP op ontkalkingen", "Lucas (3)", "Kind met cariës.", "pm6-volledige-voorschrift-voor-vier", "H6 · Voorschrift"),
        item("1450 ppm, gestabiliseerd SnF₂ of zink, anti-plaque/gingivitis", "Sam (15, beugel)", "Bloedend tandvlees, witte vlekken.", "pm6-volledige-voorschrift-voor-vier", "H6 · Voorschrift"),
        item("1450 ppm, lage RDA, anti-erosie (Sn/AmF), geen whitening", "Noor (19, erosie)", "Erosie, gevoelige tandhalzen.", "pm6-volledige-voorschrift-voor-vier", "H6 · Voorschrift"),
        item("Hoge fluoride (5000 ppm op voorschrift), SLS-vrij, betaïne, lage RDA", "Maria (72, droge mond)", "Wortelcariës en xerostomie.", "pm6-volledige-voorschrift-voor-vier", "H6 · Voorschrift"),
        item("Orthoborstel met V-profiel en interdentaal borsteltje", "Sam (15, beugel)", "Rond de blokjes.", "pm6-volledige-voorschrift-voor-vier", "H6 · Voorschrift"),
        item("Elektrische borstel met ronde kop, groot interdentaal borsteltje, recall om de 3 maanden", "Maria (72, droge mond)", "Artritis en recessie.", "pm6-volledige-voorschrift-voor-vier", "H6 · Voorschrift"),
        item("Zachte borstel, niet meteen poetsen na zuur, niet vaker reinigen", "Noor (19, erosie)", "Glazuur beschermen en oorzaak aanpakken.", "pm6-volledige-voorschrift-voor-vier", "H6 · Voorschrift"),
    ], mc_=[
        mc("oef:voorschrift-vier.mc1",
           "Maria (72) heeft een droge mond na bestraling, wortelcariës en aften. Welke tandpasta past het best?",
           "Hoge fluoride op voorschrift, SLS-vrij, met een milde schuimer en een lage RDA",
           [("Een kindertandpasta van 1000 ppm, omdat die milder is", "Bij hoog risico is net hogere fluoride nodig."),
            ("Een whitening-tandpasta met hoge RDA om de verkleurde wortels te reinigen en op te frissen", "Bij een droge mond en blootliggende wortels: lage RDA, geen whitening."),
            ("Een fluoridevrije hydroxyapatietpasta", "Fluoride is altijd nodig, en hoger bij hoog risico."),
            ("Een gewone 1450 ppm-pasta met SLS en sterke mint", "SLS kan het droge slijmvlies irriteren en aften uitlokken; kies een milde smaak.")],
           "pm6-droge-mond-welke-tandpasta", "H6 · Droge mond: welke tandpasta? (Maria)", ["speciale-monden", "xerostomie"],
           tc=True, twijfel="H6/H7 noemen 5000 ppm op voorschrift voor Maria; H10 zegt dat 5000 ppm niet op de Belgische markt is (gel 12.500 ppm of 1450 ppm + lak). Nakijken welke de prof verwacht; tot dan niet in het proefexamen."),
        mc("oef:voorschrift-vier.mc2",
           "Noor (19) heeft erosie en gevoelige tandhalzen en gebruikt een houtskool-whiteningpasta. Wat adviseer je voor haar tandpasta?",
           "1450 ppm met lage RDA en een tin- of aminefluorideformule, zonder whitening",
           [("5000 ppm op voorschrift, want extra fluoride beschermt het sterkst tegen erosie", "Het nut van extra fluoride tegen erosie is niet overtuigend; 1450 ppm blijft de standaard."),
            ("Een whiteningpasta blijven gebruiken maar minder vaak", "Vermijd harde whiteningpasta's bij tandslijtage."),
            ("Een pasta met hoge RDA om de verweekte laag weg te schuren", "Een hoge RDA versnelt het weefselverlies."),
            ("Een CHX-tandpasta voor dagelijks gebruik", "CHX in tandpasta heeft weinig bewijs en verkleurt; erosie is geen biofilmprobleem.")],
           "pm6-praktisch-advies-voor-noor", "H6 · Praktisch advies voor Noor", ["speciale-monden", "rda"]),
    ])

# ---------------- begrippen ----------------
el("efficacy", "Efficacy", "Of een maatregel werkt onder ideale omstandigheden, op het niveau van de plaats of het individu (bv. perfecte poetsers in een experiment).",
   "pm6-efficacy-effectiveness", "H6 · Efficacy en effectiveness", ["efficacy-effectiveness"], familie="fam:efficacy-effectiveness", lijktOp=["Effectiveness"])
el("effectiveness", "Effectiveness", "Of een maatregel werkt in het echte leven, op populatieniveau (bv. daalt de cariës als iedereen het advies krijgt 2× per dag met fluoride te poetsen?).",
   "pm6-efficacy-effectiveness", "H6 · Efficacy en effectiveness", ["efficacy-effectiveness"], familie="fam:efficacy-effectiveness", lijktOp=["Efficacy"])
el("miswak", "Miswak (siwak)", "Een kauwstok van de plant Salvadora persica, de oudste 'tandenborstel', nog steeds gebruikt; het uiteinde wordt uitgepluisd tot een borsteltje. Bevat ook antibacteriële stoffen, fluoride en silica (Z2).",
   "pm6-mondhygiene-is-alle-tijden", "H6 · Mondhygiëne is van alle tijden; Z2 deel B", ["miswak"], z2=True)
el("gemodificeerde-bass", "Gemodificeerde Bass-techniek", "Standaardpoetstechniek voor volwassenen: haren 45° naar apicaal met de puntjes in de sulcus, korte trillende bewegingen ter plaatse en dan naar occlusaal vegen.",
   S_TE, B_TE, ["poetstechniek"], familie="fam:poetstechnieken")
el("fones", "Fones-techniek", "Poetstechniek voor jonge kinderen: tanden op elkaar, grote cirkels over boven- en ondertanden; weinig effectief aan de rand en interdentaal, dus ouders poetsen na.",
   S_TE, B_TE, ["poetstechniek"], familie="fam:poetstechnieken")
el("soloborstel", "Soloborstel (eenbosjesborstel)", "Borsteltje met één bosje haren voor precisiewerk rond implantaten, distale vlakken van molaren, furcaties, onder bruggen en rond orthodontie; aanvulling op de gewone borstel.",
   "pm6-speciale-borstels", "H6 · Speciale borstels", ["poetstechniek"])
el("orthoborstel", "Orthoborstel met V-profiel", "Borstel die rond brackets en boogdraden past zodat je boven en onder de blokjes tegelijk poetst; altijd met een interdentaal borsteltje.",
   "pm6-speciale-borstels", "H6 · Speciale borstels", ["poetstechniek", "speciale-monden"])
el("splay", "Splay", "Uitgewaaierde, rafelige haren van een tandenborstel; teken dat de borstel vervangen moet worden en feedback over te veel druk of een techniekfout.",
   "pm6-wanneer-vervang-je-borstel", "H6 · Wanneer vervang je de borstel?", ["tandenborstel"])
el("embrasure", "Embrasure (type I–III)", "De driehoekige ruimte tussen twee buurtanden onder het contactpunt. Type I: papil vult de ruimte (floss); type II: papil deels weg (klein borsteltje); type III: grote open ruimte (groot borsteltje).",
   S_ID, B_ID, ["interdentaal"], familie="fam:interdentaal")
el("soft-pick", "Soft-pick", "Rubberachtig interdentaal stokje: comfortabel, atraumatisch en implantaatvriendelijk; voor beginners en een gevoelige papil.",
   S_HM, B_HM, ["interdentaal"], familie="fam:interdentaal")
el("waterflosser", "Waterflosser", "Toestel dat pulsaties van water of lucht langs de gingivarand geeft; aanvulling bij lage vaardigheid, handig bij blokjes en bruggen, geen vervanging van ragers.",
   S_HM, B_HM, ["interdentaal"], familie="fam:interdentaal")
el("plaqueverklikker", "Plaqueverklikker", "Kleurstof (tablet of vloeistof) die plaque zichtbaar maakt; gebruikt voor motivatie en instructie, om de plaque te scoren en na een reiniging te controleren.",
   "pm6-instructie-motivatie-maak-haalbaar", "H6 · Instructie en motivatie; Z2 deel A", ["plaqueverklikker"], z2=True)
el("tongschraper", "Tongschraper", "Instrument dat het tongbeslag verwijdert en zo de vluchtige zwavelverbindingen (halitose) vermindert; weinig effect op tandplaque of gingivitis.",
   "pm6-tong", "H6 · De tong", ["poetstechniek"])
el("vsc", "Vluchtige zwavelverbindingen (VSC)", "Geurstoffen door eiwitafbraak (putrefactie) die halitose geven; dalen door een tongschraper, zinkzouten of anti-halitosepasta's.",
   "pm6-tong", "H6 · De tong", ["poetstechniek"])
el("tandpasta", "Tandpasta", "Semi-vaste drager die het poetsen ondersteunt en werkzame stoffen, vooral fluoride, aanbrengt. Niet strikt nodig voor de mechanische plaqueverwijdering, wel voor de preventieve winst.",
   "pm6-tube-wat-is-tandpasta", "H6 · De tube: wat is tandpasta?", ["tandpasta-nut"])
el("nls", "NLS (SLS, natriumlaurylsulfaat)", "Anionisch schuimmiddel in tandpasta; kan bij gevoelige personen recidiverende aften uitlokken en inactiveert chloorhexidine.",
   S_IN, B_IN, ["aften-sls"], z2=True)
el("cocamidopropylbetaine", "Cocamidopropylbetaïne", "Milder schuimmiddel dan SLS, gebruikt in SLS-vrije tandpasta's bij aften of een droge mond; betaïne beschermt ook de mucosa.",
   "pm6-droge-mond-welke-tandpasta", "H6 · Droge mond: welke tandpasta? (Maria)", ["aften-sls"])
el("gantrez", "Gantrez (PVM/MA-copolymeer)", "Copolymeer (polyvinylmethylether-maleïnezuur) dat in tandpasta het triclosan langer aan de orale oppervlakken bindt (substantiviteit); in anti-tandsteenpasta's verlengt een vergelijkbaar copolymeer de werking van pyrofosfaat.",
   S_TP, "H6 · Geen CHX of triclosan in tandpasta?; Z2 deel B", ["triclosan-gantrez"], z2=True, merkInBron="Gantrez")
el("triclosan", "Triclosan", "Breedspectrum antibacteriële stof die met een copolymeer plaque en gingivitis verminderde; vandaag sterk beperkt wegens zorgen over gezondheid en regelgeving.",
   S_TP, "H6 · Geen CHX of triclosan in tandpasta?; Z2 deel B", ["triclosan-gantrez"], z2=True)
el("substantiviteit", "Substantiviteit", "Het vermogen van een middel om aan tanden, mucosa en pellikel te blijven hechten en langzaam vrij te komen, zodat het lang werkt (bv. CHX 8–12 uur; Gantrez voor triclosan).",
   S_CHX, B_CHX, ["chloorhexidine", "triclosan-gantrez"])
el("hydrodynamische-theorie", "Hydrodynamische theorie (Brännström)", "Bij blootliggende dentine met open tubuli doet een prikkel de vloeistof in de tubuli bewegen, wat de zenuwvezels aan de pulpazijde activeert: pijn.",
   "pm6-hydrodynamische-theorie", "H6 · De hydrodynamische theorie", ["dentinegevoeligheid"])
el("kaliumnitraat", "Kaliumnitraat", "Werkzame stof tegen gevoelige tanden: extracellulair K⁺ depolariseert de zenuwuiteinden zodat ze minder prikkelbaar zijn; klein en variabel effect na weken.",
   S_GV, B_GV, ["dentinegevoeligheid"], familie="fam:gevoeligheid")
el("strontiumchloride", "Strontiumchloride", "Oudere generatie tubuli-afsluiter tegen dentinegevoeligheid: strontiumionen slaan neer in en op de open dentinetubuli.",
   S_GV, "H6 · Twee strategieën; Z2 deel B", ["dentinegevoeligheid"], familie="fam:gevoeligheid", z2=True)
el("rda", "RDA-waarde", "Radiotracer Dentine Abrasivity: labotest voor hoeveel dentine een tandpasta wegschuurt. 0–70 zeer laag, 250 is de ADA-bovengrens. Lage RDA bij erosie, blootliggende wortels en gevoeligheid.",
   S_RDA, B_RDA, ["rda"], z2=True, lijktOp=["REA"])
el("rea", "REA-waarde", "Radiotracer Enamel Abrasivity: de abrasiviteit op glazuur; relevanter omdat we vooral op glazuur poetsen, maar zelden gerapporteerd.",
   S_RDA, B_RDA, ["rda"], lijktOp=["RDA"])
el("whitening", "Whitening-tandpasta", "Tandpasta die extrinsieke verkleuring verwijdert of voorkomt (abrasieven, polyfosfaten, blauw covarine); verandert de kleur van de tand zelf niet.",
   "pm6-whitening-tandpasta", "H6 · Whitening-tandpasta", ["whitening"], familie="fam:verkleuring")
el("remineralisatie-geen-regeneratie", "Remineralisatie tegenover regeneratie", "Remineralisatie bouwt mineralen terug in een vroeg, niet-gecaviteerd letsel; regeneratie (nieuw glazuur) kan niet, omdat glazuur acellulair is en de ameloblasten verdwenen zijn.",
   "pm6-kan-tandpasta-herstellen-remineralisatie", "H6 · Kan een tandpasta herstellen?", ["calciumfosfaatsystemen"])
el("cpp-acp", "CPP-ACP", "Caseïnefosfopeptide – amorf calciumfosfaat (uit melkeiwit): houdt calcium en fosfaat beschikbaar aan het tandoppervlak en bevordert de remineralisatie van witte vlekken. Na het poetsen als gel; niet bij koemelkeiwitallergie.",
   S_CA, B_CA, ["cpp-acp-caseine"], familie="fam:calciumfosfaat", z2=True, merkInBron="Tooth Mousse, MI Paste")
el("cpp-acfp", "CPP-ACP met fluoride (CPP-ACFP)", "CPP-ACP-product met toegevoegde fluoride (Z2: 900 ppm) voor remineralisatie van witte vlekken en bij een droge mond; niet bij melkeiwitallergie.",
   S_CA, "H6 · CPP-ACP; Z2 deel B (MI Paste)", ["cpp-acp-caseine"], familie="fam:calciumfosfaat", z2=True, merkInBron="MI Paste Plus")
el("bioactief-glas", "Bioactief glas", "Glasdeeltjes die in speeksel Ca²⁺, PO₄³⁻ en Na⁺ afgeven en een hydroxycarbonaatapatietlaag vormen: tubuli-occlusie en remineralisatie, maar niet beter dan fluoride.",
   "pm6-bioactief-glas-hydroxyapatiet", "H6 · Bioactief glas en (nano)hydroxyapatiet", ["calciumfosfaatsystemen"], familie="fam:calciumfosfaat", merkInBron="NovaMin")
el("nhap", "(Nano)hydroxyapatiet", "Deeltjes van het glazuurkristal die aan het gedemineraliseerde oppervlak hechten en microporiën vullen; duidelijk effect op gevoeligheid, heterogeen voor cariës; verkocht als alternatief voor wie geen fluoride wil.",
   "pm6-bioactief-glas-hydroxyapatiet", "H6 · Bioactief glas en (nano)hydroxyapatiet", ["calciumfosfaatsystemen"], familie="fam:calciumfosfaat")
el("pmpr", "PMPR", "Professionele mechanische plaqueverwijdering: houdt de biofilm dun op moeilijk bereikbare plaatsen en versterkt zo de fluoride-thuiszorg (Axelsson).",
   "pm6-axelsson-30-jaar-opvolging", "H6 · Axelsson: 30 jaar opvolging", ["professionele-reiniging"])
el("karlstad", "Karlstad-studie", "Zweeds programma (1973–1978) met instructie, voedingsadvies, fluoride en professionele reiniging op vaste tijden: 91–100% minder nieuwe cariëslaesies. Het effect van de reiniging alleen is niet te scheiden.",
   "pm6-karlstad", "H6 · Karlstad (1973–1978)", ["professionele-reiniging"])
el("chloorhexidine", "Chloorhexidine (CHX)", "Kationisch bisbiguanide dat aan de bacteriële celwand bindt (laag bacteriostatisch, hoog bactericide) en door substantiviteit sterk plaqueremmend werkt. Kort gebruiken: verkleuring, smaakstoornis, tandsteen; geïnactiveerd door SLS.",
   S_CHX, B_CHX, ["chloorhexidine"], familie="fam:mondspoelingen")
el("chx-vernis", "CHX-vernis", "Chloorhexidinevernis (1% CHX + 1% thymol) die de tandarts lokaal aanbrengt (fissuren, brackets, wortelvlakken) om S. mutans te onderdrukken; bij hoog risico, kortdurend.",
   S_CHX, "H6 · Concentraties en vormen; Z2 deel B", ["chloorhexidine", "chx-lak-fluoridelak"], familie="fam:mondspoelingen", z2=True, merkInBron="Cervitec")
el("cpc", "Cetylpyridiniumchloride (CPC)", "Kationische tenside in mondspoelingen: membraanverstoring en anti-adhesie; matig remmend, goed verdragen en geschikt voor dagelijks onderhoud.",
   S_SP, B_SP, ["mondspoelingen"], familie="fam:mondspoelingen")
el("essentiele-olien", "Essentiële oliën (EO)", "Mengsel van fenolen en terpenen in mondspoelingen: anti-adhesie en bactericide bij hogere blootstelling; matig remmend, voor dagelijks onderhoud, ook alcoholvrij werkzaam.",
   S_SP, B_SP, ["mondspoelingen"], familie="fam:mondspoelingen")
el("pvp-i", "Povidonjodium (PVP-I)", "Antisepticum met breed spectrum (bacteriën, virussen, schimmels), gebruikt vóór ingrepen en in risicosituaties; alternatief als CHX ongewenst is. Let op jodiumintolerantie en schildklier.",
   "pm6-povidonjodium", "H6 · Povidonjodium (PVP-I)", ["mondspoelingen"], familie="fam:mondspoelingen")
el("ecologische-cariesbehandeling", "Ecologische cariësbestrijding", "Het milieu zo veranderen (minder suiker, speeksel stimuleren, fluoride, arginine, kortdurend CHX, xylitol, probiotica) dat de gezonde flora terug de overhand krijgt, in plaats van alle bacteriën te doden.",
   "pm6-we-sturen-we-steriliseren", "H6 · We sturen, we steriliseren niet; Z2 deel A", ["ecologische-cariesbestrijding"])
el("ozon", "Ozon", "Ozongas werd voorgesteld om cariëslaesies te desinfecteren en de remineralisatie te bevorderen; systematische reviews vinden onvoldoende bewijs voor een klinisch voordeel. Geen standaardbehandeling.",
   "pm6-we-sturen-we-steriliseren", "Z2 deel B (aanvulling)", ["mondspoelingen"], z2=True, nietMeerGedoceerd=True, tc=True,
   twijfel="Staat niet in H1–H13 (alleen Z2/Z3); niet meer gedoceerd. Sectie gekozen als dichtstbijzijnde.")
el("sanguinaria", "Sanguinaria", "Plantenextract (bloedwortel) dat vroeger als antibacteriële stof in tandpasta en mondspoeling zat; teruggetrokken wegens een verband met leukoplakie.",
   "pm6-tegen-plaque-gingivitis", "Z2 deel B (aanvulling)", ["tandpasta-additieven"], z2=True, nietMeerGedoceerd=True, tc=True,
   twijfel="Staat niet in H1–H13 (alleen Z2/Z3); niet meer gedoceerd. Sectie gekozen als dichtstbijzijnde.")
