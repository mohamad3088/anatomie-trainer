import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Inklapbaar from '../../../components/Inklapbaar'
import { SessieKaart, VakKop, VakTegels } from '../../../components/VakStart'
import { parseDatum } from '../../../lib/planning'
import { FSRS_IDS } from '../kaarten'
import { laadPlan } from '../laad'
import { useZorgInstellingen } from '../opslag'
import { db } from '../../../lib/db'
import { EXAMEN_PUNTEN, ONDERDEEL_LABEL } from '../types'

export default function ZorgStart() {
  const [inst, setInst, klaar] = useZorgInstellingen()
  const [plan, setPlan] = useState<Awaited<ReturnType<typeof laadPlan>> | null>(null)
  const [gestart, setGestart] = useState(0)
  useEffect(() => {
    if (!klaar) return
    void laadPlan(inst).then(setPlan)
    void db.kaarten.where('id').startsWith('zt:').count().then(setGestart)
  }, [klaar, inst])
  if (!klaar || !plan) return <p>Laden…</p>

  const datum = inst.examendatum ? parseDatum(inst.examendatum) : null
  const dagen = datum ? Math.max(0, Math.ceil((datum.getTime() - Date.now()) / 86_400_000)) : null
  return (
    <div className="space-y-5">
      <VakKop vak="zorgtraject" titel="Heelkundig zorgtraject">
        Inleiding tot de anesthesiologie, heelkunde en intensieve geneeskunde, met semiologie. Examen in januari: één gedeelde casus die door alle onderdelen loopt, open en gesloten vragen, <b>geen giscorrectie</b>. Klinisch redeneren telt: oorzaak (causaal) én ondersteuning (supportief).
      </VakKop>

      <SessieKaart
        totaal={plan.volgorde.length}
        eenheid="kaarten"
        minuten={Math.round(plan.due.length * 0.6 + plan.nieuw.length * 1 + plan.trainers.length * 3)}
        herhalen={plan.due.length}
        herhaalLabel="te herhalen"
        nieuw={plan.nieuw.length}
        zwak={plan.zwak}
        naar="/zorg/sessie"
        extra={<>Meerkeuze, stellingen, kernfeiten en bouwstenen van hoofdvragen om beurt per onderdeel, met {plan.trainers.length} <Link to="/zorg/trainers">trainer</Link>-opgaven ertussen. Daarnaast: <Link to="/zorg/hoofdvragen">hoofdvragen</Link>, <Link to="/zorg/casussen">casussen</Link> en de <Link to="/zorg/examen">examensimulatie</Link>.</>}
      />

      <VakTegels vak="zorgtraject" />

      <section className="kerncijfers">
        {EXAMEN_PUNTEN.map((p) => (
          <div key={p.onderdeel} className="card">
            <p className="text-2xl font-bold">{p.punten}</p>
            <p className="text-xs text-slate-500">punten {ONDERDEEL_LABEL[p.onderdeel].toLowerCase()} ({p.docent})</p>
          </div>
        ))}
        <div className="card"><p className="text-2xl font-bold">{gestart}/{FSRS_IDS.length}</p><p className="text-xs text-slate-500">kaarten gestart</p></div>
        <div className="card"><p className="text-2xl font-bold">{dagen ?? '?'}</p><p className="text-xs text-slate-500">dagen tot examen</p></div>
      </section>

      <Inklapbaar titel="Planning en instellingen">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm">Examendatum<input type="date" className="input mt-1" value={inst.examendatum} onChange={(e) => setInst({ examendatum: e.target.value })} /></label>
          <label className="text-sm">Nieuwe kaarten per dag<input type="number" min={0} max={100} className="input mt-1" value={inst.nieuwPerDag} onChange={(e) => setInst({ nieuwPerDag: Math.max(0, Number(e.target.value) || 0) })} /></label>
          <label className="text-sm">Maximum per sessie<input type="number" min={5} max={200} className="input mt-1" value={inst.maxPerSessie} onChange={(e) => setInst({ maxPerSessie: Math.max(5, Number(e.target.value) || 40) })} /></label>
          <label className="text-sm">Trainer-opgaven per sessie<input type="number" min={0} max={20} className="input mt-1" value={inst.perSessie} onChange={(e) => setInst({ perSessie: Math.max(0, Number(e.target.value) || 0) })} /></label>
          <label className="flex items-center gap-2 self-end text-sm"><input type="checkbox" checked={inst.metTwijfel} onChange={(e) => setInst({ metTwijfel: e.target.checked })} /> Ook vragen "te controleren" (onzeker antwoord) in de sessie</label>
        </div>
      </Inklapbaar>
      <p className="text-sm"><Link className="underline" to="/instellingen">Instellingen en back-up van je voortgang</Link></p>
    </div>
  )
}
