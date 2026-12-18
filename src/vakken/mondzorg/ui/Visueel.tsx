// Eigen figuren van Preventieve mondzorg (geen dia-uitsneden): tabellen en de Stephan-curve (schematisch, stephan.ts).
import type { Inname, PmzVisual } from '../types'
import { DAG, KRITISCH_DENTINE, KRITISCH_GLAZUUR, RUST_PH, curve, intervallen, uur, type Model } from '../stephan'

const KLEUREN = ['#2563eb', '#0f172a']

/** Stephan-curve over een dag (eigen SVG). Van..tot in minuten; gearceerd = onder pH 5,5. */
export function StephanSvg({ reeksen, van = 6 * 60, tot = 23 * 60, dentine = false }: { reeksen: { naam: string; innames: Inname[]; model: Model }[]; van?: number; tot?: number; dentine?: boolean }) {
  const W = 640, H = 230, L = 34, R = 8, T = 10, B = 26
  const x = (t: number) => L + ((t - van) / (tot - van)) * (W - L - R)
  const PH_MIN = 4.4, PH_MAX = 7.1
  const y = (ph: number) => T + ((PH_MAX - ph) / (PH_MAX - PH_MIN)) * (H - T - B)
  const uren = Array.from({ length: Math.floor((tot - van) / 120) + 1 }, (_, k) => van + k * 120)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Stephan-curve over de dag" className="h-auto w-full text-slate-700 dark:text-slate-200">
      {[5, 6, 7].map((p) => <g key={p}><line x1={L} x2={W - R} y1={y(p)} y2={y(p)} stroke="currentColor" opacity={0.12} /><text x={L - 5} y={y(p) + 4} textAnchor="end" fontSize={10} fill="currentColor">{p}</text></g>)}
      {uren.map((t) => <text key={t} x={x(t)} y={H - 8} textAnchor="middle" fontSize={10} fill="currentColor">{uur(t)}</text>)}
      {reeksen.map((r, k) => intervallen(r.innames, r.model).map(([a, b]) => (
        <rect key={`${k}-${a}`} x={x(Math.max(a, van))} y={y(KRITISCH_GLAZUUR)} width={Math.max(0, x(Math.min(b, tot)) - x(Math.max(a, van)))} height={y(PH_MIN) - y(KRITISCH_GLAZUUR)} fill={KLEUREN[k % 2]} opacity={0.1} />
      )))}
      <line x1={L} x2={W - R} y1={y(KRITISCH_GLAZUUR)} y2={y(KRITISCH_GLAZUUR)} stroke="#2563eb" strokeDasharray="5 4" />
      <text x={W - R - 2} y={y(KRITISCH_GLAZUUR) - 4} textAnchor="end" fontSize={10} fill="#2563eb">kritische pH glazuur 5,5</text>
      {dentine && <><line x1={L} x2={W - R} y1={y(KRITISCH_DENTINE)} y2={y(KRITISCH_DENTINE)} stroke="currentColor" strokeDasharray="2 4" opacity={0.6} /><text x={W - R - 2} y={y(KRITISCH_DENTINE) - 4} textAnchor="end" fontSize={10} fill="currentColor">worteldentine ± 6,2</text></>}
      {reeksen.map((r, k) => {
        const pts = curve(r.innames, r.model).filter(([t]) => t >= van && t <= Math.min(tot, DAG))
        return <polyline key={r.naam} points={pts.map(([t, p]) => `${x(t).toFixed(1)},${y(Math.max(PH_MIN, p)).toFixed(1)}`).join(' ')} fill="none" stroke={KLEUREN[k % 2]} strokeWidth={2} strokeDasharray={k ? '6 3' : undefined} />
      })}
      <text x={L + 2} y={y(RUST_PH) - 4} fontSize={10} fill="currentColor" opacity={0.7}>pH plaque</text>
    </svg>
  )
}

export function Tabel({ v }: { v: Extract<PmzVisual, { soort: 'tabel' }> }) {
  const cel = 'border border-slate-300 px-3 py-2 text-center dark:border-slate-600'
  return (
    <div className="overflow-x-auto">
      {v.titel && <p className="mb-1 text-center text-sm font-medium">{v.titel}</p>}
      <table className="mx-auto border-collapse text-sm">
        <thead><tr>{v.kolommen.map((k, i) => <th key={i} className={`${cel} bg-slate-50 dark:bg-slate-800`}>{k}</th>)}</tr></thead>
        <tbody>{v.rijen.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className={`${cel} ${j === 0 ? 'font-medium' : 'tabular-nums'}`}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  )
}

/** Etiket van een fictieve tandpasta: naam, ppm en de ingrediëntenlijst zoals op een tube. */
export function Etiket({ v }: { v: Extract<PmzVisual, { soort: 'etiket' }> }) {
  return (
    <figure className="mx-auto max-w-md overflow-hidden rounded-xl border-2 border-blue-600 bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100" aria-label={`Etiket van ${v.naam}`}>
      <div className="flex items-baseline justify-between gap-2 bg-blue-600 px-4 py-2 text-white">
        <span className="font-display text-lg font-extrabold">{v.naam}</span>
        <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-xs font-bold text-blue-700">{v.ppm}</span>
      </div>
      <figcaption className="px-4 pt-2 text-xs uppercase tracking-wide text-slate-500">{v.type}</figcaption>
      <p className="px-4 pb-3 pt-1 text-sm"><span className="font-semibold">Ingrediënten: </span>{v.ingredienten.join(', ')}.</p>
    </figure>
  )
}

export default function PmzVisueel({ visual }: { visual: PmzVisual }) {
  if (visual.soort === 'tabel') return <Tabel v={visual} />
  if (visual.soort === 'etiket') return <Etiket v={visual} />
  return <StephanSvg reeksen={visual.reeksen.map((r) => ({ naam: r.naam, innames: r.innames, model: { minutenPerInname: 30, hyposialie: r.hyposialie } }))} />
}
