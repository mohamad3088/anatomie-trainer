# Overdracht — Anatomie Trainer (context voor een volgende sessie)

## Wat is het
Een persoonlijke Nederlandstalige leer- en examensite voor **Anatomie I + Histologie** (1e Geneeskunde, KU Leuven). Live op GitHub Pages (gedeployed via GitHub Actions bij push naar `main`; de gebruiker gaf uitdrukkelijk toestemming om ook de beschermde atlasfiguren publiek te zetten). Broncode: map `anatomie-trainer/`, bronnen (alleen lezen): `../histologie en anatomie 1/`.

## Wat staat er op de site
- **Home / Daily session**: dagelijkse sessie met vervallen + nieuwe + zwakke kaarten (FSRS), geïnterleaved.
- **Leren**: per hoofdstuk structuren leren (kaarten met figuren, eigenschappen, etymologie, "let op", verwarringen).
- **Oefenen**: vrij oefenen per hoofdstuk/vraagtype, ook de examenstijl-types.
- **Examensimulatie**: MC met gokcorrectie, serie-figuurvragen, bespreekvragen en grote open vraag (GOV); presets "Anatomie I + Histologie (echt examen)", "Alleen anatomie", "Alleen open anatomie".
- **Rapport**: heatmap, vergeetlijst, verwarringen, voorspelling.
- **Overzicht / Structuur**, **Editor** (`/editor`, alleen dev), **Instellingen** (export/import JSON).
- PWA (installeerbaar), alle UI in het Nederlands.

## Inhoud
- Anatomie H1–H8 (`src/content/H*.json`, Zod-gevalideerd). Histologie is een apart vak (zie onderaan).
- Elk feit heeft een `bron`; twijfel = `"teControleren": true` (zie `TE_CONTROLEREN.md`). Er wordt **niets verzonnen**.
- 21 figuren met labels (H8 ×10, H2 ×4, H3 ×1, H6 ×3, H7 ×3); labels zijn geschat (`labelsGeschat`), verklappende tekst afgedekt met `maskers`.
- 6 grote vragen (H3/H6/H7) in `grotevragen`.

## Techniek
Vite + React + TypeScript, Tailwind v4, Dexie (IndexedDB, lokaal in de browser), ts-fsrs, Zod, vite-plugin-pwa, Vitest, HashRouter, `base: "./"`. Python (pymupdf, python-pptx) alleen voor eenmalige extractie/seeds in `scripts/`. Optionele Claude-API voor open antwoorden via dev-proxy (`/api/claude`, sleutel alleen in `.env.local`, nooit in code of live site).

## Belangrijkste code
- `src/lib/questions.ts`: genereert stabiele kaart-id's en concrete vragen (types: fig, klik, eig, rev, func, casus, volg, etym, letop, verw, inh, open + examenstijl: serie, bespreek, stelling, beschrijving, tweestellingen, gov). `beoordeel()` scoort.
- `src/lib/exam.ts`: examensamenstelling en score. `srs.ts`, `sessie.ts`, `planning.ts`, `stats.ts`, `check.ts` (antwoordcontrole met synoniemen/bijna-fout).
- `src/components/VraagRunner.tsx` rendert alle vraagvormen; `FiguurView.tsx` figuren + genummerde markers.
- `src/content/schema.ts`: datamodel (structuren, figuren, functievragen, casussen, volgordes, leerstukken, grotevragen).
- Seeds in `scripts/seed/`: eenmalig; alleen idempotente patchscripts (`figpatch.py`, `figuren_*.py`, `hist6_matrix.py`, `gov.py`) mogen opnieuw.

## Hoe examenstijl is bepaald
Vier Drive-mappen met oude examens/reconstructies/oefenvragen zijn vergeleken met de gegenereerde vragen; zie `EXAMENANALYSE.md`. Kern: benoem genummerde structuren op een figuur, "bespreek…", MC met "welke stelling klopt niet", combinatie-stellingen, histologie vooral foto-MC.

## Kwaliteit
`npm run lint`, `npm test`, `npm run build`, `npm run validate` slagen. Werkregels: zie `CLAUDE.md`; status: `PROGRESS.md`.

## Beperkingen
Figuurlabels geschat; reconstructies onvolledig; oude-curriculum-examens bevatten ledematen (buiten scope); voortgang zit lokaal per browser (export/import JSON om te verplaatsen).

## Idee voor volgende stap: meerdere vakken
Het datamodel en de generator zijn nu anatomie-gericht (structuren + figuren). Voor andere vakken eerst per vak onderzoeken hoe er geleerd en geëxamineerd wordt, dan een gedeelde basis (vakkenkeuze, FSRS, planning, rapport, opslag) scheiden van vak-specifieke vraagtypes. Plan eerst laten goedkeuren voor er gebouwd wordt.

## Celbiologie (derde vak)
Code in `src/vakken/celbiologie/`, routes `/cel`. 193 generatoren in examenstijl, 181 oude examenvragen, werkzittingen, interactieve tools, proefexamen (50 MC, +1 / −1/3). Architectuur: sectie "Celbiologie" in `CLAUDE.md`; status en beperkingen: `PROGRESS.md`; analyse: `EXAMENANALYSE_CELBIOLOGIE.md`; twijfelgevallen: `TE_CONTROLEREN.md`. Biochemie staat in `src/vakken/biochemie/`.

## Histologie (vierde vak)
Code in `src/vakken/histologie/`, routes `/histo`. Preparatenbank met 164 foto's uit dia's en werkzitting, gegenereerde foto- en kennisvragen, oude examenvragen, Atlas, Werkzitting, Kijkwijzer, Lezen en proefexamen (20 MC). Architectuur: sectie "Histologie" in `CLAUDE.md`; status: `PROGRESS.md`; analyse: `EXAMENANALYSE_HISTOLOGIE.md`. **Nog niet gepubliceerd**: eerst toestemming van de gebruiker voor de foto's.

## Psychologie (vijfde vak)
Code in `src/vakken/psychologie/`, routes `/psy`. Situaties waarin je het juiste begrip herkent, generatoren, oude examenvragen, lezen, begrippenkaarten, proefexamen (30 MC, +1 / −1/3) en rapport. Architectuur: sectie "Psychologie" in `CLAUDE.md`; status: `PROGRESS.md`; analyse: `EXAMENANALYSE_PSYCHOLOGIE.md`; twijfelgevallen: `TE_CONTROLEREN.md`. Gepubliceerd, met dia-uitsneden, op vraag van de gebruiker.

## Morfologie der tanden (1e bachelor tandheelkunde)
Code in `src/vakken/morfologie/`, routes `/morf`, kaart-id's `mo:…`, kv `morf:*`. 26 tandrecords (alle 24 types + 18/48 kort) met kenmerken per aanzicht, kenmerkentabel (47 kolommen), 18 regels, 139 meerkeuzevragen (o.a. alle 26 van het proefexamen 10-12-2026 met Z2), 20 open vragen, 14 tekenfiches, 18 leeftijdsgevallen, 160 herkenningsbeelden (uit de dia's, zonder tekst uitgesneden), 14 tekeningen van de prof met kaders en punten. Pagina's: Start, Sessie, Lezen, Tandfiches (+ Vergelijk, FDI-gebit), Oefenen, Welke tand? (6 stappen), Uitzonderingen, Doorbraak en leeftijd (SVG-tandenboog), Tekenen (kader op schaal, canvas, overlay, checklist, klikvragen, open vragen), FDI-nummering, Proefexamen (18 MC met giscorrectie + 2 open, preset 10-12-2026; preset "Oude examens" verschijnt vanzelf zodra `inhoud/examenvragen.json` bestaat), Rapport. Details in CLAUDE.md; twijfels in TE_CONTROLEREN.md (`scripts/morf/te_controleren.py`). Examendatum staat leeg tot de gebruiker ze invult.
