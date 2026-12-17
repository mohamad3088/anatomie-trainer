// Eigen figuren van Preventieve mondzorg (geen dia-uitsneden): tabellen en (fase 4) de Stephan-curve.
import type { PmzVisual } from '../types'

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

export default function PmzVisueel({ visual }: { visual: PmzVisual }) {
  if (visual.soort === 'tabel') return <Tabel v={visual} />
  return null
}
