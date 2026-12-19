// Trainerpagina 'pijltjes' (/bloed/pijltjes): oorzaak-gevolgnetwerk (model.ts), vijf vraagsoorten (generatoren.ts),
// tekeningen in ./ui/. ?instelling=<scenario> (bv. bloeding, shock, septisch, valsalva) beperkt de vragen tot dat scenario.
import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import Icoon from '../../../../components/Icoon'
import { OefenOpgave, type TekenBeeld } from '../OefenOpgave'
import TrainerKader from '../TrainerKader'
import { generatorenVoor } from './generatoren'
import { scenariosVoor, type VarId } from './model'
import Leren from './ui/Leren'
import Netwerk from './ui/Netwerk'

const tekenBeeld: TekenBeeld = (beeld, ctx) => {
  if (beeld.soort === 'netwerk') {
    const b = beeld as unknown as { scenario: string; fase: string; vraag: VarId[] }
    return <Netwerk scenario={b.scenario} fase={b.fase} vraag={b.vraag} toon={ctx.klaar ? undefined : 0} />
  }
  return null
}

export default function PijltjesTrainer() {
  const [params, setParams] = useSearchParams()
  const instelling = params.get('instelling')
  const scenarios = useMemo(() => scenariosVoor(instelling), [instelling])
  const generatoren = useMemo(() => generatorenVoor(instelling), [instelling])
  const wis = () => setParams((p) => { const n = new URLSearchParams(p); n.delete('instelling'); return n }, { replace: true })

  const filter = scenarios.length > 0 && (
    <p className="flex flex-wrap items-center gap-2 text-sm">
      <span className="chip"><Icoon naam="Target" size={14} />Alleen: {scenarios.map((s) => s.naam).join(', ')}</span>
      <button type="button" className="btn !min-h-8 !px-2 !text-xs" onClick={wis}><Icoon naam="X" size={14} />Alle situaties</button>
    </p>
  )
  return (
    <TrainerKader
      trainer="pijltjes"
      oefenen={<div className="space-y-3">{filter}<OefenOpgave key={instelling ?? ''} generatoren={generatoren} tekenBeeld={tekenBeeld} /></div>}
      leren={<Leren key={instelling ?? ''} start={scenarios[0]?.id} />}
    />
  )
}
