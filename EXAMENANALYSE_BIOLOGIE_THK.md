# Examenanalyse Biologie (1e bachelor tandheelkunde, prof. E. Seuntjens)

Stand 17/12/2026. Basis voor de vragenmaker, het proefexamen en de labels op `/thk-bio/oud`.

**Bronnen.** 43 oude examenvragen (Apollonia, door studenten na het examen opgeschreven: januari 2024–2025, herexamen 2024–2025, 2023–2024) en 40 oefenvragen van werkzitting 2 (H4–H6) en 3 (H7–H9), academiejaar 2026–2027. De nummers 1–83 zijn die van `tandheelkunde/Biologie/_bron_samenvatting/Z2_oefenvragen.md`. Werkzitting 1 had alleen dia's met begrippen, geen vragen.

**Hoe geteld.** Elke vraag krijgt één primair hoofdstuk en één primaire soort; een tweede hoofdstuk of soort staat tussen haakjes in de tabel. Alle tellingen, percentages, klassiekers, niveaus en de proefexamenverdeling zijn met een script berekend (de niveaus met `compute.py` van de skill `oude-examens-studiegids`), niet met de hand.

**Betrouwbaarheid.** Het zijn reconstructies: 15 van de 43 oude vragen zijn onvolledig (opties, figuur of de vraag zelf ontbreken). Van januari 2024–2025 ontbreken 2 van de 15 vragen; van het herexamen is het aantal vragen niet gekend (10 overgeleverd). Er zijn maar **2 examenjaren**: elk percentage hieronder rust op kleine aantallen (1 vraag = 2,3% van 43).

## 1. Examenvorm en giscorrectie

- **Wat zeker is:** meerkeuze. Het biologiedeel zit in het examen "Wetenschappelijke fundamenten voor tandartsen". Januari 2024–2025 telde 15 biologievragen, 2023–2024 minstens 20. Meestal 4 opties; enkele reconstructies hebben er 2 of 3 (waarschijnlijk niet allemaal onthouden).
- **Niet gekend:** de duur, de puntenverdeling en of er giscorrectie is. Geen enkele bron vermeldt het.
- **Voor het proefexamen:** 20 MC met 4 opties, 45 minuten, +1 / −1/3 / blanco 0, alles instelbaar, met de vermelding "verdeling en vorm zijn een schatting". Dat is de instelling uit `PROMPT_BIOLOGIE_SITE.md`; niets in de oude vragen spreekt ze tegen.

## 2. Vraagvormen (hoe de prof vraagt)

1. **Gevolg voorspellen** ("X geblokkeerd / valt weg / stijgt: wat gebeurt er?"): Na⁺-kanalen geblokkeerd (6), persoon zonder galblaas (17), hypoventilatie (4), diureticum (29), dier zonder lus van Henle (9), bloeddruk laag (30). Vaak in de **NIET-vorm**: "wat zorgt NIET voor een hogere bloeddruk" (11), "welke reactie zie je NIET bij hoge bloeddruk" (15). Op de werkzittingen ook **omgekeerd**: labowaarden of een patroon van pijlen → welke oorzaak (52, 63, 66, 78, 83).
2. **Feit/begrip, maar toegepast**: "iPS-cellen zijn…" (27), "baroreceptoren zijn…" (10), "licht valt eerst op…" (40), "uit welk kiemblad ontstaan de tanden" (37). Bijna altijd met één aantrekkelijke valkuil-optie (zie §6). Het examen 2023–2024 bestond grotendeels uit dit type (14 van 20).
3. **Beeld of grafiek**: foto van een embryostadium (1, 21), structuurformule herkennen (2, 31: de prof zei in de les letterlijk dat ze een molecule toont en vraagt wat het is), vier AP-grafieken als opties (6), TSH-staafgrafiek met drie groepen (12), drie O₂-dissociatiecurves (13), EPSP/IPSP-figuur (18). Januari 2024–2025 had er 5 van 13.
4. **Foute stelling** ("welke stelling is fout"): epitoop/thymus (7), klieving (26). Op de werkzittingen "welke uitspraak is FOUT / NIET correct" (76, 79).
5. **Experiment**: transplantatie → gedetermineerd of niet (5, 22); werkzitting: cortisol werkt in celtype A en niet in B (62).
6. **Volgorde**: snijwonde → bacteriën, histamine, macrofagen, Th-cellen (38).
7. **Rekenen**: geen op de oude examens (vraag 18 vraagt wel een optelsom bij een figuur). Op werkzitting 2 twee keer: EPSP/IPSP tegen de drempel (51), receptorpotentiaal tegen de drempel (54). Kleine optelsommen, geen formules.
8. **"Twee stellingen"-vorm (2×2)**: alleen vraag 4 (pH stijgt/daalt × pCO₂ stijgt/daalt).
9. **Casus**: op de oude examens kort en alledaags (Vicks op de borst, tik op de rug, papiersnijwonde, woestijnrat). De werkzittingen zijn uitgebreider en tandheelkundig (parodontaal ligament 54, mondademen 67, endocarditis na tandbehandeling 80–81, chilipeper 56).
10. **Juist of fout (en waarom)**: alleen op de werkzittingen (15 van 40). Op het examen komt dezelfde inhoud terug als MC; maak ervan "welke stelling is juist/fout" met 4 stellingen.

**Verschil oude examens ↔ werkzittingen.** De werkzittingen (2026–2027, dus de recentste stijl van de prof) vragen meer redeneren: gevolg voorspellen 20 van 40 tegen 12 van 43, en hun feitvragen zijn bijna allemaal juist of fout met "waarom". Het examen 2024–2025 schoof al die kant op (2023–2024: 14 feitvragen op 20; januari 2024–2025: 2 op 13). Verwacht dus eerder minder feitvragen dan het gemiddelde van de 43.

## 3. Tellingen

### 3a. Per hoofdstuk en per zitting (primair hoofdstuk)

| Hoofdstuk | jan 24–25 | her 24–25 | 23–24 | **oude ex. (43)** | % van 43 | WS2 | WS3 | **totaal (83)** |
|---|---|---|---|---|---|---|---|---|
| H1 | 1 | 0 | 3 | **4** | 9% | 0 | 0 | **4** |
| H2 | 1 | 2 | 3 | **6** | 14% | 0 | 0 | **6** |
| H3 | 1 | 0 | 2 | **3** | 7% | 0 | 0 | **3** |
| H4 | 2 | 1 | 2 | **5** | 12% | 10 | 0 | **15** |
| H5 | 1 | 1 | 2 | **4** | 9% | 6 | 0 | **10** |
| H6 | 1 | 2 | 1 | **4** | 9% | 7 | 0 | **11** |
| H7 | 1 | 1 | 1 | **3** | 7% | 0 | 6 | **9** |
| H8 | 2 | 1 | 2 | **5** | 12% | 0 | 6 | **11** |
| H9 | 1 | 1 | 1 | **3** | 7% | 0 | 5 | **8** |
| H10 | 1 | 0 | 2 | **3** | 7% | 0 | 0 | **3** |
| H11 | 1 | 1 | 1 | **3** | 7% | 0 | 0 | **3** |
| **totaal** | 13 | 10 | 20 | **43** | 100% | 23 | 17 | **83** |

Groepen (oude examens, primair hoofdstuk; tussen haakjes: als je een vraag die twee hoofdstukken raakt ook bij het tweede telt):

- H1–H3 (cel, embryo, stamcel): **13/43 = 30%** (14 vragen raken deze groep)
- H4–H9 (fysiologie): **24/43 = 56%** (25 vragen raken deze groep)
- H10–H11 (immuniteit, spijsvertering): **6/43 = 14%** (8 vragen raken deze groep)

### 3b. Per soort (primaire soort)

| Soort | jan 24–25 | her 24–25 | 23–24 | **oude ex.** | % van 43 | WS2 | WS3 | **totaal** | % van 83 | met tweede soort meegeteld (83) |
|---|---|---|---|---|---|---|---|---|---|---|
| gevolg voorspellen | 4 | 5 | 3 | **12** | 28% | 9 | 11 | **32** | 39% | 36 |
| feit/begrip | 2 | 2 | 14 | **18** | 42% | 7 | 1 | **26** | 31% | 29 |
| beeld/grafiek | 5 | 2 | 1 | **8** | 19% | 4 | 3 | **15** | 18% | 15 |
| foute stelling | 1 | 0 | 1 | **2** | 5% | 0 | 2 | **4** | 5% | 4 |
| volgorde | 0 | 0 | 1 | **1** | 2% | 0 | 0 | **1** | 1% | 1 |
| experiment | 1 | 1 | 0 | **2** | 5% | 1 | 0 | **3** | 4% | 3 |
| rekenen | 0 | 0 | 0 | **0** | 0% | 2 | 0 | **2** | 2% | 3 |

Soort geschat (vraag niet of half overgeleverd): vragen 20, 23, 42.

### 3c. Per vraagvorm

| Vorm | oude ex. (43) | werkzittingen (40) |
|---|---|---|
| MC gewoon | 33 | 15 |
| MC met NIET/fout (negatieve vraag) | 5 | 5 |
| MC omgekeerd (patroon/labowaarden → oorzaak) | 0 | 5 |
| juist of fout (en waarom) | 0 | 15 |
| volgorde | 1 | 0 |
| onbekend | 4 | 0 |

Figuur nodig: **8/43** oude vragen, **8/40** werkzittingvragen. Onvolledig overgeleverd: **15/43** oude vragen.

### 3d. Controle van de hints

**Controle van de hints in `PROMPT_BIOLOGIE_SITE.md` ("Hoe dit examen vraagt"), op de 43 oude vragen:**

| Hint | Echte telling | Oordeel |
|---|---|---|
| ±1/3 gevolg voorspellen | 12/43 = 28% (werkzittingen 20/40) | ongeveer juist, iets minder |
| ±1/3 feit/begrip | 18/43 = 42% (14 daarvan in 2023–2024) | **te laag**: 42%, maar dalend (jan 2024–2025: 2/13) |
| ±1/5 beeld/grafiek | 8/43 = 19% | juist |
| rest: foute stelling, volgorde, experiment | 2 + 1 + 2 = 5/43 = 12% | juist; rekenen: 0 op de examens, 2 op werkzitting 2 |
| H4–H9 ≈ de helft | 24/43 = 56% | juist |
| H1–H3 ≈ 30% | 13/43 = 30% | juist |
| H10–H11 ≈ 15% | 6/43 = 14% | juist |
| Klassiekers: Bohr, splicing, lus van Henle, vetvertering, determinatie, schildklierfeedback, baroreflex | alle zeven kloppen | **onvolledig**: ook stamcelpotentie (1, 27, 43), klieving/embryostadia (21, 26, 42) en receptortypes (10, 34) staan in beide examenjaren (niveau A) |
| Werkzittingen: moeilijker, juist/fout met waarom, tandcasussen, kleine berekeningen | 15/40 juist/fout, 2 rekenvragen, 5 omgekeerde vragen (patroon → oorzaak) | juist |

## 4. Klassiekers

Klassieker = hetzelfde concept in minstens 2 van de 5 zittingen (3 examens + 2 werkzittingen).

| Concept | Zittingen | # zittingen | waarvan examens | Vragen (Z2-nummers) |
|---|---|---|---|---|
| Bloeddrukregeling (baroreflex, BD = CO × R, RAAS) | jan 2024–2025, herexamen 2024–2025, 2023–2024, werkzitting 3 | 4 | 3 | 11, 15, 30, 79, 81 |
| O2-dissociatiecurve en Bohr-verschuiving | jan 2024–2025, herexamen 2024–2025, 2023–2024, werkzitting 3 | 4 | 3 | 13, 20, 35, 74 |
| Vetvertering (lipase, gal, galblaas, pancreas) | jan 2024–2025, herexamen 2024–2025, 2023–2024 | 3 | 3 | 2, 17, 28 |
| Lus van Henle en de osmotische gradiënt (osmolariteit langs het nefron) | jan 2024–2025, herexamen 2024–2025, werkzitting 3 | 3 | 2 | 9, 16, 68, 71 |
| Receptortypes (mechano/baro, thermo, chemo) | jan 2024–2025, 2023–2024, werkzitting 2 | 3 | 2 | 10, 34, 53 |
| Schildklier-as en negatieve feedback (TSH, T4/T3, Graves, Hashimoto) | jan 2024–2025, herexamen 2024–2025, werkzitting 2 | 3 | 2 | 12, 19, 60, 61 |
| Alternatieve splicing | jan 2024–2025, 2023–2024 | 2 | 2 | 8, 32 |
| Klieving en vroege embryostadia (zygote, blastomeer, morula, blastocyste, embryoscreening) | herexamen 2024–2025, 2023–2024 | 2 | 2 | 21, 26, 42 |
| Specificatie vs determinatie (transplantatie-experiment) | jan 2024–2025, herexamen 2024–2025 | 2 | 2 | 5, 22 |
| Stamcelpotentie en soorten stamcellen (toti/pluri/multi, embryonaal, adult, iPS) | jan 2024–2025, 2023–2024 | 2 | 2 | 1, 27, 43 |
| Actiepotentiaal: kanalen geblokkeerd of opengehouden | jan 2024–2025, werkzitting 2 | 2 | 1 | 6, 46, 47 |
| Bloedsuikerregeling (insuline, glucagon) | 2023–2024, werkzitting 2 | 2 | 1 | 36, 65 |
| Chemische synaps (ACh, acetylcholinesterase, Ca2+, vrijzetting) | jan 2024–2025, werkzitting 2 | 2 | 1 | 3, 44, 45 |
| Graduele potentialen optellen tegen de drempel (EPSP/IPSP, receptorpotentiaal) | herexamen 2024–2025, werkzitting 2 | 2 | 1 | 18, 51, 54 |
| Hormonale regeling van de nier (ADH, aldosteron/RAAS, ANH, diuretica) | 2023–2024, werkzitting 3 | 2 | 1 | 29, 69, 70 |
| Neuro- vs adenohypofyse (ADH) | herexamen 2024–2025, werkzitting 2 | 2 | 1 | 23, 59 |
| Opbouw van de retina (licht eerst op ganglioncellen) | 2023–2024, werkzitting 2 | 2 | 1 | 40, 58 |
| TRP-kanalen (menthol koud, capsaïcine heet) | herexamen 2024–2025, werkzitting 2 | 2 | 1 | 14, 56 |
| Ventilatie, pCO2 en pH (zuur-base) | jan 2024–2025, werkzitting 3 | 2 | 1 | 4, 75, 78 |
| Vergelijkende ademhaling (amfibie, vis, vogel) | 2023–2024, werkzitting 3 | 2 | 1 | 24, 73 |

**20** klassiekers; ze dekken **58/83** vragen en **35/43** oude examenvragen.

## 5. Niveau A tot D

Regels van de skill (`compute.py`, enkel de 43 examenvragen; de werkzittingen zijn geen examen): **A** = in minstens 2 examenjaren, in minstens de helft van de jaren en nog in de laatste 3 jaar; **B** = minstens de helft van de jaren maar niet recent, of in minstens 3 jaren; **C** = in 1 of 2 jaren; **D** = leerstof, nooit op een examen. Met maar 2 examenjaren (2023–2024 en 2024–2025) betekent A hier: **in beide jaren gevraagd**, en kan B niet voorkomen.

Resultaat: **27 concepten op de examens: A = 7, B = 0, C = 20; D = 58** (nooit op een examen; 13 daarvan wel op een werkzitting).

**A (in beide examenjaren), eerst en grondig:**

| Concept | Vragen |
|---|---|
| H1 Alternatieve splicing | 8, 32 (bijna letterlijk dezelfde vraag) |
| H2 Klieving en vroege embryostadia (zygote, blastomeer, morula, blastocyste, embryoscreening) | 21, 26, 42 |
| H3 Stamcelpotentie en soorten stamcellen (toti/pluri/multi, embryonaal, adult, iPS) | 1, 27, 43 |
| H5 Receptortypes (mechano/baro, thermo, chemo) | 10, 34 (+ werkzitting 53) |
| H8 O₂-dissociatiecurve en Bohr-verschuiving | 13, 20, 35 (+ 74) |
| H9 Bloeddrukregeling (baroreflex, BD = CO × R, RAAS) | 11, 15, 30 (+ 79, 81) |
| H11 Vetvertering (lipase, gal, galblaas, pancreas) | 2, 17, 28 |

**C, maar in twee zittingen van hetzelfde jaar of ook op een werkzitting (behandel als "bijna A"):** lus van Henle (9, 16, 68, 71), schildklier-as en feedback (12, 19, 60, 61), specificatie vs determinatie (5, 22), chemische synaps (3, 44, 45), actiepotentiaal met geblokkeerde kanalen (6, 46, 47), optellen tegen de drempel (18, 51, 54), ventilatie en pH (4, 75, 78), hormonale regeling van de nier (29, 69, 70), neuro- vs adenohypofyse (23, 59), bloedsuiker (36, 65), retina (40, 58), TRP-kanalen (14, 56), vergelijkende ademhaling (24, 73).

**C, één keer gevraagd:** structuurformule herkennen (31), protisten (25), epitoop en thymusselectie (7), ontstekingsreactie in volgorde (38), sepsis (41), kiembladen/tanden (37), graduele potentiaal vs actiepotentiaal (33, 39).

**D, nooit op een examen** (selectie van de examenwaardige stof; "(ws)" = wel op een werkzitting):
- H1: DNA-bouw en epigenetica, eiwitstructuur, koolhydraten, Miller-Urey en RNA-wereld, membraantransport en FRAP, prokaryoot/eukaryoot en virussen.
- H2: celcyclus, adhesie en communicatie, gastrulatie en neurulatie, neurale lijst en EMT, inductie en competentie (tandontwikkeling).
- H3: (a)symmetrische deling en niche, Gurdon, CRISPR, organoïden en tanden uit stamcellen.
- H4: rustpotentiaal, impulsgeleiding en myeline, verdoving (lidocaïne), habituatie, hersenen en ruggenmerg, autonoom zenuwstelsel (ws), reflexboog (ws).
- H5: AP-frequentie en prikkelsterkte (ws), smaak (ws), geur, bouw van het oog.
- H6: werking lipofiele/hydrofiele hormonen (ws), CRH-ACTH-cortisol (ws), bijnieren en stress, pijnappelklier.
- H7: osmose en tonie (ws), filtratie en proximale terugname (ws), osmoconformers, stikstofafval, bouw van de nier, klaring.
- H8: Fick en vogellong, longaandoeningen (ws), grote hoogte (ws), CO₂-transport, CO-intoxicatie.
- H9: open/gesloten circulatie en evolutie van het hart, pacemaker, hartkleppen (ws), doorbloeding en sfincters (ws), oedeem (ws).
- H10: bloedcellen en stolling, complement, MHC, T- en B-celfuncties en antilichamen, primaire/secundaire respons, auto-immuniteit en allergie, bloedgroepen, antilichaamtests.
- H11: mond en amylase, maag, dikke darm, gastrine/CCK/secretine, eetgedrag en voedselenergie.

Opvallend: **H10 immuniteit** is het grootste hoofdstuk zonder A-concept en met veel D-stof; de examens vroegen er telkens maar één losse vraag over (7, 38, 41).

## 6. Valkuilen (waar studenten de foute optie kiezen)

- **Vetvertering**: "duodenum" of "maag en dunne darm" (2): het is de dunne darm. Lipase komt uit de **pancreas**, niet uit lever of galblaas (28); zonder galblaas ontbreken **galzouten**, niet lipase (17).
- **Kiemblad van de tanden**: "ecto + mesoderm" is de valkuil; ectomesenchym komt uit de neurale lijst = **ectoderm** (37).
- **Gespecificeerd vs gedetermineerd**: wordt de cel op de nieuwe plaats iets anders → niet gedetermineerd (5); blijft ze wat ze zou worden → gedetermineerd (22).
- **Potentie**: blastomeren tot ±8 cellen zijn totipotent, de binnenste celmassa pluripotent; iPS = gereprogrammeerde lichaamscellen, niet "uit een vroeg embryo" (27); rode bloedcellen hebben geen kern (43).
- **Klieving**: cellen **groeien niet** tussen de delingen (26).
- **Hoog TSH** heeft twee oorzaken: hyper door de hypofyse **of** hypo door de schildklier (12). Graves: TSH en TRH zijn al laag, dus T4, TSH of TRH-remming helpen niet (19). T4 is een voorloper van T3 (60).
- **Bohr**: curve naar links = hogere affiniteit = makkelijker **opnemen**; naar rechts = makkelijker **afgeven** (13, 35, 74). Lagere P50 betekent niet "geeft niet af" (74).
- **Hypoventilatie** = pCO₂ ↑, pH ↓ (acidose), nooit alkalose (4, 78).
- **Bloeddruk**: aldosteron verhoogt de bloeddruk, dus komt het niet vrij bij hoge bloeddruk (15); het snelste mechanisme is de baroreflex, niet ADH (79).
- **Synaps**: minder glutamaat = minder EPSP, **geen** hyperpolarisatie (45); meer K⁺-kanalen = zwakker effect (3); gap junctions horen bij elektrische synapsen (3).
- **Actiepotentiaal-grafieken**: Na⁺ geblokkeerd = geen AP; trage repolarisatie zonder undershoot = K⁺-kanalen; plateau = Na⁺ sluit te laat; Na⁺ blijft open = blijvende depolarisatie (6, 46, 47).
- **Drempel**: reken het altijd uit; −56 mV is nog geen −55 mV (51).
- **Retina**: licht valt eerst op de **ganglioncellen**; hun axonen vormen de oogzenuw (40, 58). Smaakreceptorcellen maken zelf geen AP (57).
- **Hypofyse**: releasing hormones gelden alleen voor de adenohypofyse; de neurohypofyse maakt geen hormonen, ze zet ADH vrij (23, 59).
- **Glucose verhogen**: glucagon verhogen, niet "insuline verlagen" (36).
- **Epitoop** is een klein stukje van een antigen; zwak bindende T-cellen overleven in de thymus (7). **Sepsis** = bacteriën in het bloed (41).

## 7. Aanbevolen proefexamenverdeling (20 MC)

Berekend naar rato van de 43 oude vragen (grootste rest), daarna bijgestuurd voor de stijl van de werkzittingen.

| | Berekend uit de oude examens | Aanbevolen |
|---|---|---|
| H1–H3 | 6 | **6** (H1 2, H2 2, H3 2) |
| H4–H9 | 11 | **11** (H4 2, H5 2, H6 2, H7 2, H8 2, H9 1) |
| H10–H11 | 3 | **3** (H10 1, H11 2) |
| feit/begrip | 8 | **6** |
| gevolg voorspellen | 6 | **7** (waarvan ≥ 2 in de NIET-vorm) |
| beeld/grafiek | 4 | **4** |
| foute stelling | 1 | **1** |
| experiment | 1 | **1** |
| volgorde | 0 | – |
| rekenen | 0 | – |
| vrije vraag (volgorde, rekenen of experiment) | – | **1** |

Regels voor de trekking:
- **Elk van de 7 A-concepten minstens één keer**; vul aan met de "bijna A"-concepten uit §5 (lus van Henle, schildklier-as, determinatie, synaps, AP-grafiek, drempel, pH).
- **Minstens 4 vragen met een figuur** (embryofoto of -tekening, structuurformule, AP-grafiek, dissociatiecurves, TSH- of insuline/glucagongrafiek, nefron).
- Geen vragen die onvolledig zijn overgeleverd (zie de tabel), tenzij aangevuld en als "eigen uitwerking" gelabeld.
- Mix oude vragen en nieuwe vragen; de juist/fout-vragen van de werkzittingen herschrijven tot MC met 4 opties.
- Waarom de bijsturing: de berekende 8 feitvragen komen vooral uit 2023–2024; januari 2024–2025 en de werkzittingen 2026–2027 vragen duidelijk meer gevolg en redeneren. De afwijking is 2 vragen.

**Rekenresultaat proefexamen (20 vragen naar rato van de 43 oude vragen, grootste rest)**

- per groep: H1–H3 (cel, embryo, stamcel): 6, H4–H9 (fysiologie): 11, H10–H11 (immuniteit, spijsvertering): 3
- per hoofdstuk: H1: 2, H2: 3, H3: 2, H4: 2, H5: 2, H6: 2, H7: 1, H8: 2, H9: 1, H10: 1, H11: 2
- per soort: beeld/grafiek: 4, gevolg voorspellen: 6, experiment: 1, foute stelling: 1, feit/begrip: 8, volgorde: 0


## 8. Tabel per vraag (1–83)

Nummers = Z2_oefenvragen.md. Soort: primair (tweede soort tussen haakjes). Figuur: ‘dia’ = figuur in `_bron_samenvatting/figuren/` die er het meest op lijkt.

| Nr | Zitting | Hfst | Sectie in de samenvatting | Soort | Vorm | Klassieker | Figuur nodig | Onvolledig overgeleverd |
|---|---|---|---|---|---|---|---|---|
| 1 | jan 2024–2025 | H3 (+H2) | H3 3.1 Potentie; H2 2.3 Klieving, De blastocyst | beeld/grafiek (feit/begrip) | MC | ja | ja: foto vroeg embryo (dia H2_p029/H2_p032) | ja: foto niet bewaard |
| 2 | jan 2024–2025 | H11 (+H1) | H11 11.5 De pancreas, De lever en de galblaas; H1 1.6 Triglyceriden en vetzuren | beeld/grafiek (feit/begrip) | MC | ja | ja: structuurformule triglyceride (dia H1_p039) | nee |
| 3 | jan 2024–2025 | H4 | H4 4.7 Hoe werkt een chemische synaps? | gevolg voorspellen | MC | ja | nee | nee |
| 4 | jan 2024–2025 | H8 | H8 8.4 Hypo- en hyperventilatie en de pH | gevolg voorspellen | MC (2×2) | ja | nee | nee |
| 5 | jan 2024–2025 | H2 | H2 2.1 Differentiatie: taakverdeling | experiment | MC | ja | nee | nee |
| 6 | jan 2024–2025 | H4 | H4 4.5 Wat als je kanalen blokkeert of openhoudt? | beeld/grafiek (gevolg voorspellen) | MC | ja | ja: vier AP-grafieken als opties (dia H4_p019) | nee (grafieken na te maken) |
| 7 | jan 2024–2025 | H10 | H10 10.4 Antigen en epitoop; Selectie | foute stelling | MC fout | nee | nee | ja: opties deels |
| 8 | jan 2024–2025 | H1 | H1 1.4 Het centrale dogma | feit/begrip | MC | ja | nee | ja: opties ontbreken |
| 9 | jan 2024–2025 | H7 | H7 7.5 De lus van Henle | gevolg voorspellen | MC | ja | nee | ja: opties ontbreken |
| 10 | jan 2024–2025 | H5 (+H9) | H5 5.1 Soorten sensorische receptoren | feit/begrip | MC | ja | nee | nee |
| 11 | jan 2024–2025 | H9 | H9 9.7 De bloeddrukformule, Regeling van de bloeddruk | gevolg voorspellen | MC NIET | ja | nee | ja: opties deels |
| 12 | jan 2024–2025 | H6 | H6 6.5 Negatieve feedback in het getrapte systeem; 6.6 Schildklier | beeld/grafiek (gevolg voorspellen) | MC | ja | ja: staafgrafiek TSH in drie groepen (dia H6_p021) | nee |
| 13 | jan 2024–2025 | H8 | H8 8.5 De dissociatiecurve, De Bohr-verschuiving | beeld/grafiek | MC | ja | ja: drie O2-dissociatiecurves (dia H8_p020) | nee |
| 14 | herexamen 2024–2025 | H5 | H5 5.3 Pijn en temperatuur: TRP-kanalen | feit/begrip (gevolg voorspellen) | MC | ja | nee | nee |
| 15 | herexamen 2024–2025 | H9 (+H7) | H9 9.7 Regeling van de bloeddruk | gevolg voorspellen | MC NIET | ja | nee | nee |
| 16 | herexamen 2024–2025 | H7 | H7 7.5 De lus van Henle | gevolg voorspellen | open/MC? | ja | onbekend (mogelijk nefron) | ja: opties ontbreken |
| 17 | herexamen 2024–2025 | H11 | H11 11.5 De lever en de galblaas | gevolg voorspellen | MC | ja | nee | nee |
| 18 | herexamen 2024–2025 | H4 | H4 4.4 Synaptische integratie (summatie) | beeld/grafiek (rekenen) | MC | ja | ja: EPSP/IPSP-figuur (dia H4_p015) | ja: figuur en waarden ontbreken |
| 19 | herexamen 2024–2025 | H6 (+H10) | H6 6.6 Schildklier en bijschildklieren; 6.5 Negatieve feedback | gevolg voorspellen | MC | ja | nee | ja: opties deels |
| 20 | herexamen 2024–2025 | H8 | H8 8.5 De Bohr-verschuiving | gevolg voorspellen ? | ? | ja | onbekend (waarschijnlijk curves) | ja: vraag niet overgeleverd |
| 21 | herexamen 2024–2025 | H2 | H2 2.3 Klieving, De blastocyst | beeld/grafiek (feit/begrip) | MC | ja | ja: foto embryostadium (dia H2_p029/H2_p031) | ja: foto niet bewaard |
| 22 | herexamen 2024–2025 | H2 | H2 2.1 Differentiatie: taakverdeling | experiment | MC | ja | nee | nee |
| 23 | herexamen 2024–2025 | H6 (+H7) | H6 6.5 De neurohypofyse: ADH en oxytocine | feit/begrip ? | ? | ja | nee | ja: vraag niet volledig |
| 24 | 2023–2024 | H8 | H8 8.3 Van kikker tot vogel | feit/begrip | MC | ja | nee | nee |
| 25 | 2023–2024 | H1 | H1 1.9 Protisten | feit/begrip | MC | nee | nee | nee |
| 26 | 2023–2024 | H2 | H2 2.3 Klieving | foute stelling | MC fout | ja | nee | nee |
| 27 | 2023–2024 | H3 | H3 3.4 Yamanaka: geïnduceerde pluripotente stamcellen | feit/begrip | MC | ja | nee | nee |
| 28 | 2023–2024 | H11 | H11 11.5 De pancreas | feit/begrip | MC | ja | nee | nee |
| 29 | 2023–2024 | H7 (+H9) | H7 7.6 ADH, Aldosteron en het RAAS | gevolg voorspellen | MC | ja | nee | nee |
| 30 | 2023–2024 | H9 | H9 9.7 Regeling van de bloeddruk | gevolg voorspellen | MC | ja | nee | nee |
| 31 | 2023–2024 | H1 (+H6) | H1 1.6 Cholesterol en steroïden; H6 6.2 Soorten hormonen | beeld/grafiek | MC | nee | ja: structuurformule (dia H1_p044, H6_p008) | ja: figuur niet bewaard |
| 32 | 2023–2024 | H1 | H1 1.4 Het centrale dogma | feit/begrip | MC | ja | nee | nee |
| 33 | 2023–2024 | H4 | H4 4.5 Hoe ontstaat hij?; 4.4 Graduele potentialen | feit/begrip | MC | nee | nee | nee |
| 34 | 2023–2024 | H5 (+H4) | H5 5.2 Van stimulus naar actiepotentiaal; 5.3 Andere mechanoreceptoren | feit/begrip | MC | ja | nee | ja: maar 2 opties |
| 35 | 2023–2024 | H8 | H8 8.5 De Bohr-verschuiving | gevolg voorspellen | MC | ja | nee | nee |
| 36 | 2023–2024 | H6 (+H11) | H6 6.6 De pancreas: een direct endocrien systeem | feit/begrip | MC | ja | nee | nee |
| 37 | 2023–2024 | H2 | H2 2.5 Tandontwikkeling; 2.4 De neurale lijst | feit/begrip | MC | nee | nee | nee |
| 38 | 2023–2024 | H10 | H10 10.3 De ontstekingsreactie; 10.4 | volgorde | volgorde | nee | nee | nee |
| 39 | 2023–2024 | H4 | H4 4.4 Graduele potentialen | feit/begrip | MC | nee | nee | nee |
| 40 | 2023–2024 | H5 | H5 5.5 De opbouw van de retina | feit/begrip | MC | ja | nee | nee |
| 41 | 2023–2024 | H10 | H10 10.3 Sepsis | feit/begrip | MC | nee | nee | ja: maar 2 opties |
| 42 | 2023–2024 | H2 | H2 2.3 De blastocyst (embryoscreening) | feit/begrip ? | ? | ja | nee | ja: vraag niet overgeleverd |
| 43 | 2023–2024 | H3 | H3 3.3 Embryonale stamcellen; 3.4 Yamanaka; 3.2 | feit/begrip | MC NIET | ja | nee | nee |
| 44 | werkzitting 2 | H4 | H4 4.7 Chemische synaps, Neurotransmitters | gevolg voorspellen | juist/fout | ja | nee | nee |
| 45 | werkzitting 2 | H4 | H4 4.7 Hoe werkt een chemische synaps? | gevolg voorspellen | MC | ja | nee | nee |
| 46 | werkzitting 2 | H4 | H4 4.5 Wat als je kanalen blokkeert of openhoudt? | gevolg voorspellen | juist/fout | ja | nee (foto pitohui is illustratie) | nee |
| 47 | werkzitting 2 | H4 | H4 4.5 Wat als je kanalen blokkeert of openhoudt? | beeld/grafiek (gevolg voorspellen) | juist/fout | ja | ja: AP normaal vs rode stippellijn (dia H4_p019) | nee |
| 48 | werkzitting 2 | H4 (+H9) | H4 4.11 Autonoom zenuwstelsel; H9 9.3 De pacemaker | gevolg voorspellen | juist/fout | nee | nee | nee |
| 49 | werkzitting 2 | H4 | H4 4.11 Autonoom (vegetatief) zenuwstelsel | beeld/grafiek | MC | nee | ja: schema drie efferente banen (dia H4_p046) | nee |
| 50 | werkzitting 2 | H4 | H4 4.11 Autonoom (vegetatief) zenuwstelsel | feit/begrip | MC | nee | ja: zelfde schema als 49 | nee |
| 51 | werkzitting 2 | H4 | H4 4.4 Synaptische integratie (summatie) | rekenen | juist/fout | ja | nee | nee |
| 52 | werkzitting 2 | H4 | H4 4.10 Reflexen | gevolg voorspellen | MC (omgekeerd) | nee | nee | nee |
| 53 | werkzitting 2 | H5 (+H9) | H5 5.1 Soorten sensorische receptoren; 5.2 | feit/begrip | juist/fout | ja | nee | nee |
| 54 | werkzitting 2 | H5 | H5 5.2 Van stimulus naar actiepotentiaal | rekenen | MC | ja | nee | nee |
| 55 | werkzitting 2 | H5 | H5 5.2 Van stimulus naar actiepotentiaal | beeld/grafiek | MC | nee | ja: vier AP-patronen A-D (dia H5_p006) | nee |
| 56 | werkzitting 2 | H5 | H5 5.3 Pijn en temperatuur: TRP-kanalen | feit/begrip | MC | ja | nee | nee |
| 57 | werkzitting 2 | H5 | H5 5.4 Smaak | gevolg voorspellen | juist/fout | nee | nee | nee |
| 58 | werkzitting 2 | H5 | H5 5.5 De opbouw van de retina | feit/begrip | juist/fout | ja | nee | nee |
| 59 | werkzitting 2 | H6 | H6 6.5 De hypothalamus stuurt de adenohypofyse; De neurohypofyse | feit/begrip | juist/fout | ja | nee | nee |
| 60 | werkzitting 2 | H6 | H6 6.6 Schildklier; 6.3 Lipofiele hormonen | feit/begrip | juist/fout | ja | nee | nee |
| 61 | werkzitting 2 | H6 | H6 6.5 Negatieve feedback; 6.6 Schildklier | gevolg voorspellen | juist/fout | ja | nee | nee |
| 62 | werkzitting 2 | H6 | H6 6.3 Lipofiele hormonen | experiment | MC | nee | nee | nee |
| 63 | werkzitting 2 | H6 | H6 6.5 Negatieve feedback; 6.6 Bijnieren | gevolg voorspellen | MC (omgekeerd, labo) | nee | nee | nee |
| 64 | werkzitting 2 | H6 | H6 6.2 Soorten hormonen; 6.3 | feit/begrip | juist/fout | nee | nee | nee |
| 65 | werkzitting 2 | H6 | H6 6.6 De pancreas: een direct endocrien systeem | beeld/grafiek | juist/fout | ja | ja: drie grafieken glucose/insuline/glucagon (dia H6_p026) | nee |
| 66 | werkzitting 2 | H4 (+H6) | H4 4.11 Autonoom (vegetatief) zenuwstelsel | gevolg voorspellen | MC (omgekeerd) | nee | nee | nee |
| 67 | werkzitting 3 | H7 | H7 7.1 Begrippen | gevolg voorspellen | MC | nee | nee | nee |
| 68 | werkzitting 3 | H7 | H7 7.5 De lus van Henle | gevolg voorspellen | MC | ja | nee | nee |
| 69 | werkzitting 3 | H7 | H7 7.6 Aldosteron en het RAAS | gevolg voorspellen | MC NIET | ja | nee | nee |
| 70 | werkzitting 3 | H7 | H7 7.6 ADH, ANH | gevolg voorspellen | juist/fout | ja | nee | nee |
| 71 | werkzitting 3 | H7 | H7 7.5 De lus van Henle | beeld/grafiek | MC | ja | ja: nefron met A-D (dia H7_p020/H7_p022) | nee |
| 72 | werkzitting 3 | H7 | H7 7.4 Vier processen; 7.5 Proximale tubulus | feit/begrip | MC | nee | nee | nee |
| 73 | werkzitting 3 | H8 | H8 8.1; 8.2 Kieuwen van beenvissen; 8.3 | beeld/grafiek | MC | ja | ja: vier uitwisselingssystemen A-D (dia H8_p006/H8_p007) | nee |
| 74 | werkzitting 3 | H8 | H8 8.5 De dissociatiecurve | beeld/grafiek | MC | ja | ja: curves Indische gans vs tamme eend (dia H8_p019) | nee |
| 75 | werkzitting 3 | H8 | H8 8.4 Regeling: CO2 (de pH) stuurt de ademhaling | gevolg voorspellen | MC NIET | ja | nee | nee |
| 76 | werkzitting 3 | H8 | H8 8.7 Ademhalingsaandoeningen; 8.1 | foute stelling | MC NIET | nee | nee | nee |
| 77 | werkzitting 3 | H9 (+H8) | H9 9.4 Vasoconstrictie, vasodilatatie en precapillaire sfincters; H8 8.5 | gevolg voorspellen | MC NIET | nee | nee | nee |
| 78 | werkzitting 3 | H8 | H8 8.4 Hypo- en hyperventilatie en de pH | gevolg voorspellen | MC (omgekeerd, labo) | ja | nee (tabel in de tekst) | nee |
| 79 | werkzitting 3 | H9 | H9 9.7 Regeling; 9.4 De veneuze pomp; 9.5 Oedeem | foute stelling | MC fout | ja | nee | nee |
| 80 | werkzitting 3 | H9 | H9 9.3 Kleppen en hartcyclus | gevolg voorspellen | MC | nee | nee (hartschets is hulp, dia H9_p008) | nee |
| 81 | werkzitting 3 | H9 (+H7) | H9 9.7 Regeling van de bloeddruk; H7 7.6 RAAS | gevolg voorspellen | MC | ja | nee | nee |
| 82 | werkzitting 3 | H9 | H9 9.5 Oedeem | gevolg voorspellen | juist/fout | nee | nee | nee |
| 83 | werkzitting 3 | H8 (+H9) | H8 8.4 Regeling; 8.5 | gevolg voorspellen | MC (omgekeerd) | nee | nee (tabel met pijlen in de tekst) | nee |

## 9. Twijfels en open punten

1. **Zittijd van 2023–2024**: Apollonia zegt niet of dit januari of het herexamen was; hier geteld als eerste zit. Verandert de niveaus niet (A vraagt alleen "beide jaren").
2. **Soort geschat** voor 20 (Bohr, vraag niet overgeleverd), 23 (ADH en hypofyse, half overgeleverd) en 42 (embryoscreening, niet overgeleverd): als gevolg / feit / feit geteld.
3. **Grensgevallen bij de soort**: 2 en 31 (structuurformule) als beeld geteld, 18 (EPSP/IPSP-figuur) als beeld met rekenen als tweede soort, 14 en 56 (TRP) als feit/begrip, 72 (concentraties in het filtraat) als feit/begrip, 62 (cortisol in celtype A/B) als experiment. Tabellen met waarden of pijlen (78, 83) tellen niet als figuur.
4. **Conceptlabels** bepalen wat een klassieker is. Bewuste keuzes: 1, 27 en 43 samen (stamcelpotentie); 21, 26 en 42 samen (klieving/embryostadia); 29, 69 en 70 samen (nierhormonen); 11, 15, 30, 79 en 81 samen (bloeddruk); 77 (vasoconstrictie bij inspanning) niet bij Bohr. Andere keuzes geven een paar klassiekers meer of minder.
5. **Letterlijk herhaald**: alleen 8 ↔ 32 (alternatieve splicing). Bij reconstructies is dat een ondergrens.
6. **Onvolledig** = opties, figuur of vraag ontbreken zodat het juiste antwoord niet zeker is. Vraag 6, 12 en 13 hebben een figuur die niet bewaard is, maar het antwoord ligt vast en de figuur is na te maken: als volledig geteld. Vraag 34 en 41 hebben maar 2 opties: als onvolledig geteld.
7. **Werkzitting 3, H8 vraag 3** staat in de pdf als "CO-concentratie"; Z2 (vraag 75) leest CO₂, wat bij de opties past. Niet in de pdf te controleren (tekenprobleem).
8. **Examenvorm** (aantal vragen, duur, giscorrectie) staat nergens; het proefexamen blijft een schatting.
9. Er zijn maar **2 examenjaren**: niveau B kan niet voorkomen en het verschil tussen A en C hangt aan één vraag. Komen er oudere examens bij, dan opnieuw berekenen (de invoer voor `compute.py` is bewaard in de scratchpad van deze sessie, niet in het project).
