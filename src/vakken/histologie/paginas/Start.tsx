import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Inklapbaar from '../../../components/Inklapbaar'
import { useKaarten } from '../../../lib/hooks'
import { berekenPlanning } from '../../../lib/planning'
import { schatMinuten } from '../../../lib/sessie'
import { HS_CODES } from '../examen'
import { HOOFDSTUKKEN } from '../inhoud'
import { HISTO_SPECS } from '../kaarten'
import { planHisto, useHistoInstellingen } from '../opslag'

const TEGELS = [
  ['/histo/atlas', '🔬', 'Atlas'],
  ['/histo/werkzitting', '🧫', 'Werkzitting'],
  ['/histo/kijkwijzer', '👁️', 'Kijkwijzer'],
  ['/histo/lezen', '📖', 'Lezen'],
  ['/histo/videos', '▶️', "Video's"],
  ['/histo/oefenen', '🎯', 'Oefenen'],
  ['/histo/oefenen?soort=duel', '⚖️', 'Lookalikes'],
  ['/histo/examen', '📝', 'Examen'],
  ['/histo/rapport', '📊', 'Rapport'],
]

export default function HistoStart() {
  const nav = useNavigate()
  const { kaarten, map, klaar } = useKaarten(0, 'histologie')
  const [inst, setInst, instKlaar] = useHistoInstellingen()
  const plan = useMemo(() => (klaar && instKlaar ? planHisto(inst, map) : null), [klaar, instKlaar, kaarten, inst])

  const alle = HISTO_SPECS.filter((s) => !inst.hoofdstukken || inst.hoofdstukken.includes(s.hoofdstuk))
  const ids = new Set(alle.map((s) => s.id))
  const gestart = kaarten.filter((k) => ids.has(k.id)).length
  const planning = berekenPlanning(alle.length, gestart, inst.examendatum, inst.startdatum, new Date())

  if (!plan) return <p>Laden…</p>
  const totaal = plan.volgorde.length
  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold">Histologie</h1>
        <p className="text-slate-600 dark:text-slate-400">Ongeveer 20 meerkeuzevragen met giscorrectie, de helft met foto’s. Leren kijken is het halve werk.</p>
      </header>

      <section className="card space-y-3 text-center">
        {totaal ? (
          <>
            <p className="text-5xl font-bold">{totaal}</p>
            <p>vragen · ongeveer <b>{schatMinuten(totaal)} min</b></p>
            <p className="text-sm text-slate-600 dark:text-slate-400">{plan.due.length} te herhalen · {plan.nieuw.length} nieuw · {plan.zwak.length} zwakke punten</p>
            <button className="btn btn-primary !px-10 !py-3 text-lg" onClick={() => nav('/histo/sessie')}>Start dagelijkse sessie</button>
          </>
        ) : (
          <p className="text-xl font-semibold">Voor vandaag is alles gedaan 🎉</p>
        )}
        <p className="text-sm"><Link className="underline" to="/histo/oefenen?klassiekers=1">⭐ Klassiekers: wat steeds terugkomt</Link></p>
      </section>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {TEGELS.map(([to, icoon, naam]) => (
          <Link key={to} to={to} className="card !p-3 text-center hover:border-teal-500">
            <span className="block text-2xl">{icoon}</span>
            <span className="text-sm font-medium">{naam}</span>
          </Link>
        ))}
      </section>

      <section className="grid grid-cols-3 gap-3 text-center">
        <div className="card"><p className="text-2xl font-bold">{gestart}</p><p className="text-xs text-slate-500">gestart van {alle.length}</p></div>
        <div className="card"><p className="text-2xl font-bold">{kaarten.filter((k) => k.reps >= 3).length}</p><p className="text-xs text-slate-500">≥ 3× herhaald</p></div>
        <div className="card"><p className="text-2xl font-bold">{planning.dagenTotExamen}</p><p className="text-xs text-slate-500">dagen tot examen</p></div>
      </section>

      <Inklapbaar titel="Planning en instellingen">
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-sm">Examendatum<input type="date" className="input mt-1" value={inst.examendatum} onChange={(e) => e.target.value && setInst({ examendatum: e.target.value })} /></label>
          <label className="text-sm">Nieuwe per dag<input type="number" min={0} max={300} className="input mt-1" value={inst.nieuwPerDag} onChange={(e) => setInst({ nieuwPerDag: Number(e.target.value) || 0 })} /></label>
          <label className="text-sm">Max. per sessie<input type="number" min={5} max={400} className="input mt-1" value={inst.maxPerSessie} onChange={(e) => setInst({ maxPerSessie: Number(e.target.value) || 60 })} /></label>
        </div>
        <p className="text-xs text-slate-500">Kijk de examendatum na: de standaardwaarde is die van Anatomie I.</p>
        <p className={planning.opSchema ? 'text-emerald-600' : 'text-rose-600'}>{planning.opSchema ? '✓ Je zit op schema' : `✗ Je loopt ${Math.abs(planning.verschil)} kaarten achter`}</p>
        <p className="text-sm text-slate-600 dark:text-slate-400">Nog {planning.resterendNieuw} nieuwe kaarten te starten tegen {planning.deadline}: ongeveer <b>{planning.nodigPerDag} per dag</b>.</p>
        <fieldset>
          <legend className="text-sm font-medium">Hoofdstukken in de sessie</legend>
          <div className="mt-1 flex flex-wrap gap-2">
            {HOOFDSTUKKEN.map((h) => {
              const aan = !inst.hoofdstukken || inst.hoofdstukken.includes(h.id)
              return (
                <label key={h.id} className="flex items-center gap-1 text-sm" title={h.titel}>
                  <input type="checkbox" checked={aan} onChange={() => { const huidig = inst.hoofdstukken ?? HS_CODES; const n = aan ? huidig.filter((x) => x !== h.id) : [...huidig, h.id]; setInst({ hoofdstukken: n.length === HS_CODES.length ? null : n }) }} />
                  {h.id.replace('HS', 'H')}
                </label>
              )
            })}
          </div>
        </fieldset>
      </Inklapbaar>
      <p className="text-sm"><Link className="underline" to="/examen?gecombineerd=1">Gecombineerd examen Anatomie I + Histologie</Link> · <Link className="underline" to="/instellingen">Instellingen en back-up</Link></p>
    </div>
  )
}
