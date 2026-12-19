// Trainerpagina 'functiecurves' (/bloed/functiecurves). Plaatshouder van het geraamte: de trainer-bouwer vult Oefenen (tekenBeeld)
// en Leren in. Tekeningen in ./ui/, generatoren in ./generatoren.ts.
import { OefenOpgave } from '../OefenOpgave'
import TrainerKader, { KomtNog } from '../TrainerKader'
import { GENERATOREN } from './generatoren'

export default function FunctiecurvesTrainer() {
  return <TrainerKader trainer="functiecurves" oefenen={<OefenOpgave generatoren={GENERATOREN} leeg={<KomtNog trainer="functiecurves" />} />} />
}
