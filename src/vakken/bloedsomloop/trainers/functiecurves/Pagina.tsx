// Trainerpagina 'functiecurves' (/bloed/functiecurves). Oefenen: vier generatoren met eigen SVG (ui/Functiegrafiek).
// Leren: schuifjes (contractiliteit, MSFP, RVR) en de tekenmodus voor de open examenvraag.
// ?instelling=<waarde> kiest de generatoren of opent de tekenmodus (zie AANVAARDE_INSTELLINGEN in generatoren.ts).
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Icoon from '../../../../components/Icoon'
import { OefenOpgave } from '../OefenOpgave'
import TrainerKader from '../TrainerKader'
import { instelling } from './generatoren'
import { tekenFunctiecurves } from './ui/Functiegrafiek'
import Schuifjes from './ui/Schuifjes'
import Tekenen from './ui/Tekenen'

function Leren({ start }: { start: 'schuifjes' | 'tekenen' }) {
  const [tab, setTab] = useState(start)
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Leren">
        <button type="button" role="tab" aria-selected={tab === 'schuifjes'} className={`btn !min-h-9 ${tab === 'schuifjes' ? 'btn-primary' : ''}`} onClick={() => setTab('schuifjes')}><Icoon naam="SlidersHorizontal" size={16} />Schuifjes</button>
        <button type="button" role="tab" aria-selected={tab === 'tekenen'} className={`btn !min-h-9 ${tab === 'tekenen' ? 'btn-primary' : ''}`} onClick={() => setTab('tekenen')}><Icoon naam="PenLine" size={16} />Tekenen (open vraag)</button>
      </div>
      {tab === 'schuifjes' ? <Schuifjes /> : <Tekenen />}
    </div>
  )
}

export default function FunctiecurvesTrainer() {
  const [params, setParams] = useSearchParams()
  const waarde = params.get('instelling')
  const ins = useMemo(() => instelling(waarde), [waarde])
  useEffect(() => {
    if (ins.tekenen && params.get('modus') !== 'leren') setParams((p) => { const n = new URLSearchParams(p); n.set('modus', 'leren'); return n }, { replace: true })
  }, [ins.tekenen, params, setParams])
  return (
    <TrainerKader
      trainer="functiecurves"
      oefenen={<OefenOpgave key={waarde ?? ''} generatoren={ins.generatoren} tekenBeeld={tekenFunctiecurves} />}
      leren={<Leren start={ins.tekenen ? 'tekenen' : 'schuifjes'} />}
    />
  )
}
