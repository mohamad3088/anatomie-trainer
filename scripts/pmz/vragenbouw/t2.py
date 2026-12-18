"""Modelantwoorden thema 4-7."""

T = {}

T["borstel"] = (
    "Een elektrische borstel is minstens even effectief als een manuele, met een kleine maar consistente extra reductie van plaque en gingivitis (Cochrane 2014: significant voordeel voor plaque, bewijs van matige kwaliteit; Thomassen 2022: hoge zekerheid voor een klein effect). Oscillerend-roterende borstels doen het iets beter dan side-to-side of sonische, maar de klinische relevantie is onduidelijk. "
    "Voordelen elektrisch: minder techniekafhankelijk, timer, kwadrant-pacer en druksensor (minder poetstrauma), motiverend, veilig bij correct gebruik. Nadelen: duurder (toestel, opzetkopjes), en een goed uitgevoerde manuele techniek blijft valide. "
    "Advies: elektrisch vooral bij beperkte motoriek (artritis, neurologische aandoeningen), orthodontie, parodontale nazorg, lage therapietrouw of wie te hard poetst; anders een goede manuele techniek (zachte borstel, gemodificeerde Bass). Speciale borstels (eenbundelborstel, beugelborstel) voor moeilijke plaatsen. De kern blijft 2×/dag met fluoridetandpasta, systematisch alle vlakken, en de borstel om de 3 maanden vervangen.",
    [
        ("Elektrisch minstens even effectief, klein extra voordeel", 2),
        ("Oscillerend-roterend iets beter dan sonisch/side-to-side", 1),
        ("Voordelen (timer, druksensor, minder techniekafhankelijk) en nadelen (kost)", 2),
        ("Aanraden bij risicogroepen (motoriek, beugel, lage therapietrouw)", 2),
        ("Basis blijft 2×/dag fluoridetandpasta, goede techniek", 1),
    ],
)

T["interdentaal"] = (
    "De tandenborstel bereikt de interdentale ruimten niet. Het hulpmiddel kies je volgens de ruimte: type I (de papil vult de ruimte, gezond tandvlees) → tandzijde of tape; type II (papil deels verdwenen) → klein interdentaal borsteltje; type III (grote open ruimte, wortel bloot) → groot interdentaal borsteltje. "
    "Er is dus geen absoluut 'beste' middel; waar een rager past, is hij meestal efficiënter dan floss. Kies de grootste rager die zonder forceren past (snug fit): te klein reinigt niet, te groot geeft trauma. Noteer type en maat in het dossier. "
    "Reinig eerst interdentaal en poets daarna, zodat de fluoride uit de tandpasta ook tussen de tanden komt. Bij een beugel: beugelborstel plus soft-pick, rager of waterflosser.",
    [
        ("Keuze volgens type ruimte (I floss, II kleine rager, III grote rager)", 3),
        ("Grootste rager die zonder forceren past", 2),
        ("Eerst interdentaal, dan poetsen (fluoride bereikt de ruimte)", 2),
        ("Geen universeel beste middel; afstemmen en opvolgen", 1),
    ],
)

T["tandpastanodig"] = (
    "Plaque verwijder je mechanisch, met de borstel en interdentale hulpmiddelen, ook zonder tandpasta. Tandpasta is dus niet strikt noodzakelijk voor de mechanica. "
    "Toch poets je best met tandpasta: ze levert fluoride, de belangrijkste cariëspreventie (minder demineralisatie, sneller remineralisatie, een reservoir in de mond), en eventueel andere werkzame stoffen (tinfluoride tegen gingivitis, desensibiliserende stoffen). Ze maakt poetsen ook aangenamer, zodat men langer en liever poetst. "
    "Gebruik: 2×/dag, de laatste keer voor het slapen, de juiste ppm en hoeveelheid voor de leeftijd, uitspuwen en niet naspoelen.",
    [
        ("Niet nodig voor de mechanische plaqueverwijdering", 2),
        ("Wel aangewezen: levert fluoride (cariëspreventie)", 3),
        ("Andere werkzame stoffen en comfort/consistentie", 1),
        ("Gouden regels: 2×/dag, uitspuwen niet naspoelen, juiste ppm", 1),
    ],
)

T["fluoridezouten"] = (
    "In tandpasta zit fluoride gebonden aan een zout. Bij gelijke ppm zijn ze allemaal effectief tegen cariës; de verschillen komen van formulering en compatibiliteit. "
    "NaF (natriumfluoride): het meest gebruikt, ionisch vrij fluoride, vraagt een compatibel abrasief (silica); niet combineren met calciumcarbonaat (vormt onoplosbaar CaF₂ in de tube). "
    "NaMFP (monofluorfosfaat): fluoride covalent gebonden, compatibel met calciumcarbonaat; moet in de mond eerst door fosfatasen gehydrolyseerd worden. "
    "AmF (aminefluoride): oppervlakteactief, vormt een film en hecht goed aan het glazuur, licht antibacterieel, vaak met tin; duurder, specifieke smaak. "
    "SnF₂ (tinfluoride): extra voordelen: anti-plaque en anti-gingivitis (tin is antibacterieel), desensibiliserend (sluit tubuli) en anti-erosie (tinlaag); nadelen: instabiel zonder goede stabilisatie, verkleuring, metaalsmaak. "
    "Daarnaast verschillen tandpasta's in ppm (kinder- tegenover volwassenenpasta), abrasiviteit (RDA), surfactans (SLS of mild) en toegevoegde stoffen. Kies op samenstelling, niet op de claim.",
    [
        ("Bij gelijke ppm allemaal effectief; formulering en compatibiliteit bepalen", 2),
        ("NaF: ionisch, compatibel met silica, niet met calciumcarbonaat", 2),
        ("MFP: compatibel met calciumcarbonaat, hydrolyse door fosfatasen", 2),
        ("AmF: oppervlakteactief, hecht, licht antibacterieel", 1),
        ("SnF₂: anti-gingivitis, gevoeligheid, erosie; instabiel, verkleuring, smaak", 2),
    ],
)

T["kindertandpasta"] = (
    "Kindertandpasta's verschillen vooral in fluorideconcentratie en hoeveelheid, omdat jonge kinderen tandpasta inslikken en het risico op fluorose in de bouwfase (0-8 jaar) bestaat. "
    "Volgens de EAPD (2019): onder 2 jaar 1000 ppm in een rijstkorrel; van 2 tot 6 jaar 1000 ppm in een erwt (meer dan 1000 ppm kan bij hoog risico); vanaf 6 jaar 1450 ppm (volwassenenpasta), 1-2 cm. "
    "Kindertandpasta's hebben vaak een mildere smaak, en sommige bevatten te weinig fluoride (bv. 500 ppm): die halen de norm van 1000 ppm niet en beschermen onvoldoende. Een ouder poetst na tot 7-8 jaar.",
    [
        ("Verschil in ppm en hoeveelheid volgens leeftijd", 2),
        ("< 2 jaar rijstkorrel 1000; 2-6 jaar erwt 1000; ≥ 6 jaar 1450", 3),
        ("Reden: inslikken en fluoroserisico in bouwfase", 2),
        ("Pasta's onder 1000 ppm halen de norm niet", 1),
    ],
)

T["xerostomie"] = (
    "Bij een droge mond is er minder buffer en minder speekselspoeling, dus een hoog cariësrisico, en een gevoelige mucosa. Kies daarom: altijd fluoride (≥ 1000-1450 ppm, hoger bij hoog risico); zonder SLS, met een milde surfactans zoals cocamidopropylbetaïne (SLS irriteert de mucosa); mucosabescherming en hydratatie met betaïne en humectantia (glycerol, sorbitol, eventueel xylitol); lage abrasiviteit (RDA < 70) en neutrale pH, geen whitening. "
    "Combineer met een gel of spray 's avonds, speekselvervangers of suikervrije kauwgom, en extra fluoride (gel, lak). Let op: sommige speekselvervangers bevatten geen fluoride. Formule gaat boven merk.",
    [
        ("Altijd fluoride, hoger bij hoog risico", 2),
        ("SLS-vrij, milde surfactans (betaïne)", 2),
        ("Lage RDA (< 70), neutrale pH, geen whitening", 2),
        ("Humectantia/hydratatie, aanvullend speekselvervanger of kauwgom", 1),
    ],
)

T["tandsteen"] = (
    "Anti-tandsteentandpasta's willen de (her)vorming van tandsteen afremmen. Typische stoffen: pyrofosfaten (bv. 5%), pyrofosfaat met een copolymeer (grootste effect), en zinkzouten (zinkchloride, zinkcitraat). "
    "De inhibitie van tandsteenvorming is aangetoond, maar er is grote variatie tussen studies, en het is een open vraag of minder tandsteen ook een beter klinisch gezondheidsvoordeel geeft. Bestaand tandsteen moet professioneel verwijderd worden.",
    [
        ("Pyrofosfaten (± copolymeer, grootste effect)", 2),
        ("Zinkzouten (zinkchloride, zinkcitraat)", 2),
        ("Remmen nieuwvorming, verwijderen bestaand tandsteen niet", 1),
        ("Klinisch voordeel blijft een open vraag", 1),
    ],
    "Z2 noemt ±30-40% minder tandsteen; dat cijfer staat niet in H6.",
)

T["aften"] = (
    "Er is geen oorzakelijk verband tussen tandpasta in het algemeen en aften (recidiverende aften, RAU). Wel kan SLS (natriumlaurylsulfaat, een schuimmiddel) bij gevoelige personen de frequentie en ernst verhogen, door irritatie en afschilfering van het epitheel. Fluoride zelf is geen probleem. "
    "Denk ook aan confounders: lokaal trauma, een zuur dieet, een droge mond, stress. "
    "Advies: vraag of de patiënt aften of een branderig gevoel krijgt na het poetsen; laat 4 weken een SLS-vrije tandpasta met 1450 ppm fluoride gebruiken en evalueer; zacht poetsen, geen schurende whiteningpasta.",
    [
        ("Geen oorzakelijk verband met tandpasta in het algemeen", 2),
        ("SLS kan frequentie/ernst verhogen bij gevoeligen", 2),
        ("Fluoride is geen probleem", 1),
        ("Advies: 4 weken SLS-vrij met 1450 ppm, evalueren", 2),
    ],
)

T["homeopathie"] = (
    "Patiënten vragen soms een 'homeopathievriendelijke' tandpasta. Fluoride behouden is compatibel met homeopathie: er is geen hard bewijs dat fluoride of oliën homeopathische middelen 'neutraliseren'. "
    "Je kan eventueel sterke essentiële oliën (menthol, eucalyptol) en SLS vermijden, en een milde smaak met weinig schuim kiezen. Evidence-based blijft leidend: fluoridetandpasta is de standaard. Respecteer de voorkeur, leg uit en zoek samen een pasta mét fluoride.",
    [
        ("Fluoride behouden is compatibel", 3),
        ("Eventueel sterke essentiële oliën en SLS vermijden", 1),
        ("Geen bewijs dat fluoride homeopathie neutraliseert", 1),
        ("Respecteer voorkeur, kies samen een fluoridepasta", 1),
    ],
)

T["alcohol"] = (
    "Alcohol dient in een mondspoeling technologisch als oplosmiddel voor de actieve stoffen (bv. essentiële oliën), als smaakdrager en als bewaarmiddel. "
    "Nadelen: branderig gevoel en irritatie van de mucosa, uitdroging (slecht bij een droge mond), een vermoedelijk verhoogd risico op mondkanker (alcohol is een carcinogeen, via acetaldehyde), en ongewenst bij kinderen, (ex-)alcoholverslaafden en om religieuze redenen. "
    "Alcoholvrije spoelingen zijn in vergelijkende studies minstens even effectief voor plaque en gingivitis: alcohol voegt geen klinische winst toe. Advies: alcoholvrij.",
    [
        ("Voordelen: oplosmiddel, smaakdrager, bewaarmiddel", 2),
        ("Nadelen: mucosa-irritatie, uitdroging", 2),
        ("Carcinogeen / mondkankerrisico; ongewenst bij kinderen, verslaving, religie", 2),
        ("Geen klinische winst: alcoholvrij aanraden", 2),
    ],
)

T["plaqueremmend"] = (
    "Mondspoelingen deel je in volgens hun werking tegen de biofilm: sterk remmend (chloorhexidine, dankzij zijn substantiviteit), matig remmend (cetylpyridiniumchloride, CPC; essentiële oliën) en cosmetisch (alleen frisse adem). Povidonjodium heeft een breed spectrum, ook tegen schimmels, voor specifieke situaties. "
    "Een plaque-inhiberende spoeling remt de opbouw of de vitaliteit van de biofilm, maar een spoeling alleen verwijdert geen plaque: ze raakt vooral de buitenkant van de biofilm. Ze is dus een aanvulling op mechanische reiniging (eerst poetsen, dan spoelen, niet naspoelen). "
    "Keuze: CPC of essentiële oliën voor dagelijks onderhoud en langere periodes; CHX kort (bv. na chirurgie, bij uitgesproken gingivitis); bij voorkeur alcoholvrij.",
    [
        ("Indeling: sterk (CHX), matig (CPC, EO), cosmetisch", 3),
        ("Spoeling verwijdert geen biofilm, enkel aanvulling op mechanische reiniging", 2),
        ("CPC/EO voor langdurig onderhoud, CHX kortdurend", 2),
        ("Timing: na het poetsen, niet naspoelen", 1),
    ],
)

T["chx"] = (
    "Werkingsmechanisme: chloorhexidine (CHX) is een kationisch (positief geladen) bisbiguanide dat bindt aan de negatief geladen bacteriële celwand en het celmembraan verstoort: in lage concentratie bacteriostatisch, in hoge concentratie bactericide. Door zijn lading hecht het aan pellikel, tanden en mucosa en komt het traag vrij: de substantiviteit (8-12 uur). Het werkt vooral tegen grampositieven zoals S. mutans. "
    "Vormen en concentraties: spoeling 0,2% (hoog, kort), 0,12% (standaard na chirurgie), 0,05% (langdurig gebruik: laagste concentratie); gel of spray waar spoelen moeilijk is; lak of vernis door de tandarts (bv. een CHX-vernis met thymol) als nichetoepassing. "
    "Techniek: eerst poetsen, dan spoelen, niet naspoelen; na een SLS-tandpasta ± 30 minuten wachten, want SLS (anionisch) inactiveert CHX. "
    "Indicaties: kortdurend bij uitgesproken gingivitis, na chirurgische ingrepen, bij een tijdelijke beperking van de zelfzorg; bij een hoog cariësrisico om S. mutans terug te dringen. "
    "Contra-indicaties en nevenwerkingen: niet als chronische dagelijkse spoeling bij gezonden; bruine verkleuring (wegpolijstbaar, vooraf melden), smaakstoornissen, slijmvliesirritatie, meer tandsteen, zelden zwelling van de parotis. Niet langer dan 10 dagen à 2 weken in hoge concentratie.",
    [
        ("Kationisch, bindt celwand; laag bacteriostatisch, hoog bactericide", 2),
        ("Substantiviteit 8-12 u", 2),
        ("Concentraties 0,2 / 0,12 / 0,05% en vormen (spoeling, gel, spray, lak)", 2),
        ("Techniek: na poetsen, ± 30 min na SLS-tandpasta", 2),
        ("Indicaties kortdurend (gingivitis, chirurgie, hoog cariësrisico)", 1),
        ("Nevenwerkingen: verkleuring, smaak, tandsteen, parotis; max 10 d-2 wk", 2),
    ],
)

T["chxlak"] = (
    "Een CHX-lak (vernis) wordt door de tandarts lokaal aangebracht om de bacteriële lading (S. mutans) plaatselijk te onderdrukken; het effect is tijdgebonden en aanvullend. "
    "Een fluoridelak (22.600 ppm) zet een hoge dosis fluoride af op het glazuur; bij die hoge concentratie vormt zich een calciumfluoridereservoir dat bij een zuuraanval fluoride vrijgeeft en zo demineralisatie remt en remineralisatie bevordert. "
    "Volgorde: eerst de CHX-lak om de biofilm te onderdrukken, daarna de fluoridelak. Beide op een gereinigde, droge tand, en daarna een tijd niet eten, drinken of spoelen.",
    [
        ("CHX-lak: lokaal antibacterieel, onderdrukt S. mutans, tijdelijk", 2),
        ("Fluoridelak: hoge concentratie, CaF₂-reservoir, de-/remineralisatie", 2),
        ("Volgorde: eerst CHX-lak, dan fluoridelak", 2),
        ("Gereinigde droge tand, daarna niet eten/spoelen", 1),
    ],
    "De volgorde (eerst CHX, dan fluoride) is een aanvulling uit Z2; ze staat niet expliciet in H6-H7.",
)

T["chxtandpasta"] = (
    "Klassieke tandpasta bevat SLS (natriumlaurylsulfaat), een anionisch detergens. CHX is kationisch: SLS bindt het CHX en inactiveert het, zodat de spoeling veel minder werkt. "
    "Advies: na het poetsen grondig uitspuwen en ongeveer 30 minuten wachten voor je met CHX spoelt, of een SLS-vrije tandpasta gebruiken. Om dezelfde reden zit CHX zelden in tandpasta (formuleringsproblemen, verkleuring, beperkt bewijs).",
    [
        ("SLS anionisch, CHX kationisch → inactivatie", 3),
        ("Impact: spoeling minder werkzaam", 1),
        ("Advies: ± 30 min wachten of SLS-vrije pasta", 2),
    ],
)

T["ecologisch"] = (
    "Volgens de ecologische plaquehypothese (Marsh) ontstaat cariës niet door de aanwezigheid van één bacterie, maar door een verandering in het milieu (bv. frequent suiker) die zuurproducerende en zuurbestendige bacteriën een concurrentievoordeel geeft: een dysbiose. "
    "Ecologische cariësbestrijding stuurt daarom het milieu bij in plaats van de biofilm uit te roeien: minder vaak suiker, fluoride (de-/remineralisatie), speekselstimulatie (kauwgom), xylitol (bacteriostatisch op S. mutans), en de alkaliproductie ondersteunen (arginine, ureum → ammoniak). "
    "Volledige uitroeiing is onrealistisch en langdurig breed antiseptisch gebruik kan resistentie en aanpassing stimuleren; antiseptica zoals CHX dus selectief en kortdurend, eventueel gevolgd door maatregelen die een gezonde flora bevorderen.",
    [
        ("Ecologische plaquehypothese: milieu → dysbiose", 2),
        ("Doel: milieu bijsturen, niet uitroeien", 2),
        ("Middelen: suikerfrequentie, fluoride, speeksel, xylitol, arginine", 2),
        ("Antiseptica selectief en kortdurend", 1),
    ],
)

T["ortho"] = (
    "Brackets en draden geven meer plaqueretentie; samen met suikerrijke of zure dranken stijgt het risico sterk, met witte vlekken rond de brackets en gingivitis. "
    "Basis: 2×/dag poetsen met 1450 ppm fluoridetandpasta (bij voorkeur gestabiliseerd tinfluoride, ook tegen gingivitis), uitspuwen, niet naspoelen; beugelborstel en eenbundelborstel, ragers of superfloss; zure en suikerrijke dranken vervangen door water. "
    "Extra bij verhoogd risico: een dagelijkse NaF-spoeling 0,05% (226 ppm) op een ander moment dan het poetsen, fluoridelak tijdens de behandeling (hangt niet af van therapietrouw), professionele reiniging, overleg met de orthodontist. "
    "Principe: orthodontie is onverstandig bij patiënten met persisterend actieve cariës ondanks intensieve risicocontrole.",
    [
        ("Meer plaqueretentie → witte vlekken, gingivitis", 1),
        ("1450 ppm 2×/dag, aangepaste borstels en interdentale middelen", 2),
        ("Dieet: zure/suikerrijke dranken → water", 1),
        ("Extra fluoride: spoeling 226 ppm ander moment, fluoridelak", 2),
        ("Geen orthodontie bij persisterend actieve cariës", 2),
    ],
)

T["whitening"] = (
    "Nee. Een whiteningtandpasta werkt alleen tegen extrinsieke verkleuring (koffie, thee, voeding) door abrasie of oppervlakteactieve stoffen; een witte vlek is een intrinsieke verandering in het glazuur (demineralisatie onder het oppervlak) en verdwijnt daar niet door. Whiteningpasta's hebben bovendien vaak een hoge RDA (abrasief). "
    "Bij witte vlekken: eerst de oorzaak aanpakken (plaque, dieet) en fluoride; daarna eventueel remineraliserende middelen zoals CPP-ACP-pasta of zelfassemblerende peptiden (SAP P11-4) bij niet-gecaviteerde letsels, of kunstharsinfiltratie voor een esthetisch resultaat.",
    [
        ("Whitening werkt enkel op extrinsieke verkleuring", 2),
        ("Witte vlek = intrinsieke demineralisatie, verdwijnt niet", 2),
        ("Whitening vaak hoge RDA", 1),
        ("Alternatief: fluoride, CPP-ACP, SAP, infiltratie", 2),
    ],
)

T["fwerking"] = (
    "Fluoride werkt vooral lokaal en post-eruptief, op drie manieren. "
    "(1) Demineralisatie remmen: fluoride in de vloeistof rond de kristallen maakt dat er bij een zuuraanval tussen pH 5,5 en 4,5 nog fluorapatiet (FAp) kan neerslaan terwijl hydroxyapatiet oplost: de effectieve kritische pH zakt (oplosbaarheidsdiagram: boven 5,5 veilig, 5,5-4,5 cariëszone, onder 4,5 lossen ook FAp en dus het glazuur op: erosie). "
    "(2) Remineralisatie versnellen: als de pH weer stijgt, trekt fluoride calcium en fosfaat aan en worden zuurbestendigere, gefluorideerde kristallen opgebouwd. "
    "(3) Een antibacterieel effect (remming van het enzym enolase) bestaat in het lab, maar is in de mond klinisch niet relevant. "
    "Het CaF₂-reservoir: bij hoge concentraties, een lage pH en een langere contacttijd slaat calciumfluoride neer op het oppervlak; dat lost op bij een zuuraanval en geeft dan fluoride vrij. "
    "Gevolg voor het advies: fluoride moet laag en vaak aanwezig zijn in de mond (2×/dag poetsen, niet naspoelen); 'harder glazuur' door ingebouwd fluoride (armour) is een mythe; fluoride neutraliseert het zuur niet en helpt nauwelijks tegen erosie onder pH 4,5.",
    [
        ("Werkt lokaal/post-eruptief, niet via inbouw (armour-mythe)", 2),
        ("Demineralisatie remmen: FAp slaat neer tussen pH 5,5 en 4,5", 2),
        ("Remineralisatie versnellen", 2),
        ("CaF₂-reservoir: hoge concentratie, lage pH, contacttijd; lost op bij zuur", 2),
        ("Antibacterieel (enolase) enkel in het lab", 1),
        ("Advies: laag en frequent, niet naspoelen; < pH 4,5 geen bescherming", 1),
    ],
)

T["hogef"] = (
    "Bij een hoge fluorideconcentratie, een lage pH en een langere contacttijd vormt zich calciumfluoride (CaF₂) op het tandoppervlak en in de plaque. Dat reservoir lost op bij een zuuraanval en geeft dan fluoride vrij, net wanneer het nodig is. "
    "Vormen (concentratieladder): spoeling 0,05% NaF (225 ppm, dagelijks) of 0,2% (900 ppm, wekelijks); tandpasta 5000 ppm (op voorschrift, in België niet op de markt); gel 12.300-12.500 ppm (wekelijks, thuis of in de praktijk, in mallen); lak 22.600 ppm (2-4×/jaar in de praktijk, ook bij kleuters); zilverdiaminefluoride 44.800 ppm (noodoplossing, zwarte verkleuring). Spoeling en gel vanaf 6 jaar (slikrisico). "
    "Wanneer adviseren: bij een verhoogd risico of actieve cariës bovenop de tandpasta: een droge mond (medicatie, radiotherapie: dagelijks 1% NaF-gel in mallen), orthodontie, actieve wortelcariës, falende plaquecontrole. Voor de meeste mensen volstaat 1000-1500 ppm tandpasta, en één hoge dosis per jaar volstaat niet: regelmaat telt.",
    [
        ("CaF₂-reservoir bij hoge concentratie, lage pH, contacttijd", 3),
        ("Vormen met concentraties (spoeling, gel, lak, 5000 ppm, SDF)", 2),
        ("Frequenties en leeftijd (spoeling/gel vanaf 6 jaar, lak 2-4×/jaar)", 1),
        ("Indicaties: hoog risico (droge mond, radiotherapie, ortho, wortelcariës)", 2),
        ("Standaard volstaat vaak; regelmaat belangrijker dan één hoge dosis", 1),
    ],
)

T["fbronnen"] = (
    "Fluoride komt binnen via drinkwater en mineraalwater, voeding en dranken (thee bevat veel fluoride), ingeslikte tandpasta (vooral bij jonge kinderen), mondspoelingen, gels, supplementen (tabletten, zout) en programma's zoals zout- of melkfluoridering. Water is de belangrijkste natuurlijke bron. "
    "Jonge kinderen slikken relatief veel tandpasta in (± de helft op 2 jaar, ± een kwart op 6 jaar). Mineraalwater kan veel fluoride bevatten (fluoriderijk mineraalwater tot 5-7 mg/L): boven 1,5 mg/L moet het etiket vermelden dat het niet geschikt is voor regelmatig gebruik door zuigelingen en kinderen onder 7 jaar (WHO-grens voor drinkwater 1,5 mg/L). "
    "Een 'optimale' dagdosis (0,05-0,07 mg/kg/dag) is in de praktijk niet bruikbaar; esthetisch storende fluorose wordt waarschijnlijk vanaf meer dan 0,1 mg/kg/dag. "
    "Advies: tel alle bronnen samen; juiste ppm en hoeveelheid tandpasta voor de leeftijd, uitspuwen; geen fluoriderijk mineraalwater voor flessenvoeding van zuigelingen; supplementen zijn zelden nodig.",
    [
        ("Bronnen: water/mineraalwater, voeding (thee), ingeslikte tandpasta, producten, supplementen", 2),
        ("Jonge kinderen slikken veel tandpasta in; cumulatieprincipe", 2),
        ("Mineraalwater > 1,5 mg/L: niet voor zuigelingen en kinderen < 7 j", 2),
        ("Optimale dosis niet bruikbaar; fluorose > 0,1 mg/kg/dag", 1),
        ("Advies: alle bronnen optellen, juiste dosering", 1),
    ],
    "Z2 noemt 0,05-0,07 mg/kg/dag als advies; H7 zegt dat die waarde in de praktijk niet bruikbaar is. Etiketregel is een aanvulling.",
)

T["fmetabolisme"] = (
    "Ingeslikt fluoride wordt snel opgenomen, vooral in de maag (als HF) en de dunne darm; op een lege maag is de opname het hoogst, en calcium, bv. uit melk, vermindert de opname met 60-90% door binding. "
    "Via het bloed gaat het naar alle weefsels en wordt het vooral in bot en in tanden in ontwikkeling opgeslagen; bot geeft het langzaam terug vrij. Zuigelingen houden tot ± 90% vast, volwassenen ± 50%. "
    "De uitscheiding gebeurt via de nieren; in zure urine wordt meer teruggeresorbeerd. Er is geen 'thermostaat' die de inname regelt. "
    "Gevaren: chronisch te veel tijdens de tandvorming (0-8 jaar) geeft fluorose, extreem langdurig veel geeft skeletfluorose; acuut te veel ineens geeft een intoxicatie. "
    "Implicaties: het voordeel is lokaal, het risico is systemisch. Bij jonge kinderen dus beperken wat ingeslikt wordt (juiste hoeveelheid tandpasta, toezicht), en bij accidentele inname melk geven (calcium bindt fluoride).",
    [
        ("Snelle opname maag/darm; calcium (melk) vermindert opname", 2),
        ("Opslag in bot en tanden in ontwikkeling; zuigelingen tot ± 90%, volwassenen ± 50%", 2),
        ("Uitscheiding via nieren; geen thermostaat", 1),
        ("Gevaren: fluorose, skeletfluorose, acute intoxicatie", 2),
        ("Implicatie: voordeel lokaal, risico systemisch; inslikken beperken bij kinderen", 2),
    ],
)

T["fsystemisch"] = (
    "Vroeger dacht men dat fluoride vooral werkte door inbouw in het glazuur tijdens de tandvorming (pre-eruptief, systemisch), en daarom gaf men tabletten of fluorideerde men het water. "
    "Nu weten we dat het effect vooral lokaal en post-eruptief is: fluoride moet in de mond aanwezig zijn op het moment van de zuuraanval (in Piracicaba daalde het fluoride in de plaque sterk toen de waterfluoridering onderbroken werd en steeg het weer na herstart: wat telt is een constante, lage aanwezigheid). "
    "Een systemisch supplement zoals een fluoridetablet werkt dus vooral lokaal als het in de mond oplost: laten zuigen, niet doorslikken. Waterfluoridering werkt ook vooral door meer fluoride in speeksel en biofilm. "
    "Systemisch toedienen houdt wel het risico op fluorose in. Fluoridetabletten zijn sinds 2002 niet meer vrij verkrijgbaar, en voor tabletten tijdens de zwangerschap is er geen bewijs.",
    [
        ("Effect vooral lokaal en post-eruptief, niet via inbouw", 3),
        ("Tablet werkt lokaal tijdens oplossen: laten zuigen", 2),
        ("Waterfluoridering = meer fluoride in de mond", 1),
        ("Risico fluorose; tabletten sinds 2002 niet vrij, zwangerschap geen bewijs", 1),
    ],
)

T["fchronisch"] = (
    "Chronisch te veel fluoride tijdens de tandvorming geeft tandfluorose: een hypomineralisatie (geen hypoplasie) van het glazuur, door een verstoorde maturatie. Kritisch zijn de jaren 0-8, voor de bovenste centrale incisieven vooral 15-30 maanden. Er is geen veilige drempel: hoe hoger de dosis, hoe ernstiger. "
    "Beeld: symmetrische, opake witte lijntjes of vlekken op homologe tanden (mild, TF 1-3), tot bruine verkleuring en putjes (matig 4-6, ernstig 7-9). Ernstige fluorose beschermt niet tegen cariës. "
    "Bij zeer langdurig hoge inname (10-20 mg/dag gedurende 10-20 jaar) ontstaat skeletfluorose. "
    "Advies: de juiste hoeveelheid en ppm tandpasta voor de leeftijd, toezicht en uitspuwen, alle bronnen samentellen (geen fluoriderijk mineraalwater voor zuigelingen, geen onnodige supplementen). Esthetisch storende vlekken kan je later behandelen, bv. met infiltratie.",
    [
        ("Tandfluorose = hypomineralisatie tijdens vorming (0-8 jaar)", 2),
        ("Geen veilige drempel; dosis bepaalt ernst (TF-index)", 2),
        ("Klinisch: symmetrische opake lijntjes tot bruine putjes", 1),
        ("Skeletfluorose bij zeer langdurig hoge inname", 1),
        ("Advies: juiste dosering tandpasta, bronnen optellen", 2),
    ],
)

T["facuut"] = (
    "Acute intoxicatie ontstaat bij het ineens inslikken van een grote hoeveelheid fluoride, bv. een kind dat tandpasta opeet. Fluoride vormt in de maag waterstoffluoride: misselijkheid, braken, buikpijn; bij hoge dosis ook stoornissen in het calciummetabolisme (hypocalciëmie) met mogelijk levensbedreigende gevolgen. "
    "Reken eerst uit: mg F = gram product × ppm / 1000; deel door het lichaamsgewicht. Voorbeeld: 25 g kindertandpasta van 1000 ppm bij 15 kg = 25 mg F = ± 1,7 mg/kg. "
    "Maatregelen: onder 5 mg/kg melk (of calcium) geven om fluoride te binden en het kind observeren; geen braken opwekken. Vanaf 5 mg/kg: naar het ziekenhuis. Vanaf 15 mg/kg: spoed (intraveneus calcium, bewaking). Bel bij twijfel het Antigifcentrum. Preventie: tandpasta buiten bereik van kinderen.",
    [
        ("Oorzaak en symptomen (maagdarm, calcium)", 1),
        ("Berekening mg F/kg (gram × ppm / 1000 / kg)", 2),
        ("< 5 mg/kg: melk, observeren, geen braken opwekken", 2),
        ("≥ 5 mg/kg ziekenhuis; ≥ 15 mg/kg spoed, IV calcium", 2),
        ("Antigifcentrum; tandpasta buiten bereik", 1),
    ],
)

T["waterfluoridering"] = (
    "Voordelen: bereikt de hele bevolking zonder inspanning of gedragsverandering, ook de kansengroepen; goedkoop; verhoogt het fluoride in speeksel en biofilm. Historisch gaf het een grote cariësdaling (Cochrane: 35% minder dmft en 26% minder DMFT), al is dat bewijs oud en sterk vertekend, en in het tijdperk van fluoridetandpasta is het extra effect kleiner (York: ± 15%). "
    "Nadelen: meer fluorose (bij 1 ppm ± 48% alle graden, ± 12,5% esthetisch storend); geen individuele keuze (ethisch debat, 'massamedicatie'); de dosis per persoon is niet te controleren; publieke ongerustheid (bv. over IQ, met een verband alleen bij hogere concentraties in observationele studies). "
    "België fluorideert het drinkwater niet; de preventie steunt hier op fluoridetandpasta.",
    [
        ("Voordeel: hele bevolking, ook kansengroepen, goedkoop", 2),
        ("Effect: historisch groot, nu kleiner door tandpasta; bewijs oud", 2),
        ("Nadeel: fluorose", 2),
        ("Nadeel: geen individuele keuze, dosis niet te controleren", 1),
        ("België fluorideert niet", 1),
    ],
)

T["fluoridebom"] = (
    "Een fluoridebom is verborgen dentinecariës onder een ogenschijnlijk gaaf, hard glazuuroppervlak. Fluoride versterkt vooral het oppervlak, zodat een letsel eronder kan doorgroeien in het dentine zonder zichtbare caviteit; het 'ontploft' pas als het oppervlak inzakt. "
    "Gevolg: bij visueel onderzoek mis je het, zodat cariëscijfers onderschat worden en vergelijkingen met de periode vóór het algemene fluoridegebruik lastig zijn. In de praktijk helpt een bitewing om het op te sporen.",
    [
        ("Verborgen dentinecariës onder hard oppervlak", 2),
        ("Fluoride versterkt vooral het oppervlak", 2),
        ("Gevolg: onderschatting bij visueel onderzoek", 2),
    ],
    "De uitleg van de fluoridebom is een aanvulling in de samenvatting (H3).",
)

T["sealinfil"] = (
    "Een fissuursealant is een dun laagje composiethars of glasionomeer dat occlusaal op pits en fissuren wordt aangebracht, zonder te boren. Het sluit plaqueretentieve zones af met een zuurresistent oppervlak, maakt het reliëf makkelijker te reinigen en sluit achterblijvende bacteriën op. Indicatie: vooral actieve, niet- of micro-gecaviteerde fissuurlaesies in doorbrekende molaren bij onvoldoende plaquecontrole; preventief op gave fissuren slechts selectief. "
    "Kunstharsinfiltratie is bedoeld voor approximale, niet-gecaviteerde laesies: na etsen met 15% HCl (om de oppervlaktelaag te verwijderen) en drogen met ethanol trekken capillaire krachten een vloeibare, ongevulde hars in de poriën van het laesielichaam, die daarna uitgehard wordt. "
    "Het verschil is dus vooral de plaats: de sealant ligt op de fissuren (occlusaal), de infiltrant zit in de laesie (approximaal). Beide zijn een deel van een plan en vervangen de niet-operatieve basis niet.",
    [
        ("Sealant: laagje op occlusale fissuren, afsluiten, geen boren", 2),
        ("Infiltratie: approximale niet-gecaviteerde laesie, hars in de poriën", 2),
        ("Techniek infiltratie: HCl-ets, ethanol, capillaire krachten, uitharden", 1),
        ("Kernverschil: occlusaal óp tegenover approximaal ín", 2),
        ("Beide aanvullend op niet-operatieve basis", 1),
    ],
)

T["verklikker"] = (
    "Een plaqueverklikker is een tablet of vloeistof die de plaque kleurt (bv. paars). Zo zie je in de stoel én thuis precies waar niet goed gepoetst wordt. "
    "Hij dient om de patiënt te motiveren en te instrueren (hands-on, met een spiegel, voor en na het poetsen), om het verband tussen biofilm en laesie te tonen en om de plaquecontrole te objectiveren en op te volgen. Bij een professionele reiniging kleur je eerst aan en na het polijsten opnieuw, om te controleren of alle plaque weg is.",
    [
        ("Kleurt de plaque zichtbaar", 2),
        ("Instructie en motivatie (tonen waar niet gepoetst)", 2),
        ("Objectiveren en opvolgen; controle bij PTC", 1),
    ],
)

T["stephan"] = (
    "De Stephan-curve beschrijft het verloop van de plaque-pH na suikerinname. Bacteriën vormen via glycolyse zuren (vooral melkzuur); de pH zakt binnen enkele minuten tot rond 5 (de zuurstoot). Zolang de pH onder de kritische pH zit (glazuur ± 5,5, worteldentine ± 6,2-6,7), verlaten mineralen het glazuur: demineralisatie. Daarna buffert en spoelt het speeksel en stijgt de pH traag terug: remineralisatie. Het hele verloop duurt ± 30-60 minuten. "
    "Belang: elke suikerinname geeft een zuurstoot, dus frequentie weegt zwaarder dan hoeveelheid.",
    [
        ("Verloop plaque-pH na suiker: snelle daling, trage stijging", 2),
        ("Kritische pH glazuur ± 5,5 (dentine hoger)", 2),
        ("Onder kritische pH demineralisatie, daarna remineralisatie door speeksel", 2),
        ("Duur 30-60 min; frequentie wint van hoeveelheid", 1),
    ],
)

T["dmft"] = (
    "De DMF-index (Klein en Palmer) meet de cariëservaring: de som van de tanden die aangetast zijn door cariës (D, decayed), ontbreken omwille van cariës (M, missing) en gevuld zijn omwille van cariës (F, filled). DMFT telt per tand, DMFS per tandvlak (fijner); kleine letters (dmf) voor het melkgebit. "
    "Voorbeeld: 1 aangetaste, 2 ontbrekende en 6 gevulde tanden geven DMFT = 9. De score is cumulatief en kan bij een persoon niet dalen. De gekozen drempel voor D (meestal D3, de dentinecaviteit) bepaalt de uitkomst.",
    [
        ("D + M + F omwille van cariës", 3),
        ("T per tand, S per vlak; dmf voor melkgebit", 1),
        ("Cumulatieve maat van cariëservaring", 2),
        ("Drempel (D3) beïnvloedt de score", 1),
    ],
)

T["mi"] = (
    "Motivational interviewing (MI) is een gespreksstijl die de patiënt helpt zelf te kiezen voor gedragsverandering, in plaats van te preken of te confronteren. Gedragsverandering is een proces (onverschillig, overwegen, beslissen en voorbereiden, doen en volhouden), en mensen veranderen sneller als ze zichzelf horen zeggen dat ze moeten veranderen. "
    "Technieken: open vragen, luisteren en samenvatten, geen vingerwijzen; sleutelwoorden rapport, empathie en vertrouwen. De zorgverlener is een gids, geen politieagent. Daarna een duidelijke, concrete boodschap in kleine, haalbare stappen; de patiënt krijgt autonomie en eigenaarschap. "
    "Effect: bij hoog-risico-immigranten gaf MI tegenover klassieke voorlichting na een jaar 68% minder nieuwe laesies (0,7 tegenover 1,9).",
    [
        ("Gespreksstijl die eigen motivatie aanspreekt, geen preek/confrontatie", 2),
        ("Open vragen, luisteren, samenvatten", 2),
        ("Rapport, empathie, vertrouwen; gids, geen politieagent", 2),
        ("Kleine haalbare stappen, autonomie", 1),
        ("Effect aangetoond (68% minder laesies)", 1),
    ],
)

T["5a"] = (
    "De korte rookstopinterventie volgens de 5 A's duurt maximaal 3 minuten. Ask: vraag iedere patiënt naar zijn rookstatus en noteer die. Advise: geef een duidelijk, persoonlijk advies om te stoppen, met kortetermijnvoordelen (adem, wondheling, esthetiek). Assess: wil de patiënt nu stoppen? Assist: bij ja een stopdatum, een folder en doorverwijzing (rookstopbegeleiding, huisarts); bij nee respecteren en later terugkomen. Arrange: een follow-up plannen (na 1-2 weken en 1-2 maanden). "
    "De tandarts ziet patiënten regelmatig en vaak nog gezond; 10-15% stopt minstens een jaar na zo'n kort advies. Een bloedonderzoek hoort er niet bij.",
    [
        ("Ask en Advise", 2),
        ("Assess (wil de patiënt nu stoppen?)", 1),
        ("Assist (stopdatum, doorverwijzen) en Arrange (follow-up)", 2),
        ("Max 3 minuten; effect 10-15%", 1),
    ],
)

T["passief"] = (
    "Passief roken (second-hand smoking) is het inademen van de rook die een roker uitademt of die van zijn sigaret komt. Third-hand smoking is het contact met rookresten die achterblijven op oppervlakken, kleding en meubels, via de handen en voorwerpen in de mond, ook als de roker niet meer in de kamer is. "
    "Kinderen zijn extra kwetsbaar (meer luchtweg- en oorinfecties, astma). Voor de mond: in Tandje de Voorste (Vlaanderen) werd een groot deel van de cariës bij 3- en 5-jarigen (25% en 44%) verklaard door blootstelling aan rook, ook na correctie voor confounders. "
    "Mogelijke mechanismen (niet bewezen): glazuurontwikkelingsstoornissen, meer luchtweginfecties (ander eet- en poetsgedrag, suikerhoudende siropen), snellere groei van S. mutans en minder bescherming door speeksel (mondademen). De tandarts bespreekt dit met rokende ouders (5 A's).",
    [
        ("Definitie second-hand (en verschil met third-hand)", 2),
        ("Kinderen extra kwetsbaar", 1),
        ("Tandje de Voorste: deel van de cariës verklaard door rookblootstelling", 2),
        ("Mogelijke mechanismen", 1),
        ("Rol tandarts: ouders aanspreken", 1),
    ],
)
