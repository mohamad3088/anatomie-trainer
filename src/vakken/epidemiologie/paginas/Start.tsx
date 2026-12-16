import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Inklapbaar from '../../../components/Inklapbaar'
import { SessieKaart, VakKop, VakTegels } from '../../../components/VakStart'
import { useKaarten } from '../../../lib/hooks'
import { parseDatum } from '../../../lib/planning'
import { schatMinuten } from '../../../lib/sessie'
import { LEERSTOF, kort } from '../inhoud'
import { BANK } from '../bouw'
import { CONCEPT_SPECS, VRAAG_SPECS } from '../kaarten'
import { laadPlan } from '../laad'
import { useEpiInstellingen } from '../opslag'
import type { Plan } from '../plan'

export default function EpiStart() {
  const { kaarten, klaar } = useKaarten(0, 'epidemiologie')
  const [inst, setInst, instKlaar] = useEpiInstellingen()
  const [plan, setPlan] = useState<Plan | null>(null)
  useEffect(() => {
    if (instKlaar) void laadPlan(inst).then(setPlan)
  }, [instKlaar, inst])
  if (!klaar || !plan) return <p>Laden…</p>

  const alle = CONCEPT_SPECS.filter((s) => !inst.hoofdstukken || inst.hoofdstukken.includes(s.hoofdstuk))
  const ids = new Set(alle.map((s) => s.id))
  const gestart = kaarten.filter((k) => ids.has(k.id)).length
  const datum = inst.examendatum ? parseDatum(inst.examendatum) : null
  const dagen = datum ? Math.max(0, Math.ceil((datum.getTime() - Date.now()) / 86_400_000)) : null
  const nogNieuw = alle.length - gestart
  const totaal = plan.volgorde.length
  const alleCodes = LEERSTOF.map((h) => h.id)
  return (
    <div className="space-y-5">
      <VakKop vak="epidemiologie" titel="Epidemiologie en gezondheidsbeleid">20 meerkeuzevragen met 4 opties: 14 over de theorie en 6 over een artikel dat je zelf moet ontleden. Het draait om herkennen (design, bias, Hill), rekenen met een 2×2-tabel en grafieken lezen. Duur (3 uur) en giscorrectie zijn niet officieel bevestigd.</VakKop>

      <SessieKaart totaal={totaal} eenheid="vragen" minuten={schatMinuten(totaal)} herhalen={plan.due.length} herhaalLabel="concepten te herhalen" nieuw={plan.nieuw.length} zwak={plan.zwak.length} naar="/epi/sessie" />

      <VakTegels vak="epidemiologie" />

      <section className="kerncijfers">
        <div className="card"><p className="text-2xl font-bold">{gestart}</p><p className="text-xs text-slate-500">van {alle.length} concepten gestart</p></div>
        <div className="card"><p className="text-2xl font-bold">{Math.round((100 * gestart) / Math.max(1, alle.length))} %</p><p className="text-xs text-slate-500">van de concepten</p></div>
        <div className="card"><p className="text-2xl font-bold">{dagen ?? '?'}</p><p className="text-xs text-slate-500">dagen tot examen</p></div>
      </section>

      <Inklapbaar titel="Planning en instellingen">
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-sm">Examendatum<input type="date" className="input mt-1" value={inst.examendatum} onChange={(e) => setInst({ examendatum: e.target.value })} /></label>
          <label className="text-sm">Nieuwe concepten per dag<input type="number" min={0} max={50} className="input mt-1" value={inst.nieuwPerDag} onChange={(e) => setInst({ nieuwPerDag: Number(e.target.value) || 0 })} /></label>
          <label className="text-sm">Max. vragen per sessie<input type="number" min={5} max={200} className="input mt-1" value={inst.maxPerSessie} onChange={(e) => setInst({ maxPerSessie: Number(e.target.value) || 60 })} /></label>
        </div>
        {dagen !== null && dagen > 7 && nogNieuw > 0 && (
          <p className="text-sm text-slate-600 dark:text-slate-400">Nog {nogNieuw} concepten te starten; om een week voor het examen rond te zijn: ongeveer <b>{Math.ceil(nogNieuw / (dagen - 7))} per dag</b>.</p>
        )}
        <fieldset>
          <legend className="text-sm font-medium">Hoofdstukken in de sessie</legend>
          <div className="mt-1 flex flex-wrap gap-2">
            {LEERSTOF.map((h) => {
              const aan = !inst.hoofdstukken || inst.hoofdstukken.includes(h.id)
              return (
                <label key={h.id} className="flex items-center gap-1 text-sm" title={h.titel}>
                  <input type="checkbox" checked={aan} onChange={() => { const huidig = inst.hoofdstukken ?? alleCodes; const n = aan ? huidig.filter((x) => x !== h.id) : [...huidig, h.id]; setInst({ hoofdstukken: n.length === alleCodes.length ? null : n }) }} />
                  {kort(h.id)}
                </label>
              )
            })}
          </div>
        </fieldset>
      </Inklapbaar>
      <p className="text-xs text-slate-500">Vragenbank: {BANK.bestanden.length ? BANK.bestanden.join(', ') : 'nog leeg'} · {VRAAG_SPECS.length} vragen en generatoren · {CONCEPT_SPECS.length} concepten.</p>
      <p className="text-sm"><Link className="underline" to="/instellingen">Instellingen en back-up van je voortgang</Link></p>
    </div>
  )
}
