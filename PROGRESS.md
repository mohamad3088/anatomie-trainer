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

## Biofysica voor tandartsen (1e bachelor tandheelkunde, vanaf 17 december 2026, tak `thk-biofysica`, fase 1–5 lokaal, niet gepusht)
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
- Icoon `Atom`, tint roze (#be185d). Geen video's in fase 1 (er is geen `voorstellen/videos_biofysica.json`).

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
- H6-graf-v-puntlading: y-as heet "?" (de vraag is net welke grootheid).
- H3-gr-02/03/04: rek van dentine 0,014 gekozen.
- H4-graf-long-elastantie: hysteresis schematisch.
- Verschillende grafieken in willekeurige eenheden.
- H6-graf-vx/vy-uniform: vier lijnen in één grafiek.

### Cijfers fase 2–5
942 items: 253 oefeningen (bron), 165 varianten, 191 symboolversies, 149 argumentatievragen, 41 grafiekvragen + 4 grafiekgeneratoren, 58 formulariumvragen + 3 generatoren, 50 juist/fout-reeksen (554 stellingen), 6 rangschiksjablonen, 22 oude examenvragen (13 onvolledig overgeleverd); 255 flashcards; 101 klassieke fouten; 10 schuifjes; 68 bronitems "te controleren" (78 items met afgeleiden).

### Nog te doen / op te volgen
- Fase 6: publiceren pas na ja (de hoofdsessie pusht).
- Echte examendatum invullen als Toledo ze geeft; duur en puntenverdeling per vraag zijn niet gekend (schatting: gelijk, 15 min per vraag).
- In de lopende tekst en sommige vraagteksten staan grootheden met `_` voor indices (bv. "v_min", "c_m"): zo staat het in de bron; KaTeX alleen tussen `$…$`.
- `src/vakken/biostatistiek/biostat.test.ts` › spiegelparen zit dicht bij de 5 s-limiet en faalde één keer onder volle belasting (`npm test`); alleen gedraaid slaagt hij (niet van dit vak, niet aangepast).
