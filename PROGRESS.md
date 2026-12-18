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

## Filosofie (ATHF) — tandheelkunde 1e bachelor (17–18 december 2026, fase 1–3a, lokaal, niet gepubliceerd)
Eerste vak van de opleiding **tandheelkunde** (worktree `anatomie-trainer-filo`, tak `filosofie`). Id `filosofie`, routes `/filo`, `kv` `filo:*`, kaartvoorvoegsel `fi:`.

**Klaar in fase 1**
- Opleidingen op de site: `VakInfo.opleiding` (ontbreekt = geneeskunde) en `groepeer()` in `register.ts`. Mijn vakken, vakkenkeuze (eerst opleiding kiezen), zijbalk en beheerpagina groeperen per opleiding en jaar ("Tandheelkunde · 1e bachelor"); lege groepen vallen weg. De kicker op de startpagina van elk vak toont nu ook de opleiding ("Geneeskunde · 2e bachelor").
- Vak geregistreerd met Start, Lezen en Grote lijn. Start: kop met de examenvorm, een kaart "Nog geen sessie" (knop "Verder lezen" naar de eerste niet-begrepen sectie), tegels, kerncijfers, instellingen examendatum en examenduur (beide standaard leeg). Op "Mijn vakken": "x van y secties begrepen" en "Verder lezen".
- `scripts/filo/extract_samenvatting.py`: 12 hoofdstukken + 3 Z-delen, 81 secties, 4 figuren naar `public/figs-filo/`, woordcontrole slaagt (geen woord verloren).
- Zoeken (`BRONNEN`), `npm run validate` (`scripts/filo/rapporten.mjs`).

**Beslissingen**
- Elke `###` is een sectie, `####` blijft tussenkop: een filosofisch argument loopt over de hele ###-sectie en de id's blijven kort (`fi7-hybridisme`, `fi5-karl-popper-falsificatie`). Afwijkend van onco/zorg/spijs (daar is elke #### een sectie). `sectieBijKop` vindt ook ####-koppen (voor `bron` in de bank).
- Tint roze (#db2777, vrij; violet en indigo zijn al van psychologie en biostatistiek), icoon `Lightbulb`; tabblad tandheelkunde bij het kiezen met icoon `Smile` (lucide heeft geen tand).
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
- Aantallen: 206 invulkaarten (`fi:beg`, elk ook omgekeerd), 330 stellingen, 83 essays (kaart bestaat, oefenvorm in 3b), 11 generatoren (alles + 10 hoofdstukken), 15 voorbeeldexamenvragen (6 invul + 6 stelling oefenbaar, 3 essays in 3b), 43 argumenten, 16 experimenten, 249 conceptkaarten.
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

**Open**: fase 3b (essays, argumenten, experimenten, toepassing), 4 (proefexamen, oude examens, rapport), 5 (sessie, planning); niet gepusht.
