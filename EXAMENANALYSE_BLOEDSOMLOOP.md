# Examenanalyse MFP bloed en bloedsomloop

2e bachelor geneeskunde, KU Leuven, examen januari 2027. Docenten nu: prof. Haemers (fysiologie, H1–H9), prof. Claus (biofysica, H10–H11), prof. Verbrugghe (morfologie, H12–H14), prof. Verhamme (bloed en hemostase, H15–H16). Geschreven op 19/12/2026 uit:

- `recyclage/examens/bloed/*.json`: 572 oude vragen, 2011–2012 tot 2025–2026;
- `2e bachelor/MFP bloedsomloop/_bron_samenvatting/Z2_oefenvragen.md`: dezelfde 572 vragen met uitwerking, hoofdstuk en opmerkingen over de reconstructie;
- `2e bachelor/MFP bloedsomloop/vragen/OUD_KOPPELING.json`: de koppeling van beide, gemaakt met `vragen/_scripts/oud/koppel.py`. Alle tellingen hieronder komen uit `vragen/_scripts/oud/tellingen.py`. Twijfels staan in `vragen/OUD_KOPPELING_TWIJFELS.md`.

**Let op bij het lezen.** Alles is gereconstrueerd door studenten na het examen. Formuleringen en opties zijn niet letterlijk, figuren zijn nooit bewaard, en 123 van de 572 vragen zijn onvolledig. De jaren vóór 2017 hadden een ander examen (twee reeksen, andere docenten) en deels andere leerstof (Z2, inleiding). Voor de vorm van het examen in januari 2027 tellen vooral **2022–2026**.

## Kort samengevat

- Elk recent examen: **± 30 meerkeuzevragen** (30, 31, 30, 32, 30 in de vijf zittingen in januari 2023–2026) en **3 open vragen, één per docent** (fysiologie, biofysica, morfologie). Hematologie zit alleen in de meerkeuze.
- In de meerkeuze van 2022–2026: **fysiologie 67%, morfologie 17%, hematologie 16%, biofysica 0%**. Biofysica komt sinds 2017 alleen nog als open rekenvraag (en als "fysiologie"-rekenvraag: EF, Fick).
- **6 tot 8 beeldvragen per zitting** (2022–2026), vooral **ECG** (hartas, frequentie, QT- en ST-aanduiding, ritme), daarnaast **Wiggers-diagram en PV-lus** (aorta- en mitralisinsufficiëntie), **functiecurves** en **foto's van het hart** (cuspis, coronairen, mitralisklep).
- De open fysiologievraag van 2025 en 2026 (beide data) is drie keer dezelfde: **functiecurves tekenen en verschuiven + Starling bij longoedeem**. De open biofysicavraag is elk jaar een **rekenprobleem uit de werkzitting** (greffe/windketel, collateraal, stenose, coarctatie, Laplace).
- **Top-klassiekers** (aantal keer gevraagd): dominantie → papillairspier → v. cordis media (21), hartas (17), systolische tegenover diastolische souffle (12), katheter- en embolusroutes (12), longoedeem door hydrostatische druk (11), lang QT (9), crista supraventricularis/fibreus skelet (8), Swan-Ganz (8), plasminogeenactivator (7), lactaat als brandstof van het hart (7).
- Puntentelling en giscorrectie zijn **niet bekend** (niet in de samenvatting of de reconstructies). De site rekent standaard +1 / −1/3 / 0 en noemt dat een schatting.

## 1. Hoe het examen eruitziet

| periode | vorm (uit de reconstructies) |
|---|---|
| 2012–2017 | twee reeksen; per reeks 4 "hoofdvragen" (één per docent: Rademakers en Sipido fysiologie, Claus biofysica, Herijgers morfologie) + casussen (C1, C2) + losse meerkeuzevragen (M) |
| 2017–2022 | open vragen per docent (Sipido/Haemers 1–2, Claus 1, Verbrugghe 1) + 24–26 meerkeuzevragen; 2020–2021 heeft een herexamen |
| 2022–2026 | 3 (soms 4) open vragen + 30–32 meerkeuzevragen met 4 opties, veel korte casussen ("man van 60 met …"), beeldvragen; 2025–2026 had twee examendata in januari (09/01 en 28/01) met dezelfde open fysiologievraag |

- **Schriftelijk/digitaal**, vakken door elkaar in de meerkeuze (H0 › Het examen).
- Het **formularium biofysica** is toegelaten (H0, H10).
- **Giscorrectie en punten**: onbekend. Geen enkele bron in de samenvatting noemt ze. Op de site instelbaar, standaard +1 / −1/3 / 0, gelabeld als schatting.
- **4 opties** bij 279 van de 313 gesloten vragen waarvan de opties volledig zijn; de rest heeft 2, 3 of 5 opties (vooral oude jaren en onvolledige reconstructies).

## 2. Verdeling per jaar, zit, partim en type

Zit 2 = herexamen (augustus). In 2025–2026 zijn datum 1 en datum 2 allebei zit 1.

| jaar | zit 1 | zit 2 | totaal | fysiologie | morfologie | hematologie | biofysica | mc | afbeelding | rekenvraag | open | onvolledig | betwist |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2011-2012 | 10 | · | 10 | 4 | 2 | 2 | 2 | 2 | 3 | 2 | 3 | 6 | 0 |
| 2012-2013 | 54 | · | 54 | 28 | 12 | 6 | 8 | 36 | 4 | 8 | 6 | 7 | 1 |
| 2013-2014 | 25 | · | 25 | 15 | 6 | 3 | 1 | 20 | 1 | · | 4 | 2 | 1 |
| 2014-2015 | 45 | · | 45 | 24 | 10 | 6 | 5 | 29 | 8 | 1 | 7 | 9 | 2 |
| 2015-2016 | 49 | · | 49 | 23 | 15 | 4 | 7 | 35 | 3 | 3 | 8 | 19 | 0 |
| 2016-2017 | 43 | · | 43 | 28 | 8 | 3 | 4 | 30 | 5 | · | 8 | 14 | 0 |
| 2017-2018 | 28 | · | 28 | 17 | 7 | 3 | 1 | 19 | 4 | 2 | 3 | 2 | 0 |
| 2018-2019 | 30 | · | 30 | 17 | 9 | 3 | 1 | 20 | 6 | · | 4 | 1 | 3 |
| 2019-2020 | 29 | · | 29 | 17 | 8 | 3 | 1 | 21 | 3 | 1 | 4 | 0 | 2 |
| 2020-2021 | 28 | 15 | 43 | 26 | 13 | 2 | 2 | 27 | 7 | 1 | 8 | 6 | 2 |
| 2021-2022 | 28 | · | 28 | 15 | 10 | 3 | · | 17 | 6 | 1 | 4 | 8 | 0 |
| 2022-2023 | 35 | · | 35 | 26 | 5 | 3 | 1 | 22 | 8 | · | 5 | 10 | 3 |
| 2023-2024 | 34 | · | 34 | 20 | 7 | 6 | 1 | 20 | 8 | 3 | 3 | 10 | 4 |
| 2024-2025 | 33 | 14 | 47 | 31 | 8 | 6 | 2 | 30 | 11 | · | 6 | 10 | 3 |
| 2025-2026 | 68 | 4 | 72 | 43 | 14 | 12 | 3 | 50 | 14 | · | 8 | 19 | 4 |
| **totaal** | **539** | **33** | **572** | **334** | **134** | **65** | **39** | **378** | **91** | **22** | **81** | **123** | **25** |

Eén vraag (2022–2023 nr. 28, "lagere CO bij diepe inspiratie") staat in de JSON als type "andere" en heeft geen opties; in de koppeling is ze `open`. Het herexamen 2025–2026 is maar voor 4 vragen gereconstrueerd.

### Partim tegenover type (alle jaren)

| partim | mc | afbeelding | rekenvraag | open | totaal |
|---|---:|---:|---:|---:|---:|
| fysiologie | 211 | 75 | 11 | 37 | 334 |
| morfologie | 98 | 15 | · | 21 | 134 |
| hematologie | 60 | 1 | 1 | 3 | 65 |
| biofysica | 9 | · | 10 | 20 | 39 |

### Per hoofdstuk (eerste hoofdstuk dat Z2 bij de vraag noemt)

| | H1 | H2 | H3 | H4 | H5 | H6 | H7 | H8 | H9 | H10 | H11 | H12 | H13 | H14 | H15 | H16 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| alle jaren | 5 | 47 | 31 | 52 | 41 | 46 | 42 | 34 | 46 | 32 | 8 | 61 | 53 | 14 | 21 | 35 |
| 2022–2026 | · | 11 | 10 | 23 | 15 | 17 | 15 | 12 | 18 | 3 | 1 | 16 | 13 | 4 | 13 | 14 |

Telt elke vermelding mee (een vraag kan meerdere hoofdstukken hebben), dan is **H9 integratieve fysiologie** het vaakst nodig (86 vragen), vóór H12 (64), H4 (63), H13 (58), H6 (57) en H7 (51). H9 is het hoofdstuk dat alles combineert: casussen met bloeding, inspanning, orthostase, shock.

## 3. Vraagvormen

Geteld over de 491 gesloten vragen (mc, afbeelding, rekenvraag), met eenvoudige trefwoordregels (`tellingen.py`):

| vorm | aantal | opmerking |
|---|---:|---|
| **casus** (patiënt, C-nummer, "man/vrouw van …") | 125 | vóór 2017 lange casussen met 5–10 deelvragen; nu korte casussen van 2–4 vragen |
| **negatief** ("welke klopt niet", "wat geeft geen …", "foute uitspraak") | 67 | even vaak vóór als na 2017; bv. "wat zorgt NIET voor een diastolische souffle", "wat draagt niet bij tot falen van de orthostatische respons" |
| **"alle bovenstaande" / "geen van bovenstaande"** als optie | 40 | in 23 daarvan is "alle bovenstaande" het juiste antwoord (Swan-Ganz, Cushing, Doppler/Fick/MRI) |
| **figuur** (ECG, Wiggers, PV-lus, functiecurve, foto) | 91 | zie §6 |
| **rekenen** (rekenvraag) | 22 | EF/ESV, Fick-CO, QT in ms, Laplace, Bernoulli, hydrostatische druk, bloedvolume (8% van het gewicht); daarbij elke open biofysicavraag |
| **twee stellingen / combinaties** | weinig | enkele oude vragen ("A en C", "B/E"); recent zelden |

Opvallend: van de gesloten vragen met een eenduidig antwoord is **A** 168 keer juist, B 89, C 69, D 63. Dat is een **artefact van de reconstructie** (studenten zetten het juiste antwoord vaak eerst). De site moet de opties van oude vragen dus **schudden**, anders leer je "kies A".

## 4. Klassiekers

Telling met trefwoordregels op het onderwerp, de vraag en (voor enkele) het juiste antwoord. Jaren = eerste jaar van het academiejaar (`25` = 2025–2026), `×2` = twee keer dat jaar.

| klassieker | aantal | jaren |
|---|---:|---|
| dominantie → papillairspier → v. cordis media | 21 | 12×3, 13×2, 14, 15×2, 17, 18, 20×4, 21, 22, 23, 24×2, 25×2 |
| hartas | 17 | 13, 14×2, 15×2, 16, 18, 19, 20, 21, 22, 23×2, 24×2, 25×2 |
| systolische tegenover diastolische souffle | 12 | 12, 16, 17, 18, 20×2, 21, 22, 23, 24, 25×2 |
| katheter- en embolusroutes | 12 | 13, 14, 16, 17, 18, 20×2, 22, 23, 24, 25×2 |
| longoedeem door hydrostatische druk | 11 | 12, 13, 14×2, 15, 20, 23, 24×2, 25×2 |
| lang QT door K⁺-loss of Na⁺-gain of function | 9 | 12, 13, 16, 19, 20, 22, 24, 25×2 |
| crista supraventricularis hoort niet bij het fibreus skelet | 8 | 12, 14, 15, 16, 18, 19, 21, 22 |
| Swan-Ganz meet "alle bovenstaande" | 8 | 16×2, 17, 20, 22, 24, 25×2 |
| plasminogeenactivator lost op | 7 | 11, 12, 14, 15, 16, 24, 25 |
| lactaat als brandstof van het hart bij piekinspanning | 7 | 12, 16, 18, 20×2, 24, 25 |
| ATP-reserves bij de start van inspanning | 6 | 13, 19, 22, 24, 25×2 |
| continue capillairen in de hersenen | 6 | 15, 17, 18, 19, 20, 24 |
| orthostase (koude doet niet falen) | 5 | 12, 18, 22, 23, 25 |
| troponine | 5 | 12, 18, 20, 24, 25 |
| Cushing-reflex | 5 | 15, 19, 20, 23, 24 |
| NE op β1 | 5 | 16, 20, 24, 25×2 |
| bloedgroepen | 5 | 22, 23, 24, 25×2 |
| de pulmonalisklep heeft geen posterior klepblad | 4 | 12, 13, 14, 16 |
| aspirine → TXA₂ | 4 | 13, 15, 20, 25 |
| SvO₂ daalt bij koorts | 4 | 21, 22, 23, 25 |
| heparine bij de hart-longmachine en via antitrombine | 4 | 22, 24, 25×2 |
| preload verhogen = sinusritme herstellen | 4 | 22, 23, 25×2 |
| aa. gastricae breves uit de a. lienalis | 2 | 12, 15 |
| plasma (niet serum) bij een stollingstekort | 2 | 24, 25 |
| septische shock = SVR ↓ | 2 | 24, 25 |
| hemofilie A geeft geen trombose | 2 | 24, 25 |

Samen 177 van de 572 vragen. Nieuwere klassiekers (pas sinds 2021–2022 en dan bijna elk jaar): **bloedgroepen, SvO₂, preload/sinusritme, heparine bij de hart-longmachine, ATP-reserves, NE op β1**. Oudere die recent wegvallen: pulmonalisklep zonder posterior klepblad (laatst 2016), aa. gastricae breves (laatst 2015), crista supraventricularis (laatst 2022).

## 5. Open vragen per docent per jaar

| jaar | fysiologie | biofysica | morfologie | hematologie |
|---|---|---|---|---|
| 2011–12 | PV-curve restrictieve cardiomyopathie | · | LV tegenover RV macroscopisch | zwangerschapsoedeem (Starling) |
| 2012–13 (2 reeksen) | PV-lus (×2, o.a. hypertrofe CMP); QT en IKr-blokker; bètablokkers en ischemie | · | ventrale tak a. iliaca interna; fibreus skelet | · |
| 2013–14 | windketeleffect; QT en IKr-blokkers | stenose in buis, polycytemie | ventrale tak a. iliaca interna | · |
| 2014–15 (2 reeksen) | QT en L-type Ca-blokker; baroreceptoren; hersenoedeem | stenose en anemie; 75% coarctatie | a. iliaca interna; fibreus skelet | · |
| 2015–16 (2 reeksen) | CO-curves bij sympathicus; bloeddonatie 500 ml | Laplace P = T/r; collateraal; anemie en schuifspanning | cardiomyocyt tegenover Purkinjevezel; lymfevaten | zwangerschapsoedeem |
| 2016–17 (2 reeksen) | PV-lus restrictief en hypertrofie; QT en IKur; bètablokkers | greffe a. brachialis–v. basilica; 75% aortastenose | histologie capillairen; geleidingsweefsel | · |
| 2017–18 | medicatie bij coronaire ischemie; inspanningstest en sporthart | collateraal | · | · |
| 2018–19 | domperidon en ECG | greffe proximale aorta, windketel | truncus coeliacus | zwangerschapsoedeem |
| 2019–20 | carotismassage; bloeddruk bij inspanning | bypass over 75% stenose | a. maxillaris (sfenomaxillair deel) | · |
| 2020–21 | QT, QTc (Bazett); ischemie en 2 medicamenten | greffe arterie–vene | azygossysteem | · |
| 2020–21 herex | hersenoedeem (Starling); 1 l bloedverlies | greffe proximale aorta | histologie capillairen | · |
| 2021–22 | hypokaliëmie; O₂-aanvoer en -verbruik van het hart; coronary steal | · | a. mesenterica superior | · |
| 2022–23 | PR- en ST-segment; O₂-toevoer hart; AP ischemisch weefsel | collateraal | · | · |
| 2023–24 | PV-lus: EDPVR/ESPVR, β1, carotismassage | 75% aortastenose | coronairen bij linksdominant hart | · |
| 2024–25 | **functiecurves + infarct + Starling longoedeem** | greffe en windketel | histologie arterie + neusholte | · |
| 2024–25 herex | ischemie en 2 medicamenten | (afbeelding ontbreekt) | milt: circulatie en histologie | · |
| 2025–26 datum 1 | **functiecurves + HFrEF + Starling longoedeem** | SVR uit Laplace, coarctatie, aorta tegenover vena cava | neusholte + histologie arterie | · |
| 2025–26 datum 2 | **zelfde als datum 1** | coronair debiet (Poiseuille), atherosclerose | bijnier: bevloeiing en afvloei | · |
| 2025–26 herex | · | coarctatie (bloeddruk armen/been, nierperfusie) | coronairen en dominantie | · |

Wat terugkomt:

- **Fysiologie**: QT en ionkanalen (2012–2016, 2020), PV-lus tekenen (2011–2016, 2023), ischemie en medicatie (2012, 2016, 2017, 2020, 2021, 2024 herex), Starling (zwangerschapsoedeem, hersenoedeem, longoedeem), en sinds 2024 **functiecurves**.
- **Biofysica** (Claus): altijd een **meerstappenprobleem** uit de werkzitting hemodynamiek: greffe/windketel (5×), stenose met turbulentie (4×), collateraal/bypass (4×), coarctatie (3×), Laplace en SVR, coronair debiet.
- **Morfologie**: een **gebied beschrijven** (a. iliaca interna 3×, coronairen 2×, neusholte 2×, truncus coeliacus, a. mesenterica superior, azygos, bijnier, milt, a. maxillaris) vaak samen met **histologie** (arterie, capillairen 2×, geleidingsweefsel, cardiomyocyt).

## 6. Beeldvragen per soort

Soort volgens de trainer waaraan de vraag gekoppeld is.

| jaar | ECG | Wiggers / PV-lus | functiecurve | hartfoto | andere | totaal |
|---|---:|---:|---:|---:|---:|---:|
| 2011–12 | 1 | · | 1 | · | 1 | 3 |
| 2012–13 | 2 | 1 | 1 | · | · | 4 |
| 2013–14 | 1 | · | · | · | · | 1 |
| 2014–15 | 4 | 2 | 2 | · | · | 8 |
| 2015–16 | 3 | · | · | · | · | 3 |
| 2016–17 | 3 | · | 1 | 1 | · | 5 |
| 2017–18 | 1 | · | 1 | 2 | · | 4 |
| 2018–19 | 2 | · | 1 | 2 | 1 | 6 |
| 2019–20 | 1 | · | · | 1 | 1 | 3 |
| 2020–21 | 4 | · | 1 | 2 | · | 7 |
| 2021–22 | 3 | 1 | 1 | 1 | · | 6 |
| 2022–23 | 3 | 2 | 1 | 2 | · | 8 |
| 2023–24 | 5 | 1 | 1 | 1 | · | 8 |
| 2024–25 | 8 | 2 | · | 1 | · | 11 |
| 2025–26 | 7 | 4 | · | 3 | · | 14 |
| **totaal** | **48** | **13** | **11** | **16** | **3** | **91** |

Per zitting recent: 8 (jan 2023), 8 (jan 2024), 8 (jan 2025), 3 (herex 2025), 6 (09/01/2026), 8 (28/01/2026). Daarbovenop zijn er rekenvragen "uit een figuur" (EF uit een PV-lus, QT in vakjes).

- **ECG** (51 met de rekenvragen erbij): **hartas 17**, ritme herkennen 21 (voorkamerfibrillatie, sinustachycardie tegenover VT, AV-blok, ST-elevatie), intervallen 7 (QT of ST-segment juist aanduiden, QT of QRS in ms), frequentie 6 (25 mm/s, één keer 50 mm/s, één keer onregelmatig over 5 s).
- **Wiggers en PV-lus**: altijd "welke van de vier past bij …": **aortaklepinsufficiëntie** (2021, 2024 ×2, 2025 ×2) en **mitralisinsufficiëntie** (2022 ×2, 2023, 2025 ×2); oud: infarct en compensatie met meer preload.
- **Functiecurves**: naar welk punt schuift het snijpunt bij inspanning (4×), koude + inspanning (2×), bloedverlies, venodilatatie, infarct, HFrEF.
- **Hartfoto**: cuspis of sinus van de aortaklep (aan de coronaire ostia), dominantie, mitralisklep en aorto-mitrale continuïteit, auricula, truncus pulmonalis.
- **Andere** (geen trainer): een niet bewaarde grafiek (2011), een foto van rode bloedcellen (2018), een Doppler E/A-patroon (2019).

## 7. Niveau van de vragen

Schatting, niet per vraag gecodeerd: de verdeling volgt uit de vorm.

- **A, kennen** (± de helft van de meerkeuze): één feit of definitie. Vooral morfologie (welke tak, welke vene, welk klepblad, welk capillairtype) en hematologie (bloedgroepen, troponine, middel bij hart-longmachine).
- **B, één regel toepassen**: hartas uit I en aVF, frequentie 300/hokjes, EF = SV/EDV, Fick, bloedvolume 8%, "welke receptor".
- **C, redeneren of combineren**: de casussen (125), de negatieve vragen (67), functiecurves, Wiggers/PV-lus, oorzaak-gevolg (bloeding, orthostase, Cushing, SvO₂), katheterroutes in volgorde.
- **D, meerstappen**: de open vragen: functiecurves tekenen en verschuiven met verklaring en Starling, het rekenprobleem van biofysica (3–4 deelvragen met tussenresultaten), een gebied volledig beschrijven met histologie.

Het examen peilt naar inzicht (H0: "inzicht, niet het van buiten leren van mijn slides", Haemers), maar een groot deel van de meerkeuze blijft feitenkennis met een valstrik.

## 8. Valkuilen die Z2 aanwijst

- **"Alle bovenstaande"** is vaak juist (Swan-Ganz, Cushing 2023, Doppler/Fick/MRI), maar niet altijd: bij de souffle-vraag van 2018 waren alleen A en B systolisch.
- **ST-segment** (J-punt tot begin T) tegenover **ST-interval** (J-punt tot einde T); **QT** = begin QRS tot einde T.
- **50 mm/s**: een groot hokje is 0,1 s, dus 600/hokjes in plaats van 300.
- **Koude** doet de orthostatische respons niet falen (warmte wel).
- **Vitamine K** werkt pas na 1–2 dagen; plasma, fibrinogeen en plaatjes meteen. **Serum** bevat geen stollingsfactoren.
- **Minder t-PA** = minder fibrinolyse = meer trombose. **Hemofilie A** geeft bloeding, geen trombose.
- **Septische shock**: SVR daalt, CO meestal hoger.
- **Rechter** bundeltak rond, **linker** bandvormig (2012, 2014: omgekeerd gesteld).
- **A. carotis externa** splitst in a. maxillaris (niet "mandibularis") en a. temporalis superficialis.
- **Hersencapillairen zijn continu** (het gereconstrueerde "discontinu" in 2018 is fout).
- 25 vragen zijn **betwist** (de reconstructie gaf een ander antwoord dan de cursus), 12 andere steunen alleen op "volgens de reconstructie". Zie `OUD_KOPPELING_TWIJFELS.md`.

## 9. Hoe dat in de site zit

Stand van 19/12/2026 (tak `bloedsomloop`). Alles staat onder `/bloed`; de startpagina heeft de vaste indeling (Leren, Oefenen met de zeven trainers, Examen met de oude examens, Voortgang) en linkt naar `/analyse?vak=bloed`.

- **Oude examens** (`/bloed/oud`, `data/oud.json` uit `scripts/bloed/oud.mjs`): alle 572 vragen per jaar en zit, met de uitwerking uit Z2 (woordelijk), de hoofdstukken en een link naar de sectie (`sectie` in `OUD_KOPPELING.json`; 45 secties zijn onzeker en staan in het twijfelbestand). Filters op jaar, partim (fysiologie, biofysica, morfologie, hematologie) en type (mc, open, afbeelding, rekenvraag), chip klassieker; oefenen per vraag, per zit of per selectie.
  - **Meerkeuze** (294): oefenen met geschudde opties (zie §3, letter A).
  - **Onvolledig** (123) of **betwist** (25), samen 148 vragen met `telt: false`: met label; ze worden geoefend maar komen **niet in het proefexamen** en tellen niet in het rapport.
  - **Toon antwoord** (180: open vragen, rekenvragen en vragen met onzekere opties of zonder eenduidig juist antwoord): een kaart die het antwoord en de uitwerking toont in plaats van aanklikbare opties.
  - **Beeld zonder afbeelding** (98: alle 91 afbeeldingsvragen + 7 andere die naar een figuur verwijzen): de vraag wordt niet zonder beeld getoond. Bij 91 ervan opent de knop **"Maak een vergelijkbare vraag"** de trainer uit `trainer` met een passende instelling (ECG 49, hartcyclus 15, functiecurves 11, anatomie 16). De vrije tekst van de instelling (bv. "Wiggers: aortaklepinsufficiëntie") wordt vertaald naar een sleutel die de trainer kent (`trainers/vertaal.ts`; `trainers/vertaal.test.ts` eist dat elke instelling uit `oud.json` op een eigen, beperkte reeks generatoren uitkomt). 7 vragen hebben geen passende trainer.
- **Vragenbank** (`vragen/H1.json` … `H16.json` → `data/bank.json`): 1822 vragen in examenstijl + 343 kernfeiten, met `klassieker: true` voor de klassiekers van §4, meer vragen voor H4, H6, H7, H9, H12 en H13 (§2). Oefenen op `/bloed/oefenen` (per hoofdstuk, deel, vorm, vaardigheid, herkomst bank of oud, jaartal, klassiekers).
- **Trainers** (waarheid in code, eindeloos varianten). De kolom "oude vragen" telt de oude vragen die naar de trainer verwijzen (beeld- en andere vragen):

| trainer | route | oude vragen | wat het nabootst |
|---|---|---:|---|
| ECG | `/bloed/ecg` | 51 | hartas, frequentie (25 en 50 mm/s, onregelmatig), PR/QRS/QT/ST meten of aanduiden, QTc, ritmes en ischemie |
| Wiggers en PV-lus | `/bloed/hartcyclus` | 21 | "welke van de vier" Wiggers/PV-lus bij klepletsels, preload, afterload, contractiliteit; kleppen, EDV, ESV aanduiden; EF/SV/ESV uit de lus; harttonen en souffles. Geen tekenmodus voor de PV-lus |
| functiecurves | `/bloed/functiecurves` | 14 | snijpunt verschuiven, CO en RAP; tekenmodus voor de open vraag (`?instelling=tekenen`) |
| rekenen | `/bloed/rekenen` | 30 | Fick, hydrostatische druk, Bernoulli, Laplace, Poiseuille + de meerstappenproblemen (greffe, collateraal, stenose, coarctatie, coronair debiet) |
| vaatboom en hart | `/bloed/anatomie` | 16 | hartfiguren (cuspis, dominantie, kleppen, fibreus skelet), katheter-, embolus- en veneuze routes (Swan-Ganz) |
| hemostase en bloed | `/bloed/hemostase` | 1 (+ hematologie-mc) | bloedvolume; cascade, middelen, stollingstests, bloedgroepen, plasma tegenover serum |
| pijltjes | `/bloed/pijltjes` | (mc, geen beeld) | oorzaak-gevolg bij bloeding, orthostase, Cushing, shock, SvO₂ |

- **Dagelijkse sessie** (`/bloed/sessie`): bank en oude vragen met FSRS per vraag (nieuwe: klassiekers eerst), trainers met FSRS per concept; om beurt over de vier delen.
- **Proefexamen** (`/bloed/examen`, preset "Zoals het echte examen"): **30 meerkeuzevragen** volgens §2: fysiologie 67 %, morfologie 17 %, hematologie 16 %, biofysica 0 % (20 / 5 / 5), waarvan **8 beeldvragen** uit de trainers (ECG 3, Wiggers/PV-lus 2, functiecurve 1, vaatboom en hart 2), plus **3 open vragen** (fysiologie uit de bank, bij voorkeur functiecurve, PV-lus of Starling; biofysica als rekenopgave in stappen of open vraag H10–H11; morfologie "beschrijf"). Hematologie heeft geen open vraag. **Giscorrectie** standaard +1 / −1/3 / 0 (meerkeuzedeel niet onder 0), open vraag = afgevinkt aandeel × 5, totaal op 20, duur standaard 180 minuten: allemaal instelbaar en gelabeld als **schatting**. Klassiekers wegen zwaarder bij het trekken (×3, oude vragen ×1,5); alleen volledige, niet-betwiste oude vragen en geen vragen die nog te controleren zijn. Andere presets: alleen meerkeuze, alleen open, één deel, je fouten.
- **Rapport** (`/bloed/rapport`): heatmap hoofdstuk × vaardigheid, vergeetlijst, trainers per concept (gemiddelde hartasfout in graden, verwarde ritmes, vaakste rekenfouten; uit sessie, oefenen en proefexamen), proefexamens en een voorspelde score. "Klassiekers gedaan" en het laatste proefexamen staan op de startpagina.

## 10. Zwakke punten van deze analyse

- De **partim** komt uit de reconstructie; enkele oude vragen staan onder een onverwachte partim (bv. zwangerschapsoedeem onder hematologie, 2015–2016 OV1 van Rademakers onder biofysica). Niet aangepast.
- **Klassiekers, trainers en vraagvormen** zijn met trefwoordregels geteld (`koppel.py`, `tellingen.py`), niet per vraag met de hand. Grensgevallen: de longoedeem-teller bevat de drie open functiecurvevragen (deel C is Starling), de katheterteller bevat ook embolieroutes.
- De **sectie** per vraag komt uit een tekstvergelijking (TF-IDF) met de hoofdstukken die Z2 opgeeft, plus enkele handmatige keuzes (troponine, lang QT, oedeem). 45 koppelingen hebben een lage score.
- Het **niveau** (§7) is een schatting per vraagvorm, niet per vraag gecodeerd.
- Over **punten, giscorrectie en duur** is niets bekend.
