// Eigen grafieken (SVG), de codontabel en figuren uit de samenvatting.
import type { Visual } from '../types'
import { aminozuur, BASEN } from '../sequenties'

const KLEUREN = ['#0d9488', '#e11d48', '#2563eb']

export function Grafiek({ v }: { v: Extract<Visual, { soort: 'grafiek' }> }) {
  const B = 340
  const H = 240
  const m = { l: 44, r: 12, t: 12, b: 40 }
  const alle = v.reeksen.flatMap((r) => r.punten)
  const xs = alle.map((p) => p[0])
  const ys = alle.map((p) => p[1])
  const x0 = Math.min(0, ...xs)
  const x1 = Math.max(0, ...xs)
  const y0 = Math.min(0, ...ys)
  const y1 = Math.max(0, ...ys) * 1.05
  const X = (x: number) => m.l + ((x - x0) / (x1 - x0 || 1)) * (B - m.l - m.r)
  const Y = (y: number) => H - m.b - ((y - y0) / (y1 - y0 || 1)) * (H - m.t - m.b)
  return (
    <figure className="mx-auto max-w-md">
      <svg viewBox={`0 0 ${B} ${H}`} className="w-full text-slate-600 dark:text-slate-300" role="img" aria-label={`Grafiek: ${v.yLabel} in functie van ${v.xLabel}`}>
        <line x1={m.l} x2={B - m.r} y1={Y(0)} y2={Y(0)} stroke="currentColor" />
        <line x1={X(0)} x2={X(0)} y1={m.t} y2={H - m.b} stroke="currentColor" />
        {v.xMarks?.map((k) => (
          <g key={k.tekst}>
            <line x1={X(k.x)} x2={X(k.x)} y1={Y(0) - 3} y2={Y(0) + 3} stroke="currentColor" />
            <text x={X(k.x)} y={Y(0) + 14} textAnchor="middle" fontSize="10" fill="currentColor">{k.tekst}</text>
          </g>
        ))}
        {v.yMarks?.map((k) => (
          <g key={k.tekst}>
            <line x1={X(0) - 3} x2={X(0) + 3} y1={Y(k.y)} y2={Y(k.y)} stroke="currentColor" />
            <text x={X(0) - 6} y={Y(k.y) + 3} textAnchor="end" fontSize="10" fill="currentColor">{k.tekst}</text>
          </g>
        ))}
        {v.reeksen.map((r, i) => (
          <polyline key={r.naam} fill="none" stroke={KLEUREN[i % KLEUREN.length]} strokeWidth="2.2" strokeDasharray={i ? '6 3' : undefined} points={r.punten.map((p) => `${X(p[0])},${Y(p[1])}`).join(' ')} />
        ))}
        <text x={B - m.r} y={H - 6} textAnchor="end" fontSize="11" fill="currentColor">{v.xLabel}</text>
        <text x={12} y={H / 2} textAnchor="middle" fontSize="11" fill="currentColor" transform={`rotate(-90 12 ${H / 2})`}>{v.yLabel}</text>
      </svg>
      <figcaption className="flex flex-wrap justify-center gap-3 text-xs">
        {v.reeksen.map((r, i) => (
          <span key={r.naam} className="flex items-center gap-1">
            <svg width="22" height="6" aria-hidden><line x1="0" y1="3" x2="22" y2="3" stroke={KLEUREN[i % KLEUREN.length]} strokeWidth="3" strokeDasharray={i ? '6 3' : undefined} /></svg>
            {r.naam}
          </span>
        ))}
      </figcaption>
    </figure>
  )
}

export function CodonTabel() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-center text-[11px] sm:text-xs" aria-label="Codontabel">
        <thead>
          <tr>
            <th className="border border-slate-300 px-1 dark:border-slate-600">1e ↓ 2e →</th>
            {BASEN.map((b) => <th key={b} className="border border-slate-300 px-1 dark:border-slate-600">{b}</th>)}
          </tr>
        </thead>
        <tbody>
          {BASEN.map((a) => (
            <tr key={a}>
              <th className="border border-slate-300 px-1 dark:border-slate-600">{a}</th>
              {BASEN.map((b) => (
                <td key={b} className="border border-slate-300 px-1 py-0.5 text-left font-mono dark:border-slate-600">
                  {BASEN.map((c) => <div key={c} className="whitespace-nowrap">{a + b + c} {aminozuur(a + b + c)}</div>)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function Visueel({ visual }: { visual: Visual }) {
  if (visual.soort === 'grafiek') return <Grafiek v={visual} />
  if (visual.soort === 'codontabel')
    return (
      <details className="card">
        <summary className="cursor-pointer text-sm font-medium">Codontabel</summary>
        <div className="mt-2"><CodonTabel /></div>
      </details>
    )
  return (
    <figure className="text-center">
      <img src={`${import.meta.env.BASE_URL}figs-bio/${visual.bestand}`} alt="Figuur bij de vraag" className="mx-auto max-h-[60vh] max-w-full rounded-lg bg-white" />
      <figcaption className="text-xs text-slate-500">{visual.bron}</figcaption>
    </figure>
  )
}
