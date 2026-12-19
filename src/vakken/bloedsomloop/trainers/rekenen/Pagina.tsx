// Trainerpagina 'rekenen' (/bloed/rekenen). Plaatshouder van het geraamte: de trainer-bouwer vult Oefenen (tekenBeeld)
// en Leren in. Tekeningen in ./ui/, generatoren in ./generatoren.ts.
import { OefenOpgave } from '../OefenOpgave'
import TrainerKader, { KomtNog } from '../TrainerKader'
import { GENERATOREN } from './generatoren'

export default function RekenenTrainer() {
  return <TrainerKader trainer="rekenen" oefenen={<OefenOpgave generatoren={GENERATOREN} leeg={<KomtNog trainer="rekenen" />} />} />
}
