import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Inklapbaar from '../../../components/Inklapbaar'
import { useKaarten } from '../../../lib/hooks'
import { berekenPlanning } from '../../../lib/planning'
import { schatMinuten } from '../../../lib/sessie'
import { LEERSTOF, kort } from '../inhoud'
import { ADEM_SPECS } from '../kaarten'
import { binnenSelectie, planAdem, useAdemInstellingen } from '../opslag'

const TEGELS = [
  ['/adem/lezen', '📖', 'Lezen'],
  ['/adem/oud', '🗂️', 'Oude vragen'],
  ['/adem/tekenen', '✏️', 'Tekentraining'],
  ['/adem/oefenen', '🎯', 'Oefenen'],
  ['/adem/examen', '📝', 'Proefexamen'],
  ['/adem/schuiven', '🎚️', 'Grafieken'],
  ['/adem/videos', '▶️', "Video's"],
  ['/adem/grote-lijn', '🗺️', 'Grote lijn'],
  ['/adem/rapport', '📊', 'Rapport'],
]

export default function AdemStart() {
  const nav = useNavigate()
  const { kaarten, map, klaar } = useKaarten(0, 'adem')
  const [inst, setInst, instKlaar] = useAdemInstellingen()
  const plan = useMemo(() => (klaar && instKlaar ? planAdem(inst, map) : null), [klaar, instKlaar, kaarten, inst])
  if (!plan) return <p>Laden…</p>

  const alle = ADEM_SPECS.filter((s) => binnenSelectie(s, inst))
  const ids = new Set(alle.map((s) => s.id))
  const gestart = kaarten.filter((k) => ids.has(k.id)).length
  // zonder examendatum is er geen planning: die verzinnen we niet
  const planning = inst.examendatum ? berekenPlanning(alle.length, gestart, inst.examendatum, inst.startdatum, new Date()) : null
  const totaal = plan.volgorde.length
  const alleCodes = LEERSTOF.map((h) => h.id)
  return (
    <div className="space-y-5">
      <header>
        <p className="chip">2e bachelor</p>
        <h1 className="mt-1 text-2xl font-bold">MFP ademhalingsstelsel</h1>
        <p className="text-slate-600 dark:text-slate-400">Fysiologie (Neyrinck): 15 meerkeuzevragen met giscorrectie en 3 open vragen. Morfologie (Weynand): 4 open vragen. Examen in januari 2027.</p>
      </header>

      <section className="card space-y-3 text-center">
        {totaal ? (
          <>
            <p className="text-5xl font-bold">{totaal}</p>
            <p>vragen · ongeveer <b>{schatMinuten(totaal)} min</b></p>
            <p className="text-sm text-slate-600 dark:text-slate-400">{plan.due.length} te herhalen · {plan.nieuw.length} nieuw · {plan.zwak.length} zwakke punten</p>
            <button className="btn btn-primary !px-10 !py-3 text-lg" onClick={() => nav('/adem/sessie')}>Start dagelijkse sessie</button>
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
        <div className="card"><p className="text-2xl font-bold">{gestart}</p><p className="text-xs text-slate-500">gestart van {alle.length}</p></div>
        <div className="card"><p className="text-2xl font-bold">{Math.round((100 * gestart) / Math.max(1, alle.length))} %</p><p className="text-xs text-slate-500">van de vragen gezien</p></div>
        <div className="card"><p className="text-2xl font-bold">{planning ? planning.dagenTotExamen : '?'}</p><p className="text-xs text-slate-500">dagen tot examen</p></div>
      </section>

      <Inklapbaar titel="Planning en instellingen">
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-sm">Examendatum<input type="date" className="input mt-1" value={inst.examendatum} onChange={(e) => setInst({ examendatum: e.target.value })} /></label>
          <label className="text-sm">Nieuwe per dag<input type="number" min={0} max={300} className="input mt-1" value={inst.nieuwPerDag} onChange={(e) => setInst({ nieuwPerDag: Number(e.target.value) || 0 })} /></label>
          <label className="text-sm">Max. per sessie<input type="number" min={5} max={400} className="input mt-1" value={inst.maxPerSessie} onChange={(e) => setInst({ maxPerSessie: Number(e.target.value) || 80 })} /></label>
        </div>
        <p className="text-xs text-slate-500">De datum van het examen (januari 2027) is nog niet gekend: vul ze in zodra je ze weet.</p>
        {planning && (
          <>
            <p className={planning.opSchema ? 'text-emerald-600' : 'text-rose-600'}>{planning.opSchema ? '✓ Je zit op schema' : `✗ Je loopt ${Math.abs(planning.verschil)} kaarten achter`}</p>
        <p className="text-sm text-slate-600 dark:text-slate-400">Nog {planning.resterendNieuw} nieuwe kaarten te starten tegen {planning.deadline}: ongeveer <b>{planning.nodigPerDag} per dag</b>.</p>
          </>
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
