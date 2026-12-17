# Examenanalyse Heelkundig zorgtraject: inleiding tot de anesthesiologie, heelkunde en intensieve geneeskunde (E0I79A)

Gemaakt op 16 december 2026 voor de vragenmaker en de oefensite (id `zorgtraject`). Handmatige analyse; alle tellingen komen uit scripts, niet uit hoofdrekenen:

- **Z2-tellingen**: elk Z2-nummer (1-130) kreeg zijn examenmomenten automatisch uit het jaartal tussen haakjes; de indeling in onderwerpen, hoofdvragen en casuspatronen is met de hand gecodeerd en met een script geteld. Codeertabel en scripts staan niet in het project (scratchpad).
- **Niveaus A-D**: berekend met `compute.py` van de skill `oude-examens-studiegids` op de eigen extractie in `recyclage/` (vak `anes`: 544 vragen uit 11 examens, 10 academiejaren 2014-15 tot 2025-26, 177 concepten). In deze ronde is de koppeling met de lesstof (taak C, `recyclage/work/anes_lesstof.json`) toegevoegd, waardoor er nu ook 53 D-concepten zijn.

**Bronnen** (alleen gelezen): `_bron_samenvatting/H0.md` (examenvorm, rode draden), `Z2_oefenvragen.md` (alle 130 oude examenvragen, samengevoegd per onderwerp, met jaartallen), `Z3_nietverwerkt.md`, H1-H14, `OPDRACHT_OEFENEN.md` (deel "Het examen"), `recyclage/out/studielijst_anes.md`.

**Notatie.** `Z2-49` = Z2 vraag 49. Examenmomenten zoals in Z2: een kaal jaartal (2014 ... 2025) = het examen van dat jaar volgens de Drive-documenten; **jun26** = "juni 2026" (examenmoment 1), **jun26-2** = "examen 2 juni 2026", **aug26** = "herexamen augustus 2026". "Jaren" telt verschillende kalenderjaren (de drie momenten van 2026 = 1 jaar), "momenten" telt examenmomenten. Z2 bevat 10 jaren (2014, 2015, 2016, 2017, 2019, 2021, 2022, 2023, 2025, 2026) en 12 momenten; 2018, 2020 en 2024 komen in Z2 niet voor.

**Lees dit eerst**
- Z2 voegt gelijkaardige vragen uit verschillende jaren samen tot één nummer. Eén Z2-nummer kan dus 1 tot 8 examens dekken; tel daarom **momenten**, niet nummers.
- Vijf Z2-nummers hebben alleen een **bereik** in plaats van jaartallen: Z2-103 (2014-2019), Z2-104 (2014-2023), Z2-107 en Z2-110 (2014-2026), Z2-108 (2014-2026, "bijna elk jaar"), en casus Z2-129 (2015-2021). Daar is de exacte telling **onbekend**; in de tabellen staat dan `0+` en ik geef het aantal jaren uit de studiegids ernaast.
- De studiegids (`recyclage`) telt per academiejaar en splitst casussen in deelvragen; Z2 telt per kalenderjaar en bundelt een casus in één nummer. De twee tellingen verschillen daardoor soms sterk (bv. preoperatieve onderzoeken: Z2 1 moment, studiegids 9 jaren). Beide staan in de tabellen.
- Reconstructies zijn onvolledig. Onzekere antwoorden staan in sectie 8.

## Kort samengevat

- **Examen (vanaf juni 2026)**: op 100, **HK 30 / ANE 30 / IZ 30 / SEM 10**. Per onderdeel een **hoofdvraag** (max. 2 blz.), **± 10 MKV** voor ANE, IZ en SEM, **geen giscorrectie**, en **één gedeelde casus** (± 30 punten) met per prof eigen vragen.
- **Oude stijl (tot 2024)**: ANE had **juist/fout-stellingen** (fout verbeteren in één zin; 23 Z2-nummers), HK **korte begripsvragen**, IZ korte open vragen (11 Z2-nummers).
- **Meest gevraagd in Z2** (examenmomenten): LA-mechanisme + LAST **10**, ARDS **9**, spierverslappers **9**, tetanusprofylaxe **8**, shock **8**, ASA/Mallampati **7**, AKI **7**, sepsis **7**, geschiedenis van de heelkunde **7**; Courvoisier, abdominale regio's en maagperforatie hebben enkel een bereik "2014-2026" (studiegids: 7, 5 en 5 jaren).
- **Standaardhoofdvragen**: ARDS werd **8 keer** als hoofdvraag gesteld, LA + LAST **7 keer**; daarna 5 W's (4), en met 3 keer pKa, spinaal/epiduraal, spierverslappers, nuchterheid, shock, heelkundige infecties, WHO-checklist, wondtypes en wondheling.
- **Casus**: anesthesie vraagt bijna altijd **medicatie stoppen/doorgeven** (5 van de 6 casussen), intensieve **shock + binnen het uur** (4 van 6) en **bloedgas + Na/K** (3 van 6), heelkunde **ileus** (5 van 6).
- **Studiegids**: A = 24, B = 45, C = 108, D = 53 concepten; 72 % van de recente examens (2021-22 t.e.m. 2025-26) was al eerder gevraagd (26 % letterlijk, 46 % zelfde concept); van de 14 vakken in de studiegids scoort enkel ziekteleer spijsvertering (83 %) hoger, MFP bloedsomloop is gelijk (72 %).

---

## 1. Hoe het examen eruitziet

| Onderdeel | Wat de bronnen zeggen | Bron | Zekerheid |
|---|---|---|---|
| Vorm | Schriftelijk, zonder mondelinge toelichting, MKV en open vragen door elkaar; januari 2027, twee cohortes. | H0 | goed |
| Punten | Heelkunde 30, anesthesie 30, intensieve geneeskunde 30, semiologie 10, samen op 100. | H0, OPDRACHT | goed |
| Hoofdvraag | Per onderdeel (ANE, IZ, HK) één "bespreek"-vraag, max. 2 bladzijden. | Z2 regel 5, H0 | goed (juni 2026) |
| Meerkeuze | ANE ± 10, IZ ± 10, SEM 10 MKV. In Z2 staan voor juni 2026 geen heelkunde-MKV: heelkunde = hoofdvraag + casus. | Z2 regel 5 | goed voor ANE/IZ/SEM; aantal HK-MKV onbekend |
| Giscorrectie | **Geen** ("vul altijd iets in"). | Z2 regel 5, H0 | goed |
| Casus | Eén patiënt die evolueert; elke prof geeft aanvullende info en stelt eigen vragen (samen ± 30 punten). Wolthuis: "één examenvraag is altijd een casus". | H0, Z2-125 tot 130 | goed |
| Oude stijl (tot 2024) | ANE: juist/fout-stellingen, fout verbeteren in één zin. HK: korte begripsvragen ("leg in één zin uit"). IZ: korte open vragen ("geef 3 ..."). SEM: MKV. | Z2 regel 5, Z2-13 tot 35, 53 tot 63, 103-104 | goed |
| Twee examenmomenten juni 2026 | Moment 1 (27 Z2-items) en moment 2 (12 Z2-items, "nauwelijks gereconstrueerd"); herexamen augustus 2026 (4 Z2-items). | Z2, recyclage-config | goed |
| Leerstof | Alles wat in de les gezegd werd, dia's, cursustekst en klinisch college. Rex: enkel zijn dia's. Gunst: cursus = dia's. | H0 | goed |
| Duur | Niet in de bronnen; OPDRACHT stelt 3 u voor de simulatie (optioneel). | OPDRACHT | onbekend |
| Figuurvragen | In Z2 en in de extractie (544 vragen) staat **geen enkele** beeldvraag. Wondfoto's en echobeelden uit de les zijn niet in de samenvatting opgenomen (Z3). | Z2, recyclage, Z3 | goed |

**Giscorrectie in de praktijk**: zonder giscorrectie is elke ingevulde MKV gemiddeld winst. Op de site: nooit "blanco" als optie belonen.

---

## 2. Vraagvormen (Z2, 130 nummers)

| Vorm | Z2-nummers | Aantal | Opmerking |
|---|---|---:|---|
| Hoofdvraag (open, "bespreek") | 1-12, 48-52, 81-88 | 25 | ANE 12, IZ 5, HK 8 |
| Juist/fout-stelling, fout verbeteren | 13-35 | 23 | alleen ANE, oude stijl; 7 nummers bevatten twee of meer varianten met "/" |
| Korte open vraag ("geef 3 ...") | 53-63 | 11 | IZ, oude stijl |
| Meerkeuze en korte begripsvragen | 36-47, 64-80, 89-124 | 65 | waarvan **28 in negatieve vorm** ("wat hoort niet / past niet / is geen / welke is fout"): 41, 44, 69, 70, 72, 75, 80, 89, 90, 91, 92, 93, 95, 96, 97, 99, 102, 108, 110, 113, 114, 116, 117, 119, 120, 121, 122, 124 |
| Casus | 125-130 | 6 | 125 bundelt juni 2026 met de varianten 2022 en 2025; 129 bundelt 2015-2021 |

**Bijzondere vormen**

- **Welke klopt niet / hoort niet in het rijtje**: 28 van de 65 MKV (43 %). Typisch voor heelkunde (rijtjes hechtmateriaal, antiseptica, pioniers, infecties) en semiologie (wat past niet bij maagperforatie, cirrose, liesbreuk, pneumothorax, DVT).
- **Kies tussen twee stellingen**: Z2-20 (LAST: eerst hart of eerst metaalsmaak), Z2-42 (spierverslappers), Z2-73 (SIADH of acidose + K⁺), Z2-74 (eerst luchtweg of eerst shock), Z2-76 (FFP AB of anti-rhesus).
- **Welke stelling is correct (a-d)**: Z2-37, 67, 68, 79.
- **Rekenen**: Z2-18 (4-2-1, 6 momenten), Z2-47 (Apfel → %), Z2-64/65/66 (plasma-expansie, 5 momenten), Z2-58 (basisbehoefte), Z2-77 (AKI op creatininereeks), Z2-105 (PPV), en in de casussen bloedgas + anion gap (Z2-125, 126, 128). De studiegids vond daarnaast 1 aparte rekenvraag (maximale dosis bupivacaïne).
- **Figuur**: 0 (zie sectie 1).
- **Casus "wat is er gebeurd"** in een MKV- of korte vorm: Z2-12 (metaalsmaak na LA), Z2-123 (tachypnoe + beenzwelling), Z2-130 (urineretentie).

---

## 3. Onderwerpen per onderdeel met exacte telling uit Z2

Kolommen: Z2-nummers, examenmomenten, aantal jaren, aantal momenten, en het **niveau** berekend door `compute.py` (tussen haakjes het aantal academiejaren in de studiegids). Gesorteerd op aantal jaren in Z2.

### 3a. Anesthesie (Rex; Z2-1 tot 47)

| Onderwerp | Z2 | examenmomenten | jaren | momenten | niveau (jaren studiegids) |
|---|---|---|---:|---:|---|
| Lokale anesthetica: werkingsmechanisme en LAST | 2, 12, 20 | 2014, 2015, 2016, 2017, 2019, 2021, 2022, 2023, 2025, aug26 | 10 | 10 | A (5) |
| Spierverslappers (succinylcholine, diafragma, TOF) | 6, 14, 42, 46 | 2015, 2016, 2019, 2021, 2022, 2023, 2025, jun26, jun26-2 | 8 | 9 | A (6) |
| ASA, Mallampati, NYHA | 9, 16, 26, 36 | 2014, 2016, 2021, 2022, 2023, 2025, jun26 | 7 | 7 | A (8) |
| Onderhoudsinfuus 4-2-1 (en vochtcompartimenten) | 18, 35 | 2015, 2019, 2021, 2022, 2023, 2025 | 6 | 6 | A (6), niet meer op de dia's |
| Propofol, etomidaat, ketamine | 17, 31, 45 | 2015, 2017, 2021, 2022, 2025, jun26-2 | 6 | 6 | B (4) |
| PDPH | 5, 22, 23 | 2014, 2015, 2016, 2017, 2019 | 5 | 5 | C (5; > 5 jaar niet meer) |
| pKa en eigenschappen van LA (potentie, duur, prilocaïne) | 3, 24, 27, 33 | 2014, 2015, 2016, 2017, 2019 | 5 | 5 | C (5; > 5 jaar niet meer) |
| Awareness, opiaten (mechanisme, potentie, CSHT) | 10, 21, 25, 32 | 2015, 2016, 2017, 2019 | 4 | 4 | C (2) |
| PONV en Apfel | 15, 47 | 2021, 2022, 2023, 2025 | 4 | 4 | A (5) |
| Nuchterheid en aspiratie (AMPLE) | 7, 38 | 2015, 2016, jun26, jun26-2 | 3 | 4 | B (3) |
| Spinaal, epiduraal, CSE (+ popliteaal blok) | 4, 34 | 2015, 2016, 2019 | 3 | 3 | C (3) |
| Stressrespons (ERAS, DVT) | 28, 29, 43 | 2014, 2016, jun26 | 3 | 3 | B (3) |
| MAC | 13 | 2017, 2023 | 2 | 2 | C (2) |
| Maligne hyperthermie | 19 | 2014, 2019 | 2 | 2 | C (2) |
| PAZA en ontslag (Aldrete, Chung) | 8, 37 | jun26, jun26-2 | 1 | 2 | C (1) |
| Epiduraal hematoom | 11 | 2017 | 1 | 1 | C (2) |
| Lee-index | 44 | jun26 | 1 | 1 | C (1) |
| Postoperatief delier (preventie) | 39 | jun26 | 1 | 1 | C (1) |
| Urgentiegraden en METs | 40 | jun26 | 1 | 1 | C (1) |
| Vier componenten + monitoring | 1, 41 | jun26 | 1 | 1 | C (1) |
| Preoperatieve onderzoeken | 30 | 2014 | 1 | 1 | **A (9)**: in de studiegids vooral als casusdeelvraag |

Daarnaast, alleen in de casussen (sectie 5) en dus niet apart in Z2-1 tot 47: medicatie stoppen/doorgeven (studiegids A, 5 jaren), anesthesietechniek in casus (A, 5), postoperatief pijnbeleid (A, 5), antistolling preoperatief (B, 4).

### 3b. Intensieve geneeskunde (Gunst; Z2-48 tot 80)

| Onderwerp | Z2 | examenmomenten | jaren | momenten | niveau (jaren studiegids) |
|---|---|---|---:|---:|---|
| ARDS | 49, 75 | 2014, 2015, 2016, 2017, 2019, 2021, 2022, 2023, jun26-2 | 9 | 9 | A (9) |
| Shock: definitie, indeling, aanpak, hartdebiet/SvO₂ | 51, 68, 78, 80 | 2014, 2015, 2017, 2022, 2023, 2025, jun26, jun26-2 | 7 | 8 | A (6) |
| AKI en nierinsufficiëntie (indeling, creatininereeks) | 50, 60, 77 | 2014, 2015, 2016, 2017, 2023, 2025, aug26 | 7 | 7 | B (4) |
| Sepsis: definitie, behandeling, pathofysiologie | 48, 54 | 2014, 2015, 2016, 2017, 2019, 2021, jun26 | 7 | 7 | B (4) |
| Circulatoir ondersteunende medicatie | 55 | 2014, 2015, 2016, 2017, 2019, 2021 | 6 | 6 | B (6) |
| IV-vloeistoffen: soorten | 56 | 2014, 2015, 2016, 2017, 2019, 2021 | 6 | 6 | B (6) |
| Nierfunctievervangende therapie: indicaties | 53, 72 | 2014, 2015, 2017, 2021, 2022, jun26 | 6 | 6 | A (5) |
| Hyperkaliëmie (+ acidose, SIADH) | 57, 73 | 2014, 2015, 2019, 2021, 2022 | 5 | 5 | B (4) |
| Plasma-expansie en osmolaliteit | 64, 65, 66, 67 | 2022, 2023, 2025, jun26, jun26-2 | 4 | 5 | B (4) |
| Hypoventilatie, shunt, V/Q | 52, 70, 71 | 2022, 2023, 2025, jun26 | 4 | 4 | B (4) |
| TPN-componenten | 59 | 2014, 2015, 2016, 2017 | 4 | 4 | C (4) |
| Bloedgroepen (O neg, AB-plasma) | 62, 76 | 2022, 2023, 2025 | 3 | 3 | B (3) |
| Refeeding (glucagon) | 69 | 2022, 2023, jun26 | 3 | 3 | B (3) |
| Basisbehoefte water en ionen | 58 | 2014, 2015 | 2 | 2 | C (2) |
| Postoperatieve metabole acidose | 61 | 2014, 2015 | 2 | 2 | C (2) |
| Respiratoir falen: luchtweg eerst | 74 | 2022, 2023 | 2 | 2 | C (2) |
| Addison-crisis | 63 | 2022 | 1 | 1 | C (1) |
| Delier (verstopte sonde) | 79 | jun26 | 1 | 1 | C (1) |

Daarnaast in de casussen: zuur-base interpreteren (studiegids B, 5 vragen), Na/K beoordelen (C, 4), postoperatieve shock DD en eerste aanpak (beide A).

### 3c. Heelkunde (Wolthuis; Z2-81 tot 105)

| Onderwerp | Z2 | examenmomenten | jaren | momenten | niveau (jaren studiegids) |
|---|---|---|---:|---:|---|
| Tetanusprofylaxe | 94 | 2014, 2015, 2016, 2017, 2019, 2021, 2022, 2023 | 8 | 8 | A (8), niet meer op de dia's |
| Geschiedenis (transplantatie, Landsteiner, Carrel, ether, Lister) | 89, 90 | 2014, 2015, 2017, 2019, 2021, 2023, 2025 | 7 | 7 | B (3) |
| Antiseptica | 92, 93 | 2015, 2017, 2019, 2021, 2023, 2025 | 6 | 6 | A (6), uit de les geschrapt |
| Hechtmateriaal | 91 | 2015, 2017, 2019, 2021, 2022, 2023 | 6 | 6 | A (6), niet meer op de dia's |
| Wondheling en wondverwikkelingen | 88, 95 | 2014, 2015, 2016, 2023, 2025 | 5 | 5 | A (5) |
| Brandwonden | 101 | 2015, 2017, 2019, 2025 | 4 | 4 | B (4), niet meer op de dia's |
| Heelkundige infecties (abces, sinus, fistel, gangreen, flegmone) | 82, 96, 97, 98 | 2015, 2021, 2023, 2025 | 4 | 4 | A (5) |
| Postoperatieve koorts: 5 W's | 81 | 2014, 2016, 2025, jun26 | 4 | 4 | B (4) |
| Minimaal invasieve chirurgie (+ NOTES, cell saver) | 85, 102 | 2017, 2022, aug26 | 3 | 3 | C (1) |
| WHO-checklist en preoperatieve maatregelen | 86 | 2015, 2017, 2019 | 3 | 3 | B (3) |
| Wondtypes en wondzorg | 87 | 2015, 2017, 2022 | 3 | 3 | B (3), niet meer op de dia's |
| Sensitiviteit, specificiteit, PPV | 105 | 2014, 2016 | 2 | 2 | B (3) |
| Urgenties, huisarts, deeldisciplines | 99 | 2022, 2025 | 2 | 2 | C (1) |
| Bloedverlies via drains (> 200 ml/u) | 100 | 2025 | 1 | 1 | C (1) |
| Eventratie versus evisceratie | 84 | jun26-2 | 1 | 1 | C (2) |
| Protheseinfecties | 83 | jun26-2 | 1 | 1 | C (1) |
| Afkortingen (DIC, VAC, FFP, PAZA, Donati) | 103 | bereik 2014-2019 | 0+ | 0+ | C (2) |
| Korte begripsvragen (OK-team, keloïd, peritonitis, seroom ...) | 104 | bereik 2014-2023 | 0+ | 0+ | B (4) voor OK-team, keloïd, peritonitis |

Daarnaast in de casussen: postoperatieve ileus herkennen (studiegids **A**, 5 jaren), behandeling ileus (B), DVT (B), wondinfectie (C).

### 3d. Semiologie (D'Hoore; Z2-106 tot 124)

| Onderwerp | Z2 | examenmomenten | jaren | momenten | niveau (jaren studiegids) |
|---|---|---|---:|---:|---|
| Courvoisier | 108 | bereik 2014-2026, "bijna elk jaar" | 0+ | 0+ | **A (7)** |
| Abdominale regio's | 107 | bereik 2014-2026 | 0+ | 0+ | **A (5)** |
| Rovsing/McBurney en maagperforatie | 110 | bereik 2014-2026 | 0+ | 0+ | **A (5)** |
| DVT versus arteriële insufficiëntie | 119 | 2015, 2016, 2019, 2021, 2022 | 5 | 5 | B (4) |
| Murphy | 109 | 2014, 2016, 2021, 2023, jun26 | 5 | 5 | A (5) |
| Hypoxie, icterus, anemie, GI-bloeding | 122 | 2015, 2019, 2021, 2023 | 4 | 4 | C (2) |
| Viscerale pijn en mesenteriale ischemie | 111 | 2021, 2023, jun26, jun26-2 | 3 | 4 | B (3) |
| Begin septische shock | 121 | 2015, 2016, 2023 | 3 | 3 | B (3) |
| Colontumor met levermetastasen | 116 | 2021, 2023, 2025 | 3 | 3 | B (3) |
| Koorts bij pneumonie (sens/spec) | 118 | 2015, 2019, 2025 | 3 | 3 | B (3) |
| Levercirrose | 114 | 2021, 2023, jun26 | 3 | 3 | B (3) |
| Liesbreuk | 113 | 2022, 2023, jun26 | 3 | 3 | B (3) |
| Pneumothorax | 117 | 2019, 2022, 2025 | 3 | 3 | B (3) |
| Acuut abdomen, Alvarado | 112 | 2022, jun26-2 | 2 | 2 | C (1) |
| Longembolie (tachypnoe, beenzwelling) | 123 | 2023, jun26 | 2 | 2 | C (2) |
| Normaal palpabel (sigmoïd) | 115 | 2022, 2023 | 2 | 2 | C (2) |
| Appendiculair plastron | 124 | 2022 | 1 | 1 | C (1) |
| Denkmodellen (heuristisch) | 106 | jun26 | 1 | 1 | C (1) |
| Peritoneale prikkeling | 120 | 2023 | 1 | 1 | C (1) |

### 3e. Aantal Z2-items per examenmoment

| Moment | items | ANE | IZ | HK | SEM | casus |
|---|---:|---:|---:|---:|---:|---:|
| 2014 | 26 | 9 | 11 | 5 | 1 | 0 |
| 2015 | 36 | 12 | 11 | 9 | 4 | 0 |
| 2016 | 24 | 10 | 6 | 4 | 3 | 1 |
| 2017 | 26 | 10 | 8 | 8 | 0 | 0 |
| 2019 | 23 | 8 | 5 | 6 | 4 | 0 |
| 2021 | 23 | 6 | 6 | 5 | 6 | 0 |
| 2022 | 29 | 6 | 11 | 5 | 6 | 1 |
| 2023 | 33 | 6 | 10 | 6 | 10 | 1 |
| 2025 | 26 | 7 | 5 | 10 | 3 | 1 |
| jun26 | 27 | 10 | 9 | 1 | 6 | 1 |
| jun26-2 | 12 | 4 | 3 | 2 | 2 | 1 |
| aug26 | 4 | 1 | 1 | 1 | 0 | 1 |

Zonder de bereik-items 103, 104, 107, 108, 110 en 129. De oudere jaren hebben weinig semiologie omdat die vragen vooral in de bereik-items zitten.

---

## 4. Standaardhoofdvragen

De 25 Z2-hoofdvragen (Z2-12 is een minicasus en is bij LA + LAST gevoegd) als 24 roosters. "Als open vraag" = de momenten waarop het als hoofd- of open vraag kwam; "incl. verwant" telt ook de MKV, stellingen en korte vragen over hetzelfde onderwerp.

**Gewicht** (relatieve kans voor de examensimulatie) = momenten incl. verwant + aantal daarvan in 2025-2026 (recente momenten tellen dubbel). "Kans" = gewicht gedeeld door de som van de gewichten in dat onderdeel (ANE 63, IZ 51, HK 31). Trek per onderdeel één hoofdvraag met deze kansen.

| id | onderdeel | hoofdvraag | Z2 (hoofdvraag; verwant) | als open vraag | aantal open | momenten incl. verwant | gewicht | kans |
|---|---|---|---|---|---:|---:|---:|---:|
| `zt-hv-la-last` | ANE | LA-werkingsmechanisme + LAST | 2; 12, 20 | 2014, 2017, 2021, 2022, 2023, 2025, aug26 | **7** | 10 | 12 | 19 % |
| `zt-hv-spierverslappers` | ANE | Spierverslappers | 6; 14, 42, 46 | 2015, 2016, 2019 | 3 | 9 | 12 | 19 % |
| `zt-hv-asa-mallampati` | ANE | ASA, NYHA, Mallampati | 9; 16, 26, 36 | 2014 | 1 | 7 | 9 | 14 % |
| `zt-hv-nuchter` | ANE | Nuchterheid + aspiratie | 7; 38 | 2015, 2016, jun26-2 | 3 | 4 | 6 | 10 % |
| `zt-hv-pka` | ANE | pKa van LA | 3; 24, 27 | 2014, 2017, 2019 | 3 | 5 | 5 | 8 % |
| `zt-hv-pdph` | ANE | PDPH | 5; 22, 23 | 2016 | 1 | 5 | 5 | 8 % |
| `zt-hv-paza` | ANE | PAZA (3 aandachtspunten) | 8; 37 | jun26-2 | 1 | 2 | 4 | 6 % |
| `zt-hv-awareness-opiaten` | ANE | Awareness + opiaten | 10; 21, 25, 32 | 2017 | 1 | 4 | 4 | 6 % |
| `zt-hv-neuraxiaal` | ANE | Spinaal / epiduraal / CSE | 4 | 2015, 2016, 2019 | 3 | 3 | 3 | 5 % |
| `zt-hv-vier-comp` | ANE | Vier componenten + monitoring | 1; 41 | jun26 | 1 | 1 | 2 | 3 % |
| `zt-hv-epiduraal-hematoom` | ANE | Epiduraal hematoom | 11 | 2017 | 1 | 1 | 1 | 2 % |
| `zt-hv-shock` | IZ | Shock | 51; 55, 68, 78, 80 | 2014, 2015, 2017 | 3 | 11 | 14 | 27 % |
| `zt-hv-aki` | IZ | AKI (+ dialyse-indicaties) | 50; 53, 60, 72, 77 | 2023, aug26 | 2 | 10 | 13 | 25 % |
| `zt-hv-ards` | IZ | ARDS | 49; 75 | 2014, 2015, 2016, 2017, 2019, 2021, 2022, jun26-2 | **8** | 9 | 10 | 20 % |
| `zt-hv-sepsis` | IZ | Sepsis-3 + behandeling | 48; 54 | jun26 | 1 | 7 | 8 | 16 % |
| `zt-hv-hypovent-shunt` | IZ | Hypoventilatie + R-L-shunt | 52; 70, 71 | 2025 | 1 | 4 | 6 | 12 % |
| `zt-hv-5w` | HK | Postoperatieve koorts (5 W's) | 81 | 2014, 2016, 2025, jun26 | 4 | 4 | 6 | 19 % |
| `zt-hv-wondheling` | HK | Wondheling + 5 verwikkelingen | 88; 95 | 2014, 2015, 2016 | 3 | 5 | 6 | 19 % |
| `zt-hv-hk-infecties` | HK | 5 heelkundige infecties met ingreep | 82; 96, 97, 98 | 2015, 2021, 2023 | 3 | 4 | 5 | 16 % |
| `zt-hv-mis` | HK | Voordelen MIS | 85; 102 | aug26 | 1 | 3 | 4 | 13 % |
| `zt-hv-who` | HK | WHO-checklist + preoperatieve maatregelen | 86 | 2015, 2017, 2019 | 3 | 3 | 3 | 10 % |
| `zt-hv-wondtypes` | HK | Soorten wonden + wondzorg | 87 | 2015, 2017, 2022 | 3 | 3 | 3 | 10 % |
| `zt-hv-prothese` | HK | 5 protheseinfecties | 83 | jun26-2 | 1 | 1 | 2 | 6 % |
| `zt-hv-eventratie` | HK | Eventratie vs evisceratie | 84 | jun26-2 | 1 | 1 | 2 | 6 % |

**Opmerkingen voor de simulatie**

- ARDS (8) en LA + LAST (7) zijn de enige hoofdvragen die bijna elk jaar terugkwamen. OPDRACHT noemde "± 8×" voor beide; Z2 geeft exact **8** (ARDS) en **7** (LA + LAST, met de herexamenvraag van augustus 2026 erbij).
- Shock en AKI scoren hoog op gewicht door de vele verwante MKV, niet doordat ze vaak de hoofdvraag waren (3 en 2 keer).
- Wondtypes (`zt-hv-wondtypes`) steunt op leerstof die niet meer op de dia's staat (Z3, H8-aanvulling). Overweeg het gewicht te halveren of te markeren als "oude leerstof".
- Semiologie heeft geen hoofdvraag.

---

## 5. Wat de casus vraagt, per prof

Telling over de 6 casusnummers Z2-125 tot 130 (125 = juni 2026 met de varianten 2022 en 2025; 126 = jun26-2; 127 = aug26; 128 = 2023; 129 = oudere casussen 2015-2021; 130 = 2016).

### 5a. Anesthesie (Rex)

| Vraag | casussen | Z2 | momenten |
|---|---:|---|---|
| Medicatie stoppen of doorgeven (+ aantal dagen, stressdosis, reden) | **5 van 6** | 125, 126, 127, 128, 129 | 2022, 2023, 2025, jun26, jun26-2, aug26 + 2015-2021 |
| ASA-klasse (+ E) | 3 | 125, 128, 129 | 2022, 2023, 2025, jun26 + 2015-2021 |
| Anesthesieplan / techniek (LRA of algemeen, crush, inductiemiddel) | 3 | 125, 128, 129 | idem |
| Postoperatieve pijnstilling (PCEA vs PCIA, multimodaal, metamizol, NSAID bij één nier) | 3 | 125, 127, 129 | 2022, 2025, jun26, aug26 + 2015-2021 |
| Preoperatieve onderzoeken en labo (uitstel voor RX/echo?) | 2 | 125, 128 | 2022, 2023, 2025, jun26 |
| Nuchterheid / aspiratierisico | 2 | 125, 126 | 2022, 2025, jun26, jun26-2 |
| PONV (Apfel, 2 klassen profylaxe, combineren?) | 1 | 126 | jun26-2 |
| Delier: welk middel vermijden | 1 | 126 | jun26-2 |

H14 bevestigt het patroon: casus 1 en 2 van het klinisch college vragen ASA, onderzoeken, medicatie doorgeven/stoppen, anesthesieplan en postoperatieve complicaties; casus 1 ook PONV, pijnstilling en ontslag.

### 5b. Intensieve geneeskunde (Gunst)

| Vraag | casussen | Z2 | momenten |
|---|---:|---|---|
| Shock herkennen: diagnose naar waarschijnlijkheid + wat binnen het uur | **4 van 6** | 125, 126, 128, 129 | 2022, 2023, 2025, jun26, jun26-2 + 2015-2021 |
| Zuur-basestoornis (metabole acidose met verhoogde anion gap, compensatie) | 3 | 125, 126, 128 | 2022, 2023, 2025, jun26, jun26-2 |
| Na⁺ en K⁺ beoordelen (K⁺ 5,3 bij acidose; hemolyse) | 3 | 125, 126, 128 | idem |
| ARDS / respiratoir falen in de casus | 2 | 127, 129 | aug26 + 2015-2021 |
| Delier (diagnose, te vermijden middelen, risicofactor) | 1 | 127 | aug26 |
| AKI na de shock | 1 | 125 | 2022, 2025, jun26 |

Het type shock in de casussen: septische shock (pneumonie of abdominaal) in 125, 126, 128, 129; obstructieve shock door longembolie in 127 (heelkundedeel).

### 5c. Heelkunde (Wolthuis)

| Vraag | casussen | Z2 | momenten |
|---|---:|---|---|
| Ileus (paralytisch of mechanisch): herkennen, diagnostiek, behandeling | **5 van 6** | 125, 126, 127, 128, 129 | 2022, 2023, 2025, jun26, jun26-2, aug26 + 2015-2021 |
| DVT (gezwollen been) | 2 | 125, 126 | 2022, 2025, jun26, jun26-2 |
| Wondinfectie / abces | 2 | 125, 129 | 2022, 2025, jun26 + 2015-2021 |
| Mesenteriale ischemie, compartimentsyndroom | 1 elk | 125 | 2022, 2025, jun26 |
| Longembolie met obstructieve shock | 1 | 127 | aug26 |
| Acute arteriële ischemie na bypass | 1 | 128 | 2023 |
| Pneumothorax, eventratie, necrotiserende infectie | 1 elk | 129 | 2015-2021 |
| Urineretentie | 1 | 130 | 2016 |

**Vaste opbouw van een casus**: oudere patiënt met cardiovasculaire voorgeschiedenis en antistolling of antiplaatjesmiddelen (NOAC in 125 en 128, aspirine in 125-128, clopidogrel in 126 en 129), een labo met **pH ± 7,2, lage HCO₃⁻, lage pCO₂, lactaat ± 10, K⁺ 5,3 of 4,9, Na⁺ 140-142**, en een verloop over dagen: dag 3 been (DVT, ischemie), dag 5-7 ileus, dag 14 pneumonie met septische shock.

---

## 6. Herhaalde MKV- en stellingklassiekers

| Klassieker | Z2 | momenten | jaren | aantal |
|---|---|---|---:|---:|
| Tetanusprofylaxe per wonde en vaccinatiestatus | 94 | 2014, 2015, 2016, 2017, 2019, 2021, 2022, 2023 | 8 | 8 |
| Onderhoudsinfuus 4-2-1 (75 kg = 115 ml/u) | 18 | 2015, 2019, 2021, 2022, 2023, 2025 | 6 | 6 |
| Hechtmateriaal (nylon hoort niet in het rijtje) | 91 | 2015, 2017, 2019, 2021, 2022, 2023 | 6 | 6 |
| Antiseptica (polyvidonjodium, HAC) | 92, 93 | 2015, 2017, 2019, 2021, 2023, 2025 | 6 | 6 |
| **Plasma-expansie per vloeistof** (Plasmalyte ± 250 ml, glucose 5 % ± 83 ml, albumine 5 % ± 1 l) | 64, 65, 66 | 2022, 2023, 2025, jun26, jun26-2 | 4 | 5 |
| waarvan "1 l Plasmalyte → 250 ml" letterlijk | 64 | 2022, 2025, jun26 | 3 | 3 |
| Murphy (cholecystitis) | 109 | 2014, 2016, 2021, 2023, jun26 | 5 | 5 |
| DVT vs arterieel (Buerger, oedeem) | 119 | 2015, 2016, 2019, 2021, 2022 | 5 | 5 |
| **Hartdebiet bij septische shock soms laag** (+ "shock kan laag debiet hebben") | 68, 78 | 2022, 2023, 2025, jun26 | 4 | 4 |
| Succinylcholine is depolariserend | 14 | 2021, 2022, 2023, 2025 | 4 | 4 |
| Apfel / PONV-risico | 15, 47 | 2021, 2022, 2023, 2025 | 4 | 4 |
| Mallampati-klasse | 16 | 2021, 2022, 2023, 2025 | 4 | 4 |
| PDPH-stellingen | 22, 23 | 2014, 2015, 2017, 2019 | 4 | 4 |
| pKa-stellingen | 24 | 2014, 2015, 2016, 2017 | 4 | 4 |
| Viscerale pijn / mesenteriale ischemie | 111 | 2021, 2023, jun26, jun26-2 | 3 | 4 |
| **Refeeding: glucagon is de foute stelling** | 69 | 2022, 2023, jun26 | 3 | 3 |
| Welke stelling klopt: glucose 5 %, osmolaliteit, zetmeel, NaCl 0,9 % | 67 | 2022, 2023, jun26 | 3 | 3 |
| O₂ helpt niet bij extrapulmonale R-L-shunt | 70 | 2022, 2023, jun26 | 3 | 3 |
| Propofol GABA vs ketamine NMDA | 17 | 2021, 2022, 2025 | 3 | 3 |
| Transplantatiepioniers (Halsted/Billroth hoort niet) | 89 | 2019, 2023, 2025 | 3 | 3 |
| Liesbreuk: harde massa past niet | 113 | 2022, 2023, jun26 | 3 | 3 |
| Cirrose: palpabele onregelmatige lever past niet | 114 | 2021, 2023, jun26 | 3 | 3 |
| Pneumothorax: dofheid past niet | 117 | 2019, 2022, 2025 | 3 | 3 |
| Koorts bij pneumonie: hoge sens, lage spec | 118 | 2015, 2019, 2025 | 3 | 3 |
| Colontumor met levermetastasen | 116 | 2021, 2023, 2025 | 3 | 3 |
| O neg ongekruisd / AB-plasma | 62, 76 | 2022, 2023, 2025 | 3 | 3 |
| Sneller ademen bij V/Q-mismatch: PaCO₂ daalt, PaO₂ niet | 71 | 2023, jun26 | 2 | 2 |
| Geen indicatie voor dialyse (opiaatintoxicatie) | 72 | 2022, jun26 | 2 | 2 |
| Longembolie bij beenzwelling | 123 | 2023, jun26 | 2 | 2 |
| Eerst de luchtweg | 74 | 2022, 2023 | 2 | 2 |
| **Courvoisier** | 108 | bereik 2014-2026, "bijna elk jaar" | 0+ | studiegids 7 jaren |
| Maagperforatie, Rovsing/McBurney | 110 | bereik 2014-2026 | 0+ | studiegids 5 jaren |

Het blok IZ-MKV van 2022, 2023 en juni 2026 (Z2-64, 67, 68, 69, 70) is telkens grotendeels **hetzelfde**: wie die vijf kent, had in 2022, 2023 en juni 2026 telkens een groot deel van de IZ-MKV goed.

---

## 7. Valkuilen en rode draden

### 7a. De drie rode draden (H0, prof. in elke les en casus)

1. **Causaal én supportief** behandelen (sepsis, ARDS, shock, longembolie: Z2-48, 49, 51, 127).
2. **Shock herkennen**, ook als de patiënt het niet zegt: koude klamme huid, capillaire refill, lactaat, oligurie; vroege septische shock is warm (Z2-121).
3. **Keuzes verantwoorden** met voor- en nadelen bij deze patiënt (anesthesietechniek, medicatie, onderzoeken; Z2-125, 128, 129).

### 7b. Valkuilen uit Z2 (met nummer)

| Valkuil | Juist | Z2 |
|---|---|---|
| pKa-richting | lagere pKa (dichter bij 7,4) → meer basisch → **sneller** begin | 3, 24 |
| Welke vorm passeert, welke blokkeert | **basische** vorm door de membraan, **geïoniseerde** blokkeert het kanaal van binnen | 24 |
| Potentie vs duur | vetoplosbaarheid = potentie, eiwitbinding = duur | 27 |
| PDPH-houding | erger **rechtop**, beter liggend; na elke durapunctie; bloodpatch 15-25 ml **autoloog** | 22, 23 |
| MAC | **50 %**, niet 75 of 90 % | 13 |
| Succinylcholine | enige **depolariserende** | 14 |
| Diafragma | verslapt **laatst**, herstelt **eerst** (reconstructie stond omgekeerd) | 42 |
| Fentanyl / sufentanil | fentanyl ± 100x morfine; sufentanil sterkst, niet snelst | 25 |
| CSHT | remifentanil kortste en constant | 21 |
| LAST | CZS-tekens eerst; antidotum lipidenemulsie 20 % | 2, 20 |
| MH | volatiele middelen + succinylcholine zijn triggers; TIVA is net veilig | 19 |
| Opioïden peroperatief | voor **analgesie**, niet voor sedatie | 41 |
| ASA in casus | de fractuur/ingreep telt niet mee, wel de comorbiditeit; + E | 125, 128 |
| 4-2-1 vs 30 ml/kg/d | Rex-stelling 4-2-1 (115 ml/u voor 75 kg); Gunst rekent ± 30 ml/kg/dag | 18 |
| Lee-index | leeftijd zit er **niet** in | 44 |
| Chung-score | ontslag naar huis, niet naar ICU | 37 |
| ARDS-definitie | P/F ≤ 300 bij PEEP ≥ 5, **geen** saturatiegrens | 75 |
| Shock en SvO₂ | normale/hoge SvO₂ kan bij distributieve shock; septische shock kan laag debiet hebben | 68, 78 |
| Refeeding | via **insuline**, niet glucagon | 69 |
| O₂ en shunt | extrapulmonale shunt: O₂ helpt niet; V/Q: sneller ademen verlaagt enkel PaCO₂ | 70, 71 |
| Dialyse-indicaties | opiaatintoxicatie, hypokaliëmie, anemie zijn **geen** indicatie | 72 |
| SIADH | euvolemisch | 73 |
| K⁺ 5,3 in casus | acidose-shift, weefselschade, nier, of hemolytisch staal | 125, 126 |
| Glucose 5 % | vrij water, slechte expander (± 83 ml) | 65, 67 |
| Sinus vs fistel | sinus = blind traject naar huid (vreemd voorwerp); fistel = twee holten | 98, 104 |
| Flegmone | is **geen** lokale (afgelijnde) infectie | 97 |
| Gangreen vs vaatprothese | extra-anatomische bypass = behandeling geïnfecteerde vaatprothese | 96 |
| Peritonitis | appendicitis met perforatie = **secundair**; primair = SBP bij cirrose | 104 |
| Eventratie vs evisceratie | laat, huid intact, electief vs acuut, alle lagen, urgentie | 84 |
| Per secundam | sutureren hoort er niet bij | 95 |
| DVT | is **geen** vasculaire urgentie | 99 |
| Courvoisier vs Murphy | pijnloze palpabele galblaas + icterus = maligne; Murphy past niet | 108, 109 |
| Maagperforatie | patiënt ligt **stil**; bewegingsdrang past niet | 110 |
| Pneumothorax | hypersonoor, dus "dofheid" past niet | 117 |
| Cirrose | lever schrompelt, meestal niet palpabel | 114 |
| Liesbreuk | zacht en reponeerbaar; "harde massa" past niet | 113 |
| Mesenteriale ischemie | pijn buiten proportie met een soepele buik | 111 |
| Peritoneale prikkeling | **onwillekeurig** spierverzet, niet actief | 120 |
| Septische shock begin | warm en rood, niet bleek en klam | 121 |
| Normaal palpabel | sigmoïd, nooit de milt | 115 |

---

## 8. Onzekere antwoorden (markeer `teControleren`)

| Z2 | Wat onzeker is |
|---|---|
| 18 | 4-2-1-regel staat niet op de dia's; Gunst rekent anders (30 ml/kg/dag). Kijk welke prof vraagt. |
| 26 | "ASA 3 urgent 10 % mortaliteit": antwoord is een aanvulling ("te ongenuanceerd, beoordeel als fout"). |
| 37 | "Eten en drinken noodzakelijk voor ontslag" als fout beoordeeld; Aldrete ≥ 9 (Rex) vs "8 of meer" (Van de Velde, Z3). |
| 42 | Reconstructie stelde het omgekeerde; antwoord volgt het mechanisme. |
| 77 | AKI "dag 1 en dag 2" volgens H10; studenten twijfelden ("enkel dag 2"). |
| 80 | Onvolledig gereconstrueerd; "waarschijnlijk PaO₂". |
| 93 | "Waarschijnlijk chloorhexidine-oplossing"; studenten hadden het niet gezien. |
| 94 | Tetanustabel volgt de oude examenantwoorden; controleer met de Hoge Gezondheidsraad (Z3). |
| 99 | Deeldisciplines: urologie is een apart specialisme; volg H5. |
| 104 | Primaire peritonitis: studenten twijfelden over appendicitis (antwoord: secundair). |
| 112 | Volgende stap bij de 24-jarige vrouw hangt af van de opties (CT). |
| 116 | Reconstructie en discussie onzeker (klier van Virchow). |
| 122 | Antwoord "afhankelijk van de opties". |
| 125 | HCO₃⁻ 20 of 12 en pCO₂ 33 of 29 naargelang de variant; welk deel uit welk jaar komt, is niet gescheiden. |
| 128 | ASA 3 of ASA 4 (beide verdedigbaar met argumentatie). |
| 129 | Bundel van meerdere oudere casussen zonder exact jaar. |

Leerstof die niet meer op de dia's van 2026-2027 staat (Z3): hechtmateriaal, antiseptica, tetanus, wondtypes, brandwondgraden, 4-2-1-regel, NYHA. In de studiegids staan ze als "niet meer in de leerstof" (behalve NYHA, dat onder ASA hangt). Ze hebben veel Z2-momenten (hechtmateriaal 6, antiseptica 6, tetanus 8, 4-2-1 6, wondtypes 3, brandwonden 4), maar in 2025 kwamen enkel antiseptica (Z2-93), 4-2-1 (Z2-18) en brandwonden (Z2-101) nog voor, en in 2026 geen enkele.

---

## 9. Studiegids: niveaus A tot D (berekend)

`compute.py` op 544 vragen, 10 academiejaren, peiljaar 2025-26: **A 24, B 45, C 108, D 53**. Recyclage in de vijf recentste eerste zittijden per partim: semiologie 35 % letterlijk + 35 % concept, anesthesie 28 + 48, intensieve 26 + 45, heelkunde 18 + 54.

**A-concepten (24)**: preoperatieve technische onderzoeken (9 jaren); ASA in casus (8); succinylcholine/spierverslappers (6); onderhoudsinfuus 4-2-1 (6); Apfel (5); Mallampati (5); anesthesietechniek in casus (5); postoperatief pijnbeleid (5); medicatie stoppen/doorgeven (5); LA + LAST (5); tetanusprofylaxe (8); antiseptica (6); hechtdraad (6); fistel vs sinus (5); wondheling per primam/secundam/tertiam (5); postoperatieve ileus herkennen (5); ARDS (9); postoperatieve shock: aanpak (6); dialyse-indicaties (5); postoperatieve shock: DD (5); Courvoisier (7); abdominale regio's (5); maagperforatie (5); Murphy (5).

**D (nooit gevraagd, wel in H1-H14; 53)**, de belangrijkste: hypothermie (H4), WHO-ladder en paracetamol (H4), CAM (H4), esters vs amides, additieven, contra-indicaties neuraxiaal (H3), TIVA vs inhalatie (H2), informed consent (H5), toegangswegen en conversie (H6), wondclassificatie en SSI-preventie (H7-H8), acute maagdilatatie, decubitus (H8), NIV of intubatie, P-SILI (H11), DO₂, SOFA, Frank-Starling (H12), enteraal vs parenteraal, hypo- en hypernatriëmie, metabole alkalose, compensatieformules (H13), Fournier, syncope, rectaal toucher (H9). Volledige lijst: `recyclage/out/studielijst_anes.md`.

---

## 10. Tips voor de oefensite

Volgorde naar opbrengst, op basis van de tellingen hierboven:

1. **Hoofdvragen-trainer** (30 % van elk onderdeel = 90 punten samen met de casus): roosters voor de 24 `zt-hv-*`. Begin met ARDS (8x open) en LA + LAST (7x), dan 5 W's (4x), daarna shock, AKI, sepsis (hoog gewicht door verwante MKV). Toon bij elke hoofdvraag de momenten uit sectie 4.
2. **Casussimulator** met de vaste blokken uit sectie 5: medicatiebeleid (5/6), ileus (5/6), shock + binnen het uur (4/6), bloedgas + anion gap + Na/K (3/6), ASA (3/6), anesthesieplan en pijn (3/6). Gebruik het standaardlabo (pH 7,2, lactaat 10, K⁺ 5,3) als sjabloon voor varianten.
3. **"Wat past niet"-MKV**: 28 van de 65 MKV in Z2 hebben die vorm; vooral semiologie en heelkunde. Maak varianten waarin telkens één teken van een ander beeld komt (Courvoisier/Murphy, perforatie/koliek, pneumothorax/effusie, DVT/arterieel).
4. **Rekentrainer**: plasma-expansie (5 momenten), 4-2-1 (6), Apfel (4), creatininereeks AKI, anion gap, P/F → ernst ARDS. Klein in aantal, maar elk jaar minstens één.
5. **Stellingen juist/fout met verbetering** voor ANE (oude stijl, preset "Oude stijl"): Z2-13 tot 35, vooral 14, 15, 16, 17, 18 (elk 3-4 momenten sinds 2021).
6. **Het IZ-MKV-blok** Z2-64, 67, 68, 69, 70 als vaste reeks: kwam in 2022, 2023 en juni 2026 grotendeels letterlijk terug.
7. **Medicatiebeleid-drill**: ACE-i stoppen, aspirine doorgeven, clopidogrel 5-7 d, NOAC volgens nierfunctie, cortisone + stressdosis, insuline aanpassen (Z2-125 tot 129).
8. Lage prioriteit: geschiedenis (7 momenten, maar niets in 2026), hechtmateriaal, antiseptica, tetanus (veel momenten, maar niet meer op de dia's): als "oude leerstof" markeren, niet weglaten.

---

## Te controleren

- **Jaartallen Z2 vs academiejaren**: Z2 noteert "2025", de studiegids "2024-2025"; ik heb ze niet gelijkgesteld. Als "2025" in Z2 het examen van juni 2025 is, is het dezelfde zitting.
- **Bereik-items** Z2-103, 104, 107, 108, 110, 129: exacte jaren onbekend; de site kan de studiegidsjaren tonen.
- **Casustelling**: gebeurt per casusnummer. Z2-125 bundelt drie momenten en Z2-129 meerdere oudere casussen; per moment kan het aantal deelvragen dus anders zijn.
- **Heelkunde-MKV juni 2026**: in Z2 staan er geen; onduidelijk of ze er niet waren of niet gereconstrueerd zijn.
- **Gewichtsformule** (sectie 4) is een voorstel, geen gegeven uit de bronnen.
