// Trainerpagina 'ecg' (/bloed/ecg). Plaatshouder van het geraamte: de trainer-bouwer vult Oefenen (tekenBeeld)
// en Leren in. Tekeningen in ./ui/, generatoren in ./generatoren.ts.
import { OefenOpgave } from '../OefenOpgave'
import TrainerKader, { KomtNog } from '../TrainerKader'
import { GENERATOREN } from './generatoren'

export default function EcgTrainer() {
  return <TrainerKader trainer="ecg" oefenen={<OefenOpgave generatoren={GENERATOREN} leeg={<KomtNog trainer="ecg" />} />} />
}
