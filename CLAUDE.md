# Anatomie Trainer — projectgids (voor volgende sessies)

Persoonlijke, **lokale** leer- en examenwebsite voor Anatomie I (en Histologie), 1e bachelor Geneeskunde KU Leuven. De figuren komen uit beschermde atlassen (Gray's, Sobotta, Delaere): **publiek gedeployed op GitHub Pages met uitdrukkelijke toestemming van de gebruiker**. Interface volledig in het Nederlands.

## Regels
- Werk enkel in `anatomie-trainer/`. Bronnen staan in `../histologie en anatomie 1/` (alleen lezen); ruwe biochemiebronnen in `bronnen/` (gitignored, nooit online).
- Meerdere vakken: een wijziging voor het ene vak mag inhoud, kaart-id’s of voortgang van het andere niet raken (`src/lib/regressie-anatomie.test.ts` bewaakt de anatomie-id’s).
- Verzin geen anatomische inhoud. Elk feit komt uit de samenvatting/dia's en heeft een `bron`. Twijfel → `"teControleren": true` en `python scripts/te_controleren.py` (genereert `TE_CONTROLEREN.md`).
- Na elke wijziging: `npm run lint`, `npm test`, `npm run build` moeten slagen; `npm run validate` controleert de inhoud (Zod + verwijzingen + bestaande figuren).

## Stack
Vite + React + TypeScript, Tailwind v4 (`@tailwindcss/vite`), Dexie (IndexedDB), ts-fsrs, Zod, vite-plugin-pwa, Vitest (+ fake-indexeddb), HashRouter. Python (pymupdf, python-pptx) voor extractie in `scripts/`.

## Architectuur
- `src/content/H*.json` — inhoud per hoofdstuk (`HoofdstukSchema` in `src/content/schema.ts`): `structuren`, `figuren` (labels als relatieve coördinaten 0–1, `maskers` dekken verklappende tekst af, `labelsGeschat`), `functievragen`, `casussen`, `volgordes`, `leerstukken`. `src/content/index.ts` laadt en valideert alles (eager `import.meta.glob`).
- `scripts/seed/*.py` + `common.py` — **eenmalige seeds** die de JSON schrijven. Na handmatige aanpassingen (editor/overzicht) niet opnieuw draaien. `scripts/copy_figs.py <hoofdstuk…>` kopieert figuren naar `public/figs/`. `scripts/extract_pdf.py` zet een PDF om naar tekst (`_extract/`, genegeerd door git).
- `src/lib/questions.ts` — `genereerKaarten(ctx)` maakt **stabiele kaart-id's** (`fig:`, `klik:`, `eig:`, `rev:`, `func:`, `casus:`, `volg:`, `etym:`, `letop:`, `verw:`, `inh:`, `open:`); `maakVraag(spec, ctx, opts)` bouwt de concrete vraag (afleiders: zelfde type + hoofdstuk, eerst `verwar`); `beoordeel(vraag, invoer)`.
- `src/lib/check.ts` — antwoordcontrole (afkortingen, synoniemen, uitgangsfout = "bijna" = ½ punt, stamfout = fout), meervoud, volgorde, klik.
- `src/lib/srs.ts` (ts-fsrs, rating 1–4), `db.ts` (Dexie: `kaarten`, `logs`, `kv`, `examens`; export/import JSON), `sessie.ts` (planner: vervallen + nieuw + zwak, geïnterleaved), `exam.ts` (giscorrectie, samenstelling, verdeling per gewicht), `planning.ts` (examenplanning: nieuwe kaarten ≥14 dagen voor het examen, 3 herhalingen), `stats.ts` (heatmap, vergeetlijst, verwarringen, voorspelling), `leren.ts`, `claude.ts` (open antwoorden via `/api/claude`).
- `scripts/devApi.ts` — Vite-dev-plugin: `/api/save-labels`, `/api/patch-structuur`, `/api/figs`, `/api/claude` (sleutel `ANTHROPIC_API_KEY` in `.env.local`, nooit in code). Alleen in `npm run dev`.
- `src/pages/*` — Home (dagelijkse sessie), Sessie, Leren, Oefenen, Examen, Rapport, Overzicht(+Structuur), Editor (`/editor`, dev), Instellingen. `components/VraagRunner.tsx` rendert alle vraagvormen (mc, typ, klik, multi, volgorde, kaart, open).

## Conventies
- Hoofdstukken: `H1–H8` (anatomie) en `Hist1, Hist3–Hist9` (histologie). Structuren met dezelfde naam in meerdere hoofdstukken worden gededupliceerd (`Bouwer.extern`/`alias`); verwijzingen (`verwar`, functievragen) mogen naar andere hoofdstukken.
- id's: `<prefix>-<slug>`, bv. `m-sternocleidomastoideus`, `botdeel-lingula-mandibulae`, `nerv-phrenicus`. Spieren moeten hun origo/insertie/innervatie met de **exacte Latijnse naam** van het botonderdeel/de zenuw noemen: daaruit worden de omgekeerde vragen automatisch afgeleid (`noemt()` in questions.ts).
- `bron`: `"H8 dia 18"` of `"samenvatting H8"`. Etymologie in het formaat `Gr. woord = betekenis` (wordt geparsed voor etymologievragen).
- Lesuren-gewicht voor het examen is benaderd met de omvang van het hoofdstuk in de samenvatting (veld `lesuren`).
- Examenstijl-vragen (`serie`, `bespreek`, `stelling`, `beschrijving`, `tweestellingen`, `gov` uit `grotevragen` in de hoofdstuk-JSON, zie `scripts/seed/gov.py`) staan in `questions.ts`; `bespreekDelen()` bepaalt de onderdelen. Zie `EXAMENANALYSE.md`.
- Tests: `src/lib/*.test.ts` (antwoordcontrole, vraaggenerator, planner, FSRS+Dexie, examenscore, planning, stats, leren).
- PWA: `npm run build && npm run preview`; installeerbaar op gsm (alleen lokaal/eigen netwerk gebruiken).

## Biochemie (`src/vakken/biochemie/`)
- Kern gedeeld: zelfde `Vraag`-formaat, `VraagRunner`, FSRS en Dexie (versie 1, ongewijzigd). `src/lib/vakken.ts` scheidt de vakken: biochemiekaarten beginnen met `bc:`, hoofdstukcodes met `BC`; `useKaarten` geeft standaard alleen anatomie. Instellingen, leesstatus en notities staan in `kv` onder `bio:*`.
- `inhoud/samenvatting.json` (uit `scripts/bio/extract_samenvatting.py`) en `inhoud/examenvragen.json` (uit `scripts/bio/bouw_examenvragen.py`). Figuren in `public/figs-bio/`.
- `data/stellingen-*.ts` (stellingen met `[waar|fout]`-plaatsen), `data/paden.ts`, `data/regeling.ts` (regulatoren en oorzaak-gevolgnetwerken).
- Waarheid van stellingen, rekenuitkomsten en kettingen komen uit code (`stellingen.ts`, `reken.ts`, `netwerk.ts`, `sequenties.ts`, `grafieken.ts`, `experimenten.ts`), nooit uit een taalmodel op het moment zelf.
- `kaarten.ts` bouwt alle kaarten; kaarten met `fsrs: false` (o.a. begrippen) zitten niet in de dagelijkse planning. Stelling-id’s zijn een hash van de tekst: een stelling herformuleren geeft een nieuwe kaart.
- Pagina’s in `paginas/`, routes onder `/bio`.
- `python scripts/te_controleren.py` schrijft ook het biochemiedeel; `python scripts/bio/examenanalyse.py` schrijft `EXAMENANALYSE_BIOCHEMIE.md`.
