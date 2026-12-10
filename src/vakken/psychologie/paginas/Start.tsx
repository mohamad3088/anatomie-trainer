import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Inklapbaar from '../../../components/Inklapbaar'
import { useKaarten } from '../../../lib/hooks'
import { berekenPlanning } from '../../../lib/planning'
import { schatMinuten } from '../../../lib/sessie'
import { alleGezien } from '../gezien'
import { HOOFDSTUKKEN } from '../inhoud'
import { PSY_SPECS } from '../kaarten'
import { binnenSelectie, planPsy, usePsyInstellingen, usePsyLogs } from '../opslag'

const TEGELS = [
  ['/psy/lezen', '📖', 'Lezen'],
  ['/psy/videos', '▶️', "Video's"],
  ['/psy/oefenen', '🎯', 'Oefenen'],
  ['/psy/examen', '📝', 'Proefexamen'],
  ['/psy/begrippen', '🔀', 'Begrippenkaarten'],
  ['/psy/rapport', '📊', 'Rapport'],
]

export default function PsyStart() {
  const nav = useNavigate()
  const { kaarten, map, klaar } = useKaarten(0, 'psychologie')
  const [inst, setInst, instKlaar] = usePsyInstellingen()
  const boek = usePsyLogs()
  const plan = useMemo(() => (klaar && instKlaar && boek ? planPsy(inst, map, boek.verwar) : null), [klaar, instKlaar, boek, kaarten, inst])

  const alle = PSY_SPECS.filter((s) => binnenSelectie(s, inst))
  const ids = new Set(alle.map((s) => s.id))
  const gestart = kaarten.filter((k) => ids.has(k.id)).length
  const gezien = alle.filter((s) => alleGezien().has(s.id)).length
  const planning = berekenPlanning(alle.length, gestart, inst.examendatum, inst.startdatum, new Date())

  if (!plan) return <p>Laden…</p>
  const totaal = plan.volgorde.length
  const alleCodes = HOOFDSTUKKEN.map((h) => h.id)
  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold">Psychologie voor artsen</h1>
        <p className="text-slate-600 dark:text-slate-400">30 meerkeuzevragen met giscorrectie: het juiste begrip herkennen tussen begrippen die op elkaar lijken.</p>
      </header>

      <section className="card space-y-3 text-center">
        {totaal ? (
          <>
            <p className="text-5xl font-bold">{totaal}</p>
            <p>vragen · ongeveer <b>{schatMinuten(totaal)} min</b></p>
            <p className="text-sm text-slate-600 dark:text-slate-400">{plan.due.length} te herhalen · {plan.nieuw.length} nieuw · {plan.zwak.length + plan.extra.length} zwakke punten</p>
            <button className="btn btn-primary !px-10 !py-3 text-lg" onClick={() => nav('/psy/sessie')}>Start dagelijkse sessie</button>
          </>
        ) : (
          <p className="text-xl font-semibold">Voor vandaag is alles gedaan 🎉</p>
        )}
        <p className="text-sm"><Link className="underline" to="/psy/oefenen?klassiekers=1">⭐ Klassiekers: wat op de oude examens terugkwam</Link></p>
      </section>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {TEGELS.map(([to, icoon, naam]) => (
          <Link key={to} to={to} className="card !p-3 text-center hover:border-teal-500">
            <span className="block text-2xl">{icoon}</span>
            <span className="text-sm font-medium">{naam}</span>
          </Link>
        ))}
      </section>

      <section className="grid grid-cols-3 gap-3 text-center">
        <div className="card"><p className="text-2xl font-bold">{gestart}</p><p className="text-xs text-slate-500">gestart van {alle.length}</p></div>
        <div className="card"><p className="text-2xl font-bold">{Math.round((100 * gezien) / Math.max(1, alle.length))} %</p><p className="text-xs text-slate-500">van de bank gezien</p></div>
        <div className="card"><p className="text-2xl font-bold">{planning.dagenTotExamen}</p><p className="text-xs text-slate-500">dagen tot examen</p></div>
      </section>

      <Inklapbaar titel="Planning en instellingen">
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-sm">Examendatum<input type="date" className="input mt-1" value={inst.examendatum} onChange={(e) => e.target.value && setInst({ examendatum: e.target.value })} /></label>
          <label className="text-sm">Nieuwe per dag<input type="number" min={0} max={300} className="input mt-1" value={inst.nieuwPerDag} onChange={(e) => setInst({ nieuwPerDag: Number(e.target.value) || 0 })} /></label>
          <label className="text-sm">Max. per sessie<input type="number" min={5} max={400} className="input mt-1" value={inst.maxPerSessie} onChange={(e) => setInst({ maxPerSessie: Number(e.target.value) || 60 })} /></label>
        </div>
        <p className="text-xs text-slate-500">Kijk de examendatum na: de standaardwaarde is een schatting.</p>
        <p className={planning.opSchema ? 'text-emerald-600' : 'text-rose-600'}>{planning.opSchema ? '✓ Je zit op schema' : `✗ Je loopt ${Math.abs(planning.verschil)} kaarten achter`}</p>
        <p className="text-sm text-slate-600 dark:text-slate-400">Nog {planning.resterendNieuw} nieuwe kaarten te starten tegen {planning.deadline}: ongeveer <b>{planning.nodigPerDag} per dag</b>.</p>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={inst.oudCurriculum} onChange={(e) => setInst({ oudCurriculum: e.target.checked })} />Vragen uit het oude curriculum (vóór 2023) meenemen</label>
        <fieldset>
          <legend className="text-sm font-medium">Hoofdstukken in de sessie</legend>
          <div className="mt-1 flex flex-wrap gap-2">
            {HOOFDSTUKKEN.map((h) => {
              const aan = !inst.hoofdstukken || inst.hoofdstukken.includes(h.id)
              return (
                <label key={h.id} className="flex items-center gap-1 text-sm" title={h.titel}>
                  <input type="checkbox" checked={aan} onChange={() => { const huidig = inst.hoofdstukken ?? alleCodes; const n = aan ? huidig.filter((x) => x !== h.id) : [...huidig, h.id]; setInst({ hoofdstukken: n.length === alleCodes.length ? null : n }) }} />
                  {h.id.replace('PS', 'H')}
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
