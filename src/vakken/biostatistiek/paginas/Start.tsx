import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Inklapbaar from '../../../components/Inklapbaar'
import { useKaarten } from '../../../lib/hooks'
import { parseDatum } from '../../../lib/planning'
import { schatMinuten } from '../../../lib/sessie'
import { LEERSTOF, kort } from '../inhoud'
import { CONCEPT_SPECS } from '../kaarten'
import { laadPlan } from '../laad'
import { useBiostatInstellingen } from '../opslag'
import type { Plan } from '../plan'

const TEGELS = [
  ['/biostat/keuzeboom', '🌳', 'Keuzeboom'],
  ['/biostat/uitvoer', '🧾', 'SPSS-uitvoer'],
  ['/biostat/lezen', '📖', 'Lezen'],
  ['/biostat/oefenen', '🎯', 'Oefenen'],
  ['/biostat/examen', '📝', 'Proefexamen'],
  ['/biostat/rekenen', '🧮', 'Rekenen'],
  ['/biostat/casussen', '🩺', 'Casussen'],
  ['/biostat/intuitie', '🎚️', 'Intuïtie'],
  ['/biostat/grote-lijn', '🗺️', 'Grote lijn'],
  ['/biostat/rapport', '📊', 'Rapport'],
  ['/biostat/info', 'ℹ️', 'Bronnen'],
]

export default function BiostatStart() {
  const nav = useNavigate()
  const { kaarten, klaar } = useKaarten(0, 'biostatistiek')
  const [inst, setInst, instKlaar] = useBiostatInstellingen()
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
      <header>
        <p className="chip">2e bachelor</p>
        <h1 className="mt-1 text-2xl font-bold">Biostatistiek</h1>
        <p className="text-slate-600 dark:text-slate-400">40 meerkeuzevragen met 4 opties en giscorrectie −1/3, zonder rekenmachine: 27 theorie en 13 uit de werkzittingen (SPSS-uitvoer). Het draait om kiezen en begrijpen, niet om stampen.</p>
      </header>

      <section className="card space-y-3 text-center">
        {totaal ? (
          <>
            <p className="text-5xl font-bold">{totaal}</p>
            <p>vragen · ongeveer <b>{schatMinuten(totaal)} min</b></p>
            <p className="text-sm text-slate-600 dark:text-slate-400">{plan.due.length} concepten te herhalen · {plan.nieuw.length} nieuw · {plan.zwak.length} zwakke punten</p>
            <button className="btn btn-primary !px-10 !py-3 text-lg" onClick={() => nav('/biostat/sessie')}>Start dagelijkse sessie</button>
          </>
        ) : (
          <p className="text-xl font-semibold">Voor vandaag is alles gedaan 🎉</p>
        )}
      </section>

      <section className="grid grid-cols-3 gap-3 sm:grid-cols-5">
        {TEGELS.map(([to, icoon, naam]) => (
          <Link key={to} to={to} className="card !p-3 text-center hover:border-teal-500">
            <span className="block text-2xl">{icoon}</span>
            <span className="text-sm font-medium">{naam}</span>
          </Link>
        ))}
      </section>

      <section className="grid grid-cols-3 gap-3 text-center">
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
      <p className="text-sm"><Link className="underline" to="/instellingen">Instellingen en back-up van je voortgang</Link></p>
    </div>
  )
}
