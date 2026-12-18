// Funnel plot (H11, H3): effect (x) tegenover precisie (y, grote studies bovenaan), met de trechter rond het gepoolde effect.
import type { FunnelData } from '../../gen/forest'

export default function Funnel({ d }: { d: FunnelData }) {
  const L = 40
  const W = 300
  const T = 12
  const H = 220
  const xmin = d.midden - 1.4
  const xmax = d.midden + 1.4
  const ymax = Math.max(14, ...d.punten.map((p) => p.y))
  const X = (x: number) => L + ((x - xmin) / (xmax - xmin)) * W
  const Y = (y: number) => T + H - (y / ymax) * H
  // trechter: midden ± 1,96 · SE met SE = 1/precisie
  const yLaag = 1.4
  const links = `${X(d.midden - 1.96 / yLaag)},${Y(yLaag)} ${X(d.midden)},${Y(ymax)} ${X(d.midden + 1.96 / yLaag)},${Y(yLaag)}`
  const xt = [-2, -1.5, -1, -0.5, 0, 0.5, 1].filter((v) => v >= xmin && v <= xmax)
  return (
    <svg viewBox={`0 0 ${L + W + 10} ${T + H + 44}`} className="h-auto w-full max-w-[440px] text-slate-800 dark:text-slate-100" role="img" aria-label="Funnel plot">
      <polyline points={links} className="fill-none stroke-slate-400 dark:stroke-slate-500" strokeDasharray="4 3" strokeWidth={1} />
      <line x1={X(d.midden)} x2={X(d.midden)} y1={T} y2={T + H} className="stroke-current" strokeWidth={1} />
      <line x1={X(0)} x2={X(0)} y1={T} y2={T + H} className="stroke-slate-400 dark:stroke-slate-500" strokeWidth={0.8} strokeDasharray="1 3" />
      {d.punten.map((p, i) => (
        <circle key={i} cx={X(p.x)} cy={Y(p.y)} r={3.4} className="fill-blue-700 stroke-white dark:fill-sky-300 dark:stroke-slate-900" strokeWidth={0.8} />
      ))}
      <line x1={L} x2={L + W} y1={T + H} y2={T + H} className="stroke-current" strokeWidth={0.8} />
      <line x1={L} x2={L} y1={T} y2={T + H} className="stroke-current" strokeWidth={0.8} />
      {xt.map((v) => (
        <text key={v} x={X(v)} y={T + H + 13} textAnchor="middle" className="fill-current text-[9px] tabular-nums">{String(v).replace('.', ',').replace('-', '−')}</text>
      ))}
      <text x={L + W / 2} y={T + H + 28} textAnchor="middle" className="fill-current text-[10px]">effect ({d.maat}) · links = gunstig voor de behandeling</text>
      <text x={L + W / 2} y={T + H + 40} textAnchor="middle" className="fill-current text-[9px] italic">stippellijn bij 0 = geen effect · volle lijn = gepoold effect</text>
      <text transform={`translate(12 ${T + H / 2}) rotate(-90)`} textAnchor="middle" className="fill-current text-[10px]">precisie (1/SE) ↑ grote studies</text>
    </svg>
  )
}
