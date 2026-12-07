// Tabellen en grafieken bij psychologievragen, zelf getekend uit de gegevens van de vraag.
import type { PsyVisual } from '../types'

const nl = (x: number) => String(Math.round(x * 100) / 100).replace('.', ',')

function Tabel({ rijen }: { rijen: string[][] }) {
  return (
    <div className="overflow-x-auto">
      <table className="mx-auto border-collapse text-sm">
        <tbody>
          {rijen.map((r, i) => (
            <tr key={i} className={i === 0 ? 'bg-slate-100 font-semibold dark:bg-slate-800' : ''}>
              {r.map((c, j) => <td key={j} className="border border-slate-300 px-3 py-1 align-top dark:border-slate-600">{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Forest plot op een logaritmische as; de stippellijn is "geen verband" (1). */
function Forest({ rijen, maat }: Extract<PsyVisual, { soort: 'forest' }>) {
  const min = Math.min(0.5, ...rijen.map((r) => r.onder)) * 0.9
  const max = Math.max(2, ...rijen.map((r) => r.boven)) * 1.1
  const L = 190
  const B = 520
  const x = (w: number) => L + ((Math.log(w) - Math.log(min)) / (Math.log(max) - Math.log(min))) * (B - L - 10)
  const h = rijen.length * 30 + 34
  const streepjes = [0.1, 0.2, 0.5, 1, 2, 5, 10].filter((t) => t >= min && t <= max)
  return (
    <svg viewBox={`0 0 ${B} ${h}`} className="mx-auto w-full max-w-xl" role="img" aria-label={`Forest plot van de ${maat}`}>
      <line x1={x(1)} x2={x(1)} y1={4} y2={h - 28} stroke="currentColor" strokeDasharray="4 3" opacity={0.6} />
      <line x1={L} x2={B - 10} y1={h - 26} y2={h - 26} stroke="currentColor" opacity={0.5} />
      {streepjes.map((t) => (
        <g key={t}>
          <line x1={x(t)} x2={x(t)} y1={h - 26} y2={h - 21} stroke="currentColor" opacity={0.5} />
          <text x={x(t)} y={h - 8} fontSize={12} textAnchor="middle" fill="currentColor">{nl(t)}</text>
        </g>
      ))}
      {rijen.map((r, i) => {
        const y = 20 + i * 30
        return (
          <g key={r.label}>
            <text x={4} y={y + 4} fontSize={13} fill="currentColor">{r.label}</text>
            <line x1={x(r.onder)} x2={x(r.boven)} y1={y} y2={y} stroke="currentColor" strokeWidth={2} />
            <line x1={x(r.onder)} x2={x(r.onder)} y1={y - 5} y2={y + 5} stroke="currentColor" strokeWidth={2} />
            <line x1={x(r.boven)} x2={x(r.boven)} y1={y - 5} y2={y + 5} stroke="currentColor" strokeWidth={2} />
            <rect x={x(r.schatting) - 5} y={y - 5} width={10} height={10} className="fill-teal-600" />
          </g>
        )
      })}
    </svg>
  )
}

function Staven({ yLabel, groepen }: Extract<PsyVisual, { soort: 'staven' }>) {
  const max = Math.max(...groepen.map((g) => g.waarde), 1)
  const B = 460
  const breed = (B - 40) / groepen.length
  return (
    <svg viewBox={`0 0 ${B} 220`} className="mx-auto w-full max-w-lg" role="img" aria-label={yLabel}>
      <text x={4} y={14} fontSize={12} fill="currentColor">{yLabel}</text>
      <line x1={30} x2={B} y1={175} y2={175} stroke="currentColor" opacity={0.5} />
      {groepen.map((g, i) => {
        const h = (g.waarde / max) * 135
        const x = 35 + i * breed
        return (
          <g key={g.naam}>
            <rect x={x + breed * 0.15} y={175 - h} width={breed * 0.7} height={h} className="fill-teal-600" />
            <text x={x + breed / 2} y={170 - h} fontSize={13} textAnchor="middle" fill="currentColor">{nl(g.waarde)}</text>
            {g.naam.split(' + ').map((deel, k) => (
              <text key={k} x={x + breed / 2} y={191 + k * 13} fontSize={11} textAnchor="middle" fill="currentColor">{k ? `+ ${deel}` : deel}</text>
            ))}
          </g>
        )
      })}
    </svg>
  )
}

/** Innames per dag op een tijdas van 0 tot 24 uur. */
function Innames({ dagen, venster: [van, tot] }: Extract<PsyVisual, { soort: 'innames' }>) {
  const B = 480
  const x = (u: number) => 60 + (u / 24) * (B - 75)
  const h = dagen.length * 24 + 36
  return (
    <svg viewBox={`0 0 ${B} ${h}`} className="mx-auto w-full max-w-xl" role="img" aria-label="Tijdstippen van inname per dag">
      <rect x={x(van)} y={6} width={x(tot) - x(van)} height={h - 30} fill="#22c55e" opacity={0.25} />
      {[0, 4, 8, 12, 16, 20, 24].map((u) => (
        <g key={u}>
          <line x1={x(u)} x2={x(u)} y1={6} y2={h - 24} stroke="currentColor" opacity={0.15} />
          <text x={x(u)} y={h - 8} fontSize={11} textAnchor="middle" fill="currentColor">{u} u</text>
        </g>
      ))}
      {dagen.map((d, i) => (
        <g key={d.naam}>
          <text x={4} y={22 + i * 24} fontSize={12} fill="currentColor">{d.naam}</text>
          <line x1={x(0)} x2={x(24)} y1={18 + i * 24} y2={18 + i * 24} stroke="currentColor" opacity={0.25} />
          {d.uren.map((u, k) => <circle key={k} cx={x(u)} cy={18 + i * 24} r={5} className="fill-teal-600" />)}
        </g>
      ))}
    </svg>
  )
}

export default function PsyVisueel({ visual }: { visual: PsyVisual }) {
  return (
    <figure className="space-y-1">
      {visual.soort === 'tabel' && <Tabel rijen={visual.rijen} />}
      {visual.soort === 'forest' && <Forest {...visual} />}
      {visual.soort === 'staven' && <Staven {...visual} />}
      {visual.soort === 'innames' && <Innames {...visual} />}
      {visual.bijschrift && <figcaption className="text-center text-xs text-slate-500">{visual.bijschrift}</figcaption>}
    </figure>
  )
}
