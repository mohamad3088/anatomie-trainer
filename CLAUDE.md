# Anatomie Trainer — projectgids (voor volgende sessies)

Persoonlijke, **lokale** leer- en examenwebsite voor Anatomie I, Histologie, Biochemie, Celbiologie en Psychologie voor artsen (1e bachelor) en Nier en urinewegen, MFP ademhalingsstelsel en Biostatistiek (2e bachelor), Geneeskunde KU Leuven. De figuren komen uit beschermde atlassen (Gray's, Sobotta, Delaere): **publiek gedeployed op GitHub Pages met uitdrukkelijke toestemming van de gebruiker**. Interface volledig in het Nederlands.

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
- `scripts/devApi.ts` — Vite-dev-plugin: `/api/save-labels`, `/api/save-preparaat`, `/api/patch-structuur`, `/api/figs`, `/api/claude` (sleutel `ANTHROPIC_API_KEY` in `.env.local`, nooit in code). Alleen in `npm run dev`.
- `src/pages/*` — Home (dagelijkse sessie), Sessie, Leren, Oefenen, Examen, Rapport, Overzicht(+Structuur), Editor (`/editor`, dev), Instellingen. `components/VraagRunner.tsx` rendert alle vraagvormen (mc, typ, klik, multi, volgorde, kaart, open).

## Conventies
- Hoofdstukken: `H1–H8` (anatomie). Histologie is een apart vak (zie onderaan). Structuren met dezelfde naam in meerdere hoofdstukken worden gededupliceerd (`Bouwer.extern`/`alias`); verwijzingen (`verwar`, functievragen) mogen naar andere hoofdstukken.
- id's: `<prefix>-<slug>`, bv. `m-sternocleidomastoideus`, `botdeel-lingula-mandibulae`, `nerv-phrenicus`. Spieren moeten hun origo/insertie/innervatie met de **exacte Latijnse naam** van het botonderdeel/de zenuw noemen: daaruit worden de omgekeerde vragen automatisch afgeleid (`noemt()` in questions.ts).
- `bron`: `"H8 dia 18"` of `"samenvatting H8"`. Etymologie in het formaat `Gr. woord = betekenis` (wordt geparsed voor etymologievragen).
- Lesuren-gewicht voor het examen is benaderd met de omvang van het hoofdstuk in de samenvatting (veld `lesuren`).
- Examenstijl-vragen (`serie`, `bespreek`, `stelling`, `beschrijving`, `tweestellingen`, `gov` uit `grotevragen` in de hoofdstuk-JSON, zie `scripts/seed/gov.py`) staan in `questions.ts`; `bespreekDelen()` bepaalt de onderdelen. Zie `EXAMENANALYSE.md`.
- Tests: `src/lib/*.test.ts` (antwoordcontrole, vraaggenerator, planner, FSRS+Dexie, examenscore, planning, stats, leren).
- PWA: `npm run build && npm run preview`; installeerbaar op gsm (alleen lokaal/eigen netwerk gebruiken).

## Navigatie en een vak toevoegen
- `/` is "Mijn vakken" (`pages/VakkenPage.tsx`); de startpagina van anatomie is `/anatomie`.
- Alle vakken staan in `src/vakken/register.ts`; `components/Navigatie.tsx` bouwt daaruit zijbalk, vakkiezer en onderbalk (de eerste vier pagina's, de rest onder "Meer").
- Nieuw vak: id toevoegen aan `Vak` (`lib/vakken.ts`), regel in `register.ts`, routes in `App.tsx`, een `useStand`-hook in `VakkenPage.tsx` (TypeScript dwingt dit af) en een kleur `[data-vak="…"]` in `index.css`. De `teal`-klassen krijgen binnen een vak automatisch die kleur.

## Anatomie: samenvatting en startpagina
- Zelfde layout als de andere vakken: `pages/Home.tsx` (`/anatomie`) en Lezen onder `/anatomie/lezen` (`src/vakken/anatomie/`). Vraaggenerator en inhoud blijven in `src/lib` en `src/content`.
- `inhoud/samenvatting.json` + `public/figs-anatomie/` komen uit `scripts/anat/extract_samenvatting.py` (bron: `Anatomie I - Samenvatting.pdf`, alleen lezen). Leesstatus en notities in `kv` onder `anat:*`.
- Flashcards uit een Anki-deck (`scripts/anat/anki_import.py` → `inhoud/anki.json`, `public/figs-anki/`). `/anatomie/flashcards` toont Anatomie I; de kaarten over de ledematen staan in het vak **Anatomie II** (`/anatomie2`, alleen flashcards). Voortgang van beide in `kv` `anat:ak`.

## Biochemie (`src/vakken/biochemie/`)
- Kern gedeeld: zelfde `Vraag`-formaat, `VraagRunner`, FSRS en Dexie (versie 1, ongewijzigd). `src/lib/vakken.ts` scheidt de vakken: biochemiekaarten beginnen met `bc:`, hoofdstukcodes met `BC`; `useKaarten` geeft standaard alleen anatomie. Instellingen, leesstatus en notities staan in `kv` onder `bio:*`.
- `inhoud/samenvatting.json` (uit `scripts/bio/extract_samenvatting.py`) en `inhoud/examenvragen.json` (uit `scripts/bio/bouw_examenvragen.py`). Figuren in `public/figs-bio/`.
- `data/stellingen-*.ts` (stellingen met `[waar|fout]`-plaatsen), `data/paden.ts`, `data/regeling.ts` (regulatoren en oorzaak-gevolgnetwerken).
- Waarheid van stellingen, rekenuitkomsten en kettingen komen uit code (`stellingen.ts`, `reken.ts`, `netwerk.ts`, `sequenties.ts`, `grafieken.ts`, `experimenten.ts`), nooit uit een taalmodel op het moment zelf.
- `kaarten.ts` bouwt alle kaarten; kaarten met `fsrs: false` (o.a. begrippen) zitten niet in de dagelijkse planning. Stelling-id’s zijn een hash van de tekst: een stelling herformuleren geeft een nieuwe kaart.
- Pagina’s in `paginas/`, routes onder `/bio`.
- `python scripts/te_controleren.py` schrijft ook het biochemiedeel; `python scripts/bio/examenanalyse.py` schrijft `EXAMENANALYSE_BIOCHEMIE.md`.

## Celbiologie (`src/vakken/celbiologie/`)
- Zelfde gedeelde kern als biochemie (Dexie-schema ongewijzigd). Kaart-id's `cb:gen:*` (generator), `cb:ex:*` (oude examenvraag), `cb:feit:*` (casus); hoofdstukken `CB1`–`CB8`; instellingen in `kv` onder `cel:*`; routes onder `/cel`. Getoonde varianten staan in `localStorage` (`cel:gezien`).
- **De waarheid komt uit code**: `fysica.ts` (formules en constanten van het formularium), `netwerk.ts` (oorzaak-gevolg), `topologie.ts`, `matrix.ts` (eigenschappentabellen), `membraan.ts`. Feiten staan in `data/stellingen/*.ts` en `data/zinnen.ts`. Elk onderdeel verwijst met `sectie` naar de samenvatting.
- `inhoud/samenvatting.json` komt uit `scripts/cel/extract_samenvatting.py`; figuren in `public/figs-cel/`.
- `gen/*.ts` — generatoren; `data/examen.ts` — oude examenvragen (met `data/waarom.ts`: waarom elke foute optie fout is); `data/casussen.ts` — werkzittingen (daaruit volgen de feitkaarten).
- `bouw.ts` zet een `Opgave` om naar het gedeelde `Vraag`-formaat; `kaarten.ts` bouwt alle kaarten; `examen.ts` stelt het proefexamen samen (verdeling en hoofdstukgewicht geteld uit de vragenbank).
- **Een generator toevoegen**: schrijf `(rng, moeilijkheid) => Opgave` met precies 4 verschillende opties en 1 juiste; geef foute opties een `mis` uit `misvattingen.ts` en liefst een `waarom`; gebruik alleen `rng` voor toeval en de helpers uit `basis.ts`; registreer ze (`id: 'cb:gen:…'`, hoofdstuk, vaardigheid, `sectie`, eventueel `klassieker`) in de lijst van het bestand; een nieuw bestand ook in `gen/index.ts`. De test over 500 seeds neemt ze automatisch mee. Een id nooit hernoemen (voortgang).
- Controle en rapporten: `npm run validate`, `node scripts/cel/rapporten.mjs` (schrijft `EXAMENANALYSE_CELBIOLOGIE.md` en `bronnen/celbiologie/steekproef.md`), `python scripts/te_controleren.py`.
- Examenfoto's en ruwe reconstructies gaan nooit online: figuren in vragen zijn eigen SVG-tekeningen (`ui/Visueel.tsx`).

## Histologie (`src/vakken/histologie/`)
- Zelfde gedeelde kern (Dexie-schema ongewijzigd). Kaart-id's `hs:gen:*` en `hs:ex:*`; hoofdstukken `HS1, HS3–HS9`; instellingen in `kv` onder `histo:*`; routes onder `/histo`. Getoonde varianten staan in `localStorage` (`histo:gezien`). H2 is geen examenstof.
- Het oude histologiedeel van Anatomie (`Hist*.json`) is verwijderd; de bestanden staan in `bronnen/histologie/oud-anatomievak/`. Het echte examen (Anatomie I 2/3 + Histologie 1/3) staat als preset in de anatomie-examensimulatie.
- **Preparatenbank**: `data/preparaten.json` (foto in `public/figs-histo/`, weefsel, bron, `structuren` als punten met relatieve coördinaten, `maskers` over verklappende tekst, `labelsGeschat`). Namen in `data/weefsels.ts` en `data/structuren.ts`. Punten verplaatsen: labeleditor `/histo/editor` in `npm run dev`.
- Feiten in `data/feiten/*.ts`, tabellen in `matrices.ts`, `volgordes.ts`, `techniek.ts`; oude examenvragen in `data/examen.ts` (alleen H1 en H3–H9); `werkzitting.ts` (14 preparaten); `kijkwijzer.ts` (beslisboom).
- `gen/foto.ts` (herkennen, aanduiden, lookalike-duels) en `gen/tekst.ts`; `gen/beeld.ts` bepaalt uitsnede, draai, spiegeling en pijlen; `ui/Foto.tsx` tekent het als SVG.
- **Een generator toevoegen**: `(rng, moeilijkheid) => Opgave` met precies 4 verschillende opties en 1 juiste, registreren in de lijst van het bestand. De test neemt ze automatisch mee. Een id nooit hernoemen (voortgang).
- Controle en rapporten: `npm run validate`, `node scripts/histo/rapporten.mjs` (schrijft `EXAMENANALYSE_HISTOLOGIE.md`), `python scripts/te_controleren.py`.
- Examenfoto's uit reconstructies gaan nooit online: `foto` in een oude vraag verwijst naar de dia die er het meest op lijkt. Dia- en werkzittingbeelden pas publiceren na expliciete toestemming van de gebruiker.

## Psychologie (`src/vakken/psychologie/`)
- Zelfde gedeelde kern (Dexie-schema ongewijzigd). Kaart-id's `ps:vig:<familie>.<begrip>`, `ps:vig:q:<id>`, `ps:stel:<groep>`, `ps:gen:<naam>`, `ps:ex:<id>`; hoofdstukken `PS1`–`PS10` (H1–H9 Van Diest, H10 Vandenberghe); instellingen in `kv` onder `psy:*`; geziene varianten in `localStorage` (`psy:gezien`); routes onder `/psy`.
- `data/hoofdstukken/h1.ts … h10.ts`: families van verwarbare begrippen met situaties (`{v}`/`{m}` = naam), losse vragen en stellinggroepen. `data/examen-recent.ts`: oude examenvragen in eigen woorden (`z` = zittingen, `oud` = vóór 2023, standaard uit). `klassiekers.ts`: onderwerpen die op examens terugkomen.
- **De waarheid komt uit data en code** (`gen/mechanismen.ts`, `rekenen.ts`, `onderzoek.ts`, `volgorde.ts`), nooit uit een taalmodel op het moment zelf. Verzonnen studies in generatoren heten ook zo en volgen een geloofwaardige richting.
- Elke vraag moet op zichzelf te begrijpen zijn (geen "in zo'n studie"): kaarten verschijnen in willekeurige volgorde.
- `bouw.ts` zet alles om naar het gedeelde `Vraag`-formaat; `kaarten.ts` bouwt de kaarten; `examen.ts` het proefexamen (20 H1–H9 + 10 H10, +1 / −1/3); `ui/Visueel.tsx` eigen SVG-grafieken.
- Samenvatting: `inhoud/samenvatting.json` uit `scripts/psy/extract_samenvatting.py`; figuren in `public/figs-psy/`. De dia-uitsneden (`H*_d*.png`) zijn **gepubliceerd met toestemming van de gebruiker** (7/12/2026); de examenreconstructies in `bronnen/` blijven offline.
- Controle en rapporten: `npm run validate`, `node scripts/psy/rapporten.mjs` (schrijft `EXAMENANALYSE_PSYCHOLOGIE.md` en `bronnen/psychologie/{vragenbank,steekproef}.md`), `python scripts/te_controleren.py`.
- **H10 deel 5 toevoegen** (denkfouten, psychologie van de arts; les 8/12/2026): samenvatting bijwerken en het extractiescript opnieuw draaien, daarna families/vragen toevoegen in `data/hoofdstukken/h10.ts` en bij de al bestaande examenvragen over denkfouten de `sectie` en `teControleren` aanpassen.
- **Nieuwe examenzitting**: vragen toevoegen in `data/examen-recent.ts` met een zittingscode die ook in `ZITTINGEN` van `scripts/psy/rapporten.mjs` en in `bouw.ts` bekend is. Kaart-id's nooit hernoemen (voortgang).

## Nier en urinewegen (`src/vakken/nefro/`, 2e bachelor)
- Zelfde gedeelde kern (Dexie-schema ongewijzigd). Kaart-id's `nu:h<H>-<nr>` (= vraag-id zonder `nu-`): nooit hernoemen; hoofdstukken `NU1`–`NU12` (`NU0` inleiding, `NU13` oefenvragen, `NU14` niet verwerkt: alleen lezen); instellingen in `kv` onder `nefro:*`; routes onder `/nefro`.
- **Alle inhoud is gegenereerd**: `node scripts/nefro/extract.mjs` leest (alleen lezen) `../2e bachelor/MFP nier en urinewegen/{_bron_samenvatting,vragen}` en `../voorstellen/videos_nier-urinewegen.json` en schrijft `inhoud/{samenvatting,vragen,videos}.json` en `public/figs-nefro/`. Niet met de hand aanpassen: verbeter de bron en draai opnieuw. De samenvatting is van de gebruiker en wordt woordelijk overgenomen (het script controleert dat geen woord ontbreekt).
- Sectie-id's komen uit de kopnamen (`nu5-…`, bij dubbele namen `-2`): een hernoemde kop breekt leesstatus en notities van die sectie.
- `scripts/nefro/figuren/`: eigen uitsneden uit de dia's voor figuren die in de bron afgesneden zijn (nu `DV2_p110.jpg`); het extractiescript kopieert ze over de bronfiguur heen.
- `data/maskers.ts`: afdekvlakken per vraag-id voor dia-figuren die het antwoord verklappen (met de hand geplaatst; nakijken als een figuur verandert).
- `examen.ts`: proefexamen volgens `EXAMENANALYSE.md` in de vakmap (1 tekenvraag, 15 juist/fout met +1/−1, 5 beeld, grote casus van 5: alleen zuur-basecasussen uit H10 met minstens 5 meerkeuzevragen, dus geen grote casus als H10 niet gekozen is; 9 kleine casussen/meerkeuze). Examendatum (12/01/2027) en duur (120 min) zijn schattingen.
- Video's komen uit `inhoud/videos.json` (in `vakken/videos.ts` samengevoegd). Eigen blauwe accentkleur (`[data-vak="nefro"]` in `index.css`); `register.ts` heeft `jaar: "2e bachelor"`.
- Controle: `npm run validate`, `src/vakken/nefro/nefro.test.ts`. Oude examenfoto's en reconstructies gaan niet in de site. H9 mist vragen over extracellulaire dehydratie, hypo- en hypernatriëmie (bekend; niet zelf maken).

## MFP ademhalingsstelsel (`src/vakken/adem/`, 2e bachelor)
- Zelfde gedeelde kern (Dexie-schema ongewijzigd). Kaart-id's `ad:h<H>-<nr>` (vraag), `ad:mis-*` (misvatting), `ad:oef-*`, `ad:fig-<figuur>`, `ad:open-*`, `ad:oud-mc-<nr>` / `ad:oud-open-<nr>` (oude examenvragen), `ad:gen:<naam>` (generator): nooit hernoemen. Hoofdstukken `AD0`–`AD15` (`AD16` oefenvragen, `AD17` niet verwerkt: alleen lezen); instellingen in `kv` onder `adem:*`; routes onder `/adem`.
- **Inhoud is gegenereerd**: `node scripts/adem/extract.mjs` leest (alleen lezen) `../2e bachelor/MFP ademhalingsstelsel/{_bron_samenvatting,vragen,OUDE_VRAGEN.md}` en `../voorstellen/videos_mfp-ademhaling.json` en schrijft `inhoud/*.json` en `public/figs-adem/`. Niet met de hand aanpassen. De samenvatting wordt woordelijk overgenomen (gecontroleerd). Sectie-id's (`ad<H>-…`) komen uit de kopnamen. `--zonder-vragen` laat `vragen.json` staan (handig als iemand `vragen/H*.json` aan het herschrijven is). `_scripts_vragen/H0-H4/` in de vakmap **niet meer draaien**: dat wist de herschreven vragen.
- `scripts/adem/oud.mjs` leest de oude-vragenbank; `oudkeuze.mjs` kiest per oude meerkeuzevraag met de hand welke versie de kaart wordt en welke "waarom fout" bij welke optie hoort. Het script stopt als dat niet meer past. Oude meerkeuzevragen zonder zekere opties of met een betwist antwoord (10 stuks, o.a. OV-MC-023 en -043) zijn "toon antwoord"-kaarten: daar telt geen optie als juist of fout. `OPEN_KEUZE` (zelfde bestand) regelt de oude open vragen: geen kaart zonder afvinkbaar punt of zonder foto, een zelfstandige versie kiezen, en punten buiten de leerstof tonen maar niet laten afvinken.
- AD0 (cursus en examen) zit niet in de dagelijkse sessie, wel in Oefenen. Onzekere oude meerkeuzevragen tonen geen `juistTekst` (die noemt optieletters die na het schudden niets betekenen). Een lopend proefexamen blijft in een modulevariabele staan als je wegnavigeert; nagekeken open examenvragen worden als antwoord gelogd (rapport).
- Misvattingen: houd de juiste uitspraak niet systematisch langer dan de foute (raadbaarheid); extra uitleg hoort in `waarom`.
- `data/figuren.ts` (figuurkaarten en afdekvlakken, met de hand) en `data/modellen.ts` + `ui/Schema.tsx` (eigen modeltekeningen bij open vragen; koppeling per bron-id in `PER_VRAAG`). Tekeningen zijn schematisch.
- **De waarheid van de generatoren komt uit code**: `fysica.ts` (formules) en `generatoren.ts`; `adem.test.ts` test ze over 300 seeds, tegen rekenvoorbeelden en op fysiologisch mogelijke waarden (geen negatieve drukken, PaO₂ bij hypoxemie < 60, compressie van alveool naar mond, saturatie past bij PO₂). `COMPRESSIE` en `CYCLUS` zijn de enige bron voor die tekeningen. Een generator toevoegen: `(rng) => Opgave` en registreren in `GENERATOREN`.
- Open vragen: op papier, knop "Toon model", zelf afvinken (puntenlijst met gewichten, `checklist.gewicht`). Geen Claude-beoordeling.
- Pagina's: Lezen, Oefenen, Oude vragen (`/adem/oud`), Tekentraining (`/adem/tekenen`), Grafieken met schuifjes (`/adem/schuiven`), proefexamen (`examen.ts`: 15 meerkeuze +1/−1/3 en 3 open op 20/20/10 voor Neyrinck, 4 open voor Weynand; de exacte correctie en de duur zijn onzeker), Rapport. Examendatum staat leeg tot de gebruiker ze invult (januari 2027): dan is er geen aftelling.
- Controle: `npm run validate`, `src/vakken/adem/adem.test.ts`.

## Biostatistiek (`src/vakken/biostatistiek/`, 2e bachelor)
- Zelfde gedeelde kern (Dexie-schema ongewijzigd). Id `biostatistiek`, routes onder `/biostat`, `kv` onder `biostat:*`, blauw, geen video's. Kaart-id's: `bs:<id>` (bankvraag zonder `bs-`), `bs:mis:*` (uitspraken), `bs:gen:beslis-*|uit-*|rk-*` (generatoren), `bs:boom:<scenario>` (keuzeboomtrainer, alleen logs), `bs:concept:<tag>`: nooit hernoemen. Hoofdstukken `BS0`–`BS13` (`BS14` oefenvragen, `BS15` niet verwerkt: alleen lezen).
- **Beslisvak: FSRS plant per concept, niet per vraag.** Alleen `bs:concept:*` heeft een schema; de sessie (`plan.ts`) geeft per concept tot 3 vragen van verschillende soort, minst geziene eerst. De concepttags staan in `concepten.ts`; elke vraag heeft er 1 of 2.
- **Inhoud is gegenereerd**: `python scripts/biostat/extract_samenvatting.py` (bron `../2e bachelor/Biostatistiek/_bron_samenvatting`) schrijft `inhoud/samenvatting.json` en `public/figs-biostat/`; `node scripts/biostat/import.mjs [--droog]` leest (alleen lezen) `../2e bachelor/Biostatistiek/vragen/*.json` en schrijft `data/`. Niet met de hand aanpassen: verbeter de bron en draai opnieuw. Markdown-tabellen in een stam worden door `bouw.ts` als tabel getoond.
- `gen/beslis.ts` (scenario's + drie assen: type uitkomst, groepen/predictoren, samenhang), `gen/uitvoer.ts` (nagemaakte SPSS-tabellen; waarheid van elke uitspraak volgt uit de getallen), `reken.ts` (hoofdrekenen), `misvattingen.ts`. **Een uitvoerregel toevoegen** = ook een controle in `uitvoer.test.ts`, die de waarheid opnieuw uit de afgedrukte tabellen afleidt (een regel zonder controle laat de test falen).
- Onzekere reconstructies (`onzeker`) staan alleen in Oefenen, met label; niet in sessie, proefexamen of rapport. Antwoorden zijn beredeneerd, geen officiële oplossing (info-pagina `/biostat/info`).
- Uitspraakvragen (`misvattingen.ts`): een juiste en een foute uitspraak die bijna elkaars spiegelbeeld zijn (`isSpiegel`, woordoverlap) staan nooit samen in een vraag; wat tekort is komt uit een verwante groep en dan noemt de stam geen onderwerp.
- `examen.ts`: 27 theorie + 13 werkzitting (SPSS), +1 / −1/3 / 0, niet meer dan enkele vragen per concept. Duur (90 min) en examendatum zijn niet gekend: datum staat leeg tot de gebruiker ze invult.
- Fase 4: `/biostat/intuitie` (`paginas/Intuitie.tsx`): vier leerhulpen (n-schuif, gepaard/ongepaard met ρ, Kaplan-Meier-bouwer, α/β/power) met eigen SVG. Rekenlogica in `intuitie.ts` (getest in `intuitie.test.ts`). Geen examenvragen, geen kaarten, niet in rapport.
- Controle: `npm run validate` (`scripts/biostat/rapporten.mjs`), `biostat.test.ts`, `uitvoer.test.ts`.

## Video-uitleg (YouTube)
- `src/vakken/videos.ts`: `VIDEOS` (sectie-id → video's, sleutels zijn uniek over alle vakken) en `BEGRIP_REGELS` (bij aangeklikte begrippen in biochemie). Component `components/VideoUitleg.tsx` toont een knop; pas na een klik laadt de ingebedde speler (`youtube-nocookie`), met `start`/`einde` in seconden. Niets wordt gedownload.
- **Alleen kanalen die de gebruiker goedkeurde: nu Ninja Nerd, Kenhub (anatomie/histologie) en Professor Dave Explains (algemeen).** Nieuwe kanalen pas toevoegen na zijn/haar akkoord.
- Per video eerst het transcript nalezen (YouTube-transcriptpaneel in de browser) en de start-/eindtijd daaruit halen; controleer met `https://www.youtube.com/oembed?url=…` dat inbedden mag. `src/vakken/videos.test.ts` bewaakt dat de sectie-id's bestaan en de tijden kloppen.
- Starttijden zijn bij benadering; klopt er een niet, pas ze aan in `videos.ts`.
- **Dekking per video** (`dekt`, `mist`, `bij` op een video): `dekt` = wat de video behandelt, `mist` = wat van de sectie er niet in zit (getoond als "Behandelt" / "Ontbreekt"); beide komen uit de hoofdstukindeling of beschrijving op YouTube, niet uit het hele transcript. `bij` = tekstfragment (hoofdlettergevoelig) waaronder de video in Lezen verschijnt in plaats van onderaan (alle vakken, `vakken/videoPlaats.ts`; een test bewaakt dat het fragment bestaat). De lijst `VERFIJN` onderaan `videos.ts` **vervangt** de lijst van die sectie; er staan nu in: de biochemiesecties met formules (h2-s3, h3-s2/s3, h5-s5/s7/s8, h6-s8/s9, h10-s8), de celbiologie-secties van CB3 met formules, en de lange anatomiesecties met één modelvideo (schedel, rugzenuwen, plexus sacralis, buikspieren e.a.). Histologie en psychologie hebben `dekt`/`mist` voor alle secties met een niet-Kenhub-video (bij psychologie vaak alleen een algemene opmerking, omdat de video's geen hoofdstukken hebben); de Kenhub-voorproeven zijn niet nagelopen. Een sectie met een video is dus niet automatisch gedekt: vul `mist` in waar formules of onderdelen ontbreken.
- Video's bij vragen: `Feedback` (`components/VraagRunner.tsx`) toont bij een fout of "bijna" antwoord de video's van `vraag.lees.sectie` (geldt voor alle vakken die `lees` invullen; anatomie-vragen hebben geen sectie). `components/HerhaalVideos.tsx` zet in de examenrapporten van bio/cel/histo/psy per sectie met fouten de link naar de sectie plus video's.

## Zoeken
- `/zoek` (`pages/ZoekPage.tsx`, `lib/zoek.ts`): doorzoekt de samenvattingen van alle vakken (alle woorden moeten voorkomen, accent- en hoofdletteronafhankelijk, titeltreffers wegen zwaarder). Link in de zijbalk en onder "Meer" op gsm. Een nieuw vak toevoegen = bron toevoegen aan `BRONNEN` in `lib/zoek.ts` (test `zoek.test.ts` verwacht de huidige vakken).
- Video's-pagina per vak (`/anatomie|histo|bio|cel|psy|nefro|adem/videos`, `pages/VideosPage.tsx`): alle video's per hoofdstuk en sectie; knop staat in `vakken/register.ts` (onder "Meer" op gsm, behalve histologie).

## Stijl
- Design system in `src/index.css`: "slate" (marine/lavendel) en "teal" (= paars accent) zijn in `@theme` opnieuw ingekleurd, plus afrondingen, schaduwen (`--shadow-kaart`), `.card`, `.btn`, `.btn-primary`, animaties en `<details>`/tabelstijl. Alle vakken delen nu dezelfde paarse accentkleur, behalve Nier en urinewegen en Ademhalingsstelsel (blauw) (de oude per-vak kleuren `[data-vak]` zijn weggehaald, ondanks wat hierboven bij "een vak toevoegen" staat).

## Oud examen analyse
- `/analyse` (`pages/OudExamenAnalysePage.tsx`, zijbalk onder de vakken): hoeveel van elk examen al eerder gevraagd werd (letterlijk of zelfde concept), voor anatomie, biochemie, celbiologie en psychologie. Geen eigen vak (`vakVanRoute` geeft `null`).
- Data: `src/data/oud-examen-analyse.json` (alleen tellingen en conceptlabels, geen vraagteksten) komt uit de skill `examen-recyclage` (`../recyclage/out/*.json` + `../recyclage/config.json`). Bijwerken = de skill opnieuw draaien en de json samenvoegen; `src/data/oud-examen-analyse.test.ts` bewaakt de vorm.
- Op uitdrukkelijk verzoek van de gebruiker (toestemming gegeven in de sessie van 10/12/2026) staan de vraagteksten uit de reconstructies WEL online in `src/data/oud-examen-vragen.json` (vraag, opties, antwoord per vraag-id), te openen via een klik op een concept, met 105 foto's in `public/figs-oud-examen/` (per afbeelding visueel aan een vraag gekoppeld; alleen bij zekere koppelingen). De ruwe reconstructiebestanden en examenfoto's zelf blijven buiten deze map. Verwijzingen naar de lesstof (`theorie`) worden links naar `/<vak>/lezen/<sectie-id>`.

## Account en cloudsynchronisatie (`src/sync/`)
- Inloggen (Firebase Auth: Google of e-mail + wachtwoord, pagina `/login` = `pages/LoginPage.tsx`, knop rechtsboven = `AccountKnop` in `components/Account.tsx`) en voortgang in Firestore. Zonder config in `src/sync/config.ts` staat het uit en werkt de site alleen lokaal zoals vroeger. Firebase wordt pas geladen (dynamische import van `cloud.ts`) als iemand inlogt of al ingelogd is.
- `wachtrij.ts`: Dexie-middleware op `db` (in `lib/db.ts`) noteert elke schrijfactie op `kaarten`, `logs`, `kv`, `examens` in een aparte IndexedDB `geneeskunde-sync` (alleen als `localStorage["sync:uid"]` bestaat). Logs en examens krijgen altijd een `sid` (uniek over toestellen). Een tabel leegmaken = "reset" (generatie `gen` in `gebruikers/{uid}` +1, andere toestellen wissen die tabel dan ook).
- `cloud.ts`: Firestore `gebruikers/{uid}/kaarten/b0..b127` (emmers), `logs/{toestel}.{blok}` (500 per document), `kv/{sleutel}`, `examens/{sid}`; veld `j` = JSON (datums als `{$d: ms}`), `g` = generatie, `t` = servertijd. Samenvoegen: kaarten → nieuwste `last_review` wint; logs/examens → samen; kv → lokaal gewijzigd en nog niet verstuurd wint. Bij openen eerst ophalen (max. 4 s), versturen 4 s na een wijziging en bij verlaten van de pagina.
- `firestore.rules`: alleen de eigenaar leest/schrijft. Deploy: `firebase deploy --only firestore:rules --project <id>`.
- Lokaal testen: `firebase emulators:start --only auth,firestore --project demo-geneeskunde` (op Windows met spatie in de gebruikersmap: `JAVA_TOOL_OPTIONS=-Djdk.net.unixdomain.tmpdir=C:/tmp/jdk`) en `VITE_SYNC_EMULATOR=1 npm run dev` (launch-config `anatomie-sync-emulator`). In de emulator kan je zonder pop-up inloggen: `(await import('/src/sync/cloud.ts')).testAanmelden('naam')`. Test: `src/sync/sync.test.ts`.
