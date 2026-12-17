# Vragenbank Filosofie (ATHF) — formaat

Map: `anatomie-trainer-filo/src/vakken/filosofie/bank/`. Alles is JSON (UTF-8, geen commentaar).
De vragenmakers schrijven deze bestanden; de bouwer leest ze in met Zod (`schema.ts`) en
schrijft er nooit zelf in (behalve bij een duidelijke vormfout, gemeld in PROGRESS.md).
Eén schrijver per bestand.

Bron van alle leerstof: `../tandheelkunde/Antropologische thema's uit de hedendaagse filosofie/_bron_samenvatting/`
(H0–H11, Z1, Z2, Z3; alleen lezen). Mag aangevuld worden met de dia's/transcripten in `H<n> …/Toledo/`,
maar alleen voor details die de samenvatting bevestigt; anders `teControleren: true`.

## Algemene regels
- **Verzin geen leerstof.** Elk begrip, standpunt, argument en elke toeschrijving komt uit de bron.
  Twijfel → `"teControleren": true` en een korte `"twijfel": "…"`.
- **`bron`** = `"H<n> › <kop>"`, waarbij `<kop>` exact de tekst is van een `###`- of `####`-kop in `H<n>.md`
  (zonder de hekjes, met nummering zoals ze er staat), bv. `"H5 › Drie problemen met Poppers criterium"`,
  `"H5 › 3. Karl Popper en falsificatie"`. Een test faalt als de kop niet bestaat.
- **Id's** zijn kleine letters, cijfers en koppeltekens, uniek over de hele bank, en worden **nooit hernoemd**
  zodra ze bestaan (ze worden kaart-id's: `fi:beg:<id>`, `fi:stel:<id>`, …).
- **Concepttags** (`concepten`): 1–3 per item, uit `concepten.json` (zie onder). Een concept is een begrip,
  denker of stroming. Gebruik bij voorkeur de id van een begrip van de begrippenlijst of van een denker.
- **Hoofdstuk**: `"FI1"` … `"FI11"` (FI0 = vak en examen, alleen voor `Lezen`).
- Taal: Nederlands, zoals de prof het zegt. Engelse vaktermen blijven Engels als de bron ze zo gebruikt.
- Elke meerkeuze-afleider heeft een `waarom` (waarom die optie fout is).

## Bestanden
| bestand | schrijver | inhoud |
|---|---|---|
| `begrippenlijst.json` | (vast) | de begrippenlijst van de prof (Toledo), 155 begrippen in 135 regels; **niet wijzigen** |
| `FI<n>.json` (n = 1…11) | vragenmaker per hoofdstuk | `begrippen`, `stellingen`, `essays`, `uitspraken` |
| `denkers.json` | vragenmaker "kaart" | filosofenkaart (denkers + stromingen) |
| `families.json` | vragenmaker "kaart" | verwarbare families |
| `argumenten.json` | vragenmaker "kaart" | argumentkaarten |
| `experimenten.json` | vragenmaker "kaart" | gedachte-experimenten |
| `toepassing.json` | vragenmaker "kaart" | toepassen in de tandartspraktijk (label "eigen vraag") |
| `examen.json` | vragenmaker "kaart" | voorbeeldexamen `vb2026` (en later Apollonia-zittingen) |
| `concepten.json` | vragenmaker "kaart" | lijst van alle concepttags |

## `FI<n>.json`
```json
{
  "hoofdstuk": "FI5",
  "begrippen": [ … ],
  "stellingen": [ … ],
  "essays": [ … ],
  "uitspraken": [ … ]
}
```

### begrippen (invulkaarten) → `fi:beg:<id>`
**Elk begrip van `begrippenlijst.json` met dit hoofdstuk moet hier staan, met dezelfde `id`.** Extra begrippen
die niet op de lijst staan maar wel examenwaardig zijn in de bron, mogen (`"lijst": false`).
```json
{
  "id": "falsifieerbaarheid",
  "begrip": "falsifieerbaarheid",
  "varianten": [],
  "lijst": true,
  "woorden": 1,
  "familie": "popper-termen",
  "omschrijving": "de eigenschap van een uitspraak dat ze door observatie weerlegd kan worden; voor Popper het demarcatiecriterium",
  "zinnen": [
    { "soort": "definitie", "tekst": "Volgens Popper is een theorie wetenschappelijk als ze kan weerlegd worden; die eigenschap heet ___.", "bron": "H5 › IV. Pseudowetenschap = geen falsifieerbaarheid" },
    { "soort": "wie",       "tekst": "Het demarcatiecriterium van Karl Popper is ___.", "bron": "H5 › 3. Karl Popper en falsificatie" },
    { "soort": "voorbeeld", "tekst": "…", "bron": "…" }
  ],
  "concepten": ["falsifieerbaarheid", "popper"],
  "bron": "H5 › IV. Pseudowetenschap = geen falsifieerbaarheid",
  "teControleren": false
}
```
- `begrip`: de juiste schrijfwijze (spelling zoals de prof/samenvatting).
- `varianten`: andere vormen die de prof goed rekent (bv. metafysica ↔ `ontologie`, validisme ↔ `ableism`),
  alleen als de bron dat zegt. Meervoud/enkelvoud alleen als de zin beide toelaat.
- `woorden`: aantal woorden van het antwoord (= aantal stippellijnen op het examen).
- `zinnen`: **minstens 2, liefst 3–4**, van verschillende `soort` (`definitie`, `voorbeeld`, `wie`, `context`).
  Precies één `___` per zin = het gat. De zin mag het begrip (of een woord met dezelfde stam) **niet zelf bevatten**.
  Examenstijl: zie Z2 deel A (A1–A6) en deel B.
- `familie`: id uit `families.json` (zie de vaste lijst hieronder) of `null`.
- `omschrijving`: korte omschrijving voor de omgekeerde vorm (begrip → kies de omschrijving uit 4; de afleiders
  komen automatisch uit dezelfde familie). Bevat het begrip zelf niet.

### stellingen (handgeschreven) → `fi:stel:<id>`
Minstens **25 per hoofdstuk**, ongeveer half juist, half fout. Examenstijl: Z2 deel A (A10–A15) en deel C.
```json
{
  "id": "fi7-st01",
  "tekst": "Volgens de normativisten bestaan ziekten niet als wetenschappelijke categorie.",
  "juist": false,
  "foutWoord": "normativisten",
  "correct": "eliminativisten",
  "correctAfleiders": [
    { "tekst": "naturalisten", "waarom": "naturalisten zien ziekte als disfunctie, ze schaffen het begrip niet af" },
    { "tekst": "hybridisten", "waarom": "…" },
    { "tekst": "pluralisten", "waarom": "…" }
  ],
  "reden": "Het zijn de eliminativisten die het begrip ziekte willen afschaffen; normativisten zien ziekte als een waardeoordeel (schade).",
  "concepten": ["eliminativisme", "normativisme"],
  "bron": "H7 › …",
  "uitleg": "…",
  "teControleren": false
}
```
- **Fout** (`"juist": false`): er is precies **één fout woord of woordgroep** (`foutWoord`, komt letterlijk en
  één keer voor in `tekst`). `correct` = wat er moet staan; met `correct` in de plaats wordt de stelling juist.
  `correctAfleiders` = 3 andere kandidaten (uit dezelfde familie), elk met `waarom` ze ook niet kloppen.
  Een afleider mag de stelling **niet** juist maken.
- **Juist** (`"juist": true`): geen `foutWoord`/`correct`. Wel `reden` (de juiste reden, 1–2 zinnen) en
  `redenAfleiders`: 3 foute redenen, elk met `waarom` (bv. een reden met een verwisselde denker, een reden die
  wel waar is maar de stelling niet onderbouwt, een veelgemaakte misvatting).
  ```json
  "redenAfleiders": [ { "tekst": "…", "waarom": "…" }, … ]
  ```
- `reden` moet ook bij fout altijd ingevuld zijn (modelantwoord van 1–2 zinnen, zoals de prof het wil).
- Vermijd stellingen die afhangen van één woordje zoals "altijd/nooit" zonder dat de bron dat zegt.

### essays → `fi:ess:<id>`
Minstens **6 per hoofdstuk**, met elk van de drie soorten (`overzicht`, `dicht`, `inzicht`) minstens één keer.
Neem de essayvragen van Z2 deel C van dit hoofdstuk over (met `z2`-verwijzing) en vul aan.
```json
{
  "id": "fi5-es01",
  "soort": "overzicht",
  "vraag": "Welke drie problemen zijn verbonden met Karl Poppers opvatting over het onderscheid tussen wetenschap en pseudowetenschap?",
  "punten": 3,
  "bouwstenen": [
    { "id": "kader",   "rol": "kader",   "tekst": "Poppers demarcatiecriterium is falsifieerbaarheid: …", "gewicht": 1, "trefwoorden": [["falsifi", "weerleg"]] },
    { "id": "p1",      "rol": "kern",    "tekst": "Te drastisch/streng: niet elke schijnbare weerlegging is echt; ad-hochypothesen.", "gewicht": 1, "trefwoorden": [["drastisch", "streng"]] },
    { "id": "p2",      "rol": "kern",    "tekst": "…", "gewicht": 1, "trefwoorden": [["tegenintuïtief", "intuïtie"], ["astrologie"]] },
    { "id": "besluit", "rol": "besluit", "tekst": "…", "gewicht": 0.5, "trefwoorden": [] }
  ],
  "afleiders": [
    { "tekst": "Het criterium is te vaag omdat het niet zegt wat een observatie is.", "waarom": "dat is geen van de drie problemen uit de les (theoriegeladen observaties is H6, niet Poppers probleem)" }
  ],
  "model": "Volledig modelantwoord in volzinnen, 5 à 10 zinnen, in de volgorde van de bouwstenen.",
  "concepten": ["falsifieerbaarheid", "popper"],
  "bron": "H5 › Drie problemen met Poppers criterium",
  "z2": "A7",
  "eigen": false,
  "teControleren": false
}
```
- `bouwstenen` staan **in de logische volgorde** (eerst `kader`, dan `kern`, dan eventueel `besluit`); die
  volgorde is het antwoord van de stap "Opbouw". 3–7 bouwstenen.
- `gewicht`: punten per bouwsteen; samen = `punten` (2 of 3; het voorbeeldexamen: A7 3, A8 3, A9 2).
- `trefwoorden`: lijst van OF-groepen; alle groepen moeten voorkomen (EN) om voor te vinken. Woordstammen in
  kleine letters, zonder accenten mag. Leeg = niet voorvinken.
- `afleiders`: 3–5 punten die er **niet** in horen (voor de stap "Skelet"), elk met `waarom`.
- `model`: volzinnen, geen opsomming. Voor het voorbeeldexamen (A7–A9) het modelantwoord van de prof letterlijk.
- `z2`: verwijzing naar de vraag in Z2 (bv. `"A7"`, `"C5.3"`) of `null`.
- `eigen: true` = eigen inzichtsvraag (niet van de prof); krijgt in de site het label "eigen vraag".

### uitspraken (voor de stellingengenerator) → via `fi:gen:stelling`
Juiste kernuitspraken met **verwisselbare plekken**. De generator maakt er foute stellingen van door één plek
te vervangen door een ander lid van dezelfde familie. Minstens **10 per hoofdstuk**.
```json
{
  "id": "fi5-u01",
  "tekst": "Volgens {popper} is het demarcatiecriterium tussen wetenschap en pseudowetenschap {falsifieerbaarheid}.",
  "plekken": {
    "popper": { "waarde": "Karl Popper", "familie": "denkers-wetenschap", "ookJuist": [] },
    "falsifieerbaarheid": { "waarde": "falsifieerbaarheid", "familie": "popper-termen", "ookJuist": [] }
  },
  "concepten": ["popper", "falsifieerbaarheid"],
  "bron": "H5 › IV. Pseudowetenschap = geen falsifieerbaarheid"
}
```
- `{sleutel}` in `tekst` = verwisselbare plek; `waarde` = wat er juist staat.
- `familie`: id uit `families.json`; de generator kiest een ander lid (`leden[].naam`) van die familie.
- `ookJuist`: leden van de familie die op die plek **ook** een juiste uitspraak zouden geven (die worden nooit
  gekozen). Denk hier goed over na: dit is wat de generator eerlijk houdt.
- Getallen mogen een plek zijn (familie `getallen`: "twee", "drie", "vier", "vijf").
- Gebruik voor een plek alleen leden die in dezelfde zinsbouw grammaticaal passen.

## `denkers.json` → pagina "Wie zegt wat"
```json
[{
  "id": "popper",
  "naam": "Karl Popper",
  "soort": "denker",
  "hoofdstukken": ["FI5"],
  "standpunt": "…",
  "argumenten": ["…"],
  "kritiek": ["…"],
  "kernbegrippen": ["falsifieerbaarheid", "corroboratie"],
  "waarschuwing": null,
  "concepten": ["popper"],
  "bron": "H5 › 3. Karl Popper en falsificatie"
}]
```
- `soort`: `denker` of `stroming`. Thomas Nagel krijgt **twee** kaarten: `nagel-vleermuis` (FI3) en
  `nagel-perversie` (FI11), elk met een `waarschuwing` dat het om dezelfde denker in een ander hoofdstuk gaat.
  Kant idem als hij in twee rollen voorkomt (`kant` en `kant-categorische-imperatief`), als de bron dat zo geeft.
- Neem alleen denkers/stromingen op die in de samenvatting staan.

## `families.json` → pagina "Verwarbare families" en afleiders
```json
[{
  "id": "ziekteposities",
  "naam": "De vijf ziekteposities",
  "hoofdstukken": ["FI7"],
  "dimensies": ["schade nodig?", "disfunctie nodig?", "vertegenwoordiger"],
  "leden": [
    { "naam": "normativisme", "begrip": "normativisme", "waarden": ["ja", "nee", "…"], "kern": "ziekte = schade (waardeoordeel)" }
  ],
  "valkuil": "…",
  "bron": "H7 › …"
}]
```
- `leden[].begrip` = id uit de begrippenlijst / FI-bestand of een denker-id, of `null`.
- `waarden`: één per dimensie (zelfde volgorde). Alleen wat in de bron staat; onbekend = `"—"`.
- Vaste family-id's (gebruik deze, voeg toe waar nodig):
  `deeldisciplines`, `geest-posities` (dualisme, materialisme, eliminativistisch/reductionistisch fysicalisme),
  `ziekteposities`, `popper-termen` (verificatie, falsificatie, falsifieerbaar(heid), gefalsifieerd, corroboratie),
  `hume-voorwaarden` (constante conjunctie, temporele prioriteit, contiguïteit), `observatie-problemen`
  (theoriegeladen observatie, onderdeterminering), `medicalisering` (pathologiseren, medicaliseren),
  `therapie-verbetering`, `impairment-disability-handicap`, `handicapmodellen` (medisch/sociaal model),
  `difference-views`, `sekse-gender`, `seks-views` (pleasure/intentional view), `morele-oordelen`
  (moreel/niet-moreel/immoreel/onnatuurlijk), `instemming-vrijwilligheid`, `dood-denkers` (Epicurus, Nozick,
  Williams, Heidegger…), `perversie-criteria` (Thomas van Aquino, Nagel), `denkers-wetenschap` (Popper, Kuhn,
  Hempel, Laudan, Feyerabend, Hume…), `denkers-mechanisering` (Descartes, La Mettrie, Newton, Kant, Paley,
  Darwin, Lamarck, Aristoteles, Plato…), `denkers-geest`, `denkers-zorg`, `denkers-seksualiteit`,
  `evolutie-termen`, `oorzaken-aristoteles`, `deontisch-vierkant`, `getallen`.

## `argumenten.json` → argumentkaarten `fi:arg:<id>`
```json
[{
  "id": "paley-horloge",
  "titel": "Het argument from design (Paley)",
  "wie": "paley",
  "hoofdstuk": "FI2",
  "premissen": ["…", "…"],
  "conclusie": "…",
  "tegen": [{ "tekst": "…", "wie": "darwin", "valtWeg": 1 }],
  "volgorde": ["stap 1", "stap 2", "stap 3"],
  "concepten": ["argument-from-design", "paley"],
  "bron": "H2 › …"
}]
```
- `valtWeg`: index (vanaf 0) van de premisse die het tegenargument onderuit haalt, of `null`.
- `volgorde`: de stappen van de redenering in de juiste volgorde (voor "zet in volgorde"); mag `[]`.
- Minstens: Paley/Darwin, Descartes en de kritiek, Popper en zijn drie problemen, de drie argumenten tegen
  verbetering, Nozicks drie redenen, Epicurus en de tegenargumenten, Williams/Heidegger, instemming
  noodzakelijk/voldoende — alleen voor zover in de bron.

## `experimenten.json` → gedachte-experimenten `fi:exp:<id>`
```json
[{
  "id": "brein-in-vat",
  "naam": "Brein in een vat (brain in a vat)",
  "bedenker": null,
  "hoofdstuk": "FI1",
  "beschrijving": "…",
  "wilAantonen": "…",
  "tegenPositie": "…",
  "afleidersAantonen": [{ "tekst": "…", "waarom": "…" }],
  "concepten": ["brain-in-a-vat"],
  "bron": "H1 › …"
}]
```
- `bedenker` alleen als de bron het zegt, anders `null`. `afleidersAantonen`: 3 foute "wat wil het aantonen",
  bij voorkeur wat een ander experiment aantoont.

## `toepassing.json` → "Toepassen in de tandartspraktijk" (label "eigen vraag")
```json
[{
  "id": "tp-bleken",
  "vraag": "Een patiënt met gezonde tanden laat ze bleken. Is dat volgens de les therapie of verbetering?",
  "opties": [
    { "tekst": "verbetering", "juist": true, "waarom": "…" },
    { "tekst": "therapie", "juist": false, "waarom": "…" }
  ],
  "uitleg": "…",
  "concepten": ["therapie", "verbetering"],
  "bron": "H9 › …"
}]
```
- Alleen als het antwoord **rechtstreeks volgt uit de definities** in de samenvatting; nooit een tandheelkundig
  feit dat niet in de bron staat (gegevens zoals "geen klachten", "functie verstoord" geef je in de vraag zelf).
- 2–4 opties, precies één juist.

## `examen.json` → oude examens `fi:ex:<zitting>-<nr>`
```json
{
  "zittingen": [{ "code": "vb2026", "naam": "Voorbeeldexamen van de prof (les 12, december 2026)", "bron": "Toledo, les 12" }],
  "vragen": [
    { "zitting": "vb2026", "nr": 1, "vorm": "invul", "verwijst": "metafysica", "tekst": "…", "antwoord": "metafysica", "varianten": ["ontologie"], "woorden": 1, "uitleg": "…", "hoofdstuk": "FI1", "concepten": ["metafysica"], "bron": "H1 › …" },
    { "zitting": "vb2026", "nr": 7, "vorm": "essay", "verwijst": "fi5-es01", "punten": 3, "hoofdstuk": "FI5", … },
    { "zitting": "vb2026", "nr": 10, "vorm": "stelling", "verwijst": "fi7-st01", "hoofdstuk": "FI7", … }
  ]
}
```
- `verwijst`: id van het begrip/essay/stelling in de FI-bestanden waar de vraag volledig staat (de
  hoofdstuk-vragenmaker neemt A1–A15 op in zijn FI-bestand met dezelfde inhoud; dit bestand koppelt alleen).
  Voor invul ook de letterlijke vraagtekst van de prof in `tekst`.
- Nummers volgen Z2 deel A (A1–A15).

## `concepten.json` en geldige concepttags
Een concepttag is geldig als hij één van deze is (de import controleert dat):
1. de `id` van een begrip in een `FI<n>.json` (elk begrip is vanzelf een concept);
2. de `id` van een denker/stroming in `denkers.json`;
3. een extra tag in `concepten.json`:
```json
[{ "tag": "drie-problemen-popper", "naam": "De drie problemen van Popper", "soort": "begrip", "hoofdstuk": "FI5", "bron": "H5 › Drie problemen met Poppers criterium" }]
```

**Vaste denker-id's** (gebruik precies deze; `denkers.json` maakt ze aan, enkel als ze in de bron staan):
`plato`, `aristoteles`, `descartes`, `la-mettrie`, `newton`, `kant`, `paley`, `darwin`, `lamarck`,
`jackson` (Mary-argument), `nagel-vleermuis`, `nagel-perversie`, `hempel`, `epicurus`, `nozick`, `williams`,
`heidegger`, `popper`, `kuhn`, `hume`, `laudan`, `feyerabend`, `wakefield`, `illich`, `barnes`,
`thomas-van-aquino`, `kant-categorische-imperatief`, `pausanias`, `murphy`, `gudorf`, `soble`.
Stromingen die ook op de begrippenlijst staan (normativisme, dualisme, …) hebben als tag hun begrip-id.
