// Trainerpagina 'hartcyclus' (/bloed/hartcyclus): Wiggers-diagram en PV-lus. Oefenen met de generatoren (tekeningen
// in ./ui/Beeld.tsx), Leren met schuifjes (./ui/Leren.tsx). `?instelling=` (van "maak een vergelijkbare vraag")
// beperkt de generatoren tot de passende (zie generatorenVoor); de kaart-id's blijven dezelfde.
import { Link, useSearchParams } from 'react-router-dom'
import Icoon from '../../../../components/Icoon'
import { OefenOpgave } from '../OefenOpgave'
import TrainerKader from '../TrainerKader'
import { GENERATOREN, generatorenVoor } from './generatoren'
import { tekenHartcyclus } from './ui/Beeld'
import Leren from './ui/Leren'

export default function HartcyclusTrainer() {
  const [params] = useSearchParams()
  const instelling = params.get('instelling')
  const gekozen = generatorenVoor(instelling)
  const zonder = new URLSearchParams(params)
  zonder.delete('instelling')
  const oefenen = (
    <div className="space-y-3">
      {gekozen && (
        <p className="flex flex-wrap items-center gap-2 text-sm">
          <span className="chip">Vergelijkbare vraag: {instelling}</span>
          <Link className="inline-flex items-center gap-1 underline" to={`?${zonder.toString()}`}><Icoon naam="X" size={14} />Alle onderdelen</Link>
        </p>
      )}
      <OefenOpgave key={instelling ?? ''} generatoren={gekozen ?? GENERATOREN} tekenBeeld={tekenHartcyclus} />
    </div>
  )
  return <TrainerKader trainer="hartcyclus" oefenen={oefenen} leren={<Leren />} />
}
