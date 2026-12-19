// Trainerpagina 'rekenen' (/bloed/rekenen): biofysica rekenen met het formularium altijd zichtbaar (op gsm inklapbaar)
// en een eenhedenhulp. `?instelling=<waarde>` (zie INSTELLINGEN in generatoren.ts) beperkt de opgaven tot dat onderwerp.
import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import Icoon from '../../../../components/Icoon'
import { OefenOpgave } from '../OefenOpgave'
import TrainerKader from '../TrainerKader'
import { GENERATOREN, generatorenVoor } from './generatoren'
import { Werkblad } from './ui/Formularium'
import Leren from './ui/Leren'
import { tekenBeeld } from './ui/Schema'

export default function RekenenTrainer() {
  const [params, setParams] = useSearchParams()
  const instelling = params.get('instelling')
  const lijst = useMemo(() => generatorenVoor(instelling), [instelling])
  const beperkt = lijst !== GENERATOREN
  const alles = () => setParams((p) => { const n = new URLSearchParams(p); n.delete('instelling'); return n }, { replace: true })
  const oefenen = (
    <Werkblad>
      {beperkt && (
        <p className="flex flex-wrap items-center gap-2 text-sm">
          <span className="chip">Vergelijkbare opgave: {lijst.map((g) => g.titel).join(', ')}</span>
          <button type="button" className="btn !min-h-9" onClick={alles}><Icoon naam="Shuffle" size={16} />Alle onderdelen</button>
        </p>
      )}
      <OefenOpgave key={instelling ?? 'alles'} generatoren={lijst} tekenBeeld={tekenBeeld} />
      <p className="text-xs text-slate-600 dark:text-slate-400">Getallen mogen 3 % afwijken (afronden, 133 of 133,3 Pa per mmHg). Typ een getal met komma of punt; bij een fout zie je de typische rekenfout als je antwoord daarbij past.</p>
    </Werkblad>
  )
  return <TrainerKader trainer="rekenen" oefenen={oefenen} leren={<Werkblad><Leren /></Werkblad>} />
}
