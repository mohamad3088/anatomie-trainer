// Eigen SVG-figuren van Oncologie (geen dia-uitsneden): celoverlevingscurve, waterfallplot, 2×2-tabel.
import type { OncoVisual } from '../types'

const KLEUR = ['#e11d48', '#2563eb']

function Overleving({ v }: { v: Extract<OncoVisual, { soort: 'overleving' }> }) {
  const W = 360, H = 240, L = 48, R = 12, T = 14, B = 40
  const x = (d: number) => L + (d / v.dosisMax) * (W - L - R)
  const MAXLN = 9.2
  const y = (ln: number) => T + (Math.min(MAXLN, -ln) / MAXLN) * (H - T - B)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Celoverlevingscurven" className="mx-auto h-auto w-full max-w-md text-slate-700 dark:text-slate-200">
      <rect x={L} y={T} width={W - L - R} height={H - T - B} fill="none" stroke="currentColor" opacity={0.4} />
      {[0, 1, 2, 3, 4].map((k) => <g key={k}><line x1={L} x2={W - R} y1={y(-k * 2.3026)} y2={y(-k * 2.3026)} stroke="currentColor" opacity={0.15} /><text x={L - 6} y={y(-k * 2.3026) + 4} textAnchor="end" fontSize={10} fill="currentColor">{k === 0 ? '1' : `10^-${k}`}</text></g>)}
      {[0, 2, 4, 6, 8, 10].filter((d) => d <= v.dosisMax).map((d) => <text key={d} x={x(d)} y={H - B + 14} textAnchor="middle" fontSize={10} fill="currentColor">{d}</text>)}
      <text x={(L + W - R) / 2} y={H - 6} textAnchor="middle" fontSize={11} fill="currentColor">Dosis (Gy)</text>
      <text transform={`translate(12 ${(T + H - B) / 2}) rotate(-90)`} textAnchor="middle" fontSize={11} fill="currentColor">Overlevende fractie</text>
      {v.reeksen.map((r) => {
        const a = 0.2, b = a / r.ab
        const pts = Array.from({ length: 41 }, (_, k) => { const d = (k / 40) * v.dosisMax; return `${x(d).toFixed(1)},${y(-(a * d + b * d * d)).toFixed(1)}` })
        return <g key={r.naam}><polyline points={pts.join(' ')} fill="none" stroke={KLEUR[r.kleur % 2]} strokeWidth={2.5} /><text x={x(v.dosisMax) - 4} y={y(-(a * v.dosisMax + b * v.dosisMax ** 2)) - 6} textAnchor="end" fontSize={11} fontWeight={700} fill={KLEUR[r.kleur % 2]}>{r.naam}</text></g>
      })}
    </svg>
  )
}

function Waterfall({ v }: { v: Extract<OncoVisual, { soort: 'waterfall' }> }) {
  const n = v.staven.length
  const W = Math.max(320, 28 * n + 70), H = 240, L = 44, T = 14, B = 26
  const min = -100, max = 80
  const y = (p: number) => T + ((max - p) / (max - min)) * (H - T - B)
  const bw = (W - L - 10) / n
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Waterfallplot van de respons" className="mx-auto h-auto w-full max-w-lg text-slate-700 dark:text-slate-200">
      {[-100, -50, 0, 50].map((p) => <g key={p}><line x1={L} x2={W - 6} y1={y(p)} y2={y(p)} stroke="currentColor" opacity={p === 0 ? 0.6 : 0.15} /><text x={L - 5} y={y(p) + 4} textAnchor="end" fontSize={10} fill="currentColor">{p} %</text></g>)}
      <line x1={L} x2={W - 6} y1={y(-30)} y2={y(-30)} stroke="#2563eb" strokeDasharray="5 4" /><text x={W - 8} y={y(-30) - 3} textAnchor="end" fontSize={10} fill="#2563eb">−30 %</text>
      <line x1={L} x2={W - 6} y1={y(20)} y2={y(20)} stroke="#e11d48" strokeDasharray="5 4" /><text x={W - 8} y={y(20) - 3} textAnchor="end" fontSize={10} fill="#e11d48">+20 %</text>
      {v.staven.map((s, i) => {
        const x0 = L + i * bw + 3
        const top = Math.min(y(0), y(s.pct)), h = Math.abs(y(s.pct) - y(0))
        return <g key={i}><rect x={x0} y={top} width={bw - 6} height={Math.max(1.5, h)} fill={s.pct <= -30 ? '#2563eb' : s.pct > 20 ? '#e11d48' : '#94a3b8'} />{s.nieuw && <text x={x0 + (bw - 6) / 2} y={s.pct >= 0 ? top - 3 : top + h + 11} textAnchor="middle" fontSize={13} fontWeight={700} fill="currentColor">★</text>}<text x={x0 + (bw - 6) / 2} y={H - 10} textAnchor="middle" fontSize={9} fill="currentColor">{i + 1}</text></g>
      })}
    </svg>
  )
}

function Kruistabel({ v }: { v: Extract<OncoVisual, { soort: 'kruistabel' }> }) {
  const cel = 'border border-slate-300 px-3 py-2 text-center dark:border-slate-600'
  return (
    <table className="mx-auto border-collapse text-sm">
      <thead><tr><th className={cel} /><th className={`${cel} font-semibold`}>{v.kolommen[0]}</th><th className={`${cel} font-semibold`}>{v.kolommen[1]}</th></tr></thead>
      <tbody>
        <tr><th className={`${cel} text-left font-semibold`}>{v.rijen[0]}</th><td className={cel}>{v.a}</td><td className={cel}>{v.b}</td></tr>
        <tr><th className={`${cel} text-left font-semibold`}>{v.rijen[1]}</th><td className={cel}>{v.c}</td><td className={cel}>{v.d}</td></tr>
      </tbody>
    </table>
  )
}

export default function OncoVisueel({ visual }: { visual: OncoVisual }) {
  return (
    <figure className="rounded-xl border border-slate-200 bg-white p-2 dark:border-slate-700 dark:bg-slate-800">
      {visual.soort === 'overleving' && <Overleving v={visual} />}
      {visual.soort === 'waterfall' && <Waterfall v={visual} />}
      {visual.soort === 'kruistabel' && <Kruistabel v={visual} />}
      {visual.titel && <figcaption className="mt-1 text-center text-xs text-slate-500">{visual.titel}</figcaption>}
    </figure>
  )
}
