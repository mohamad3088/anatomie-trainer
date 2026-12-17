# Examenanalyse: Ziekteleer van het spijsverteringsstelsel (3e bachelor, KU Leuven, 2026–2027)

Werkdocument voor de vragenmakers. Alle tellingen komen uit `_bron_samenvatting/Z2_oefenvragen.md` (gereconstrueerde examenvragen met antwoord), geteld met een script; de vergelijking met de opdracht staat telkens apart. Wat een schatting is, staat er als **schatting** bij. Opgemaakt op 16/12/2026.

**Bronnen**: `H0.md` (examenvorm, docenten per hoofdstuk), `H1–H24.md`, `Z1_grotelijn.md`, `Z2_oefenvragen.md`, `Z3_nietverwerkt.md`, `PROMPT_ZL_SPIJS.md` (sectie "Hoe dit examen eruitziet", alleen ter vergelijking), en de recyclage-analyse van de Drive-reconstructies (`recyclage/work/zlspijs_result.json`, `recyclage/out/studielijst_zlspijs.md`).

## 0. Wat er geteld is

Z2 bevat **557 vraagblokken**: 552 uit examens en 5 voorbeeldvragen van Laleman (deel K, apart gehouden). Een blok kan meerdere examenvragen bundelen (bv. "22–24"); met die nummers meegerekend zijn het **617 examenvragen**, verspreid over **13 examensessies** in **7 examenperiodes**.

| Code | Sessie (Z2) | Periode | Vragen |
|---|---|---|---|
| A | herexamen augustus 2026 | aug 2026 | 46 |
| B | januari 2026, examenmoment 1 (9 januari) | jan 2026 | 50 |
| C | januari 2026, examenmoment 2 (14 januari) | jan 2026 | 50 |
| I1, I2 | januari 2026, "reconstructie van een andere reeks", reeks 1 en 2 | jan 2026 | 49 + 43 |
| D | herexamen augustus 2025 | aug 2025 | 44 |
| E, F | januari 2025, examenmoment 1 en 2 | jan 2025 | 50 + 50 |
| J1, J2 | januari 2024, examenmoment 1 en 2 (verzameldocument oud curriculum) | jan 2024 | 49 + 50 |
| G | januari 2023 (reconstructie gelabeld 2023–2024) | jan 2023 | 47 |
| H1, H2 | januari 2021, examenmoment 1 en 2 | jan 2021 | 45 + 44 |
| K | voorbeeldvragen Laleman (les 11), geen examen | – | 5 |

Vragen worden genoteerd als sessiecode + nummer: `A4` = deel A vraag 4, `I1.23` = deel I reeks 1 vraag 23, `J2.61` = deel J examenmoment 2 vraag 61.

*!! Let op voor de vragenmakers:*
- **Welke sessies zijn het huidige vak?** Volgens de recyclage-analyse (`config.json`, nota bij zlspijs) zijn **alleen de twee reeksen van 29 januari 2026 (GNK29) van het nieuwe 3e-bachelorvak**; dat zijn de reeksen van Z2 deel I. De momenten van 9 en 14 januari 2026 (B, C) staan daar als "oud curriculum" (1e master, grotendeels dezelfde docenten en stof). Z2 zelf zegt dat niet zo expliciet. Bij twijfel weegt **I1/I2 (en het herexamen A)** het zwaarst als model voor het nieuwe examen.
- Deel I zegt zelf dat vragen die al eerder in Z2 stonden "kort gehouden" zijn. Overlap tussen I en B/C is dus mogelijk; de tellingen per sessie behandelen I als aparte sessie.
- De reconstructies zijn **onvolledig**: maar 31 van de 552 examenblokken hebben hun opties nog, vraagstammen zijn vaak ingekort, en de antwoorden zijn die van studenten.
- De vorm en de vaardigheid zijn **automatisch met trefwoorden** toegekend (casus = persoon of leeftijd in de stam; NIET = NIET/GEEN/FOUT/minst waarschijnlijk/zeker niet; beeld = histologie, radiologie of een hoofdstuk van De Hertogh, Roskams of Konijn). Neem de percentages als richtwaarden. Omdat studenten stammen inkorten, is vooral het aantal **NIET-vragen een ondergrens**.
- Gebundelde reeksen met meerdere hoofdstukken (bv. `G39-43`, `J1.37-42`, `J1.43-49`) zijn volgens de opsomming in de stam over de hoofdstukken verdeeld. Een vraag met meerdere hoofdstukken (bv. "H24, H20") telt bij het eerst genoemde.

## 1. Examenvorm

| Kenmerk | Wat de bron zegt | Bron |
|---|---|---|
| Vorm | Schriftelijk, **50 meerkeuzevragen in 3 uur**, mix van theorievragen en klinische casussen | H0 "Het examen" *(les)*; Z2 inleiding |
| Giscorrectie | "met giscorrectie (volgens Laleman)". **De formule staat nergens** in de bron; vermeld dus geen formule als feit | Z2 inleiding; opdracht (PROMPT) |
| Aantal opties | **Meestal 4**: de 5 voorbeeldvragen van Laleman hebben er alle 4 (K1–K5); van de 31 Z2-blokken met bewaarde opties hebben er 27 vier en 4 drie (`A8`, `A15`, `A33`, `E16`: onvolledig gereconstrueerd); af en toe een optie "alle bovenstaande" (`B2`, `E49`, `J2.52`) | Z2 (telling) |
| Laleman | **12 vragen** over zijn deel (hepatologie + benigne pancreas), met een drietal casussen; "elk element in een casus staat er met een reden"; "wat ik niet verteld heb in de les, ga ik niet vragen"; dia's met "facultatief" niet; dia's met een **levertje** = essentie. "Beste leverfunctietest": "die vraag krijgt iedereen" | H0; Z2 K1 |
| Herhaling | Studenten: "veel vragen komen terug", histologievragen bijna letterlijk (vaak dezelfde foto) | H0; Z3 |
| Omvang reconstructies | 43–50 vragen per sessie teruggevonden (tabel hierboven) | Z2 (telling) |

Recyclage-analyse van de Drive-reconstructies (2015–2016 tot 2025–2026, 1 258 vragen, berekend met `compute.py`): gemiddeld **83%** van de vijf recentste eerste zittijden was al eerder gevraagd (28% letterlijk, 55% als hetzelfde concept); in 2025–2026 **80%** (25% letterlijk). Bron: `recyclage/out/kerncijfers.json`.

## 2. Tellingen uit Z2

### 2.1 Per hoofdstuk

| Hoofdstuk | Docent | Vragen | % van 617 | Sessies (van 13) | Periodes (van 7) |
|---|---|---|---|---|---|
| H1 | Tack | 33 | 5.3 | 13 | 7 |
| H2 | Tack | 13 | 2.1 | 8 | 5 |
| H3 | Topal | 19 | 3.1 | 11 | 6 |
| H4 | Tack | 13 | 2.1 | 10 | 5 |
| H5 | Tack | 33 | 5.3 | 13 | 7 |
| H6 | D'Hoore/Ferrante | 20 | 3.2 | 11 | 7 |
| H7 | D'Hoore | 17 | 2.8 | 11 | 6 |
| H8 | D'Hoore | 54 | 8.8 | 13 | 7 |
| H9 | D'Hoore | 19 | 3.1 | 12 | 7 |
| H10 | D'Hoore | 20 | 3.2 | 12 | 7 |
| H11 | D'Hoore | 7 | 1.1 | 7 | 3 |
| H12 | D'Hoore | 12 | 1.9 | 12 | 7 |
| H13 | De Hertogh | 35 | 5.7 | 13 | 7 |
| H14 | Demedts | 0 | 0.0 | 0 | 0 |
| H15 | Konijn | 39 | 6.3 | 12 | 7 |
| H16 | Laleman | 41 | 6.6 | 13 | 7 |
| H17 | Laleman | 25 | 4.1 | 13 | 7 |
| H18 | Laleman | 26 | 4.2 | 12 | 6 |
| H19 | Laleman | 18 | 2.9 | 10 | 6 |
| H20 | Roskams | 50 | 8.1 | 13 | 7 |
| H21 | Topal | 20 | 3.2 | 10 | 7 |
| H22 | Laleman | 23 | 3.7 | 13 | 7 |
| H23 | Topal | 32 | 5.2 | 13 | 7 |
| H24 | Konijn | 48 | 7.8 | 12 | 6 |

- **H16–H24 (lever, galwegen, pancreas)**: 283 van de 617 vragen (± 46%).
- **Radiologie (H15 + H24)**: 87 vragen. **Pathologie (H13 + H20)**: 85 vragen. Samen ± 28% van het examen.
- **H14 (endoscopie, Demedts)**: geen enkele vraag als hoofdhoofdstuk; enkel `B16` verwijst er mee naar.
- **H11 (buikwand)** is het zwakst vertegenwoordigd (7 vragen, 3 periodes).

### 2.2 Per docent en per sessie

Docent volgens de tabel in H0. H6 (IBD) heeft twee docenten (D'Hoore en Ferrante) en staat apart. "gem./50" = per sessie herrekend naar 50 vragen en gemiddeld over de 13 sessies.

| Docent | Vragen | % | gem./50 | A | B | C | I1 | I2 | D | E | F | J1 | J2 | G | H1 | H2 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Laleman | 133 | 21.6 | 10.7 | 8 | 11 | 12 | 11 | 11 | 9 | 13 | 12 | 11 | 11 | 7 | 9 | 8 |
| D'Hoore | 129 | 20.9 | 10.4 | 11 | 8 | 11 | 15 | 10 | 9 | 9 | 10 | 10 | 11 | 10 | 7 | 8 |
| Tack | 92 | 14.9 | 7.5 | 7 | 8 | 9 | 4 | 6 | 5 | 7 | 6 | 5 | 5 | 8 | 11 | 11 |
| Konijn | 87 | 14.1 | 7.1 | 5 | 9 | 5 | 6 | 8 | 7 | 7 | 7 | 7 | 6 | 6 | 6 | 8 |
| Topal | 71 | 11.5 | 5.7 | 4 | 4 | 6 | 6 | 4 | 6 | 4 | 6 | 8 | 7 | 9 | 4 | 3 |
| Roskams | 50 | 8.1 | 4.1 | 6 | 4 | 4 | 4 | 3 | 4 | 4 | 4 | 4 | 4 | 2 | 4 | 3 |
| De Hertogh | 35 | 5.7 | 2.8 | 4 | 4 | 1 | 3 | 1 | 3 | 4 | 3 | 2 | 3 | 3 | 3 | 1 |
| D'Hoore/Ferrante | 20 | 3.2 | 1.6 | 1 | 2 | 2 | 0 | 0 | 1 | 2 | 2 | 2 | 3 | 2 | 1 | 2 |

Alleen de sessies van het huidige vak en het recentste herexamen (A, I1, I2; 138 vragen), herrekend naar 50: Laleman 10,9 · D'Hoore 13,0 (+ H6 0,4) · Konijn 6,9 · Tack 6,2 · Topal 5,1 · Roskams 4,7 · De Hertogh 2,9. *(schatting: kleine steekproef)*

#### Verdeling voor een proefexamen van 50 vragen (schatting)

| Docent | Hoofdstukken | Z2 gem./50 | Opdracht (PROMPT) | **Voorstel (schatting)** |
|---|---|---|---|---|
| Laleman | H16–H19, H22 | 10,7 | 12 | **12** (zijn eigen uitspraak in de les; Z2 ligt iets lager omdat reconstructies onvolledig zijn) |
| D'Hoore | H7–H12 | 10,4 | 10 | **10** |
| D'Hoore / Ferrante (IBD) | H6 | 1,6 | 1 (Ferrante/Demedts) | **2** |
| Tack | H1, H2, H4, H5 | 7,5 | 7 | **7** |
| Konijn | H15, H24 | 7,1 | 8 | **7** |
| Topal | H3, H21, H23 | 5,7 | 4 | **5** |
| Roskams | H20 | 4,1 | 4 | **4** |
| De Hertogh | H13 | 2,8 | 4 | **3** |
| Demedts | H14 | 0 | (in de 1 hierboven) | **0** (hoogstens als afleider of ondersteunend) |
| **Totaal** | | 50 | 50 | **50** |

Verschil met de opdracht: Konijn en De Hertogh komen in Z2 telkens één lager uit, Topal één hoger en IBD één hoger. Dat is binnen de spreiding per sessie (zie de tabel per sessie: Konijn 5–9, Topal 3–9).

Per hoofdstuk, afgerond tot 50 (schatting, Z2-aandeel × 50 en daarna afgestemd op de docentverdeling): H1 3 · H2 1 · H3 2 · H4 1 · H5 2 · H6 2 · H7 1 · H8 4 · H9 2 · H10 2 · H11 0 (afwisselen met H12) · H12 1 · H13 3 · H14 0 · H15 3 · H16 3 · H17 2 · H18 3 · H19 2 · H20 4 · H21 1 · H22 2 · H23 2 · H24 4.

### 2.3 Per vraagvorm

Een vraag kan meerdere vormen hebben (een casus met "wat doe je NIET?"). "(geen)" = korte kennisvraag zonder casus, beeld of ontkenning ("Trias van Charcot?").

| Vorm | Vragen | % |
|---|---|---|
| casus | 218 | 35.3 |
| beeld/herkenning (histo, radio) | 187 | 30.3 |
| (geen: korte kennisvraag) | 168 | 27.2 |
| NIET/zeker niet/minst | 87 | 14.1 |
| getal interpreteren | 46 | 7.5 |
| stelling (wat is juist) | 23 | 3.7 |
| getal gevraagd | 5 | 0.8 |

| Docent | Vragen | casus | beeld/herkenning (histo, radio) | NIET/zeker niet/minst | getal interpreteren | getal gevraagd | stelling (wat is juist) |
|---|---|---|---|---|---|---|---|
| Laleman | 133 | 30 | 7 | 11 | 21 | 0 | 9 |
| D'Hoore | 129 | 75 | 3 | 24 | 17 | 0 | 6 |
| Tack | 92 | 53 | 2 | 23 | 0 | 1 | 1 |
| Konijn | 87 | 12 | 87 | 5 | 4 | 0 | 0 |
| Topal | 71 | 8 | 2 | 13 | 3 | 4 | 3 |
| Roskams | 50 | 9 | 50 | 0 | 0 | 0 | 2 |
| De Hertogh | 35 | 20 | 35 | 6 | 0 | 0 | 2 |
| D'Hoore/Ferrante | 20 | 11 | 1 | 5 | 1 | 0 | 0 |

Vergelijking met de opdracht: die noemt ± 40% beeldgebonden, ± 30% casussen en ± 20% NIET-vragen. Z2 geeft **± 30% beeld/herkenning, ± 35% casus en ± 14% NIET** (ondergrens). Voor een proefexamen van 50 (schatting): **± 17 casussen, ± 15 beeldvragen, minstens 7 NIET-vragen** (7–10), ± 4 vragen waarin je een getal moet interpreteren of kennen, ± 2 stellingvragen ("wat is juist?").

### 2.4 Per vaardigheid

Meervoudig = een vraag kan diagnose én behandeling vragen; hoofdlabel = één per vraag (volgorde beeld > behandeling > onderzoek > diagnose > kennis).

| Vaardigheid | Vragen (meervoudig) | % | Hoofdlabel |
|---|---|---|---|
| diagnose | 279 | 45.2 | 113 |
| beeld | 187 | 30.3 | 187 |
| mechanisme/kennis | 160 | 25.9 | 121 |
| behandeling | 148 | 24.0 | 140 |
| onderzoek | 87 | 14.1 | 56 |
| niet | 87 | 14.1 | – |
| getal | 51 | 8.3 | – |

| Docent | diagnose | onderzoek | behandeling | beeld | getal | niet | mechanisme/kennis |
|---|---|---|---|---|---|---|---|
| Laleman | 49 | 22 | 19 | 7 | 21 | 11 | 52 |
| D'Hoore | 51 | 9 | 52 | 3 | 17 | 24 | 25 |
| Tack | 26 | 29 | 43 | 2 | 1 | 23 | 18 |
| Konijn | 68 | 15 | 1 | 87 | 4 | 5 | 6 |
| Topal | 9 | 10 | 21 | 2 | 7 | 13 | 34 |
| Roskams | 39 | 0 | 1 | 50 | 0 | 0 | 20 |
| De Hertogh | 31 | 1 | 2 | 35 | 0 | 6 | 1 |
| D'Hoore/Ferrante | 6 | 1 | 9 | 1 | 1 | 5 | 4 |

Kort: **Konijn, Roskams en De Hertogh = herkennen** (wat is dit?); **D'Hoore en Tack = beslissen** (wat doe je, welk onderzoek, wat zeker niet); **Laleman = interpreteren** (labo, serologie, SAAG, type icterus) en kennis; **Topal = kennis over tumoren** (risicofactoren, stadium → behandeling, prognose).

## 3. Klassiekers

**Definitie**: een concept telt in een **zitting** (= examenperiode, 7 in totaal: aug 2026, jan 2026, aug 2025, jan 2025, jan 2024, jan 2023, jan 2021). Twee momenten in dezelfde januari tellen als één zitting, zodat dubbele reconstructies het beeld niet opblazen. De slugs zijn met de hand aan de Z2-vragen gekoppeld (`slugs.tsv` in de werkmap van deze analyse); de kop is de kop in de samenvatting waar het antwoord staat.

### 3.1 In ≥ 3 zittingen (86 concepten)

| Slug | Concept | Periodes | Welke | Vragen in Z2 | Hoofdstuk en kop | Docent |
|---|---|---|---|---|---|---|
| `gemengd-hcc-cholangiocarcinoom` | gemengd levercarcinoom: hepatocytair + biliair, uit progenitorcellen | 7 | aug 2026, jan 2026, aug 2025, jan 2025, jan 2024, jan 2023, jan 2021 | A17 C19 D38 E39 F11-14 G39-43 H1.32 I2.84 J1.37-42 J2.86 | H20 Maligne types en de progenitorcel | Roskams |
| `infectieuze-oesofagitis-histo` | candida / HSV-oesofagitis op histologie | 6 | aug 2026, jan 2026, jan 2025, jan 2024, jan 2023, jan 2021 | A7 B7-9 E1 G39-43 H1.6 J1.37-42 | H13 Oesofagitis: het infiltraat wijst de oorzaak aan | De Hertogh |
| `saag-ascitesdifferentiaal` | SAAG (1,1) + ascites-eiwit (2,5): oorzaak ascites | 5 | aug 2026, jan 2026, aug 2025, jan 2025, jan 2024 | A45 B27 C6 D2 E35 F8 I1.30 I2.52 J1.20 J2.62 (+K4) | H18 Ascites | Laleman |
| `beste-leverfunctietest` | beste leverfunctietest = PT/INR | 5 | aug 2026, jan 2026, aug 2025, jan 2025, jan 2024 | A1 B1 C5 D1 E18 F9 I1.2 J1.11 J2.81 (+K1) | H16 Begrippen / Hepatitis B (en H0) | Laleman |
| `hbv-serologie` | hepatitis B-serologie interpreteren | 5 | jan 2026, jan 2025, jan 2024, jan 2023, jan 2021 | C16 E34 G15 H2.47 I1.46 I2.73 J1.10 J2.93 (+K2) | H16 Hepatitis B | Laleman |
| `ibs-behandeling` | IBS-behandeling: spasmolyticum, laag-FODMAP | 5 | aug 2026, jan 2026, aug 2025, jan 2025, jan 2024 | A22-24 A34 C23-25 D8 F25-26 I1.8-10 I2.58-59 J2.89 | H5 Behandeling volgens ernst en dominant symptoom; Het laag-FODMAP-dieet | Tack |
| `diverticulitis-vrije-lucht` | diverticulitis met vrije lucht / peritonitis: exploratie, Hartmann | 5 | jan 2026, aug 2025, jan 2025, jan 2024, jan 2021 | B41 C32 D20 F19 H1.42 I1.48 J2.96 | H8 Perforatie (Hinchey 3–4) | D'Hoore |
| `satellitose-alcoholische-steatohepatitis` | alcoholische steatohepatitis: satellitose | 5 | aug 2026, jan 2026, aug 2025, jan 2025, jan 2024 | A32 A42 B49 C4 D39 F11-14 I1.19-21 J1.37-42 | H20 Steatohepatitis en metabole ziekten | Roskams |
| `cirrose-portale-hypertensie-beeld` | beeld cirrose / portale hypertensie (splenomegalie, collateralen, ascites) | 5 | jan 2026, jan 2025, jan 2024, jan 2023, jan 2021 | C14 E50 G11 G44-48 H1.8-10 H2.52 I2.62-65 J1.43-49 | H24 Cirrose | Konijn |
| `budd-chiari` | Budd-Chiari (hoge SAAG + hoog eiwit, pil, doppler) | 5 | aug 2026, jan 2026, aug 2025, jan 2025, jan 2024 | A47 D2 E35 I1.7 I2.52 J1.19 | H19 Syndroom van Budd-Chiari | Laleman |
| `shunting-porto-centrale-septa` | shunting bij porto-centrale septa | 5 | aug 2026, jan 2026, aug 2025, jan 2025, jan 2021 | A36 C41-42 D44 E12-13 H2.75-77 I2.54-55 | H20 Hepatitis / Cholestase | Roskams |
| `chronische-cholestase-ductulaire-reactie` | chronische cholestase: ductulaire reactie / cholestatische rozetten | 5 | aug 2026, jan 2026, jan 2025, jan 2023, jan 2021 | A31 B30 F11-14 G39-43 H2.75-77 I1.34 | H20 Cholestase | Roskams |
| `volvulus-behandeling` | volvulus: endoscopische detorsie (sigmoïd), hemicolectomie (caecum) | 5 | aug 2026, jan 2026, jan 2025, jan 2024, jan 2021 | A5 F38 H1.24 I2.88-90 J2.78 | H8 Sigmoïdvolvulus; Caecumvolvulus | D'Hoore |
| `diverticulitis-abces-drainage` | peridiverticulair abces > 5 cm: percutane drainage | 5 | aug 2026, jan 2026, aug 2025, jan 2025, jan 2023 | A18 D20 F19 G27 I2.92 | H8 Onverwikkeld versus verwikkeld | D'Hoore |
| `barrett-definitie` | Barrett = CLE met slijmbekercellen | 5 | aug 2026, jan 2026, jan 2025, jan 2024, jan 2021 | A8 B45 E42 H1.13 J2.97 | H13 Barrett-slokdarm (en H1) | De Hertogh |
| `pijnloze-icterus-courvoisier` | pijnloze icterus / Courvoisier = pancreaskop(tumor) | 5 | jan 2026, jan 2025, jan 2024, jan 2023, jan 2021 | E26 G38 H2.53 I1.23 J2.79 | H23 Cholangiocarcinoom (CCA); H24 Pancreas; H16 Casuïstiek | Topal |
| `porto-portale-septa-cholestase` | porto-portale septa = chronische cholestase | 4 | jan 2026, jan 2025, jan 2024, jan 2021 | B26 C41-42 E29 F44 H1.14 I1.19-21 I2.54-55 J1.37-42 | H20 Cholestase | Roskams |
| `reflux-ppi-of-scopie` | reflux: PPI-proef, leefstijl, timing, antirefluxchirurgie | 4 | jan 2026, jan 2025, jan 2024, jan 2021 | B40 C9 E7-8 H1.7 H1.18-19 I1.8-10 J2.72 | H1 Diagnose: wie krijgt een endoscopie?; Behandeling | Tack |
| `ibs-geen-onderzoek` | IBS: positieve diagnose, geen bijkomend onderzoek | 4 | aug 2026, jan 2026, jan 2024, jan 2021 | A22-24 C23-25 H2.48-50 I2.58-59 J1.16 J2.70 | H5 Diagnose: de uitdaging | Tack |
| `mesenteriale-ischemie-acuut` | acute mesenteriale ischemie (pain out of proportion) | 4 | jan 2026, jan 2024, jan 2023, jan 2021 | B38 C33 G12 H1.43 I2.75 J1.33 | H8 Mesenteriale ischemie | D'Hoore |
| `ischemische-colitis` | ischemische colitis (na aortachirurgie, vaatpatiënt) | 4 | aug 2026, jan 2026, jan 2025, jan 2024 | A13 E31 F31 I1.29 I1.31 I2.74 J2.85 | H8 Mesenteriale ischemie | D'Hoore |
| `gastritis-h-pylori-histo` | gastritis op biopsie: H. pylori (antrum/pan), auto-immuun (corpus) | 4 | aug 2026, jan 2026, jan 2025, jan 2023 | A15 B48 E27 G39-43 I1.25 I2.78 | H13 Gastritis | De Hertogh |
| `chronische-pancreatitis-alcohol-pijn` | chronische pancreatitis: alcohol, pijn = opnamereden | 4 | jan 2026, jan 2024, jan 2023, jan 2021 | C45 G4 H1.26 H2.78 I2.57 J2.57 | H22 Chronische pancreatitis | Laleman |
| `eoe-atopie-behandeling` | eosinofiele oesofagitis: atopie navragen, behandeling (geen nitraten) | 4 | jan 2026, aug 2025, jan 2025, jan 2021 | B23-24 D4-5 E23-24 H1.11-12 H2.71 | H1 Eosinofiele oesofagitis (EoE) | Tack |
| `h-pylori-ulcus` | peptisch ulcus: H. pylori, NSAID, eradicatie | 4 | jan 2026, jan 2024, jan 2023, jan 2021 | C43 G18-19 H1.21-22 I2.79 J1.3 J1.17 | H2 Klachten, diagnose en behandeling van het ulcus; Eradicatie | Tack |
| `coeliakie-herkennen` | coeliakie herkennen (ijzer, vitamine D) | 4 | jan 2026, jan 2025, jan 2024, jan 2021 | B16 F46 H1.39 I1.3 J2.80 | H4 Coeliakie: Klinisch beeld | Tack |
| `appendiculair-plastron` | appendiculair plastron: herkennen (CT), drainage abces | 4 | jan 2026, jan 2025, jan 2023, jan 2021 | B28 C48 E25-30 G26 H1.33 | H7 Het appendiculair plastron | D'Hoore |
| `caecum-blowout` | colonobstructie: competente klep, caecum > 11 cm | 4 | jan 2026, jan 2025, jan 2024, jan 2023 | C27 F34 G35 I1.49 J1.25 | H8 Colonobstructie en de caecal blow-out | D'Hoore |
| `coloncarcinoom-stadium-iii-adjuvant` | coloncarcinoom: resectie + adjuvante chemo (N+), geen neoadjuvant | 4 | aug 2026, jan 2026, aug 2025, jan 2025 | A10 D48 E6 I2.68 C3 | H9 Behandeling van het coloncarcinoom | D'Hoore |
| `aih-biopsie-diagnose` | auto-immune hepatitis: herkennen, biopsie verplicht | 4 | jan 2026, aug 2025, jan 2025, jan 2024 | D31 E15 I1.4 J1.21 J2.59 | H17 Auto-immune hepatitis (AIH) | Laleman |
| `cholangitis-charcot` | cholangitis (Charcot) herkennen en ERCP | 4 | jan 2026, aug 2025, jan 2025, jan 2024 | C26 E2 E16 J1.32 J2.83 D23 | H21 Acute cholangitis | Topal |
| `pancreascarcinoom-ct` | pancreasadenocarcinoom op CT (hypovasculair, levermetastasen) | 4 | jan 2026, jan 2025, jan 2024, jan 2021 | B15 C50 E11 H1.8-10 J1.43-49 | H24 Pancreas | Konijn |
| `achalasie` | achalasie (manometrie, vogelbek) vs diffuse spasmen | 4 | aug 2026, aug 2025, jan 2024, jan 2023 | A25 A30 D10 D11 G23 G44-48 J1.13 | H1 Achalasie; Distale slokdarmspasmen | Tack |
| `maagcarcinoom-diagnose-behandeling` | maagcarcinoom: endoscopie + biopsie, perioperatieve chemo | 4 | jan 2026, jan 2025, jan 2023, jan 2021 | C1 G8 F15 H1.29 | H3 Maagkanker: Diagnose…; Behandeling | Topal |
| `slokdarmcarcinoom-risicofactoren` | slokdarmcarcinoom: risicofactoren per type | 4 | aug 2025, jan 2025, jan 2024, jan 2021 | D17 F20 J2.91 H2.57 | H3 Twee types, twee verhalen | Topal |
| `acute-ernstige-cu` | acute ernstige CU / toxisch megacolon, rescue na 3 dagen | 4 | jan 2026, aug 2025, jan 2025, jan 2024 | B2 D46 E48 E49 J2.51 J2.52 | H6 Acute ernstige colitis ulcerosa (ASUC) | D'Hoore/Ferrante |
| `sigmoidvolvulus-herkennen` | sigmoïdvolvulus herkennen (oudere, psychiatrisch, pijnloze distensie) | 4 | jan 2026, aug 2025, jan 2025, jan 2024 | B37 D22 E33 J1.1 | H8 Sigmoïdvolvulus | D'Hoore |
| `diverticulitis-diagnose-ct` | diverticulitis: kliniek, CT, geen endoscopie | 4 | jan 2026, jan 2024, jan 2023, jan 2021 | G1 H2.72 I1.38 I1.39 J1.24 | H8 Kliniek en diagnose | D'Hoore |
| `externe-hemorroidale-trombose` | externe hemorroïdale trombose: excisie | 4 | jan 2026, aug 2025, jan 2025, jan 2024 | D30 F32 I1.32 J2.53 | H10 Extern: de externe hemorroïdale trombose | D'Hoore |
| `crohn-bovenste-tractus-kind` | focaal versterkte gastritis bij kind/jongere: Crohn uitsluiten | 4 | jan 2026, jan 2025, jan 2024, jan 2023 | B7-9 E10 G39-43 J1.37-42 | H13 Gastritis (granulomateuze gastritis) | De Hertogh |
| `whirl-sign` | whirl sign = volvulus | 4 | aug 2026, aug 2025, jan 2024, jan 2021 | A2 D24 H2.54 J2.88 | H15 Colon; H8 Sigmoïdvolvulus | Konijn |
| `neonatale-radiologie` | neonaat/kind: meconiumileus, pylorusstenose, double bubble, Hirschsprung | 4 | jan 2026, aug 2025, jan 2025, jan 2021 | D14 F33 I1.15 H2.51 | H15 Maag en duodenum; Colon | Konijn |
| `zwangerschap-hyperemesis-geen-inductie` | zwangerschap: hyperemesis = enige zonder inductie | 4 | aug 2026, jan 2026, jan 2025, jan 2024 | A27 B21 F39 J2.56 | H19 Leverziekte in de zwangerschap | Laleman |
| `echo-eerst-galblaas` | eerste onderzoek bij cholecystitis = echo | 4 | jan 2026, aug 2025, jan 2025, jan 2024 | D37 F36 J1.23 I2.62-65 | H21 Acute cholecystitis | Topal |
| `pancreas-calcificaties` | verkalkingen pancreas = chronische (calcificerende) pancreatitis | 4 | jan 2025, jan 2024, jan 2023, jan 2021 | F3 G44-48 H2.81 J2.74-77 | H24 Pancreas | Konijn |
| `echinococcus-vs-biliaire-cyste` | echinococcus- vs biliaire cyste: verkalkingen | 4 | jan 2026, jan 2025, jan 2024, jan 2021 | F41 H2.55 I2.61 J2.95 | H24 Cystische letsels | Konijn |
| `icterus-type-bilirubine` | type icterus uit bilirubine, urine en echo | 3 | jan 2026, jan 2024, jan 2023 | B18 C20 G5 I2.83 J1.27 J2.58 | H16 Indeling: microsomaal en hepatisch; Casuïstiek | Laleman |
| `hernia-spiegel-lies` | hernia's: Spiegel, Lichtenstein, TEP, inklemming | 3 | aug 2026, jan 2026, jan 2024 | A19 B4 C29 I2.88-90 J1.29 | H11 Andere breuken; Herstel; De ingeklemde breuk | D'Hoore |
| `crohn-beeld-ileum` | Crohn op beeld (ileum, vs appendicitis) | 3 | jan 2026, jan 2024, jan 2021 | B11 H1.15 I1.28 I2.70 J1.43-49 | H15 Dunne darm | Konijn |
| `paracetamol-toxiciteit` | paracetamoltoxiciteit en acuut leverfalen | 3 | jan 2026, aug 2025, jan 2024 | B50 C28 D16 J1.14 J2.87 | H16 Paracetamol; Acuut leverfalen | Laleman |
| `alcohol-onthouding-delirium` | alcoholontwenning, delirium tremens, Korsakoff, AUD | 3 | jan 2026, jan 2023, jan 2021 | B39 G2 H1.5 I1.41 I2.67 | H17 Alcohol | Laleman |
| `c-difficile` | C. difficile / pseudomembraneuze colitis | 3 | jan 2026, jan 2025, jan 2024 | C49 F7 J1.35 I2.69 | H4 Clostridioides difficile | Tack |
| `ibd-herkennen-casus` | IBD-casus: Crohn/CU herkennen, 5-ASA, calprotectine, budesonide | 3 | jan 2026, jan 2024, jan 2023 | G6 J1.8 J1.9 B42 C34 | H6 Crohn versus colitis ulcerosa; De middelen | D'Hoore/Ferrante |
| `closed-loop` | closed loop dunnedarmobstructie: dringend chirurgie | 3 | aug 2025, jan 2025, jan 2023 | D36 E41 F40 G20 | H8 Dunnedarmobstructie | D'Hoore |
| `bariatrie-keuze-ingreep` | keuze ingreep: RYGB bij reflux/diabetes, sleeve bij Crohn | 3 | jan 2026, jan 2025, jan 2024 | B19 E14 J1.36 J2.55 | H12 Types ingrepen; Roux-en-Y gastric bypass | D'Hoore |
| `appendicitis-ct-sensitief` | appendicitis: CT meest sensitief, beeld | 3 | jan 2026, jan 2024, jan 2021 | H1.41 I1.13 J1.43-49 H2.82 | H15 Appendix; H7 Diagnose | Konijn |
| `pbc-granulomen` | PBC histologie: granulomen | 3 | jan 2026, aug 2025, jan 2025 | B17 D34 E12-13 I1.19-21 | H20 Cholestase | Roskams |
| `biliaire-pancreatitis-beleid` | biliaire pancreatitis: cholecystectomie / ERCP | 3 | jan 2026, jan 2025, jan 2021 | E37 F48 H2.69 I2.66 | H21 Acute biliaire pancreatitis | Laleman |
| `cholangiocarcinoom-prognose-beleid` | cholangiocarcinoom: late diagnose, slechte prognose, beleid | 3 | aug 2026, jan 2026, jan 2021 | A40 C2 H1.37 I1.35 | H23 Cholangiocarcinoom (CCA) | Topal |
| `hcc-beeld-washout` | HCC op beeld: arteriële hypercaptatie + wash-out | 3 | jan 2026, jan 2025, jan 2021 | B20 E19 H1.38 I2.62-65 | H24 Kwaadaardige letsels; H23 HCC | Konijn |
| `barrett-risicofactoren` | GEEN risicofactor voor Barrett = vrouw | 3 | jan 2026, jan 2025, jan 2021 | C38 F17 H2.73 | H1 Barrett-slokdarm | Tack |
| `slokdarmcarcinoom-behandeling` | slokdarmcarcinoom: neoadjuvant + resectie | 3 | jan 2026, jan 2025, jan 2024 | B31 F16 J2.67 | H3 Slokdarmkanker: Behandeling | Topal |
| `constipatie-evacuatiestoornis-onderzoek` | constipatie/evacuatiestoornis: welk onderzoek | 3 | jan 2026, jan 2025, jan 2023 | B25 E43 G21-22 | H5 Dyssynergie; Het algoritme bij chronische constipatie | Tack |
| `functionele-dyspepsie` | functionele dyspepsie (en effect H. pylori-eradicatie) | 3 | jan 2026, jan 2024, jan 2021 | B3 H2.48-50 H2.88-89 J2.68 | H5 Functionele dyspepsie; H2 Dyspepsie | Tack |
| `crohn-geen-steeds-granulomen` | Crohn: NIET steeds granulomen | 3 | jan 2026, jan 2025, jan 2024 | C47 F23 J2.73 | H6 De ziekte van Crohn; H13 Chronische colitis (IBD) | D'Hoore/Ferrante |
| `meckel` | divertikel van Meckel (kind met rectaal bloedverlies) | 3 | aug 2025, jan 2025, jan 2021 | D45 F27 H2.79 | H7 Divertikel van Meckel | D'Hoore |
| `rectumcarcinoom-tme` | rectumcarcinoom: TME, sfinctersparend | 3 | jan 2026, jan 2023, jan 2021 | G14 H1.25 I1.16 | H9 Totale mesorectale excisie (TME) | D'Hoore |
| `anaal-carcinoom-nigro` | anaal plaveiselcelcarcinoom: Nigro | 3 | aug 2026, jan 2026, jan 2025 | A12 F45 I2.71-72 | H10 Tumoren van het anaal kanaal | D'Hoore |
| `sacrale-zenuwstimulatie` | incontinentie laat na bevalling: sacrale zenuwstimulatie | 3 | jan 2026, jan 2025, jan 2024 | F30 I1.14 J1.6 | H10 Behandelalgoritme fecale incontinentie | D'Hoore |
| `rectumprolaps-rectopexie` | rectumprolaps: ventrale rectopexie | 3 | jan 2026, jan 2024, jan 2023 | C13 G28 J2.54 | H10 Rectumprolaps en interne prolaps | D'Hoore |
| `anale-fistel-fissuur` | fistel sfinctersparend, fissuur, atypisch ulcus = biopsie | 3 | jan 2026, jan 2025, jan 2024 | C39 J1.34 E32 | H10 Fissura ani; Anaal abces en fistel | D'Hoore |
| `lymfocytaire-duodenitis-tcellymfoom` | intra-epitheliale lymfocytose D2: minst waarschijnlijk T-cellymfoom | 3 | jan 2026, aug 2025, jan 2025 | C40 D12 F24 | H13 Dunne darm: coeliakie | De Hertogh |
| `microscopische-colitis` | microscopische (collagene) colitis: oudere vrouw, NSAID | 3 | jan 2026, aug 2025, jan 2025 | C12 D41 F11-14 | H13 Microscopische colitis (en H4) | De Hertogh |
| `microscopische-colitis-zeker-niet` | bij ulcera endoscopisch: zeker GEEN microscopische colitis | 3 | jan 2026, aug 2025, jan 2024 | D42 I1.11 J2.69 | H13 Microscopische colitis | De Hertogh |
| `zenker-rx` | Zenker-divertikel op RX | 3 | jan 2025, jan 2024, jan 2021 | F4 H1.45 J1.43-49 | H15 Slokdarm; H1 Divertikel van Zenker | Konijn |
| `koffieboon` | koffieboonteken = sigmoïdvolvulus | 3 | aug 2025, jan 2024, jan 2021 | D27 H1.8-10 J1.43-49 | H15 Colon; H8 Sigmoïdvolvulus | Konijn |
| `hbv-moeder-kind` | HBV bij zwangere / pasgeborene van HBsAg+ moeder | 3 | aug 2026, aug 2025, jan 2025 | A26 D3 F50 | H16 Hepatitis B | Laleman |
| `hepatitis-a-herkennen` | hepatitis A (feco-oraal, uitbraak) | 3 | aug 2026, jan 2025, jan 2024 | A35 E28 J1.7 | H16 Hepatitis A | Laleman |
| `psc-kankers-complicaties` | PSC: risico cholangiocarcinoom + coloncarcinoom | 3 | jan 2026, jan 2025, jan 2024 | C8 E38 J2.60 | H17 Primaire scleroserende cholangitis (PSC) | Laleman |
| `nash-glycogeenkernen` | NASH: glycogeenkernen | 3 | jan 2024, jan 2023, jan 2021 | G39-43 H2.75-77 J2.84 | H20 Steatohepatitis en metabole ziekten | Roskams |
| `choledocholithiase-pijnlijke-icterus` | pijnlijke icterus / cholangitis = choledocholithiase | 3 | aug 2026, jan 2024, jan 2023 | A28 G16 G44-48 J2.74-77 | H21 Choledocholithiase | Topal |
| `acute-pancreatitis-ernst` | ernst acute pancreatitis: orgaanfalen > 48 u, geïnfecteerde necrose | 3 | aug 2026, jan 2026, jan 2021 | A44 H2.87 I1.40 | H22 Acute pancreatitis; Lokale complicaties | Laleman |
| `hcc-risicofactoren` | wat is GEEN risicofactor voor HCC | 3 | aug 2026, jan 2025, jan 2024 | A43 F18 J1.5 | H23 Hepatocellulair carcinoom (HCC) | Topal |
| `hcc-preventie-screening` | HCC voorkomen / screenen (HBV-vaccin, echo 6 maanden) | 3 | jan 2026, jan 2024, jan 2023 | G10 I2.56 J2.61 | H23 Hepatocellulair carcinoom (HCC) | Topal |
| `pancreascarcinoom-resectabiliteit` | pancreascarcinoom: resectie/neoadjuvant volgens resectabiliteit | 3 | jan 2026, jan 2025, jan 2021 | C35 F28 H2.64 | niet als aparte kop (zie Z3; H24 Pancreas, H16 Casuïstiek) | Topal |
| `fnh-centraal-litteken` | FNH: arteriële aankleuring zonder wash-out, centraal litteken | 3 | aug 2026, jan 2026, jan 2023 | A14 G44-48 I2.62-65 I2.76-77 | H24 Vaste goedaardige letsels | Konijn |

### 3.2 In precies 2 zittingen (54 concepten)

| Slug | Concept | Periodes | Welke | Vragen in Z2 | Hoofdstuk en kop | Docent |
|---|---|---|---|---|---|---|
| `refractaire-ascites` | refractaire ascites: paracentese + albumine, TIPS, hydrothorax | 2 | jan 2026, jan 2025 | B36 C31 F49 I2.51 | H18 Ascites | Laleman |
| `net-zollinger-ellison` | NET / gastrinoom (Zollinger-Ellison), Ki-67 | 2 | jan 2026, aug 2025 | B13 C7 C37 D13 I2.60 | H2 Syndroom van Zollinger-Ellison; H24 Pancreas | Topal |
| `endoscopie-indicatie-globus` | geen indicatie voor endoscopie = globus | 2 | jan 2026, jan 2025 | B22 E21 F42 | H1 Globusgevoel | Tack |
| `maagcarcinoom-risicofactoren` | maagcarcinoom: oorzaak / GEEN risicofactor | 2 | jan 2026, jan 2024 | B5 I1.24 J1.4 | H3 Risicofactoren | Topal |
| `campylobacter-antibiotica` | acute diarree na BBQ: antibiotica enkel bij risico | 2 | jan 2023, jan 2021 | G37 H1.31 H2.70 | H4 Acute diarree | Tack |
| `sondevoeding-peg` | sondevoeding: nasogastrisch kort, PEG lang | 2 | jan 2023, jan 2021 | G9 H1.2 H2.61 | H5 (voeding; zie ook klinisch college) | Tack |
| `cu-chirurgie-pouch` | CU-chirurgie: (gestadieerde) proctocolectomie met pouch | 2 | jan 2023, jan 2021 | G13 H1.17 H2.66 | H6 Chirurgie bij colitis ulcerosa | D'Hoore/Ferrante |
| `colonobstructie-tumor` | colonobstructie door tumor | 2 | jan 2024, jan 2023 | G29 J1.1 J2.98 | H8 Colonobstructie en de caecal blow-out | D'Hoore |
| `psc-herkennen` | PSC herkennen (IBD, kralensnoer) | 2 | jan 2024, jan 2021 | H1.35 H2.67 J2.63 | H17 Primaire scleroserende cholangitis (PSC) | Laleman |
| `varices-profylaxe` | primaire/secundaire profylaxe varices (NSBB, ligatie) | 2 | jan 2026, jan 2025 | C18 E44 I1.36 | H18 Varicesbloeding | Laleman |
| `gemetastaseerd-stent-chemo` | gemetastaseerd pancreas-/cholangiocarcinoom met icterus: stent + chemo | 2 | aug 2025, jan 2024 | D49 J1.30 J2.82 | H23 Cholangiocarcinoom (CCA) | Topal |
| `steatose-10-hu` | lever 10 HU op blanco CT = steatose | 2 | jan 2026, jan 2025 | B29 F1 I2.76-77 | H24 Diffuse leverziekten | Konijn |
| `alarmsymptoom-gastroscopie` | progressieve dysfagie / odynofagie bij roker: gastroscopie | 2 | aug 2026, jan 2026 | A4 I2.86 I2.87 | H1 Diagnose: wie krijgt een endoscopie? | Tack |
| `coeliakie-diagnose-ttg` | coeliakie aantonen: IgA anti-tTG | 2 | jan 2026, jan 2025 | F22 I1.44 | H4 Definitie en pathogenese | Tack |
| `coloscopie-indicatie` | wanneer (geen) coloscopie | 2 | jan 2025, jan 2021 | E22 H2.80 H2.48-50 | H5 Diagnose: de uitdaging | Tack |
| `crohn-fibrotische-stenose` | Crohn met fibrotische stenose: resectie | 2 | aug 2026, jan 2025 | A9 F35 | H6 Epidemiologie en pathogenese | D'Hoore/Ferrante |
| `brides-dunnedarmobstructie` | brides = frequentste oorzaak dunnedarmobstructie | 2 | aug 2026, jan 2026 | A21 I1.5-6 | H7 ? | D'Hoore |
| `plastron-tumor-coloscopie` | afgekoeld plastron op 50 j: coloscopie (tumor erachter) | 2 | aug 2026, jan 2026 | A11 I2.71-72 | H7 Pathogenese en verloop | D'Hoore |
| `diverticulitis-geen-verwikkeling` | geen verwikkeling van diverticulitis = volvulus | 2 | aug 2026, jan 2026 | A20 I1.5-6 | H8 Diverticulose | D'Hoore |
| `crc-oligometastasen` | coloncarcinoom met levermetastasen: perioperatief vs palliatief | 2 | aug 2025, jan 2021 | D47 H2.85 H2.62 | H9 Staging | D'Hoore |
| `stadiering-definitie` | definitie stadiëring | 2 | jan 2026, aug 2025 | D43 I1.43 | H9 Hoofdstuk 9: Colorectale tumoren | D'Hoore |
| `sfincterletsel-bevalling-sectio` | na sfincterrepair: sectio bij volgende bevalling | 2 | aug 2026, jan 2026 | A3 I2.88-90 | H10 Het obstetrisch trauma | D'Hoore |
| `intersfincterisch-abces` | pijn + koorts zonder zwelling: onderzoek onder narcose | 2 | jan 2026, jan 2021 | B33 H2.83 | H10 Anatomie van het anaal kanaal en de continentie | D'Hoore |
| `gastroschisis-omfalokele` | gastroschisis vs omfalokèle | 2 | jan 2026, jan 2024 | I1.37 J2.99 | H11 Congenitale buikwanddefecten | D'Hoore |
| `bariatrie-indicatie-bmi` | bariatrie-indicatie (BMI 40 / 35 + comorbiditeit) | 2 | aug 2026, jan 2026 | A16 I2.80 | H12 Obesitas: een recente epidemie | D'Hoore |
| `marginaal-ulcus` | marginaal ulcus na bypass | 2 | aug 2025, jan 2025 | D32 F29 | H12 Verwikkelingen na sleeve en gastric bypass | D'Hoore |
| `interne-herniatie-bypass` | interne herniatie na bypass | 2 | jan 2026, jan 2021 | H1.40 I1.18 I1.27 | H12 Verwikkelingen na sleeve en gastric bypass | D'Hoore |
| `bypass-glp1-dumping` | metabole effecten bypass: GLP-1, laattijdige dumping | 2 | jan 2026, jan 2023 | C36 G34 | H12 Sleeve gastrectomie | D'Hoore |
| `target-invaginatie` | target-teken = invaginatie | 2 | aug 2025, jan 2025 | D33 F37 | H15 Colon | Konijn |
| `rx-abdomen-vrije-lucht` | nut RX-abdomen = vrije lucht | 2 | aug 2025, jan 2025 | D21 E46 | H15 Basis: de vier modaliteiten | Konijn |
| `endometriose-mri` | MRI: endometriose (mushroom cap) | 2 | jan 2026, jan 2025 | E4 I1.26 | H15 Colon | Konijn |
| `leptospirose` | leptospirose (ziekte van Weil) | 2 | jan 2025, jan 2024 | F5 J2.64 | H16 Niet-hepatotrope en niet-virale oorzaken | Laleman |
| `psc-mrcp` | CU + cholestase: PSC bevestigen met MRCP | 2 | jan 2024, jan 2023 | G25 J1.22 (+K5) | H17 Primaire scleroserende cholangitis (PSC) | Laleman |
| `pbc-herkennen-udca` | PBC herkennen / UDCA | 2 | jan 2026, jan 2025 | F6 I2.82 | H17 Definitie en waarom het ertoe doet | Laleman |
| `hemochromatose` | hemochromatose: ferritine + transferrinesaturatie, C282Y | 2 | jan 2026, jan 2021 | B44 H2.74 | H17 Definitie en waarom het ertoe doet | Laleman |
| `tips-indicatie` | wanneer TIPS | 2 | jan 2026, jan 2025 | E45 I2.51 | H18 Varicesbloeding | Laleman |
| `gedecompenseerde-cirrose` | gecompenseerd vs gedecompenseerd, stolling rebalanced | 2 | jan 2026, jan 2021 | B47 H1.4 H1.20 | H18 Natuurlijk verloop en prognose | Laleman |
| `zwangerschap-aflp` | meest fulminante zwangerschapsleverziekte = AFLP | 2 | jan 2025, jan 2024 | E20 J1.2 | H19 Leverziekte in de zwangerschap | Laleman |
| `zwangerschapscholestase` | intrahepatische zwangerschapscholestase (jeuk) | 2 | jan 2026, aug 2025 | C46 D18 | H19 ? | Laleman |
| `hartfalen-ischemische-hepatitis` | hartfalen: congestieve hepatopathie + ischemische hepatitis | 2 | jan 2026, jan 2025 | B35 F47 | H19 Ischemische hepatitis versus congestieve hepatopathie | Laleman |
| `psc-onion-skin-histo` | PSC histologie: concentrische (onion skin) fibrose | 2 | jan 2024, jan 2021 | H1.28 J2.92 | H20 Cholestase | Roskams |
| `adenoom-ontaarding` | welk leverletsel ontaardt (adenoom, monoklonaal) | 2 | aug 2026, jan 2021 | A33 H1.44 | H20 Goedaardig: FNH en hepatocellulair adenoom | Roskams |
| `geen-cholecystectomie` | wanneer GEEN cholecystectomie (acalculeus) | 2 | aug 2026, jan 2024 | A39 J1.31 | H21 ? | Topal |
| `gevolg-galstenen-niet` | wat is GEEN gevolg van galstenen | 2 | jan 2025, jan 2024 | E36 J2.65 | H21 Verwikkelingen | Topal |
| `acute-cholecystitis-beeld-behandeling` | acute cholecystitis: beeld en eerste behandeling | 2 | jan 2024, jan 2021 | H1.16 H1.36 J1.43-49 | H21 Galstenen (cholecystolithiase) | Topal |
| `acute-pancreatitis-diagnose` | acute pancreatitis = 2 van 3 criteria | 2 | aug 2025, jan 2024 | D35 J1.18 | H22 ? | Laleman |
| `echo-bij-acute-pancreatitis` | nut echo bij acute pancreatitis = biliaire oorzaak | 2 | jan 2026, jan 2025 | C44 E47 | H22 Evaluatie van schade en functie | Laleman |
| `exocriene-pancreasfunctietest` | exocriene pancreasfunctietest | 2 | jan 2026, aug 2025 | B46 D9 | H22 Evaluatie van schade en functie | Laleman |
| `hcc-transplantatie-milaan` | HCC: levertransplantatie (Milaan) | 2 | aug 2025, jan 2024 | D40 J1.12 | H23 ? | Topal |
| `levertransplantatie-biliaire-stricturen` | meest frequente complicatie na levertransplantatie | 2 | jan 2023, jan 2021 | G17 H2.86 | H23 ? | Topal |
| `endocriene-pancreastumor-hypervasculair` | functionele endocriene pancreastumor: klein, hypervasculair | 2 | jan 2026, jan 2025 | C15 E3 | H24 Vaste goedaardige letsels | Konijn |
| `cyste-echo` | eenvoudige cyste op echo | 2 | jan 2026, jan 2025 | B12 E40 | H24 Cystische letsels | Konijn |
| `hemangioom-beeld` | hemangioom (randnodulaire invulling) | 2 | aug 2026, jan 2026 | A38 I1.17 | H24 Focale leverletsels | Konijn |
| `mucoviscidose-pancreas` | mucoviscidose op beeld | 2 | aug 2025, jan 2025 | D14 F2 | H24 ? | Konijn |

Eén zitting maar wel meerdere keren gevraagd: `duodenumtumoren` (B32 I1.22 I2.53), `bovenste-gi-bloeding` (H1.21-22 H1.27 H2.60), `angor-abdominalis` (J1.26 J2.71 J2.94), `ogilvie` (B6 C21), `rectumcarcinoom-msi-immunotherapie` (J1.15 J2.66), `familiaal-crc-risico` (B14 C3), `alcoholische-leverziekte-prognose` (E5 F10), `meld-score` (I1.45 I2.50), `ipmn-high-risk` (B34 I2.85), `adenocarcinoom-refluxpatient` (G24 G31).

**Extra uit de Drive (Roskams, jaar onbekend, niet meegeteld)**: gemengd levercarcinoom = hepatocellulair + biliair; porto-portale septa bij chronische cholestase; shuntering bij porto-centrale septa; PBC-histologie = granulomen. Alle vier zijn hierboven al klassiekers van Roskams, wat het beeld bevestigt.

### 3.3 Ter vergelijking: niveau A in de recyclage-analyse

De recyclage-analyse (Drive-reconstructies 2015–2026, ruimer dan Z2, eigen labels; berekend met `compute.py`, niet opnieuw gebouwd) heeft **24 A-concepten** (vaak én recent; 151 B, 219 C, 0 D omdat de lesstofkoppeling voor dit vak nog ontbreekt). Volledige lijst: `recyclage/out/studielijst_zlspijs.md`.

- **Darm**: coeliakie herkennen · indicaties coloscopie (alarmsymptomen) · IBS: geen bijkomend onderzoek · IBS: spasmolyticum · acute mesenteriale ischemie herkennen.
- **Pathologie**: Barrett (CLE met slijmbekercellen) · gemengd HCC-cholangiocarcinoom · satellitose bij alcoholische steatohepatitis · ductulaire reactie bij chronische cholestase.
- **Radiologie**: calcificaties bij chronische pancreatitis · Crohn op RX-contrast (terminaal ileum) · CT pancreascarcinoom met levermetastasen · ERCP-beeld choledocholithiase · RX Zenker · aankleuringspatroon HCC · cirrose met portale hypertensie · CT meest sensitief voor appendicitis · koffieboonteken · whirl sign.
- **Slokdarm-maag**: eosinofiele oesofagitis herkennen · behandeling EoE · behandeling maagcarcinoom (perioperatief) · functionele dyspepsie (Rome) · reflux: PPI.

Opvallend: geen enkel leverconcept (Laleman) haalt daar niveau A, ook niet de "beste leverfunctietest", omdat die pas sinds 2023–2024 in de reconstructies staat (3 van 11 jaren, wel 8× letterlijk terug). In Z2 komt ze in 5 van de 7 zittingen voor. Voor dit vak is **Z2 (de recente zittingen) de betere gids voor Laleman**.

## 4. Formuleringen per docent, favorieten, tekens en kenmerken

### 4.1 Per docent

**Laleman (H16–H19, H22).** Korte "beste/meest"-vragen en casussen met labo die je moet uitrekenen.
- Vaste opener: "**Wat is de beste leverfunctietest?**" (`A1`, `B1`, `C5`, `D1`, `E18`, `F9`, `I1.2`, `J1.11`, `J2.81`; K1: "die vraag krijgt iedereen").
- Labo-casussen: serumalbumine, ascitesalbumine en ascites-eiwit gegeven, zelf de **SAAG** uitrekenen (`A45`, `B27`, `D2`, `I1.30`, K4); **hepatitis B-serologie** in rijtjes HBsAg/anti-HBs/HBeAg/IgM-anti-HBc (`E34`, `I1.46`, `I2.73`, `J1.10`, `J2.93`); **type icterus** uit totaal/direct bilirubine, urine en echo (`B18`, `C20`, `J1.27`, `J2.58`).
- Casussen waarin één detail beslist: "urine zonder proteïnurie" (K4), "recent gestart met de pil" (`E35`, `I2.52`), "werkt bij de riolering" (`F5`), "kotgenoten ook ziek" (`E28`, `J1.7`).
- Ontkenningen: "Wat is GEEN verwikkeling/bijwerking …" (`D26`, `H1.3`), "Bij welke aandoening helpt bevallen niet?" (`B21`, `F39`, `A27`, `J2.56`), "Wat is NIET waar bij gedecompenseerde cirrose?" (`H1.20`).
- Stellingen: "Welke stelling over HBV/HCV is juist?" (`C16`, `I2.81`).
- Favorieten: PT/INR, SAAG + eiwit, Budd-Chiari, HBV-serologie en moeder-kind, paracetamol, zwangerschap (hyperemesis, AFLP, ICP, HELLP), PSC → MRCP, AIH = biopsie, alcohol (delirium tremens, Korsakoff, AUD), acute pancreatitis (2 van 3, > 48 u orgaanfalen, echo voor de oorzaak), chronische pancreatitis = alcohol en pijn, exocriene functietest.

**D'Hoore (H6–H12).** Klinische casus + beslissing, vaak met een getal in de casus.
- "Wat doe je? / Wat raad je aan? / Behandeling?" na een casus met een meetwaarde: abces van 6–7 cm (`A18`, `D20`, `F19`, `I2.92`), caecum van 12 cm (`J1.25`), BMI 32/42/43 (`A16`, `B19`, `J1.36`, `J2.55`), Wexner 16–18/20 (`F30`, `I1.14`).
- "Wat is NIET correct / FOUT / wat doe je zeker NIET?" (24 vragen; `A5`, `C29`, `C32`, `F34`, `F40`, `G20`, `H1.42`, `J2.85`, `J2.96`).
- Vaste patiënten: de **psychiatrische of Parkinsonpatiënt** met pijnloze distensie (sigmoïdvolvulus: `A5`, `D22`, `E33`, `H1.24`, `J1.1`); de **zware roker/vaatpatiënt** na aortachirurgie (ischemische colitis: `A13`, `E31`, `I2.74`, `J2.85`); de **vrouw na een bevalling** (sfincterletsel, sacrale zenuwstimulatie); de **jonge vrouw jaren na een bypass** met NSAID's (marginaal ulcus) of postprandiale pijn zonder braken (interne herniatie).
- Favorieten: diverticulitis (abces > 5 cm, vrije lucht, Hartmann), volvulus, closed loop, caecale blow-out, ischemie, plastron (CT, drainage, coloscopie op 50 jaar), Meckel, stadium III → adjuvant, TME, Nigro, externe trombose (excisie), intersfincterisch abces (narcose), bariatrie-indicatie en keuze, ASUC en rescue na 3 dagen.

**Tack (H1, H2, H4, H5).** Casussen uit de huisartspraktijk, vaak **in reeksen van 2–3 vragen op één casus** (`A22-24`, `B23-24`, `C23-25`, `E7-8`, `G18-19`, `G21-22`, `H2.48-50`, `H2.88-89`).
- "Welk onderzoek?", "Wat helpt het best / wat helpt NIET?", "Wat vraag je extra uit?" (atopie bij EoE), "Wanneer GEEN endoscopie/coloscopie?" (`B22`, `E21`, `F42`, `E22`, `H2.80`).
- Vaste patiënten: de **jonge man met voedselimpactie** (EoE), de **poetsvrouw met nachtelijke pyrosis** die is bijgekomen (reflux, PPI-proef), de **drukbezette vrouw** met wisselende stoelgang (IBS: geen onderzoek, spasmolyticum, laag-FODMAP), de **oudere roker met progressieve dysfagie** (gastroscopie).
- Favorieten: alarmsymptomen, achalasie (manometrie), EoE, reflux, IBS, functionele dyspepsie, constipatie (evacuatiestoornis eerst), coeliakie (anti-tTG), C. difficile, Campylobacter, sondevoeding (PEG vs nasogastrisch), H. pylori.

**Konijn (H15, H24).** Beeld + één woord: "**Whirl sign?**", "**Koffieboonteken?**", "**Target-teken?**" (een woord als antwoord), of een beschrijving ("lever van 10 HU", "trage randnodulaire invulling", "zwarte bol in de lever") en "wat is het?". Onderscheidsvragen: Crohn vs appendicitis op CT (`B11`, `I1.28`, `I2.70`), adenoom vs FNH (`C10`), echinococcus vs biliaire cyste (`F41`, `H2.55`, `I2.61`, `J2.95`). Af en toe "waarvoor is X nuttig/NIET specifiek" (`D21`, `D28`, `E46`).

**Roskams (H20).** Eenregelige histologievragen bij een foto, **bijna letterlijk elk jaar dezelfde**: "Typisch bij alcoholische steatohepatitis?" (satellitose), "Wanneer is er shunting?" (porto-centrale septa), "Porto-portale septa?" (chronische cholestase), "Gemengde levertumor?" (hepatocytair + biliair, progenitorcel), "Histologie van PBC?" (granulomen), "NASH?" (glycogeenkernen), "PSC?" (onion skin), "Wat kan ontaarden?" (adenoom, monoklonaal), "Vroeg HCC?" (stromale invasie).

**De Hertogh (H13).** Histologiefoto met een **mini-casus van één regel** ("jonge vader met veel kinderen" → H. pylori-gastritis; "jongen van 9 met 6 weken diarree en granulomateuze gastritis" → Crohn uitsluiten; "zeer oude verzwakte man met pijn bij slikken" → HSV/candida; "bejaarde op geriatrie met antibiotica" → pseudomembraneuze colitis). Graag "**minst waarschijnlijk / zeker NIET**": intra-epitheliale lymfocyten in D2 → minst waarschijnlijk T-cellymfoom (`C40`, `D12`, `F24`); rode letsels en ulcera → zeker geen microscopische colitis (`D42`, `I1.11`, `J2.69`).

**Topal (H3, H21, H23).** Kennisvragen over tumoren en galwegen.
- "Wat is GEEN risicofactor voor …?" (HCC `A43`, `F18`, `J1.5`; maagcarcinoom `I1.24`, `J1.4`; pancreascarcinoom `D15`; slokdarmcarcinoom `J2.91`).
- Stadium → behandeling: "cT3N1M0" (`F15`), "cT3N0" (`J2.67`), "fitte 65-jarige, resectabel" (`F16`), "gemetastaseerd met icterus" → stent + chemo (`D49`, `J2.82`).
- Getallen: mediane overleving cholangiocarcinoom (`C2`), koliekrecidief binnen 2 jaar (`C30`), Ki-67 NET G1 (`C7`), Milaan-criteria (`D40`).
- De terugkerende formule "**in een centrum waar ERCP en chirurgie even goed lukken**" (`D23`, `E37`, `F48`, `I2.66`): het antwoord hangt af van cholangitis (ERCP) of milde biliaire pancreatitis (laparoscopische cholecystectomie met galwegexploratie).

**Ferrante (H6, IBD-deel)**: fecaal calprotectine (`C34`), budesonide niet als onderhoud (`J1.9`), Crohn vs CU uit een casus (`G6`, `J1.8`). **Demedts (H14)**: in Z2 geen eigen vragen.

### 4.2 Radiologische tekens die terugkomen

| Teken | Betekenis | Vragen | Zittingen |
|---|---|---|---|
| Whirl sign | volvulus (closed loop, gedraaide vaatsteel) | `A2`, `D24`, `H2.54`, `J2.88` | 4 |
| Koffieboon | sigmoïdvolvulus | `D27`, `H1.8-10`, `J1.43-49` | 3 |
| Target / schietschijf (echo) | invaginatie | `D33`, `F37` | 2 |
| Vogelbek (RX-slikfoto) | achalasie | `D11`, `G44-48` | 2 |
| Double bubble | duodenumatresie | `I1.15` | 1 |
| Lead pipe (geen haustratie) | colitis ulcerosa | `B7-9` | 1 |
| Appelklokhuis (bariumklysma) | adenocarcinoom colon | `G44-48` | 1 |
| Mushroom cap (MRI) | endometriose | `E4`, `I1.26` | 2 |
| Arteriële hypercaptatie + wash-out | HCC | `B20`, `E19`, `H1.38`, `I2.62-65` | 3 |
| Arterieel zonder wash-out + centraal litteken | FNH | `A14`, `G44-48`, `I2.62-65`, `I2.76-77` | 3 |
| Trage randnodulaire (centripetale) invulling | hemangioom | `A38`, `I1.17` | 2 |
| Vet (en bloeding) in het letsel | adenoom (vs FNH) | `C10`, `A38` | 1 |
| Verkalkingen in wand en septa | echinococcuscyste | `F41`, `H2.55`, `I2.61`, `J2.95` | 4 |
| Verkalkingen in de pancreas | chronische (calcificerende) pancreatitis | `F3`, `G44-48`, `H2.81`, `J2.74-77` | 4 |
| Hypovasculaire pancreasmassa + levermetastasen | pancreasadenocarcinoom | `B15`, `C50`, `E11`, `H1.8-10`, `J1.43-49` | 4 |
| Klein, hypervasculair pancreasletsel | (functionele) neuro-endocriene tumor / gastrinoom | `C15`, `E3`, `C37`, `D13` | 2 |
| Splenomegalie, collateralen, ascites, hobbelige kleine lever | cirrose met portale hypertensie | `C14`, `E50`, `G11`, `H2.52`, `I2.62-65` e.a. | 5 |
| Lever 10 HU op blanco CT | steatose | `B29`, `F1`, `I2.76-77` | 2 |
| Anechogeen met posterieure akoestische versterking | eenvoudige cyste | `B12`, `E40` | 2 |
| Vrije lucht onder het diafragma | perforatie (nut RX-abdomen) | `D21`, `E46` | 2 |
| Kralensnoer (afwisselend vernauwde en verwijde galwegen) | PSC | `H1.35`, `H2.67` | 1 |
| Microcolon met meconiumpluggen | meconiumileus (mucoviscidose) | `D14` | 1 |

### 4.3 Histologische kenmerken die terugkomen

| Kenmerk | Betekenis | Vragen | Zittingen |
|---|---|---|---|
| Hepatocytaire én biliaire component, uit progenitorcellen | gemengd HCC-cholangiocarcinoom | `A17`, `C19`, `D38`, `E39`, `H1.32`, `I2.84`, `J2.86` e.a. | 7 |
| Pseudohyfen in het beslag / multinucleaire cellen met molding | candida- / HSV-oesofagitis | `E1`, `H1.6`, `A7`, `B7-9` e.a. | 6 |
| Satellitose (Mallory-Denk + neutrofielen) | alcoholische steatohepatitis | `A32`, `B49`, `C4`, `D39` e.a. | 5 |
| Porto-centrale septa | shunting van bloed | `A36`, `D44`, `E12-13` e.a. | 5 |
| Ductulaire reactie met cholangiolitis (cholestatische rozetten) | chronische cholestase | `A31`, `B30`, `I1.34` e.a. | 5 |
| CLE met slijmbekercellen | Barrett-slokdarm | `A8`, `B45`, `E42`, `H1.13`, `J2.97` | 5 |
| Porto-portale septa | chronische cholestase (biliaire fibrose) | `B26`, `E29`, `F44`, `H1.14` e.a. | 4 |
| Antrum-/pangastritis met H. pylori; corpusbeperkt lymfocytair | H. pylori-gastritis; auto-immune gastritis | `A15`, `B48`, `E27`, `I1.25`, `I2.78` | 4 |
| Focaal versterkte / granulomateuze gastritis bij kind of jongere | Crohn uitsluiten | `B7-9`, `E10`, `G39-43`, `J1.37-42` | 4 |
| Granulomateuze cholangitis | PBC | `B17`, `D34`, `E12-13`, `I1.19-21` | 3 |
| Glycogeenkernen | NASH | `G39-43`, `H2.75-77`, `J2.84` | 3 |
| Verdikte subepitheliale collageenband | collagene (microscopische) colitis | `C12`, `D41`, `F11-14` | 3 |
| Intra-epitheliale lymfocytose D2 | minst waarschijnlijk T-cellymfoom | `C40`, `D12`, `F24` | 3 |
| Onion skin, verdikte basaalmembraan | PSC | `H1.28`, `J2.92` | 2 |
| Monoklonale proliferatie | adenoom (ontaardt, FNH niet) | `A33`, `H1.44` | 2 |
| Villusatrofie, crypthyperplasie, IEL (Marsh 3) | coeliakie | `I1.3` | 1 |
| Capillarisatie van sinusoïden | cirrose (defenestratie + basaalmembraan) | `J1.37-42` | 1 |
| Stromale invasie | vroeg HCC | `J2.100` | 1 |
| Boomvormige gladde spierbundels | Peutz-Jeghers-poliep | `H2.58` | 1 |

## 5. Drempelgetallen die gevraagd worden

Alleen getallen die in de samenvatting staan. Eerste tabel: in H1–H24; tweede tabel: **alleen in de uitleg bij een Z2-antwoord** (niet in de hoofdstukken), dus voorzichtig gebruiken.

| Getal | Betekenis | Bron in de samenvatting | Gevraagd in |
|---|---|---|---|
| **SAAG ≥ 1,1 g/dL** | portale hypertensie (< 1,1: geen) | H18 Ascites (tabel en *!! Let op*); H0 | `A45`, `B27`, `C6`, `D2`, `E35`, `F8`, `I1.30`, `I2.52`, `J1.20`, `J2.62`, K4 |
| **Totaal eiwit ascites 2,5 g/dL** | < 2,5 (pre)hepatisch, ≥ 2,5 posthepatisch (Budd-Chiari, hartfalen) of exsudaat | H18 Ascites; H19 Syndroom van Budd-Chiari | idem |
| **Caecum > 11 cm** | dreigende blow-out: dringend ingrijpen | H8 Colonobstructie en de caecal blow-out; H0 | `C27`, `F34`, `G35`, `I1.49`, `J1.25` (12 cm) |
| **Peridiverticulair abces > 5 cm** | percutane drainage + IV antibiotica | H8 Onverwikkeld versus verwikkeld; H0 | `A18` (7 cm), `D20`, `F19` (6 cm), `G27` (6 cm), `I2.92` (7 cm) |
| **BMI ≥ 40, of 35–40 met comorbiditeit** | indicatie bariatrie | H12 Indicaties en contra-indicaties; H0 | `A16` (BMI 32: geen indicatie), `I2.80`, `B19`, `E14`, `J1.36`, `J2.55` |
| **Lipase/amylase > 3 × ULN; 2 van 3 criteria** | diagnose acute pancreatitis | H22 Acute pancreatitis | `D35`, `J1.18` |
| **Orgaanfalen > 48 u** | ernstige acute pancreatitis | H22 Acute pancreatitis (tabel) | `I1.40`, `A44` |
| **> 4 weken** | ingekapselde collectie (pseudocyste, WON) | H22 Lokale complicaties; H24 Pancreas | `I2.91` |
| **PT < 50% (INR > 1,5) + encefalopathie, < 6 maanden, geen voorafbestaand leverlijden** | acuut leverfalen | H16 Acuut leverfalen | `J1.14`, `J2.87` |
| **Echo elke 6 maanden (+ AFP)** | HCC-surveillance bij cirrose | H23 HCC; H18 Algemene aanpak | `I2.56` |
| **AFP verhoogd bij < 50%** | normaal AFP sluit HCC niet uit | H23 HCC | `B10` |
| **± 14% tumor na afgekoeld plastron** (± 1,5% bij acute appendicitis; cut-off ± 35 jaar) | coloscopie na een plastron | H7 Het appendiculair plastron | `A11`, `I2.71-72` |
| **Pijn > 6 uur** | koliek wordt een verwikkeling (cholecystitis) | H21 Galstenen | (impliciet in `E16`, `J2.83`) |
| **≥ 6 bloederige stoelgangen/dag + systemisch teken** (Truelove-Witts); **dag 3: > 8/dag of 3–8 met CRP > 45** (Oxford) | acute ernstige CU; rescue of colectomie na 3 dagen | H6 Acute ernstige colitis ulcerosa (ASUC) | `B2` (15/dag), `E49`, `J2.51`, `J2.52` |
| **± 8 g albumine per liter** paracentese | grote paracentese bij refractaire ascites | H18 Ascites | `C31`, `F49` |
| **Ferritine > 300 (man) / > 200 µg/l (vrouw) + transferrinesaturatie > 45–50%** | hemochromatose | H17 Hereditaire hemochromatose | `B44`, `H2.74` |
| **Mediane overleving 8–12 maanden** | palliatief cholangiocarcinoom | H23 Cholangiocarcinoom (CCA) | `C2` |
| **± 50% van de wereldbevolking** | H. pylori-prevalentie | H2 Transmissie, virulentie en epidemiologie | `I2.79` |
| **≥ 4 weken na antibiotica, ≥ 2 weken na PPI** | controle van de eradicatie | H2 Eradicatie van H. pylori | `J1.17` |
| **N+ (stadium III)** | adjuvante chemotherapie coloncarcinoom | H9 Behandeling van het coloncarcinoom | `A10`, `D48`, `E6`, `I2.68` |
| **± 40% ischemie** | caecumvolvulus: altijd resectie | H8 Caecumvolvulus | `F38` |
| **Steatose < 50 HU** (donkerder dan de milt) | blanco CT | H24 Diffuse leverziekten | `B29`, `F1`, `I2.76-77` (10 HU) |
| **Elastografie 10–15 / ≥ 15 / ≥ 25 kPa** ("cijfers facultatief") | cACLD vermoed / zeker / CSPH | H18 Cirrose herkennen; Varicesbloeding | (zie `H2.56` hieronder) |

**Alleen in een Z2-antwoord, niet in H1–H24** (controleer vóór gebruik; markeer `teControleren`):

| Getal | Waar | Opmerking |
|---|---|---|
| Ki-67 NET: G1 < 3%, G2 3–20%, G3 > 20% | `C7` | betwist (≤ 2% in oudere bronnen, Z3) |
| IPMN high-risk: hoofdgang ≥ 10 mm (ook obstructieve icterus, aankleurende solide component) | `B34`, `I2.85` | IPMN staat in geen enkel hoofdstuk |
| Milaan-criteria: 1 letsel < 5 cm of max. 3 < 3 cm | `D40` | staat in de vraag zelf |
| ± 70% recidief koliek binnen 2 jaar | `C30` | niet in H21 |
| Pylorusstenose: spierdikte > 3 mm, lengte > 15–17 mm | `F33` | H15 zegt enkel "verlenging én verdikking" |
| Bloedplaatjes < 150.000 + elastografie ≥ 20 kPa | `H2.56` | H18 noemt 25 kPa |
| HBV-DNA < 2000 IU/mL (inactieve drager) | `G15` | staat in de vraag zelf |

## 6. Betwiste vragen

Uit de antwoorden in Z2 ("discussie", "twijfel", "volgens het beeld", "zonder goed antwoord") en uit Z3.

| Ref | Onderwerp | Waarover de discussie gaat | Waar opzoeken |
|---|---|---|---|
| `A4` (= `I2.86`) | progressieve dysfagie bij een oudere roker | gastroscopie (Z2) vs RX-slikfilm (wie Zenker las) | H1 Dysfagie-algoritme |
| `A29` | RX-slikfilm, vernauwde hobbelige thoracale slokdarm | ontsteking vs tumor, afhankelijk van het beeld | H15 Slokdarm |
| `A7`, `A8`, `I1.18`, `J2.90` | histologie/radiologie | antwoord "volgens het beeld" (HSV, Barrett met HGD, invaginatie na RYGB, inflammatoire pseudopoliep); beeld niet beschikbaar | H13, H15 |
| `A34` | klachten die verbeteren zonder FODMAP, anti-tTG negatief | niet-coeliakie glutengevoeligheid "met twijfel" | H5 Voeding als trigger |
| `A44` | vroegste alarmteken slechte prognose acute pancreatitis | persisterend orgaanfalen (D) vs predictoren bij opname | H22 Acute pancreatitis |
| `B13` | gemetastaseerde NET | somatostatineanaloog "met discussie" | H24 Pancreas (pNET); Z3 |
| `B25` | laxantia, stoelgang om de 12 dagen | anorectale manometrie + ballonexpulsie vs transittijd/pellettest | H5 Dyssynergie; Z3 |
| `B40` | 41-jarige roker en drinker met pyrosis | PPI-proef vs gastroscopie | H1 Diagnose: wie krijgt een endoscopie? |
| `B46` vs `D9` | exocriene pancreasfunctietest | ademtest vs fecaal elastase (B46: "ook D is een functietest") | H22 Evaluatie van schade en functie; Z3 |
| `C7` | Ki-67 van NET G1 | < 3% (WHO) vs ≤ 2% (oudere bronnen) | Z3 (niet in de hoofdstukken) |
| `C17` | pijnstilling bij acuut abdomen, VAS 9/10 | paracetamol + opiaten; stof uit de urgentieweek | Z3 |
| `C32` | fecale peritonitis (Hinchey IV): wat is FOUT? | "best C" | H8 Perforatie (Hinchey 3–4) |
| `D20`, `F19` | abces 6 cm + vrije lucht | percutane drainage vs urgente laparoscopie (lavage) vs Hartmann | H8 Onverwikkeld versus verwikkeld; Z3 |
| `D26` | wat is GEEN verwikkeling van ascites? | **geen goed antwoord** in de reconstructie (alle vier op Lalemans dia) | H18 Ascites |
| `E16`, `J2.83` | 9 dagen koliek, koorts, icterus | ERCP (cholangitis) vs percutane galblaasdrainage | H21 Acute cholangitis |
| `E22` | wanneer GEEN coloscopie? | "met twijfel": ernst/werkverlet is geen alarmsymptoom | H5 Diagnose: de uitdaging |
| `E26` | meest voorkomende oorzaak van pijnloze icterus | pancreaskopcarcinoom "met discussie" (wie icterus breder las: Gilbert e.d.) | H16 Indeling; H23 |
| `E36` | GEEN gevolg van choledocholithiase | galsteenileus "met discussie" | H21 Verwikkelingen |
| `E44` | primaire profylaxe bij gedecompenseerde cirrose met grote varices | NSBB (cursus) vs pre-emptive TIPS (studenten, Topal) | H18 Varicesbloeding; Z3 |
| `F38` | bewezen caecumvolvulus | rechter hemicolectomie (dia D'Hoore) vs caecopexie | H8 Caecumvolvulus; Z3 |
| `F43` | eerstelijnstherapie PSC | UDCA (meeste studenten) vs ERCP/transplantatie | H17 PSC |
| `I2.69` | wat doe je NIET bij C. difficile? | acute heelkunde vs probiotica | H4 Clostridioides difficile; Z3 |
| `J1.1` | Parkinsonpatiënt met pijnloze distensie: wat uitsluiten? | sigmoïdvolvulus vs sigmoïdtumor | H8 Sigmoïdvolvulus; Kliniek |
| `J1.4` | GEEN risicofactor maagadenocarcinoom | peptisch ulcus vs alcohol | H3 Risicofactoren |
| `J1.13` | behandeling diffuse slokdarmspasmen | botox vs nitraten | H1 Distale slokdarmspasmen |
| `J2.61` | wat voorkomt HCC bij cirrose? | "niets" (dia Topal) vs HBV-vaccinatie | H23 HCC; Z3 |
| `J2.65` | GEEN gevolg van cholecystolithiase | leverfalen ("bevestigd bij inzage") | H21 Verwikkelingen |

Gebruik deze vragen **niet als bron voor één juist antwoord**; maak er hoogstens een vraag van waarin de afleiders ondubbelzinnig fout zijn.

## 7. Aanbevelingen voor de vragenmakers

**Algemeen**
- Houd per proefexamen van 50 de verdeling uit 2.2 aan (schatting): Laleman 12, D'Hoore 10, IBD 2, Tack 7, Konijn 7, Topal 5, Roskams 4, De Hertogh 3.
- Vormen per 50 (schatting): ± 17 casussen, ± 15 beeldvragen, 7–10 NIET/zeker niet/minst waarschijnlijk, ± 4 getallen, rest korte kennisvragen. Altijd 4 opties, één juist antwoord.
- **Een casus bevat geen overbodige elementen** (Laleman): elk detail wijst naar of weg van een diagnose. Laat na het antwoord zien welk detail besliste.
- **Beeldvragen**: Z2 heeft de beelden niet. Gebruik enkel de figuren in `_bron_samenvatting/figuren/` of beschrijf het beeld in woorden ("op CT: …"), zoals Z2 doet. Verzin geen beeldkenmerken die niet in H13, H15, H20 of H24 staan.
- Herhaal de klassiekers bewust: dezelfde concepten komen elk jaar terug, met andere woorden of in een andere richting (oorzaak → kenmerk en kenmerk → oorzaak; "wat is juist" en "wat is NIET juist").
- Betwiste vragen (sectie 6) en de getallen uit de tweede tabel van sectie 5: alleen met `teControleren: true`.

**Per hoofdstuk** (aantal per 50 = schatting; "moet" = klassiekers in ≥ 3 zittingen)

| H | Docent | /50 | Moet erin | Vorm |
|---|---|---|---|---|
| H1 | Tack | 3 | EoE (atopie navragen, behandeling, geen nitraten); reflux (PPI-proef, leefstijl, PPI vóór de maaltijd, antirefluxchirurgie); achalasie (manometrie) vs spasmen; geen endoscopie bij globus; Barrett-risicofactoren (vrouw = geen); alarmsymptoom → gastroscopie | casus, vaak 2 vragen op één casus; 1 NIET ("wat helpt NIET", "GEEN indicatie") |
| H2 | Tack | 1 | H. pylori/NSAID-ulcus (anamnese NSAID, eradicatie, controle ≥ 4 weken); functionele dyspepsie (eradicatie: geen snelle verbetering); Zollinger-Ellison | casus |
| H3 | Topal | 2 | risicofactoren slokdarm per type en maag ("GEEN risicofactor"); maagcarcinoom: endoscopie + biopsie, perioperatieve chemo; slokdarm: neoadjuvant + resectie | kennis + stadium → behandeling; 1 NIET |
| H4 | Tack | 1 | coeliakie (ijzer, vitamine D; IgA anti-tTG); C. difficile; acute diarree: antibiotica enkel bij risicopatiënt | casus |
| H5 | Tack | 2 | IBS: geen onderzoek, spasmolyticum, laag-FODMAP; coloscopie-indicatie; constipatie: eerst evacuatiestoornis; sondevoeding | casus met 2–3 vragen; NIET ("wat helpt NIET tegen pijn") |
| H6 | D'Hoore/Ferrante | 2 | ASUC (IV corticoïden, rescue na 3 dagen, toxisch megacolon); Crohn: NIET steeds granulomen; fibrotische stenose → resectie; CU-chirurgie = pouch; calprotectine | casus; NIET |
| H7 | D'Hoore | 1 | appendiculair plastron (CT, drainage abces, coloscopie op 50 jaar); Meckel bij kind met bloedverlies; brides; Douglasabces | casus |
| H8 | D'Hoore | 4 | diverticulitis (abces > 5 cm drainage, vrije lucht → exploratie/Hartmann, GEEN volvulus als verwikkeling); volvulus (detorsie vs hemicolectomie; Hartmann NIET als eerste stap); caecum > 11 cm; closed loop = chirurgie; mesenteriale ischemie en ischemische colitis | casus met getal; 1–2 NIET per examen |
| H9 | D'Hoore | 2 | stadium III → adjuvant; geen neoadjuvant bij colon (behalve oligometastasen); rectum: TME; MSI-high → immunotherapie | casus |
| H10 | D'Hoore | 2 | externe trombose (excisie); intersfincterisch abces (narcose); sfincterletsel → sectio; sacrale zenuwstimulatie; Nigro; rectopexie | casus; 1 NIET (anaal carcinoom) |
| H11 | D'Hoore | 0–1 | Spiegel (fascia obliquus externus intact); Lichtenstein onder lokale; TEP; gastroschisis vs omfalokèle | stelling of NIET |
| H12 | D'Hoore | 1 | indicatie (BMI 32 = geen); RYGB bij reflux/diabetes, sleeve bij Crohn; marginaal ulcus; interne herniatie; GLP-1/dumping | casus met BMI |
| H13 | De Hertogh | 3 | Barrett (CLE + slijmbekercellen); candida/HSV; H. pylori- vs auto-immune gastritis; Crohn uitsluiten bij granulomateuze gastritis (kind); IEL D2 → minst waarschijnlijk T-cellymfoom; microscopische colitis (en zeker niet bij ulcera) | beeld (beschreven) + mini-casus; 1 "minst waarschijnlijk/zeker niet" |
| H14 | Demedts | 0 | – (gebruik als afleider of ondersteuning bij H1, H4, H13) | – |
| H15 | Konijn | 3 | whirl, koffieboon, target, vogelbek, double bubble; Zenker; Crohn vs appendicitis (CT); CT meest sensitief voor appendicitis; RX-abdomen = vrije lucht; endometriose (MRI) | beeld/teken → diagnose (kort) |
| H16 | Laleman | 3 | **beste leverfunctietest (PT/INR) in elk examen**; HBV-serologie; HBV moeder-kind; type icterus; paracetamol; hepatitis A; leptospirose | casus met labo; stelling |
| H17 | Laleman | 2 | AIH (biopsie verplicht); PSC (MRCP, kankers); PBC (UDCA); hemochromatose; alcohol (delirium tremens, Korsakoff) | casus; NIET |
| H18 | Laleman | 3 | **SAAG + eiwit uitrekenen**; refractaire ascites (paracentese + albumine, TIPS); NSBB/ligatie; gedecompenseerd = complicatie; MELD | casus met getallen (zelf rekenen); NIET ("GEEN bijwerking") |
| H19 | Laleman | 2 | Budd-Chiari (hoge SAAG + hoog eiwit, pil); zwangerschap (hyperemesis = geen inductie, AFLP, ICP, HELLP); hartfalen (congestief + ischemisch) | casus; NIET |
| H20 | Roskams | 4 | gemengd HCC-CCA; satellitose; porto-centraal = shunting; porto-portaal = cholestase; ductulaire reactie; PBC = granulomen; NASH = glycogeenkernen; PSC = onion skin | korte beeldvraag; bijna letterlijk dezelfde vraag mag |
| H21 | Topal | 1 | Charcot/cholangitis → ERCP; echo eerst; choledocholithiase; GEEN cholecystectomie bij acalculeus; "centrum waar beide even goed" | casus; NIET |
| H22 | Laleman | 2 | acute pancreatitis (2 van 3, > 48 u orgaanfalen, echo = oorzaak); chronische pancreatitis (alcohol, pijn); exocriene functietest; biliaire pancreatitis | kennis + casus |
| H23 | Topal | 2 | Courvoisier/pijnloze icterus; GEEN risicofactor HCC; cholangiocarcinoom (late diagnose, 8–12 maanden); stent + chemo bij metastasen; HCC-screening | kennis; NIET |
| H24 | Konijn | 4 | HCC (wash-out) vs FNH (centraal litteken) vs hemangioom (randnodulair) vs adenoom (vet); cirrose/portale hypertensie; pancreascarcinoom met metastasen; calcificaties chronische pancreatitis; echinococcus (verkalkingen); 10 HU = steatose | beeld (beschreven) → diagnose; onderscheidsvragen |

**Gaten om op te letten**
- **Pancreascarcinoom, IPMN en NET** worden in Z2 geregeld gevraagd (`C35`, `F28`, `H2.64`, `D15`, `D49`, `J2.82`, `I1.12`, `B34`, `I2.85`, `B13`, `C7`, `I2.60`), maar H23 heeft er **geen eigen kop** voor (Z3: geen les van Topal over pancreaskanker; de stof zit verspreid in H16 Casuïstiek, H22 en H24 Pancreas). Maak er alleen vragen over met wat in die hoofdstukken staat.
- **Mesenteriale ischemie** (D'Hoore les 6 ontbreekt, Z3) is in Z2 een klassieker in 4 zittingen (acuut) en 4 (ischemische colitis): de stof in H8 komt uit klinische colleges en radiologie. Blijf bij wat er staat.
- **H14 (endoscopie)** en **H11 (buikwand)** worden weinig gevraagd: niet oververtegenwoordigen.
