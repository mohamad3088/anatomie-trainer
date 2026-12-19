# Trainers MFP bloedsomloop: contract en regels voor de bouwers

Zeven trainers, elk in een eigen map en op een eigen route:

| naam | route | map |
|---|---|---|
| `ecg` | `/bloed/ecg` | `trainers/ecg/` |
| `hartcyclus` | `/bloed/hartcyclus` | `trainers/hartcyclus/` |
| `functiecurves` | `/bloed/functiecurves` | `trainers/functiecurves/` |
| `rekenen` | `/bloed/rekenen` | `trainers/rekenen/` |
| `pijltjes` | `/bloed/pijltjes` | `trainers/pijltjes/` |
| `hemostase` | `/bloed/hemostase` | `trainers/hemostase/` |
| `anatomie` | `/bloed/anatomie` | `trainers/anatomie/` |

Wat elke trainer moet doen staat in fase 3 van `2e bachelor/MFP bloedsomloop/PROMPT_SITE_BLOEDSOMLOOP.md`.

## Regels

1. **Werk alleen in je eigen map** `trainers/<naam>/`. De gedeelde bestanden (`types.ts`, `basis.ts`, `testhulp.ts`, `register.ts`, `trainers.ts`, `OefenOpgave.tsx`, `TrainerKader.tsx`, `App.tsx`, `paginas/Start.tsx`) niet wijzigen: zes andere bouwers werken tegelijk. Mis je iets in het gedeelde deel, maak het in je eigen map of meld het in je eindverslag.
2. **Bestanden in je map**: `generatoren.ts` (exporteert `GENERATOREN: Generator[]`, wordt via `register.ts` opgepikt), `Pagina.tsx` (de pagina, standaard `export default`), eigen tekeningen in `ui/` (SVG, werkt met muis en touch: pointer events, geen hover-only), eigen logica/modellen in extra bestanden (bv. `model.ts`), en de test `<naam>.test.ts`.
3. **Waarheid uit code**: het juiste antwoord, de getekende amplitudes, de curves en de foute opties volgen uit een model of een tabel in code, met de waarden uit de samenvatting (`inhoud/samenvatting.json`). Niets verzinnen dat er niet in staat; twijfel = noteren in het eindverslag.
4. **Kaart-id's** `bl:gen:<naam>` (= `kaartId(generator.naam)`) worden **nooit hernoemd**: FSRS en het rapport hangen eraan. Namen zijn uniek over alle trainers; begin ze daarom met je trainernaam of een duidelijk eigen woord (bv. `ecg-as`, `rk-poiseuille`).
5. **Tests**: `trainers/<naam>/<naam>.test.ts` met `testGenerator(gen)` (of `testAlleGeneratoren(GENERATOREN)`) uit `../testhulp` over **≥ 300 seeds**, plus **uitgewerkte voorbeelden uit de samenvatting** (bv. de rekenvoorbeelden van H10–H11 en Z2, de as uit een gegeven ECG) en een onafhankelijke herberekening van het antwoord. Draai `npm test -- src/vakken/bloedsomloop/trainers/<naam>`.
6. Nederlands, geen emoji, iconen via `components/Icoon.tsx`, stijl via het design system (`.card`, `.btn`, `.btn-primary`, `.chip`, `.input`, `.tabs`/`.tab`). Lichte en donkere modus. Kijk op computer en gsm.

## Het contract (`types.ts`)

```ts
type TrainerNaam = 'ecg' | 'hartcyclus' | 'functiecurves' | 'rekenen' | 'pijltjes' | 'hemostase' | 'anatomie'
type Moeilijkheid = 1 | 2 | 3            // basis, gemiddeld, examen
type Vaardigheid = 'feit' | 'redeneren' | 'rekenen' | 'ecg' | 'grafiek' | 'anatomie-route'
type Beeld = { soort: string; [k: string]: Json }   // parameters voor je tekening, geen JSX

type Optie = { tekst: string; fout?: string }        // foute optie: fout = benoemde fout
type Antwoord =
  | { vorm: 'mc'; opties: Optie[]; juist: number }   // index
  | { vorm: 'getal'; juist: number; marge: number; margeAbs?: number; eenheid?: string; decimalen?: number;
      fouten?: { waarde: number; fout: string }[] }  // marge relatief (0.03 = 3 %); fouten = typische rekenfouten
  | { vorm: 'aanklik'; doelen: { id: string; label: string; fout?: string }[]; juist: string }
  | { vorm: 'volgorde'; items: { id: string; tekst: string }[]; juist: string[] }  // items geschud tonen

type Stap = Antwoord & { vraag: string; uitleg: string; punten: number; beeld?: Beeld }

type Opgave = Antwoord & {
  id: string               // bl:gen:<naam>
  trainer: TrainerNaam
  concept: string          // FSRS per concept (fase 4), bv. 'hartas'
  vraag: string            // alinea's scheiden met een lege regel
  beeld?: Beeld
  uitleg: string
  sectie: string           // sectie-id uit samenvatting.json
  vaardigheid: Vaardigheid
  moeilijkheid: Moeilijkheid
  stappen?: Stap[]         // meerstappen: eerst de stappen, de hoofdvraag is de slotvraag
  punten?: number          // punten van de hoofdvraag (standaard 1)
}

type Generator = { naam: string; trainer: TrainerNaam; concept: string; titel: string; sectie: string;
                   maak: (rng: Rng, moeilijkheid: Moeilijkheid) => Opgave }
```

`controleerOpgave(o)` geeft een lijst problemen (leeg = goed): id-vorm, trainer, concept, vraag en uitleg niet leeg, sectie bestaat, meerkeuze met ≥ 2 unieke opties en een geldige index, elke foute optie met een `fout` en de juiste zonder, getal met marge en geen typische fout binnen de marge, aanklik met één geldig doel, volgorde = permutatie van de items, elke stap idem.

## Hulpjes (`basis.ts`)

`kies`, `geheel`, `stapjes`, `kans`, `schud`, `neem`, `rondAf`, `nl` (Nederlands getal), `leesGetal`, `metHerkansing` + `eis` (opnieuw trekken bij een onbruikbare trekking), `mc(juist, fouten, rng)` (ontdubbeld en geschud), `mcVast(lijst, juist, fout)` (vaste volgorde, bv. stijgt/daalt/blijft gelijk), `getal(juist, { eenheid, fouten, marge })` (laat typische fouten binnen de marge weg). Gebruik voor toeval alleen de meegegeven `rng`.

## UI

- `TrainerKader` (`trainer`, `oefenen`, `leren?`, `beeld?`): titel, uitleg, tabs Oefenen en Leren (`?modus=leren`). Zonder `leren` toont het een plaatshouder.
- `OefenOpgave` (`generatoren`, `tekenBeeld?`, `onKlaar?`): keuze van het onderdeel en de moeilijkheid, één opgave met meteen feedback (juist/fout, benoemde fout, uitleg, link naar `/bloed/lezen/<sectie>`), knop "Nieuwe opgave".
- `OpgaveKaart` (`opgave`, `tekenBeeld?`, `onKlaar?`): één opgave, ook bruikbaar in sessie en proefexamen.
- `tekenBeeld(beeld, ctx)`: jouw tekening. `ctx.kies(id)` bestaat zolang een aanklikvraag open staat: roep het aan bij een klik of tik op een zone; `ctx.klaar` en `ctx.gekozen` om na het antwoord juist/fout te tonen. Zonder tekening toont de UI de `label`s van de doelen als knoppen.
