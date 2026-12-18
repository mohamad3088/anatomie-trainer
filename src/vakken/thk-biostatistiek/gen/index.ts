// Register van de generatoren (fase 3b). Kaart-id `tbs:gen:<id>`, nooit hernoemen (voortgang).
// Een generator toevoegen: een object met `id`, `naam`, `hoofdstuk`, `blok`, `vaardigheid`, `concepten` (tags uit
// data/concepten.json), `sectie` (bestaande sectie-id) en `maak(rng)` dat een `Opgave` (types.ts) teruggeeft met
// precies 4 verschillende opties, 1 juist en een `waarom` bij elke foute optie (gebruik `generator()` en `vier()` uit
// basis.ts). Zet hem in de lijst van zijn bestand en, voor de pagina Trainers, in `TRAINERS`. gen.test.ts neemt hem
// vanzelf mee (300 seeds); een herberekening van het antwoord voeg je daar zelf toe.
import type { IcoonNaam } from '../../../components/Icoon'
import type { Generator } from '../types'
import { FOREST_GENERATOREN } from './forest'
import { FORMULE_GENERATOREN } from './formules'
import { REKEN_GENERATOREN } from './rekenen'
import { ROOS_GENERATOREN } from './roos'
import { SPSS_GENERATOREN } from './spss'
import { TOETS_GENERATOREN } from './toets'

export const GENERATOREN: Generator[] = [...TOETS_GENERATOREN, ...SPSS_GENERATOREN, ...ROOS_GENERATOREN, ...FORMULE_GENERATOREN, ...REKEN_GENERATOREN, ...FOREST_GENERATOREN]

export type Trainer = { id: string; naam: string; uitleg: string; icoon: IcoonNaam; generatoren: string[] }
/** De zes tegels van de pagina Trainers (`/thk/biostat/trainers?g=<trainer of generator>`). */
export const TRAINERS: Trainer[] = [
  { id: 'toetskeuze', naam: 'Toetskeuze', icoon: 'GitFork', uitleg: 'Welke toets past bij deze vraag? χ², Fisher, McNemar, CMH, t-toetsen, regressie en ANOVA, ook "zelfde tabel, andere H₀".', generatoren: TOETS_GENERATOREN.map((g) => g.id) },
  { id: 'spss', naam: 'SPSS-uitvoer', icoon: 'Table2', uitleg: 'Nagemaakte SPSS-tabellen met nieuwe getallen: welke rij, welke p, significant, assumpties, OR en BI.', generatoren: SPSS_GENERATOREN.map((g) => g.id) },
  { id: 'roos', naam: 'Roos', icoon: 'Crosshair', uitleg: 'Telkens een nieuw dartbord: bias, imprecisie, allebei of geen van beide?', generatoren: ROOS_GENERATOREN.map((g) => g.id) },
  { id: 'formules', naam: 'Formules', icoon: 'Sigma', uitleg: 'De juiste formule tussen typische vergissingen: BI, standaardfout, vrijheidsgraden, α*.', generatoren: FORMULE_GENERATOREN.map((g) => g.id) },
  { id: 'rekenen', naam: 'Rekenen', icoon: 'Calculator', uitleg: 'Zonder rekenmachine: df, verwachte aantallen, χ², BI, t, impactfactor, diagnostiek, NNT, uitval.', generatoren: REKEN_GENERATOREN.map((g) => g.id) },
  { id: 'plots', naam: 'Forest & funnel', icoon: 'Target', uitleg: 'Forest plots en funnel plots aflezen: gewicht, significantie, gepoold effect, publicatiebias.', generatoren: FOREST_GENERATOREN.map((g) => g.id) },
]
