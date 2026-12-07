# Opdracht: maak Psychologie voor artsen een eigen vak in de trainer: de ultieme leer- en oefenomgeving voor het psychologie-examen

Je werkt verder aan mijn webapp `anatomie-trainer/` (live: https://mohamad3088.github.io/anatomie-trainer/). Lees eerst `CLAUDE.md`, `PROGRESS.md`, `OVERDRACHT.md`, `EXAMENANALYSE.md`, `EXAMENANALYSE_CELBIOLOGIE.md` en `EXAMENANALYSE_HISTOLOGIE.md`, en bekijk hoe `src/vakken/celbiologie/` (generatoren, waarheid in code) en `src/vakken/biochemie/` (Lezen, stellingen) gebouwd zijn. Die twee zijn het model voor dit vak.

## Waarom
Psychologie wordt anders geleerd en anders bevraagd dan de andere vakken. Het examen benoemt geen structuren en rekent nauwelijks. Bijna elke vraag is een **kort scenario (vignette)**, waarin je het juiste **begrip of mechanisme moet herkennen** tussen verwarbare alternatieven. Daarnaast komen 2×2-mechanismen voor (de pijnpoort!), "wat klopt niet?", kleine berekeningen (therapietrouw, placebogroepen) en het lezen van een onderzoekstabel (OR/HR met betrouwbaarheidsinterval, *adjusted*). De app moet dus vooral **herkennen en onderscheiden** trainen. Hij moet ook een plek zijn om **te leren**: de samenvatting lezen, zoals bij biochemie.

## Het belangrijkste: veel nieuwe vragen, niet alleen de oude
De oude examenvragen van de Drive zijn maar een deel. **Ik wil dat jij per hoofdstuk zelf examenvragen maakt, in de stijl van het echte examen, en zoveel dat ik er weken mee kan oefenen zonder steeds dezelfde vragen te krijgen.** Concreet:
- Per hoofdstuk (PS1–PS10) een **grote bank met eigen vragen**. Mik op minstens **60 handgeschreven vignettes/stellingenvragen per hoofdstuk**, plus **generatoren met sjablonen** die per begrip honderden varianten maken. Varieer de context: andere patiënten, leeftijden, situaties (ziekenhuis, huisarts, school, sport, werk), andere formuleringen, andere afleiders. Totaal doel: **minstens 3000 verschillende vraagvarianten** over het hele vak, en per hoofdstuk minstens **200**.
- **Geen herhaling**: houd bij welke varianten ik al zag (zoals `cel:gezien`, hier `psy:gezien`). Kies altijd eerst ongeziene varianten. Hussel de optievolgorde, en wissel bij een herhaalde kaart de vignette en de afleiders. Een kaart (een begrip of vaardigheid in FSRS) is dus niet één vaste vraag, maar een pool van varianten.
- **Examenstijl**: meerkeuze met 4 opties, 1 juist, plausibele afleiders uit **dezelfde verwarbare familie**. Geen opsomvragen ("je moet niets kunnen opsommen, wel herkennen", zei de prof). Ook "wat klopt niet", twee-stellingenvragen en tabel- of grafiekvragen met een tabel die je nog niet zag.
- Elke vraag heeft een **uitleg**: waarom het juiste antwoord juist is, en **waarom elke foute optie fout is** (welk onderscheidend kenmerk ontbreekt), met een `bron` naar de samenvatting.
- **Verzin geen leerstof**: de vragen schrijf je zelf, maar elk feit, begrip en elke definitie komt uit de samenvatting, de dia's of de transcripties en heeft een `bron`. De waarheid zit in data/code, nooit in een taalmodel op het moment zelf.
- Maak een rapport `bronnen/psychologie/vragenbank.md` met per hoofdstuk het aantal handgeschreven vragen, generatoren, unieke varianten en de verdeling over vraagtypes. Voeg een test toe die per hoofdstuk 200 trekkingen doet en controleert dat minstens 90% verschillende stammen oplevert.

## Bronnen
- **Samenvatting (hoofdbron)**: `../psychologie voor artsen/samenvatting_bron/`:
  - `md/H00–H11.md`: volledige tekst met *(les)*, *!! Let op*, *!! Ezelsbruggetje* en "Bron: …";
  - `fig/`: de figuren;
  - `LEESMIJ.md`: overzicht van hoofdstukken en gaten;
  - `EXAMENNOTITIES.md`: mijn eerste examenanalyse (vorm, vraagtypes, klassiekers, verwarbare families, volgordes; gebruik die als vertrekpunt);
  - de pdf.

  Hoofdstukken: H01 Wat is psychologie, H02 Ontwikkeling, H03 Emoties, H04 Geheugen, H05 Leren, H06 Preventie, H07 Roken, H08 Stress, H09 Symptoomperceptie, H10 Deel III Vandenberghe (therapietrouw, kracht van de psyche, pijn, placebo, communicatie). H00 is de inleiding, H11 de grote lijn en de oefenvragen.
- **Dia's**: `../Toledo/Psychologie voor artsen_ hoorcolleges/`. Deel I, Deel II en `Deel III (prof. Joris Vandenberghe)/`, met daarin de ppt *deel 1 2 3 def*, het bordschema van de vierarmige studie en beide sets **voorbeeldexamenvragen** van Toledo (Van Diest deel I–II 2627, Vandenberghe met antwoorden).
- **Transcripties**: `../Lesopnames Toledo/Psychologie/Transcripten/*.txt` (Whisper; vaktermen kunnen fout gehoord zijn). Wat in de les gezegd werd, is examenstof.
- **Oude examens (Drive)**: https://drive.google.com/drive/folders/1dcue8STWbCu-H_tEGdtfNwYNwNo57ulY
  - Download alles naar `bronnen/psychologie/drive/` (gitignored). Dat zijn de reconstructies 2023-24, 2024-25 en 2025-26 (docx), "Oude examenvragen PSYCHO (2014-2023).pdf" (oud curriculum, juiste antwoord geel), de Google Doc "RECONSTRUCTIES Psychologie" (al als tekst in `bronnen/psychologie/drive/RECONSTRUCTIES Psychologie.txt`) en de mappen "Cursussen" en "Examens + discussie".
  - Lukt downloaden niet: lees de Google Doc via `/mobilebasic`, of vraag het mij.
  - Als ik moet inloggen, doe ik dat zelf. Vraag nooit mijn wachtwoord en omzeil geen beveiliging.

## Harde regels
- Werk alleen in `anatomie-trainer/`. Anatomie, histologie, biochemie en celbio mogen niet breken (inhoud, kaart-id's, voortgang). De regressietests blijven slagen.
- Twijfel → `teControleren: true` en opnemen in `TE_CONTROLEREN.md`.
- Volg wat de proffen zeiden over de leerstof (staat in de samenvatting): wat "niet te kennen" is (bv. namen van studies of genen die hij expliciet uitsloot), ondervraag je niet als feit.
- **Oud curriculum** (vóór 2023): neem enkel vragen op die binnen de huidige leerstof vallen. Zet ze in een **aparte set "oud curriculum"**, standaard **uit** in sessies en proefexamens, met een schakelaar.
- **Examenfoto's en ruwe reconstructies gaan nooit online.** Figuren in vragen maak je zelf als SVG (zoals `ui/Visueel.tsx` bij celbio). Dia-uitsneden uit `fig/` pas publiceren na mijn expliciete toestemming (vraag het vóór de eerste push).
- Interface in het Nederlands. Na elke fase moeten `npm run lint`, `npm test`, `npm run build` en `npm run validate` slagen. Bekijk de schermen zelf op computer- en gsm-formaat.

## Architectuur
- Nieuw vak **Psychologie** naast de andere:
  - map `src/vakken/psychologie/`, routes `/psy`, wisselaar "Psy";
  - kaart-id's `ps:gen:*` (generator), `ps:vig:*` (handgeschreven vignette), `ps:ex:*` (oude examenvraag), `ps:stel:*` (stelling);
  - hoofdstukken `PS1–PS10` (= H01–H10);
  - instellingen in `kv` onder `psy:*`, figuren in `public/figs-psy/`;
  - registreren in `src/lib/vakken.ts`.
- Dezelfde gedeelde kern: Dexie-schema ongewijzigd, FSRS, `VraagRunner`, planning, giscorrectie.
- `inhoud/samenvatting.json` uit de md-bestanden, met een script in `scripts/psy/`.

## Fase 0 — Examenanalyse en plan (eerst, kort)
- Analyseer alle vragen van de Drive plus de Toledo-voorbeeldvragen en schrijf `EXAMENANALYSE_PSYCHOLOGIE.md`: per zitting het aantal vragen en de verdeling over de 3 delen, de vraagtypes, de onderwerpen per hoofdstuk, de **klassiekers** en de valkuilen.
- Vul `EXAMENNOTITIES.md` aan en verbeter het waar nodig.
- **Examenvorm 2026-27**: 30 MK met giscorrectie, **20 Van Diest (H01–H09) en 10 Vandenberghe (H10)**. Maak dat de standaard, met een optie voor 50 vragen in de oude vorm.
- Zet daarna in `PROGRESS.md` het plan, het datamodel en een **voorbeeld van 10 vragen** (verschillende types en hoofdstukken), en **toon me dat voor je de bank bouwt**.

## Fase 1 — Begrippen en families (de kern)
- `data/begrippen/*.ts`: per hoofdstuk de begrippen met definitie, **onderscheidende kenmerken**, typische signalen in een vignette, voorbeelden, `lijktOp` (verwarbare begrippen) en `bron`.
- `data/families.ts`: **families van verwarbare begrippen**, met per familie de dimensies die ze onderscheiden. Voorbeelden:
  - operant leren: toevoegen/wegnemen × gedrag ↑/↓;
  - herval na uitdoving: tijd/context/US;
  - Erikson, Piaget, gehechtheid;
  - TTM-stadia;
  - preventie: primair/secundair/tertiair × universeel/selectief/geïndiceerd;
  - coping;
  - de zonden van het geheugen; interferentie;
  - stressmodellen;
  - placebo-componenten;
  - de gesprekken met een kwade, een angstige of een patiënt in crisis;
  - denkfouten;
  - scholen en therapieën.
- `data/mechanismen.ts`: de 2×2-mechanismen, met de waarheid in code:
  - **pijnpoort** (arousal × valentie → dalende remming, poort open/dicht, hyperpolarisatie/relatieve depolarisatie, lateraal/mediaal);
  - Henry;
  - Karasek;
  - EPPM;
  - acute vs chronische stress (pijn, immuniteit);
  - SAM/HPA.

## Fase 2 — Generatoren (zoals celbio: `(rng, moeilijkheid) => Opgave`, 4 opties, `waarom` per foute optie)
1. **Vignette → begrip**: sjablonen met slots (persoon, leeftijd, setting, gedrag, gevolg) per begrip. De afleiders komen uit dezelfde familie, eerst uit mijn persoonlijke verwarringen. Moeilijkheid stuur je via subtielere signalen en dichter verwante afleiders.
2. **Omgekeerd**: begrip → welk scenario past erbij.
3. **Mechanismerooster**: situatie → combinatie van kenmerken (de pijnpoortklassieker in eindeloze varianten).
4. **Stellingenmachine**: feiten als atomen met de waarheid in code (`data/stellingen/*.ts`). Vormen: "welke klopt niet", "welke klopt", twee stellingen (1/2/beide/geen). Foute stellingen maak je met gerichte verwisselingen die op de echte valkuilen lijken.
5. **Rekenen**: therapietrouw (dose-frequency vs dose-interval, met willekeurige schema's) en placebo met 3–4 groepen (wachtlijst/opvolging/placebo/actief: welk deel is IFM, placebo enge zin, context…).
6. **Onderzoek lezen**: synthetische tabellen (OR/RR/HR met BI, *adjusted*/*unadjusted*, univariaat/multivariaat, richting), design (case-control, prospectief, cross-sectioneel → state/trait), OV/AV, validiteitsfouten, correlationeel vs causaal.
7. **Volgordes**: symptoomperceptie-keten, TTM, Lazarus, GAS, lapse→relapse, planningsmodel Kok (+ "welke stap vergeten?"), Calgary-Cambridge, slechtnieuwsgesprek.

## Fase 3 — Handgeschreven vragenbank per hoofdstuk
Schrijf per hoofdstuk de vignettes en stellingen (zie "Het belangrijkste" bovenaan), verdeeld naar het gewicht van het hoofdstuk en de examenanalyse. Leg extra veel varianten op de klassiekers. Werk hoofdstuk per hoofdstuk en controleer elke vraag tegen de samenvatting.

## Fase 4 — Oude-examenbank
- Alle vragen van de Drive binnen de leerstof, in eigen woorden: met het juiste antwoord, `waarom` per foute optie, `sectie`, `zittingen` en een filter "klassieker".
- Onzekere antwoorden markeer je. Ontbrekende opties vul je aan en markeer je als aangevuld.
- Oud curriculum apart (zie regels).

## Fase 5 — Leren
- **Lezen**: de samenvatting per hoofdstuk met figuren, zoeken en notities. De markeringen *(les)*, *!! Let op* en *!! Ezelsbruggetje* moeten duidelijk zichtbaar zijn. Na elke sectie een knop "oefen dit stuk".
- **Begrippenkaart per familie**: de verwarbare begrippen naast elkaar, met de onderscheidende kenmerken in een tabel.
- **De grote lijn** (H11) als aparte pagina.

## Fase 6 — Sessie, oefenen, proefexamen, rapport
- **Dagelijkse sessie**: FSRS, geïnterleaved over vraagtypes, met **extra vragen uit de families waarin ik het vaakst verwar**.
- **Oefenen** met filters: hoofdstuk, deel (I/II/III), vraagtype, klassiekers, oude examens, oud curriculum.
- **Examenplanning** naar mijn examendatum.
- **Proefexamen**: 30 MK (20 Van Diest + 10 Vandenberghe; optie 50) met giscorrectie (juist +1, fout −1/3, blanco 0). Klassiekers wegen zwaarder, het aandeel oude vragen is instelbaar en er is geen feedback tijdens het examen. Daarna een rapport met uitleg en bron.
- **Rapport**:
  - een **verwarringsmatrix per familie** ("je noemt renewal 4× spontaan herstel");
  - de valkuilen die blijven terugkomen;
  - score per hoofdstuk en per deel;
  - een voorspelling;
  - hoeveel van de bank ik al gezien heb.

## Werkwijze
- Eerst Fase 0 + plan + datamodel + 10 voorbeeldvragen, en wacht op mijn akkoord. Daarna de fases in volgorde.
- Na elke fase: een korte samenvatting in het Nederlands, en een update van `PROGRESS.md` en `CLAUDE.md` (sectie Psychologie, zoals bij celbio en histologie).
- Kleine keuzes beslis je zelf (noteer ze in `PROGRESS.md`). Grote keuzes of iets met publicatie vraag je.
- Bekende gaten in de bronnen: H06/H07 hebben alleen dia's, en H10 deel 5 (denkfouten, de psychologie van de arts) volgt na de les van 8/12. Bouw het zo dat ik die later makkelijk kan aanvullen.
