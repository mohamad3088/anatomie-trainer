# ZL spijsvertering: registratie in de gedeelde bestanden

**Gedaan op 17/12/2026** (stappen 1–10 en 12). Open: stap 11 (`/analyse`), want `recyclage/work/zlspijs_lesstof.json` bestaat nog niet.

De zorgtraject-chat werkte op hetzelfde moment in de gedeelde bestanden. Daarom staat alles van spijs nu in nieuwe bestanden
(`src/vakken/spijs/**`, `scripts/spijs/**`, `public/figs-spijs/`) en is het vak nog nergens aangemeld. Doe de stappen
hieronder pas als niemand anders meer in die bestanden werkt. Daarna moeten `npm run lint`, `npm test`, `npm run build`
en `npm run validate` slagen.

## 1. `src/lib/vakken.ts`
- `Vak` uitbreiden met `| "spijs"`.
- Toevoegen: `export const SPIJS_PREFIX = "sp:";` en `export const isSpijsKaart = (id: string) => id.startsWith(SPIJS_PREFIX);`
- In `vakVan` vooraan: `isSpijsKaart(id) ? "spijs" : …`. **Belangrijk**: zonder deze regel telt `useKaarten(…, "anatomie")` de `sp:`-kaarten als anatomie.
- `export const isSpijsExamen = (e: { config: unknown }) => (e.config as { vak?: string } | null)?.vak === "spijs";` en die toevoegen aan de uitsluitlijst in `src/pages/RapportPage.tsx` (anders verschijnen spijs-proefexamens in het anatomierapport). Het proefexamen bestaat nu en schrijft `config.vak = 'spijs'`.
- In `maakVraagVoor` bij de andere uitzonderingen: `if (spec.type === "spijs") return null;`. Spijs heeft een eigen runner (`vakken/spijs/ui/Reeks.tsx`), zodat de vragenbank niet in de hoofdbundel komt.

## 2. `src/lib/questions.ts`
- `VraagType`: `| "spijs"`. `VRAAGTYPE_LABEL`: `spijs: "Ziekteleer spijsvertering"`.
- `FiguurWeergave.map`: `"figs-spijs"` aan de unie toevoegen.
- Daarna in `src/vakken/spijs/kaarten.ts` de twee noodoplossingen weghalen: `SPIJS_TYPE = 'spijs' as unknown as VraagType` wordt `'spijs' as const`, en `map: MAP as 'figs'` wordt `map: MAP`.

## 3. `src/vakken/register.ts` (na epidemiologie en zorgtraject)
```ts
{
  id: "spijs", naam: "ZL spijsvertering", kort: "Spijs", icon: "Soup", basis: "/spijs", sessie: "/spijs/sessie", jaar: "3e bachelor",
  uitleg: "Ziektebeelden herkennen: casussen, beelden en oude examens",
  paginas: [
    start("/spijs"),
    lezen("/spijs"), groteLijn("/spijs"),
    { to: "/spijs/fiches", label: "Ziektefiches", icon: "BookOpen", groep: "leren" },
    { to: "/spijs/matrix", label: "Tabellen", icon: "Table2", groep: "leren" },
    oefenen("/spijs/oefenen"),
    { to: "/spijs/trainen", label: "Trainers", icon: "Target", groep: "oefenen" },
    { to: "/spijs/beslissen", label: "Beslissen", icon: "GitFork", groep: "oefenen" },
    { to: "/spijs/oefenen?klassieker=1", label: "Klassiekers", icon: "Star", groep: "oefenen", alleenStart: true },
    { to: "/spijs/proefexamen", label: "Proefexamen", icon: "Timer", groep: "examen" },
    { to: "/spijs/oud", label: "Oude examens", icon: "Archive", groep: "examen" },
    rapport("/spijs/rapport"),
  ],
},
```
- Kijk na welke iconen `Icoon.tsx` al kent (BookOpen, Table2, Target, GitFork, Timer bestaan al op 16/12); een onbekend icoon vervangen door een bestaand. Gebruik de helpers (`examen(...)`, `rapport(...)`) als hun pad en label passen.
- Proefexamen vóór Oude examens: `kernPaginas` neemt de eerste van de groep voor de onderbalk op gsm.

## 4. `src/components/Icoon.tsx`
- Het lucide-icoon `Soup` importeren en in de lijst zetten. Liever niet: dan `icon: "Stethoscope"` gebruiken (bestaat al).

## 5. `src/index.css` (bij de andere `[data-vak]`-regels)
```css
[data-vak="spijs"] { --vak: #b45309; --vak-licht: #f2a65a; }
```

## 6. `src/App.tsx` (lui laden, zoals epidemiologie)
```tsx
// Ziekteleer spijsvertering wordt pas geladen als je het vak opent
const SpijsStart = lazy(() => import("./vakken/spijs/paginas/Start"));
const SpijsSessie = lazy(() => import("./vakken/spijs/paginas/Sessie"));
const SpijsInhoud = lazy(() => import("./vakken/spijs/paginas/Lezen").then((m) => ({ default: m.Inhoudstafel })));
const SpijsLeesSectie = lazy(() => import("./vakken/spijs/paginas/Lezen").then((m) => ({ default: m.LeesSectie })));
const SpijsGroteLijn = lazy(() => import("./vakken/spijs/paginas/Lezen").then((m) => ({ default: m.GroteLijn })));
const SpijsOefenen = lazy(() => import("./vakken/spijs/paginas/Oefenen"));
const SpijsOud = lazy(() => import("./vakken/spijs/paginas/Oud"));
const SpijsFiches = lazy(() => import("./vakken/spijs/paginas/Fiches"));
const SpijsTrainen = lazy(() => import("./vakken/spijs/paginas/Trainen"));
const SpijsBeslissen = lazy(() => import("./vakken/spijs/paginas/Beslissen"));
const SpijsMatrix = lazy(() => import("./vakken/spijs/paginas/Matrix"));
const SpijsProefexamen = lazy(() => import("./vakken/spijs/paginas/Proefexamen"));
const SpijsRapport = lazy(() => import("./vakken/spijs/paginas/Rapport"));
```
Routes (met dezelfde `Suspense`-wrapper als `epi(...)`):
`/spijs`, `/spijs/sessie`, `/spijs/lezen`, `/spijs/lezen/:sectie`, `/spijs/grote-lijn`, `/spijs/oefenen`, `/spijs/oud`,
`/spijs/fiches` (?f=<fiche>), `/spijs/trainen` (?soort=…), `/spijs/beslissen`, `/spijs/matrix`, `/spijs/proefexamen`, `/spijs/rapport`.

## 7. `src/pages/VakkenPage.tsx`
- Een hook `useSpijs()` naar het voorbeeld van `useEpi`, met `useKaarten(0, "spijs")` en `useSpijsInstellingen` (uit `vakken/spijs/opslag`). Laad `vakken/spijs/laad` en `vakken/spijs/kaarten` dynamisch (`import(...)`). Uit het plan komen `volgorde.length`; de ids komen uit `K.concepten` (binnen `inst.hoofdstukken`).
- In `STAND` toevoegen: `spijs: useSpijs`.

## 8. `src/lib/zoek.ts` en `src/lib/zoek.test.ts`
- `import spijs from "../vakken/spijs/inhoud/samenvatting.json";`
- In `BRONNEN`: `{ vak: "spijs", naam: "ZL spijsvertering", basis: "/spijs", data: spijs as unknown as Ruw }`.
- In de lijst die `zoek.test.ts` verwacht `"spijs"` toevoegen (gesorteerd).

## 9. `scripts/validate.ts`
- `"spijs"` toevoegen aan de lijst `for (const vak of [...])`. Dat start `scripts/spijs/rapporten.mjs --valideer`: alle figuren aanwezig en `import.mjs --droog` zonder fouten.

## 10. `src/vakken/spijs/paginas/Start.tsx`
- `export const SPIJS = 'spijs' as Vak` mag dan gewoon `'spijs'` worden. `VakKop` en `VakTegels` werken pas als het vak in `register.ts` staat: vóór de registratie crasht `vakInfo`.

## 11. `/analyse` (pas als de koppeling bestaat)
- Er is nog geen `../recyclage/work/zlspijs_lesstof.json`, dus de 394 zlspijs-concepten hebben geen `theorie`. Eerst de skill `oude-examens-studiegids` de lesstofkoppeling voor zlspijs laten maken.
- Daarna, in `scripts/oud-examen/bouw_analyse.py`, bij `SAMENVATTING`: `"zlspijs": ("Samenvatting Ziekteleer spijsvertering", "spijs"),`
- En in `src/pages/OudExamenAnalysePage.tsx`, bij `BRON_ROUTE`: `"Samenvatting Ziekteleer spijsvertering": "/spijs",`
- Dan `python -I -X utf8 scripts/oud-examen/bouw_analyse.py` draaien en de wijziging bij de andere vakken nakijken (het script herschrijft alle vakken buiten Ba1).

## 12. `CLAUDE.md` en `PROGRESS.md`
Een sectie voor het vak, naar het voorbeeld van epidemiologie:
- id `spijs`, routes `/spijs`, kv `spijs:*`;
- kaart-id's `sp:v:`, `sp:mis:`, `sp:ex:<zitting>-<nr>`, `sp:gen:<generator>` (gegenereerd), `sp:concept:<fiche-of-sectie>` (alleen die laatste heeft FSRS); logs zonder planning: `sp:oef:<id>[:k<kolom>]` (matrix), `sp:alg:<id>` (beslisboom);
- generatoren in `src/vakken/spijs/gen/`: casusmotor uit de fiches (aanwijzingen, familie), rekenen/interpreteren en drempels met een letterlijk citaat dat `gen.test.ts` in de samenvatting nakijkt, radiologische tekens als eigen SVG-schetsen (appelklokhuis staat niet in de samenvatting en ontbreekt dus); `lab:<gekozen>@<juist>` in `LogRec.gegeven` voor de verwarringsmatrix;
- proefexamen: verdeling per hoofdstuk en minima per vaardigheid = schatting uit EXAMENANALYSE_ZL_SPIJS.md (`examen.ts`), `db.examens` met `config.vak = 'spijs'`;
- scripts: `python scripts/spijs/extract_samenvatting.py` (met woordcontrole) en `node scripts/spijs/import.mjs [--droog] [--bron]`;
- betwiste vragen staan niet in de sessie;
- klassieker = concept in minstens 3 examenperiodes (`PERIODE` in types.ts: twee momenten in dezelfde januari = één; voorbeeldvragen Laleman/Roskams tellen niet);
- de 144 figuren mogen online (16/12/2026).

## 13. Vragenbank: stand (17/12)
- Volledige import slaagt: fiches 261, vragen 3650, misvattingen 646, oefeningen 344, algoritmes 41, beelden 145, oud 629.
- oudConcept: import.mjs leest zowel de notatie van de vragenmakers ("Z2 I1.16", "Z2 H2.88-89") als die van OUD.json ("Z2 I16", "Z2 H48–50") als deel + nummers en schrijft de gekoppelde oude vraag als `oudId` in vragen.json. Alle verwijzingen vinden een oude vraag (1130 op 17/12).
- beeldLet: maskers uit BEELDEN.json gelden voor elk figuur met hetzelfde bestand. Een beeldLet die volgens de beschrijving het antwoord verklapt en geen masker heeft, krijgt `beeldVerklapt`: de vraag toont een waarschuwing en gaat niet in het proefexamen. Lijst: `scripts/spijs/BEELDLET_RAPPORT.md` (na de maskers van 17/12: 0; daarnaast 38 beeldLet-notities die zelf zeggen dat niets verklapt wordt).
- teControleren en betwist: niet in het proefexamen, tellen niet mee in het rapport; wel oefenbaar met label.
