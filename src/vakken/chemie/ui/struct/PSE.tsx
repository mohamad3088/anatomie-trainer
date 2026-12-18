// Uitsnede van het periodiek systeem (H1–H2): perioden 1–6 zonder lanthaniden, gemarkeerde elementen in het accent.
// Toont geen eigenschappen (die moet de student zelf afleiden uit de plaats).
import { ELEMENTEN } from '../../data/struct/atomen'

export type PSEData = { markeer?: string[]; perioden?: number }

export default function PSE({ data }: { data: PSEData }) {
  const mark = new Set(data.markeer ?? [])
  const maxP = data.perioden ?? Math.max(4, ...ELEMENTEN.filter((e) => mark.has(e.sym)).map((e) => e.periode))
  const C = 22
  const W = 18 * C + 20
  const H = maxP * C + 26
  const els = ELEMENTEN.filter((e) => e.periode <= maxP)
  return (
    <figure className="mx-auto w-full max-w-xl">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Uitsnede van het periodiek systeem">
        {Array.from({ length: 18 }, (_, g) => (
          <text key={g} x={10 + g * C + C / 2} y={10} textAnchor="middle" fontSize={7} className="fill-slate-400">{g + 1}</text>
        ))}
        {els.map((e) => {
          const x = 10 + (e.groep - 1) * C
          const y = 16 + (e.periode - 1) * C
          const m = mark.has(e.sym)
          return (
            <g key={e.sym}>
              <rect x={x + 1} y={y + 1} width={C - 2} height={C - 2} rx={3} strokeWidth={m ? 1.6 : 0.6} className={m ? 'fill-cyan-100 stroke-cyan-600 dark:fill-cyan-900 dark:stroke-cyan-300' : 'fill-slate-50 stroke-slate-300 dark:fill-slate-800 dark:stroke-slate-600'} />
              <text x={x + C / 2} y={y + C / 2 + 3.5} textAnchor="middle" fontSize={9} fontWeight={m ? 700 : 400} className={m ? 'fill-cyan-800 dark:fill-cyan-200' : 'fill-slate-500 dark:fill-slate-400'}>{e.sym}</text>
            </g>
          )
        })}
      </svg>
    </figure>
  )
}
