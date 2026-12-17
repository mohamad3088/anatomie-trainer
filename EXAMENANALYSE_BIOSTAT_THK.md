# Examenanalyse Biostatistiek tandheelkunde (THK1, E08X1a)

"Initiatie tot het medisch wetenschappelijk denken en redeneren (m.i.v. biostatistiek)", 1e bachelor tandheelkunde, KU Leuven. Gemaakt op 17 december 2026 voor de vragenmaker. Handmatige analyse; tellingen met een klein script uit `bronnen/thk-biostat/vragen/OUD.json` (de gestructureerde lijst oude examenvragen, 82 items).

**Bronnen** (alleen gelezen; map `tandheelkunde/Biostatistiek/`):

- **[AP]** `00 Oude examens/apollonia_biostatistiek.md`: studentenreconstructies van 2025-2026, 2024-2025 (met de opmerking "herexamen: veel letterlijk dezelfde vragen") en 2023-2024. 2016-2017 verwijst naar WikiMedica (geneeskunde) en is niet gebruikt.
- **[Z2]** `_bron_samenvatting/Z2_oefenvragen.md`: alle Apollonia-vragen met beredeneerd antwoord (delen A-H) plus extra oefenvragen. **[Z3]** wat niet verwerkt is (scope). **[H0]** examenregels. **[H1]-[H13]** de samenvatting.

**Ids:** `2526-t04` = 2025-2026, theorie (Molenberghs), vraag 4; `vb` = Verbakel, `th` = tandheelkundig deel 2025-2026 (Böckenhauer), `v` = Vandamme, `w` = werkzitting, `m` = Molenberghs 2023-2024, `x` = 2023-2024 zonder docent. `Z2-C5` = oefenvraag C5 in [Z2].

**Lees dit eerst**
- Er zijn **geen officiële antwoorden**. Elk "antwoord" komt van studenten of is in [Z2] beredeneerd uit de leerstof. 17 van de 82 oude vragen hebben een onzeker antwoord (lijst in §7).
- De reconstructies zijn vaak **onvolledig**: opties afgekapt ("…"), teksten en figuren niet beschreven. In OUD.json zijn ontbrekende opties aangevuld met afleiders uit de samenvatting (`optiesAangevuld: true`); vragen zonder bruikbare opties zijn "toon antwoord"-kaarten (`opties: []`, 14 stuks).
- Verbakel 2025-2026 is volgens [AP] **dezelfde reeks als 2024-2025**. In de telling staan ze apart (zo zie je hoe vaak een vraag terugkomt).

## Kort samengevat

- 40 meerkeuzevragen, 4 opties, 1 juist, **+1 / −1/3 / blanco 0**, **geen rekenmachine**. Verdeling: **18 theorie** (Molenberghs, H5-H10), **9 werkzittingen** (SPSS-output, H13 + H7-H10), **7 Verbakel** (H11-H12), **6 tandheelkundig deel** (Vandamme H1-H3 + Verbeke H4). Meerkeuze = 90 %, bibliotheektaak = 10 %.
- Het examen **herhaalt zich sterk**: 25 klassiekergroepen komen in minstens 2 jaren terug; Verbakel 2025-2026 = 2024-2025 letterlijk. Van de 12 theorievragen van 2025-2026 kwamen er **10** al in 2024-2025 voor.
- Zwaartepunten theorie: **kruistabellen H7** (13 van 35 Molenberghs-vragen: McNemar tegenover χ², vrijheidsgraden, Fisher, p = 1, kritisch punt) en **H5** (11: standaardfout, BI-formule, BI ⇔ p, mediaan, binaire variabele).
- Verbakel: **roos (bias/imprecisie)**, **PIRT**, **hoogste evidentie**, **design van een (Engelse) tekst**, **beste sensitiviteit/specificiteit**, **bias bij case-control**. Tandheelkundig: **PICO**, **design bij een vraag**, **impactfactor uit het hoofd**, **literatuur beoordelen**.
- Werkzittingen worden nooit volledig gereconstrueerd: alleen onderwerpen (welke p-waarde, Pearson of Fisher, Levene/Shapiro-Wilk, odds ratio, BI, ANOVA, regressie).
- Bijna alle vragen zijn **herkennen** of **begrijpen** (59 van 82); rekenen is hoofdrekenen (vrijheidsgraden, impactfactor, p = 1).

---

## 1. Examenregels

| Onderdeel | Inhoud | Bron | Zekerheid |
|---|---|---|---|
| Vorm | 40 MC, 4 opties, precies 1 juist | [H0] "Het examen" (dia + les), [AP] 2025-2026 | goed |
| Giscorrectie | juist +1, fout −1/3, blanco 0 | [H0] | goed |
| Verdeling | 7 Verbakel, 6 tandheelkundig deel, 9 werkzittingen, 18 theorie | [H0], [AP] 2025-2026 | goed |
| Eindcijfer | 90 % meerkeuze, 10 % bibliotheektaak | [H0] | goed |
| Hulpmiddelen | geen rekenmachine, gsm of smartwatch; enkel opgave, bolletjesformulier en pen | [H0] (les) | goed |
| Software-output | komt voor; schattingen, SE, df, p-waarden en BI's aflezen en interpreteren; pakket maakt niet uit | [H0] | goed |
| Examenstof | powerpoints (Vandamme) en wat in de les gezegd wordt; cursustekst statistiek is geen extra stof | [H0] | goed |
| Voorbeeldvragen | de voorbeeldvragen in de slides van Molenberghs kunnen (aangepast) terugkomen; dat gebeurde (1000 metingen, lengte-gewicht) | [H0], [AP] 2024-2025 | goed |
| Buiten scope | logistische regressie, overlevingsanalyse en wat volgt: pas in de master. ANOVA is wel stof (vooral bij de werkzittingen) | [H0], [Z3] | goed |
| Foutieve vraag | melden; wordt geannuleerd | [H0] | goed |
| Docent tandheelkundig deel | 2025-2026: "Böckenhauer" volgens [AP]; dit jaar de slides van Vandamme | [AP], [Z3] | onzeker |

## 2. Alle oude examenvragen

Een rij per item in OUD.json. "Jaren gevraagd" = in hoeveel academiejaren dezelfde vraag (zelfde klassiekergroep) voorkwam. Zekerheid: "zeker (reconstructie)" = antwoord in [AP] of eenduidig uit de leerstof met de echte opties; "zeker (opties aangevuld)" = antwoord vast, maar (een deel van) de opties is zelf aangevuld; "onzeker" = antwoord niet in [AP] en niet eenduidig.

| id | jaar | blok | H | type | vaardigheid | jaren gevraagd | klassieker | zekerheid antwoord | Z2 |
|---|---|---|---:|---|---|---:|---|---|---|
| 2526-vb01 | 25-26 | verbakel | 11 | design-abstract | herkennen | 3 | ja: abstract-design | zeker (reconstructie) | A9 |
| 2526-vb02 | 25-26 | verbakel | 11 | foute-stelling | begrijpen | 2 | ja: abstract-foute-stelling | zeker (opties aangevuld) | C4 |
| 2526-vb03 | 25-26 | verbakel | 2 | kennis | herkennen | 2 | ja: hoogste-evidentie | onzeker | A8 |
| 2526-vb04 | 25-26 | verbakel | 3 | kennis | herkennen | 2 | ja: bias-case-control | zeker (reconstructie) | B4 |
| 2526-vb05 | 25-26 | verbakel | 11 | roos | aflezen | 3 | ja: roos | zeker (reconstructie) | C1 |
| 2526-vb06 | 25-26 | verbakel | 12 | kennis | begrijpen | 2 | ja: beste-sens-spec | zeker (reconstructie) | D4 |
| 2526-vb07 | 25-26 | verbakel | 12 | kennis | herkennen | 3 | ja: pirt-letter | zeker (opties aangevuld) | D1 |
| 2526-th01 | 25-26 | vandamme | 2 | design-abstract | herkennen | 3 | ja: abstract-design | zeker (reconstructie) | A9 |
| 2526-th02 | 25-26 | vandamme | 2 | kennis | herkennen | 2 | ja: hoogste-evidentie | onzeker | A7 |
| 2526-th03 | 25-26 | vandamme | 3 | kennis | begrijpen | 1 | nee | zeker (reconstructie) | B3 |
| 2526-th04 | 25-26 | vandamme | 3 | foute-stelling | begrijpen | 1 | nee | zeker (opties aangevuld) | B1 |
| 2526-th05 | 25-26 | vandamme | 3 | kennis | herkennen | 1 | nee | zeker (opties aangevuld) | B2 |
| 2526-w01 | 25-26 | werkzitting | 13 | spss-aflezen | aflezen | 3 | ja: spss-uitvoer | geen opties (toon-antwoord) |  |
| 2526-w02 | 25-26 | werkzitting | 13 | spss-aflezen | aflezen | 3 | ja: spss-uitvoer | geen opties (toon-antwoord) |  |
| 2526-w03 | 25-26 | werkzitting | 13 | spss-aflezen | aflezen | 3 | ja: spss-uitvoer | geen opties (toon-antwoord) |  |
| 2526-w04 | 25-26 | werkzitting | 13 | spss-aflezen | aflezen | 3 | ja: spss-uitvoer | geen opties (toon-antwoord) |  |
| 2526-w05 | 25-26 | werkzitting | 13 | spss-aflezen | aflezen | 3 | ja: spss-uitvoer | geen opties (toon-antwoord) |  |
| 2526-w06 | 25-26 | werkzitting | 13 | spss-aflezen | aflezen | 3 | ja: spss-uitvoer | geen opties (toon-antwoord) |  |
| 2526-w07 | 25-26 | werkzitting | 13 | spss-aflezen | aflezen | 3 | ja: spss-uitvoer | geen opties (toon-antwoord) |  |
| 2526-t01 | 25-26 | molenberghs | 5 | kennis | begrijpen | 2 | ja: n-se | zeker (reconstructie) | E1 |
| 2526-t02 | 25-26 | molenberghs | 5 | formule-kiezen | rekenen | 2 | ja: bi-formule | zeker (reconstructie) | E2 |
| 2526-t03 | 25-26 | molenberghs | 5 | kennis | begrijpen | 2 | ja: bi-p-dualiteit | zeker (reconstructie) | E5 |
| 2526-t04 | 25-26 | molenberghs | 7 | toetskeuze | herkennen | 2 | ja: allergie-mcnemar | zeker (reconstructie) | F1 |
| 2526-t05 | 25-26 | molenberghs | 7 | toetskeuze | herkennen | 2 | ja: allergie-chi2 | zeker (reconstructie) | F2 |
| 2526-t06 | 25-26 | molenberghs | 7 | rekenen | rekenen | 2 | ja: vrijheidsgraden | zeker (reconstructie) | F3 |
| 2526-t07 | 25-26 | molenberghs | 9 | kennis | begrijpen | 2 | ja: regressie-assumptie | zeker (reconstructie) | G6 |
| 2526-t08 | 25-26 | molenberghs | 10 | toetskeuze | herkennen | 2 | ja: mannen-vrouwen-toets | zeker (reconstructie) | G2 |
| 2526-t09 | 25-26 | molenberghs | 7 | toetskeuze | herkennen | 1 | nee | onzeker | F7 |
| 2526-t10 | 25-26 | molenberghs | 7 | kennis | begrijpen | 2 | ja: invloedrijk-2x2 | onzeker | F8 |
| 2526-t11 | 25-26 | molenberghs | 8 | foute-stelling | begrijpen | 2 | ja: gepaard-ongepaard | zeker (reconstructie) | G1 |
| 2526-t12 | 25-26 | molenberghs | 6 | formule-kiezen | begrijpen | 2 | ja: alfa-correctie | zeker (reconstructie) | E14 |
| 2425-vb01 | 24-25 | verbakel | 11 | design-abstract | herkennen | 3 | ja: abstract-design | zeker (opties aangevuld) | A9 |
| 2425-vb02 | 24-25 | verbakel | 12 | foute-stelling | begrijpen | 2 | ja: abstract-foute-stelling | onzeker | D3 |
| 2425-vb03 | 24-25 | verbakel | 2 | kennis | herkennen | 2 | ja: hoogste-evidentie | onzeker | A8 |
| 2425-vb04 | 24-25 | verbakel | 3 | kennis | herkennen | 2 | ja: bias-case-control | zeker (opties aangevuld) | B4 |
| 2425-vb05 | 24-25 | verbakel | 11 | roos | aflezen | 3 | ja: roos | zeker (opties aangevuld) | C1 |
| 2425-vb06 | 24-25 | verbakel | 12 | kennis | begrijpen | 2 | ja: beste-sens-spec | zeker (reconstructie) | D4 |
| 2425-vb07 | 24-25 | verbakel | 12 | kennis | herkennen | 3 | ja: pirt-letter | zeker (opties aangevuld) | D1 |
| 2425-v01 | 24-25 | vandamme | 1 | pico | herkennen | 2 | ja: pico-casus | zeker (opties aangevuld) | A2 |
| 2425-v02 | 24-25 | vandamme | 2 | design-kiezen | herkennen | 2 | ja: design-bij-vraag | geen opties (toon-antwoord) | A4 |
| 2425-v03 | 24-25 | vandamme | 1 | volgorde | begrijpen | 1 | nee | zeker (reconstructie) | A1 |
| 2425-v04 | 24-25 | vandamme | 3 | foute-stelling | begrijpen | 2 | ja: literatuur-beoordelen | zeker (reconstructie) | B6 |
| 2425-v05 | 24-25 | vandamme | 3 | rekenen | rekenen | 2 | ja: impactfactor | zeker (reconstructie) | B7 |
| 2425-v06 | 24-25 | vandamme | 2 | design-kiezen | herkennen | 2 | ja: design-bij-vraag | zeker (reconstructie) | A5 |
| 2425-w01 | 24-25 | werkzitting | 13 | spss-aflezen | aflezen | 3 | ja: spss-uitvoer | geen opties (toon-antwoord) |  |
| 2425-t01 | 24-25 | molenberghs | 5 | kennis | begrijpen | 2 | ja: n-se | zeker (opties aangevuld) | E1 |
| 2425-t02 | 24-25 | molenberghs | 6 | formule-kiezen | begrijpen | 2 | ja: alfa-correctie | zeker (opties aangevuld) | E14 |
| 2425-t03 | 24-25 | molenberghs | 5 | kennis | begrijpen | 1 | nee | zeker (reconstructie) | E9 |
| 2425-t04 | 24-25 | molenberghs | 9 | kennis | begrijpen | 1 | nee | zeker (reconstructie) | G7 |
| 2425-t05 | 24-25 | molenberghs | 8 | toetskeuze | herkennen | 2 | ja: mannen-vrouwen-toets | zeker (reconstructie) | G3 |
| 2425-t06 | 24-25 | molenberghs | 7 | rekenen | rekenen | 1 | nee | zeker (reconstructie) | F6 |
| 2425-t07 | 24-25 | molenberghs | 7 | rekenen | rekenen | 2 | ja: vrijheidsgraden | zeker (opties aangevuld) | F4 |
| 2425-t08 | 24-25 | molenberghs | 7 | kennis | begrijpen | 2 | ja: kritisch-punt-df | zeker (opties aangevuld) | F5 |
| 2425-t09 | 24-25 | molenberghs | 5 | formule-kiezen | rekenen | 2 | ja: bi-formule | zeker (reconstructie) | E3 |
| 2425-t10 | 24-25 | molenberghs | 7 | kennis | begrijpen | 2 | ja: invloedrijk-2x2 | onzeker | F8 |
| 2425-t11 | 24-25 | molenberghs | 9 | kennis | begrijpen | 2 | ja: regressie-assumptie | zeker (reconstructie) | G6 |
| 2425-t12 | 24-25 | molenberghs | 5 | kennis | begrijpen | 2 | ja: binaire-variabele | onzeker | E11 |
| 2425-t13 | 24-25 | molenberghs | 7 | toetskeuze | herkennen | 2 | ja: allergie-mcnemar | zeker (reconstructie) | F1 |
| 2425-t14 | 24-25 | molenberghs | 7 | toetskeuze | herkennen | 2 | ja: allergie-chi2 | zeker (reconstructie) | F2 |
| 2425-t15 | 24-25 | molenberghs | 5 | kennis | begrijpen | 1 | nee | zeker (reconstructie) | E8 |
| 2425-t16 | 24-25 | molenberghs | 5 | kennis | begrijpen | 2 | ja: bi-p-dualiteit | zeker (opties aangevuld) | E5 |
| 2425-t17 | 24-25 | molenberghs | 9 | toetskeuze | herkennen | 1 | nee | zeker (reconstructie) | G5 |
| 2425-t18 | 24-25 | molenberghs | 8 | foute-stelling | begrijpen | 2 | ja: gepaard-ongepaard | onzeker | G1 |
| 2324-x01 | 23-24 | vandamme | 2 | design-abstract | herkennen | 3 | ja: abstract-design | zeker (opties aangevuld) | A10 |
| 2324-x02 | 23-24 | werkzitting | 13 | spss-aflezen | aflezen | 3 | ja: spss-uitvoer | geen opties (toon-antwoord) |  |
| 2324-x03 | 23-24 | verbakel | 11 | roos | aflezen | 3 | ja: roos | onzeker | C2 |
| 2324-x04 | 23-24 | verbakel | 12 | kennis | herkennen | 3 | ja: pirt-letter | zeker (opties aangevuld) | D2 |
| 2324-x05 | 23-24 | vandamme | 3 | foute-stelling | begrijpen | 2 | ja: literatuur-beoordelen | onzeker | B6 |
| 2324-x06 | 23-24 | verbakel | 11 | kennis | begrijpen | 3 | ja: roos | onzeker | C3 |
| 2324-x07 | 23-24 | molenberghs | 10 | figuur | aflezen | 1 | nee | onzeker | G12 |
| 2324-v01 | 23-24 | vandamme | 1 | pico | herkennen | 2 | ja: pico-casus | zeker (opties aangevuld) | A3 |
| 2324-v02 | 23-24 | vandamme | 2 | design-kiezen | herkennen | 2 | ja: design-bij-vraag | zeker (opties aangevuld) | A3 |
| 2324-vb01 | 23-24 | verbakel | 11 | roos | aflezen | 3 | ja: roos | zeker (opties aangevuld) | C2 |
| 2324-vb02 | 23-24 | verbakel | 11 | design-abstract | herkennen | 3 | ja: abstract-design | geen opties (toon-antwoord) |  |
| 2324-vb03 | 23-24 | verbakel | 2 | design-kiezen | herkennen | 2 | ja: design-bij-vraag | geen opties (toon-antwoord) | A6 |
| 2324-vb04 | 23-24 | verbakel | 3 | kennis | herkennen | 1 | nee | onzeker | B5 |
| 2324-w01 | 23-24 | werkzitting | 13 | spss-aflezen | aflezen | 3 | ja: spss-uitvoer | geen opties (toon-antwoord) | H8 |
| 2324-m01 | 23-24 | molenberghs | 5 | foute-stelling | begrijpen | 2 | ja: binaire-variabele | zeker (reconstructie) | E10 |
| 2324-m02 | 23-24 | vandamme | 3 | rekenen | rekenen | 2 | ja: impactfactor | zeker (opties aangevuld) | B8 |
| 2324-m03 | 23-24 | molenberghs | 5 | formule-kiezen | rekenen | 1 | nee | geen opties (toon-antwoord) | F8d |
| 2324-m04 | 23-24 | molenberghs | 7 | kennis | begrijpen | 1 | nee | zeker, buiten leerstof | F8c |
| 2324-m05 | 23-24 | molenberghs | 7 | kennis | begrijpen | 2 | ja: kritisch-punt-df | onzeker | F8b |

**Aantallen per jaar en blok**

| Jaar | molenberghs | werkzitting | verbakel | tandheelkundig (vandamme/verbeke) | totaal |
|---|---:|---:|---:|---:|---:|
| 2025-2026 | 12 | 7 (onderwerpen) | 7 | 5 | 31 |
| 2024-2025 | 18 | 1 (blok 16-22) | 7 | 6 | 32 |
| 2023-2024 | 5 | 2 | 7 | 5 | 19 |
| **totaal** | **35** | **10** | **21** | **16** | **82** |

- 2025-2026 tandheelkundig: 5 vragen gereconstrueerd van de 6. Werkzittingen 2025-2026: 9 vragen, enkel 7 onderwerpen bekend (elk een item).
- 2023-2024 is het rommeligst: 7 vragen zonder docent (hier per inhoud toegewezen), de smoothievraag (PICO én design) is gesplitst in twee items, en de impactfactor stond onder "Molenberghs" maar is H3 (Vandamme).
- 1 vraag is geen leerstof meer: `2324-m04` (logistische regressie, prospectief én retrospectief), `buitenScope: true`.

## 3. Oefenvragen in Z2 die geen oude examenvraag zijn

De Z2-vragen die wel een oude examenvraag zijn, staan in de kolom "Z2" hierboven (A1-A10, B1-B8, C1-C4, D1-D4, E1-E3, E5, E8-E11, E14, F1-F8d, G1-G3, G5-G7, G12, H8). De rest:

| id | soort | blok | H | type | vaardigheid | jaren gevraagd | klassieker | zekerheid |
|---|---|---|---:|---|---|---:|---|---|
| Z2-B9 | aanvulling | vandamme | 3 | kennis (zoektechniek OR/AND) | begrijpen | 0 | nee | zeker |
| Z2-B10 | aanvulling | vandamme | 3 | foute-stelling (MeSH) | begrijpen | 0 | nee | zeker |
| Z2-B11 | aanvulling | verbeke | 4 | open (geen controlegroep) | begrijpen | 0 | nee | zeker |
| Z2-B12 | aanvulling | verbeke | 4 | interpretatie p-waarde | begrijpen | 0 | nee | zeker |
| Z2-C5 | aanvulling | verbakel | 11 | rekenen (NNT) | rekenen | 0 | nee | zeker |
| Z2-C6 | aanvulling | verbakel | 11 | kennis (randomisatie) | begrijpen | 0 | nee | zeker |
| Z2-C7 | aanvulling | verbakel | 11 | casus (healthy user bias) | herkennen | 0 | nee | zeker |
| Z2-C8 | aanvulling | verbakel | 11 | kennis (intention to treat) | begrijpen | 0 | nee | zeker |
| Z2-C9 | aanvulling | verbakel | 11 | figuur (forest plot) | aflezen | 0 | nee | zeker |
| Z2-C10 | aanvulling | verbakel | 11 | figuur (funnel plot) | aflezen | 0 | nee | zeker |
| Z2-D5 | aanvulling | verbakel | 12 | rekenen (PPV) | rekenen | 0 | nee | zeker |
| Z2-D6 | aanvulling | verbakel | 12 | casus (prevalentie en PPV) | begrijpen | 0 | nee | zeker |
| Z2-D7 | aanvulling | verbakel | 12 | kennis (spectrumbias) | herkennen | 0 | nee | zeker |
| Z2-D8 | aanvulling | verbakel | 12 | casus (lead-time bias) | herkennen | 0 | nee | zeker |
| Z2-D9 | aanvulling | verbakel | 12 | kennis (overdiagnose) | begrijpen | 0 | nee | zeker |
| Z2-E4 | dia | molenberghs | 5 | formule-kiezen (BI VO₂max) | rekenen | 0 | nee | zeker |
| Z2-E6 | dia | molenberghs | 5 | kennis (BI en p, nulwaarde 1) | begrijpen | 0 | nee | zeker |
| Z2-E7 | dia | molenberghs | 5 | kennis (lengte BI) | begrijpen | 0 | nee | zeker |
| Z2-E12 | dia | molenberghs | 5 | formule-kiezen (spreidingsmaat) | rekenen | 0 | nee | zeker |
| Z2-E13 | dia | molenberghs | 5 | kennis (tweezijdig alternatief) | begrijpen | 0 | nee | zeker |
| Z2-E15 | dia | molenberghs | 6 | kennis (significant/relevant) | begrijpen | 0 | nee | zeker |
| Z2-E16 | aanvulling | molenberghs | 6 | casus (equivalentie) | begrijpen | 0 | nee | zeker |
| Z2-E17 | aanvulling | molenberghs | 6 | kennis (power) | begrijpen | 0 | nee | zeker (rand van de scope) |
| Z2-F9 | aanvulling | molenberghs | 7 | kennis (OR onder H₀) | begrijpen | 0 | nee | zeker |
| Z2-F10 | aanvulling | molenberghs | 7 | toetskeuze (CMH) | herkennen | 0 | nee | zeker |
| Z2-G4 | dia | molenberghs | 10 | toetskeuze ("best") | herkennen | 0 | nee | zeker |
| Z2-G8 | aanvulling | molenberghs | 9 | interpretatie (R² klein, p klein) | begrijpen | 0 | nee | zeker |
| Z2-G9 | aanvulling | molenberghs | 9 | kennis (invloedrijk bij regressie) | begrijpen | 0 | nee | zeker |
| Z2-G10 | aanvulling | molenberghs | 9 | figuur (residuplot) | aflezen | 0 | nee | zeker |
| Z2-G11 | aanvulling | molenberghs | 10 | foute-stelling (aannames) | begrijpen | 0 | nee | zeker |
| Z2-G13 | aanvulling | molenberghs | 10 | rekenen (df F-toets) | rekenen | 0 | nee | zeker |
| Z2-H1 | aanvulling | werkzitting | 13 | spss-aflezen (Fisher) | aflezen | 0 | nee | zeker |
| Z2-H2 | aanvulling | werkzitting | 13 | spss-aflezen (Levene → rij) | aflezen | 0 | nee | zeker |
| Z2-H3 | aanvulling | werkzitting | 13 | spss-aflezen (Shapiro-Wilk) | aflezen | 0 | nee | zeker |
| Z2-H4 | aanvulling | werkzitting | 13 | spss-aflezen (BI bevat 0) | aflezen | 0 | nee | zeker |
| Z2-H5 | werkzitting | werkzitting | 13 | spss-aflezen (χ² Alzheimer) | aflezen | 0 | nee | zeker |
| Z2-H6 | werkzitting | werkzitting | 13 | toetskeuze (McNemar CDR-SB) | herkennen | 0 | nee | zeker |
| Z2-H7 | aanvulling | werkzitting | 13 | spss-aflezen (odds ratio) | aflezen | 0 | nee | zeker |

Z2-E9 (1000 metingen) en Z2-G5 (lengte en gewicht) zijn diavragen die op het examen terugkwamen: ze staan in de oude lijst (`2425-t03`, `2425-t17`).

## 4. Samenvatting per blok

| Blok | items | H-verdeling | wat terugkomt |
|---|---:|---|---|
| **Theorie (molenberghs)** | 35 | H5 11, H6 2, H7 13, H8 3, H9 4, H10 2 | allergietest McNemar/χ² (2 vragen, 2 jaren), vrijheidsgraden, n ↑ → SE ↓, BI-formule, 0 in BI ⇔ p ≥ 0,05, α* → 0, assumptie die niet bij regressie hoort, mannen/vrouwen welke toets niet, gepaard/ongepaard, invloedrijke observaties in 2 × 2, kritisch punt en df, binaire variabele |
| **Werkzittingen** | 10 | H13 (+ H7, H5) | welke p-waarde aflezen, Pearson of Fisher (voetnoot verwachte aantallen), Levene en Shapiro-Wilk, odds ratio met BI, BI aflezen of "niet te berekenen", ANOVA en regressie; 2023-2024 een grote casus (antibiotica = kruistabel + OR) |
| **Verbakel** | 21 | H11 9, H12 6, H2 3, H3 3 | elk jaar letterlijk dezelfde zeven: design van een tekst (SR), foute stelling over een abstract (RCT of PIRT), hoogste evidentie, bias bij case-control, roos, beste sens/spec, letter van PIRT |
| **Tandheelkundig (vandamme/verbeke)** | 16 | H1 3, H2 6, H3 7, H4 0 | PICO bij een casus (bleekmiddel, smoothie), design bij een vraag, design van een tekst, hoogste evidentie (honing), EBD-stap, literatuur beoordelen (PICO hoort er niet bij), impactfactor uit het hoofd, pseudowetenschap, bias in alle stappen, bronnen van SR's |

Verbeke (H4) kwam nooit apart voor; blindering en placebo zitten wel in `2324-vb04` (patiënten kennen hun behandeling → informatiebias).

## 5. Samenvatting per vaardigheid en vraagvorm

| Vaardigheid | molenberghs | werkzitting | verbakel | tandheelkundig | totaal | typisch |
|---|---:|---:|---:|---:|---:|---|
| herkennen | 8 | 0 | 12 | 9 | 29 | welke toets, welk design, welke bias, welke letter van PIRT |
| begrijpen | 20 | 0 | 5 | 5 | 30 | stellingen: SE en n, BI ⇔ p, α*, aannames, gepaard/ongepaard, mediaan |
| aflezen | 1 | 10 | 4 | 0 | 15 | SPSS-output, roos, ANOVA-figuur |
| rekenen | 6 | 0 | 0 | 2 | 8 | vrijheidsgraden, BI-formule kiezen, p = 1, impactfactor |

Vraagvormen (kolom type): kennisvraag 29, SPSS-aflezen 10, foute stelling ("duid de foute aan", "wat hoort niet", "wat is niet juist") 8 + negatieve stammen in kennisvragen ("welke toets is NIET geschikt", "wat is GEEN bron"), toetskeuze 8, design van een tekst 5, formule kiezen 5, rekenen 5, roos 4, design kiezen 4, PICO 2, volgorde 1, figuur 1. Geen "twee stellingen"-vragen en geen "hoeveel zijn juist". Bij Verbakel en het tandheelkundig deel is de vraag vaak **negatief geformuleerd**: lees de stam twee keer.

## 6. Klassiekers (in ≥ 2 jaren)

| Groep | jaren | items | kern |
|---|---|---|---|
| allergie-mcnemar | 25-26, 24-25 | 2526-t04, 2425-t13 | gepaard binair, H₀ gelijke kansen → McNemar |
| allergie-chi2 | 25-26, 24-25 | 2526-t05, 2425-t14 | zelfde tabel, H₀ onafhankelijkheid → χ²/Fisher |
| bi-formule | 25-26, 24-25 | 2526-t02, 2425-t09 | x̄ ± 1,96 · √d/√n (d = variantie) of s/√n |
| regressie-assumptie | 25-26, 24-25 | 2526-t07, 2425-t11 | "enkel positieve waarden" is geen aanname |
| vrijheidsgraden | 25-26, 24-25 | 2526-t06, 2425-t07 | (r − 1)(k − 1) = 12 (3 × 7 en 5 × 4) |
| bi-p-dualiteit | 25-26, 24-25 | 2526-t03, 2425-t16 | 0 ligt in het BI ⇔ p ≥ 0,05 |
| roos | 25-26, 24-25, 23-24 | 2526-vb05, 2425-vb05, 2324-x03, 2324-vb01, 2324-x06 | wolk naast midden = bias, breed = imprecisie; best = precies en geen bias |
| pirt-letter | 25-26, 24-25, 23-24 | 2526-vb07, 2425-vb07, 2324-x04 | R = reference standard, T = target condition |
| impactfactor | 24-25, 23-24 | 2425-v05, 2324-m02 | 10 712/787 ≈ 13,6 ("geen van onderstaande"); 10 002/729 ≈ 13,7 |
| n-se | 25-26, 24-25 | 2526-t01, 2425-t01 | n ↑ → SE ↓ |
| alfa-correctie | 25-26, 24-25 | 2526-t12, 2425-t02 | α* = 1 − 0,95^(1/k) → 0 |
| mannen-vrouwen-toets | 25-26, 24-25 | 2526-t08, 2425-t05 | BMI: χ² niet geschikt; gemiddelden: gepaarde t-toets niet |
| invloedrijk-2x2 | 25-26, 24-25 | 2526-t10, 2425-t10 | "het probleem stelt zich niet" (niet bevestigd) |
| gepaard-ongepaard | 25-26, 24-25 | 2526-t11, 2425-t18 | fout: "je moet gepaard, want preciezer" |
| hoogste-evidentie | 25-26, 24-25 | 2526-vb03, 2526-th02, 2425-vb03 | meta-analyse (keuze van de studenten) |
| bias-case-control | 25-26, 24-25 | 2526-vb04, 2425-vb04 | selectiebias (en recall bias) |
| beste-sens-spec | 25-26, 24-25 | 2526-vb06, 2425-vb06 | hoge sensitiviteit én hoge specificiteit |
| abstract-design | 25-26, 24-25, 23-24 | 2526-vb01, 2526-th01, 2425-vb01, 2324-x01, 2324-vb02 | design van een (Engelse) tekst: SR/MA, case-control |
| abstract-foute-stelling | 25-26, 24-25 | 2526-vb02, 2425-vb02 | foute stelling over een abstract (RCT ≠ accuraatheid; I en R verwisseld) |
| literatuur-beoordelen | 24-25, 23-24 | 2425-v04, 2324-x05 | validiteit, belang, toepasbaarheid; PICO hoort er niet bij |
| pico-casus | 24-25, 23-24 | 2425-v01, 2324-v01 | juiste PICO kiezen (bleekmiddel, smoothie) |
| design-bij-vraag | 24-25, 23-24 | 2425-v02, 2425-v06, 2324-v02, 2324-vb03 | domein → design (therapie RCT, prognose cohort, oorzaak case-control, diagnose cross-sectioneel) |
| kritisch-punt-df | 24-25, 23-24 | 2425-t08, 2324-m05 | meer df → groter kritisch punt (3,84; 5,99) |
| binaire-variabele | 24-25, 23-24 | 2425-t12, 2324-m01 | binair = categorisch, dichotoom; geen aantal; x̄ = proportie |
| spss-uitvoer | 25-26, 24-25, 23-24 | alle werkzittingsitems + 2324-x02 | juiste p-waarde en toets uit SPSS-output |

Eenmalig maar waarschijnlijk (diavragen of zelfde stijl): 1000 metingen → IQR₂ ≥ IQR₁, lengte-gewicht → regressie, mediaan soms groter/kleiner, p = 1 bij een tabel met één 1, 2 × 3-tabel kleine aantallen → Fisher, β₁-interpretatie, EBD-stap vóór vertalen, juiste rij domein-vraag-design, pseudowetenschap, bias in alle stappen, geen bron van SR's.

**Valkuilen** die de examens telkens uittesten: McNemar ↔ χ² (het verschil zit in H₀); SD ↔ SE (√d tegenover d); "enkel" in een optie; α* → 0 tegenover kans op minstens één fout → 1; ongepaard kan altijd, gepaard nooit verplicht; invloedrijke observaties in een kruistabel ↔ bij regressie ("soms, afhankelijk van de context"); "best" = de eenvoudigste techniek; PIRT-T is geen "treatment"; RCT meet effect, geen accuraatheid; impactfactor: eerst het geheel getal, "geen van onderstaande" kan juist zijn.

## 7. Aanbevolen gewicht voor het proefexamen (per blok)

**Theorie, 18 vragen**

| H | concept(en) | vragen |
|---|---|---:|
| H5 | standaardfout en n (1), BI-formule (1), BI ⇔ p (1), locatie/spreiding (mediaan, IQR) (1), binaire variabele (1) | 5 |
| H6 | α*-correctie (1), significantie/relevantie of type I/II (1) | 2 |
| H7 | McNemar tegenover χ² (2), vrijheidsgraden (1), Fisher/kleine aantallen of p = 1 (1), kritisch punt (1), invloedrijke observaties of odds ratio (1) | 6 |
| H8 | gepaard/ongepaard (1), mannen-vrouwen toetskeuze (1) | 2 |
| H9 | aannames (1), interpretatie β₁ (1) | 2 |
| H10 | toetskeuze of F-toets (1) | 1 |

**Werkzittingen, 9 vragen**: kruistabel (Pearson of Fisher, p aflezen) 2, odds ratio met BI 1, McNemar 1, ongepaarde t-toets (Levene → rij, p, BI) 2, gepaarde t-toets of Shapiro-Wilk 1, regressie 1, ANOVA 1.

**Verbakel, 7 vragen**: design van een tekst (SR/MA) 1, foute stelling over een abstract (RCT of PIRT) 1, hoogste evidentie 1, bias (case-control of diagnostisch) 1, roos 1, beste sens/spec of predictieve waarden 1, PIRT-letter 1.

**Tandheelkundig deel, 6 vragen**: H1 PICO of EBD-stap 1; H2 design bij een vraag of design van een tekst 2; H3 impactfactor 1 en literatuur beoordelen/bias/pseudowetenschap/bronnen 1; H4 blindering, placebo of "je bewijst nooit iets" 1.

Onzekere items (`antwoordOnzeker: true`, 17): 2526-vb03, 2526-th02, 2526-t09, 2526-t10, 2425-vb02, 2425-vb03, 2425-t10, 2425-t12, 2425-t18, 2324-x03, 2324-x05, 2324-x06, 2324-x07, 2324-vb03, 2324-vb04, 2324-m03, 2324-m05. Die horen niet in het proefexamen; oefenen mag met label.

## 8. Beslissingen en twijfels

- **Blok per inhoud, niet per reconstructie**: de impactfactor van 2023-2024 staat onder "Molenberghs" maar is H3 → `vandamme`. De 7 vragen van 2023-2024 zonder docent zijn per inhoud toegewezen (abstract → vandamme, roos/PIRT/precisie → verbakel, computeroutput → werkzitting, ANOVA-figuur → molenberghs; die laatste kan ook een werkzittingsvraag geweest zijn).
- **Hoogste evidentie**: de studenten kozen "meta-analyse" boven "systematic review"; de leerstof zet ze samen bovenaan. Gemarkeerd als onzeker. In `2526-th02` is de optie "systematic review" vervangen door andere afleiders om de dubbelzinnigheid te vermijden.
- **Invloedrijke observaties in 2 × 2**: "het probleem stelt zich niet" (keuze van Z2/Z3), niet bevestigd.
- **2 × 3-tabel kleine aantallen**: Fisher (Z2 F7), niet in de reconstructie bevestigd.
- **Placebo-bias (2324-vb04)**: echte opties waren "informatiebias / responsbias / …"; beide verdedigbaar, dus responsbias weggelaten en onzeker gemarkeerd.
- **"Bij toenemende xᵢ ook toenemende q" (2324-m05)**: gelezen als "meer vrijheidsgraden → groter kritisch punt" (Z2 F8b); interpretatie onzeker.
- **Decennium-variant van β₁ (2425-t04)**: niet als apart item; opmerking dat "10 jaar verschil → β₁" enkel klopt als leeftijd in decennia gecodeerd is (anders 10 · β₁).
- **Werkzittingen**: per onderwerp één toon-antwoordkaart (7 voor 2025-2026), één voor het blok 16-22 van 2024-2025 en één voor de antibioticacasus 2023-2024.
- **Herexamen 2024-2025** ("veel letterlijk dezelfde"): geen aparte items. `zitting` = "jan" voor alle items (aanname: eerste zittijd, het vak is van het eerste semester).
- **Extra velden** in OUD.json: `type` (vraagvorm voor deze analyse), `vorm` (mc/foute-stelling zoals in de bank) en `verwar`. Een latere import moet die toelaten of negeren.
- **CONCEPTEN.json**: 113 tags (alle hoofdstukken H1-H13, elke tag met bestaande kop, elke `verwar` verwijst naar een bestaande tag). Wat het vak niet meer geeft (logistische regressie, overleving) heeft geen tag; power zit enkel onder `steekproefgrootte`.
- Elke `bron` in beide bestanden is met een script nagekeken tegen de koppen van H0-H13 (alle bestaan); beide JSON-bestanden zijn geldig.
