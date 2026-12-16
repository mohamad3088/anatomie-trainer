# Examenanalyse Epidemiologie en gezondheidsbeleid (E0I74A)

Gemaakt op 16 december 2026 voor de vragenmaker. Handmatige analyse van de bronnen hieronder. Tellingen komen uit twee eigen codeertabellen die met een script geteld zijn: (1) de 100 oefenvragen van [Z2] met hoofdstuk en vaardigheid, (2) een extractie van alle oude examenvragen per jaar (125 epidemiologievragen na weglating van biostatistiek en van een gekopieerd blok), waarop de scripts van de skill `oude-examens-studiegids` de niveaus A tot D berekenden. Die werktabellen staan niet in het project.

**Bronnen** (alleen gelezen; map `3e bachelor/Epidemiologie/_bronnen_drive/00 Oude examens/` en `_bron_samenvatting/`):

- **[L26]** `Examen januari 2026 - met discussie.pdf`: Leuven, 16 januari 2026, 20 MC, met studentendiscussie. (De kop zegt "16 januari 2025", de mail in het document zegt "vrijdag 16 januari": het is januari 2026.)
- **[K26]** `Examen januari 2026 Kulak - met discussie.pdf` (en `- enkel examenvragen.pdf`): Kulak, maandag 12 januari 2026, zelfde docenten, 19 genummerde vragen.
- **[OV]** `Oude examenvragen 2014-2025 - met antwoorden.pdf`: reconstructies uit het oude vak "Biostatistiek en epidemiologie" (epidemiologie = deel Soubry).
- **[KO]** `Oude examenvragen biostatistiek en epidemiologie Kulak - oud curriculum.pdf`, `Vragen en discussie ... Kulak.pdf` en `... Kulak oud curriculum.pdf`.
- **[QA]** `Q en A epidemiologie - vragenforum studenten.pdf`.
- **[Z2]** `_bron_samenvatting/Z2_oefenvragen.md` (100 vragen: deel A = L26 1-20, B = K26 21-35, C = oude examens 36-80, D = oefeningen en quizzen 81-100), **[Z3]** = wat niet verwerkt is, **[H0]-[H8]** = de samenvatting.

**Ids:** `L26-9` = Leuven jan 2026 vraag 9; `K26-1` = Kulak vraag 1; `23-24-12` = oud examen 2023-24 vraag 12; `Z2-38` = oefenvraag 38 in [Z2].

**Lees dit eerst**
- Er bestaan **geen officiële antwoorden** voor de examens. Alle "antwoorden" in [L26], [K26] en [OV] zijn studentenreconstructies; ook "Antwoord: B" bij L26-9 is de keuze van de studenten. De enige officiële sleutels zijn die van de Toledo-quizzen en de werkzittingen; waar een examenvraag letterlijk een quizvraag was, geldt die sleutel.
- **Fout in [Z2]:** bij Z2-9 (L26-9, vleesconsumptie en colonkanker) staat "Het officiële antwoord was B". Dat klopt niet: de docenten antwoordden op de mail van de studenten alleen "We nemen dit op met prof. Soubry" ([L26] p. 6-7). B is de reconstructie van de studenten. [Z2] is niet aangepast (buiten de opdracht).
- 2025-2026 is het **eerste examen van het nieuwe vak**. Alle oudere vragen komen uit het gecombineerde vak met biostatistiek ([OV] p. 1, [QA] p. 1: "vanaf 2023 is er niks ... nieuw curriculum").
- In [OV] staan onder **2024-2025 en 2021-2022 dezelfde 19 vragen** (2024-25 met discussie en vetgedrukte antwoorden, 2021-22 zonder). Welk jaar echt is, is onbekend; in de telling hieronder telt het blok één keer, als 2021-22.

## Kort samengevat

- 20 meerkeuzevragen met giscorrectie in 3 uur: ±14 over theorie en oefeningen, ±6 over een artikel in de examenbundel (±8 blz.). Leuven 2026: 4 opties per vraag.
- Zwaartepunten over alle examens: **studiedesigns (H4)**, **bias en confounding (H5)** en **frequentiematen (H2)**; samen 76 van de 125 examenvragen.
- In 2026 kwamen **7 van de 14 theorievragen in Leuven** letterlijk of bijna letterlijk uit de **Toledo-quizzen of voorbeeldvragen** (L26-4, 5, 6, 7, 10, 11, 14 volgens de studenten en [Z2]). Het forum zei vooraf "ze zei in de les van niet" ([QA] p. 2). De quizzen zijn dus de beste voorspeller.
- Niveau A (berekend): **geschiedenis Snow en Farr** en **experimenteel of observationeel, individueel of community-based**. Niveau B: confounder herkennen, selectiebias door rekrutering, prevalentie herkennen, cross-sectioneel meet prevalentie.
- De artikelvragen (6 in Leuven, 8 in Kulak) toetsen dezelfde begrippen (design, persoonsjaren, bias, generaliseerbaarheid) toegepast op een onbekende tekst.
- Nooit gevraagd: Wilson en Jungner, de meeste Hill-criteria behalve sterkte, temporaliteit, plausibiliteit en analogie, Rothman (attributieve fracties), One Health, de Vlaamse bevolkingsonderzoeken.

---

## 1. Hoe het examen eruitziet

| Onderdeel | Wat de bronnen zeggen | Bron | Zekerheid |
|---|---|---|---|
| Vorm | 20 MC met giscorrectie, 3 uur; ±14 over theorie en oefeningen, ±6 over een paper in de bundel; de bundel telt ±8 blz. met artikel, figuren en tabellen. | [QA] p. 2 (uit het responsiecollege), [L26] p. 1, [H0] | goed |
| Giscorrectie | Alleen "GIS correctie wordt toegepast". De formule (bv. −1/3 bij 4 opties) en wat blanco oplevert, staan in **geen** bron. | [QA] p. 2 | onbekend |
| Opties | Leuven 2026: steeds 4 opties A-D. Kulak 2026: meestal 4, één vraag met 5 stellingen en combinaties (K26-8), één met 3 zichtbare opties (K26-5). Oude examens: soms 3 opties of "hoeveel zijn juist". | [L26], [K26], [OV] | goed |
| Artikel Leuven 2026 | "Incidence of ankle sprains among active-duty members of the US Armed Services 1998-2006" (retrospectieve cohort). Je moest niet alles lezen; stukken waren onleesbaar gemaakt zodat je het antwoord moest afleiden. | [L26] p. 1, p. 7 | goed |
| Artikels Kulak 2026 | "De 8 laatste vragen waren gebaseerd op artikels": abstracts (Kinnunen, Svanes), een artikel over passief roken en diabetes, een apotheekstudie (coding bias), een artikel met tabellen over hypertensie, roken en placentaloslating (3 vragen, niet gereconstrueerd) en de statinestudie. | [K26] p. 1-5 | goed voor onderwerpen, onvolledig voor 3 vragen |
| Kulak versus Leuven | Zelfde docenten; deels dezelfde vragen (COVID-grafiek, PARC, confounder-vraag met hetzelfde sjabloon). Kulak kreeg niets uit module 5 (Vermeersch). | [K26], [QA] p. 1 | goed |
| Rekenmachine | Niet vermeld in de ECTS-fiche; studenten dachten van niet. Berekeningen zijn eenvoudig. | [QA] p. 2, [H0] | studentengeruchten |
| Wat te kennen | Hill-criteria "grondig"; artikel van Rothman is examenstof; video's (Rosling, rookgedrag) en grote studies (FHS, LSS, NHS, NEST, NHANES, PARC) kennen; PARC alleen de grote lijnen uit de samenvatting; workshopartikels zelf niet, de methode wel. | [H0], [QA] p. 2-3 | goed |
| Oud vak (tot 2024-25) | Meerkeuze met giscorrectie in twee delen (biostatistiek en epidemiologie, evenveel gewicht); per deel ±20 vragen epidemiologie. | [KO] p. 1, [OV] | goed voor de vorm |

---

## 2. Verdeling per hoofdstuk

### 2a. Oefenvragen in [Z2] (hoofdstuk = eerste label tussen haakjes)

| Hoofdstuk | L26 (1-20) | K26 (21-35) | oude examens (36-80) | oefeningen/quiz (81-100) | examenvragen (1-80) | alle 100 |
|---|---:|---:|---:|---:|---:|---:|
| H1 Wat is epidemiologie | 3 | 3 | 4 | 2 | 10 | 12 |
| H2 Frequentiematen | 3 | 1 | 9 | 4 | 13 | 17 |
| H3 Causaliteit (Hill, Rothman) | 3 | 1 | 6 | 3 | 10 | 13 |
| H4 Studiedesigns | 1 | 4 | 15 | 6 | 20 | 26 |
| H5 Bias, confounding, effectmodificatie | 4 | 2 | 9 | 4 | 15 | 19 |
| H6 Artikel kritisch lezen | 3 | 3 | 0 | 0 | 6 | 6 |
| H7 Beleid, PARC | 1 | 1 | 0 | 0 | 2 | 2 |
| H8 Databanken en screening | 2 | 0 | 2 | 1 | 4 | 5 |
| **totaal** | 20 | 15 | 45 | 20 | 80 | 100 |

Let op: [Z2] deel B laat de COVID-grafiek (K26-7, dubbel met L26-2) en de 3 placentavragen weg; deel C laat biostatistiek en Intego weg. De artikelvragen van L26 (15-20) staan in [Z2] onder het hoofdstuk van hun inhoud (H6, H4, H2, H6, H1, H5).

### 2b. Alle epidemiologievragen per examen (eigen extractie; partim = hoofdstuk)

| Partim | 14-15 | 15-16 | 16-17 | 17-18 | 21-22 | 23-24 | K26 | L26 | totaal |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| H1 Inleiding | 0 | 2 | 2 | 1 | 2 | 1 | 3 | 2 | 13 |
| H2 Frequentiematen | 1 | 1 | 4 | 1 | 4 | 2 | 3 | 4 | 20 |
| H3 Causaliteit | 0 | 3 | 1 | 1 | 2 | 1 | 1 | 3 | 12 |
| H4 Studiedesigns | 0 | 3 | 5 | 2 | 5 | 9 | 3 | 2 | 29 |
| H5 Bias en confounding | 0 | 3 | 4 | 2 | 5 | 5 | 4 | 4 | 27 |
| H6 Artikel lezen | 0 | 0 | 0 | 0 | 0 | 0 | 4 | 2 | 6 |
| H7 Beleid en PARC | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 2 |
| H8 Screening en databanken | 4 | 3 | 3 | 1 | 1 | 2 | 0 | 2 | 16 |
| **totaal** | 5 | 15 | 19 | 8 | 19 | 20 | 19 | 20 | 125 |

- Weggelaten: 13 biostatistiekvragen uit de gecombineerde oude examens (Cox, ROC, LR+, funnel plot, equipoise, ignorability, chi-kwadraat; [Z3]) en het gekopieerde blok 2024-25. Vier oude vragen over sensitiviteit, specificiteit, PPV en cut-off staan wél bij H8, want die stof zit nu bij prof. Vermeersch ([H8] "Sensitiviteit, specificiteit en voorspellende waarden", "De drempelwaarde").
- Van de 16 H8-vragen gaan er 8 over **Intego en registers**: die stof is **niet meer** in de leerstof ([Z3]).
- 2014-15 en 2017-18 zijn heel onvolledig (5 en 8 epidemiologievragen); de antwoorden ontbreken in bijna alle vragen van 2014-15 tot 2017-18 (43 van 47).
- Herkomst per examen (script, conceptlabels): in L26 was 80 % van de vragen al eerder gevraagd (letterlijk of zelfde concept, Kulak meegeteld als ouder), in 23-24 55 %, in K26 32 %, in 21-22 32 %.

---

## 3. Verdeling per vaardigheid

Elke [Z2]-vraag kreeg één hoofdvaardigheid (eigen codering). "Artikel" = de vraag hoort bij een artikel of abstract in de bundel, ook als de inhoud design of bias is.

| Vaardigheid | L26 | K26 | oude examens | oefeningen/quiz | examenvragen (1-80) | alle 100 |
|---|---:|---:|---:|---:|---:|---:|
| Design kiezen of herkennen | 0 | 3 | 12 | 6 | 15 | 21 |
| Bias, confounding, effectmodificatie | 5 | 1 | 9 | 5 | 15 | 20 |
| Hill-criteria en Rothman | 2 | 1 | 4 | 3 | 7 | 10 |
| Rekenen (OR, RR, IR, P = I × D, 2×2) | 0 | 0 | 4 | 4 | 4 | 8 |
| Grafiek of figuur lezen | 3 | 0 | 2 | 0 | 5 | 5 |
| Artikel of abstract | 6 | 5 | 0 | 0 | 11 | 11 |
| Begrip en definitie (incl. geschiedenis, PARC, grote studies) | 4 | 5 | 14 | 2 | 23 | 25 |
| **totaal** | 20 | 15 | 45 | 20 | 80 | 100 |

Overlap die niet in de tabel staat: L26-1 en Z2-71 zijn grafieken over een Hill-criterium; Z2-44 en 23-24-4 zijn een **schema** van een design (figuur); L26-15 tot 20 zijn inhoudelijk design (15), doel en generaliseerbaarheid (16), persoonsjaren (17), beperking (18), determinanten (19) en bias (20).

Rekenen is zeldzaam op het examen (4 van 80, nooit in 2026 behalve een RR uit een tabel in K26-16) maar komt veel voor in de oefeningen. Rekenen zit vaker **verpakt** in een begripsvraag: "wat kun je NIET afleiden", "OR = 1 betekent?", "is een IR met persoonsjaren correct?".

---

## 4. Vraagtypes en formuleringen

Telling over de 80 examenvragen van [Z2] (eigen codering van de vraagstam):

| Formulering | aantal | voorbeelden |
|---|---:|---|
| Begrip herkennen of definiëren ("naar welk begrip verwijst dit?", "hoe geef je dit weer?", "confounding is:") | 15 | L26-13, Z2-49, Z2-51, Z2-64 |
| "Wat is juist / welke stelling is juist / wat is waar?" | 13 | L26-9, L26-12, K26-9, Z2-36, Z2-48, Z2-52 |
| "Welk type studie / welk design is het meest geschikt?" | 12 | L26-15, K26-12, Z2-43, Z2-54, Z2-56, Z2-66 |
| "Welke bias / welk probleem / grootste beperking?" | 11 | L26-6, L26-10, L26-11, L26-18, L26-20, K26-15, Z2-60 |
| Negatief: "wat kun je NIET afleiden", "wat is NIET juist", "welk voorbeeld past NIET", "wat is fout", "wat klopt NIET" | 7 | L26-2, L26-7, L26-8, L26-14, L26-16, Z2-37, Z2-76 |
| "Welk criterium (van Hill) past hier?" | 6 | L26-1, L26-4, Z2-46, Z2-58, Z2-71, Z2-75 |
| Confounder of effectmodifier: "hoe kan deze associatie verklaard worden?", "is X een mogelijke confounder?" | 5 | L26-3, L26-5, K26-1, Z2-42, Z2-61 |
| Conclusie uit resultaten ("wat kun je concluderen?", "wat toont dit?") | 5 | K26-10, K26-19, Z2-40, Z2-55, Z2-72 |
| Rekenen | 4 | Z2-38, Z2-39, Z2-59, Z2-79 |
| Combinatie van stellingen ("welke stellingen kloppen: a) A en E ... d) B, C en D") | 1 | K26-8 |
| "Welke titel past het best bij dit abstract?" | 1 | K26-13 |

**Vaste sjablonen die de docente hergebruikt:**
- **Confounder-sjabloon** (L26-3 en K26-1, identieke optiestructuur): "Men vindt een associatie tussen [vreemde blootstelling] en [ziekte]. Hoe verklaar je die?" A. leeftijd als confounder, B. leeftijd als effectmodifier, C. [levensstijlfactor] als effectmodifier, D. [levensstijlfactor] als confounder.
- **"Ja/Nee, want ... ; na te gaan via ..."** (L26-5): vier opties die combineren of de redenering klopt én of de methode klopt. Twee voorwaarden in één optie.
- **Casus met vervolgvragen** (23-24-2/3, 23-24-8 tot 11, 23-24-12/13, 16-17-16 tot 18, L26-10/11): één situatie, 2-4 vragen (design, berekening, probleem, bias).
- **Grafiek uit de les** (L26-1 = sigarettengrafiek; L26-2 en K26-7 = COVID en aandeel jongens): de grafiek staat in de dia's; de vraag test wat je er wel en niet uit mag besluiten.
- **Artikelblok** (L26-15 tot 20): design, inhoud ("wat klopt niet"), gebruik van persoonsjaren, ergste beperking, determinanten, belangrijkste bias.
- **"Beide / geen van beide"** (L26-10, L26-11, 23-24-13, 16-17-17): twee biassen tegelijk beoordelen.

---

## 5. Klassiekers

Aantal **examenjaren** waarin het concept gevraagd werd (7 examenjaren: 14-15, 15-16, 16-17, 17-18, 21-22, 23-24, 25-26; K26 en L26 samen = 25-26). Niveau berekend met `compute.py` van de skill (A = minstens de helft van de jaren en nog in de laatste 3 jaar; B = minstens 3 jaren; C = 1-2 jaren; D = nooit gevraagd).

| Concept | jaren | vragen | niveau |
|---|---:|---|---|
| Geschiedenis: Snow en Farr (cholera, eerst observationeel dan interventie; pomp op basis van data, niet at random; Snow = vader) | 4 | 16-17-20, 21-22-1, 23-24-1, K26-2 (en het kopieblok 24-25) | **A** |
| Experimenteel of observationeel, individueel of community-based (twee dorpen, nieuwe pil) | 4 | 16-17-16, 17-18-5, 21-22-9, 23-24-12 | **A** |
| Confounder herkennen (drie voorwaarden, correctie, definitie) | 3 | 16-17-18, 23-24-13, 23-24-17, K26-1, L26-3, L26-5 | **B** (6 vragen) |
| Selectiebias door rekrutering en veralgemeenbaarheid | 3 | 21-22-10, 21-22-19, 23-24-3, L26-16 | **B** |
| Prevalentie herkennen (punt- en periodeprevalentie) | 3 | 16-17-22, 17-18-4, L26-13 | **B** |
| Cross-sectionele studie meet prevalentie | 3 | 16-17-12, 21-22-15, 23-24-2 | **B** |
| Verschil cohort en case-controle (vertrekpunt) | 3 | 15-16-4, 16-17-5, 17-18-3 | C (meer dan 5 jaar niet meer) |
| Misclassificatie door self-reported gegevens | 2 | 15-16-19/20, K26-14, L26-6 | C |
| Retrospectieve cohort uit registers of databank | 2 | 23-24-18, K26-13, L26-15 | C |
| Case-controle: keuze en aantal controles | 2 | 16-17-6, 23-24-11, 23-24-16 | C |
| Zeldzame blootstelling op lange termijn = retrospectieve cohort (letterlijk herhaald) | 2 | 16-17-4, 21-22-7 | C |
| Sigarettengrafiek en longkanker (temporele relatie) | 2 | 15-16-16, L26-1 | C |
| Hill: temporele relatie; Hill: biologische plausibiliteit | 2 en 2 | 21-22-11, K26-5; 17-18-8, L26-4 | C |
| Effectmodificatie (effect enkel in subgroep) | 2 | 17-18-6, 23-24-14 | C |
| Intermediaire factor is geen confounder | 2 | 16-17-15, 21-22-6 | C |
| OR berekenen (ad/bc); persoonsjaren bij open cohort; IR versus CI en risico | 2 elk | 21-22-3, 23-24-9; 21-22-17, L26-17; 16-17-11, L26-14 | C |
| Open versus gesloten populatie | 2 | 15-16-13, 21-22-12 | C |
| Determinant en outcome herkennen | 2 | 15-16-14, L26-12, L26-19 | C |
| Intego (studietype, geen causaliteit) | 2 en 2 | 14-15-1, 16-17-2; 15-16-15, 17-18-16 | C, **niet meer in de leerstof** |

Totaal: 73 concepten, waarvan A = 2, B = 4, C = 67 (6 daarvan niet meer in de leerstof), plus D = 29 nooit gevraagde concepten uit de samenvatting.

**Klassiekers buiten de examens (Toledo-quizzen en werkzittingen), die in 2026 wel letterlijk terugkwamen:** de tv-rolmodellen (plausibiliteit, L26-4), BMI en zwangerschap (L26-5), de trap in het bedrijf (L26-6), niet-causale associaties (L26-7), volunteer bias en lead/length time bij dikkedarmkankerscreening (L26-10, 11, quiz module 5), "wat is fout" over incidentie en prevalentie (L26-14), de nieuwe chemotherapie (K26-4), temporele relatie (K26-5), prospectieve cohort (K26-11), titel bij Kinnunen, Svanes en de statinestudie (K26-13, 14, 19, gemarkeerd "Correct"). Wie de quizzen kent, had in 2026 een derde tot de helft van het examen.

---

## 6. Valkuilen

| Valkuil | Waar het misging | Wat je moet zien |
|---|---|---|
| **Rate versus aantal** | L26-9 (vlees en colonkanker), L26-2 | Een incidentie rate per 100.000 zegt niets over het **aantal** vrouwen met kanker; een proportie jongens niets over het totaal aantal geboorten. |
| **Land versus individu** | L26-9 optie B, K26-3 (Rosling) | Ecologische data mag je niet doortrekken naar de vrouw die vlees eet (ecologische fallacy). |
| **Kleine woorden in de reconstructie** | L26-9 ("telt ... diagnoses" = incidentie of prevalentie?), L26-14 ("cumulatieve preventie/prevalentie") | De studenten zelf: "het zit in de kleine woorddetails". |
| **Nulwaarde van een OR is 1** | Z2-38 | "Bias naar de nul" = naar OR 1, niet naar 0. Non-differentiële misclassificatie trekt naar 1. |
| **Tabel verkeerd opgebouwd** | Z2-39 | Kolommen verwisseld geeft 1/OR (0,66 in plaats van 1,5). |
| **Zeldzame blootstelling versus zeldzame ziekte** | 16-17-4, 21-22-7, [KO] vraag 3 | Blootstelling → (retrospectieve) cohort; ziekte → case-controle. Oude Kulak-vraag draaide het om. |
| **Schema met één studiepopulatie** | 23-24-4, Z2-44, quiz 4.2 | Begint het schema bij één populatie die pas later gesplitst wordt: retrospectieve cohort; meteen cases en controles: case-controle. |
| **Sterkte versus dosis-respons** | 23-24-7 | Eén vergelijking met een grote ratio = sterkte; een gradiënt vraagt meerdere niveaus. |
| **Analogie versus plausibiliteit** | 16-17-14, Z2-92 | "Lijkt op een ander molecuul" = analogie; "het mechanisme is onduidelijk" sluit plausibiliteit uit. |
| **Intermediair is geen confounder** | 16-17-15, 21-22-6 (hoge bloeddruk) | Wat op de causale padweg ligt, is geen confounder. |
| **Confounder: twee associaties** | L26-5 optie C | Associatie met blootstelling én uitkomst; correctie via matching of statistiek, niet via blinding of randomisatie (dat is RCT). |
| **Screening is geen preventie** | Z2-82, 21-22-5 optie c | Op dit examen betekent preventie primaire preventie ([QA] p. 4: de docente zou er "primair" bij zetten). |
| **Volunteer versus lead time** | L26-10, 11 | Levensverwachting deelnemers vs niet-deelnemers = volunteer bias; overleving sinds diagnose = lead (en length) time. |
| **Prospectief, ook al begon het 40 jaar geleden** | K26-12 (NHS) | Het design hangt af van de richting bij de start, niet van de datum. |
| **Open cohort → persoonsjaren** | L26-17 | Wie in en uit dienst gaat, wordt niet even lang gevolgd. Een IR kan > 1 zijn (L26-14). |
| **"Algemene populatie"** | L26-16 | Volgens de docente tijdens het examen: "the general English population". Militairen zijn niet representatief. |
| **Doel afleiden** | L26-16 optie A | De docente: "als epidemioloog moet je kunnen afleiden wat het doel was" (preventie, ook als het niet als objectief staat). |
| **Misclassificatie versus selectiebias in een databank** | L26-20, K26-15 | Iedereen zit in de databank; gevallen verkeerd (niet) gecodeerd = misclassificatie, niet selectie. |

---

## 7. Onzekere antwoorden

Beslissing per vraag voor wie OUD.json maakt. **Zeker** = een officiële quiz- of werkzittingssleutel geldt voor dezelfde vraag, of de leerstof laat geen ander antwoord toe en de studenten waren het (bijna) eens. **Onzeker** = geen officieel antwoord en een redelijke tweede optie, of de vraag is te onvolledig gereconstrueerd. Geen enkel examenantwoord is officieel.

### 7a. Leuven januari 2026 (gevraagde vragen en andere betwiste)

| Deel | Nr | Gekozen antwoord | Zeker/onzeker | Reden |
|---|---|---|---|---|
| L26 | 3 | D (voeding als confounder) | **onzeker** | Geen officieel antwoord; studenten kozen A, B, C en D en één schreef "het was leeftijd". Een student meldt dat de opties op het examen mogelijk anders stonden ("denk dat het C was op het examen"). D is de enige optie die aan de drie voorwaarden voldoet ([H5] "De drie voorwaarden"), maar de reconstructie zelf is twijfelachtig. [L26] p. 2 |
| L26 | 8 | D (PARC wil verantwoorde, minder toxische dierproeven = NIET juist) | **zeker** | Het "Antwoord"-veld is leeg, in de discussie staat D; één student zei "C toch". Inhoudelijk eenduidig: PARC wil weg van dierproeven (NAMs, NGRA) en C beschrijft net het doel ([H7] "PARC", "NAMs"). Opties C en D zijn "anders geformuleerd" gereconstrueerd. [L26] p. 4 |
| L26 | 9 | B (hoe meer vlees, hoe meer colonkankerrisico) | **onzeker** | B is de keuze van de studentenreconstructie, **niet** het officiële antwoord (de docenten antwoordden op de mail alleen "We nemen dit op met prof. Soubry"). A, C en D spreken over aantallen (niet af te leiden uit een rate), maar B trekt een besluit over het individu uit ecologische data. Een student schreef dat D op het examen anders geformuleerd was. Neutralisatie onbekend. [L26] p. 4-7; fout in [Z2]-9 |
| L26 | 10 | A (volunteer bias) | **zeker** | Letterlijk de quizvraag module 5 vraag 1 (sleutel A; [H8] "Drie vormen van bias bij de evaluatie"). Veel studenten kozen B of C op het examen; één student twijfelt of de examenvraag exact de quizvraag was. [L26] p. 7 |
| L26 | 11 | C (beide: lead en length time) | **zeker** | Quizvraag module 5 vraag 2 (sleutel C; [H8]). Eén student had D. [L26] p. 7 |
| L26 | 16 | D (generaliseerbaar naar de algemene populatie = klopt NIET) | **onzeker** | Studenten verdeeld tussen A en D. De uitspraken van de docente tijdens het examen ("doel afleiden", "general English population") steunen D. Maar opties B ("incidentie rate is geen goede manier om risico te bepalen") en C zijn maar vaag gereconstrueerd ("iets met ...") en B zou ook "niet kloppen". [L26] p. 8; [H6] "Artikelvragen zoals op het examen" |
| L26 | 20 | B (misclassificatie in de grote databank) | **onzeker** | Meerderheid B, een minderheid C (selectie van cases) met argument: alleen de eerste verstuiking en alleen primaire codes werden geteld. B is beter verdedigbaar (iedereen zit in de databank), maar geen sleutel. [L26] p. 9-10 |
| L26 | 1 | A | zeker | Voorbeeldvraag op Toledo; geen discussie. |
| L26 | 2 | C | zeker | Grafiek besproken in de les; één student twijfelde over A. |
| L26 | 4, 5, 6, 7 | D, D, D, C | zeker | Quiz- of voorbeeldvragen van Toledo, geen discussie. |
| L26 | 12, 13 | A, A | zeker | Geen discussie van belang. |
| L26 | 14 | D | zeker | Quizvraag; discussie ging alleen over het woord "preventie/prevalentie" in D, beide maken D fout. |
| L26 | 15 | C | zeker | Eén student B; het artikel noemt zichzelf retrospectief en een case-controle geeft geen incidentie. |
| L26 | 17 | A | zeker | Eén vraag naar D, beantwoord met de open cohort (in- en uitstroom). |
| L26 | 18, 19 | D, D | zeker | Unaniem. |

### 7b. Kulak januari 2026

| Deel | Nr | Gekozen antwoord | Zeker/onzeker | Reden |
|---|---|---|---|---|
| K26 | 1 | A of D (niet te kiezen) | **onzeker** | Tattoo en auto-ongelukken. Studenten gesplitst (A: leeftijd hangt samen met tattoos en ongevallen; D: alcohol, analoog aan "voeding" in L26-3). Zeker is alleen dat het confounding is, geen effectmodificatie. Advies: niet als gescoorde vraag gebruiken, of herschrijven met een eenduidige confounder. [K26] p. 1-2 |
| K26 | 3 | A (nationale datasets, ecologische bias) | zeker | Enkelen kozen B; forum en leerstof: Rosling = ecologische studie ([H4], [H7], [QA] p. 1). |
| K26 | 6 | B | zeker | Eén student C; C overdrijft (zero pollution, niet nul chemicaliën), D is een middel ([H7]). |
| K26 | 9 | D (een interventie is een vorm van preventie) | **onzeker** | Studenten tussen A, C en D; het forum vermoedt een onvolledige reconstructie. D is de meest verdedigde keuze (Snow), C is fout volgens de dia (populatie met zelfde voorgeschiedenis), A is discutabel. [K26] p. 3, [QA] p. 2 |
| K26 | 10 | c/d: uitval laag genoeg, maar te vroeg/niet lang genoeg opgevolgd | **onzeker** | Opties door elkaar gereconstrueerd (a tot f); studenten twijfelden of de uitval (±18 %) groot is ("hebben wij iets over uitval gezien?"). Alleen "te korte follow-up" is een redelijk zeker kernpunt. [K26] p. 1, 3 |
| K26 | 15 | c (coding bias) | **onzeker** | Term niet in de lessen ("nooit van gehoord"); enkelen kozen survival bias. Antwoord is studentenlogica (objectieve databankgegevens). [K26] p. 5 |
| K26 | 16-18 | geen | **onzeker** | Artikel placentaloslating: vragen niet gereconstrueerd; alleen "RR ≈ 2 voor hypertensie" van één student. Niet gebruiken. |
| K26 | 2, 4, 5, 7, 8, 11, 12 | c, b, c, c, d, 1, c | zeker | Geen of zwakke discussie; 4, 5, 11 zijn quiz- of werkzittingsvragen. |
| K26 | 13, 14, 19 | 4, 3, 2 | zeker | In [K26] gemarkeerd als "Correct" (overgenomen concept-checkvragen). |

### 7c. Oude examens met betwist of ontbrekend antwoord

| Deel | Nr | Gekozen antwoord | Zeker/onzeker | Reden |
|---|---|---|---|---|
| 23-24 | 3 | B (design herzien, zeker de rekrutering) | **onzeker** | Studenten tussen B en D ("all of the above"); C was volgens sommigen anders geformuleerd. [OV] p. 6-7 |
| 23-24 | 4 | B (retrospectieve cohort) | **onzeker** | Schema niet beschikbaar; B als het schema met één populatie begon (quiz 4.2), anders C. [OV] p. 7 |
| 23-24 | 7 | D (sterkte van de associatie) | zeker | "In haar cursus staat D" (oefening in het boek); B was de valkuil. [OV] p. 8 |
| 23-24 | 8 | geneutraliseerd | — | Iedereen kreeg +1. [OV] p. 8-9 |
| 23-24 | 12 | interventioneel, community-based (D) | **onzeker** | Studenten verdeeld tussen B, C en D; [Z2]-66 zegt "officieel antwoord onbekend" en kiest community trial. [OV] p. 10-11 |
| 23-24 | 13 | C (beide) | **onzeker** | Verdeeld tussen A, B en C. |
| 23-24 | 18 | C (retrospectief, longitudinaal) | zeker | Discussie C versus D, maar "over de tijd" en [H4] (proefexamen 2024) geven C. |
| 23-24 | 20 | C | **onzeker** | Huisartsenregisters: niet meer in de leerstof ([Z3]); studenten C of B. |
| 21-22 (= 24-25) | 1 | a (Snow: eerste experimentele én observationele studie) | zeker | Vetgedrukt in [OV] en zelfde antwoord als de quiz ([H1] "Let op"); b werd ook verdedigd ("meest passende antwoord"). |
| 21-22 (= 24-25) | 2 | a (bias naar de nul) | **onzeker** | Getallen niet gereconstrueerd; discussie tussen a, b en c. |
| 21-22 (= 24-25) | 3 | — (0,66 als de tabel omgekeerd is) | **onzeker** | Getallen ontbreken; [Z2]-39 legt alleen de redenering uit. |
| 21-22 (= 24-25) | 12 | a (inwoners Leuven 2019-2020) | **onzeker** | Lange discussie; opties vaag. |
| 21-22 (= 24-25) | 16 | b (prevalentie) | zeker | "Ze zei letterlijk in de les dat de economische belasting prevalentie is." |
| 21-22 (= 24-25) | 19 | d (studenten bevragen) | **onzeker** | Opties a-c niet te begrijpen. |
| 14-15 tot 17-18 | alle zonder antwoord | — | **onzeker** | 43 van de 47 vragen hebben in [OV] geen antwoord; [Z2] deel C geeft beredeneerde antwoorden, geen sleutel. |

---

## 8. Gaten: leerstof die nooit gevraagd werd (niveau D)

Uit de koppeling met de samenvatting (29 concepten zonder enige examenvraag):

- **H1**: endemie, epidemie en pandemie; Edward Jenner; etiologie en preventie als doelstellingen; preventie versus screening (alleen als afleider).
- **H2**: cumulatieve incidentie berekenen met de juiste risicopopulatie (wel in werkzitting Z2-84); odds versus risico.
- **H3**: Hill-criteria **consistentie, specificiteit** (alleen als afleider), **coherentie, experiment**; omgekeerde causaliteit als aparte vraag; Rothman (voldoende oorzaak, attributieve fracties > 100 %, "100 % genetisch en 100 % omgeving").
- **H4**: piramide van bewijskracht; descriptief versus analytisch; nested case-controle; voor- en nadelen van case-controle (geen incidentie, alleen als redenering in L26-15).
- **H5**: interviewer bias en informatiebias (alleen werkzitting Z2-89); confounding herkennen in gestratificeerde cijfers (alleen werkzitting Z2-87, 88).
- **H6**: Table 1; interne versus externe validiteit als begrip (wel toegepast in L26-16).
- **H7**: exposure assessment en kritische vensters; hazard-, exposure- en risk assessment; One Health; ongelijkheden in de wereld.
- **H8**: Wilson en Jungner; invloed van de prevalentie op PPV en NPV; overdiagnose (prostaatkanker); de Vlaamse bevolkingsonderzoeken; ongelijkheid in gezondheid.

Niet meer in de leerstof (wel gevraagd vroeger): Intego (4 concepten), primaire versus secundaire registers, huisartsenregisters, plus alle biostatistiek ([Z3]).

---

## 9. Aanbevolen gewichten voor een proefexamen van 20

Gebaseerd op de examenvorm (14 + 6), de verdeling in L26 en K26 (het nieuwe vak) en de klassiekers uit de oude examens.

**Theorie (14 vragen):**

| Hoofdstuk | vragen | inhoud |
|---|---:|---|
| H1 Inleiding | 2 | Snow en Farr (A), determinant/outcome of open/gesloten populatie |
| H2 Frequentiematen | 2 | prevalentie/incidentie/risico ("wat is fout"), P = I × D of ratio/proportie; één met een kleine berekening (OR of RR) |
| H3 Causaliteit | 3 | Hill-criterium in een tekstje (plausibiliteit, sterkte, temporaliteit of analogie), één grafiek uit de les, één niet-causale associatie of componentoorzaak |
| H4 Studiedesigns | 3 | experimenteel/observationeel × individueel/community (A), cross-sectioneel of cohort herkennen, zeldzame blootstelling of schema |
| H5 Bias en confounding | 3 | confounder-sjabloon (B), misclassificatie of selectiebias, effectmodificatie of intermediair |
| H7 PARC | 1 | doel en begrippen (NAMs, AOP) |
| H8 Screening | 0-1 | volunteer/lead/length time (Leuven wel, Kulak niet) |

**Artikel (6 vragen) op één onbekend artikel of 2-3 abstracts:** design of titel (1), frequentiemaat en persoonsjaren (1), belangrijkste bias (1), beperking of generaliseerbaarheid (1), determinanten of confounding in de analyse (1), conclusie uit OR/HR met BI (1).

**Per vaardigheid over de 20:** design 4, bias/confounding/effectmodificatie 5, Hill/Rothman 2-3, rekenen 1-2, grafiek of figuur 2, begrip en definitie 3-4 (overlap met het artikelblok is normaal). Minstens 3 vragen negatief geformuleerd ("NIET", "fout", "klopt niet") en minstens één "beide / geen van beide".

**Voor de vragenmaker:** neem de quizvragen van Toledo als vertrekpunt (ze kwamen in 2026 massaal terug), gebruik de vaste sjablonen uit sectie 4, en zet bij elke grafiek- of artikelvraag een afleider die rate met aantal of groep met individu verwart.

---

## Te controleren

- De **formule van de giscorrectie** en de punten voor blanco: in geen bron.
- Welk jaar het blok "2024-2025 = 2021-2022" in [OV] echt is. Als het 2024-25 is, verschuift de recentheid van die 19 vragen (de niveaus zouden voor 1-2 concepten kunnen stijgen).
- Het jaar van de 18 Kulak-epidemiologievragen in [KO] (paginakop "2018-2019", maar het document bevat ook vragen van andere jaren). Ze zijn **niet** meegeteld in sectie 2b en 5; [Z2] gebruikt er een paar (Z2-72, 79).
- Of L26-9 achteraf geneutraliseerd of anders verbeterd werd (feedbackmoment met prof. Soubry; uitkomst onbekend).
- De Toledo-quizzen ([Z2] deel D, `Quizzen epidemiologie - schermafbeeldingen.pdf`) zijn alleen via [Z2] en de samenvatting gebruikt, niet opnieuw nagelezen.
