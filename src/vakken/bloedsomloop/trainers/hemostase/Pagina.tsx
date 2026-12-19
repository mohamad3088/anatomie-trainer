// Trainerpagina 'hemostase' (/bloed/hemostase): oefenen met de generatoren (cascade als aanklikfiguur) en een
// leermodus (cascade die oplicht, bloedgroepmatrix, bloedvolume met schuifjes). `?instelling=` kiest de generatoren.
import { Link, useSearchParams } from 'react-router-dom'
import Icoon from '../../../../components/Icoon'
import { OefenOpgave } from '../OefenOpgave'
import TrainerKader from '../TrainerKader'
import { GENERATOREN, generatorenVoor } from './generatoren'
import { tekenBeeld } from './ui/Beeld'
import HemostaseLeren from './ui/Leren'

export default function HemostaseTrainer() {
  const [params] = useSearchParams()
  const instelling = params.get('instelling')
  const lijst = generatorenVoor(instelling)
  const gefilterd = lijst !== GENERATOREN
  const zonder = new URLSearchParams(params)
  zonder.delete('instelling')
  const oefenen = (
    <div className="space-y-3">
      {gefilterd && (
        <p className="flex items-start gap-2 rounded-2xl border border-slate-200 p-3 text-sm dark:border-slate-700">
          <Icoon naam="Target" size={16} className="mt-0.5 shrink-0" />
          <span className="min-w-0 flex-1">Vergelijkbare vragen: {lijst.map((g) => g.titel).join(' · ')}. <Link className="underline" to={{ search: zonder.toString() }}>Alle onderdelen</Link></span>
        </p>
      )}
      <OefenOpgave key={instelling ?? ''} generatoren={lijst} tekenBeeld={tekenBeeld} />
    </div>
  )
  return <TrainerKader trainer="hemostase" oefenen={oefenen} leren={<HemostaseLeren />} />
}
