import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Inklapbaar from '../../../components/Inklapbaar'
import { useKaarten } from '../../../lib/hooks'
import { berekenPlanning } from '../../../lib/planning'
import { schatMinuten } from '../../../lib/sessie'
import { DOCENTEN, LEERSTOF, kort, nummer } from '../inhoud'
import { ONCO_SPECS } from '../kaarten'
import { binnenSelectie, planOnco, useOncoInstellingen, useOudVak } from '../opslag'

const TEGELS = [
  ['/onco/lezen', '📖', 'Lezen'], ['/onco/leerpad', '🪜', 'Leerpad'], ['/onco/oefenen', '🎯', 'Oefenen'], ['/onco/examen', '📝', 'Proefexamen'],
  ['/onco/begrippen', '🔀', 'Begrippen'], ['/onco/matrices', '🧮', 'Matrices'], ['/onco/open', '✍️', 'Open vragen'], ['/onco/oud', '🗂️', 'Oude examens'],
  ['/onco/planning', '📅', 'Planning'], ['/onco/rapport', '📊', 'Rapport'],
]

export default function OncoStart() {
  const nav = useNavigate()
  const { kaarten, map, klaar } = useKaarten(0, 'oncologie')
  const [inst, setInst, instKlaar] = useOncoInstellingen()
  const [oud] = useOudVak()
  const plan = useMemo(() => (klaar && instKlaar ? planOnco(inst, map, oud) : null), [klaar, instKlaar, kaarten, inst, oud])
  if (!plan) return <p>Laden…</p>
  const alle = ONCO_SPECS.filter((s) => binnenSelectie(s, inst, oud))
  const ids = new Set(alle.map((s) => s.id))
  const gestart = kaarten.filter((k) => ids.has(k.id)).length
  const planning = inst.examendatum ? berekenPlanning(alle.length, gestart, inst.examendatum, inst.startdatum, new Date()) : null
  const totaal = plan.volgorde.length
  const alleCodes = LEERSTOF.map((h) => h.id)
  const perH = (pred: (s: (typeof alle)[number]) => boolean) => { const l = alle.filter(pred); return { totaal: l.length, gestart: l.filter((s) => map.has(s.id)).length } }
  const balk = (g: { totaal: number; gestart: number }) => <div className="h-2 overflow-hidden rounded bg-slate-200 dark:bg-slate-700"><div className="h-full bg-teal-600" style={{ width: `${(100 * g.gestart) / Math.max(1, g.totaal)}%` }} /></div>
  return (
    <div className="space-y-5">
      <header>
        <p className="chip">3e bachelor</p>
        <h1 className="mt-1 text-2xl font-bold">Oncologie</h1>
        <p className="text-slate-600 dark:text-slate-400">E0170A. Examen: 40 meerkeuzevragen (5 opties, gokcorrectie) en 1 open vraag. {planning ? `Nog ${planning.dagenTotExamen} dagen.` : 'Vul hieronder de examendatum in voor een aftelling.'}</p>
      </header>
      <section className="card space-y-3 text-center">
        {totaal ? (
          <>
            <p className="text-5xl font-bold">{totaal}</p>
            <p>kaarten · ongeveer <b>{schatMinuten(totaal)} min</b></p>
            <p className="text-sm text-slate-600 dark:text-slate-400">{plan.due.length} te herhalen · {plan.nieuw.length} nieuw · {plan.zwak.length} zwakke punten</p>
            <button className="btn btn-primary !px-10 !py-3 text-lg" onClick={() => nav('/onco/sessie')}>Start dagelijkse sessie</button>
          </>
        ) : <p className="text-xl font-semibold">Voor vandaag is alles gedaan 🎉</p>}
      </section>
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {TEGELS.map(([to, icoon, naam]) => <Link key={to} to={to} className="card !p-3 text-center hover:border-teal-500"><span className="block text-2xl">{icoon}</span><span className="text-sm font-medium">{naam}</span></Link>)}
      </section>
      <section className="grid grid-cols-3 gap-3 text-center">
        <div className="card"><p className="text-2xl font-bold">{gestart}</p><p className="text-xs text-slate-500">gestart van {alle.length}</p></div>
        <div className="card"><p className="text-2xl font-bold">{Math.round((100 * gestart) / Math.max(1, alle.length))} %</p><p className="text-xs text-slate-500">van de kaarten gezien</p></div>
        <div className="card"><p className="text-2xl font-bold">{planning ? planning.dagenTotExamen : '?'}</p><p className="text-xs text-slate-500">dagen tot examen</p></div>
      </section>
      <section className="grid gap-3 sm:grid-cols-2">
        <div className="card space-y-2 text-sm"><h2 className="font-semibold">Voortgang per hoofdstuk</h2>
          {LEERSTOF.map((h) => { const g = perH((s) => s.nummer === nummer(h.id)); return <div key={h.id}><p className="flex justify-between"><span>{kort(h.id)} {h.titel.slice(0, 32)}</span><span className="tabular-nums">{g.gestart}/{g.totaal}</span></p>{balk(g)}</div> })}</div>
        <div className="card space-y-2 text-sm"><h2 className="font-semibold">Voortgang per docent</h2>
          {DOCENTEN.map((d) => { const g = perH((s) => s.docent === d); return <div key={d}><p className="flex justify-between"><span>{d}</span><span className="tabular-nums">{g.gestart}/{g.totaal}</span></p>{balk(g)}</div> })}
          <p className="pt-2 text-xs text-slate-500">Dekking per begrip en Let op: zie het <Link className="underline" to="/onco/rapport">rapport</Link>.</p></div>
      </section>
      <Inklapbaar titel="Examendatum en instellingen">
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-sm">Examendatum<input type="date" className="input mt-1" value={inst.examendatum} onChange={(e) => setInst({ examendatum: e.target.value })} /></label>
          <label className="text-sm">Nieuwe per dag<input type="number" min={0} max={300} className="input mt-1" value={inst.nieuwPerDag} onChange={(e) => setInst({ nieuwPerDag: Number(e.target.value) || 0 })} /></label>
          <label className="text-sm">Max. per sessie<input type="number" min={5} max={400} className="input mt-1" value={inst.maxPerSessie} onChange={(e) => setInst({ maxPerSessie: Number(e.target.value) || 80 })} /></label>
        </div>
        <p className="text-xs text-slate-500">De datum van het examen is nog niet gekend. Zie ook <Link className="underline" to="/onco/planning">Planning</Link>.</p>
        <fieldset><legend className="text-sm font-medium">Hoofdstukken in de sessie</legend>
          <div className="mt-1 flex flex-wrap gap-2">{LEERSTOF.map((h) => { const aan = !inst.hoofdstukken || inst.hoofdstukken.includes(h.id); return <label key={h.id} className="flex items-center gap-1 text-sm" title={h.titel}><input type="checkbox" checked={aan} onChange={() => { const huidig = inst.hoofdstukken ?? alleCodes; const n = aan ? huidig.filter((x) => x !== h.id) : [...huidig, h.id]; setInst({ hoofdstukken: n.length === alleCodes.length ? null : n }) }} />{kort(h.id)}</label> })}</div>
        </fieldset>
      </Inklapbaar>
      <p className="text-sm"><Link className="underline" to="/instellingen">Instellingen en back-up van je voortgang</Link></p>
    </div>
  )
}
