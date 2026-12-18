from common import *

con("fluoride-werking", "Hoe fluoride werkt: de- en remineralisatie, kritische pH", "PM7")
con("oplosbaarheidsdiagram", "Oplosbaarheidsdiagram: cariëszone en erosiezone", "PM7")
con("armour-mythe", "Armour is een mythe: ingebouwd fluoride beschermt weinig", "PM7")
con("fluoride-lokaal", "Fluoride werkt lokaal (systemisch tegenover topisch)", "PM7")
con("fluoride-antibacterieel", "Antibacterieel effect van fluoride (enolase)", "PM7")
con("caf2-reservoir", "CaF₂-reservoir na hoge fluoridetoepassing", "PM7")
con("fluoride-hoog", "Fluoridetoepassingen met hoge concentratie (lak, gel, 5000 ppm, spoeling)", "PM7")
con("fluoride-tandpasta", "Fluoridezouten in tandpasta en compatibiliteit", "PM7")
con("sdf", "Zilverdiaminefluoride (SDF)", "PM7")
con("fluoride-evidentie", "Evidentie voor fluoride (preventieve fractie)", "PM7")
con("waterfluoridering", "Waterfluoridering", "PM7")
con("fluoride-bronnen", "Bronnen van fluoride (water, thee, poedermelk)", "PM7")
con("fluoride-metabolisme", "Weg van fluoride door het lichaam", "PM7")
con("fluorose", "Tandfluorose (ontstaan, histologie, TF-index)", "PM7")
con("wit-differentiaal", "Fluorose, MIH of witte vlek?", "PM7")
con("fluoride-toxiciteit", "Acute en chronische fluoridetoxiciteit", "PM7")
con("fluoride-advies", "Fluorideadvies volgens EAPD 2019", "PM7")
con("fluoride-erosie", "Waarom fluoride weinig helpt tegen erosie", "PM7")
con("fluoride-debat", "Fluoride en IQ; de bezorgde ouder", "PM7")
con("wortelcaries", "Wortelcariës en de hogere kritische pH van dentine", "PM7")

S_KP = "pm7-kernprincipe-wat-doet-fluoride"; B_KP = "H7 · Kernprincipe: wat doet fluoride?"
S_OD = "pm7-oplosbaarheidsdiagram-twee-drempels"; B_OD = "H7 · Het oplosbaarheidsdiagram: twee drempels"
S_AR = "pm7-waarom-armour-mythe-is"; B_AR = "H7 · Waarom armour een mythe is"
S_CAF = "pm7-geconcentreerde-topische-toepassingen-caf2"; B_CAF = "H7 · Geconcentreerde topische toepassingen: het CaF₂-reservoir"
S_TPC = "pm7-tandpasta-chemische-compatibiliteit-bepaalt"; B_TPC = "H7 · Tandpasta: chemische compatibiliteit"
S_LAD = "pm7-concentratieladder"; B_LAD = "H7 · De concentratieladder"
S_TF = "pm7-tf-index"; B_TF = "H7 · De TF-index (Thylstrup-Fejerskov)"
S_WIT = "pm7-wit-is-niet-altijd"; B_WIT = "H7 · Wit is niet altijd fluorose"
S_ACU = "pm7-accidentele-inname-reken-mg"; B_ACU = "H7 · Accidentele inname: reken in mg per kg"
S_MET = "pm7-wat-doet-ingeslikt-fluoride"; B_MET = "H7 · Wat doet ingeslikt fluoride? Van maag tot nier"
S_BR = "pm7-waar-komt-alle-fluoride"; B_BR = "H7 · Waar komt alle fluoride vandaan?"
S_EA = "pm7-tandpasta-volgens-leeftijd"; B_EA = "H7 · Tandpasta volgens leeftijd (EAPD 2019)"
S_EX = "pm7-extra-fluoride-naargelang-risico"; B_EX = "H7 · Extra fluoride naargelang het risico (EAPD 2019)"
S_FL = "pm7-wat-is-tandfluorose"; B_FL = "H7 · Wat is tandfluorose?"

# ---------------- families ----------------
fam("fluoridezouten", "NaF, MFP, AmF of SnF₂?", S_TPC, B_TPC, ["fluoride-tandpasta"], [
    lid("Natriumfluoride (NaF)", S_TPC, B_TPC, "Ionisch fluoride, het meest gebruikt.", "Direct ionisch beschikbaar; alleen met silica, niet met calciumhoudend schuurmiddel.",
        voordeel="Eenvoudig, goedkoop, goed onderzocht.", nadeel="Geen extra antibacteriële werking; niet met calcium."),
    lid("Natriummonofluorfosfaat (MFP)", S_TPC, B_TPC, "Fluoride covalent gebonden aan fosfaat.", "Compatibel met calciumcarbonaat; fluoride pas vrij na enzymatische hydrolyse in de biofilm.",
        voordeel="Stabiel, goedkope formules met calcium.", nadeel="Iets minder snel beschikbaar."),
    lid("Aminefluoride (AmF)", S_TPC, B_TPC, "Organisch, oppervlakteactief fluoridezout.", "Vormt een film en hecht goed aan het glazuur: langere contacttijd, licht antibacterieel.",
        voordeel="Substantiviteit, vaak met tin gecombineerd.", nadeel="Duurder, specifieke smaak."),
    lid("Tinfluoride (SnF₂)", S_TPC, B_TPC, "Ionisch fluoride met tin(II).", "Tin is antibacterieel, sluit tubuli en vormt een beschermlaag tegen erosie.",
        voordeel="Anti-plaque/gingivitis, desensibiliserend, anti-erosie.", nadeel="Instabiel zonder goede formulering, verkleuring, metaalsmaak."),
], paren=[
    verschil("Natriumfluoride (NaF)", "Natriummonofluorfosfaat (MFP)", "NaF is meteen ionisch maar verdraagt geen calciumschuurmiddel; MFP verdraagt calcium, maar het fluoride moet eerst enzymatisch vrijkomen."),
    verschil("Natriumfluoride (NaF)", "Tinfluoride (SnF₂)", "Beide ionisch en even anticariës bij gelijke ppm; alleen SnF₂ heeft via het tin een antibacterieel, desensibiliserend en anti-erosie-effect, ten koste van stabiliteit, smaak en verkleuring."),
], mc_=[
    mc("fam:fluoridezouten.mc1",
       "Waarom mag natriumfluoride niet gecombineerd worden met calciumcarbonaat als schuurmiddel?",
       "Calcium bindt het fluoride al in de tube, zodat er geen vrij fluoride overblijft.",
       [("Calciumcarbonaat is te abrasief voor een fluoridetandpasta en verhoogt de RDA boven 250.", "Het probleem is chemisch (binding van F aan Ca), niet de abrasiviteit."),
        ("Natriumfluoride wordt pas door fosfatasen in de biofilm geactiveerd.", "Dat geldt voor MFP, niet voor NaF."),
        ("Calcium versterkt het antibacteriële effect van natriumfluoride te sterk.", "NaF heeft geen relevant antibacterieel effect, en calcium versterkt niets."),
        ("De combinatie geeft een metaalsmaak en verkleuring.", "Dat zijn nadelen van tinfluoride.")],
       S_TPC, B_TPC, ["fluoride-tandpasta"]),
    mc("fam:fluoridezouten.mc2",
       "Welk fluoridezout is compatibel met een calciumhoudend schuurmiddel?",
       "Natriummonofluorfosfaat",
       [("Natriumfluoride", "Ionisch fluoride wordt door calcium gebonden."),
        ("Tinfluoride", "Ook ionisch; tin en calcium binden het fluoride."),
        ("Aminefluoride", "Ook ionisch; vereist silica."),
        ("Calciumfluoride", "Dat is geen tandpastazout maar het reservoir dat na hoge toepassingen op het glazuur ontstaat.")],
       S_TPC, B_TPC, ["fluoride-tandpasta"]),
    mc("fam:fluoridezouten.mc3",
       "Een tandpasta met tinfluoride heeft voordelen boven natriumfluoride. Welk voordeel hoort daar NIET bij?",
       "Een groter anticariëseffect bij gelijke ppm",
       [("Een remmend effect op plaque en gingivitis", "Dat is een echt voordeel: tin is antibacterieel."),
        ("Het afsluiten van open dentinetubuli bij gevoelige tandhalzen", "Dat is een echt voordeel: de tinrijke afzetting sluit de tubuli."),
        ("Een tinrijke laag die erosief weefselverlies beperkt", "Dat is een echt voordeel bij erosie."),
        ("Een bijkomende anti-biofilmwerking van het tin", "Dat is een echt voordeel; het tin, niet het fluoride, is antibacterieel.")],
       S_TPC, B_TPC, ["fluoride-tandpasta"]),
])

fam("fluoridevormen", "Welke fluoridevorm?", S_LAD, B_LAD, ["fluoride-hoog"], [
    lid("Fluoridetandpasta", S_LAD, B_LAD, "1000–1450 ppm, thuis 2× per dag; 5000 ppm op voorschrift.", "Lage dosis, vaak: verstoort tegelijk de biofilm en levert fluoride."),
    lid("NaF-spoeling", "pm7-mondspoelingen-met-natriumfluoride", "H7 · Mondspoelingen met natriumfluoride",
        "0,05% (225 ppm) dagelijks of 0,2% (900 ppm) wekelijks.", "Vanaf 6 jaar, bij verhoogd risico (beugel); naast tandpasta meestal niet nodig."),
    lid("Fluoridegel", "pm7-fluoridelak-fluoridegel", "H7 · Fluoridelak (vernis) en fluoridegel", "5000–12.300 ppm (APF, lage pH).", "Snelle CaF₂-vorming; wekelijks thuis of in een lepel; vanaf 6 jaar."),
    lid("Fluoridelak (vernis)", "pm7-fluoridelak-fluoridegel", "H7 · Fluoridelak (vernis) en fluoridegel", "22.600 ppm NaF in een harsmatrix.",
        "Door de tandarts op droge tanden; blijft lang op het oppervlak; ook bij kleuters, 2–4× per jaar."),
    lid("Zilverdiaminefluoride (SDF)", "pm7-zilverdiaminefluoride", "H7 · Zilverdiaminefluoride (SDF)", "38%, ± 44.800 ppm.",
        "Arresteert dentine- en wortelcariës; zwarte verkleuring; noodoplossing."),
], mc_=[
    mc("fam:fluoridevormen.mc1",
       "Welke fluoridetoepassing met hoge concentratie mag volgens EAPD ook bij een kleuter met verhoogd risico?",
       "Fluoridelak",
       [("Fluoridegel", "Gel pas vanaf 6 jaar, niet bij kleuters (inslikken)."),
        ("NaF-spoeling 0,2% wekelijks", "Spoelen pas vanaf 6 jaar: het kind moet kunnen spoelen en uitspuwen."),
        ("Tandpasta 5000 ppm dagelijks", "Bedoeld voor hoog risico bij oudere patiënten, beugel, droge mond, wortelcariës."),
        ("Fluoridetabletten om door te slikken", "Tabletten worden niet meer aangeraden en zouden gezogen moeten worden.")],
       S_EX, B_EX, ["fluoride-hoog", "fluoride-advies"]),
    mc("fam:fluoridevormen.mc2",
       "Wat geef je de patiënt mee als instructie na het aanbrengen van een fluoridelak?",
       "Ongeveer 2 uur niet eten, niet poetsen en niet spoelen",
       [("Meteen grondig poetsen om de overtollige lak te verwijderen", "Dan verdwijnt de lak die het reservoir moet vormen."),
        ("Spoelen met water en daarna een CHX-spoeling gebruiken", "Spoelen verwijdert de lak; dat staat niet in het protocol."),
        ("Een melkdrank nemen om inslikken te neutraliseren", "Melk is de eerste hulp bij een te hoge ingeslikte dosis, geen nazorg na lak."),
        ("Niets bijzonders, want lak hecht onmiddellijk definitief", "Lak lost langzaam op; de eerste uren zijn bepalend.")],
       "pm7-fluoridelak-fluoridegel", "H7 · Fluoridelak (vernis) en fluoridegel", ["fluoride-hoog"]),
])

fam("wit-letsel", "Milde fluorose, MIH of witte-vlekletsel?", S_WIT, B_WIT, ["wit-differentiaal"], [
    lid("Milde fluorose", S_WIT, B_WIT, "Hypomineralisatie door te veel ingeslikt fluoride tijdens de glazuurvorming.",
        "Symmetrisch, vaak op alle tanden; fijne witte lijntjes langs de perikymata; glad en hard."),
    lid("MIH (kaasmolaren)", S_WIT, B_WIT, "Ontwikkelingsdefect met onbekende, multifactoriële oorzaak.",
        "Asymmetrisch, eerste blijvende molaren ± incisieven; scherp afgelijnd wit tot geelbruin; kan afbrokkelen, gevoelig."),
    lid("Witte-vlekletsel (cariës)", S_WIT, B_WIT, "Demineralisatie door zuur uit de biofilm na de doorbraak.",
        "Waar plaque blijft (tandhals, rond brackets, approximaal); actief krijtwit en mat, inactief glanzend; volgt de tandvleesrand."),
], paren=[verschil("Milde fluorose", "Witte-vlekletsel (cariës)", "Fluorose is pre-eruptief, symmetrisch en glad; een witte vlek ontstaat na de doorbraak waar plaque blijft en is mat en ruw als ze actief is.")],
 mc_=[
    mc("fam:wit-letsel.mc1",
       "Sam (15) heeft fijne horizontale witte lijntjes op al zijn tanden, symmetrisch, ook waar nooit een bracket zat en al vóór de beugel. Wat is de meest waarschijnlijke diagnose?",
       "Milde fluorose",
       [("Witte-vlekletsels door plaque rond de brackets", "Die liggen waar plaque blijft, niet symmetrisch op alle tanden, en ontstonden niet vóór de beugel."),
        ("MIH", "MIH is asymmetrisch en scherp afgelijnd, vooral op de eerste molaren en incisieven."),
        ("Erosie door zure dranken", "Erosie geeft glad, glanzend weefselverlies, geen witte lijntjes."),
        ("Ernstige fluorose (TF 7–9)", "Dan is er glazuurverlies; fijne lijntjes passen bij TF 1–2.")],
       S_WIT, B_WIT, ["wit-differentiaal", "fluorose"]),
    mc("fam:wit-letsel.mc2",
       "Welk kenmerk pleit het sterkst voor MIH en tegen fluorose?",
       "Asymmetrische, scherp afgelijnde geelbruine vlekken op de eerste blijvende molaren",
       [("Een symmetrisch patroon op homologe tanden", "Symmetrie past bij fluorose."),
        ("Fijne witte lijntjes langs de perikymata", "Dat is het typische beeld van milde fluorose."),
        ("Sneeuwkapjes op de knobbels", "Snow-capping hoort bij TF 1–2."),
        ("Een glad en hard oppervlak", "Fluorotisch glazuur is aan het oppervlak glad en hard; MIH kan afbrokkelen.")],
       S_WIT, B_WIT, ["wit-differentiaal"]),
])

fam("hypo", "Hypomineralisatie of hypoplasie?", "pm7-hypomineralisatie-is-geen-hypoplasie", "H7 · Hypomineralisatie is geen hypoplasie", ["fluorose"], [
    lid("Hypomineralisatie", "pm7-hypomineralisatie-is-geen-hypoplasie", "H7 · Hypomineralisatie is geen hypoplasie",
        "Normale glazuurstructuur en dikte, maar een lager mineraalgehalte.", "Fluorose en MIH; een kwalitatief defect."),
    lid("Hypoplasie", "pm7-hypomineralisatie-is-geen-hypoplasie", "H7 · Hypomineralisatie is geen hypoplasie",
        "Tekort aan celgroei tijdens de ontwikkeling: te weinig glazuur.", "Kwantitatief defect (bv. amelogenesis imperfecta); fluoride veroorzaakt dit in de mens niet."),
], mc_=[
    mc("fam:hypo.mc1",
       "Wat voor defect is tandfluorose?",
       "Een hypomineralisatie: normale dikte, lager mineraalgehalte",
       [("Een hypoplasie: te weinig glazuur door een tekort aan celgroei", "Fluoride veroorzaakt in de mens geen hypoplasie."),
        ("Een post-eruptieve demineralisatie door biofilmzuren", "Dat is een witte vlek (cariës)."),
        ("Een chemisch oplossen van het glazuur door extrinsiek zuur", "Dat is erosie."),
        ("Een volledig fluorapatietglazuur dat extra zuurbestendig is", "Fluorose geeft poreus glazuur en geen cariësbescherming.")],
       "pm7-hypomineralisatie-is-geen-hypoplasie", "H7 · Hypomineralisatie is geen hypoplasie", ["fluorose"]),
])

fam("fluoridetoxiciteit", "Acute of chronische toxiciteit?", "pm7-acute-toxiciteit", "H7 · Acute toxiciteit", ["fluoride-toxiciteit"], [
    lid("Acute toxiciteit", "pm7-acute-toxiciteit", "H7 · Acute toxiciteit", "Eenmalige inname vanaf ± 5 mg F/kg (waarschijnlijk toxische dosis).",
        "HF in de maag (buikpijn, braken), hypocalciëmie (tetanie, convulsies, hartritmestoornissen); eerste hulp: melk."),
    lid("Tandfluorose", S_FL, B_FL, "Chronische overmatige inname tijdens de glazuurvorming.", "Hypomineralisatie; esthetisch storend vanaf ± 0,1 mg/kg/dag."),
    lid("Skeletfluorose", "pm7-chronische-toxiciteit-skeletfluorose", "H7 · Chronische toxiciteit: skeletfluorose",
        "Jarenlange cumulatieve inname (± 10–20 mg/dag gedurende 10–20 jaar).", "Botvervormingen; hoger risico bij ondervoeding en calciumtekort."),
], mc_=[
    mc("fam:fluoridetoxiciteit.mc1",
       "Waardoor ontstaan de systemische symptomen (tetanie, convulsies, hartritmestoornissen) bij een acute fluoride-intoxicatie?",
       "Fluoride bindt calcium in het bloed: hypocalciëmie.",
       [("Fluoride vormt waterstoffluoride in de maag.", "HF verklaart de maagklachten (buikpijn, braken), niet de systemische symptomen."),
        ("Fluoride stapelt zich op in het bot en vervormt het.", "Dat is skeletfluorose, een chronisch effect."),
        ("Fluoride verstoort de maturatie van het glazuur.", "Dat is het mechanisme van tandfluorose."),
        ("Fluoride remt enolase in de lichaamscellen.", "Enolaseremming wordt besproken voor bacteriën, niet als oorzaak van deze symptomen.")],
       "pm7-acute-toxiciteit", "H7 · Acute toxiciteit", ["fluoride-toxiciteit"]),
])

# ---------------- misvattingen ----------------
mis("fluor-fluoride", "Fluor en fluoride zijn hetzelfde.",
    "Fluor (F₂) is het extreem reactieve element dat in de natuur nooit vrij voorkomt; fluoride (F⁻) is het ion, altijd in een verbinding, waarmee we werken.",
    "Fluor ≠ fluoride.", "pm7-wat-is-fluoride-hoeveel", "H7 · Wat is fluoride? Hoeveel is 1450 ppm?", ["fluoride-werking"])
mis("armour", "Fluoride vormt een zuurbestendige laag fluorapatiet rond de tand, als een harnas.",
    "Er wordt veel te weinig fluorapatiet gevormd voor een beschermende laag; de bescherming zit in het proces: fluoride moet in het vocht rond de kristallen zijn op het moment van de zuuraanval.",
    "Lokaal, laag, vaak.", S_AR, B_AR, ["armour-mythe"])
mis("meer-in-glazuur", "Hoe meer fluoride er in het glazuur ingebouwd is, hoe beter de tand beschermd is.",
    "Ingebouwd fluoride beschermt weinig: kinderen uit gebieden met < 0,2 en ± 1 ppm hebben bijna evenveel fluoride in hun glazuur, en ernstige fluorose (veel fluoride in het glazuur) geeft geen cariësbescherming.",
    "Zelfs aan het oppervlak is maar 5–10% van de OH⁻ vervangen; voor zuurbestendig mineraal is ± 60% nodig.",
    "pm7-meer-fluoride-glazuur-beter", "H7 · Meer fluoride in het glazuur = beter beschermd? Nee.", ["armour-mythe"], spiegelVan=["mis:armour"])
mis("fluoride-neutraliseert", "Fluoride neutraliseert het zuur en brengt de pH terug naar 7.",
    "Fluoride neutraliseert het zuur niet; het remt het oplossen en is een bouwsteen die klaarligt voor het herstel.",
    "Buffering is de taak van speeksel (bicarbonaat).", S_KP, B_KP, ["fluoride-werking"])
mis("fluoride-doodt-bacterien", "Fluoride beschermt vooral omdat het de cariësbacteriën doodt.",
    "In de mond is het antibacteriële effect klein; het cariëswerende effect is vooral fysisch-chemisch (minder oplossen, sneller herstel). Alleen bij tinfluoride werkt het tin antibacterieel.",
    "In het lab remt fluoride enolase, maar alleen bij hoge concentraties.", "pm7-doodt-fluoride-bacterien", "H7 · Doodt fluoride bacteriën?", ["fluoride-antibacterieel"])
mis("tabletten-inbouw", "Fluoridetabletten zijn zinvol omdat het fluoride via het bloed in de tanden ingebouwd wordt.",
    "Het effect van fluoride is altijd lokaal; ingeslikt fluoride werkt pas als het via speeksel weer rond de tand komt, in te lage concentratie. Het systemische deel geeft wel fluoroserisico.",
    "Daarom worden tabletten niet meer aangeraden; als je ze geeft, laat je ze zuigen of kauwen.",
    "pm7-effect-is-lokaal", "H7 · Het effect is lokaal (post-eruptief)", ["fluoride-lokaal"])
mis("een-lak-per-jaar", "Eén hoge dosis fluoride per jaar volstaat om de tanden het hele jaar te beschermen.",
    "Het reservoir (CaF₂, speeksel, mucosa) raakt snel uitgeput; fluoride moet constant aanwezig zijn op het moment van de aanval.",
    "Daarom krijgt Maria lak om de 2–3 maanden naast dagelijks 5000 ppm.",
    "pm7-fluoridevoorschrift-maria", "H7 · Het fluoridevoorschrift van Maria", ["caf2-reservoir"])
mis("fluoride-erosie", "Wie met fluoridetandpasta poetst, is ook tegen erosie goed beschermd.",
    "Onder pH ± 4,5 is de vloeistof ook onderverzadigd voor fluorapatiet; fluoride alleen voorkomt erosie niet. Minder zuur en tinfluoride helpen wel.",
    "Citroenwater (pH ± 3) ligt ver onder de erosiedrempel.", "pm7-waarom-helpt-fluoride-noor", "H7 · Waarom helpt fluoride Noor niet?", ["fluoride-erosie", "oplosbaarheidsdiagram"])
mis("sdf-alles", "Zilverdiaminefluoride is een standaardbehandeling voor elke caviteit, zonder nadelen.",
    "SDF is een noodoplossing om dentine- en wortelcariës te arresteren bij wie niet behandelbaar is in de stoel; het geeft zwarte verkleuring, dus altijd informeren en toestemming vragen.",
    "Zilver antimicrobieel, fluoride mineralisatie, hoge pH remt collagenasen.",
    "pm7-zilverdiaminefluoride", "H7 · Zilverdiaminefluoride (SDF)", ["sdf"])
mis("belgie-water", "Het leidingwater in België is gefluorideerd.",
    "België fluorideert het leidingwater niet.",
    "Houd daar rekening mee bij het tellen van alle bronnen.", "pm7-waterfluoridering", "H7 · Waterfluoridering", ["waterfluoridering"])
mis("moedermelk-fluoride", "Moedermelk bevat veel fluoride, zeker als de moeder zelf fluorose heeft.",
    "Moedermelk bevat zeer weinig fluoride (plasmafluoride gaat slecht over); het risico voor de baby komt van poedermelk met fluoriderijk water.",
    "Gebruik water dat geschikt is voor zuigelingen.", S_BR, B_BR, ["fluoride-bronnen"])
mis("melk-verhoogt-opname", "Melk drinken samen met fluoride verhoogt de opname.",
    "Melk en calcium verminderen de opname met 60–90%; een lege maag geeft een hogere opname. Daarom is melk de eerste hulp bij inslikken.",
    "Calcium bindt fluoride.", S_MET, B_MET, ["fluoride-metabolisme"])
mis("homeostase-fluoride", "Het lichaam regelt de fluoridespiegel in het bloed, zoals bij calcium.",
    "Er is geen thermostaat: de bloedspiegel volgt de inname.",
    "Ook in de mond is er geen homeostatische regeling; regelmaat is belangrijk.", S_MET, B_MET, ["fluoride-metabolisme"])
mis("fluorose-volwassene", "Een volwassene die te veel fluoridetandpasta gebruikt, kan tandfluorose krijgen.",
    "Fluorose ontstaat alleen tijdens de glazuurvorming (± 0–8 jaar); een doorgebroken tand krijgt geen fluorose meer.",
    "Alleen de bouwwerf loopt risico.", S_FL, B_FL, ["fluorose"])
mis("fluorose-drempel", "Onder 1 ppm fluoride in het drinkwater komt geen fluorose voor.",
    "Fluorose komt ook voor onder 1 ppm; er is geen veilige drempel: de fluorosescore stijgt lineair met de inname.",
    "'Niet van volksgezondheidsbelang' betekent niet 'geen fluorose'.", "pm7-dosis-fluorose", "H7 · Dosis en fluorose", ["fluorose"])
mis("fluorose-hypoplasie", "Fluorose is een hypoplasie: er wordt te weinig glazuur aangemaakt.",
    "Fluorose is een hypomineralisatie: normale dikte, lager mineraalgehalte. Fluoride veroorzaakt in de mens geen hypoplasie.",
    "Te veel fluoride verstoort vooral de maturatie.", "pm7-hypomineralisatie-is-geen-hypoplasie", "H7 · Hypomineralisatie is geen hypoplasie", ["fluorose"])
mis("krijtwit-ergst", "Een volledig krijtwitte tand zonder putjes is de ernstigste vorm van fluorose.",
    "Volledig krijtwit zonder putjes is matig (TF 4); het ernstigste is het afbrokkelen van glazuur (TF 7–9).",
    "Lijnen → wolkjes → krijtwit → putjes → afbrokkelen.", S_TF, B_TF, ["fluorose"])
mis("verkleuring-ernst", "Hoe donkerder de verkleuring bij fluorose, hoe ernstiger de fluorose.",
    "Verkleuring is geen maat voor de ernst: poreus glazuur neemt makkelijk kleurstoffen op uit koffie en thee.",
    "Donkere verkleuring is niet automatisch een teken van hogere ernst.", "pm7-klinisch-beeld", "H7 · Klinisch beeld", ["fluorose"])
mis("pitting-ontwikkeling", "De putjes bij matige fluorose ontstaan tijdens de glazuurvorming.",
    "Pitting is post-eruptief: stukjes poreus glazuur breken af door kauwen, attritie en abrasie.",
    "Daardoor lijkt het beeld na de doorbraak ernstiger.", "pm7-klinisch-beeld", "H7 · Klinisch beeld", ["fluorose"])
mis("braken-opwekken", "Bij een kind dat fluoridetandpasta heeft opgegeten, wek je best braken op.",
    "Geen braken opwekken: geef melk of iets anders met calcium en observeer (< 5 mg/kg), en bel het Antigifcentrum.",
    "Calcium bindt het fluoride in de maag.", S_ACU, B_ACU, ["fluoride-toxiciteit"])
mis("halve-tube-spoed", "Een kind van 15 kg dat een halve tube kindertandpasta (1000 ppm) opeet, moet meteen naar de spoed.",
    "25 g × 1 mg/g = 25 mg; 25 mg / 15 kg ≈ 1,7 mg/kg, onder 5 mg/kg: melk geven en enkele uren observeren.",
    "Ziekenhuis vanaf 5 mg/kg, spoed vanaf 15 mg/kg.", S_ACU, B_ACU, ["fluoride-toxiciteit"])
mis("rijstkorrel-gevaarlijk", "Peuters krijgen maar een rijstkorrel tandpasta omdat 1000 ppm op zich gevaarlijk is.",
    "De kleine hoeveelheid is er vanwege het fluorosevenster (jonge kinderen slikken veel in), niet omdat 1000 ppm gevaarlijk is.",
    "Zo krijg je het preventieve effect zonder fluoroserisico.", S_EA, B_EA, ["fluoride-advies"])
mis("500ppm-peuter", "Voor jonge kinderen is een tandpasta van 500 ppm het huidige advies.",
    "Volgens EAPD 2019 krijgen kinderen vanaf de eerste tand 1000 ppm, in een kleine hoeveelheid (rijstkorrel, vanaf 2 jaar een erwt).",
    "Het vroegere advies van 500 ppm is veranderd.", S_EA, B_EA, ["fluoride-advies"])
mis("tabletten-zwangerschap", "Fluoridetabletten tijdens de zwangerschap voorkomen cariës bij het kind.",
    "Er is geen bewijs dat supplementen bij de moeder cariës bij het kind voorkomen (Cochrane 2017).",
    "Fluoride werkt lokaal na de doorbraak.", "pm7-tabletten-zout-melk", "H7 · Tabletten, zout en melk?", ["fluoride-lokaal"])
mis("caries-fluoridetekort", "Cariës is in de eerste plaats een fluoridetekort.",
    "Cariës is biofilm + suiker + tijd; fluoride remt het proces, maar minder suiker en goed poetsen blijven de basis.",
    "Eerste van de vijf principes voor elk fluorideadvies.", "pm7-vijf-principes-voor-elk", "H7 · Vijf principes voor elk fluorideadvies", ["fluoride-advies", "multifactorieel"])
mis("iq-tandpasta", "Studies tonen dat fluoridetandpasta bij kinderen het IQ verlaagt.",
    "Het verband in observationele studies zit bij hoge blootstelling via drinkwater (boven 1,5 mg/L); een rijstkorrel of erwt is een veel lagere dosis, en fluoride werkt lokaal.",
    "Correlatie is geen causaliteit; confounding in gebieden met veel fluoride in het grondwater.",
    "pm7-fluoride-iq", "H7 · Fluoride en IQ", ["fluoride-debat"])
mis("water-effect-vandaag", "De Cochrane-cijfers (± 35% minder dmft) tonen dat waterfluoridering vandaag even sterk werkt als vroeger.",
    "Die cijfers gelden voor historische populaties: > 97% van de studies had een hoog risico op bias en dateerde van vóór de fluoridetandpasta; over het effect vandaag is de evidentie onvoldoende.",
    "Kritisch lezen van systematische reviews.", "pm7-waterfluoridering", "H7 · Waterfluoridering", ["waterfluoridering", "fluoride-evidentie"])
mis("glasionomeer-preventie", "Vulmaterialen die fluoride afgeven, zoals glasionomeer, geven een sterke cariëspreventie.",
    "Fluoride-afgevende vulmaterialen hebben een klinisch beperkt effect (Cury e.a., 2016).",
    "Dagelijkse lage fluoride in de mond is wat telt.", S_LAD, B_LAD, ["fluoride-hoog"])
mis("meer-ppm-dan-telt", "Het totale ppm op de verpakking zegt precies hoeveel fluoride biobeschikbaar is.",
    "Het gaat om het oplosbare fluoride: een pasta van 1500 ppm MFP/calciumcarbonaat heeft vaak evenveel oplosbaar fluoride als 1100 ppm NaF/silica.",
    "De plasmapiek en het effect volgen het oplosbare fluoride.", "pm7-wanneer-wordt-esthetisch-storend", "H7 · Wanneer wordt het esthetisch storend?", ["fluoride-tandpasta"])

# ---------------- stellingen ----------------
stel("ppm-mg", "Een tandpasta van 1450 ppm bevat 1,45 mg fluoride per gram.", True,
     "1 ppm = 1 mg per kg of liter.", "pm7-wat-is-fluoride-hoeveel", "H7 · Wat is fluoride? Hoeveel is 1450 ppm?", ["fluoride-werking"])
stel("carbonaat-zwak", "Carbonaat in het glazuurkristal is een 'zwakke steen' waardoor het kristal sneller oplost; fluoride dat OH⁻ vervangt, is een 'sterke steen'.", True,
     "Glazuur is een gecarbonateerde, fluoridehoudende hydroxyapatiet.", "pm7-glazuur-muur-met-vervangbare", "H7 · Het glazuur: een muur met vervangbare bakstenen", ["fluoride-werking"])
stel("protonering", "Onder de kritische pH worden fosfaat- en hydroxylionen geprotoneerd, waardoor de vloeistof onderverzadigd raakt en het kristal oplost.", True,
     "De drijvende kracht is de mate van onderverzadiging.", "pm7-waarom-lost-apatiet-zuur", "H7 · Waarom lost apatiet op in zuur?", ["fluoride-werking"])
stel("cariëszone-fap", "Tussen pH ± 5,5 en ± 4,5 lost hydroxyapatiet op, maar kan fluorapatiet neerslaan.", True,
     "In de cariëszone helpt fluoride.", S_OD, B_OD, ["oplosbaarheidsdiagram"])
stel("erosiezone", "Onder pH ± 4,5 lost ook fluorapatiet op.", True, "In de erosiezone helpt fluoride weinig.", S_OD, B_OD, ["oplosbaarheidsdiagram", "fluoride-erosie"])
stel("kritische-ph-verschuift", "Met fluoride in de vloeistof verschuift de kritische pH in de praktijk van ± 5,5 naar ± 4,5.", True,
     "Meer weerstand tegen oplossen.", S_OD, B_OD, ["oplosbaarheidsdiagram"])
stel("laag-opgelost-beter", "Kleine hoeveelheden fluoride in oplossing zijn effectiever dan hoge ingebouwde fluoride in het kristal.", True,
     "Kern van het juiste beeld.", "pm7-demineralisatie-remmen-remineralisatie-versnellen", "H7 · Demineralisatie remmen en remineralisatie versnellen", ["fluoride-werking", "armour-mythe"])
stel("arrested-glanzend", "Een gestopt letsel heeft een glanzend, hard oppervlak omdat fluoride zich vooral in de oppervlaktelaag concentreert.", True,
     "De subsurface blijft lager gemineraliseerd.", "pm7-demineralisatie-remmen-remineralisatie-versnellen", "H7 · Demineralisatie remmen en remineralisatie versnellen", ["fluoride-werking"])
stel("hockeystick", "Fluoride in het glazuur toont een steile stijging in de buitenste ± 100 µm: het hockeystickprofiel.", True,
     "Het profiel ontstaat al vóór de doorbraak.", "pm7-waar-zit-fluoride-tand", "H7 · Waar zit het fluoride in de tand?", ["armour-mythe"])
stel("enolase", "Fluoride remt in het lab bij hoge concentraties het bacteriële glycolyse-enzym enolase en zo de zuurproductie.", True,
     "In de mond is dat effect klein.", "pm7-doodt-fluoride-bacterien", "H7 · Doodt fluoride bacteriën?", ["fluoride-antibacterieel"])
stel("naf-antibacterieel", "Natriumfluoride heeft in de mond een duidelijk antibacterieel effect, net als tinfluoride.", False,
     "Natriumfluoride niet; bij tinfluoride is het tin antibacterieel.", "pm7-doodt-fluoride-bacterien", "H7 · Doodt fluoride bacteriën?", ["fluoride-antibacterieel"])
stel("systemisch-didactisch", "Het onderscheid tussen systemisch en topisch fluoride is didactisch, niet biologisch.", True,
     "Ook ingeslikt fluoride werkt pas als het rond de tand komt.", "pm7-effect-is-lokaal", "H7 · Het effect is lokaal (post-eruptief)", ["fluoride-lokaal"])
stel("biofilm-reservoir", "Mucosa en plaque adsorberen fluoride en geven het traag vrij; in de biofilm meet men tot meer dan 10 uur later hogere concentraties.", True,
     "Daarom uitspuwen en niet naspoelen.", "pm7-reservoirs-retentie", "H7 · Reservoirs en retentie", ["caf2-reservoir"])
stel("poetsen-voor-eten", "Theoretisch is eerst poetsen en dan eten het best, omdat er dan fluoride in de mond is tijdens de zuuraanval.", True,
     "Zie ook H8.", "pm7-reservoirs-retentie", "H7 · Reservoirs en retentie", ["fluoride-lokaal", "poetsen-voor-na-eten"])
stel("caf2-meer", "Er vormt zich meer CaF₂-achtig mineraal bij een hogere fluorideconcentratie, een langere contacttijd en een lagere pH.", True,
     "Bv. APF-gel (pH ± 3,5).", S_CAF, B_CAF, ["caf2-reservoir"])
stel("caf2-zuur", "Bij een zuurprikkel lost meer CaF₂ op, zodat extra fluoride vrijkomt precies op het risicomoment.", True,
     "Speeksel is onderverzadigd voor CaF₂; fosfaat en eiwitten stabiliseren het.", S_CAF, B_CAF, ["caf2-reservoir"])
stel("lak-preventieve-fractie", "Fluoridelak geeft in het blijvend gebit de hoogste preventieve fractie van de topische fluoriden (± 43%).", True,
     "Tandpasta ± 24%, spoeling ± 27%, gel ± 28%.", "pm7-hoeveel-caries-voorkomt-topisch", "H7 · Hoeveel cariës voorkomt topisch fluoride?", ["fluoride-evidentie"])
stel("topisch-onafhankelijk-water", "Topische fluoriden werken ongeacht het fluoride in het drinkwater.", True,
     "Vergelijkbaar effect in gefluorideerde en niet-gefluorideerde gebieden.", "pm7-hoeveel-caries-voorkomt-topisch", "H7 · Hoeveel cariës voorkomt topisch fluoride?", ["fluoride-evidentie"])
stel("water-fluorose-48", "Bij 1 ppm waterfluoridering is de geschatte fluoroseprevalentie ± 48% (alle graden), waarvan ± 12,5% esthetisch storend.", True,
     "York-review: meer fluorose dan gedacht.", "pm7-waterfluoridering", "H7 · Waterfluoridering", ["waterfluoridering", "fluorose"])
stel("tandpasta-hoeksteen", "Fluoridetandpasta is de meest rationele vorm van fluoridetoediening omdat de biofilm tegelijk mechanisch verstoord wordt.", True,
     "Het fluoride moet chemisch oplosbaar (biobeschikbaar) zijn.", "pm7-fluoridetandpasta-als-hoeksteen-kritische", "H7 · Fluoridetandpasta als hoeksteen", ["fluoride-tandpasta"])
stel("wortel-kritische-ph", "Het worteloppervlak heeft een hogere kritische pH (± 6,2–6,7) dan glazuur en demineraliseert dus sneller.", True,
     "Daarom krijgt Maria meer cariës.", "pm7-fluoridevoorschrift-maria", "H7 · Het fluoridevoorschrift van Maria", ["wortelcaries"])
stel("standaard-wortelcaries", "Standaardtandpasta en suikerbeperking volstaan vaak, zelfs voor wortelcariës; extra fluoride bij hyposalivatie of als de controle faalt.", True,
     "Doel: meer orale beschikbaarheid om het speekseltekort te compenseren.", "pm7-wanneer-is-meer-fluoride", "H7 · Wanneer is meer fluoride aangewezen?", ["fluoride-hoog", "wortelcaries"])
stel("vichy", "Mineraalwater met meer dan 1,5 mg/L fluoride moet vermelden dat het niet geschikt is voor regelmatig gebruik door zuigelingen en kinderen jonger dan 7 jaar.", True,
     "Bv. Vichy Célestins (5–7 mg/L).", S_BR, B_BR, ["fluoride-bronnen"])
stel("thee-fluoride", "Thee is een rijke fluoridebron.", True, "Typisch 0,5–4 mg/L in het kopje.", S_BR, B_BR, ["fluoride-bronnen"])
stel("halo", "Dranken uit regio's met meer fluoride in het water verhogen ongemerkt de totale inname (halo-effect).", True,
     "Vooral in gebieden met weinig fluoride in het water.", S_BR, B_BR, ["fluoride-bronnen"])
stel("inslikken-leeftijd", "Jonge kinderen slikken ongeveer de helft van hun tandpasta in op 2 jaar en een kwart op 6 jaar.", True,
     "Daarom de kleine hoeveelheid.", S_BR, B_BR, ["fluoride-bronnen", "fluoride-advies"])
stel("zuigeling-90", "Zuigelingen houden tot ± 90% van het opgenomen fluoride vast, volwassenen ± 50%.", True,
     "Vooral in bot en tanden in ontwikkeling.", S_MET, B_MET, ["fluoride-metabolisme"])
stel("zure-urine", "Zure urine geeft meer terugopname van fluoride in de nier.", True, "HF passeert makkelijker.", S_MET, B_MET, ["fluoride-metabolisme"])
stel("incisieven-15-30", "De bovenste centrale incisieven zijn het meest kwetsbaar voor fluorose tussen 15 en 30 maanden.", True,
     "Het zichtbare risico is daar het hoogst.", S_FL, B_FL, ["fluorose"])
stel("maturatie", "Te veel fluoride verstoort vooral de maturatiefase van de glazuurvorming.", True,
     "Eiwitten blijven achter, er komt minder mineraal.", "pm7-wat-doet-fluoride-met", "H7 · Wat doet fluoride met de ameloblasten?", ["fluorose"])
stel("striae-retzius", "De mildste fluorose is een toegenomen porositeit langs de striae van Retzius, onder een goed gemineraliseerd oppervlak.", True,
     "Sub-oppervlakkige hypomineralisatie.", "pm7-histologie", "H7 · Histologie", ["fluorose"])
stel("tf-ordinaal", "De TF-index is een ordinale schaal met tien categorieën (0–9) die de kliniek koppelt aan de histopathologie.", True,
     "Ken de drie groepen: mild, matig, ernstig.", S_TF, B_TF, ["fluorose"])
stel("heterogeen-patroon", "Wisselende blootstelling tijdens de tandontwikkeling, bv. door te verhuizen, geeft een heterogeen fluorosepatroon in de mond.", True,
     "Alleen de tanden die toen in vorming waren.", "pm7-fluorose-vlaanderen-patronen", "H7 · Fluorose in Vlaanderen en patronen", ["fluorose"])
stel("tweede-molaren", "Later doorbrekende tanden tonen vaak meer fluorose door het botreservoir.", True,
     "Tweede molaren > eerste molaren.", "pm7-dosis-fluorose", "H7 · Dosis en fluorose", ["fluorose"])
stel("richtwaarde-bruikbaar", "De richtwaarde van 0,05–0,07 mg/kg/dag is in de praktijk goed bruikbaar om fluoride te doseren.", False,
     "Ze is in de praktijk niet bruikbaar: niet op gewicht gedoseerd, onzeker ingeslikt deel, effect pas jaren later zichtbaar.",
     "pm7-dosis-fluorose", "H7 · Dosis en fluorose", ["fluorose"])
stel("storend-01", "Esthetisch storende fluorose ontstaat waarschijnlijk boven ± 0,1 mg F/kg/dag tijdens de glazuurvorming.", True,
     "Bv. 2 jaar, 12 kg: ± 1,2 mg/dag.", "pm7-wanneer-wordt-esthetisch-storend", "H7 · Wanneer wordt het esthetisch storend?", ["fluorose"])
stel("skelet-ondervoeding", "Skeletfluorose komt vaker voor bij ondervoeding en calciumtekort.", True,
     "Na jarenlange cumulatieve blootstelling.", "pm7-chronische-toxiciteit-skeletfluorose", "H7 · Chronische toxiciteit: skeletfluorose", ["fluoride-toxiciteit"])
stel("nuchter", "Bij een acute inname is het risico hoger als het kind nuchter is.", True,
     "Snellere absorptie in de maag.", "pm7-acute-toxiciteit", "H7 · Acute toxiciteit", ["fluoride-toxiciteit"])
stel("15mg-spoed", "Vanaf 15 mg F/kg is het spoed: onmiddellijk naar het ziekenhuis voor bewaking en intraveneus calcium.", True,
     "Tussen 5 en 15: melk en ziekenhuis voor observatie.", S_ACU, B_ACU, ["fluoride-toxiciteit"])
stel("hoog-risico-2-6", "Bij hoog cariësrisico mag tussen 2 en 6 jaar ook meer dan 1000 ppm, met dezelfde kleine hoeveelheid.", True,
     "EAPD 2019; verdedigbaar bij Lucas.", S_EA, B_EA, ["fluoride-advies"])
stel("spoeling-6jaar", "Fluoridespoelingen worden pas vanaf 6 jaar aangeraden.", True,
     "Het kind moet kunnen spoelen en uitspuwen.", "pm7-mondspoelingen-met-natriumfluoride", "H7 · Mondspoelingen met natriumfluoride", ["fluoride-hoog"])
stel("aanbevelingen-voorwaardelijk", "De EAPD-aanbevelingen voor extra fluoride zijn voorwaardelijk omdat het bewijs van matige of lage kwaliteit is.", True,
     "Afwegen per patiënt.", S_EX, B_EX, ["fluoride-advies"])
stel("tabletten-2002", "In België zijn fluoridetabletten en -druppels sinds 2002 niet meer vrij verkrijgbaar.", True,
     "EAPD: hooguit individueel bij hoog risico.", "pm7-tabletten-zout-melk", "H7 · Tabletten, zout en melk?", ["fluoride-lokaal"])
stel("tabletten-optellen", "Fluoridetabletten bovenop drinkwater met ≥ 0,5 ppm verhogen het fluoroserisico.", True,
     "Tel altijd alle bronnen op.", "pm7-tabletten-zout-melk", "H7 · Tabletten, zout en melk?", ["fluoride-bronnen"])
stel("ouder-respect", "Bij een bezorgde ouder die geen fluoride wil, respecteer je de keuze, noteer je ze en blijf je in gesprek.", True,
     "Na luisteren en uitleg met de dosis.", "pm7-bezorgde-ouder-drie-stappen", "H7 · Een bezorgde ouder: drie stappen", ["fluoride-debat"])

# ---------------- ketens ----------------
ket("fluoridewerking", "Hoe fluoride werkt tijdens en na de zuuraanval", S_KP, B_KP, ["fluoride-werking", "caf2-reservoir"], [
    stap("Suiker → bacteriën maken zuur → de plaque-pH zakt onder ± 5,5"),
    stap("Fosfaat en OH⁻ worden geprotoneerd: de vloeistof wordt onderverzadigd voor hydroxyapatiet, het kristal lost op"),
    stap("Is er fluoride in het vocht rond de kristallen, dan blijft de vloeistof tot pH ± 4,5 verzadigd voor fluorapatiet: FAp slaat neer, minder netto verlies"),
    stap("Tussen de aanvallen versnelt fluoride de remineralisatie als fluorhydroxyapatiet; carbonaat wordt uitgefaseerd"),
    stap("Na een hoge fluoridetoepassing ligt CaF₂ op het glazuur, dat bij de volgende zuurprikkel oplost en fluoride levert"),
], [
    og("Er is op het moment van de aanval geen fluoride in speeksel en plaque", "helpt het ingebouwde fluoride in het glazuur nauwelijks", "Armour is een mythe; lokaal, laag, vaak."),
    og("De pH zakt onder ± 4,5 (citroenwater, frisdrank)", "lost ook fluorapatiet op en helpt fluoride weinig", "Erosiezone."),
    og("De patiënt spoelt na het poetsen krachtig na met water", "daalt de restconcentratie fluoride in de mond", "Uitspuwen, niet naspoelen."),
    og("Er wordt een APF-gel met lage pH aangebracht", "vormt zich snel veel CaF₂", "Hoge concentratie, lage pH, langere contacttijd."),
], mc_=[
    mc("ket:fluoridewerking.mc1",
       "Wat gebeurt er in de cariëszone (pH ± 5,5 tot ± 4,5) als er fluoride in het plaquevocht aanwezig is?",
       "Hydroxyapatiet lost op, maar fluorapatiet slaat tegelijk neer, zodat er netto minder verlies is.",
       [("Er is geen demineralisatie, want fluoride brengt de pH terug boven 5,5.", "Fluoride neutraliseert het zuur niet."),
        ("Zowel hydroxyapatiet als fluorapatiet lossen volledig op.", "Dat gebeurt pas onder ± 4,5, in de erosiezone."),
        ("De bacteriën sterven af, zodat er geen zuur meer gemaakt wordt.", "Het antibacteriële effect van fluoride is in de mond klein."),
        ("Het glazuur krijgt een volledig fluorapatietharnas dat bij geen enkele pH nog oplost, zelfs niet bij erosie.", "Er wordt veel te weinig fluorapatiet gevormd voor een harnas.")],
       S_OD, B_OD, ["oplosbaarheidsdiagram", "fluoride-werking"]),
    mc("ket:fluoridewerking.mc2",
       "Waarom werkt het CaF₂-achtige neerslag na een fluoridelak als reservoir?",
       "Het lost geleidelijk op, en sneller bij een daling van de pH, zodat het fluoride levert op het risicomoment.",
       [("Het vormt een harde, onoplosbare laag die zuur tegenhoudt.", "Het werkt net omdat het oplost; het is geen harnas."),
        ("Het wordt in het glazuurkristal ingebouwd tot fluorapatiet in de diepte.", "Fluoride dringt niet diep in; het reservoir zit op en in het oppervlak."),
        ("Het doodt de bacteriën in de biofilm gedurende enkele maanden.", "Het reservoir werkt fysisch-chemisch."),
        ("Het verhoogt de pH van de plaque blijvend boven 7.", "CaF₂ is geen buffer.")],
       S_CAF, B_CAF, ["caf2-reservoir"]),
    mc("ket:fluoridewerking.mc3",
       "Wanneer vormt zich het meeste CaF₂-achtig mineraal op het glazuur?",
       "Bij een hoge fluorideconcentratie, een lage pH en een lange contacttijd",
       [("Bij een lage fluorideconcentratie die vaak per dag herhaald wordt, zoals in tandpasta", "Dat is het principe van tandpasta; CaF₂ vraagt hoge concentraties."),
        ("Bij een neutrale pH en een korte contacttijd", "Een lagere pH en langere contacttijd geven net meer CaF₂."),
        ("Als de patiënt na de toepassing meteen naspoelt", "Naspoelen verkort de contacttijd."),
        ("Als er geen speeksel aanwezig is", "De speekselcomponenten stabiliseren het CaF₂ net.")],
       S_CAF, B_CAF, ["caf2-reservoir"]),
])
ket("fluoride-lichaam", "De weg van ingeslikt fluoride", S_MET, B_MET, ["fluoride-metabolisme"], [
    stap("Opname: snel, vooral in de maag als HF (ook in de dunne darm)"),
    stap("Verdeling via het bloed; opslag in bot en tanden in ontwikkeling (zuigelingen tot ± 90%, volwassenen ± 50%)"),
    stap("Uitscheiding vooral via de nieren"),
], [
    og("Fluoride wordt met melk of calcium ingenomen", "daalt de opname met 60–90%", "Calcium bindt fluoride."),
    og("De maag is leeg", "stijgt de biobeschikbaarheid tot bijna 100%", "Snellere opname."),
    og("De urine is zuur", "wordt meer fluoride teruggeresorbeerd", "HF passeert makkelijker."),
    og("De nierfunctie is gestoord", "daalt de uitscheiding en stijgt het risico", "Opgelet bij acute inname."),
    og("De inname stijgt", "stijgt de bloedspiegel mee", "Geen thermostaat."),
], mc_=[
    mc("ket:fluoride-lichaam.mc1",
       "Welke implicatie voor je advies volgt uit de weg van fluoride door het lichaam?",
       "Inslikken levert geen extra bescherming maar wel fluoroserisico; beperk dus het inslikken bij jonge kinderen.",
       [("Fluoride moet ingeslikt worden om via het bloed de tanden te beschermen.", "Fluoride werkt lokaal; het systemische deel geeft alleen risico."),
        ("Neem fluoridetabletten bij voorkeur samen met melk voor een betere opname.", "Melk verlaagt de opname; tabletten worden niet meer aangeraden."),
        ("Volwassenen houden meer fluoride vast dan zuigelingen, dus zij lopen meer risico op fluorose dan jonge kinderen.", "Zuigelingen houden tot ± 90% vast, volwassenen ± 50%."),
        ("Het lichaam regelt de spiegel zelf, dus de bronnen tellen niet mee.", "Er is geen thermostaat; tel alle bronnen samen.")],
       S_MET, B_MET, ["fluoride-metabolisme"]),
])
ket("fluorose-ontstaan", "Hoe fluorose ontstaat", "pm7-wat-doet-fluoride-met", "H7 · Wat doet fluoride met de ameloblasten?", ["fluorose"], [
    stap("Secretie: ameloblasten maken een eiwitmatrix (amelogenine)"),
    stap("Maturatie: eiwitten worden afgebroken en vervangen door mineraal"),
    stap("Te veel fluoride verstoort de maturatie: eiwitten blijven achter, minder mineraal"),
    stap("Poreus glazuur onder een goed gemineraliseerd oppervlak: hypomineralisatie"),
    stap("Na de doorbraak: milde vormen slijten bij, ernstige vormen brokkelen af (pitting) en verkleuren"),
], [
    og("De tand is al doorgebroken", "ontstaat er geen fluorose meer", "Alleen de bouwwerf loopt risico."),
    og("De blootstelling wisselt tijdens de ontwikkeling", "is het patroon heterogeen", "Alleen de tanden in vorming worden geraakt."),
])
ket("acute-inname", "Accidentele inname: van gram naar actie", S_ACU, B_ACU, ["fluoride-toxiciteit"], [
    stap("Hoeveelheid product (g) × ppm / 1000 = mg F"),
    stap("Delen door het lichaamsgewicht (kg) = mg F/kg"),
    stap("De dosis vergelijken met de drempels 5 en 15 mg F/kg", "Precies één rij van de tabel geldt: < 5, ≥ 5 of ≥ 15 mg/kg zijn alternatieven, geen opeenvolgende stappen."),
    stap("De actie van die rij uitvoeren: < 5 melk en observeren, ≥ 5 melk en ziekenhuis, ≥ 15 spoed met intraveneus calcium", "Geen braken opwekken; calcium bindt het fluoride."),
], [og("Lucas (15 kg) eet 25 g tandpasta van 1000 ppm", "krijgt hij ± 1,7 mg/kg: melk en observeren", "25 mg / 15 kg."),
    og("Een kind van 10 kg drinkt 10 ml van een 0,2%-spoeling (900 ppm)", "krijgt het ± 0,9 mg/kg", "10 × 0,9 mg / 10 kg.")],
 intro="Los van de dosis geldt altijd: het Antigifcentrum bellen (070 245 245) en product, hoeveelheid, tijdstip en gewicht noteren.",
 mc_=[
    mc("ket:acute-inname.mc1",
       "Een kind van 20 kg eet 50 g tandpasta van 1450 ppm op. Wat doe je?",
       "Melk geven, het Antigifcentrum bellen en enkele uren observeren",
       [("Onmiddellijk naar de spoed voor intraveneus calcium", "50 × 1,45 = 72,5 mg; / 20 kg ≈ 3,6 mg/kg: onder 5 mg/kg."),
        ("Braken opwekken en daarna water laten drinken", "Geen braken opwekken; calcium bindt het fluoride."),
        ("Naar het ziekenhuis voor observatie omdat de dosis boven 5 mg/kg ligt", "De dosis is ± 3,6 mg/kg, onder de waarschijnlijk toxische dosis."),
        ("Niets doen, want tandpasta bevat te weinig fluoride om schade te geven", "Altijd melk geven en observeren, en het Antigifcentrum bellen.")],
       S_ACU, B_ACU, ["fluoride-toxiciteit"]),
    mc("ket:acute-inname.mc2",
       "Een kind van 10 kg drinkt een flesje van 60 ml fluoridespoeling 0,2% (900 ppm) leeg. Wat is de juiste actie?",
       "Melk geven en naar het ziekenhuis voor observatie",
       [("Melk geven en thuis observeren, want de dosis is lager dan 5 mg/kg", "60 × 0,9 mg = 54 mg; / 10 kg = 5,4 mg/kg: boven 5 mg/kg."),
        ("Onmiddellijk naar de spoed voor intraveneus calcium, want de dosis is boven 15 mg/kg", "De dosis is 5,4 mg/kg, onder 15 mg/kg."),
        ("Braken opwekken en daarna observeren", "Geen braken opwekken."),
        ("Water laten drinken om het fluoride te verdunnen", "Calcium (melk) bindt het fluoride; water niet.")],
       S_ACU, B_ACU, ["fluoride-toxiciteit"]),
])
ket("bezorgde-ouder", "Een bezorgde ouder in drie stappen", "pm7-bezorgde-ouder-drie-stappen", "H7 · Een bezorgde ouder: drie stappen", ["fluoride-debat", "motiverende-gespreksvoering"], [
    stap("Luister: vraag wat de ouder gelezen heeft en erken de bezorgdheid"),
    stap("Leg uit met de dosis: fluoride werkt in de mond, rijstkorrel of erwt, inslikken beperken; de studies gaan over veel hogere doses in drinkwater"),
    stap("Kies samen: juiste hoeveelheid, ouder poetst na, tube buiten bereik; respecteer de keuze, noteer ze en blijf in gesprek"),
], [og("Je gaat meteen in discussie", "sluit de ouder zich af", "Eerst luisteren en erkennen.")])

# ---------------- oefeningen ----------------
oef("tf-groepen", "sorteer", "TF-index: mild, matig of ernstig?", "Sorteer het klinische beeld in de juiste groep.", S_TF, B_TF, ["fluorose"],
    ["Mild (TF 1–3)", "Matig (TF 4–6)", "Ernstig (TF 7–9)"], [
        item("Dunne witte lijnen langs de perikymata", "Mild (TF 1–3)", "TF 1.", S_TF, B_TF),
        item("Sneeuwkapjes op de knobbels en wolkige zones", "Mild (TF 1–3)", "TF 2.", S_TF, B_TF),
        item("Samenvloeiende opaciteiten met nog witte lijnen tussenin", "Mild (TF 1–3)", "TF 3.", S_TF, B_TF),
        item("Volledig krijtwit oppervlak zonder putjes", "Matig (TF 4–6)", "TF 4.", S_TF, B_TF),
        item("Opaalwit met ronde putjes kleiner dan 2 mm", "Matig (TF 4–6)", "TF 5.", S_TF, B_TF),
        item("Putjes versmolten tot horizontale banden", "Matig (TF 4–6)", "TF 6.", S_TF, B_TF),
        item("Verlies van buitenste glazuur over minder dan de helft van het oppervlak", "Ernstig (TF 7–9)", "TF 7.", S_TF, B_TF),
        item("Verlies van het grootste deel van het glazuur met vormverandering", "Ernstig (TF 7–9)", "TF 9.", S_TF, B_TF),
    ], mc_=[
        mc("oef:tf-groepen.mc1",
           "Een tand is volledig krijtwit en opaak, zonder putjes of glazuurverlies. Waar situeer je dat op de TF-index?",
           "Matig (TF 4)",
           [("Mild (TF 1)", "TF 1 zijn dunne witte lijnen."),
            ("Ernstig (TF 9)", "Ernstig betekent glazuurverlies en vormverandering."),
            ("Ernstig (TF 7)", "TF 7 is verlies van buitenste glazuur."),
            ("Mild (TF 2)", "TF 2 zijn wolkige zones en sneeuwkapjes.")],
           S_TF, B_TF, ["fluorose"]),
    ])
oef("fluoridezone", "sorteer", "Cariëszone of erosiezone?", "In welke zone van het oplosbaarheidsdiagram valt de situatie?", S_OD, B_OD, ["oplosbaarheidsdiagram"],
    ["Veilig (> 5,5)", "Cariëszone (5,5–4,5)", "Erosiezone (< 4,5)"], [
        item("Plaque-pH ± 5 na een suikerinname (Lucas)", "Cariëszone (5,5–4,5)", "Fluoride helpt hier.", S_OD, B_OD),
        item("Citroenwater met pH ± 3 (Noor)", "Erosiezone (< 4,5)", "Ook FAp lost op.", S_OD, B_OD),
        item("Frisdrank met pH 2,5", "Erosiezone (< 4,5)", "Fluoride helpt weinig.", S_OD, B_OD),
        item("Speeksel na het herstel van de pH (pH 7)", "Veilig (> 5,5)", "Oververzadigd: remineralisatie en tandsteenvorming.", S_OD, B_OD),
    ])
oef("vier-fluoride", "tabel", "De vier fluoridevoorschriften", "Welk voorschrift hoort bij welke patiënt?",
    "pm7-vier-fluoridevoorschriften", "H7 · De vier fluoridevoorschriften", ["fluoride-advies"],
    ["Lucas (3)", "Sam (15)", "Noor (19)", "Maria (72)"], [
        item("Erwt 2× per dag, bij hoog risico 1450 ppm verdedigbaar; tube buiten bereik", "Lucas (3)", "ECC, at al een halve tube.", "pm7-vier-fluoridevoorschriften", "H7 · Voorschriften"),
        item("1450 ppm plus eventueel dagelijkse NaF-spoeling 0,05%; lak 2–4× per jaar", "Sam (15)", "Beugel, witte vlekken.", "pm7-vier-fluoridevoorschriften", "H7 · Voorschriften"),
        item("Zure dranken verminderen; extra fluoride in de praktijk heeft weinig effect", "Noor (19)", "Erosie.", "pm7-vier-fluoridevoorschriften", "H7 · Voorschriften"),
        item("5000 ppm dagelijks of wekelijks een gel, lak om de 2–3 maanden", "Maria (72)", "Droge mond, wortelcariës.", "pm7-vier-fluoridevoorschriften", "H7 · Voorschriften"),
    ], tc=True, twijfel="H6/H7 noemen 5000 ppm op voorschrift voor Maria; H10 zegt dat 5000 ppm niet op de Belgische markt is (gel 12.500 ppm of 1450 ppm + lak). Nakijken welke de prof verwacht; tot dan niet in het proefexamen.")

# ---------------- begrippen ----------------
el("ppm", "ppm (parts per million)", "Concentratie-eenheid: 1 ppm = 1 mg fluoride per liter of per kg. Een tandpasta van 1450 ppm bevat 1,45 mg F per gram.",
   "pm7-wat-is-fluoride-hoeveel", "H7 · Wat is fluoride? Hoeveel is 1450 ppm?", ["fluoride-werking"])
el("fluorapatiet", "Fluorapatiet", "Apatiet waarin fluoride de hydroxylgroepen vervangt (Ca₁₀(PO₄)₆F₂); minder oplosbaar, verzadigd tot pH ± 4,5. In de mond wordt maar weinig gevormd.",
   S_OD, B_OD, ["oplosbaarheidsdiagram"], lijktOp=["Hydroxyapatiet", "Calciumfluoride"])
el("kritische-ph-glazuur", "Kritische pH", "De pH waaronder de vloeistof rond het tandmineraal onderverzadigd raakt en het mineraal oplost: ± 5,5 voor hydroxyapatiet (glazuur), ± 4,5 voor fluorapatiet, ± 6,2–6,7 voor het worteloppervlak.",
   S_OD, B_OD, ["oplosbaarheidsdiagram", "wortelcaries"])
el("oplosbaarheidsdiagram", "Oplosbaarheidsdiagram", "Grafiek van de oplosbaarheid van hydroxyapatiet en fluorapatiet volgens de pH, met drie zones: veilig (> 5,5), cariëszone (5,5–4,5, fluoride helpt) en erosiezone (< 4,5, fluoride helpt weinig).",
   S_OD, B_OD, ["oplosbaarheidsdiagram"])
el("hydratatieschil", "Hydratatieschil", "Dunne laag gebonden water rond elk glazuurkristal met geadsorbeerde ionen die makkelijk uitgewisseld worden; daar speelt de preventie zich af.",
   "pm7-glazuur-muur-met-vervangbare", "H7 · Het glazuur: een muur met vervangbare bakstenen", ["fluoride-werking"])
el("hockeystickprofiel", "Hockeystickprofiel", "Fluorideverdeling in het glazuur: laag en constant in de diepte, met een steile stijging in de buitenste ± 100 µm. Ontstaat al vóór de doorbraak.",
   "pm7-waar-zit-fluoride-tand", "H7 · Waar zit het fluoride in de tand?", ["armour-mythe"])
el("enolase", "Enolase", "Glycolyse-enzym van bacteriën dat door fluoride geremd wordt, waardoor de zuurproductie daalt; dit gebeurt in het lab bij hoge concentraties, in de mond is het effect klein.",
   "pm7-doodt-fluoride-bacterien", "H7 · Doodt fluoride bacteriën?; Z2 deel B", ["fluoride-antibacterieel"], z2=True)
el("caf2", "CaF₂-reservoir (calciumfluorideachtig neerslag)", "Calciumfluorideachtig mineraal dat zich bij hoge fluorideconcentratie en lage pH op en in het glazuur vormt; het lost geleidelijk en sneller bij zuur op en levert zo fluoride op het risicomoment.",
   S_CAF, B_CAF, ["caf2-reservoir"], lijktOp=["Fluorapatiet"])
el("apf", "APF-gel", "Geaciduleerde fosfaatfluoridegel (± 12.300 ppm, pH ± 3,5) die door de lage pH snel CaF₂ vormt.",
   S_CAF, B_CAF, ["caf2-reservoir", "fluoride-hoog"], familie="fam:fluoridevormen")
el("mfp", "Natriummonofluorfosfaat (MFP)", "Fluoridezout waarin het fluoride covalent aan fosfaat gebonden is; compatibel met calciumcarbonaat, maar het fluoride komt pas vrij na hydrolyse door fosfatasen in de biofilm.",
   S_TPC, B_TPC, ["fluoride-tandpasta"], familie="fam:fluoridezouten")
el("amf", "Aminefluoride (AmF)", "Oppervlakteactief fluoridezout dat een film vormt en goed aan het glazuur hecht (langere contacttijd), licht antibacterieel; vaak met tin gecombineerd.",
   S_TPC, B_TPC, ["fluoride-tandpasta"], familie="fam:fluoridezouten")
el("snf2", "Tinfluoride (SnF₂)", "Fluoridezout waarbij het tin antibacterieel werkt, tubuli afsluit en een beschermlaag tegen erosie vormt; nadelen: instabiel zonder goede formulering, verkleuring, metaalsmaak.",
   S_TPC, B_TPC, ["fluoride-tandpasta"], familie="fam:fluoridezouten", z2=True)
el("fluoridelak", "Fluoridelak (vernis)", "22.600 ppm NaF in een harsmatrix die de tandarts op droge tanden aanbrengt; lost langzaam op, vormt een CaF₂-reservoir; ook bij kleuters, 2–4× per jaar bij verhoogd risico.",
   "pm7-fluoridelak-fluoridegel", "H7 · Fluoridelak (vernis) en fluoridegel", ["fluoride-hoog"], familie="fam:fluoridevormen")
el("sdf", "Zilverdiaminefluoride (SDF)", "38%-oplossing (± 44.800 ppm) die dentine- en wortelcariës arresteert: zilver antimicrobieel, fluoride mineraliserend, hoge pH remt collagenasen. Geeft zwarte verkleuring; noodoplossing.",
   "pm7-zilverdiaminefluoride", "H7 · Zilverdiaminefluoride (SDF)", ["sdf"], familie="fam:fluoridevormen")
el("preventieve-fractie", "Preventieve fractie", "Het percentage minder nieuwe cariës bij een interventie dan bij placebo of niets (bv. fluoridetandpasta ± 24%, lak blijvend gebit ± 43%).",
   "pm7-hoeveel-caries-voorkomt-topisch", "H7 · Hoeveel cariës voorkomt topisch fluoride?", ["fluoride-evidentie"])
el("waterfluoridering", "Waterfluoridering", "Gecontroleerd fluoride toevoegen aan het leidingwater (streefwaarde ± 0,7 mg/L); verhoogt het oraal beschikbare fluoride. Historisch effectief, maar oud bewijs met veel bias, meer fluorose; België fluorideert niet.",
   "pm7-waterfluoridering", "H7 · Waterfluoridering", ["waterfluoridering"])
el("halo-effect", "Halo-effect", "Ongemerkt hogere fluoride-inname via dranken en voeding uit regio's met meer fluoride in het water.",
   S_BR, B_BR, ["fluoride-bronnen"])
el("vichy-celestins", "Fluoriderijk mineraalwater", "Mineraalwater met meer dan 1,5 mg/L fluoride (bv. 5–7 mg/L) moet vermelden dat het niet geschikt is voor regelmatig gebruik door zuigelingen en kinderen jonger dan 7 jaar; niet gebruiken voor poedermelk.",
   S_BR, B_BR, ["fluoride-bronnen"], z2=True, merkInBron="Vichy Célestins")
el("cumulatieprincipe", "Cumulatieprincipe", "Het fluoroserisico hangt af van de totale inname tijdens de glazuurvorming, ongeacht de bron; beoordeel alle bronnen vóór je systemisch fluoride adviseert.",
   S_BR, B_BR, ["fluoride-bronnen"])
el("tandfluorose", "Tandfluorose", "Intoxicatie van de ameloblasten door te veel ingeslikt fluoride tijdens de glazuurvorming (± 0–8 jaar): een hypomineralisatie. Geen veilige drempel; doorgebroken tanden krijgen geen fluorose meer.",
   S_FL, B_FL, ["fluorose"], familie="fam:fluoridetoxiciteit")
el("hypomineralisatie", "Hypomineralisatie", "Defect met een normale glazuurstructuur en -dikte maar een lager mineraalgehalte (bv. fluorose, MIH).",
   "pm7-hypomineralisatie-is-geen-hypoplasie", "H7 · Hypomineralisatie is geen hypoplasie", ["fluorose"], familie="fam:hypo", lijktOp=["Hypoplasie"])
el("hypoplasie", "Hypoplasie", "Kwantitatief defect door een tekort aan celgroei tijdens de ontwikkeling: te weinig glazuur. Fluoride veroorzaakt in de mens geen hypoplasie.",
   "pm7-hypomineralisatie-is-geen-hypoplasie", "H7 · Hypomineralisatie is geen hypoplasie", ["fluorose"], familie="fam:hypo", lijktOp=["Hypomineralisatie"])
el("striae-retzius", "Striae van Retzius", "Groeilijnen in het glazuur die de weg van de ameloblasten volgen; bij milde fluorose neemt de porositeit langs deze lijnen toe. Hun uitlopers aan het oppervlak zijn de perikymata.",
   "pm7-histologie", "H7 · Histologie", ["fluorose"])
el("snow-capping", "Snow-capping", "Witte 'sneeuwkapjes' op knobbels of incisaal bij milde fluorose (TF 1–2).",
   S_TF, B_TF, ["fluorose"])
el("pitting", "Pitting", "Putjes in fluorotisch glazuur die post-eruptief ontstaan doordat poreus glazuur afbreekt door kauwen, attritie en abrasie (TF 5–6).",
   "pm7-klinisch-beeld", "H7 · Klinisch beeld", ["fluorose"])
el("tf-index", "TF-index (Thylstrup-Fejerskov)", "Ordinale index (0–9) die het klinische beeld van fluorose koppelt aan de histopathologie: mild (lijnen, wolkjes), matig (krijtwit, putjes), ernstig (glazuurverlies).",
   S_TF, B_TF, ["fluorose"])
el("cfi-dean", "Community Fluorosis Index (Dean)", "Populatie-index voor fluorose waarmee de lineaire dosis-respons tussen dagelijkse fluoride-inname en fluorose aangetoond werd.",
   "pm7-dosis-fluorose", "H7 · Dosis en fluorose", ["fluorose"])
el("skeletfluorose", "Skeletfluorose", "Chronische fluoridetoxiciteit na jarenlange inname (± 10–20 mg/dag gedurende 10–20 jaar) met opstapeling in bot en botvervormingen; hoger risico bij ondervoeding en calciumtekort.",
   "pm7-chronische-toxiciteit-skeletfluorose", "H7 · Chronische toxiciteit: skeletfluorose", ["fluoride-toxiciteit"], familie="fam:fluoridetoxiciteit")
el("waarschijnlijk-toxische-dosis", "Waarschijnlijk toxische dosis (PTD)", "± 5 mg fluoride per kg lichaamsgewicht: de dosis vanaf waar een acute inname behandeling in het ziekenhuis vraagt.",
   "pm7-acute-toxiciteit", "H7 · Acute toxiciteit", ["fluoride-toxiciteit"], familie="fam:fluoridetoxiciteit")
el("eapd-advies", "EAPD 2019-tandpastaadvies", "Eerste tand tot 2 jaar: 1000 ppm, rijstkorrel; 2–6 jaar: 1000 ppm, erwt (bij hoog risico meer ppm mogelijk); vanaf 6 jaar: 1450 ppm. 2× per dag, uitspuwen, niet naspoelen.",
   S_EA, B_EA, ["fluoride-advies"])
el("max-mond-min-maag", "Maximaal in de mond, minimaal in de maag", "Kernprincipe van fluorideadvies: levenslang topische blootstelling en de systemische opname beperken tijdens de tandontwikkeling.",
   "pm7-kernprincipe-lokaal-voordeel-systemisch", "H7 · Kernprincipe: lokaal voordeel, systemisch risico", ["fluoride-lokaal"])

# ---------------- ingrediënten ----------------
ing("naf", "Natriumfluoride (NaF)", "fluoridezout", "Ionisch fluoride: remt demineralisatie en bevordert remineralisatie.",
    ["iedereen (anticariës)"], ["combinatie met calciumhoudend schuurmiddel"], S_TPC, B_TPC, ["fluoride-tandpasta"],
    opmerking="Alleen met silica; geen extra antibacteriële werking.", ppm="1000–1450 in tandpasta; 225/900 in spoeling; 22.600 in lak")
ing("mfp", "Natriummonofluorfosfaat (MFP)", "fluoridezout", "Covalent gebonden fluoride, vrijgezet door fosfatasen in de biofilm.",
    ["formules met calciumcarbonaat"], [], S_TPC, B_TPC, ["fluoride-tandpasta"], opmerking="Iets minder snel beschikbaar.")
ing("amf", "Aminefluoride (AmF)", "fluoridezout", "Oppervlakteactief fluoride met film en licht antibacteriële werking.",
    ["ontstoken tandvlees (met tin)", "erosie (met tin)"], ["combinatie met calciumhoudend schuurmiddel"], S_TPC, B_TPC, ["fluoride-tandpasta"])
ing("snf2", "Tinfluoride (SnF₂)", "fluoridezout", "Fluoride plus antibacterieel tin: anti-plaque/gingivitis, tubuli-afsluiting, anti-erosielaag.",
    ["gingivitis (Sam)", "gevoelige tanden", "erosie (Noor)"], ["combinatie met calciumhoudend schuurmiddel"], S_TPC, B_TPC, ["fluoride-tandpasta", "tandpasta-additieven"],
    opmerking="Instabiel zonder goede formulering; verkleuring en metaalsmaak.")
ing("sdf", "Zilverdiaminefluoride 38%", "fluoridezout", "Arresteert dentine- en wortelcariës (zilver, fluoride, hoge pH).",
    ["niet-behandelbare patiënt met caviteiten", "wortelcariës bij droge mond"], ["wie zwarte verkleuring niet aanvaardt"], "pm7-zilverdiaminefluoride",
    "H7 · Zilverdiaminefluoride (SDF)", ["sdf"], ppm="± 44.800")
ing("apf", "Geaciduleerde fosfaatfluoride (APF-gel)", "fluoridezout", "Snelle CaF₂-vorming door hoge concentratie en lage pH.",
    ["verhoogd risico vanaf 6 jaar"], ["kleuters (inslikken)"], S_CAF, B_CAF, ["caf2-reservoir"], ppm="± 12.300")
