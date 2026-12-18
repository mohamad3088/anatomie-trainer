# wordt uitgevoerd binnen gen_vragen.py (q, J, F beschikbaar)

# ================================================================ REGELS
q("ex-wortel-rond", "regels", "MO2", "Bij welke snijtand is de wortel eerder rond in doorsnede, in plaats van breder V-L dan M-D?",
  [J("centrale bovensnijtand"),
   F("laterale bovensnijtand", "Volgt de algemene regel: wortel breder V-L dan M-D."),
   F("centrale ondersnijtand", "Ondersnijtanden hebben een afgeplatte wortel: M-D smal, V-L breed."),
   F("laterale ondersnijtand", "Ook afgeplat: M-D smal, V-L breed.")],
  "Algemene regel: de wortel van fronttanden is breder V-L dan M-D. Uitzondering: de centrale bovensnijtand, met een meer ronde wortel.",
  "Z1 › regels; H2 › 2.2 de wortel", ["t11"])

q("ex-symmetrisch", "regels", "MO2", "Welke tand is bij vestibulair aanzicht volledig symmetrisch, met een mesiaal vlak dat even recht is als het distale?",
  [J("centrale ondersnijtand"),
   F("laterale ondersnijtand", "Bij de LOST is het distaal vlak meer gebogen; de kroon lijkt naar distaal gekanteld."),
   F("centrale bovensnijtand", "Mesiaal recht, distaal convex: niet symmetrisch."),
   F("laterale bovensnijtand", "Distaal meer convex, snijrand schuin oplopend naar distaal."),
   F("onderhoektand", "Mesiaal loopt de kroon recht in de wortel over, distaal is convexer.")],
  "Algemene regel: mesiaal rechter, distaal meer convex. De centrale ondersnijtand is de uitzondering: perfect symmetrisch.",
  "Z1 › regels; H2 › 2.4", ["t41"])

q("ex-hoeken-gelijk", "regels", "MO2", "Bij welke definitieve snijtand zijn de mesio-incisale en de disto-incisale hoek allebei recht?",
  [J("centrale ondersnijtand"),
   F("centrale bovensnijtand", "M-I hoek bijna 90°, maar D-I hoek afgerond."),
   F("laterale bovensnijtand", "Bij 12 zijn beide hoeken meer afgerond."),
   F("laterale ondersnijtand", "De D-I hoek is meer afgerond dan de M-I hoek.")],
  "Algemene regel: M-I hoek recht, D-I hoek afgerond. Uitzondering: de centrale ondersnijtand (beide recht).",
  "Z1 › regels; H2 › 2.4", ["t41"])

q("ex-contact-gelijk", "regels", "MO2", "Bij welke tand liggen het mesiale en het distale contactpunt op dezelfde hoogte?",
  [J("centrale ondersnijtand"),
   F("laterale ondersnijtand", "Het distale contact ligt meer naar apicaal."),
   F("centrale bovensnijtand", "Mesiaal in het incisaal derde, distaal iets meer cervicaal."),
   F("eerste onderpremolaar", "Ook een uitzondering, maar een andere: het mesiale contactpunt ligt lager dan het distale."),
   F("bovenhoektand", "Het distale contactpunt ligt meer cervicaal, op de overgang midden-incisaal derde.")],
  "Algemene regel: mesiaal contactpunt hoger dan distaal. De centrale ondersnijtand heeft ze op dezelfde hoogte.",
  "Z1 › regels; H1 › 1.5 contactpunten", ["t41"])

q("ex-mesiale-arm-paar", "regels", "MO4", "Welke twee tanden hebben een mesiale cuspidearm die langer is dan de distale?",
  [J("eerste bovenpremolaar en bovenmelkhoektand"),
   F("eerste onderpremolaar en bovenmelkhoektand", "De eerste onderpremolaar en de bovenmelkhoektand delen een andere uitzondering: het lagere mesiale contactpunt."),
   F("eerste bovenpremolaar en eerste onderpremolaar", "De eerste onderpremolaar volgt de regel: top mesiaal, mesiale arm korter."),
   F("bovenhoektand en onderhoektand", "Bij alle definitieve hoektanden is de mesiale arm korter."),
   F("tweede bovenpremolaar en ondermelkhoektand", "Beide volgen de regel: kortere mesiale arm.")],
  "Algemene regel: mesiale cuspidearm korter (top iets mesiaal). Uitzonderingen: eerste bovenpremolaar en bovenmelkhoektand.",
  "Z1 › regels; H6 › 6.5 melkhoektanden", ["t14", "t53"])

q("ex-contact-lager-paar", "regels", "MO4", "Welke twee tanden hebben een mesiaal contactpunt dat lager (meer cervicaal) ligt dan het distale?",
  [J("eerste onderpremolaar en bovenmelkhoektand"),
   F("eerste bovenpremolaar en bovenmelkhoektand", "Dat paar deelt de langere mesiale cuspidearm, niet het lage contactpunt."),
   F("centrale ondersnijtand en eerste onderpremolaar", "Bij de centrale ondersnijtand liggen de contactpunten even hoog, niet lager."),
   F("eerste en tweede onderpremolaar", "De tweede onderpremolaar volgt de algemene regel."),
   F("ondermelkhoektand en eerste onderpremolaar", "De ondermelkhoektand heeft deze uitzondering niet; het is de bovenmelkhoektand.")],
  "Uitzonderingen op 'mesiaal contactpunt hoger': de centrale ondersnijtand (gelijk) en de eerste onderpremolaar en bovenmelkhoektand (mesiaal lager).",
  "Z1 › regels; H6 › 6.5 melkhoektanden", ["t44", "t53"])

q("ex-mmk-45", "regels", "MO4", "Bij welke premolaar verloopt de mesiale marginale kam schuin, onder ±45°?",
  [J("eerste onderpremolaar"),
   F("tweede onderpremolaar", "Bij de 2de OPM is de mesiale marginale kam meer horizontaal."),
   F("eerste bovenpremolaar", "Die heeft een mesiale marginale groeve over een horizontale marginale kam."),
   F("tweede bovenpremolaar", "Horizontale marginale kammen, zoals de algemene regel.")],
  "Marginale kammen van posterieure tanden lopen horizontaal, behalve de mesiale marginale kam van de eerste onderpremolaar (±45°, parallel aan de vestibulaire driehoekige kam).",
  "Z1 › regels; H4 › 4.5", ["t44"])

q("ex-mesiale-marginale-groeve", "regels", "MO4", "Welke premolaar heeft bijna altijd een mesiale marginale groeve?",
  [J("eerste bovenpremolaar"),
   F("tweede bovenpremolaar", "Bij 15 is die groeve weinig of niet aanwezig."),
   F("eerste onderpremolaar", "Die heeft een mesiolinguale groeve tussen de mesiale marginale kam en de linguale cuspide, geen mesiale marginale groeve."),
   F("tweede onderpremolaar", "Geen mesiale marginale groeve; bij 3 cuspides wel een groeve tussen de twee linguale cuspides.")],
  "De mesiale marginale groeve is een typische bijgroeve van de eerste bovenpremolaar en helpt mesiaal te bepalen.",
  "H4 › 4.4; H1 › 1.6 groeven", ["t14"])

q("ex-mesiale-concaviteit", "regels", "MO4", "Bij welke tand zit er cervicaal een concaviteit in het mesiale kroonvlak?",
  [J("eerste bovenpremolaar"),
   F("tweede bovenpremolaar", "Geen concaviteit in de kroon; de indeuking in de wortel is daar distaal duidelijker."),
   F("eerste onderpremolaar", "Die heeft een mesiolinguale indeuking van de occlusale outline, geen concaviteit cervicaal in het mesiaal vlak."),
   F("bovenhoektand", "De bovenhoektand heeft een deuk distovestibulair (incisaal aanzicht), niet mesiaal cervicaal.")],
  "De eerste bovenpremolaar heeft een mesiale concaviteit in de kroon (cervicaal) en een indeuking in de wortel.",
  "H4 › 4.4", ["t14"])

q("ex-centrale-fossa-pm", "regels", "MO4", "Welke premolaar heeft als enige een centrale fossa?",
  [J("tweede onderpremolaar met 3 cuspides"),
   F("tweede onderpremolaar met 2 cuspides", "Met 2 cuspides is de groeve U- of H-vormig en zijn er 2 fossae (mesiaal en distaal)."),
   F("eerste onderpremolaar", "Geen echte centrale groeve of fossa, maar een mesiale en distale put ('slangenogen')."),
   F("eerste bovenpremolaar", "Premolaar met 2 cuspides: 2 marginale fossae, met een lange centrale groeve."),
   F("tweede bovenpremolaar", "2 cuspides: 2 marginale fossae en een korte centrale groeve.")],
  "Een premolaar met 3 cuspides heeft 3 fossae (mesiaal, centraal, distaal); dat is enkel de tweede onderpremolaar met Y-vormige groeve.",
  "H4 › 4.5; H1 › 1.6 fossae", ["t45"])

q("ex-occlusaal-44", "regels", "MO4", "Welke occlusale beschrijving past bij de eerste onderpremolaar?",
  [J("diamant met mesiolinguale indeuking, prominente transversale kam en twee putjes"),
   F("vierkant met Y-vormige groeve en centrale fossa", "Dat is de tweede onderpremolaar met 3 cuspides."),
   F("rechthoekig en asymmetrisch met een lange centrale groeve", "Dat is de eerste bovenpremolaar."),
   F("rechthoekig en symmetrisch met een korte centrale groeve", "Dat is de tweede bovenpremolaar.")],
  "44 occlusaal: diamant (ruit), mesiolinguaal 'ingedeukt', prominente transversale kam, geen echte centrale groeve maar twee putjes ('slangenogen').",
  "H4 › 4.5; H4 › 4.6", ["t44"], beeld="fig/H4_p045.jpg")

q("ex-hoek-110", "regels", "MO4", "Welke tand heeft een vestibulaire cuspidehoek van ±110°?",
  [J("eerste onderpremolaar"),
   F("eerste bovenpremolaar", "105°."),
   F("tweede bovenpremolaar", "120°."),
   F("tweede onderpremolaar", "130°."),
   F("onderhoektand", "120°.")],
  "Cuspidehoeken: BHT 105°, OHT 120°, 1ste BPM 105°, 2de BPM 120°, 1ste OPM 110°, 2de OPM 130°.",
  "H4 › 4.5; H3 › 3.3", ["t44"])

q("ex-hoek-120-paar", "regels", "MO3", "Welke twee tanden hebben allebei een vestibulaire cuspidehoek van ±120°?",
  [J("onderhoektand en tweede bovenpremolaar"),
   F("bovenhoektand en eerste bovenpremolaar", "Die hebben allebei 105°."),
   F("eerste en tweede onderpremolaar", "110° en 130°."),
   F("onderhoektand en tweede onderpremolaar", "120° en 130°."),
   F("bovenhoektand en tweede bovenpremolaar", "105° en 120°.")],
  "Boven = 105° = scherp, onder = 120° = stomp bij de hoektanden; bij de bovenpremolaren 105° (1ste) en 120° (2de); onderpremolaren 110° en 130°.",
  "H3 › 3.3 ezelsbruggetje; H4 › 4.4", ["t43", "t15"])

q("ex-hoogste-46", "regels", "MO5", "Welke cuspide is de hoogste bij een eerste ondermolaar?",
  [J("ML"),
   F("MV", "De vestibulaire cuspides zijn lager dan de linguale."),
   F("DL", "De DL is de tweede hoogste."),
   F("D", "De distale cuspide is de kleinste en kortste."),
   F("mid-V (DV)", "Lager dan ML, DL en MV.")],
  "Hoogte bij 46: ML > DL > MV > mid-V > D.",
  "H5 › 5.4; TOL_46 notities", ["t46"])

q("ex-kleinste-46", "regels", "MO5", "Welke cuspide van de eerste ondermolaar is de kleinste en kortste?",
  [J("D"),
   F("DL", "De DL is na de ML de hoogste."),
   F("mid-V (DV)", "Groter dan de D: MV > DV > D."),
   F("MV", "De grootste vestibulaire cuspide."),
   F("ML", "De hoogste en grootste cuspide.")],
  "Grootte van de V-cuspides bij 46: MV > DV > D (kleinst, kortst).",
  "H5 › 5.4", ["t46"])

q("ex-grootste-16", "regels", "MO5", "Welke cuspide is de grootste bij de eerste bovenmolaar?",
  [J("MP"),
   F("MV", "De MV is de tweede grootste (MP > MV > DV > DP)."),
   F("DV", "Derde in grootte."),
   F("DP", "De kleinste van de vier."),
   F("knobbel van Carabelli", "De knobbel van Carabelli zit op de MP-cuspide en is wisselend in grootte; hij is geen hoofdcuspide.")],
  "Grootte bij 16: MP > MV > DV > DP, plus vaak de knobbel van Carabelli op de MP.",
  "H5 › 5.5; TOL_16 notities", ["t16"])

q("ex-55-vs-16", "regels", "MO6", "Waarin verschilt de tweede bovenmelkmolaar van de eerste definitieve bovenmolaar?",
  [J("de MV-cuspide is bijna even groot als de MP-cuspide"),
   F("hij heeft geen schuine kam", "Hij heeft wel een schuine kam van DV naar MP, net als 16."),
   F("hij heeft nooit een knobbel van Carabelli", "Hij heeft vaak een knobbel van Carabelli; dat werd op het proefexamen gevraagd."),
   F("hij heeft maar 2 wortels", "Hij heeft 3 wortels (P langste, MV, DV kortste), zoals 16.")],
  "55 lijkt op een kleine 16 (4 cuspides, schuine kam, vaak Carabelli, 3 wortels); verschil: MV bijna even groot als MP (bij 16 is MP de grootste).",
  "H6 › 6.5 tweede bovenmelkmolaar", ["t55", "t16"])

q("ex-75-breedste", "regels", "MO6", "Welke vestibulaire cuspide is de breedste bij de tweede ondermelkmolaar?",
  [J("de middelste vestibulaire cuspide"),
   F("de mesiovestibulaire cuspide", "Bij 46 is de MV de grootste; bij 75 zijn MV en D ongeveer even groot en is de middelste de breedste."),
   F("de distale cuspide", "Bij 75 is de D ongeveer even groot als de MV, niet de breedste."),
   F("de mesiolinguale cuspide", "Dat is een linguale cuspide; bij 75 zijn de twee linguale cuspides ongeveer gelijk.")],
  "75/85 lijkt op 46 (5 cuspides, W-groeve), maar de middelste V-cuspide is de breedste en MV en D zijn ongeveer even groot.",
  "H6 › 6.5 tweede ondermelkmolaar", ["t85", "t46"])

q("ex-dp-17", "regels", "MO5", "Welke cuspide is bij de tweede bovenmolaar duidelijk kleiner, variabel en soms afwezig?",
  [J("de distopalatale (DP)"),
   F("de distovestibulaire (DV)", "Die is kleiner dan de MV, maar altijd aanwezig."),
   F("de mesiopalatale (MP)", "De MP is de hoogste en grootste cuspide."),
   F("de mesiovestibulaire (MV)", "Groot en altijd aanwezig."),
   F("de knobbel van Carabelli", "Die is bij de tweede bovenmolaar niet 'soms' maar nooit aanwezig.")],
  "Bij 17 is de DP (DL) duidelijk kleiner en soms afwezig; dan zijn er 3 cuspides en is de outline hartvormig.",
  "H5 › 5.5; H5 › 5.7", ["t17"])

q("ex-niet-42", "regels", "MO2", "Wat klopt niet over de laterale ondersnijtand?",
  [J("het cingulum ligt centraal, zodat beide marginale kammen even lang zijn"),
   F("de D-I hoek is meer afgerond dan de M-I hoek", "Klopt: zo herken je makkelijk distaal."),
   F("de snijrand buigt aan de distale zijde om naar linguaal", "Klopt: de distolinguale twist."),
   F("het distale contactpunt ligt meer naar apicaal", "Klopt: zoals de algemene regel.")],
  "Bij 42 ligt het cingulum iets naar distaal, waardoor de mesiale marginale kam langer is. Een centraal cingulum met even lange kammen is de centrale ondersnijtand.",
  "H2 › 2.4", ["t42"])

q("ex-niet-13", "regels", "MO3", "Wat klopt niet over de bovenhoektand?",
  [J("de mesiale krooncontour loopt bijna recht over in de wortel"),
   F("de cuspidehoek is ±105°", "Klopt: scherper dan bij de onderhoektand (120°)."),
   F("incisaal zie je een deuk distovestibulair", "Klopt: de vestibulaire contour is asymmetrisch."),
   F("het slijtfacet ligt linguaal", "Klopt: bij boventanden linguaal, vaak diamantvormig op de cuspidetop."),
   F("het is de langste tand van de mond", "Klopt: kroon + wortel samen.")],
  "Bij de bovenhoektand zit mesiaal een duidelijke knik tussen kroon en wortel; de rechte overgang is het sterkste herkenningsteken van de onderhoektand.",
  "H3 › 3.3", ["t13"])

q("ex-niet-45", "regels", "MO4", "Wat klopt niet over de tweede onderpremolaar?",
  [J("de linguale cuspide is zeer klein en niet functioneel"),
   F("hij heeft vaak 3 cuspides, met de ML groter dan de DL", "Klopt."),
   F("de vestibulaire cuspidehoek is ±130°", "Klopt."),
   F("het mesiale contactpunt ligt hoger dan het distale", "Klopt: hij volgt de algemene regel.")],
  "Een zeer kleine, niet-functionele linguale cuspide hoort bij de eerste onderpremolaar; bij de tweede zijn de linguale cuspides groter en functioneel.",
  "H4 › 4.5", ["t45"])

q("ex-niet-47", "regels", "MO5", "Wat klopt niet over de tweede ondermolaar?",
  [J("hij heeft twee vestibulaire groeven"),
   F("hij heeft 4 cuspides met een kruisvormige groeve", "Klopt."),
   F("de occlusale outline is een rechthoek", "Klopt."),
   F("de wortels zijn meer parallel en vaak versmolten", "Klopt."),
   F("de ML-cuspide is de hoogste", "Klopt: ML > DL > MV > DV.")],
  "47 heeft één vestibulaire groeve; twee (MV en DV) is de eerste ondermolaar met 5 cuspides.",
  "H5 › 5.4", ["t47"])

q("ex-niet-16", "regels", "MO5", "Wat klopt niet over de eerste bovenmolaar?",
  [J("bij mesiaal aanzicht zie je de drie wortels"),
   F("de palatale wortel is de langste en banaanvormig", "Klopt."),
   F("de schuine kam loopt van de DV- naar de MP-cuspide", "Klopt."),
   F("in ±70% is er een knobbel van Carabelli", "Klopt."),
   F("de occlusale outline is een parallellogram", "Klopt.")],
  "Van mesiaal zie je maar 2 wortels: de MV-wortel verbergt de kortere, smallere DV-wortel.",
  "H5 › 5.5 per aanzicht", ["t16"])

q("ex-taper-16", "regels", "MO5", "Bij welke tand wordt de kroon nauwelijks smaller van vestibulair naar linguaal, door een grote distopalatale cuspide?",
  [J("eerste bovenmolaar"),
   F("tweede bovenmolaar", "Die versmalt duidelijk naar palataal, door de kleine DP-cuspide."),
   F("eerste ondermolaar", "Die heeft meer taper naar linguaal (door de 3 vestibulaire cuspides)."),
   F("tweede ondermolaar", "Volgt de algemene regel: kroon smaller naar linguaal.")],
  "Algemene regel: de kroon van molaren versmalt naar linguaal. Uitzondering: eerste bovenmolaren met een grote distolinguale (DP) cuspide.",
  "Z1 › regels; H5 › 5.2", ["t16"])

q("ex-wortel-recht", "regels", "MO3", "Welke tand heeft vaak een rechte wortel, zonder de gebruikelijke buiging naar distaal?",
  [J("onderhoektand"),
   F("bovenhoektand", "Bij de bovenhoektand is de distale buiging juist meer uitgesproken."),
   F("laterale bovensnijtand", "De wortelpunt buigt naar distaal."),
   F("eerste bovenpremolaar", "Het apicaal derde buigt iets naar distaal, zoals bij alle premolaren.")],
  "Wortelpunt buigt naar distaal, maar de centrale bovensnijtand en de onderhoektand hebben vaak een rechte wortel.",
  "Z1 › regels; H3 › 3.2", ["t43"])

q("ex-melkfront-wortel", "regels", "MO6", "In welke richting buigt de wortelpunt van melkfronttanden in het apicaal derde?",
  [J("naar vestibulair"),
   F("naar distaal", "Dat is de algemene regel voor definitieve tanden."),
   F("naar linguaal", "Juist niet: de kroon van de opvolger zit linguaal achter de wortelpunt, en de wortel buigt ervan weg."),
   F("naar mesiaal", "Geen enkele tandgroep heeft die regel.")],
  "Melkfronttanden buigen in het apicaal derde naar vestibulair (labiaal), omdat de kroon van de definitieve opvolger palatinaal/linguaal achter de wortelpunt klaarzit.",
  "H6 › 6.4 melkfronttanden; Z1 › regels", ["t51", "t53"])

q("ex-snijrand-onder", "regels", "MO2", "Waar ligt de snijrand van een ondersnijtand ten opzichte van de wortelas, bij proximaal aanzicht?",
  [J("iets linguaal van de as"),
   F("iets vestibulair van de as", "Dat geldt voor bovensnijtanden."),
   F("precies op de as", "Hij ligt niet op de as: boven vestibulair, onder linguaal."),
   F("vestibulair bij de centrale, linguaal bij de laterale", "Dezelfde regel geldt voor beide ondersnijtanden.")],
  "Snijrand/cuspidetop t.o.v. de wortelas: boven vestibulair, onder linguaal. Teken dat zo in het M-kader.",
  "H2 › 2.5; Z1 › vaste regels", ["t41", "t42"])

q("ex-slijtfacet-43", "regels", "MO3", "Waar ligt het slijtfacet van een onderhoektand?",
  [J("vestibulair"),
   F("linguaal", "Linguaal is het slijtfacet van boventanden."),
   F("linguaal, diamantvormig op de cuspidetop", "Dat beschrijft de bovenhoektand."),
   F("er ontstaat geen slijtfacet op hoektanden", "Hoektanden slijten zoals snijtanden: boven linguaal, onder vestibulair.")],
  "De bovensnij- en bovenhoektanden staan vóór de ondertanden; de vestibulaire kant van de ondertand glijdt langs de linguale kant van de boventand.",
  "H3 › 3.2 slijtage; H2 › 2.1", ["t43"], beeld="fig/H3_s026.jpg")

q("ex-melk-mesiaal-contact", "regels", "MO6", "Welke melktand heeft een mesiaal contactpunt dat meer cervicaal ligt dan het distale?",
  [J("bovenmelkhoektand"),
   F("ondermelkhoektand", "Lijkt op de bovenmelkhoektand maar heeft deze uitzondering niet; zijn mesiale arm is ook korter."),
   F("centrale bovenmelksnijtand", "Scherpe M-I hoek en stompe D-I hoek zoals de definitieve: geen uitzondering op de contactpunten."),
   F("eerste ondermelkmolaar", "Die heeft een prominente mesiale marginale kam, geen lager mesiaal contact.")],
  "De bovenmelkhoektand heeft twee unieke uitzonderingen: mesiaal contactpunt lager én mesiale cuspidearm langer.",
  "H6 › 6.5 melkhoektanden", ["t53"])

q("ex-51-breed", "regels", "MO6", "Welke melksnijtand is breder M-D dan hoog?",
  [J("centrale bovenmelksnijtand"),
   F("laterale bovenmelksnijtand", "Minder breed M-D, even hoog als 51."),
   F("centrale ondermelksnijtand", "De kleinste en smalste melktanden zijn de ondersnijtanden."),
   F("laterale ondermelksnijtand", "Langer C-I dan breed, zoals alle melksnijtanden behalve 51.")],
  "Alle melksnijtanden zijn langer C-I dan breed M-D, behalve de centrale bovenmelksnijtand (51).",
  "H6 › 6.5 melksnijtanden", ["t51"])

q("ex-liggende-8", "regels", "MO6", "Welke melkmolaar heeft occlusaal de vorm van een liggende 8?",
  [J("eerste ondermelkmolaar"),
   F("eerste bovenmelkmolaar", "Die lijkt op een bovenpremolaar, met een H-vormige groeve."),
   F("tweede ondermelkmolaar", "Die lijkt op 46: 5 cuspides en een W-groeve."),
   F("tweede bovenmelkmolaar", "Die lijkt op 16: schuine kam en vaak Carabelli.")],
  "Eerste ondermelkmolaar: lijkt op niets; outline als een liggende 8, met prominente mesiale marginale kam en MV-bolling.",
  "H6 › 6.5 eerste ondermelkmolaar; Z1 › elke tand in één zin", ["t84"])

q("ex-groeve-54", "regels", "MO6", "Welke vorm heeft het occlusale groevepatroon van de eerste bovenmelkmolaar?",
  [J("H-vormig"),
   F("W-vormig", "Dat is de tweede ondermelkmolaar (en 46)."),
   F("Y-vormig", "Dat is de tweede onderpremolaar met 3 cuspides."),
   F("kruisvormig", "Dat is de tweede ondermolaar.")],
  "De eerste bovenmelkmolaar lijkt op een bovenpremolaar; de groeven vormen een H.",
  "H6 › 6.5 eerste bovenmelkmolaar", ["t54"])

q("ex-twee-wortels-14", "regels", "MO4", "Een bovenpremolaar heeft twee wortels. Welke tand is het meestal?",
  [J("eerste bovenpremolaar"),
   F("tweede bovenpremolaar", "Die heeft gewoonlijk één wortel."),
   F("eerste onderpremolaar", "Een onderpremolaar heeft één wortel; bovendien is de vraag over een bovenpremolaar."),
   F("eerste bovenmelkmolaar", "Die heeft drie wortels en is geen premolaar.")],
  "Twee wortels (V en P, met furcatie, P korter) → eerste bovenpremolaar; één wortel → meestal tweede bovenpremolaar. (De prof verspreekt zich daar één keer in de opname.)",
  "H4 › 4.4", ["t14"])

q("ex-mesiolinguale-indeuking", "regels", "MO4", "Waar zie je op deze eerste onderpremolaar de typische indeuking van de occlusale outline?",
  [J("mesiolinguaal"),
   F("distolinguaal", "De indeuking ligt aan de mesiale kant, waar de mesiale marginale kam schuin (45°) afloopt."),
   F("mesiovestibulair", "De vestibulaire contour is bol; de indeuking is linguaal."),
   F("in het midden van het vestibulair vlak", "Dat zou een vestibulaire groeve zijn; 44 heeft een diamantvorm met een mesiolinguale indeuking.")],
  "44 occlusaal: diamant met mesiolinguale indeuking ('pushed in'); het M-L vlak maakt 45° met het L-vlak.",
  "H4 › 4.5", ["t44"], beeld="fig/H4_p042.jpg")

# ================================================================ DOORBRAAK
q("ex-door-cos", "doorbraak", "MO6", "Op welke leeftijd breekt de centrale ondermelksnijtand gemiddeld door?",
  [J("6 maanden"),
   F("7 maanden", "Dat is de laterale ondermelksnijtand."),
   F("7½ maand", "Dat is de centrale bovenmelksnijtand."),
   F("9 maanden", "Dat is de laterale bovenmelksnijtand."),
   F("12 maanden", "Dat is de eerste ondermelkmolaar.")],
  "Melkgebit (maanden): 6 COS – 7 LOS – 7½ CBS – 9 LBS – 12 1ste OMM – 14 1ste BMM – 16 OHT – 18 BHT – 20 2de OMM – 24–30 2de BMM.",
  "H6 › 6.2 doorbraaktijden melkgebit", ["t81"])

q("ex-door-lbs", "doorbraak", "MO6", "Welke melksnijtand breekt als laatste door?",
  [J("laterale bovenmelksnijtand"),
   F("centrale bovenmelksnijtand", "7½ maand, vóór de laterale bovensnijtand (9)."),
   F("laterale ondermelksnijtand", "7 maanden."),
   F("centrale ondermelksnijtand", "6 maanden: de eerste van allemaal.")],
  "Binnen elke groep komt de onderkaak eerst; de laterale bovenmelksnijtand (9 maanden) sluit de snijtanden af.",
  "H6 › 6.2 doorbraaktijden melkgebit", ["t52"])

q("ex-door-16m", "doorbraak", "MO6", "Welke melktand breekt gemiddeld door op ±16 maanden?",
  [J("ondermelkhoektand"),
   F("bovenmelkhoektand", "18 maanden."),
   F("eerste bovenmelkmolaar", "14 maanden."),
   F("tweede ondermelkmolaar", "20 maanden."),
   F("eerste ondermelkmolaar", "12 maanden.")],
  "Na de eerste melkmolaren (12/14) komen de hoektanden (onder 16, boven 18), dan de tweede melkmolaren (20, 24–30).",
  "H6 › 6.2 doorbraaktijden melkgebit", ["t83"])

q("ex-door-laatste-melk", "doorbraak", "MO6", "Welke melktand breekt als laatste door?",
  [J("tweede bovenmelkmolaar"),
   F("tweede ondermelkmolaar", "20 maanden; onder vóór boven."),
   F("bovenmelkhoektand", "18 maanden."),
   F("eerste bovenmelkmolaar", "14 maanden.")],
  "De tweede bovenmelkmolaar breekt door op 24–30 maanden; daarna is het melkgebit volledig.",
  "H6 › 6.2 doorbraaktijden melkgebit", ["t55"])

q("ex-door-volgorde-melk", "doorbraak", "MO6", "Wat is de volgorde van doorbraak per groep in het melkgebit?",
  [J("snijtanden – eerste melkmolaren – hoektanden – tweede melkmolaren"),
   F("snijtanden – hoektanden – eerste melkmolaren – tweede melkmolaren", "De hoektand slaat een beurt over: hij komt pas na de eerste melkmolaar."),
   F("eerste melkmolaren – snijtanden – hoektanden – tweede melkmolaren", "De snijtanden komen eerst (vanaf 6 maanden)."),
   F("snijtanden – eerste melkmolaren – tweede melkmolaren – hoektanden", "De hoektanden (16–18 m) komen vóór de tweede melkmolaren (20–30 m).")],
  "Ezelsbruggetje S – M – H – M: Snijtanden, eerste Melkmolaren, Hoektanden, tweede Melkmolaren. Onder vóór boven.",
  "H6 › 6.2 ezelsbruggetje")

q("ex-door-bht", "doorbraak", "MO6", "Wanneer breekt de definitieve bovenhoektand gemiddeld door?",
  [J("11–12 jaar"),
   F("9–10 jaar", "Dat is de onderhoektand."),
   F("10–11 jaar", "Dat is de eerste bovenpremolaar."),
   F("12–13 jaar", "Dat is de tweede molaar."),
   F("8–9 jaar", "Dat is de laterale bovensnijtand.")],
  "De bovenhoektand breekt pas na de premolaren door (11–12 jaar); de onderhoektand ervóór (9–10 jaar).",
  "H6 › 6.2 doorbraaktijden definitief gebit", ["t13"])

q("ex-door-m2", "doorbraak", "MO6", "Wanneer breekt de tweede definitieve molaar gemiddeld door?",
  [J("12–13 jaar"),
   F("6–7 jaar", "Dat is de eerste molaar."),
   F("10–12 jaar", "Dat zijn de premolaren."),
   F("17–22 jaar", "Dat is de derde molaar.")],
  "'6-jaarsmolaar en 12-jaarsmolaar': alles wat wisselt, wisselt ertussen.",
  "H6 › 6.2 ezelsbruggetje", ["t17", "t47"])

q("ex-door-eerste-def", "doorbraak", "MO6", "Welke definitieve tanden breken als eerste door?",
  [J("de eerste molaren, vrijwel samen met de centrale ondersnijtanden"),
   F("de centrale bovensnijtanden", "Die komen pas op 7–8 jaar, een jaar later dan onder."),
   F("de eerste premolaren", "10–12 jaar."),
   F("de laterale ondersnijtanden", "7–8 jaar, na de centrale ondersnijtanden.")],
  "Rond 6 jaar: de eerste molaren (6–7) en de centrale ondersnijtanden (6–7).",
  "H6 › 6.2 doorbraaktijden definitief gebit", ["t16", "t46", "t41"])

q("ex-door-voorganger-m1", "doorbraak", "MO6", "Welke melktand is de voorganger van de eerste definitieve bovenmolaar?",
  [J("geen: molaren breken door distaal van de tweede melkmolaar"),
   F("de tweede bovenmelkmolaar", "Die wordt opgevolgd door de tweede bovenpremolaar."),
   F("de eerste bovenmelkmolaar", "Die wordt opgevolgd door de eerste bovenpremolaar."),
   F("de bovenmelkhoektand", "Die wordt opgevolgd door de bovenhoektand.")],
  "De drie definitieve molaren hebben geen voorganger; ze breken door achter de tweede melkmolaar.",
  "H6 › 6.1", ["t16"])

q("ex-door-onder-85", "doorbraak", "MO6", "Welke definitieve tand zit klaar onder 85?",
  [J("45"),
   F("46", "46 breekt door distaal van 85 en heeft geen voorganger."),
   F("44", "44 zit onder 84."),
   F("35", "35 zit onder 75 (linkerkant)."),
   F("15", "15 is de bovenkaak (onder 55).")],
  "85 = rechter tweede ondermelkmolaar (kwadrant 8 → 4). Een tweede melkmolaar wordt opgevolgd door de tweede premolaar: 45.",
  "H1 › 1.2; H6 › 6.1", ["t85", "t45"])

q("ex-door-onder-63", "doorbraak", "MO6", "Welke definitieve tand vervangt 63?",
  [J("23"),
   F("13", "13 vervangt 53 (rechterkant)."),
   F("33", "33 vervangt 73 (onderkaak)."),
   F("24", "24 vervangt 64, de eerste melkmolaar."),
   F("22", "22 vervangt 62.")],
  "63 = linker bovenmelkhoektand (kwadrant 6 → 2); zelfde tweede cijfer: 23.",
  "H1 › 1.2", ["t53", "t13"])

q("ex-door-onder-54", "doorbraak", "MO6", "Welke definitieve tand zit klaar onder 54?",
  [J("14"),
   F("16", "16 breekt door achter de tweede melkmolaar en heeft geen voorganger."),
   F("24", "24 zit onder 64 (linkerkant)."),
   F("44", "44 zit onder 84 (onderkaak)."),
   F("15", "15 zit onder 55, de tweede melkmolaar.")],
  "Een eerste melkmolaar (x4) wordt opgevolgd door de eerste premolaar (x4): onder 54 zit 14.",
  "H1 › 1.2 let op", ["t54", "t14"])

q("ex-door-premolaren-vervangen", "doorbraak", "MO6", "Welke melktanden worden door de premolaren vervangen?",
  [J("de melkmolaren"),
   F("de melkhoektanden", "Die worden door de definitieve hoektanden vervangen."),
   F("de melkmolaren en de melkhoektanden", "Alleen de melkmolaren; de hoektanden vervangen de melkhoektanden."),
   F("geen: premolaren hebben geen voorganger", "Dat geldt voor de molaren, niet voor de premolaren.")],
  "Het melkgebit heeft geen premolaren; de premolaren komen op de plaats van de melkmolaren.",
  "H1 › 1.1; H6 › 6.1")

q("ex-door-wisselgebit", "doorbraak", "MO6", "Tussen welke leeftijden spreekt men van het wisselgebit?",
  [J("6–12 jaar"),
   F("2–6 jaar", "Dan zijn alle 20 melktanden aanwezig, nog geen definitieve."),
   F("6 maanden – 2 jaar", "Dan breken de melktanden door."),
   F("12–15 jaar", "Vanaf ±12 jaar staan er enkel definitieve tanden (volledig in occlusie rond 15 jaar).")],
  "Vanaf 6 jaar (eerste molaar) staan melk- en definitieve tanden samen in de mond tot ±12 jaar.",
  "H6 › 6.2 het grote schema")

q("ex-door-aantal-13m", "doorbraak", "MO6", "Hoeveel tanden staan er gemiddeld in de mond van een kind van 13 maanden?",
  [J("10"),
   F("4", "Op 7 maanden zijn er 4 (centrale en laterale ondersnijtanden)."),
   F("8", "Op 9–11 maanden: alle 8 melksnijtanden; op 12 maanden komen de eerste ondermelkmolaren erbij."),
   F("12", "Pas op 14 maanden komen de eerste bovenmelkmolaren erbij."),
   F("20", "Alle melktanden staan er pas na 24–30 maanden.")],
  "8 melksnijtanden (6–9 m) + 2 eerste ondermelkmolaren (12 m) = 10; de eerste bovenmelkmolaren volgen op 14 maanden.",
  "H6 › 6.2 doorbraaktijden melkgebit")

q("ex-door-aantal-13j", "doorbraak", "MO6", "Hoeveel tanden staan er gemiddeld in de mond van een 13-jarige?",
  [J("28"),
   F("24", "Dan ontbreken de tweede molaren, die op 12–13 jaar doorbreken."),
   F("32", "De derde molaren komen pas op 17–22 jaar."),
   F("20", "20 is het melkgebit.")],
  "Op 13 jaar zijn alle definitieve tanden behalve de wijsheidstanden er: 32 − 4 = 28.",
  "H6 › 6.2 doorbraaktijden definitief gebit")

q("ex-door-aantal-def-6", "doorbraak", "MO6", "Hoeveel definitieve tanden heeft een kind van 6½ jaar gemiddeld in de mond?",
  [J("6"),
   F("4", "Naast de 4 eerste molaren zijn ook de 2 centrale ondersnijtanden (6–7 jaar) er."),
   F("8", "De laterale ondersnijtanden komen pas op 7–8 jaar."),
   F("10", "De centrale bovensnijtanden (7–8) en laterale ondersnijtanden (7–8) zijn er nog niet."),
   F("0", "Vanaf 6 jaar breken de eerste molaren door.")],
  "Op 6–7 jaar: 4 eerste molaren + 2 centrale ondersnijtanden = 6 definitieve tanden.",
  "H6 › 6.2 doorbraaktijden definitief gebit")

q("ex-door-alleen-melk", "doorbraak", "MO6", "Een kind heeft alle 20 melktanden en nog geen enkele definitieve tand. Hoe oud is het?",
  [J("tussen 2 en 6 jaar (bv. ±4–5 jaar)"),
   F("tussen 6 maanden en 2 jaar", "Dan zijn nog niet alle melktanden doorgebroken (de tweede bovenmelkmolaar komt op 24–30 m)."),
   F("tussen 6 en 8 jaar", "Vanaf 6 jaar breekt de eerste molaar door achter de tweede melkmolaar."),
   F("tussen 8 en 10 jaar", "Dan zijn de snijtanden al gewisseld.")],
  "2–6 jaar: volledig melkgebit; zodra de eerste definitieve molaar er is: minstens 6–7 jaar.",
  "H6 › 6.3", beeld=None)

q("ex-door-leeftijd-89", "doorbraak", "MO6", "Boven en onder staan definitieve centrale en laterale snijtanden, melkhoektanden, eerste en tweede melkmolaren en de eerste definitieve molaren. Vermoedelijke leeftijd?",
  [J("8–9 jaar"),
   F("6–7 jaar", "Op 6–7 jaar zijn de bovensnijtanden nog melktanden."),
   F("9–10 jaar", "Op 9–10 jaar is de onderhoektand al gewisseld."),
   F("10–11 jaar", "Dan zouden ook de onderhoektand en de eerste premolaren er staan.")],
  "Laatst doorgebroken: de laterale bovensnijtand (8–9) → ondergrens; eerste die ontbreekt: de onderhoektand (9–10) → bovengrens.",
  "H6 › 6.3 voorbeeld uit de les", beeld="fig/H6_p023.jpg")

q("ex-door-leeftijd-67", "doorbraak", "MO6", "Naast melktanden staan de vier eerste definitieve molaren en de definitieve centrale ondersnijtanden in de mond; de bovensnijtanden zijn nog melktanden. Vermoedelijke leeftijd?",
  [J("6–7 jaar"),
   F("4–5 jaar", "Dan staat er nog geen enkele definitieve tand."),
   F("8–9 jaar", "Op 8–9 jaar zijn ook de bovensnijtanden en laterale ondersnijtanden gewisseld."),
   F("9–10 jaar", "Dan is ook de onderhoektand al doorgebroken.")],
  "Eerste molaren en centrale ondersnijtanden (6–7) → ondergrens; centrale bovensnijtanden (7–8) ontbreken nog → bovengrens.",
  "H6 › 6.3; H6 › 6.2")

q("ex-door-leeftijd-1213", "doorbraak", "MO6", "Alle definitieve tanden behalve de derde molaren staan in de mond; de tweede molaren zijn net doorgebroken. Vermoedelijke leeftijd?",
  [J("12–13 jaar"),
   F("10–11 jaar", "Op 10–11 jaar zijn de bovenhoektanden en tweede molaren er nog niet."),
   F("15–17 jaar", "Rond 15 jaar zijn alle definitieve tanden in occlusie; 'net doorgebroken' tweede molaren wijzen op 12–13 jaar."),
   F("17–22 jaar", "Dan breken de derde molaren door.")],
  "Tweede molaren 12–13 jaar; derde molaren 17–22 jaar.",
  "H6 › 6.2 doorbraaktijden definitief gebit")

q("ex-door-kroon-def", "doorbraak", "MO6", "Wanneer is de kroon van een definitieve tand gemiddeld volledig gevormd?",
  [J("±3 (tot 4) jaar vóór de doorbraak"),
   F("op het moment van de doorbraak", "De kroon is al jaren klaar; tijdens de doorbraak vormt de wortel nog."),
   F("±3 jaar na de doorbraak", "Dat is de wortel die ±3 jaar na de doorbraak klaar is."),
   F("±10 maanden na het begin van de kroonvorming", "Dat geldt voor de melktanden.")],
  "Definitieve tanden: kroon klaar ±3–4 jaar vóór de doorbraak, wortel klaar ±3 jaar erna.",
  "H6 › 6.2 kroon- en wortelvorming")

q("ex-door-wortel-melk", "doorbraak", "MO6", "Wanneer is de wortel van een melktand volledig gevormd?",
  [J("1½ tot 3 jaar na de doorbraak"),
   F("vóór de doorbraak", "De wortel vormt tijdens de doorbraak en is pas later klaar."),
   F("±3–4 jaar vóór de doorbraak", "Dat is de kroon van een definitieve tand."),
   F("pas op 6 jaar, bij het begin van het wisselgebit", "Rond 6–12 jaar resorberen de melkwortels juist.")],
  "Melktanden: kroonvorming vanaf de 6de maand in utero, ±10 maanden later klaar; wortel klaar 1½–3 jaar na de doorbraak.",
  "H6 › 6.2 kroon- en wortelvorming")

q("ex-door-crowding", "doorbraak", "MO6", "Wat is het belangrijkste gevolg als melkmolaren te vroeg getrokken worden?",
  [J("de buurtanden schuiven in de lege ruimte, waardoor er te weinig plaats is voor de opvolger"),
   F("de premolaar breekt sneller door", "De opvolger komt niet sneller; hij krijgt te weinig plaats."),
   F("de eerste definitieve molaar breekt niet door", "Die breekt door achter de tweede melkmolaar en heeft geen voorganger nodig."),
   F("er is geen gevolg: melkmolaren worden toch vervangen", "Het melkgebit houdt juist de ruimte vrij voor de opvolgers.")],
  "Een functie van het melkgebit is ruimte behouden; bij vroeg verlies kan de tweede premolaar niet doorbreken of breekt de hoektand buiten de boog door (crowding).",
  "H6 › 6.1 functies van het melkgebit", beeld="fig/H6_p013.jpg")

# ================================================================ THEORIE
q("ex-th-kwadrant-36", "theorie", "MO1", "In welk kwadrant (van de patiënt) staat tand 36?",
  [J("linksonder"),
   F("rechtsonder", "Rechtsonder is kwadrant 4 (41–48)."),
   F("linksboven", "Linksboven is kwadrant 2 (21–28)."),
   F("rechtsboven", "Rechtsboven is kwadrant 1 (11–18).")],
  "FDI: 1 rechtsboven, 2 linksboven, 3 linksonder, 4 rechtsonder (van de patiënt). 36 = linker eerste ondermolaar.",
  "H1 › 1.2", ["t46"])

q("ex-th-fdi-75", "theorie", "MO1", "Welk FDI-nummer heeft de linker tweede ondermelkmolaar?",
  [J("75"),
   F("85", "85 is de rechterkant (kwadrant 8 = rechtsonder melk)."),
   F("65", "65 is de linker tweede bovenmelkmolaar."),
   F("35", "35 is de definitieve tweede premolaar linksonder."),
   F("74", "74 is de linker eerste ondermelkmolaar.")],
  "Melktanden: definitief kwadrantcijfer + 4 (linksonder 3 → 7); tweede melkmolaar = 5.",
  "H1 › 1.2 ezelsbruggetje", ["t85"])

q("ex-th-fdi-22", "theorie", "MO1", "Welke tand is 22?",
  [J("linker laterale bovensnijtand"),
   F("rechter laterale bovensnijtand", "Dat is 12."),
   F("linker laterale ondersnijtand", "Dat is 32."),
   F("linker laterale bovenmelksnijtand", "Dat is 62.")],
  "Eerste cijfer = kwadrant (2 = linksboven), tweede = plaats vanaf de middellijn (2 = laterale snijtand).",
  "H1 › 1.2", ["t12"])

q("ex-th-premolaren-melk", "theorie", "MO1", "Hoeveel premolaren telt het melkgebit?",
  [J("0"),
   F("4", "Het melkgebit heeft geen premolaren; per kwadrant zijn er 2 melkmolaren."),
   F("8", "8 premolaren heeft het definitief gebit."),
   F("12", "12 is het aantal definitieve molaren.")],
  "Melkgebit: 8 snijtanden, 4 hoektanden, 0 premolaren, 8 melkmolaren = 20.",
  "H1 › 1.1")

q("ex-th-klinische-kroon", "theorie", "MO1", "Een oudere patiënt heeft tandvleesterugtrekking. Wat geldt voor de kroon?",
  [J("de klinische kroon is groter dan de anatomische kroon"),
   F("de klinische kroon is kleiner dan de anatomische kroon", "Dat is bij een jonge patiënt, waar het tandvlees nog een stuk glazuur bedekt."),
   F("klinische en anatomische kroon zijn altijd gelijk", "De klinische kroon hangt af van de tandvleesrand, de anatomische niet."),
   F("de anatomische kroon wordt groter", "De anatomische kroon (bedekt met glazuur) verandert niet; er ligt een stuk wortel bloot.")],
  "Anatomische kroon = deel met glazuur tot de glazuur-cementgrens; klinische kroon = zichtbaar deel tot de tandvleesrand.",
  "H1 › 1.3 anatomische versus klinische kroon")

q("ex-th-cej", "theorie", "MO1", "Hoe heet de overgang tussen anatomische kroon en anatomische wortel?",
  [J("glazuur-cementgrens (cervixlijn)"),
   F("glazuur-dentinegrens", "Dat is de grens binnenin de kroon tussen glazuur en dentine."),
   F("cement-dentinegrens", "Dat is de grens binnenin de wortel."),
   F("furcatie", "De furcatie is de plaats waar een wortel splitst.")],
  "De glazuur-cementgrens heet ook cervixlijn of cervicale lijn (CEJ).",
  "H1 › 1.3")

q("ex-th-mesiaal", "theorie", "MO1", "Wat betekent 'mesiaal'?",
  [J("het vlak het dichtst bij de middellijn, gemeten langs de tandenboog"),
   F("het vlak dat naar voren in de mond wijst", "Mesiaal volgt de boog: bij de centrale snijtanden raken de mesiale vlakken elkaar op de middellijn, ze wijzen niet naar voren."),
   F("het vlak naar de tong toe", "Dat is linguaal (of palataal)."),
   F("het vlak naar de wang of lip toe", "Dat is vestibulair.")],
  "Mesiaal en distaal volgen de boog, niet 'voor' en 'achter'.",
  "H1 › 1.4")

q("ex-th-embrasure-papil", "theorie", "MO1", "Welke embrasure is normaal gevuld met gingiva (de interdentale papil)?",
  [J("de cervicale embrasure (interproximale ruimte)"),
   F("de vestibulaire embrasure", "Die is open naar de lip/wang."),
   F("de linguale embrasure", "Die is groter dan de vestibulaire, maar niet gevuld met de papil."),
   F("de incisale/occlusale embrasure", "Die ligt boven het contactpunt en is vaak vrij smal.")],
  "Rond elk contactpunt liggen vier embrasures; de cervicale (cervicaal van het contactpunt) is gevuld met de papil.",
  "H1 › 1.5 embrasures")

q("ex-th-linguale-embrasure", "theorie", "MO1", "Waarom is de linguale embrasure groter dan de vestibulaire?",
  [J("omdat de tanden naar linguaal versmallen"),
   F("omdat het contactpunt linguaal van het V-L midden ligt", "Het contactpunt ligt juist vestibulair van het midden (overgang midden-vestibulair derde)."),
   F("omdat de papil de linguale ruimte niet vult", "De papil vult de cervicale embrasure; dat verklaart de grootte van de linguale niet."),
   F("omdat de maximale contour linguaal in het cervicaal derde ligt", "Dat gaat over het proximaal profiel, niet over de vorm van de embrasure.")],
  "Linguale embrasure groter dan de vestibulaire, omdat de tanden naar linguaal versmallen.",
  "H1 › 1.5 embrasures")

q("ex-th-contact-functie", "theorie", "MO1", "Wat is de functie van het proximaal contactpunt?",
  [J("de papil beschermen en voedselimpactie tussen de tanden voorkomen"),
   F("de onderkaak geleiden bij het naar voren schuiven", "Dat doen de palatale vlakken van de bovenfronttanden."),
   F("de verticale dimensie behouden", "Dat is een functie van premolaren en molaren als groep."),
   F("het voedsel over de tandvleesrand afbuigen", "Dat doet de cervicale bolling (maximale contour bij proximaal aanzicht).")],
  "Het contact beschermt de gingiva (papil) en voorkomt voedselimpactie.",
  "H1 › 1.5 contactpunten")

q("ex-th-diasteem", "theorie", "MO1", "Hoe heet een spleet zonder contact tussen twee buurtanden?",
  [J("diasteem"),
   F("embrasure", "Een embrasure is de V-vormige ruimte rond een contactpunt."),
   F("furcatie", "De plaats waar een wortel splitst."),
   F("fossa", "Een komvormige diepte op het occlusaal vlak.")],
  "Een diasteem zie je vaak tussen de centrale bovensnijtanden.",
  "H1 › 1.5 contactpunten")

q("ex-th-max-contour-v", "theorie", "MO1", "Waar ligt de maximale contour (M-D) van een tand bij vestibulair aanzicht?",
  [J("in het incisaal/occlusaal derde"),
   F("in het middenderde", "Bij vestibulair aanzicht ligt ze hoger: incisaal/occlusaal derde."),
   F("in het cervicaal derde", "Dat is de maximale contour V-L bij proximaal aanzicht."),
   F("op de cervixlijn", "Kroon en wortel convergeren juist naar de cervixlijn.")],
  "V-aanzicht (M-D): incisaal/occlusaal derde; proximaal (V-L): cervicaal derde. Daar liggen ook de contactpunten.",
  "H1 › 1.5")

q("ex-th-contact-occlusaal", "theorie", "MO1", "Waar ligt het contactpunt van posterieure tanden bij occlusaal aanzicht?",
  [J("op de overgang midden-vestibulair derde"),
   F("in het midden van de V-L afmeting", "Het ligt vestibulair van het V-L midden."),
   F("op de overgang midden-linguaal derde", "Het ligt vestibulair, niet linguaal."),
   F("in het linguaal derde", "Het ligt vestibulair van het midden.")],
  "Onthoud: op de overgang tussen het midden- en het vestibulair derde.",
  "H1 › 1.5; H4 › 4.2 occlusaal aanzicht")

q("ex-th-cuspide-kammen", "theorie", "MO1", "Hoeveel kammen komen samen in een cuspidetop?",
  [J("4"),
   F("2", "Naast de mesiale en distale cuspidekam zijn er ook de vestibulaire en de driehoekige kam."),
   F("3", "Er zijn er vier: mesiale, distale, vestibulaire en driehoekige kam."),
   F("5", "Een cuspide is een afgeronde piramide met vier kammen.")],
  "Mesiale en distale cuspidekam, vestibulaire (labiale) kam en driehoekige kam.",
  "H1 › 1.6 cuspides")

q("ex-th-transversale-kam", "theorie", "MO1", "Wat is een transversale kam?",
  [J("een vestibulaire en een linguale driehoekige kam die in een rechte lijn in elkaar overlopen"),
   F("twee driehoekige kammen die schuin in elkaar overlopen", "Dat is een schuine kam (bovenmolaren)."),
   F("de rand die het occlusaal vlak mesiaal of distaal begrenst", "Dat is een marginale kam."),
   F("de kam die van de cuspidetop over het vestibulair vlak naar cervicaal loopt", "Dat is de vestibulaire kam.")],
  "Transversale kam: bv. eerste onderpremolaar en eerste bovenpremolaar. Schuine kam: bovenmolaren (DV → MP).",
  "H1 › 1.6 kammen")

q("ex-th-fossae-pm2", "theorie", "MO1", "Hoeveel fossae heeft een premolaar met 2 cuspides?",
  [J("2"),
   F("3", "3 fossae (met een centrale) heeft een premolaar met 3 cuspides of een molaar."),
   F("4", "4 fossae heeft een bovenmolaar met 4 grote cuspides."),
   F("1", "Er is een mesiale én een distale marginale fossa.")],
  "Premolaar met 2 cuspides: mesiale en distale marginale fossa.",
  "H1 › 1.6 fossae")

q("ex-th-fossae-16", "theorie", "MO5", "Hoeveel fossae heeft een bovenmolaar met 4 grote cuspides?",
  [J("4"),
   F("3", "3 fossae heeft een bovenmolaar zonder DP-cuspide (of een ondermolaar)."),
   F("2", "2 fossae heeft een premolaar met 2 cuspides."),
   F("5", "Centraal, distaal schuin, mesiaal driehoekig en distaal driehoekig: vier.")],
  "Centrale (grootste), distaal schuine (sigaarvormig), mesiale en distale driehoekige fossa.",
  "H5 › 5.5 per aanzicht; H1 › 1.6 fossae", ["t16"])

q("ex-th-lobben-front", "theorie", "MO1", "Uit hoeveel ontwikkelingslobben vormt een fronttand zich?",
  [J("4: 3 vestibulaire en 1 linguale"),
   F("3: alleen de vestibulaire", "Ook het cingulum is een lob (de vierde)."),
   F("5: 3 vestibulaire en 2 linguale", "Dat is een tweede onderpremolaar met 3 cuspides of een eerste ondermolaar."),
   F("2: 1 vestibulaire en 1 linguale", "Er zijn drie vestibulaire lobben (de mamelons).")],
  "Fronttanden: 3 vestibulaire lobben (mamelons) + 1 linguale (cingulum).",
  "H1 › 1.9")

q("ex-th-lobben-46", "theorie", "MO5", "Hoeveel ontwikkelingslobben heeft de eerste ondermolaar?",
  [J("5"),
   F("4", "Dat is een fronttand (of een molaar met 4 cuspides zoals 47)."),
   F("6", "Molaren hebben 1 lob per cuspide; 46 heeft 5 cuspides."),
   F("3", "46 heeft 3 vestibulaire + 2 linguale lobben.")],
  "Molaren: 1 lob per cuspide; eerste ondermolaar 3 vestibulaire + 2 linguale = 5.",
  "H1 › 1.9", ["t46"])

q("ex-th-lobben-45", "theorie", "MO4", "Hoeveel ontwikkelingslobben heeft een tweede onderpremolaar met 3 cuspides?",
  [J("5"),
   F("4", "4 lobben heeft een premolaar met 1 linguale cuspide (3 + 1)."),
   F("3", "Er zijn al 3 vestibulaire lobben, plus 1 per linguale cuspide."),
   F("6", "3 vestibulaire + 2 linguale = 5.")],
  "Premolaren: 3 vestibulaire lobben + 1 linguale per linguale cuspide (2de OPM met 3 cuspides: 3 + 2).",
  "H1 › 1.9", ["t45"])

q("ex-th-mamelons", "theorie", "MO2", "Wat zie je op deze foto van pas doorgebroken snijtanden (pijltjes)?",
  [J("mamelons: de drie vestibulaire ontwikkelingslobben"),
   F("slijtfacetten", "Slijtfacetten ontstaan pas door gebruik (boven linguaal, onder vestibulair); mamelons slijten net weg."),
   F("het cingulum", "Het cingulum is de vierde, linguale lob, cervicaal op het palataal vlak."),
   F("linguale putten", "Een linguale put ligt in de linguale fossa, niet op de snijrand.")],
  "Drie bobbeltjes op de snijrand van jonge snijtanden (7–9 jaar): de mamelons; ze slijten met de tijd weg.",
  "H2 › 2.1 mamelons en slijtage; H1 › 1.9", ["t11"], beeld="fig/H2_s006.jpg")

q("ex-th-cervix-v", "theorie", "MO1", "Hoe verloopt de cervixlijn bij vestibulair aanzicht?",
  [J("convex naar apicaal"),
   F("concaaf naar apicaal", "Zo verloopt ze bij proximaal aanzicht."),
   F("recht horizontaal", "Ze maakt een boog met de bolle kant naar de wortelpunt."),
   F("S-vormig", "S-vormig is het linguale profiel van een fronttand bij proximaal aanzicht.")],
  "De cervixlijn 'zakt' in het midden van het vestibulair vlak naar de wortel en 'kruipt' op de proximale vlakken omhoog naar de kroon.",
  "H1 › 1.7")

q("ex-th-cervix-curv", "theorie", "MO1", "Waar is de proximale curvatuur van de cervixlijn het grootst?",
  [J("mesiaal bij de centrale bovensnijtand"),
   F("distaal bij de centrale bovensnijtand", "Mesiaal is de curvatuur altijd groter dan distaal (2,8 tegenover 2,3 mm)."),
   F("mesiaal bij de eerste bovenmolaar", "Bij molaren is de cervixlijn bijna vlak (0,7 mm)."),
   F("distaal bij de eerste ondermolaar", "Daar is ze het vlakst (0,2 mm).")],
  "De curvatuur neemt af van voor naar achter en is overal mesiaal groter dan distaal.",
  "H1 › 1.10 tabel afmetingen; H1 › 1.7", ["t11"])

q("ex-th-klasse1", "theorie", "MO1", "Welke uitspraak past bij een klasse I-occlusie (Angle)?",
  [J("de MV-cuspide van de eerste bovenmolaar past in de MV-groeve van de eerste ondermolaar"),
   F("de ondersnijtanden staan vestibulair van de bovensnijtanden", "De boventanden staan vestibulair van de ondertanden en overlappen ze verticaal."),
   F("de MP-cuspide van de eerste bovenmolaar past in de MV-groeve van de eerste ondermolaar", "Het is de mesiovestibulaire cuspide; de palatale cuspides steunen in de centrale fossa van de ondertanden."),
   F("de middellijnen van boven- en onderboog liggen een halve tand verschoven", "Bij klasse I vallen de middellijnen samen.")],
  "Klasse I: MV-cuspide 16 in MV-groeve 46, middellijnen samen, boventanden vestibulair, bovensnijtanden overlappen verticaal.",
  "H1 › 1.8", ["t16", "t46"], beeld="fig/H1_p087.jpg")

q("ex-th-steuncuspide", "theorie", "MO1", "Welke cuspides zijn de steuncuspides (rusten in een fossa van de antagonist)?",
  [J("de palatale cuspides boven en de vestibulaire cuspides onder"),
   F("de vestibulaire cuspides boven en de linguale cuspides onder", "Omgekeerd: die staan naar buiten (boven) of naar binnen (onder) en steunen niet."),
   F("alle vestibulaire cuspides, boven en onder", "Boven zijn het de palatale cuspides die in de centrale fossa van de ondertanden steunen."),
   F("alle linguale cuspides, boven en onder", "Onder zijn het de vestibulaire cuspides die in de fossae van de boventanden steunen.")],
  "Palatale cuspides boven steunen in de centrale fossa van de ondertanden; vestibulaire cuspides onder in de fossae van de boventanden.",
  "H1 › 1.8")

q("ex-th-kader-hoogte", "theorie", "MO1", "Wat bepaalt de hoogte van het V-, L- en M-kader bij het tekenen?",
  [J("kroonhoogte + wortellengte (maal 3)"),
   F("alleen de kroonhoogte (maal 3)", "Het kader bevat ook de wortel; een stippellijn markeert de overgang kroon-wortel."),
   F("de maximale M-D-diameter (maal 3)", "Dat is de breedte van het V- en L-kader."),
   F("de maximale V-L-diameter (maal 3)", "Dat is de breedte van het M-kader.")],
  "Kaders zijn gebouwd op de gemiddelde afmetingen ×3: hoogte = kroon + wortel; breedte V/L = max M-D; breedte M = max V-L.",
  "H1 › 1.10")

q("ex-th-kader-mesiaal", "theorie", "MO1", "Waar staat mesiaal in het vestibulaire kader van de tekeningen van de prof?",
  [J("rechts"),
   F("links", "Links staat mesiaal in het linguale kader."),
   F("bovenaan", "Boven/onder is kroon of wortel, niet mesiaal/distaal."),
   F("dat hangt af van de tand", "De prof tekent altijd tanden uit het eerste en vierde kwadrant: in het V-kader distaal links, mesiaal rechts.")],
  "De prof tekent 11–17 en 41–47: V-kader distaal links, mesiaal rechts; L-kader omgekeerd.",
  "H1 › 1.10 let op")

q("ex-th-kader-kroon", "theorie", "MO1", "Waar staat de kroon in het kader van een boventand?",
  [J("onderaan, met de wortel bovenaan"),
   F("bovenaan, met de wortel onderaan", "Zo teken je een ondertand."),
   F("links in het kader", "Het kader staat verticaal; de tand staat zoals in de mond."),
   F("in het midden, met de wortel ernaast", "Kroon en wortel staan boven elkaar.")],
  "De kaders zijn getekend zoals de tand in de mond staat: boventanden kroon onderaan, ondertanden kroon bovenaan.",
  "H1 › 1.10 let op")

q("ex-th-put-caries", "theorie", "MO1", "Waarom is put- en fissuurcariës verraderlijk?",
  [J("ze breidt zich in het dentine sneller uit dan in het glazuur: kleine opening, grote holte eronder"),
   F("ze ontstaat alleen op de proximale vlakken, waar je ze niet ziet", "Ze ontstaat in putten en groeven van het occlusaal vlak."),
   F("ze breidt zich in het glazuur sneller uit dan in het dentine", "Omgekeerd."),
   F("ze komt enkel bij melktanden voor", "Het gaat om putten en groeven van alle premolaren en molaren.")],
  "In putten en groeven blijft voedsel zitten; de cariës breidt in het dentine sneller uit dan in het glazuur.",
  "H1 › 1.6 groeven")

q("ex-th-groeve-caries", "theorie", "MO5", "Welke groeve is cariësgevoelig?",
  [J("de palatale groeve van de bovenmolaar (eindigt vaak in een put)"),
   F("de vestibulaire groeve van de bovenmolaar", "Die is niet diep en niet cariësgevoelig."),
   F("de linguale groeve van de ondermolaar", "Die is ondiep en weinig cariësgevoelig."),
   F("de transversale groeve over de schuine kam", "Die is niet diep.")],
  "Bovenmolaar: palatale groeve dieper, met put, cariësgevoelig. Ondermolaar: de vestibulaire groeve eindigt in een cariësgevoelige vestibulaire put.",
  "H5 › 5.5 per aanzicht; H5 › 5.4", ["t16"])

q("ex-th-melk-pulpa", "theorie", "MO6", "Waarom bereikt cariës bij melktanden veel sneller de pulpa?",
  [J("de pulpakamer is relatief groter met hoge pulpahoorns, en glazuur en dentine zijn dunner"),
   F("melktanden zijn witter", "De kleur verklaart niets over de afstand tot de pulpa."),
   F("de wortels zijn relatief lang en dun", "Dat gaat over de wortel, niet over de afstand van het oppervlak tot de pulpa."),
   F("melktanden zijn groter dan hun opvolgers", "Melktanden zijn juist kleiner.")],
  "Relatief grote pulpakamer, hoge pulpahoorns, dunner glazuur en dentine: snel pulpa-expositie.",
  "H6 › 6.4", beeld="fig/H6_p080.jpg")

q("ex-th-melkmolaar-breed", "theorie", "MO6", "Wat klopt over de afmetingen van melkmolaren?",
  [J("ze zijn breder M-D dan de premolaren die hen vervangen"),
   F("ze zijn smaller M-D dan de premolaren die hen vervangen", "Omgekeerd: alle melkmolaren zijn breder M-D dan hun opvolgers."),
   F("ze zijn hoger dan breed", "Melkmolaren zijn breder M-D dan hoog."),
   F("de eerste melkmolaar is groter dan de tweede", "De tweede melkmolaar is altijd groter dan de eerste.")],
  "Melktanden zijn kleiner dan de definitieve tand met dezelfde naam, maar melkmolaren zijn breder M-D dan de premolaren die hen vervangen.",
  "H6 › 6.4 melkmolaren")

q("ex-th-gekipt", "theorie", "MO4", "Welke tanden staan bij proximaal aanzicht naar linguaal gekipt boven hun wortel?",
  [J("de onderpremolaren en ondermolaren"),
   F("de bovenpremolaren en bovenmolaren", "Bij boventanden staat de kroon recht boven de wortel."),
   F("alle premolaren en molaren", "Alleen in de onderkaak."),
   F("alleen de ondermolaren", "Ook de onderpremolaren zijn naar linguaal gekipt (parallellogram).")],
  "Ondertanden (premolaren, molaren) zijn naar linguaal gekipt; boventanden staan recht.",
  "Z1 › vaste regels; H4 › 4.3; H5 › 5.3")

q("ex-th-trapezium", "theorie", "MO4", "Welke vorm heeft het proximaal aanzicht van een bovenpremolaar?",
  [J("trapezium"),
   F("parallellogram", "Dat is de onderpremolaar (naar linguaal gekipt)."),
   F("vijfhoek", "Dat is het vestibulair aanzicht van hoektanden en premolaren."),
   F("wig (driehoek)", "Dat is het proximaal aanzicht van snij- en hoektanden.")],
  "Bovenpremolaar proximaal: trapezium, kroon recht; onderpremolaar: parallellogram, kroon naar linguaal gekipt.",
  "H4 › 4.3", ["t14", "t15"])

q("ex-th-wortel-16-langste", "theorie", "MO5", "Welke wortel van de eerste bovenmolaar is de langste?",
  [J("de palatale"),
   F("de mesiovestibulaire", "Die is langer en breder dan de DV, maar korter dan de palatale."),
   F("de distovestibulaire", "Dat is de kortste."),
   F("de mesiale", "Een mesiale (en distale) wortel heeft de ondermolaar.")],
  "Bovenmolaren: palataal (langste, banaanvormig), MV (breder en langer dan DV), DV (kortste).",
  "H5 › 5.3", ["t16"])

q("ex-th-kanalen-46", "theorie", "MO5", "Hoeveel wortelkanalen heeft de eerste ondermolaar gewoonlijk?",
  [J("3 (MV, ML en D)"),
   F("2 (M en D)", "De mesiale wortel bevat twee kanalen (MV en ML)."),
   F("4 (MV, ML, DV en DL)", "De distale wortel heeft één kanaal."),
   F("1", "Twee wortels, waarvan de mesiale twee kanalen heeft.")],
  "Mesiale wortel: 2 kanalen (MV, ML); distale wortel: 1 kanaal. Die drie teken je in de pulpaholte.",
  "H5 › 5.4 linguaal en proximaal aanzicht", ["t46"])

q("ex-th-distaal-aanzicht", "theorie", "MO5", "Waarom zie je bij een distaal aanzicht van een molaar meer van het occlusaal vlak dan bij een mesiaal aanzicht?",
  [J("de kroon wordt korter van mesiaal naar distaal: de distale marginale kam ligt lager"),
   F("de distale marginale kam ligt hoger dan de mesiale", "Omgekeerd: de mesiale marginale kam ligt hoger."),
   F("de kroon is naar distaal gekipt", "Ondermolaren zijn naar linguaal gekipt, niet naar distaal."),
   F("de kroon wordt breder naar distaal", "De kroon wordt smaller van mesiaal naar distaal.")],
  "Bij mesiaal aanzicht zie je de distale marginale kam niet; bij distaal aanzicht wel de mesiale en meer van het occlusaal vlak.",
  "H5 › 5.2")

q("ex-th-carabelli-cuspide", "theorie", "MO5", "Op welke cuspide zit de knobbel van Carabelli?",
  [J("de mesiopalatale"),
   F("de distopalatale", "De DP is de kleinste cuspide van 16; de knobbel zit op de MP."),
   F("de mesiovestibulaire", "De knobbel zit palataal, op de MP-cuspide."),
   F("de distovestibulaire", "Die is het vertrekpunt van de schuine kam, niet van de knobbel van Carabelli.")],
  "De knobbel van Carabelli zit op de MP (ML) cuspide van de eerste bovenmolaar (±70%) en vaak bij de tweede bovenmelkmolaar.",
  "H5 › 5.5; H6 › 6.5", ["t16"], beeld="fig/H5_s038.jpg")
