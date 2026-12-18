// Leerhulp met schuifjes: het diagnostisch diagram (H4–H5). Voorkans, argumenten als stappen op de log-oddsschaal,
// actie- en uitsluitingsdrempel. De logica staat in diagram.ts (getest).
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PaginaTitel } from '../../../components/Pagina'
import { besluit, diagram, kansUitLogOdds, logOdds, type Argument } from '../diagram'
import { klasse } from '../gen/redeneren'

const pct = (p: number) => `${String(Math.round(p * 1000) / 10).replace('.', ',')} %`
const MIN = -4
const MAX = 3
const H = 320
const y = (l: number) => ((MAX - Math.max(MIN, Math.min(MAX, l))) / (MAX - MIN)) * H

export default function Diagram() {
  const [voor, setVoor] = useState(-2)
  const [actie, setActie] = useState(-1)
  const [uit, setUit] = useState(-3)
  const [args, setArgs] = useState<Argument[]>([
    { naam: 'Argument 1', kracht: 8, aanwezig: true },
    { naam: 'Argument 2', kracht: 2, aanwezig: false },
    { naam: 'Argument 3', kracht: 20, aanwezig: true },
  ])
  const voorkans = kansUitLogOdds(voor)
  const d = diagram(voorkans, args)
  const b = besluit(d.stap, kansUitLogOdds(actie), kansUitLogOdds(uit))
  const zet = (i: number, deel: Partial<Argument>) => setArgs(args.map((a, j) => (j === i ? { ...a, ...deel } : a)))
  const breed = 80 + d.punten.length * 70
  return (
    <div className="space-y-4">
      <PaginaTitel>Diagnostisch diagram</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Vertrek van de voorkans en zet per argument een stap: een aanwezige aantoner omhoog, een afwezig argument (uitsluitende kracht) omlaag. Zwak = ½ stap, goed = 1, sterk = 1½, zeer sterk = 2. Op het examen wordt de actiedrempel gegeven. Zie <Link className="underline" to="/mpv/lezen/mp5-log-oddsschaal-rekenen-stappen">H5: de log-oddsschaal</Link>.</p>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="card overflow-x-auto !p-3">
          <svg viewBox={`0 0 ${breed} ${H + 30}`} className="h-auto w-full min-w-[20rem]" role="img" aria-label="Diagnostisch diagram">
            {[-4, -3, -2, -1, 0, 1, 2, 3].map((l) => (
              <g key={l}>
                <line x1={60} x2={breed - 10} y1={y(l) + 10} y2={y(l) + 10} className="stroke-slate-200 dark:stroke-slate-700" />
                <text x={4} y={y(l) + 14} className="fill-slate-500 text-[11px]">{l > 0 ? `+${l}` : l} · {pct(kansUitLogOdds(l))}</text>
              </g>
            ))}
            <line x1={60} x2={breed - 10} y1={y(actie) + 10} y2={y(actie) + 10} stroke="#e11d48" strokeWidth={2} strokeDasharray="6 4" />
            <text x={breed - 12} y={y(actie) + 6} textAnchor="end" fill="#e11d48" className="text-[11px]">actiedrempel</text>
            <line x1={60} x2={breed - 10} y1={y(uit) + 10} y2={y(uit) + 10} stroke="#059669" strokeWidth={2} strokeDasharray="6 4" />
            <text x={breed - 12} y={y(uit) + 22} textAnchor="end" fill="#059669" className="text-[11px]">uitsluitingsdrempel</text>
            {d.punten.map((p, i) => (
              <g key={i}>
                {i > 0 && <line x1={60 + (i - 1) * 70 + 35} x2={60 + i * 70 + 35} y1={y(d.punten[i - 1].stap) + 10} y2={y(p.stap) + 10} className="stroke-teal-600" strokeWidth={2.5} />}
                <circle cx={60 + i * 70 + 35} cy={y(p.stap) + 10} r={6} className="fill-teal-600" />
                <circle cx={60 + i * 70 + 35} cy={y(p.exact) + 10} r={3} className="fill-slate-400" />
                <text x={60 + i * 70 + 35} y={H + 28} textAnchor="middle" className="fill-slate-600 text-[10px] dark:fill-slate-300">{i === 0 ? 'voorkans' : `arg. ${i}`}</text>
              </g>
            ))}
          </svg>
          <p className="mt-2 text-sm">Nakans in stappen: <b>{pct(d.stap)}</b> (exact met de krachten: {pct(d.exact)}; grijze punten) → <b className={b === 'handelen' ? 'text-rose-600' : b === 'uitsluiten' ? 'text-emerald-600' : 'text-amber-600'}>{b}</b></p>
        </div>
        <div className="card space-y-3 !p-4 text-sm">
          <label className="block">Voorkans: <b>{pct(voorkans)}</b> (log odds {String(voor).replace('.', ',')})<input type="range" className="w-full" min={-4} max={2} step={0.5} value={voor} onChange={(e) => setVoor(Number(e.target.value))} /></label>
          <label className="block">Actiedrempel: <b>{pct(kansUitLogOdds(actie))}</b><input type="range" className="w-full" min={-4} max={2} step={0.5} value={actie} onChange={(e) => setActie(Math.max(uit, Number(e.target.value)))} /></label>
          <label className="block">Uitsluitingsdrempel: <b>{pct(kansUitLogOdds(uit))}</b><input type="range" className="w-full" min={-4} max={2} step={0.5} value={uit} onChange={(e) => setUit(Math.min(actie, Number(e.target.value)))} /></label>
          {args.map((a, i) => (
            <fieldset key={i} className="space-y-1 rounded-lg border border-slate-200 p-2 dark:border-slate-700">
              <legend className="px-1 text-xs font-semibold">Argument {i + 1}</legend>
              <label className="block">{a.aanwezig ? 'Aantonende' : 'Uitsluitende'} kracht: <b>{a.kracht}</b> ({klasse(a.kracht)})<input type="range" className="w-full" min={1} max={100} value={a.kracht} onChange={(e) => zet(i, { kracht: Number(e.target.value) })} /></label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={a.aanwezig} onChange={(e) => zet(i, { aanwezig: e.target.checked })} /> aanwezig (anders: afwezig, telt als uitsluiter)</label>
            </fieldset>
          ))}
          <p className="text-xs text-slate-500">Log odds {String(Math.round(logOdds(d.stap) * 10) / 10).replace('.', ',')}. LR's mag je alleen combineren als de argumenten onafhankelijk zijn.</p>
        </div>
      </div>
    </div>
  )
}
