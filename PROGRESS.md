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
- Herstel na de sitecontrole (`voorstellen/controle_epidemiologie_site_2026-12-16.md`): conceptlabel pas na het antwoord, "waarom" bij elke optie (ook examenverslag), juiste rekenfoutlabels (13 nieuwe), antwoord meteen bewaard bij het kiezen, grafiekvraag "wat kun je afleiden?", proefexamen volgt de verdeling per hoofdstuk (H8 0-1 ten koste van H1), moeilijke modus met juiste markering en vraagzin, verwarringsmatrix (ook Hill-koppelen), decimale komma, tegel Video's, epi-pagina's lui geladen (hoofdbundel 12,3 MB → 1,2 MB; bij opstarten samen 10,7 MB, de rest komt van andere vakken). Niet opgelost: de zwevende knop "Inloggen" (geldt voor de hele site, `components/Account.tsx`).
- Nog te doen: publiceren na ja van de gebruiker; dia-figuren (22, `_bron_samenvatting/figuren/`) pas na apart ja naar `public/figs-epi/` (nu alleen een verwijzing); examendatum invullen; strafpunt en duur zijn niet officieel; TE_CONTROLEREN nalezen; REKEN_H2/H5/H8.md zijn ingelezen maar de generatoren zijn op de samenvatting gebouwd, niet opnieuw tegen die bestanden nagekeken.
