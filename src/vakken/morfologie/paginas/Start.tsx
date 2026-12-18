// Startpagina van Morfologie der tanden: VakKop, SessieKaart, VakTegels, kerncijfers en de examendatum (kv morf:instellingen).
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Inklapbaar from '../../../components/Inklapbaar'
import { SessieKaart, VakKop, VakTegels } from '../../../components/VakStart'
import { INHOUD, ONTBREEKT } from '../inhoud'
import { isReeksVorm, MORF_KAARTEN } from '../kaarten'
import { laadPlan } from '../laad'
import type { Plan } from '../plan'
import { dagenTot, useLeesStatus, useMorfInstellingen } from '../opslag'
import { HOOFDSTUKKEN } from '../samenvatting'

export default function MorfStart() {
  const [inst, setInst, klaar] = useMorfInstellingen()
  const [gelezen] = useLeesStatus()
  const [plan, setPlan] = useState<Plan | null>(null)
  useEffect(() => { if (klaar) void laadPlan(inst).then(setPlan) }, [klaar, inst.nieuwPerDag, inst.maxPerSessie])
  if (!klaar) return <p>Laden…</p>
  const secties = HOOFDSTUKKEN.flatMap((h) => h.secties)
  const begrepen = secties.filter((s) => gelezen[s.id]?.begrepen).length
  const dagen = dagenTot(inst.examendatum)
  const types = INHOUD.tanden.filter((t) => !t.kort).length
  return (
    <div className="space-y-5">
      <VakKop vak="morfologie">
        Schriftelijk examen in januari: 18 meerkeuzevragen met giscorrectie (12/20) en twee open vragen met tekeningen (elk 4/20). Herkennen, kenmerken en uitzonderingen, doorbraaktijden en leeftijd, en tanden tekenen in kaders.
      </VakKop>

      <SessieKaart totaal={plan?.volgorde.length ?? 0} minuten={Math.max(1, Math.round((plan?.volgorde.length ?? 0) * 0.8))} herhalen={plan?.due.length ?? 0} nieuw={plan?.nieuw.length ?? 0} zwak={0} naar="/morf/sessie"
        leeg={<>Oefen vrij verder: <Link to="/morf/herkennen">Welke tand?</Link>, <Link to="/morf/tekenen">tekenen</Link> of <Link to="/morf/examen">een proefexamen</Link>.</>} />

      <VakTegels vak="morfologie" />

      <section className="kerncijfers">
        <div className="card"><p className="text-2xl font-bold">{begrepen}</p><p className="text-xs text-slate-500">van {secties.length} stukken begrepen</p></div>
        <div className="card"><p className="text-2xl font-bold">{types || 24}</p><p className="text-xs text-slate-500">tandtypes, {INHOUD.beelden.length} beelden</p></div>
        <div className="card"><p className="text-2xl font-bold">{MORF_KAARTEN.filter(isReeksVorm).length}</p><p className="text-xs text-slate-500">kaarten in de dagelijkse sessie</p></div>
        <div className="card"><p className="text-2xl font-bold">{dagen ?? '?'}</p><p className="text-xs text-slate-500">dagen tot het examen</p></div>
      </section>

      <Inklapbaar titel="Planning en instellingen">
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-sm">Examendatum<input type="date" className="input mt-1" value={inst.examendatum} onChange={(e) => setInst({ examendatum: e.target.value })} /></label>
          <label className="text-sm">Nieuwe kaarten per dag<input type="number" min={0} max={60} className="input mt-1" value={inst.nieuwPerDag} onChange={(e) => setInst({ nieuwPerDag: Math.max(0, Math.min(60, Number(e.target.value) || 0)) })} /></label>
          <label className="text-sm">Hoogstens per sessie<input type="number" min={5} max={200} className="input mt-1" value={inst.maxPerSessie} onChange={(e) => setInst({ maxPerSessie: Math.max(5, Math.min(200, Number(e.target.value) || 40)) })} /></label>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-400">Zolang je geen datum invult, telt de site niet af.</p>
        {ONTBREEKT.length > 0 && import.meta.env.DEV && <p className="text-xs text-slate-500">Nog niet aanwezig (wordt geschreven): {ONTBREEKT.map((n) => `${n}.json`).join(', ')}.</p>}
      </Inklapbaar>
      <p className="text-sm"><Link className="underline" to="/instellingen">Instellingen en back-up van je voortgang</Link></p>
    </div>
  )
}
