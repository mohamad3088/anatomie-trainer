# Formaat van de relatiedatabank (Ontleedkunde THK)

Eén JSON-bestand per hoofdstuk van de samenvatting: `H1.json` … `H7.json` (UTF-8, 2 spaties inspringen).
Bron (alleen lezen): `geneeskunde/tandheelkunde/Ontleedkunde/_bron_samenvatting/H*.md`.

**Gouden regel: verzin niets.** Elk feit staat letterlijk of ondubbelzinnig in de samenvatting (tekst of tabel).
Twijfel (bronnen spreken elkaar tegen, "volgens sommige bronnen", onduidelijk) → `"teControleren": true` en een
korte reden in `"twijfel"`. Liever een feit minder dan een fout feit.

```jsonc
{
  "hoofdstuk": "H3",
  "entiteiten": [Entiteit],
  "feiten": [Feit],
  "verwarringen": [Verwarring],
  "routes": [Route],
  "stellingen": [Stelling]
}
```

## Entiteit
```jsonc
{ "id": "m-masseter", "naam": "m. masseter", "synoniemen": ["musculus masseter", "kauwspier"],
  "soort": "spier", "regio": "hoofdhals", "hoofdstuk": "H3", "bron": "H3 › M. masseter",
  "buitenExamen": false }
```
- `soort`: `bot | botonderdeel | opening | spier | zenuw | arterie | vene | lymfe | klep | ganglion | regio | wervel`.
  - `opening` = foramen, canalis, fissura, incisura, meatus, porus, hiatus, sulcus waar iets door loopt.
  - `regio` = alles wat geen van de andere is maar wel als object nodig is (klier, orgaan, huidgebied, gewricht, ruimte, bv. "glandula parotis", "sinus cavernosus", "fossa pterygopalatina", "hart").
  - `wervel` = C1…C7, T1…T12, L1…L5, S1–S5, atlas, axis, os sacrum, os coccygis.
- `regio`: `hoofdhals` (schedel, hals, nek, alles boven de thorax-ingang) of `lichaam` (romp, ledematen, bekken, hart).
- `naam`: de Latijnse naam zoals de samenvatting ze schrijft, met kleine letters en de afkorting: `m.`, `mm.`, `n.`, `nn.`, `a.`, `aa.`, `v.`, `vv.`, `r.` (ramus), `os …`, `foramen …`. Een plexus: `plexus brachialis`.
- `synoniemen`: andere namen uit de samenvatting (Nederlands, Latijnse varianten, nummer van een hersenzenuw als "VII", "V3"). Niet zelf bedenken buiten de samenvatting, behalve de voluit geschreven vorm (`musculus`, `nervus`, `arteria`, `vena`) en het hersenzenuwnummer.
- `hoofdstuk`: het hoofdstuk waar de structuur echt behandeld wordt. Gebruik je in jouw hoofdstuk een structuur van een ander hoofdstuk (bv. een zenuw in een spiertabel), maak dan toch de entiteit aan (met jouw hoofdstuk); bij het samenvoegen wint de "thuis"-versie.
- `buitenExamen: true` alleen als de samenvatting zegt dat het niet gekend moet worden.

### Id-regels (heel belangrijk: zo vinden de hoofdstukken elkaar)
`<voorvoegsel>-<slug>`; slug = naam zonder afkorting, kleine letters, zonder accenten, woorden met `-`.

| soort | voorvoegsel | voorbeeld |
|---|---|---|
| bot | `bot-` | `bot-os-sphenoidale`, `bot-mandibula`, `bot-femur` |
| botonderdeel | `bd-` | `bd-processus-coronoideus-mandibulae`, `bd-linea-nuchae-superior` |
| opening | `op-` | `op-foramen-ovale`, `op-fissura-orbitalis-superior`, `op-canalis-opticus` |
| spier | `m-` | `m-masseter`, `m-pterygoideus-lateralis`, `m-scaleni` (groep: `mm.` → ook `m-`) |
| zenuw | `n-` | `n-facialis`, `n-mandibularis`, `n-alveolaris-inferior`, `n-chorda-tympani`, `n-plexus-brachialis`, `n-ansa-cervicalis`, `n-c1` |
| arterie | `a-` | `a-carotis-externa`, `a-maxillaris`, `a-meningea-media`, `a-truncus-thyrocervicalis` |
| vene | `v-` | `v-jugularis-interna`, `v-plexus-pterygoideus` |
| lymfe | `l-` | `l-ductus-thoracicus` |
| klep | `k-` | `k-mitralis`, `k-tricuspidalis` |
| ganglion | `g-` | `g-ciliare`, `g-submandibulare`, `g-spinale` |
| regio | `r-` | `r-glandula-parotis`, `r-sinus-cavernosus`, `r-tong-voorste-twee-derde` |
| wervel | `w-` | `w-c4`, `w-l4`, `w-atlas`, `w-axis`, `w-sacrum` |

- Een botonderdeel krijgt de naam van zijn bot erbij als die naam ook bij een ander bot bestaat (processus coronoideus van mandibula én ulna: `bd-processus-coronoideus-mandibulae`, `bd-processus-coronoideus-ulnae`). Twijfel je, zet het bot erbij.
- Hersenzenuwen: `n-olfactorius`, `n-opticus`, `n-oculomotorius`, `n-trochlearis`, `n-trigeminus`, `n-ophthalmicus` (V1), `n-maxillaris` (V2), `n-mandibularis` (V3), `n-abducens`, `n-facialis`, `n-vestibulocochlearis`, `n-glossopharyngeus`, `n-vagus`, `n-accessorius`, `n-hypoglossus`.
- Spinale segmenten als zenuw: `n-c1`, `n-c2` …; een plexus: `n-plexus-cervicalis`, `n-plexus-brachialis`, `n-plexus-lumbosacralis` (soort `zenuw`).
- Een tak die "ramus …" heet: `n-ramus-marginalis-mandibulae`, `n-rami-buccales` (soort `zenuw`).

## Feit (een drietal)
```jsonc
{ "id": "H3-f012", "subject": "n-massetericus", "relatie": "innerveert", "object": "m-masseter",
  "bron": "H3 › M. masseter", "letOp": "…", "teControleren": false, "twijfel": "" }
```
- `id`: `<hoofdstuk>-f<3 cijfers>`, doorlopend.
- `object`: een entiteit-id **of** korte tekst (alleen bij `functie`, `soort_zenuw`, `gevoel_van`, `origo`/`insertie` als er geen passend botonderdeel is, `ligt_op_niveau` als het geen wervel is). Korte tekst = zoals in de samenvatting, zonder hoofdletter vooraan, max. ±12 woorden.
- `bron`: `H<n> › <exacte tekst van de kop (### of ####) waaronder het staat>`, zonder `*(dia)*`-markering.
- `letOp`: alleen als de samenvatting bij dat feit een waarschuwing geeft (kort, in eigen woorden van de samenvatting).

### De relaties en hun richting
| relatie | subject | object | voorbeeld |
|---|---|---|---|
| `loopt_door` | zenuw/vat/structuur | opening | n. maxillaris loopt_door foramen rotundum |
| `innerveert` | zenuw | spier, klier, regio (motorisch of autonoom) | n. facialis innerveert m. buccinator |
| `gevoel_van` | zenuw | regio of tekst (sensibel: huid, slijmvlies, smaak …) | n. lingualis gevoel_van "voorste ⅔ van de tong (algemeen gevoel)" |
| `tak_van` | tak | stam | a. meningea media tak_van a. maxillaris; n. lingualis tak_van n. mandibularis |
| `origo` | spier | botonderdeel/bot of tekst | m. masseter origo arcus zygomaticus |
| `insertie` | spier | botonderdeel/bot of tekst | |
| `functie` | spier | tekst | m. masseter functie "sluiting van de mond (elevatie mandibula)" |
| `soort_zenuw` | zenuw | één van: `motorisch`, `sensorisch`, `gemengd`, `parasympathisch`, `orthosympathisch` | n. opticus soort_zenuw sensorisch |
| `mondt_uit_in` | vene/lymfevat | vene/regio | ductus thoracicus mondt_uit_in v. subclavia sinistra |
| `ligt_op_niveau` | structuur/gebeurtenis | wervel of tekst | bifurcatie a. carotis communis ligt_op_niveau C4 (subject = `a-carotis-communis`, letOp/object-tekst mag "splitst") |
| `deel_van` | onderdeel | geheel | ala major deel_van os sphenoidale; m. masseter deel_van "kauwspieren" mag NIET (geen entiteit): maak `r-kauwspieren` niet aan, gebruik dan geen feit |
| `articuleert_met` | bot/botonderdeel | bot/botonderdeel | |
| `gevoel_van` | zie boven | | |

Regels:
- Eén feit = één paar. Drie zenuwen door één opening = drie feiten.
- Een functie in een tabelcel met meerdere functies: één feit per duidelijk aparte functie.
- Origo/insertie: als de cel meerdere plaatsen noemt, één feit per plaats; bestaat het botonderdeel als entiteit (of maak je het aan), gebruik het id.
- Een spier die door twee zenuwen geïnnerveerd wordt (digastricus): twee feiten.
- Tabellen zijn de belangrijkste bron: verwerk **elke rij** van elke tabel die relaties bevat (foramina, spiertabellen, takken, plexussen, hersenzenuwen).
- Neem ook relaties uit de lopende tekst, maar niet uit klinische voorbeelden (die komen niet op het examen) en niet uit "*(aanvulling)*"-zinnen die verder gaan dan de cursus, tenzij ze echt een relatie geven die elders bevestigd wordt.

## Verwarring
```jsonc
{ "a": "n-buccalis", "b": "m-buccinator", "uitleg": "De n. buccalis (V3) is sensibel voor de wang; de m. buccinator krijgt de n. facialis.", "bron": "H7 › V3: n. mandibularis" }
```
Paren die de samenvatting zelf als verwarrend aanduidt (Let op, Ezelsbruggetje, "niet verwarren", gelijkende namen met andere inhoud). `a` en `b` zijn entiteit-id's.

## Route
```jsonc
{ "id": "route-n-facialis", "titel": "Verloop van de n. facialis", "stappen": ["…", "…"], "bron": "H7 › VII. N. facialis" }
```
Een vaste volgorde uit de samenvatting: verloop van een zenuw of vat (opeenvolgende openingen/ruimtes), de takken van een arterie in volgorde van afgifte, de opbouw van een plexus (wortels → stammen → …), de bloedstroom door het hart, de sluitspieren bij het sluiten van de mond … Alleen als de samenvatting de volgorde echt geeft (genummerd, "eerst … dan …", "van voor naar achter", "van onder naar boven"). Stappen kort (2–8 woorden), 3–12 stappen.

## Stelling (strikvraag uit een Let op / Ezelsbruggetje)
```jsonc
{ "id": "H7-s03", "stelling": "De n. buccalis bezenuwt de m. buccinator.", "waar": false,
  "uitleg": "<de Let op-tekst, ingekort>", "bron": "H7 › V3: n. mandibularis", "callout": "letop" }
```
- Maak voor **elke** `*!! Let op:*` en elk `*!! Ezelsbruggetje:*` van het hoofdstuk minstens één stelling die je met juist/fout kan beantwoorden, liefst twee (een juiste en een foute) als de callout dat toelaat. Een foute stelling = de valkuil die de callout beschrijft (bv. de fout in de cursustekst).
- Een callout die geen toetsbare inhoud heeft (studieadvies, "die verdeling komt uit 2020") → één stelling over wat er wél in staat, of laat weg en zeg het in je verslag.
- `callout`: `letop` of `ezelsbruggetje`. Ook stellingen uit gewone tekst die de samenvatting expliciet als fout in de cursus meldt (zoals "teres major geeft abductie" → fout) mogen, met `"callout": "cursusfout"`.
