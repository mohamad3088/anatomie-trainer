// Trainerpagina 'anatomie' (/bloed/anatomie): vaatboom en hart. Oefenen: de generatoren (routes in het eigen
// vaatboomschema, werkzittingfiguren met afdekvlakken); Leren: routeverkenner, coronairen en figuren (ui/Leren.tsx).
// `?instelling=<waarde>` beperkt de generatoren: zie instelling.ts.
import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Icoon from '../../../../components/Icoon'
import { OefenOpgave } from '../OefenOpgave'
import TrainerKader from '../TrainerKader'
import { generatorenVoor } from './instelling'
import AnatomieLeren from './ui/Leren'
import { tekenBeeld } from './ui/teken'

function Oefenen() {
  const [params] = useSearchParams()
  const instelling = params.get('instelling')
  const { lijst, titel } = useMemo(() => generatorenVoor(instelling), [instelling])
  const zonder = new URLSearchParams(params)
  zonder.delete('instelling')
  return (
    <div className="space-y-3">
      {titel && (
        <p className="flex items-start gap-2 rounded-2xl border border-slate-200 p-3 text-sm dark:border-slate-700">
          <Icoon naam="Target" size={16} className="mt-0.5 shrink-0" />
          <span className="min-w-0 flex-1">Vergelijkbare vragen: {titel}. <Link className="underline" to={{ search: zonder.toString() }}>Alle onderdelen</Link></span>
        </p>
      )}
      <OefenOpgave key={instelling ?? ''} generatoren={lijst} tekenBeeld={tekenBeeld} />
    </div>
  )
}

export default function AnatomieTrainer() {
  return <TrainerKader trainer="anatomie" oefenen={<Oefenen />} leren={<AnatomieLeren />} />
}
