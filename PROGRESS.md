# Voortgang

Zie ook `CLAUDE.md` (architectuur) en `TE_CONTROLEREN.md`.

## Plan
1. Fase 1 — project + extractie + inhoud H8
2. Fase 2 — FSRS, vraaggenerator, antwoordcontrole, dagelijkse sessie
3. Fase 3 — labeleditor + inhoudsoverzicht
4. Fase 4 — examensimulatie + rapport
5. Fase 5 — overige vraagtypes + examenplanning
6. Fase 6 — H1–H7 en histologie

## Status
Alle fasen (1–6) afgerond. Inhoud: H1–H8 anatomie + Hist1, Hist3–Hist9 histologie (±1890 kaarten).
Gecontroleerd: `npm run validate`, `npm test` (41), `tsc`, `lint`, `build` slagen; alle schermen laden in de browser.

### Examenstijl (na vergelijking met oude examens, zie `EXAMENANALYSE.md`)
Nieuwe vraagtypes `serie`, `bespreek`, `stelling`, `beschrijving` (kaarten met `fsrs: false`, alleen in Oefenen/Examen). Examensimulatie met preset “Zoals het echte examen”. Territoriale/interterritoriale matrix toegevoegd (Hist6).

### Bekende beperkingen / nog te doen door jou
- Figuren H1–H7: 11 figuren zijn al (geschat) gelabeld en gemaskeerd (H2 ×4, H3, H6 ×3, H7 ×3; scripts `scripts/seed/figuren_*.py`, `figpatch.py`). De overige gekopieerde figuren zijn nog niet gelabeld: doe dat in `/editor` (alleen `npm run dev`). Labelposities van H8 zijn geschat (`labelsGeschat`) en moeten gecontroleerd worden.
- Histologie heeft geen foto's (de pptx bevat enkel H1/intro): vragen zijn MC/kaart/typ.
- Open antwoorden beoordelen met Claude vereist `ANTHROPIC_API_KEY` in `.env.local` (alleen dev).
- Zie `TE_CONTROLEREN.md` voor feiten die je tegen de bron moet nakijken.

### Preventieve mondzorg (tandheelkunde, fase 2: skelet, 17/12/2026, tak `mondzorg`)
- Geregistreerd als vak `mondzorg` (`/pmz`, `opleiding: "tandheelkunde", jaar: "1e bachelor"` (sinds de rebase op de opleidingsscheiding), mint, icoon tandenborstel). Samenvatting via `scripts/pmz/extract_samenvatting.py` (392 secties, 33 figuren, woordcontrole). Pagina's: Start met aftelling, Lezen, Grote lijn, lege Sessie. Nog geen vragen (fase 3–10 van de prompt volgen).
- Fase 3 (18/12/2026): beslisregels `data/regels.ts` (59 regels, elk met bron en sectie), patiëntgenerator en `stelPlanOp` (`gen/zorgplan.ts`), zorgplan-bouwer `/pmz/zorgplan` (keuzelijsten, per onderdeel nakijken met reden en link) met drie meerkeuzevormen (`pm:zp:advies|fout|wijzig`), zes dossiers (Lucas, Sam, Noor, Maria, Jan, Yasmine; 35 vragen `pm:dos:*`) op `/pmz/patienten`. Getest in `zorgplan.test.ts` (verwachte plannen per dossier, randgevallen per regel, 300 seeds).
- Fase 4 (18/12/2026): rekengeneratoren `gen/reken.ts` (`pm:gen:fluor-tox|ppm|tandpasta-hoeveelheid|epi|stephan`) op `/pmz/rekenen`, leerpagina `/pmz/stephan` (schuifjes, model in `stephan.ts`). Getest in `reken.test.ts` (herberekening, 300 seeds, monotonie).
- Fase 5 (18/12/2026): vragenbron ingelezen met `scripts/pmz/import.mjs` (1415 bron-id's, 360 MC's): 1698 kaarten (3769 varianten): 55 families, 200 misvattingen, 267 combinatiestellingen, 37 ketens, 14 sorteeroefeningen, 296 begrippen (flashcard) + 656 losse MC's (296 begrip-MC, 221 oud-examen-MC, 83 familie-MC, 28 keten-MC, 18 Z2-MC, 10 sorteer-MC), 64 open Z2-vragen, 106 oude examenvragen (7 kaarten niet meer gedoceerd, 43 te controleren). Pagina's Oefenen, Begrippen, Oude examens (nog niet gerouteerd: `/pmz/oefenen`, `/pmz/begrippen`, `/pmz/oud` in `App.tsx`/`register.ts`). Getest in `vragen.test.ts`.
- Fase 6 (18/12/2026): etiketlezer `gen/etiket.ts` + `data/ingredienten.ts` (`pm:gen:etiket-functie|geschikt|ontbreekt`), eigen etiket in `ui/Visueel.tsx`; alleen tandpasta (geen mondspoeling: te weinig stoffen in de bron voor 5 opties op één etiket).
- Fase 7 (18/12/2026): `concepten.ts` (136), FSRS per concept, `alle.ts` (alle vragen incl. bank), sessie met interleaving en "Durf ik?", planning tot 22/01/2027, leerpad, proefexamen (`examen.ts`, 20 MC, 4 opties, +1/0/−⅓, blanco), `giscorrectie.ts` (getest: 14/6/0 → 12/20, 14/2/4 → 13,3/20), rapport. Routes en navigatie voor Oefenen, Begrippen en Oude examens toegevoegd. Concepttags `orthodontie` → `orthodontie-preventie` en `hoge-concentratie-fluoride` → `fluoride-hoog` (bestonden niet in `concepten.json`).
- Fase 8–9 (18/12/2026): 13 verbeteringen uit de controle (Maria 5000 ppm te controleren, EO↔CPC onderscheidend, CHX-tandpasta, acute inname: drempels als alternatieven en Antigifcentrum als algemene regel, Maria H4 tegenover H10, ketenprompts, geen dubbele uitleg bij de kleurvraag, Apollonia uit sessie/examen, geen merknamen, lege bestanden naar `_to_delete/`, raadbaarheid misvattingen 50 % → 8 %, klassiekers > 1). Rapporten: deel 7 van `EXAMENANALYSE_MONDZORG.md`, mondzorgdeel in `TE_CONTROLEREN.md`, `bronnen/mondzorg/steekproef.md`.
- Te controleren (fase 7): aantal examenvragen en duur (standaard 20, geen limiet); 4 van 5 opties in het proefexamen; gewichten H10 ×1,5 en klassieker ×2.
- Te controleren: Maria 5000 ppm (H6/H7) of gel 12.500 (H10); Lucas 1450 ppm verdedigbaar (H7) naast 1000 (H10); drempel "≥ 6 suikermomenten = veranderbare factor" (geen getal in de bron); Stephan-factoren kleverig ×1,5, nacht ×2, hyposialie ×1,5 (schematisch); Lucas' dag zonder 16:30 (de les telt 7 momenten).

### MFP bloedsomloop (2e bachelor, fase 1: 19/12/2026, tak `bloedsomloop`, worktree `anatomie-trainer-bloed`)
- Opdracht: `../2e bachelor/MFP bloedsomloop/PROMPT_SITE_BLOEDSOMLOOP.md` (5 fasen). Fase 1 klaar: vak `bloedsomloop` geregistreerd (`/bloed`, rood, `HeartPulse`, kv `bloed:*`, kaartvoorvoegsel `bl:`), zoeken, `useBloed`, routes lui geladen.
- Samenvatting via `scripts/bloed/extract_samenvatting.py`: BL0–BL16 + BLZ1–BLZ3, 396 secties (379 = alle id's van `vragen/SECTIES.json`, zelfde slugregel als `secties.py`; + 17 inleidingen), 31 ###-koppen zonder eigen tekst (tonen hun subsecties), 47 formules (KaTeX), 75 tabellen, 196 kaders (142 Let op), 33 figuren in `public/figs-bloed/` (mogen online, toestemming 19/12/2026). Woordcontrole: geen woord ontbreekt.
- Lezen (HoofdstukBlok met docent, zoeken, leesstatus, notities, markeringen als labels), Grote lijn, Start; Oefenen/Proefexamen/Rapport zijn plaatshouders. `/analyse?vak=bloed` opent het tabblad bloedsomloop; bronnaam in `SAMENVATTING`/`BRON_ROUTE` (theorie-links volgen pas na een lesstofkoppeling in `recyclage/work/`).
- Controle: `npm run validate` (`scripts/bloed/rapporten.mjs`), `bloedsomloop.test.ts`. `tsc -b` heeft hier `NODE_OPTIONS=--max-old-space-size=8192` nodig (ook op main).
- Volgende: fase 4 (sessie met FSRS op `BLOED_SPECS`, proefexamen zonder `telt: false` en zonder `teControleren`, rapport), trainers lezen `?instelling=`, fase 5 (afwerking, video's).
- Fase 2, sitekant (19/12/2026, niet gecommit: de hoofdchat commit): `scripts/bloed/import.mjs` (Zod, `schema.ts`) → `data/bank.json`: 1822 vragen (1209 mc, 349 stellingen, 202 casusdeelvragen in 53 casussen, 62 open) + 343 kernfeiten, 14 uitzonderingen. Importfout gevonden: 10 mc's in H13 hadden `soort: "redeneren"` (een vaardigheid, geen soort; katheter-/embolusroutes en de thoraxdrain); als triviale formaatfout verbeterd in `vragen/H13.json` én in `vragen/_scripts/H12-H14/h13.py` (bl-h13-mc-025 "welke arterie passeert het NIET" → `niet`, de andere 9 → `mechanisme`). `scripts/bloed/oud.mjs` → `data/oud.json`: 572 oude vragen (294 meerkeuze, 180 toon-antwoord, 98 afbeelding niet bewaard waarvan 91 met trainerlink; 148 onvolledig of betwist: `telt: false`). `kaarten.ts` (`bl:<id>`), `bouwer.ts` (registratie in `maakVraagVoor`), `Vraag.bloedBlokken` + lui gerenderd modelantwoord in `VraagRunner`, pagina's `/bloed/oefenen` en `/bloed/oud`, `dekking.ts` + `scripts/bloed/dekking.mjs` (0 gaten), validate en `te_controleren.py` uitgebreid, `vragen.test.ts`. Meldingen (niet verbeterd): juiste optie de langste in H3 50 %, H4 47 %, H11 44 % (richtlijn ≤ 30 %).
- Fase 3, geraamte van de trainers (19/12/2026): `src/vakken/bloedsomloop/trainers/` met het contract (`types.ts`: `Opgave`, `Generator`, `Stap`, vormen mc/getal/aanklik/volgorde, `controleerOpgave`), hulpjes (`basis.ts`), testhulp (`testhulp.ts`: `testGenerator` over 300 seeds × 3 standen), `register.ts` (verzamelt `trainers/<naam>/generatoren.ts`, nu leeg), `trainers.ts` (titel, route, icoon), gedeelde UI (`OefenOpgave.tsx`, `TrainerKader.tsx`), regels in `trainers/LEESMIJ.md`. Zeven plaatshouderpagina's `/bloed/ecg|hartcyclus|functiecurves|rekenen|pijltjes|hemostase|anatomie` (lui geladen) en een blok Trainers op Start. Volgende: de zeven trainers parallel, elk in zijn eigen map.
- Fase 4 (19/12/2026, niet gecommit): dagelijkse sessie `/bloed/sessie` (`plan.ts` puur: bank en oude examens FSRS per vraag, trainers FSRS per concept `bl:concept:<trainer>:<concept>` met de minst geziene generator, klassiekers eerst bij nieuwe kaarten, hoogstens één nieuwe open vraag, om beurt over de vier delen; `laad.ts`, `logboek.ts`), Oefenen kan ook een trainerconcept kiezen (`?concept=`), proefexamen `/bloed/examen` (`examen.ts` puur + `examenbronnen.ts`: 30 MC fysio 67 / morfo 17 / hemato 16 / biofys 0 %, waarvan 8 beeldvragen uit de trainers (ECG 3, hartcyclus 2, functiecurves 1, anatomie 2), 3 open (fysio uit de bank, biofysica = rekenopgave in stappen of bank-open H10–11, morfo "beschrijf"); nooit `telt: false` of `teControleren`; presets echt/mc/open/deel/fouten; timer, geen feedback, verslag per vraag met uitleg, bron, sectielink en video's; giscorrectie +1/−1/3/0 en duur instelbaar = schatting; open zelf afvinken; lopend examen in kv `bloed:examen`), rapport `/bloed/rapport` (`rapport.ts`: heatmap hoofdstuk × vaardigheid, vergeetlijst, trainerstatistiek (hartas-fout in graden, verwarde ritmes, rekenfouten), proefexamens, voorspelde score), Start met sessiekaart en kerncijfers. Test `fase4.test.ts` (27). Open: `Uitslag` van `OefenOpgave` geeft het gekozen antwoord niet door (alleen het proefexamen bewaart gekozen ritme en hartas); pijltjes exporteert zijn `tekenBeeld` niet (kopie in `ui/TrainerBeeld.tsx`).
- Fase 5 en integratie (19/12/2026, lokaal gecommit, niet gepusht): `Uitslag.gegeven` (antwoord per deel) → `logboek.gegevenVan(opgave, fouten, gekozen)` logt ook in sessie en Oefenen het gekozen ritme, de hartas in graden en het getal (tekst via `trainers/antwoordtekst.ts`, ook gebruikt door het proefexamen; `logboek.test.ts`); pijltjes exporteert `tekenPijltjes` (`ui/teken.tsx`), de kopie in `ui/TrainerBeeld.tsx` is weg; de zeven trainers in `register.ts` (groep oefenen), Start zonder eigen trainerblok; vertaaltabel `trainers/vertaal.ts` voor de 49 vrije instellingen van `oud.json` (+ `vertaal.test.ts`, anatomie-sleutel `kleppen-skelet`); video's (76 Ninja Nerd-fragmenten in 72 secties, `scripts/bloed/videos.mjs`, Lezen + `/bloed/videos`); trainerregels in CLAUDE.md; §9 van `EXAMENANALYSE_BLOEDSOMLOOP.md` nagelezen en aangepast (hartcyclus heeft geen PV-lus-tekenmodus, aantallen per vorm, proefexamen, vertaaltabel).
- Herstelronde na de controle (19/12/2026), sitekant: hartcyclus (AS-piek ± 175–200 mmHg met zichtbare gradiënt, MI-aorta ± 105–110/72, paartest over alle toestanden, T-golf-uitleg bij de ejectie), anatomie (dominantie zonder figuurvraag, bevloeiing m3 zelfstandig leesbaar, meervoud en lidwoorden), ECG (geen as op een grens, 4 opties bij intervallen, meer QTc-variatie), hemostase (lidwoord bij klassen, situatie zonder verklapte groep, bloedvolume 5,6 l bij 70 kg), proefexamen (minuten bij verlaten veld, 15–600), oude examens met casusinleiding (`oud.mjs` → `casus`). Bank en oude examens opnieuw ingelezen na het herstel van de vragenmaker (`voorstellen/herstel_bank_bloedsomloop_2026-12-19.md`): 4 te controleren, 124 onvolledig, 27 betwist, 93 beeldvragen met trainerlink. Niet aangepakt: marge coarctatie (zie `rekenen/TWIJFELS.md`), de vijf beeldvragen zonder passende trainer.

## Beslissingen
- Dubbele structuren tussen hoofdstukken worden bij het seeden overgeslagen (alias in `common.py`); verwijzingen tussen hoofdstukken zijn toegelaten.
- Histologie-hoofdstukken heten `Hist1, Hist3…Hist9` (`vak: "histologie"`).
- Lesuren zijn een benadering via hoofdstukomvang; examenverdeling standaard anatomie 2/3, histologie 1/3.
- HashRouter i.p.v. BrowserRouter: werkt offline/PWA zonder server-fallback.
- Figuren bevatten zelf al tekst/legendes; daarom `maskers` (rechthoeken) die de namen afdekken tot na het antwoord. Labelposities zijn visueel geschat (`labelsGeschat`) en moeten in de editor nagekeken worden.
- Kaart-id's zijn stabiel afgeleid van inhoud (bv. `eig:m-scalenus-anterior:origo`); een hernoemde structuur-id geeft dus een nieuwe kaart.
- Oefenen en examens loggen enkel (rapport), ze wijzigen de FSRS-planning niet.

## GOV + tweestellingen
- `grotevragen` in schema, `scripts/seed/gov.py` (idempotent), types `gov` en `tweestellingen`, examenpreset met 1 GOV; 47 tests, lint, build OK. Site wordt via GitHub Actions opnieuw gepubliceerd bij push.

## Biochemie en moleculaire biologie (6 december 2026)
Tweede vak naast anatomie (wisselaar bovenaan). Nog niet gecommit of gepubliceerd.

Klaar: Lezen (volledige samenvatting, zoeken, begrippen, notities, ‘Check jezelf’), De grote lijn, dagelijkse FSRS-sessie, Oefenen, examensimulatie (giscorrectie), Rekentrainer, Padkaarten, Rapport, planning. 342 gereconstrueerde examenvragen (318 bruikbaar, zie `EXAMENANALYSE_BIOCHEMIE.md`).

Gecontroleerd: lint, 69 tests, build, validate; schermen nagekeken op computer- en gsm-formaat.

Nog niet gebouwd: afgedekte labels op de figuren uit de samenvatting, moleculen met genummerde atomen, ‘leg uit waarom’ met Claude, aparte vergelijkings- en vitaminetekortvragen.

Ook opgelost: de anatomiefiguren werden met een absoluut pad (`/figs/…`) geladen en ontbraken daardoor op GitHub Pages (alleen code, geen inhoud gewijzigd).

## Celbiologie (7 december 2026)
Derde vak (wisselaar "Celbio", routes `/cel`). Gepubliceerd op 7 december 2026.

**Klaar:** Lezen (samenvatting H1–H8, formules, zoeken, notities, "Check jezelf"), De grote lijn, formularium-paneel; 193 generatoren (rekenen, grafieken, experimenten, netwerk, topologie en route, vergelijkingen, stellingen, aanvulzinnen, volgordes, figuren); 181 oude examenvragen; werkzittingen als casussen; membraanrekenaar, signaalnetwerk, topologiebouwer, vergelijkingsmatrix; dagelijkse sessie, Oefenen (met Klassiekers), proefexamen met giscorrectie, rapport met denkfouten, planning.

**Datamodel:** `Generator { id, hoofdstuk, vaardigheid, vormen, sectie, klassieker?, maak(rng, moeilijkheid) → Opgave }` en `ExamenVraag { id, zittingen, vraag, opties, uitleg, sectie, … }` (zie `types.ts`). De lijst met generatoren staat in `bronnen/celbiologie/steekproef.md`.

**Beslissingen**
- Geen goedkeuringsmoment na de analyse (de gebruiker was weg en vroeg alles af te werken).
- Examenduur: niet gevonden, standaard 180 minuten (instelbaar). Aandeel oude vragen 25 %.
- Oude examenvragen in eigen woorden; ontbrekende opties of gegevens aangevuld en als zodanig gemarkeerd.
- Figuren en "foto's" in vragen zijn eigen schematische SVG's, geen figuren uit dia's met maskers en geen examenfoto's.
- Werkzitting 1: de casussen passen de regels van H3/H4 toe (de samenvatting werkt ze niet uit). Werkzitting 4: weinig materiaal.
- Pregnenolonsulfaat en Duvanal staan niet beschreven in de samenvatting.
- Getoonde varianten worden in `localStorage` bewaard, niet in Dexie.

**Niet of maar deels gebouwd**
- Afgedekte labels en genummerde markers op de figuren uit de samenvatting.
- Het signaalnetwerk dekt niet alles uit de opdracht: TGFβ/SMAD, GRK/β-arrestine, de volledige receptortabel en de stoffen op de GABA-receptor zitten alleen in stellingen en vragen, niet als netwerk.
- Feitkaarten komen uit de casussen; begrippen en "Let op"-regels zitten in de stellingengeneratoren, niet als losse kaarten.

**Publicatie:** de gebruiker gaf toestemming om ook `public/figs-cel/` (bijgesneden dia’s) publiek op GitHub Pages te zetten.

## Histologie als apart vak — stand 2026-12-07
Klaar: `src/vakken/histologie/` (route `/histo`, kaarten `hs:*`), 164 preparaten (`public/figs-histo/`), generatoren, oude examenvragen, Atlas, Werkzitting, Kijkwijzer, Lezen, Oefenen, Examen, Rapport, gecombineerd examen. `Hist*` is uit Anatomie gehaald (bestanden bewaard in `bronnen/histologie/oud-anatomievak/`; oude Hist-voortgang wordt genegeerd). lint, test (293), build en validate slagen.

Daarna ook klaar: schermen nagekeken op computer en gsm; alle aangeduide punten en afdekvlakken op zicht gecontroleerd (enkele verbeterd); labeleditor `/histo/editor`; histologie in `npm run validate`, `TE_CONTROLEREN.md` en `EXAMENANALYSE_HISTOLOGIE.md`; documentatie.

Open:
- Niet gecommit of gepusht: vóór publicatie eerst toestemming voor de dia- en werkzittingfoto's (examenfoto's gaan nooit online).
- De punten blijven als "geschat" gemarkeerd tot de gebruiker ze zelf nakijkt in de labeleditor.
- 19 oude vragen hebben zelf aangevulde opties en 4 een twijfelachtig antwoord (zie `TE_CONTROLEREN.md`).

## Psychologie voor artsen (vanaf 7 december 2026)

**Beslissing**: de opdracht vroeg te wachten op akkoord na fase 0. De gebruiker was weg en gaf mee: geen vragen stellen, zelf beslissen, alles afwerken. Daarom is zonder tussenstop doorgebouwd. Op vraag van de gebruiker is daarna alles gepubliceerd, ook de 99 dia-uitsneden.

### Stand (7 december 2026): gebouwd, gecontroleerd en gepubliceerd
- Leerstof: samenvatting H1–H10 (leespagina's, zoeken, notities, "oefen dit stuk", begrippenkaarten, De grote lijn).
- Vragenbank: 1164 zelfgeschreven situaties en vragen, 41 stellinggroepen, 30 generatoren, 154 oude examenvragen; per hoofdstuk minstens 200 varianten (zie `bronnen/psychologie/vragenbank.md`).
- Dagelijkse sessie, oefenen met filters, proefexamen met giscorrectie en rapport met verwarringen.
- `lint`, `test`, `build`, `validate` slagen; schermen nagekeken op desktop- en gsm-formaat, licht en donker.
- Anatomie, histologie, biochemie en celbiologie: inhoud en kaart-id's niet aangepast; in gedeelde bestanden alleen toevoegingen.

### Nog te doen door jou
- Examendatum (nu 18/01/2027) en duur (nu 60 min) nakijken.
- `TE_CONTROLEREN.md`, deel Psychologie. De situaties en vragen zijn niet door een docent nagekeken.
- H10 deel 5 toevoegen na de les van 8/12.
- `EXAMENNOTITIES.md` is niet aangepast: dat bestand staat buiten `anatomie-trainer/`.

### Datamodel
- **Begrip**: `id`, naam, definitie, onderscheidend kenmerk, 4+ handgeschreven situaties. Hoort bij een **familie** (verwarbare begrippen, met `sectie`).
- **Vraag** (handgeschreven): stam, juiste optie + uitleg, 3 foute opties elk met `waarom`, `sectie`.
- **Stellinggroep**: lijst juiste en lijst foute uitspraken (met correctie) → "wat klopt niet", "wat klopt", twee stellingen I/II.
- **Generator**: `(rng, moeilijkheid) → Opgave` (4 opties, 1 juist, `waarom` per fout).
- **Examenvraag**: als vraag, met `zittingen`, `klassieker`, `oud` (curriculum voor 2023).
- **Kaart** = begrip of vaardigheid = verzameling varianten: `ps:vig:<familie>.<begrip>`, `ps:vig:q:<id>`, `ps:stel:<groep>`, `ps:gen:<naam>`, `ps:ex:<id>`. Geziene varianten in `localStorage` `psy:gezien`; instellingen in `kv` `psy:*`. Dexie-schema ongewijzigd.

### Tien voorbeeldvragen (stijl van de bank)
1. Na therapie durft Els weer te spreken in de oefengroep, maar op een congres in het buitenland slaat de angst opnieuw toe. → **renewal** (niet spontaan herstel: daar is alleen tijd verstreken).
2. Een huisarts verplaatst een patiënt die luid klaagt in de wachtzaal naar een kamertje zonder tijdschriften; het klagen neemt af. → **negatieve straf**.
3. Lage arousal en negatieve valentie. Wat gebeurt er aan de pijnpoort? → **minder descenderende inhibitie, relatieve depolarisatie, poort open, mediaal en lateraal**.
4. Karel droomde van een carrière als topchef maar kan door allergie niet meer in de keuken staan; hij geeft nu met plezier kookles over koken met allergieën. → **betekenisgerichte coping**.
5. Een kleuter denkt dat je verkouden wordt door naar iemand te kijken die ver weg staat. → **besmetting** (niet contaminatie: er is geen fysiek contact).
6. Wat klopt niet over pro-inflammatoire cytokines? → **ze worden door neuronen aangemaakt**.
7. 19 patiënten met pijn: wachtlijst 16, enkel opvolging 11, placebo 7. Hoe groot is de placeborespons in ruime zin? → rekenvraag per keer met nieuwe getallen.
8. Adjusted OR 0,37 [0,15–0,76]: wat mag je besluiten? → **ook na correctie een significant lagere kans**.
9. Een patiënt neemt alle 14 pillen van de week, maar telkens met sterk wisselende uren. → **dose-frequency hoog, dose-interval laag**.
10. Een campagne tegen roken is letterlijk overgenomen uit de VS en mislukt. Welke stap van het planningsmodel is overgeslagen? → **analyse van de determinanten**.

## Anatomie in dezelfde layout als de andere vakken
- Nieuwe startpagina, Lezen met de volledige samenvatting (zoeken, markeren, notities, check jezelf, grote lijn). Leerpad en Structuren staan onder Meer / in de zijbalk. Inhoud en kaart-id's van alle vakken ongewijzigd.

## Anatomie-flashcards (Anki-deck)
- De eerdere zelfgemaakte flashcards zijn vervangen door de deck "Anatomie ARMIK drive" (3343 kaarten: 3177 afbeeldingen met maskers, 166 tekstkaarten met invulgaten). Pagina `/anatomie/flashcards`, code in `src/vakken/anatomie/anki.ts`.
- Omzetting: `python -I scripts/anat/anki_import.py "<pad naar .apkg>"` (Python 3.14, Pillow) schrijft `inhoud/anki.json` en verkleinde webp-afbeeldingen naar `public/figs-anki/`. Het .apkg-bestand zelf staat niet in het project.
- Eigen dozenherhaling in `kv` onder `anat:ak`, los van FSRS. Kaarten over bovenste/onderste lidmaat (Anatomie II) staan apart en zitten niet in de standaardselectie.

## Nier en urinewegen (2e bachelor, 14 december 2026)
Zesde vak, online sinds 14/12 (commit eb3618a), met de correcties na de controle.
- Lezen (volledige samenvatting H0–H12, grote lijn, oefenvragen, niet verwerkt; 200 secties, 72 figuren), 1272 kaarten in de dagelijkse planning, oefenen per hoofdstuk/soort/casus/sectie, proefexamen in de echte vorm, rapport, video's bij 111 secties (41 video's: Ninja Nerd, Kenhub, Professor Dave; inbedden gecontroleerd via oEmbed).
- 14/12: verbeterde vragen overgenomen (159 gewijzigd, 20 nieuw); afdekvlakken bijgewerkt; `DV2_p110.jpg` opnieuw uit de dia (`scripts/nefro/figuren/`); grote casus alleen zuur-base (H10); rapport "1 stelling".
- Inhoud opnieuw opbouwen: `node scripts/nefro/extract.mjs`.

### Nog door jou te doen
- Examendatum (12/01/2027, schatting) en duur van het proefexamen (120 min, schatting) nakijken.
- Afdekvlakken op 22 beeldvragen en de starttijden van de video's (uit de hoofdstukindelingen, niet uit transcripten) steekproefsgewijs nakijken.
- `nu:h1-097` (urotheel van de ductus papillares) staat in `TE_CONTROLEREN.md`.

## MFP ademhalingsstelsel (2e bachelor, 14 december 2026)
Zevende vak, online sinds 14/12 (commit 7f7c0ad). De correcties hieronder zijn nog niet gecommit of gepubliceerd.
- Lezen (H0–H15, grote lijn, oefenvragen, niet verwerkt; 240 secties) met figuren, video's (87 fragmenten, Ninja Nerd / Kenhub / Professor Dave) en "oefen deze sectie".
- 1623 kaarten: 1217 meerkeuze/juist-fout/beeld, 162 misvattingen, 14 volgorde/koppel/tabel, 10 figuren met afgedekte labels, 78 eigen open vragen, 64 oude meerkeuze en 50 oude open vragen (6 van de 56 zijn geen kaart), 29 generatoren.
- Oude-vragenbank met "klassieker N×", versies, "waarom fout" en "antwoord onzeker" (38 van de 64); 61 voorbeeldvragen van Neyrinck in de tekentraining.
- Tekentraining met eigen modeltekeningen bij de klassiekers, grafieken met schuifjes, proefexamen in de echte vorm, rapport.
- Inhoud opnieuw opbouwen: `node scripts/adem/extract.mjs`.

### Nog door jou te doen
- Examendatum invullen op `/adem` zodra gekend; duur (120 min) en giscorrectie (−1/3) zijn onzeker.
- Modeltekeningen vergelijken met je cursus (schematisch) en afdekvlakken steekproefsgewijs nakijken.
- De onzekere antwoorden in `TE_CONTROLEREN.md`.
- Video's: starttijden niet afgespeeld of nagekeken.

### Correcties na de controle (14 december 2026, `voorstellen/controle_adem.md`)
- Oude vragen: OV-MC-022 (juist: perfusiegelimiteerd bij zeer lage flow), OV-MC-023 en -043 "toon antwoord"; open vragen zonder afvinkbaar punt of foto zijn geen kaart meer. `OUDE_VRAGEN.md` mee verbeterd.
- Generatoren (compressie bij inademing, hypoxemie, negatieve drukken, onmogelijke combinaties, expirogram, obstructiegrens 80 %), ademcyclustekening (P_IP), handstand, ontbrekende onderdelen in modeltekeningen, schuifjes, proefexamen (blijft staan bij navigeren), rapport, afdekvlakken, video bij de pleura.
- Herschreven `vragen/H0–H15.json` opgenomen; 80 misvattingen met een veel langere juiste uitspraak ingekort.
- Niet hersteld: `ad-h3-003/004` (basaal segment van de bovenkwab) volgt de samenvatting en blijft in `TE_CONTROLEREN.md`; juist/fout en meerkeuze zijn door de herschrijving aangepakt, niet hier.

## Biostatistiek (14 december 2026, plan: `voorstellen/plan_biostatistiek.md`)
Fase 1–3 gebouwd (fase 4, widgets, bewust niet). Niet gecommit of gepubliceerd.
- Lezer (H0–H13, grote lijn, oefenvragen, "niet verwerkt"), 5 figuren, 3 conceptvragen na elke sectie.
- Examenbank 212 vragen + 5 casussen (23 vragen) + 50 groepen uitspraken; keuzeboomtrainer, 11 soorten SPSS-uitvoer, hoofdrekenen, proefexamen 27 + 13, rapport (heatmap hoofdstuk × concept, "dit vergeet je steeds", misvattingen, gemiste assen, verloop).

### Fase 4 (15 december 2026)
`/biostat/intuitie`: vier leerhulpen met schuifjes (n-schuif, gepaard/ongepaard met ρ, Kaplan-Meier-bouwer met censurering, α/β/power). Logica in `intuitie.ts` met tests; eigen SVG; geen kaarten of examenvragen. De KM-bouwer heeft een eigen pure functie (de generator in `reken.ts` heeft geen losse stapfunctie); een test rekent het generatorvoorbeeld na.

### Keuzes (zelf beslist)
- Vak-id `biostatistiek`, pad `/biostat`, blauw, geen video-pagina.
- FSRS per concept; 8 nieuwe concepten per dag (op examenfrequentie geordend), max. 60 vragen per sessie. Fout op een vraag met 2 concepten: ook het tweede concept vervalt opnieuw als het al loopt.
- Onzekere vragen (12): wel in Oefenen, niet in sessie, examen of rapport.
- Proefexamen: theorie = 4 keuzeboom + 3 uitspraken + 20 bankvragen; werkzitting = 5 gegenereerde uitvoer + 8 bankvragen. Score op 20 evenredig uit de punten.
- 90 minuten is een schatting; examendatum leeg.
- Na de controle (`voorstellen/controle_biostatistiek_2026-12-14.md`): verbeterde bron opnieuw geïmporteerd; een juiste en foute uitspraak die elkaars spiegelbeeld zijn staan nooit samen. Gevolg: in ongeveer 2 op 3 uitspraakvragen komt één uitspraak uit een verwant onderwerp.
- SPSS-tabellen zijn nagemaakt met verzonnen, onderling kloppende getallen; p-waarden vlak bij 0,05 worden vermeden.

### Nog na te kijken
- De 12 onzekere reconstructies, o.a. `bs-F03` (`TE_CONTROLEREN.md`).
- Zinnen in de samenvatting die volgens de vragenmaker niet kloppen: `../2e bachelor/Biostatistiek/vragen/TE_CONTROLEREN.md`, deel C (bron niet aangepast; de lezer toont ze dus zo).
- Examendatum invullen op `/biostat`.

## Oncologie (3e bachelor, lokaal gebouwd, niet gepubliceerd)
- Vak `/onco` in `src/vakken/oncologie/`: lezer (164 secties, filters op markering), leerpad, Oefenen (filters hoofdstuk/docent/soort/markering/fouten, `?sectie=`), begrippen (flashcards en MC), matrices (kiezen en invullen), open vragen, oude examens (set oud vak uit), proefexamen (40 MC + 1 open, sliders, presets), rapport, planning, 11 generatoren.
- Inhoud via `scripts/onco/extract_samenvatting.py` en `import.mjs`; tests in `oncologie.test.ts` (generatoren 300 seeds, dekking Let op/tabelrijen/termen, proefexamen, gokcorrectie).
- Nog te doen: vraag om publiceren (dia-uitsneden `public/figs-onco/` pas na apart ja), examendatum invullen, TE_CONTROLEREN nalezen, optioneel Claude-beoordeling en extra figuren.

## Epidemiologie en gezondheidsbeleid (3e bachelor, 16 december 2026, lokaal gebouwd, niet gepubliceerd)
- Vak `/epi` in `src/vakken/epidemiologie/` (groen): Start, dagelijkse sessie (FSRS per concept, 81 concepten), Lezen (183 secties, 2–3 controlevragen per sectie, link naar de sectie na een fout), Oefenen (filters), Herkennen (121 sjablonen, verklappende woorden oplichten, gemiste as, moeilijke modus, contrastsjabloon na 2× hetzelfde paar verward), Rekenen (15 generatoren, afleiders = benoemde rekenfouten, uitgewerkte 2×2), Grafieken (6 generatoren, eigen SVG, o.a. tumordiameter bij diagnose), Artikels (12 oefenartikels + examenartikel 2026; begeleid, zonder hints, 9 min per vraag), Hill en Rothman (koppelen, taarten), Stellingen/misvattingen/flashcards/koppelen, Schuifjes (PPV, lead/length time, persoonsjaren, confounding, misclassificatie), Oude examens (101, 12 onzeker), Proefexamen (14 + 6, 3 uur, −1/3 instelbaar), Rapport, Video's (11).
- Bank: `node scripts/epi/import.mjs` leest `3e bachelor/Epidemiologie/vragen/` (919 bankvragen, 106 stellingenpools, 137 misvattingen, 92 flashcards, 26 koppelsets, 10 taartmodellen, 12 artikels) en `voorstellen/videos_epidemiologie.json`. Validatie: `scripts/epi/rapporten.mjs --valideer`; twijfels in `TE_CONTROLEREN.md` (40 kaarten + 12 onzekere oude vragen + de lijsten van de vragenmakers).
- Dia-figuren (22) staan in `public/figs-epi/` en verschijnen in Lezen (toestemming van de gebruiker, 16/12/2026).
- Herstel na de sitecontrole (`voorstellen/controle_epidemiologie_site_2026-12-16.md`): conceptlabel pas na het antwoord, "waarom" bij elke optie (ook examenverslag), juiste rekenfoutlabels (13 nieuwe), antwoord meteen bewaard bij het kiezen, grafiekvraag "wat kun je afleiden?", proefexamen volgt de verdeling per hoofdstuk (H8 0-1 ten koste van H1), moeilijke modus met juiste markering en vraagzin, verwarringsmatrix (ook Hill-koppelen), decimale komma, tegel Video's, epi-pagina's lui geladen (hoofdbundel 12,3 MB → 1,2 MB; bij opstarten samen 10,7 MB, de rest komt van andere vakken). Niet opgelost: de zwevende knop "Inloggen" (geldt voor de hele site, `components/Account.tsx`).
- Nog te doen: publiceren na ja van de gebruiker; examendatum invullen; strafpunt en duur zijn niet officieel; TE_CONTROLEREN nalezen; REKEN_H2/H5/H8.md zijn ingelezen maar de generatoren zijn op de samenvatting gebouwd, niet opnieuw tegen die bestanden nagekeken.

## Heelkundig zorgtraject (3e bachelor, 16–17 december 2026, fase 1–6, gepubliceerd 17/12/2026)
- Vak `/zorg` in `src/vakken/zorgtraject/`: Start (examenvorm HK 30 / ANE 30 / IZ 30 / SEM 10, geen giscorrectie, gedeelde casus), Lezen (H0–H14 + grote lijn, oude vragen, niet verwerkt: 414 secties, 18 figuren, 161 kaders, 14 formules), dagelijkse sessie (FSRS + trainers), Trainers (bloedgas en ionen, rekenen en scores, shockprofielen, medicatiebeleid, herkennen: 34), video's (82 bij 78 secties uit `voorstellen/videos_zorgtraject.json`).
- Bank geïmporteerd (17/12): 1262 meerkeuze, 409 stellingen, 470 kernfeiten, 36 korte open (incl. 176 oude examenvragen), 35 hoofdvragen, 26 casussen (236 vragen), 15 herkensets, 22 medicatie-items; Z2 1–130 volledig in de oud-index; elk hoofdstuk H1–H14 heeft vragen. 74 vragen "te controleren" (gele chip, lijst in TE_CONTROLEREN.md).
- Fase 2–6: Oefenen met filters en stellingen (juist/fout + verbetering kiezen of typen), controlevragen in Lezen, dagelijkse sessie met FSRS (vragen, kernfeiten, bouwstenen; om beurt per onderdeel, trainers ertussen), Flashcards, Hoofdvragen (Blurten met voorvinken via trefwoorden, Skelet per kop, Opbouw met slepen ook op gsm; jaren, herhaal, "eigen"), casussimulator (alle vormen uit FORMAAT §5, stap pas na antwoord, varianten gemarkeerd), trainers Medicatiebeleid en Herkennen (ook beeldvragen), examensimulatie (4 presets, geen giscorrectie, timer 3 u, zelf scoren met roosters, getest), Rapport (per onderdeel en vaardigheid, vergeetlijst, dekking herhaalde hoofdvragen, examens, voorspelde score).

- Herstelronde (17/12) na de sitecontrole: labo per casusstap, bloedgas stap voor stap, bronnen pas na de casus, video's in Lezen en een Video's-pagina, medicatie-drill met dagen en reden, Lee zonder tegenstrijdige patiënten, ruimer voorvinken, één knop "Ik ben klaar", Opbouw telt dezelfde kop als juist, spelling shocktrainer, jaren chronologisch, grotere examenknoppen op gsm. Bank opnieuw geïmporteerd (1263 MKV, 401 stellingen, 73 te controleren).

### Keuzes (zelf beslist)
- Icoon `Hospital` (lucide) in plaats van een emoji; tint limoen (#65a30d). Grote lijn als extra pagina in Leren.
- Bloedgas: marge ±2 mmHg (of mmol/l) voor "adequate compensatie"; vertrekpunt HCO₃⁻ 24 / PaCO₂ 40 (staat niet als regel in de tekst, wel in de uitgewerkte lescasus van H13; in de uitleg vermeld). Respiratoire alkalose altijd acuut. Geen posthypercapnie (compensatie dubbelzinnig). K⁺ 5,3 komt bewust vaak voor (valkuil).
- Nuchterheid volgens H1 (8 / 6 / 1 u); H6 noemt 2 u voor heldere dranken (twijfel in de bank).
- Aldrete ≥ 9 (Rex), 8 (Van de Velde) als valkuil. 4-2-1-regel als aparte trainer met bron Z2 vraag 18 (aanvulling, niet op de dia's).
- Weggelaten omdat de samenvatting geen getallen geeft: SOFA-punten per orgaan (ΔSOFA wordt gerekend uit gegeven subscores), Aldrete-niveaus per domein (subscores gegeven), AKI-graden 1–3 en urinedrempels, Lee-risico bij 0–2 factoren.
- Dagelijkse sessie: FSRS-kaarten (max 40, 15 nieuw per dag) met 2 trainer-opgaven ertussen (instelbaar), nooit geoefend en zwak (< 80 %) eerst.

### Nog te doen
- Puntenverdeling binnen een onderdeel (examensimulatie) is een schatting: bijstellen als het echte examen meer prijsgeeft.
- Twijfelitems nakijken (TE_CONTROLEREN.md, sectie Heelkundig zorgtraject).
- Examendatum invullen.

## Ziekteleer van het spijsverteringsstelsel (3e bachelor, 16–17 december 2026, lokaal, niet gepubliceerd)
- Vak `/spijs` in `src/vakken/spijs/` (amber, icoon soepkom): Start, dagelijkse sessie (FSRS per concept), Lezen (28 delen, 354 secties, 144 figuren) en Grote lijn, Ziektefiches (261), Tabellen (344 oefeningen), Oefenen, Trainers (casussen, rekenen, drempels, radiologische tekens, beelden, duels), Beslissen (41 beslisbomen), Proefexamen (50 vragen, 3 u, presets per docent), Oude examens (629), Rapport (klassiekers, docent × vaardigheid, heatmap, verwarringen, vergeetlijst).
- Bank (17/12): 3650 vragen, 646 misvattingen, 344 oefeningen, 41 algoritmes, 145 beelden, 629 oude vragen; alle oudConcept-verwijzingen (1130) gekoppeld.
- Herstel na de eindcontrole (`voorstellen/controle_spijs_site_2026-12-17.md`): beeldfiguren met meerdere panelen (geen afleider die zelf op de figuur staat), gegenereerde vragen erven `teControleren` (56 nu uit het proefexamen), `beeldVerklapt` uit het proefexamen, casusmotor verklapt het antwoord niet meer (sleutelwoordfilter) en heeft geen botsende of 0-jarige leeftijden, afleiders bij behandeling uit familie of orgaan (174 behandelcasussen), situatie als leesbare bijzin, uitleg bij "Juist."-vragen, dubbel label weg, tegelnamen lopen door in plaats van afgekapt (gedeelde `VakTegels`).
- Nog te doen: `/analyse` koppelen (lesstofkoppeling zlspijs ontbreekt nog); de 38 beeldLet-notities "niet verklappend" in `scripts/spijs/BEELDLET_RAPPORT.md` nalezen; examendatum invullen; verdeling, minima, straf en duur van het proefexamen zijn schattingen; publiceren na ja van de gebruiker.

## Biostatistiek tandheelkunde (1e bachelor THK, gestart 17 december 2026)
Plan (fase 0, zelf beslist; details in `../voorstellen/voortgang_thk-biostat.md`):
- **Apart vak voor tandheelkunde**: `src/vakken/thk-biostatistiek/`, id `thk-biostatistiek`, route `/thk/biostat`, kaarten `tbs:*`, hoofdstukken `TBS0`–`TBS13` (+`TBSZ1`–`TBSZ3`), kv `thkbs:*`, figuren `public/figs-thk-biostat/`, scripts `scripts/thk-biostat/`. Niets geïmporteerd uit geneeskundevakken (wel gekopieerd en aangepast).
- **Opleidingsscheiding**: `opleiding` in het register (weglaten = geneeskunde) en in de instellingen (standaard geneeskunde, gesynchroniseerd); Mijn vakken, zijbalk en vakkiezer tonen alleen de vakken van de gekozen opleiding, per jaar ("Tandheelkunde · 1e bachelor").
- Fase 0: `EXAMENANALYSE_BIOSTAT_THK.md`, `bronnen/thk-biostat/vragen/{OUD,CONCEPTEN}.json` (examenanalist).
- Fase 2: opleidingsscheiding, skelet, Lezen (H0–H13 + Z1–Z3, 22 figuren, woordcontrole), Grote lijn + kaart van het examen (18/9/7/6).
- Fase 3: vragenbank (`bronnen/thk-biostat/vragen/`, FORMAAT.md; ≥ 40 handgeschreven per hoofdstuk + varianten, stellingenpools, scenario's, PICO) → import; generatoren en trainers (toetskeuze, SPSS-uitvoer, designs, PICO, roos, formules, rekenen, diagnostiek/screening, RCT/forest/funnel, homeopathietest, intuïtie, misvattingen); proefexamen 40 (18/9/7/6, −1/3); oude examens per jaar + klassiekers; sessie (FSRS per concept); rapport per blok en vaardigheid; bronnen-pagina.
- Daarna controleur, CLAUDE.md, samenvoegen met main en deployen (toestemming gegeven in de opdracht).
- **Fase 2 klaar (18/12)**: opleidingsscheiding (schakelaar op Mijn vakken, vakken kiezen en Instellingen; zijbalk, vakkiezer, zoeken en beheerpagina volgen), vakskelet `/thk/biostat` (Start met leesvoortgang, Lezen H0–H13 + Z1–Z3 met 22 figuren, KaTeX en tabellen, Grote lijn met kaart van het examen, Examenkaart), validatie en tests. Lint, test, build en validate slagen. Niet gecommit.
- **Fase 3a klaar (18/12)**: vragenbank geïmporteerd (`node scripts/thk-biostat/import.mjs`: 704 bankvragen met 1470 varianten, 97 stellingenpools, 72 scenario's, 37 PICO/PIRT, 82 oude vragen, 113 concepten; 42 items te controleren), gemeenschappelijk opgaveformaat (`types.ts`, `Opgave`/`Generator`, leeg register `gen/index.ts`, `ui/Visueel.tsx` met fallback), kaarten `tbs:v|st|sc|pico|ex|gen|concept`, geen herhaling (`gezien.ts`, ≥ 90 % verschillende vragen per hoofdstuk bij 200 trekkingen: slaagt voor H1–H13), eigen vraagweergave (`ui/Kaart.tsx`, `ui/Reeks.tsx`), pagina's Oefenen en Sessie (FSRS per concept, om beurt per blok, tempo volgens examendatum), Start met echte sessiekaart en kerncijfers, rapport `bronnen/thk-biostat/vragenbank.md`. Schermen in `bronnen/thk-biostat/schermen/fase3a/`.
- **Fase 3b-1 klaar (18/12)**: 26 generatoren (toetskeuze 3, SPSS-uitvoer 7, roos 1, formules 4, rekenen 9, forest/funnel 2) en de pagina Trainers (`/thk/biostat/trainers`, zes tegels, `?g=`). Tekeningen voor SPSS-tabellen (horizontaal scrollbaar op gsm), roos, forest en funnel. Tests: `gen/gen.test.ts` (300 seeds per generator, herberekening, ondubbelzinnige roos, varianten over 1000 seeds) en `gen/spss.test.ts` (afgeleide waarheid uit de afgedrukte tabellen). Beslissingen: Fisher/χ²-valstrik = kleine tabellen waar Pearson significant is en Fisher niet; regressie-BI zonder BI-kolommen = B ± 2 SE; post-hoc alleen Bonferroni; toetskeuze-scenario's alleen waar de samenvatting de keuze regelt. Weinig varianten (bewust, begripsvragen): `toets-niet` 12, `formule-df` 7, `formule-bi` 24, `formule-alfa` 29. Schermen in `bronnen/thk-biostat/schermen/fase3b1/`. Niet gecommit.
- **Fase 3c klaar (18/12, laatste bouwfase)**: de zes interactieve pagina's van fase 3b-2 staan nu in het register en in `App.tsx` (PICO-bouwer, Design-herkenner, Diagnostiek, Homeopathietest, Intuïtie, Misvattingen; groep oefenen). Nieuw: **Proefexamen** (`/thk/biostat/examen`; `examen.ts`: 40 = 18/9/7/6 via vaste plaatsen per concept uit §7 van de analyse, klassiekers zwaarder (gewicht 1 + aantal jaren), minder geziene kaarten zwaarder, max. 2 per concept, nooit onzeker/zonder opties/te controleren/buitenScope; presets Echt examen, Per blok, Alleen klassiekers, Mijn fouten; timer standaard 90 min = schatting; verslag met ruwe score, op 20, op 18 (90 %), per blok, per vraag alle waarom's en "Lees dit na"; `db.examens` met `config.vak = 'thk-biostatistiek'`, perHoofdstuk = per examenblok, logs `lab:<gekozen>@<juist>`), **Oude examens** (`/thk/biostat/oud?t=<jaar|klassiekers>`: per jaar per blok, chips, bladeren of reeks; Klassiekers per groep met jaren), **Rapport** (`rapport.ts`: per blok en vaardigheid met trend, voorspelde score op 20 met Beta-schatting per examenblok en 90 %-interval, "dit vergeet je steeds", verwarringsparen, leesvoortgang, proefexamens), **Bronnen** (`/thk/biostat/bronnen`). Start: kerncijfers voorspelde score en laatste proefexamen. Tests `examen.test.ts`, `rapport.test.ts`, `routes.test.ts`. Schermen in `bronnen/thk-biostat/schermen/fase3c/`. Niet gecommit.
  - Beslissingen: onzekere oude vragen (antwoord onzeker of zonder opties) worden nergens meer gelogd en tellen niet in de stand van een reeks (`Reeks.tsx`); `buitenScope` (alleen `2324-m04`) zit niet meer in de conceptpool van de sessie (`odds-ratio` heeft genoeg andere kaarten). Zonder examendatum rekent het tempo van nieuwe concepten met begin januari 2027 (`EXAMEN_SCHATTING = '2027-01-04'`, `tempoDagen` in `opslag.ts`); de aftelling blijft leeg. "Mijn vakken" kreeg geen extra kerncijfers (gedeelde `Stand`-vorm, andere vakken niet geraakt).
- Nog open: controleur over het hele vak, de 42 items `teControleren` nakijken, samenvoegen met main en publiceren (na ja van de gebruiker).

## Biologie THK (17 december 2026) — fase 1
Nieuw vak voor 1e bachelor tandheelkunde, in worktree `anatomie-trainer-thkbio` (tak `thk-biologie`). Niet gecommit, niet gepusht.

**Klaar**: register (`biologie-thk`, `/thk-bio`, groep "1e bachelor THK"), Start (sessiekaart = leessessie), Lezen (H0–H11 + oude examenvragen met uitleg + niet verwerkt; 236 secties, 93 figuren, 5 formules, woordcontrole), Grote lijn, Vergelijken (54 tabellen: 50 woordelijk + 4 samengesteld uit letterlijke citaten), Zoeken, `scripts/thkbio/rapporten.mjs` in `npm run validate`, test `biologie-thk.test.ts`.

**Kleine beslissingen**
- Icoon `Leaf`, tint roze (#be185d): de groene en blauwgroene tinten zijn al bezet (epi, zorg, celbio, Ontleedkunde THK).
- Vaste pagina's die nog niet bestaan (Oefenen, Proefexamen, Oude vragen, Rapport) staan al in het register met een lege staat "komt binnenkort", zodat de indeling nu al klopt.
- Dagelijkse sessie = 5 secties lezen (eerste die nog niet begrepen zijn) tot de vragenbank er is; "Mijn vakken" telt begrepen secties als "gestart".
- Vergelijken: geen enkele tabel zelf ingevuld. Waar de samenvatting geen tabel heeft (prokaryoot/eukaryoot, aangeboren/verworven, MHC I/II, vergelijkende biologie) zijn de cellen letterlijke zinsdelen met bron; wat ontbreekt is "·". Osmoregulatie zit niet in de diergroepentabel (de samenvatting beschrijft die alleen voor vissen; aparte tabel).
- Markers: de lijst uit de LEESMIJ plus `dia-notitie`, `herexamen` en `eigen uitwerking` (komen in de bron voor).
- `isThkBioExamen` staat al in `lib/vakken.ts`, maar het anatomierapport (`RapportPage.tsx`) sluit Biologie-examens nog niet uit: pas nodig in fase 4 (proefexamen), en Ontleedkunde THK wijzigt diezelfde regel.

### Ronde 2 (18 december 2026): vragenbank, wat als, tandfilter
**Klaar**: bank gekopieerd (83 oude vragen, 276 stellingen, 471 begrippen; `EXAMENANALYSE_BIOLOGIE_THK.md` in de repo), Oude vragen (`/thk-bio/oud`, per zitting, labels, dia of figuurbeschrijving), Oefenen (1015 vragen: oud 83, juist/fout 276, welke-is-fout 137, begrip-MC 471, wat-als 30, labowaarden 18; filters hoofdstuk, soort, tand, klassieker, zonder twijfel, mijn fouten), Begrippen (flashcards met FSRS), Wat als? (7 netwerken, 50 ingrepen), tegel "Tandarts" op Start. Bankcontroles in `rapporten.mjs`, `bank.test.ts`, teControleren in `scripts/te_controleren.py`.

**Kleine beslissingen**
- Netwerken zonder padafleiding: elk gevolg staat letterlijk in de data met zijn kop, omdat negatieve feedback een tekenrekening onbetrouwbaar maakt. Ingrepen met < 4 gevolgen staan alleen op de pagina (geen 4-optievraag mogelijk zonder te verzinnen).
- Labowaarden: binnen een familie zijn er soms maar 3 te onderscheiden oorzaken; de vierde optie komt dan uit een andere familie (andere as of ander orgaan), met als waarom wat die oorzaak wél zou geven.
- Begrippen ook als meerkeuze (definitie kiezen; afleiders = definities van andere begrippen uit hetzelfde hoofdstuk, nooit één die de term noemt).
- Flashcards: FSRS per begrip (zoals de flashcards van epidemiologie); de sessie per concept volgt in fase 4.
- `type: 'thkbio'` alleen in logs en kaarten, niet in `VraagType` (geen wijziging in `questions.ts` nodig: het vak heeft een eigen runner en kaarten komen nooit in `SessieRunner`).
- Tegel "Tandarts" met icoon `Stethoscope` (geen tandicoon in de gedeelde lijst; `Icoon.tsx` niet nog eens gewijzigd).
- Oude vragen 1, 21 en 31 (geen juiste optie zonder figuur) tonen alleen de uitleg en worden niet gelogd.

**Samenvoegen (18/12)**: lokaal gecommit op `thk-biologie` en origin/main (Ontleedkunde THK, Biostatistiek THK met opleidingsscheiding) samengevoegd; Biologie staat nu onder `opleiding: "tandheelkunde", jaar: "1e bachelor"` (eigen JAREN-regel weg). Niet gepusht.

**Fase 3 (18/12)**: grafiektrainer (`gen/grafiek.ts`, 17 generatoren), rekentrainer (`gen/reken.ts`, 7), herkennen (`gen/herken.ts`: embryostadium, potentie, 7 structuurformules), experimenten (`gen/experiment.ts`: 3 transplantatieproeven, 8 experimenten in twee richtingen), volgorde (`gen/volgorde.ts`, 10 sleeplijsten), eigen SVG's (`ui/Visueel.tsx`) ook bij oude vragen 2, 13, 47, 65, 74 en 80, O₂-verkenner met schuifjes na O₂-vragen. Alles in Oefenen (nieuwe soorten). `gen/gen.test.ts`: 300 seeds per generator + herberekening. Gecontroleerd in de browser: structuurformules, embryo's, hart, grafieken (computer), sleeplijst slepen en controleren, verkenner (gsm). Niet bekeken: donkere modus van de nieuwe figuren.

**Fase 4 (18/12)**: proefexamen (`examen.ts`, puur en getest: 20 MC/45 min, 6 feit / 7 gevolg (≥ 2 NIET) / 4 beeld / 1 foute stelling / 1 experiment / 1 vrij, per hoofdstuk volgens §7 van de examenanalyse, alle 7 A-concepten, alleen 4 opties met 1 juiste, presets 20/10/40, fout −1/3 instelbaar, blanco 0 of −1/4, melding "verdeling en vorm zijn een schatting"), sessie per concept (`meta.ts`, `plan.ts`, `laad.ts`: `bt:concept:<sectie-id>`, tot 3 vragen van verschillende soort per concept; vervangt de leessessie; nieuw per dag en max per sessie instelbaar op Start), rapport (`rapport.ts`: heatmap hoofdstuk × soort, vergeetlijst, verwarringsparen, voorspelde score, proefexamens; anatomierapport sluit Biologie-examens nu uit), video's (159 koppelingen → 131 secties via `scripts/thkbio/videos.mjs`, in Lezen onderaan en op `/thk-bio/videos`).

**Kleine beslissingen (fase 4)**
- Een concept = een sectie van de samenvatting (de bank heeft 312 losse concepttags, vaak met 1 vraag; per sectie zijn er genoeg vragen om te wisselen). De A-concepten van het proefexamen gebruiken wel de tags (+ vaste tags voor generatoren in `meta.ts`).
- Vrije vraag = rekenen, experiment of een oude volgordevraag met opties; sleeplijsten niet in het proefexamen (geen giscorrectie mogelijk).
- `gegeven` bevat nu de optieteksten (`lab:<gekozen>@<juist>`, max 80 tekens) in plaats van letters; oude letterlogs telt het rapport niet als verwarring.
- Voorspelde score: per hoofdstuk de laatste 30 antwoorden, gewogen met de examenverdeling, alles ingevuld; vanaf 30 antwoorden.
- `paginas/Binnenkort.tsx` weg (niet meer gebruikt).

**Herstelronde na de controle (18/12, `voorstellen/biologie-thk/controle_site.md`)**: E1 `bank.test.ts` slaagt nu zonder vlag (eigen timeout 60 s, 20 seeds voor begrip en welke-is-fout); E2 labo-oorzaken zonder hints tussen haakjes (test: geen "(" in een labo-optie). Klein: experimenten "wat toont het aan?" met 3 foute besluiten over hetzelfde experiment (`fout` in `EXPERIMENTEN`, elk met reden uit de samenvatting), "wie?" eerst uit dezelfde familie; summatie komt nooit exact op −55 mV uit (H4 "overschrijdt"); "dalend = drinkt" en de zin over de undershoot weg; proefexamen hooguit één vraag per groep (`groepVan`: AP-grafieken, O₂-grafieken, wat/wie van één experiment, wel/niet van één ingreep); label-opties ("Lijn 2", "Spoor B") loggen hun `betekenis`, het rapport negeert labels en letters; labo-afleiders uit een andere familie nooit als ze ook passen (`pastOok`, `ook` bij diabetes type 1: veel urine, H6); netwerken in hoofdstukvolgorde; rapportkoppen breken af; ?soort= tijdens een reeks begint opnieuw; 4 of meer grafieken in twee kolommen ook op gsm; steroïdmethyl op C10 zichtbaar; geen rand rond O/N; O₂-verkenner zonder afgiftegetal; embryoherkenning zonder 8-cellig stadium; B-celvolgorde: antigen én cytokines in één stap (4 items).

**Open**: oude vraag 81 begint met "Vervolgvraag (…)" en sommige oude vragen missen een waarom per foute optie (bank, niet in de site te verbeteren); eigen tekening voor oude vragen 16, 18, 49/50, 71, 73 (16 zou met de osmolariteitscurve het antwoord verklappen; 18 is onvolledig overgeleverd), `/analyse`, controlevragen per sectie in Lezen, de 14 items met `teControleren` nakijken.
## Morfologie der tanden (1e bachelor tandheelkunde, vanaf 17 december 2026)
Opdracht: `../tandheelkunde/Morfologie der tanden/PROMPT_SITE_MORFOLOGIE.md`. Formaat van de inhoud: `src/vakken/morfologie/FORMAAT.md`.

### Plan (fases)
0. Bronnen + code lezen, `EXAMENANALYSE_MORFOLOGIE.md` (agent examenanalist).
1. Registratie, opleidingsindeling, Lezen (H0–H6 + Z1), tandrecords + kenmerkentabel (26 records), Tandfiches, FDI-drill, tests.
2. Beeldbank (≥ 150 beelden, alle 24 types) + herkenningstrainer in 6 stappen.
3. Uitzonderingen- en stellinggeneratoren uit de kenmerkentabel; doorbraak- en leeftijdstrainer met SVG-tandenboog.
4. Tekentrainer (kaders op schaal ×3, overlay prof, checklist, klikvragen, open vragen).
5. Sessie, Oefenen, Examen (18 MC giscorrectie + 2 open), Rapport, preset proefexamen 10-12-2026.
6. Controle (agent controleur), documentatie, publicatie.

### Beslissingen
- **Eigen werkkopie**: in `anatomie-trainer/` werkte een andere chat (tak `thk-ontleedkunde`, niet-bewaarde wijzigingen) en in `anatomie-trainer-pmz/` een derde (mondzorg). Morfologie is gebouwd in de git-worktree `anatomie-trainer-morf/` (tak `morfologie`, vanaf origin/main b373fd2) en wordt van daaruit naar `main` gepusht. Zelfde repo, dus "binnen anatomie-trainer".
- **Opleidingsindeling**: nieuw optioneel veld `opleiding` in `VakInfo` (standaard Geneeskunde). Alleen als er vakken van twee opleidingen zichtbaar zijn, groepeert "Mijn vakken" eerst per opleiding. De andere tandheelkundevakken in aanbouw (ontleedkunde, mondzorg) gebruiken nog een eigen `jaar`-etiket; bij hun samenvoeging `opleiding: "tandheelkunde"` zetten.
- **Lezen** toont H0–H6 + Z1 (grote lijn). Z2 (oefenvragen) zit in de vragenbank, Z3 (verantwoording) niet op de site.
- **Geen video's**: de goedgekeurde kanalen (Ninja Nerd, Kenhub, Professor Dave) hebben geen lessen over tandmorfologie per tand.
- **Werkverdeling**: examenanalist; vragenmaker A (tanden, kenmerken, regels); vragenmaker B (vragen, open, tekenen, leeftijd + proefexamenbeelden); beeldbank-agent (beelden, tekeningen); bouwer (code). Elk schrijft alleen zijn eigen bestanden.
- Examendatum: leeg tot de gebruiker ze invult (januari, exacte datum niet in de bronnen tenzij de examenanalist ze vindt).

### Stand fase 1 (bouwer, 18/12)
- Klaar: registratie (`Vak`, `mo:`, `isMorfKaart`, `maakVraagVoor` → null voor `morf`, register, routes lui, `useMorf`, tint #2f6f8f, eigen tandicoon, zoeken), opleidingsindeling (`opleiding`, `groepeerVakken`, `jaarLabel`; Mijn vakken, Vakken kiezen, zijbalk, beheer), `scripts/morf/extract_samenvatting.py` (77 + 5 secties, 81 figuren, woordcontrole), Lezen met klikbaar FDI-gebit en leeftijdsschuif, `schema.ts` + `inhoud.ts`, `fdi.ts`, `doorbraak.ts`, `kader.ts`, `score.ts`, `ui/Tandenboog.tsx`, Start, `scripts/validate_morf.ts` in `npm run validate`.
- Controles: lint, build, validate geslaagd; alle morfologietests slagen (ook tegen de echte tanden.json). Volledige `npm test`: alleen timeouts (5 s) in andere vakken door een overbelaste machine (andere agents), slagen met `--testTimeout=60000`.
- Fase 2 nodig: kaarten (`mo:*`) en `stand.ts` met echte totalen, Sessie, Oefenen (met `?hoofdstuk=`), Tandfiches, FDI-drill, herkenningstrainer (beelden.json), generatoren uit kenmerken/regels, doorbraak- en leeftijdstrainer, tekentrainer (tekeningen.json + `kader.ts`), proefexamen met `score.ts`, rapport. Op "Mijn vakken" toont de kaart nu "0 van 0 gestart · Vandaag klaar" tot er kaarten zijn.

### Stand fase 2–5 (bouwers A en B, 18/12)
- Klaar (A): `opgave.ts`, `kaarten.ts` (139 vragen, 24 herkennen, 24 stellingen, 26 doorbraak, 23 leeftijd (5 generatoren + 18 gevallen), 5 FDI, 56 tekenen, 20 open), generatoren in `gen/` (stellingen 6 varianten, doorbraakdrill 3, leeftijd 5, FDI 5, herkennen 6 stappen + meerkeuzevorm), `plan.ts`/`laad.ts`/`stand.ts` (echte totalen), pagina's Sessie, Tandfiches, Oefenen, Welke tand?, Uitzonderingen, Doorbraak en leeftijd, FDI-nummering; SessieKaart op Start. Klaar (B): Tekentrainer, Proefexamen, Rapport (`examen.ts`, `rapport.ts`, `ui/Tekenvlak.tsx`, `ui/Kader.tsx`), gum-icoon (`Eraser`).
- Beslissingen: FSRS per kaart (generatorkaarten tonen elke keer een nieuwe variant); tekenen en open vragen niet in de sessie/oefenreeks maar op `/morf/tekenen`; `teControleren` niet als nieuwe kaart in de sessie en niet in het proefexamen (behalve de preset proefexamen 10-12-2026, met chip); optioneel `inhoud/examenvragen.json` (`mo:ex:<id>`, met `zitting`) voor later echte examenvragen.
- Controles: lint, `npm test` (48 bestanden, 791 tests, met `--testTimeout=60000`), build en validate geslaagd. Browser (dev, 18/12): alle `/morf`-pagina's laden zonder fout op 1024 px en 375 px (donker), geen horizontaal scrollen (Vergelijk-keuzelijst in Tandfiches hersteld); herkenningsflow doorgeklikt.
- Open: `beelden.json` heeft nog geen `maskers` (0 van 160): verklappende labels op dia-beelden worden dus niet afgedekt; controleren door de beeldbank-agent of de controleur. Geen schermafdrukken bekeken (browserpaneel verborgen): visuele controle van maskers, spiegeling en licht/donker door de controleur. Fase 6 (controleur, publicatie) open.

### Medische praktijkvoering (2e bachelor, 18/12/2026, tak `mpv`, ronde 1 van de bouwer)
- Vak `mpv` geregistreerd (`/mpv`, Stethoscope, tint #0e7490). Samenvatting (219 secties, 11 figuren, woordcontrole geslaagd; beide H7-figuren met titel en bron), vragenbank geïmporteerd: 554 casusvragen, 128 oude examenvragen (120 deel B + 8 deel C), 48 open vragen (313 opbouwkeuzes, 124 visgraatoorzaken), 165 flashcards, 31 modelkaarten, 5 video's; 15 trainers; 310 concepten.
- 18/12 herstelronde code (na controle): voorvinken strenger (woordenlijst geeft 0, getest), veld `buitenModel` voor open vragen (niet in proefexamen, label "Ander model"), `kiesOpen` liefst examencasus, waarschuwing bij onbeantwoorde vragen, H7-figuren naast elkaar. Import van OUD.json/OPEN.json nog te draaien door de hoofdsessie.
- Keuzes: eigen weergave in plaats van de gedeelde `VraagRunner` (vormen kies/rangschik/sorteer); deelpunten bij "kies de k beste" = juist gekozen / k (schatting, het echte puntensysteem is niet gekend); rangschikken 1 − Σ|afstand| / max. Proefexamenverdeling hard in `examen.ts` (uit §3.1 van de examenanalyse, H14 bij H7, H6 alleen open): schatting. Eindscore op 20 = ¾ gesloten + ¼ open. Sessie: 2 vragen per concept (niet 3: veel concepten hebben maar 1–2 vragen). Open vragen met `teControleren` (woordlimiet onbekend) staan wel in het proefexamen. Sorteervragen mogen 3 items hebben (één oude vraag), keuzevragen minstens 4 opties. Video's: alleen goedgekeurde kanalen.
- Niet gedaan: patiëntreis (optioneel), controle door de controleur.
## Chemie (Tandheelkunde 1e bachelor, fase 1–2, 18 december 2026, lokaal, niet gepubliceerd)
- Gebouwd: registratie (`/chem`, opleiding tandheelkunde via de scheiding van origin/main 04a75a5, geen eigen opleidingsveld), samenvatting H0–H8 + Grote lijn met 130 figuren en 131 formules, Start (met slaagregel-rekenhulp en instellingen), Lezen (zoeken, notities, markers als chips, KaTeX, "Oefen dit stuk"), Grote lijn, Oefenen (fase 1 met 3 voorbeeldvragen, nu de bank en generatoren), Rapport (antwoord en verantwoording apart, goed gegokt, per hoofdstuk en vorm); Sessie en Proefexamen zijn plaatshouders.
- Beslissingen: het celscript is gekopieerd met Z3 (niet verwerkt) erbij; "geslaagd" = eindcijfer ≥ 10/20 (aanname); voorbeeldkaarten (`demo`) gaan niet in FSRS; tint #0891b2 (cyaan, naast het teal van ontleedkunde THK); examendatum 7/1/2027 en 60 min zijn schattingen; de sleeplijst komt uit `zorgtraject/ui/Volgorde`; antwoord- en verantwoordingsscore apart gelogd, FSRS op het minimum.
- Fase 2 (18 december 2026, tak `thk-chemie`, lokaal gecommit, niet gepusht):
  - Import: `node scripts/chem/import.mjs [--droog]` leest `bronnen/chemie/vragen/` (alleen lezen) en schrijft `inhoud/{hand,oud,stellingen,misvattingen,formules}.json`: 442 handgeschreven vragen, 22 oude examenvragen, 354 stellingen in 47 onderwerpen, 177 misvattingen, 58 formules (2 op het examen: bufferformule en kookpuntsverhoging). `node scripts/chem/data.mjs` schrijft `data/{zuurbase,oplosbaarheid,thermo,massa}.ts` uit de DATA-bestanden. `npm run validate` draait de import droog.
  - Kaarten: `ch:hand:<id>` (442, één kaart per vraag), `ch:ex:<id>` (22, met zitting), `ch:stel:<hoofdstuk>-<onderwerp>` (47 groepen; varianten "welke klopt", "welke klopt niet", "twee stellingen"), `ch:gen:<naam>` (28 generatoren). De 3 voorbeeldvragen zijn weg.
  - Generatoren H6–H8 (`gen/`): Le Châtelier (gas, zuur-base, mond; eigen SVG `evenwicht`), thermodynamica (ΔH uit bindingen en Hess, K uit ΔG°, ligging, omzettingsgraad, K bij andere T), zuur-base (pH zuur in de vijf gevallen + H₂SO₄, base/basisch zout, zouten en erosie, buffers incl. bloed en capaciteit, titratie met berekende curve als SVG `titratiecurve`, aminozuren pI/nettolading/Asp in eiwit, methylrood, ladingsbalans, zuursterkte), oplossingen (K_S→S, neerslag na mengen, gemeenschappelijk ion, erosie met SVG `cyclus`, kookpuntsverhoging, toniciteit, Henry, Raoult), "welke formule of aanname" per hoofdstuk (H6, H7, H8).
  - Varianten (geteld over 1500 trekkingen): H6 2374 generator + 47 hand, H7 3162 + 64, H8 3180 + 61. Per hoofdstuk 250 trekkingen met de gezien-logica: 250/248/244 verschillende vragen (stammen: 211/234/235; stellingvragen en sommige generatoren hebben een vaste stam en verschillen in de opties).
- Beslissingen fase 2: nieuwe vaardigheid `concept` (formulevragen); colligatieve eigenschappen vallen onder `oplossingen`; `figuurTekst` voor een figuur die alleen als tekst bestaat; spiegel-stellingen (tegengestelde waarheid, Jaccard ≥ 0,5 op woorden ≥ 4 letters) nooit samen; van de indicatoren alleen de kleuren van methylrood (de andere kleuren zijn niet afgelezen); Henry zonder CH₄/C₂H₆/C₂H₄/C₂H₂ (twijfel in de data); K_c van water ontbreekt in de bronnen en wordt niet gebruikt; hypothetische zouten "MX"/"MX₂" zijn toegelaten in K_S-vragen; zouten met een zuur kation én een basisch anion, Ca/Mg-fluoride, CaSO₄ en FeI₃ komen niet in de zoutvragen; tyrosine: wel pI (gemarkeerd te controleren, afgeleid), geen nettolading (pK_a2 en pK_a3 te dicht bij elkaar); nettolading alleen bij een pH waar de twee-vormenbenadering de exacte waarde op 0,02 benadert. `controle` op een opgave (alleen voor tests) laat `gen/gen.test.ts` het antwoord onafhankelijk herberekenen.
- Fase 3 (18 december 2026, tak `thk-chemie`, lokaal gecommit, niet gepusht): H1–H5-generatoren geïntegreerd (76 generatoren, ±27 000 generatorvarianten, 442 hand + 22 oude + 47 stellinggroepen; per hoofdstuk CH1–CH8 ≥ 233/250 verschillende vragen; 202 misvattingen), sessie met planning tot de examendatum (standaard 7/1/2027), oefenfilters (hoofdstuk, vaardigheid, oud examen, klassiekers, moeilijkheid), proefexamen, rapport, formulekaarten, rekenwerkplaats, flashcards, vragenbank-rapport.
  - Beslissingen: puntentelling proefexamen ½ antwoord + ½ verantwoording (schatting, niet bevestigd); giscorrectie voor chemie onbekend, standaard uit; 11 extra misvattingen voor de structuurgeneratoren; rekenwerkplaats en trainers loggen als `leren`; flashcards met eigen FSRS; examenlogs zonder FSRS; nieuwPerDag 12, maxPerSessie 30, extraZwak 6.
  - Niet bekeken in de browser: Lezen per sectie en de sleeplijst-vorm.
- Open: video's; puntentelling en giscorrectie van het chemie-examen bevestigen; publiceren (na een ja).


## Biofysica voor tandartsen (1e bachelor tandheelkunde, vanaf 17 december 2026, tak `thk-biofysica`; ronde 1 na de controleur naar main, 18/12)
Vak-id `biofysica`, naam "Biofysica", routes `/biofys`, `kv` `biofys:*`, kaart-id's `bf:…`, hoofdstukken `BF0`–`BF6` (`BFZ1`–`BFZ3` grote lijn, oefenvragen, niet verwerkt: alleen lezen), sectie-id `bf<H>-<slug>`, figuren en formularium in `public/figs-biofys/`. Analyse: `EXAMENANALYSE_BIOFYSICA.md` (andere agent).

### Plan in 6 fasen
1. **Registratie + opleiding + Lezen/Grote lijn** (klaar, 18/12): register met `opleiding: "tandheelkunde", jaar: "1e bachelor"` (opleidingsscheiding van main); Start, Lezen, Grote lijn, Oefenvragen (uitgewerkt, Z2); zoeken; validate; `fundamenten/regel.ts`.
2. (klaar, 18/12) **`fysica.ts` + rekengeneratoren + argumentatietrainer + flashcards/sessie met FSRS**: alle formules in één getest bestand (gecontroleerd tegen de uitwerkingen van Z2 en de werkzittingen); generatoren met wisselende getallen en symboolversie (KaTeX-opties), afleiders = benoemde klassieke fouten (½ vergeten bij mgh, diameter i.p.v. straal, rotatie-energie vergeten, dB optellen, E i.p.v. G, centripetaalkracht als extra kracht, drukverhouding i.p.v. Laplace, sin/cos, tekenfout potentiaal …); argumentatietrainer (antwoord + redenering, scoren zoals het examen; "bouw je redenering"); dagelijkse sessie (FSRS), Oefenen, flashcards.
3. (klaar) **Rangschiktrainer** (SVG-configuraties slepen), **juist/fout-reeksen van 5** per wet (stellingenbank met waarom), **grafiek-lezer** (assen als valkuil), **formulariumtrainer** (welke formule / welk traagheidsmoment / welke modulus).
4. (klaar) **Intuïtie-sliders** (Poiseuille r⁴, rollende voorwerpen, schaatsster, Bernoulli/continuïteit, Laplace, Doppler, dB en 1/R², staande golven, dipool, V_m).
5. (klaar) **Proefexamen + rapport**: ± 8 vragen met de verdeling uit de analyse, formularium open, geen giscorrectie, argumentatiestap; oude vragen (Z2 deel A) als vaste vragen; rapport per hoofdstuk × vaardigheid, "jouw klassieke fouten", voorspelde score; deelscore op 20 naar `fundamenten/regel.ts`.
6. **Controle en publicatie** (lint, test, build, validate, schermen; publiceren pas na ja).

### Beslissingen (fase 1)
- **Opleiding**: eerst een eigen `groepVan`/`vakGroepen` gebouwd; bij het samenvoegen met origin/main (04a75a5, Biostatistiek THK) bleek daar al een opleidingsscheiding te bestaan (`opleiding`, `OPLEIDINGEN`, `opleidingVan`, `jaarLabel`, `groepeer`, schakelaar geneeskunde/tandheelkunde). Die van main is gehouden; mijn eigen versie en `register.test.ts` zijn geschrapt. Biofysica staat in het register met `opleiding: "tandheelkunde", jaar: "1e bachelor"` en verschijnt zo in de groep "Tandheelkunde · 1e bachelor" (alleen als de schakelaar op tandheelkunde staat). Een vak met `jaar: "1e bachelor THK"` (andere takken) herkent main ook; overschakelen = die regel vervangen door `opleiding: "tandheelkunde", jaar: "1e bachelor"`.
- **Examendatum**: `STANDAARD_EXAMENDATUM = '2027-01-15'` in `biofysica/opslag.ts` (**schatting**, januari 2027); instelbaar op de startpagina, met knop "terug naar de schatting". Aftelling in kalenderdagen (`dagenTot`, getest).
- **Stand op Mijn vakken**: fase 1 telt gelezen secties van H1–H6 (`stand.ts`, lui geladen; `eenheid: "secties gelezen"`, `zonderSessie` zoals thk-biostatistiek). Vanaf fase 2 wordt dat het aantal gestarte kaarten. Er is nog geen sessie: de sessiekaart wijst naar de volgende sectie om te lezen.
- **Fundamenten**: `src/vakken/fundamenten/regel.ts` (puur, getest): `beoordeel({biofysica, biologie, chemie})` → gemiddelde, geslaagd (≥ 10 gemiddeld én elk deel ≥ 8), delen te laag, ontbrekend, overgedragen (≥ 12 bij gemiddelde ≥ 10 maar een deel < 8); `nodigVoor(deel, anderen)`. Nog geen pagina.
- **Extractie**: `scripts/biofys/extract_samenvatting.py` is een veralgemeende kopie van het cel/spijs-script: alles wat per vak verschilt staat in `VAK` bovenaan (bron, uitvoer, figurenmap, code, hoofdstukken, extra bestanden, markeringen). Nieuw t.o.v. spijs: markeringen `cursus` en `oud examen` (ook "*(oud examen, 2019)*"), Griekse letters in sectie-id's (ω → omega), een "*(les)* …"-alinea is geen lijstpunt, een kader loopt door tot de lege regel, het formularium-PDF wordt mee gekopieerd. Woordcontrole slaagt.
- **Weergave**: `ui/Blokken.tsx` en `ui/Tekst.tsx` zijn kopieën van spijs (zoals elk vak een eigen kopie heeft), met `figs-biofys` en de markeringen van dit vak; "oud examen" krijgt een opvallende chip. KaTeX via `celbiologie/ui/Formule.tsx` (hergebruikt).
- **Oefenvragen (uitgewerkt)** (`/biofys/oefenvragen`, groep Examen): Z2 per deel (A oude examens, B door de prof aangeduid, C bijkomend); per vraag eerst de vraag, de uitwerking klap je open (`splitsOefenvraag`, getest: verliest niets en verklapt het antwoord niet vooraf). Juist/fout-tabellen (A3, A15) en A11 tonen alleen de titel tot je openklapt.
- Icoon `Atom`, tint roze (#be185d); bij de merge met main (ronde 1) gewijzigd naar `Magnet` en violet (#7c3aed), want Chemie heeft `Atom` en Biologie THK dezelfde roze tint. Geen video's in fase 1 (er is geen `voorstellen/videos_biofysica.json`).

### Cijfers fase 1
7 hoofdstukken + 3 slotdelen, 187 secties (129 in H1–H6), 77 formules (alle 77 renderen met KaTeX, `throwOnError`), 33 figuren, 40 kaders (35 Let op, waarvan 30 genummerd in H0–H6), 20 oude examenvragen + 8 prof-vragen + 15 bijkomende uitgewerkt.

### Fase 2–5 (18 december 2026, in één doorloop; WIP-commits op `thk-biofysica`, niet gepusht)
- **Import**: `node scripts/biofys/import.mjs [--droog]` leest (alleen lezen) `tandheelkunde/Biofysica voor tandartsen/vragen/` (FOUTEN, WETTEN, STELLINGEN, ARGUMENTATIE, FLASHCARDS, GRAFIEKEN, OEFENINGEN, OUD, FORMULARIUM; ook `NAAM_*.json`) met Zod en schrijft `src/vakken/biofysica/data/*.json`. Faalt hard bij: niet precies 1 juiste optie of 1 sluitende redenering, onbekende fout-/wet-id, wet met < 5 stellingen of < 2 juiste/foute, sectie "Hn › kop" die niet bestaat. Video's uit `voorstellen/videos_biofysica.json` (alleen goedgekeurde kanalen) → `inhoud/videos.json`; een `bij` die de titel van een subsectie is, verhuist de video naar die subsectie.
- **`fysica.ts`**: alle formules (met bron per groep) + `TRAAGHEID`, `ROLFACTOR`. **`gen/oplossers*.ts`** (door twee hulpagents, nagekeken): per numerieke oefening `juist(g)` en `fouten[foutId](g)`; tweede keer dezelfde fout in één oefening = sleutel `<id>#2` (`foutNaam` haalt `#n` weg). `fysica.test.ts` herrekent **alle 198 numerieke oefeningen** en elke numerieke klassieke-foutwaarde (tolerantie per oefening, standaard 3 %).
- **Generatoren** (`gen/reken.ts`, `rang.ts`, `grafiek.ts`, `formularium.ts`; samengebracht in `alle.ts`): 165 varianten (`bf:gen:<oefening>`, andere getallen, factor 0,7–1,4) en 191 symboolversies (`bf:sym:<oefening>`, opties in KaTeX); afleiders = benoemde klassieke fouten (de naam staat in "waarom" en als chip "Klassieke fout: …"), aangevuld met ×2/÷2/×10/÷10 als een fout niet genoeg verschilt. 6 rangschiksjablonen (`bf:rang:*`, waarheid uit `fysica.ts`, "=" voor gelijke waarden), 50 juist/fout-reeksen (`bf:jf:<wet>`, altijd 5 stellingen uit 554, min. 1 juist en 1 fout, daarna de geldigheidsvoorwaarden), 4 grafiekgeneratoren met as-valkuilen, 3 formulariumgeneratoren (traagheidsmoment, modulus E/G/K/C, formule). `gen/gen.test.ts`: elke generator over 300 seeds.
- **Vraagweergave** (`ui/Vraag.tsx`): meerkeuze in twee stappen (antwoord, dan redenering: kiezen of "Bouw je redenering" met slepen, `ui/Sleep.tsx`, pointer events dus ook touch); juist/fout-reeks; rangschikken (slepen + pijltjes + "="); flashcard. Chips: oud examen, onvolledig overgeleverd, **Te controleren** (geel), tandheelkunde. **Score** (`score.ts`, getest): de helft voor het antwoord, de helft voor de redenering (sluitend 1, onvolledig ½, denkfout 0), geen giscorrectie; een fout antwoord met goede redenering krijgt deelpunten.
- **Sessie** (`plan.ts`, `laad.ts`, getest): FSRS per concept `bf:concept:<sectie>` (102 concepten; H0 niet), tot 3 vragen per concept van verschillende vaardigheid, minst geziene eerst; nieuwe concepten vroegste hoofdstuk eerst; "Te controleren" pas als er niets anders is. Twee logs per meerkeuzevraag: de vraag (soort = vaardigheid, `gegeven` = `fout:<id>,…`) en `<id>#red` (soort `argumentatie`). Flashcards (`bf:fc:*`) hebben een eigen FSRS-schema op hun pagina.
- **Oefenen** + trainers (Argumentatie, Rekentrainer, Rangschikken, Juist/fout, Grafieken, Formulariumtrainer = dezelfde pagina met een vaste selectie): hoofdstuk, vraagsoort 1–6, vaardigheid, oud examen, te controleren aan/uit. Het **formularium-PDF** opent in een paneel rechts (gsm: schermvullend), naast de vraag bruikbaar; ook in het proefexamen. `/biofys/formularium`: het formularium overgetypt (KaTeX).
- **Intuïtie** (`/biofys/intuitie`, `intuitie.ts` getest): 10 schuifjes (Poiseuille r⁴, rollen, schaatser, Bernoulli/continuïteit, Laplace, Doppler, dB en 1/R², staande golven, dipool, Nernst/V_m).
- **Proefexamen** (`examen.ts`, getest over 40 seeds): 8 of 10 vragen, profiel overgenomen uit de tabel "Aanbevolen proefexamen" van `EXAMENANALYSE_BIOFYSICA.md` (8: H2 3, H3 1, H4 2, H5 1, H6 1; 10: H2 3, H3 2, H4 2, H5 1, H6 2), per hoofdstuk de vraagsoorten uit die tabel, minstens één letterlijke oude vraag, geen twee vragen over hetzelfde concept. **Het gevraagde JSON-blok `examenprofiel` stond niet in de analyse**: het profiel is met de hand overgenomen. Geen "Te controleren", geen flashcards. Score op 20 (elke vraag even zwaar: schatting), tekst "Telt als deel Biofysica: ≥8/20 nodig" via `fundamenten/regel.ts`; daarna per vraag het modelantwoord met redenering, stappen, bron en "Lees dit na". Opgeslagen in `db.examens` met `config.vak = 'biofysica'` (uit het anatomierapport).
- **Rapport** (`rapport.ts`, getest): hoofdstuk × vaardigheid (concept, symbolisch, numeriek, rangschikken, grafiek, argumentatie; laatste 40 per cel), "jouw klassieke fouten" (uit `fout:` in de logs), voorspelde score (gewogen zoals het proefexamen van 10, samen met de laatste 3 proefexamens; pas vanaf 20 antwoorden).
- **Video's**: `/biofys/videos` en in Lezen (onder het juiste blok via `videoPlaats`). 44 video's bij 37 secties.
- **Controle**: `scripts/biofys/rapporten.mjs --valideer` draait nu ook `import.mjs --droog`, rendert alle LaTeX van wetten, formularium en vragen (ook gegenereerde, 3 seeds) en eist een tekening bij elke grafiekvraag. `--te-controleren` → `TE_CONTROLEREN.md` (via `scripts/te_controleren.py`).

### Bronproblemen (gevonden bij het herrekenen, niet aangepast in de bron)
- H2-les-29: de `foutFormule` met ¼ en ¾ geeft 1 kg, niet 2 kg; de oplosser gebruikt de versie met helften.
- H2-ws-08: "katrol vergeten" en "verkeerd traagheidsmoment" liggen binnen ± 1 % van het juiste antwoord (lichte katrol); in varianten vallen ze weg (×2/÷2 in de plaats).
- Afrondingen in de bron, tolerantie verhoogd: H2-les-05 (7 %), H3-les-03 (4 %), H2-ws-14c (5 %), H4-ws-09 (5 %), H6-les-01 (4 %), H6-les-11 (4 %).
- Niet gevarieerd (vaste getallen nodig, bv. gehele aantallen of afgeleide grootheden): H1-les-13/14/17, H2-les-24, H2-ws-09c, H2-z2-A9, H2-z2-A2, H2-ws-11a/b, H2-ws-14b/c, H3-z2-C4, H4-z2-A12, H4-z2-A20, H5-les-09, H6-les-04, H6-z2-A10, H6-z2-C11, H4-les-08, H4-z2-C6, H6-ws-10, H6-z2-C12, H6-z2-C15, H6-z2-A8a/b.
- Dubbele fout-id binnen één oefening (H6-z2-A10, H6-ws-01, H6-z2-C11, H2-les-02, H2-ws-09c, H3-les-04): opgelost met `#2`.

### Twijfels bij de grafiektekeningen (`data/grafiekTekening.ts`, eigen tekeningen)
- H3-gr-11 en H5-graf-foon-krommen: log₁₀-waarden op een lineaire as.
- H6-graf-v-puntlading: y-as heet "grootte (willekeurige eenheden)" (de vraag is net welke grootheid; V of E zou het antwoord verklappen).
- H3-gr-02/03/04: rek van dentine 0,014 gekozen.
- H4-graf-long-elastantie: hysteresis schematisch.
- Verschillende grafieken in willekeurige eenheden.
- H6-graf-vx/vy-uniform: vier lijnen in één grafiek.

### Cijfers fase 2–5
942 items: 253 oefeningen (bron), 165 varianten, 191 symboolversies, 149 argumentatievragen, 41 grafiekvragen + 4 grafiekgeneratoren, 58 formulariumvragen + 3 generatoren, 50 juist/fout-reeksen (554 stellingen), 6 rangschiksjablonen, 22 oude examenvragen (13 onvolledig overgeleverd); 255 flashcards; 101 klassieke fouten; 10 schuifjes; 68 bronitems "te controleren" (78 items met afgeleiden).

### Nog te doen / op te volgen
- Fase 6: publiceren pas na ja (de hoofdsessie pusht).
- Echte examendatum invullen als Toledo ze geeft; duur en puntenverdeling per vraag zijn niet gekend (schatting: gelijk, 15 min per vraag).
- Lopende tekst in de bron schrijft indices met `_` ("v_min"): sinds ronde 1 zet `tex.ts` (`wiskunde`) die in de vragen automatisch in KaTeX; in de samenvatting (Lezen) niet.
- `src/vakken/biostatistiek/biostat.test.ts` › spiegelparen zit dicht bij de 5 s-limiet en faalde één keer onder volle belasting (`npm test`); alleen gedraaid slaagt hij (niet van dit vak, niet aangepast).

### Ronde 1 na de controleur (18/12; `voorstellen/controle_biofysica_2026-12-18.md`)
- **Symboolversies** (`gen/reken.ts › mutaties`): nooit meer 2× én ½× van het juiste antwoord (dat verraadde het midden). Echte foutvarianten eerst: verkeerde macht (^4→^2, ^3→^2, ^2 weg of ^3), wortel vergeten, getalfactor vooraan vergeten, teller/noemer omgewisseld, sin/cos, teken (− → +); hooguit één schaalfout (×2) en nooit bij uitspraken (`isUitspraak`: ⇒, ∝, <, >, \text, pijlen): daar de richting omgekeerd (toe/af, groter/kleiner, ↑/↓). Symboolversies met minder dan 2 echte afleiders bestaan niet meer: **164 i.p.v. 191** (27 `bf:sym:`-id's vervallen; FSRS loopt per concept, de logs blijven). Tests in `gen.test.ts`.
- **Redeneringen** (`redeneringenVan`): alle in één vorm "Ik gebruik $…$ met de gegevens." (sluitend = eindrelatie, denkfout = benoemde foute formule of een mutatie, onvolledig = een tussenformule, alleen bij oefeningen met meer dan één formule). Zonder formules (7 oefeningen) geen redeneringsstap. Test: sluitend is in ≤ 50 % de langste (nu ± 21 %). **Vragenmaker**: in de bank (ARGUMENTATIE.json 149/149, OUD.json 9/12) is de sluitende redenering bijna altijd de langste; de bankteksten zijn niet herschreven (eigen verzinsel). Werk voor de vragenmaker: denkfouten en onvolledige redeneringen even lang en even specifiek maken.
- **Wiskunde** (`tex.ts`): `symTex` (symbolen van de bank → LaTeX: Grieks, Δ-afkortingen Dp/DT/dP, woordindices rechtop) en `wiskunde` (ruwe `x_y`, `_{…}` en `\cmd` buiten `$…$` in `$…$`); `alle.ts` haalt elke vraag door `wiskundeVraag`. Gegevens, gevraagd, titel, blokjes en rangschiklabels via `Rijk`. Validate faalt op ruwe index of LaTeX buiten wiskunde (`ruwBuitenMath`), ook een test.
- **Varianten met opgave**: de getallen worden in de opgavetekst vervangen (ook wetenschappelijke notatie en eenheidsvoorvoegsels: 55,50 mL ↔ 5,55·10⁻⁵ m³); alleen gegevens die ondubbelzinnig in de tekst staan variëren. Waar dat voor geen enkel gegeven lukt (6 oefeningen) blijft een vraag met alleen de gegevenslijst, `zonderSituatie`, niet in het proefexamen. Getallen tussen haakjes in de betekenis van een gevarieerd gegeven vallen weg; eenheid "-" wordt niet getoond.
- H4-ws-08: g = 10 staat nu bij de gegevens (`toon` in de oplosser). `vast`: ρ in H4-ws-16, n en λ₀ in H5-ws-16/19 (die twee hebben daardoor geen variant meer).
- Grafieken (`ui/Figuur.tsx`): kleinere viewBox en grotere letters (≥ 11 px op een gsm), indices als subscript (`SvgLabel`), curvelabels op verschillende plaatsen zonder overlap, aslabels vet en lichter in donker.
- Intuïtie: labels in KaTeX, Bernoulli-schuif vanaf 0,35 (geen negatieve druk; test). Video-beschrijvingen: Unicode-subscript (`import.mjs › indices`). Chip "Oud examen" alleen op letterlijke oude vragen; varianten en symboolversies krijgen "Gebaseerd op oud examen". Proefexamen: aftellende klok (richttijd, stopt het examen niet); H6 kan nu ook een symboolvraag geven. Rangschikken rollen: "(of glijden zonder wrijving)".
- Cijfers: 913 items (163 varianten, 164 symboolversies).

## Filosofie (ATHF) — tandheelkunde 1e bachelor (17–18 december 2026, fase 1–5, lokaal, niet gepubliceerd)
Vak van de opleiding **tandheelkunde** (worktree `anatomie-trainer-filo`, tak `filosofie`). Id `filosofie`, routes `/filo`, `kv` `filo:*`, kaartvoorvoegsel `fi:`.

**Klaar in fase 1**
- (Eigen opleidingsscheiding uit fase 1 vervallen bij de merge met main op 18/12: main's scheiding geldt, zie CLAUDE.md › Navigatie en een vak toevoegen.)
- Vak geregistreerd met Start, Lezen en Grote lijn. Start: kop met de examenvorm, een kaart "Nog geen sessie" (knop "Verder lezen" naar de eerste niet-begrepen sectie), tegels, kerncijfers, instellingen examendatum en examenduur (beide standaard leeg). Op "Mijn vakken": "x van y secties begrepen" (sinds de merge met main: knoppen Open vak en Lezen via `zonderSessie`).
- `scripts/filo/extract_samenvatting.py`: 12 hoofdstukken + 3 Z-delen, 81 secties, 4 figuren naar `public/figs-filo/`, woordcontrole slaagt (geen woord verloren).
- Zoeken (`BRONNEN`), `npm run validate` (`scripts/filo/rapporten.mjs`).

**Beslissingen**
- Elke `###` is een sectie, `####` blijft tussenkop: een filosofisch argument loopt over de hele ###-sectie en de id's blijven kort (`fi7-hybridisme`, `fi5-karl-popper-falsificatie`). Afwijkend van onco/zorg/spijs (daar is elke #### een sectie). `sectieBijKop` vindt ook ####-koppen (voor `bron` in de bank).
- Tint eerst roze (#db2777); bij de merge met main (18/12) goudgeel (#ca8a04), want Biologie THK in dezelfde groep is roze (#be185d). Icoon `Lightbulb`.
- Het gewone codeblok in H10 (ICIDH-schema met pijlen) wordt als tekstschema getoond, de BMI-formule (H8, `latex`) met KaTeX.
- Nog niet in het register: Wie zegt wat, Families, Oefenen, Trainers, Essays, Proefexamen, Oude examens, Rapport, Planning (latere fases). `/analyse`: geen data voor filosofie, niets toegevoegd.

**Datamodel (voor fase 2 en verder)** — formaat van de vragenbank: `src/vakken/filosofie/bank/FORMAAT.md` (geschreven door de vragenmakers; de bouwer leest, wijzigt niet). Kaart-id's, nooit hernoemen:
- `fi:beg:<begrip>` invulkaart (begrip ↔ omschrijving), `fi:stel:<id>` handgeschreven stelling, `fi:ess:<id>` essayvraag met bouwstenen, `fi:gen:<naam>` generator (o.a. stellingengenerator uit `uitspraken`), `fi:ex:<zitting>-<nr>` oude examenvraag (`vb2026-1` … `vb2026-15` = voorbeeldexamen), `fi:arg:<id>` argumentkaart, `fi:exp:<id>` gedachte-experiment.
- **FSRS alleen op `fi:concept:<tag>`** (zoals epidemiologie en spijs): de sessie kiest per vervallen concept een of meer opgaven; alle andere id's krijgen alleen logs. Concepttags uit `bank/concepten.json`. FI0 nooit in de sessie.
- Verbetering zoals op het examen: invul binair en streng (spelfout = fout, varianten uit de bank), stelling = juist/fout **en** reden (zonder reden 0), essay = zelf bouwstenen afvinken (gewogen), in volzinnen.

**Tien voorbeeldopgaven** (uit H5, H6, H7, H11 en Z2 deel A; niets verzonnen)
1. *Invul* (`fi:beg:falsifieerbaarheid`): "Volgens Popper is een uitspraak wetenschappelijk als duidelijk is wanneer ze onwaar zou zijn. Dat criterium heet …" → **falsifieerbaarheid** (H5 › IV. Pseudowetenschap = geen falsifieerbaarheid).
2. *Omgekeerde invul* (`fi:beg:hybridisme`): "Hybridisme: geef de omschrijving" → ziekte = een **schadelijke disfunctie**: schade en disfunctie elk apart noodzakelijk, samen voldoende (Wakefield) (H7 › 4. Hybridisme).
3. *Stelling juist* (`fi:ex:vb2026-12`): "Volgens Martin Heidegger is onsterfelijkheid niet alleen onwenselijk, maar ook onmenselijk." → **juist**: mens-zijn is een zijn-tot-de-dood; sterfelijkheid is de voorwaarde voor alle menselijke mogelijkheden (Z2 A12).
4. *Stelling fout, fout woord* (`fi:ex:vb2026-13`): "Normativisten vinden dat het concept ziekte geen enkele meerwaarde heeft in de gezondheidszorg." → **fout**, fout woord **normativisten**: het zijn de **eliminativisten** (Z2 A13).
5. *Essay met bouwstenen* (`fi:ex:vb2026-7`, 3 punten): "Welke drie problemen zijn verbonden met Poppers onderscheid tussen wetenschap en pseudowetenschap?" → bouwstenen: criterium = falsifieerbaarheid; te drastisch/te streng (niet elke schijnbare weerlegging is echt, ad-hochypothesen); tegenintuïtief (astrologie weerlegbaar, biomedische voorspellingen moeilijk); strookt niet met de praktijk (wetenschappers zoeken bevestiging). In volzinnen (Z2 A7).
6. *Ziektecalculator* (`fi:gen:ziekte`): "Neerslachtigheid na de dood van een partner: veel leed, maar een proportionele reactie (geen disfunctie). Is het een ziekte volgens het normativisme, het naturalisme en het hybridisme?" → normativisme **ja** (schade volstaat), naturalisme **nee** (geen disfunctie), hybridisme **nee** (beide nodig) (H7 › Normativisme, Naturalisme, Hybridisme; voorbeeld klinische depressie).
7. *Popper-check* (`fi:gen:popper`): "Is 'Alle zwanen zijn wit' wetenschappelijk volgens Popper?" → **ja**, ook al is ze onwaar: duidelijk wanneer ze onwaar is (één zwarte zwaan in Oceanië); en de psychoanalyse van Freud → **nee**, onduidelijk wanneer weerlegd, beschermingsmechanismen (H5 › Het zwanenvoorbeeld).
8. *Hume* (`fi:gen:hume`): "Kant: een bal op een kussen maakt meteen een kuil. Welke voorwaarde van Hume is hier niet noodzakelijk?" → **temporele prioriteit** (oorzaak en gevolg gelijktijdig); afleiders constante conjunctie (roken–longkanker), contiguïteit (trauma–stoornis jaren later) (H6 › Humes analyse van causaliteit).
9. *Deontisch vierkant* (`fi:gen:deontisch`): "Welke relatie is er tussen 'verplicht' en 'verboden'?" → **contrair**: nooit samen waar, wel samen onwaar; afleiders contradictoir, subcontrair, subaltern (H11 › Morele vs. niet-morele evaluatie).
10. *Gedachte-experiment* (`fi:exp:roodharige-kinderen`): "Roodharige kinderen worden structureel mishandeld en halen slechtere schoolresultaten. Welke correlatie is oorzakelijk, en hoe test je dat?" → **mishandeling ↔ schoolresultaten**: stop de mishandeling bij een groeiend percentage roodharige kinderen, dan zwakt de correlatie roodharig ↔ resultaten af (H6 › Een gedachte-experiment: roodharige kinderen).

**Fase 2 en 3a (18 december 2026, lokaal, tak `filosofie`)**
- Bank ingelezen: `schema.ts` (Zod, strikt), `bank.ts` (validatie + indexen), `kaarten.ts`, `opgaven.ts`, `controleer.ts`, `gen/stelling.ts`, `ui/Kaarten.tsx` + `ui/Reeks.tsx`, pagina's Oefenen, Wie zegt wat (+ fiche), Families. Register: Wie zegt wat en Families (leren), Oefenen (oefenen). Startkaart leidt naar Oefenen.
- Aantallen: 206 invulkaarten (`fi:beg`, elk ook omgekeerd), 330 stellingen, 83 essays (kaart bestaat, essaytrainer in fase 4), 11 generatoren (alles + 10 hoofdstukken), 15 voorbeeldexamenvragen (6 invul + 6 stelling oefenbaar, 3 essays in 3b), 43 argumenten, 16 experimenten, 249 conceptkaarten.
- **Vormfout hersteld**: `FI6.json` `fi6-st26` had `"concepten": []` → `["natuurwetenschappen"]` (natuurwetten noodzakelijk/toevallig waar; die uitleg staat in H6 › Wetenschappen en hun methoden, het begrip in FI2).

**Beslissingen fase 2–3a**
- `uitleg` van een stelling mag leeg zijn (5 stellingen in FI5); getoond alleen als ze niet gelijk is aan `reden`.
- Dubbele id's: uniek per soort. Stromingen delen bewust hun id met het begrip; `trolley-problem` en `sluier-van-onwetendheid` (begrip én experiment) en `instemming` (begrip én argument) mogen, want ze krijgen een ander kaartvoorvoegsel.
- Examenvragen met `verwijst: null` (A7–A15) worden gekoppeld via dezelfde tekst, `…-a<nr>` in de id of de Z2-code in de uitleg (`examenItem`, getest). De prof-tekst met "… …" wordt één gat; het aantal stippellijnen komt uit `woorden`.
- Stam-uitzonderingen in de invultest: `noodzakelijke-voorwaarde` ("voorwaarde" staat in de zin) en `harmful-dysfunction-analysis` ("analyse"): bewust, zo gevraagd.
- Generator: redenvraag bij juist = "kies wat «lid» kenmerkt" uit de `kern`-velden van families.json (niets verzonnen); FI9 heeft geen bruikbare uitspraak, dus geen `fi:gen:stelling-fi9`. Een verwisseling met een woord dat al ergens in de zin staat wordt overgeslagen.
- Bekende zwakte (data): bij handgeschreven juiste stellingen is de juiste reden vaak langer en anders geformuleerd dan de afleiders ("Omdat …"), wat raadbaar is. Herschrijven = werk voor de vragenmakers.
- Oefenen raakt het herhaalschema niet (alleen logs); FSRS per concept komt met de sessie (fase 5). `concept` en `familie` staan in de adresbalk.
- Schermen bekeken in het Browser-paneel (1280 breed licht, 375×812 donker): invul juist/bijna/fout, omgekeerd, stelling juist (reden) en fout (fout woord geklikt, verkeerd woord geklikt), generatorstelling, Wie zegt wat, fiches Nagel (beide), Families. Playwright staat niet in node_modules (en `npm install` mag niet): statische schermafdrukken met de Chromium van ms-playwright in de scratchpad.

**Merge met main (18/12/2026)**: main's opleidingsscheiding (`Opleiding`, `OPLEIDINGEN`, `groepeer`, `groepLabel`/`jaarLabel`, `gevolgdeVakken`, …) en de nieuwe tandheelkundevakken overgenomen; onze eigen opleidingscode (`groepNaam`, `opleidingNaam`, opleiding-tabbladen bij het kiezen, Beheer gegroepeerd) weggegooid. Filosofie opnieuw ingevoegd in main's stijl: registerregel `opleiding: "tandheelkunde", jaar: "1e bachelor"`, prefix `fi:` (botst met geen ander prefix), `maakVraagVoor` null, routes, `useFilo`, kleur, iconen `Smile`/`Users`, zoekbron, validate-stap, uitsluiting in het anatomierapport.

**Fase 4: essaytrainer (18 december 2026, lokaal, niet gecommit)**
- `essay.ts` (puur, `essay.test.ts`): voorvinken (`raakt` van zorgtraject: EN van OF-groepen, accent-/hoofdletterongevoelig, stam), roosterscore (fractie × punten, afgerond op 0,05), skeletfeedback (gemist / onterecht / terecht weggelaten), volgordefeedback per positie (juist / zelfde rol / fout), volzin-check (bullets of nummering, zinnen < 4 woorden, < 5 zinnen = waarschuwing; > 10 zinnen = zachte melding; afkortingen en initialen splitsen geen zin).
- Pagina's `/filo/essays` (per hoofdstuk, filter soort en voorbeeldexamen, labels voorbeeldexamen A7–A9, Z2 Cx, eigen vraag, Te controleren, laatste score) en `/filo/essays/:id` (Blurten, Skelet, Opbouw met `zorgtraject/ui/Volgorde.tsx`, Schrijven met modelantwoord en rooster). Tekst in kv `filo:essay:<id>` (blurten en schrijven, 400 ms na de laatste toets).
- Kaarten: vorm `essay` in `kaarten.ts` (83 items + A7–A9 van het voorbeeldexamen met `examen: true`, zelfde kaart `fi:ess:<id>`); Oefenen zet essays niet in de reeks maar toont "Open een essay" (alleen essays gekozen = Start opent een willekeurig essay).
- **Log-punten = roosterfractie (0–1)**, niet fractie × punten: zo blijven "alleen fouten" (`punten < 1`) en een later rapport gelijk aan de andere vormen; de examenpunten staan in `gegeven` (`essay:2,25/3|bullets,…`). Rating 3/2/1 bij ≥ 80 % / ≥ 50 % / minder.
- Volgorde binnen de kernpunten is vrij (twee gevraagde punten omgewisseld = goed), de rollen kader → kern → besluit niet.
- Voorvinken met het modelantwoord zelf: alle 83 ≥ 80 % (80 aan 100 %; fi11-es07 88 %, fi9-es01 en fi9-es03 92 %: alleen hun `besluit` zonder trefwoorden). Andersom is het ruim: de modelantwoorden van de andere essays van hetzelfde hoofdstuk vinken gemiddeld 49 % voor. Trefwoorden niet aangepast (niets duidelijk fout); de student bevestigt altijd zelf.
- Bekeken (Browser-paneel, eigen dev-server 5185): lijst (computer, gsm donker), filter voorbeeldexamen, A7 alle stappen, slepen in Opbouw op gsm-breedte (muis; touch via `touch-none` + pointer events zoals zorgtraject), bullets-waarschuwing, bevestigen (log + kv nagekeken), Oefenen met essays.

**Fase 3b: trainers, argumenten, experimenten, toepassing (18 december 2026, lokaal, niet gecommit)**
- 7 logische trainers in `gen/trainers/` (waarheid in code, `controle` = invoer voor de herberekening): Ziektecalculator (`fi:gen:ziekte`, H7: combo, positie, pluralisme/eliminativisme), Therapie of verbetering (`fi:gen:therapie`, H9, ook "enkel informeren"), Pervers volgens wie? (`fi:gen:pervers`, H11: Thomas vs Nagel, Nagels niveau, moreel/niet-moreel/onnatuurlijk, 2×2-tabel), Popper-check (`fi:gen:popper`, H5: falsifieerbaar, termen, vijf demarcatie-antwoorden), Hume (`fi:gen:hume`, H6), Deontisch vierkant (`fi:gen:deontisch`, H11: relatie en wat volgt), Epicurus en de dood (`fi:gen:epicurus`, uit argumenten.json). Pagina `/filo/trainers` (tegels met uitleg en bron, reeks van 10 of mix, `?t=<naam>`).
- `vormen.ts` + `ui/Vormen.tsx`: argumenten `fi:arg:<id>` (koppelen tegenargument → premisse met slepen via pointer events (ook touch) of tikken; welke premisse valt weg; welk tegenargument hoort erbij; wat is de conclusie; zet in volgorde met de sleeplijst van zorgtraject), experimenten `fi:exp:<id>` (wat wil het aantonen, tegen welke positie, wie bedacht het; die laatste alleen met een bedenker die niet in de beschrijving staat en ≥ 3 andere bedenkers), toepassing `fi:tp:<id>` (chip "eigen vraag", gele chip "Te controleren"). Pagina's `/filo/argumenten` en `/filo/experimenten` (fiche + reeks, filter `?h=`). Vier nieuwe vormen in Oefenen; trainers mogen in een reeks terugkomen zoals de generator (`HERHAALBAAR`). Alleen logs, `lab:<gekozen>@<juist>`.
- Aantallen: 7 trainers, 43 argumenten, 16 experimenten, 23 toepassingen. Test `gen/trainers/trainers.test.ts`: elke trainer 300 seeds × 3 moeilijkheden (één juist, 4 verschillende opties, waarom bij elke optie, juiste tekst niet in de vraag, kop bestaat, antwoord onafhankelijk herberekend uit eigen tabellen); elke argument-/experimentvorm over 20 seeds. `rapporten.mjs --valideer`: trainerbronnen, valtWeg, volgorde, afleiders, toepassingsopties.
- **Bewust weggelaten (niet in de bron)**: Thomas' oordeel over sadisme, voyeurisme e.d.; Nagels niveau van masturbatie (`niveau: null`, alleen bij Thomas gevraagd); Popper "ad hoc legitiem of problematisch" als aparte vraag (maar twee voorbeelden: staat in de uitleg); contrapositie van de subalterne relatie; slepen tussen verschillende argumenten (in de plaats: "welk tegenargument hoort erbij"). Epicurus heeft maar 4 verschillende vragen (3 tegenargumenten + 1 premisse met één tegenargument).
- Bekeken (Browser-paneel, eigen dev-server 5184): trainers (ziektecalculator met uitleg, Popper op gsm donker), argumenten koppelen (slepen met de muis en tikken, controleren), experimenten op gsm donker. Touch zelf niet met een echte vinger getest.

**Fase 5 (18 december 2026, lokaal, tak `filosofie`): sessie, proefexamen, oude examens, rapport, planning**
- Sessie `/filo/sessie` (`plan.ts` puur, `laad.ts`, `paginas/Sessie.tsx`): FSRS alleen op `fi:concept:<tag>`. Per vervallen concept 2 en per nieuw concept 3 opgaven (`PER_CONCEPT`) van verschillende vorm (invul, omgekeerd, stelling, gen, trainer, argument, experiment), minst geziene eerst; generator- en trainerkaarten en te controleren items achteraan. FI0 niet. Nieuwe concepten in een vaste volgorde (`nieuwVolgorde`: per hoofdstuk eerst voorbeeldexamen-concepten, dan de grootste pool; om beurt FI1→FI11), zodat sessie en planning overeenkomen. `interleave` vermijdt hetzelfde hoofdstuk/concept na elkaar. Beoordeling van een concept na zijn laatste opgave (`conceptRating`: alles juist 3, ≥ ½ 2, anders 1; bijna = ½). Eén essay per sessie als aparte stap "Open dit essay" (overlapt met de concepten van de sessie, niet te controleren, minst geoefend). Instellingen `nieuwPerDag` (8) en `maxPerSessie` (40) op Start.
- Proefexamen `/filo/examen` (`examen.ts` puur, `examen.test.ts`): 6 invul (streng), 3 essays (3 + 3 + 2, zelf scoren met rooster na het indienen, voorgevinkt), 6 stellingen (juist/fout + reden of fout woord + verbetering, geen feedback tijdens het examen), op 20. Hoofdstukverdeling gewogen met de omvang (woorden) van de samenvatting; essays ≥ 1 wetenschap (FI1–FI6) en ≥ 1 zorg (FI7–FI11), liefst verschillende soorten, verschillende hoofdstukken; geen te controleren items. Timer alleen als de examenduur ingevuld is. Varianten Proefexamen, Voorbeeldexamen van de prof (vb2026 A1–A15 met de modelantwoorden van de prof; `?zitting=`), Per hoofdstuk. Rapport per vraag (antwoord, model, bronlink, fout woord met verbetering), opslag in `db.examens` met `config.vak = 'filosofie'`; antwoorden worden gelogd (invul `inv:`, stelling `lab:`, essay `essay:x/y`). Een lopend examen blijft in een modulevariabele; een afgewerkt rapport wijkt voor `?zitting=`.
- Oude examens `/filo/oud`: per zitting met "Maak dit examen" en uitklapbare modelantwoorden. Nu alleen vb2026; Apollonia-zittingen toevoegen: zie CLAUDE.md.
- Rapport `/filo/rapport` (`rapport.ts`, `rapport.test.ts`): hoofdstuk × vaardigheid (begrip, stelling + reden, essay, trainers/argumenten), "dit vergeet je steeds" (2 × lapses + fouten ≥ 2), verwarringsmatrix uit `lab:` (juist/fout, redenen en getallen tellen niet), voorspelde score per vorm (laatste 30, proefexamens wegen voor de helft; "weinig gegevens"-waarschuwing): **schatting**.
- Planning `/filo/planning`: zonder examendatum uitleg + datumveld; anders nieuwe concepten gespreid tot 7 dagen voor het examen (`dagPlanning`), aantal per dag, waarschuwing + knop als `nieuwPerDag` te laag is.
- Mijn vakken (`useFilo`): vandaag (opgaven zonder het essay, zoals op Start), gestart, totaal, dagen tot het examen.
- Controles: lint, build, validate groen; `npm test` 2758/2760 met de bekende time-outs (biostat spiegelparen, morfologie stellingen), apart opnieuw gedraaid: groen; onco-snapshot teruggezet. Bekeken in het Browser-paneel (eigen dev-server 5186): Start met sessiekaart, sessie (4 opgaven + essaystap, conceptkaart bijgewerkt), proefexamen tot rapport incl. essays scoren, voorbeeldexamen via Oude examens, rapport, planning met en zonder datum, Mijn vakken; gsm in donker (Start, examen, rapport, planning). Bij het bekijken verbeterd: plaats van de vaste indienbalk onder de bovenbalk, staafjes van de proefexamens, voorbeeldexamen dat door een oud rapport geblokkeerd werd, telling Mijn vakken.
- Niet bekeken: timer (geen examenduur ingevuld), per-hoofdstukvariant in de browser (wel getest), echte touch.

**Open**: niet gepusht; examenduur en examendatum onbekend (leeg).
