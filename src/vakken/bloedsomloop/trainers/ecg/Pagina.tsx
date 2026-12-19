// Trainerpagina 'ecg' (/bloed/ecg). Oefenen: de generatoren met eigen ECG-tekeningen (ui/Beeld.tsx).
// Leren: schuifjes voor hartas, papiersnelheid, frequentie, PR/QT en een ritmekiezer (ui/Leren.tsx).
// `?instelling=<waarde>` (vanuit "maak een vergelijkbare vraag") beperkt de generatoren: zie INSTELLINGEN.
import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import Icoon from '../../../../components/Icoon'
import { OefenOpgave } from '../OefenOpgave'
import TrainerKader from '../TrainerKader'
import { generatorenVoor } from './generatoren'
import { tekenEcg } from './ui/Beeld'
import Leren from './ui/Leren'

function Oefenen() {
  const [params, setParams] = useSearchParams()
  const instelling = params.get('instelling')
  const { lijst, titel } = useMemo(() => generatorenVoor(instelling), [instelling])
  const wis = () => setParams((p) => { const n = new URLSearchParams(p); n.delete('instelling'); return n }, { replace: true })
  return (
    <div className="space-y-3">
      {titel && (
        <p className="flex flex-wrap items-center gap-2 text-sm">
          <span className="chip"><Icoon naam="Target" size={14} />Vergelijkbare vraag: {titel}</span>
          <button type="button" className="underline" onClick={wis}>Alle onderdelen</button>
        </p>
      )}
      <OefenOpgave key={instelling ?? ''} generatoren={lijst} tekenBeeld={tekenEcg} />
    </div>
  )
}

export default function EcgTrainer() {
  return <TrainerKader trainer="ecg" oefenen={<Oefenen />} leren={<Leren />} />
}
