// Biologie THK — startpagina: VakKop, SessieKaart (sessie per concept, fase 4), VakTegels (uit register.ts),
// kerncijfers en instellingen.
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Inklapbaar from '../../../components/Inklapbaar'
import { SessieKaart, VakKop, VakTegels } from '../../../components/VakStart'
import { parseDatum } from '../../../lib/planning'
import type { Vak } from '../../../lib/vakken'
import { useThkBioInstellingen } from '../opslag'
import { OUD } from '../bank'
import { BRONNEN } from '../opgaven'
import type { Plan } from '../plan'

export const THKBIO: Vak = 'biologie-thk'

export default function ThkBioStart() {
  const [inst, setInst, instKlaar] = useThkBioInstellingen()
  const [stand, setStand] = useState<{ plan: Plan; concepten: number; gestart: number } | null>(null)
  useEffect(() => {
    if (!instKlaar) return
    void import('../laad').then((l) => l.laadPlan(inst)).then((r) => setStand({ plan: r.plan, concepten: r.concepten.length, gestart: r.kaarten.length }))
  }, [instKlaar, inst.nieuwPerDag, inst.maxPerSessie])
  if (!instKlaar || !stand) return <p>Laden…</p>
  const { plan } = stand
  const datum = inst.examendatum ? parseDatum(inst.examendatum) : null
  const dagen = datum ? Math.max(0, Math.ceil((datum.getTime() - Date.now()) / 86_400_000)) : null
  return (
    <div className="space-y-5">
      <VakKop vak={THKBIO}>Prof. E. Seuntjens. Meerkeuzevragen, vaak met een figuur of grafiek: gevolgen voorspellen, begrippen en experimenten. De fysiologie (H4–H9) is ongeveer de helft.</VakKop>

      <SessieKaart totaal={plan.volgorde.length} minuten={Math.ceil(plan.volgorde.length * 1.2)} herhalen={plan.due.length} herhaalLabel="concepten te herhalen" nieuw={plan.nieuw.length} zwak={plan.zwak.length} naar="/thk-bio/sessie"
        leeg={<>Alles herhaald. Verder met <Link to="/thk-bio/oefenen">oefenen</Link>, de <Link to="/thk-bio/oud">oude vragen</Link> of een <Link to="/thk-bio/examen">proefexamen</Link>.</>} />

      <VakTegels vak={THKBIO} />

      <section className="kerncijfers">
        <div className="card"><p className="text-2xl font-bold">{stand.gestart}</p><p className="text-xs text-slate-500">van {stand.concepten} concepten gestart</p></div>
        <div className="card"><p className="text-2xl font-bold">{BRONNEN.length}</p><p className="text-xs text-slate-500">oefenvragen, waarvan {OUD.length} oude</p></div>
        <div className="card"><p className="text-2xl font-bold">{dagen ?? '?'}</p><p className="text-xs text-slate-500">dagen tot examen</p></div>
      </section>

      <Inklapbaar titel="Planning en instellingen">
        <div className="grid max-w-xl gap-3 sm:grid-cols-3">
          <label className="block text-sm">Examendatum<input type="date" className="input mt-1" value={inst.examendatum} onChange={(e) => setInst({ examendatum: e.target.value })} /></label>
          <label className="block text-sm">Nieuwe concepten per dag<input type="number" min={0} max={40} className="input mt-1" value={inst.nieuwPerDag} onChange={(e) => setInst({ nieuwPerDag: Math.max(0, Math.min(40, Number(e.target.value) || 0)) })} /></label>
          <label className="block text-sm">Max. vragen per sessie<input type="number" min={5} max={200} className="input mt-1" value={inst.maxPerSessie} onChange={(e) => setInst({ maxPerSessie: Math.max(5, Math.min(200, Number(e.target.value) || 40)) })} /></label>
        </div>
        <p className="mt-2 text-xs text-slate-500">Een concept is een sectie van de samenvatting; het herhaalschema (FSRS) loopt per concept, de vraag wisselt telkens.</p>
      </Inklapbaar>
      <p className="text-sm"><Link className="underline" to="/instellingen">Instellingen en back-up van je voortgang</Link></p>
    </div>
  )
}
