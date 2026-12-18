// Dartbord(en) voor de roos-vragen (H11): ringen, de roos in het midden, pijlen als stippen.
import type { RoosData } from '../../gen/roos'

const R = 90

function Bord({ punten, letter }: { punten: [number, number][]; letter?: string }) {
  return (
    <figure className="flex flex-col items-center gap-1">
      <svg viewBox="-100 -100 200 200" className="h-auto w-full max-w-[220px]" role="img" aria-label={letter ? `Roos ${letter}` : 'Dartbord met pijlen'}>
        {[1, 0.75, 0.5, 0.25].map((f, i) => (
          <circle key={f} r={R * f} className={i % 2 === 0 ? 'fill-slate-100 stroke-slate-400 dark:fill-slate-800 dark:stroke-slate-500' : 'fill-white stroke-slate-400 dark:fill-slate-900 dark:stroke-slate-500'} strokeWidth={1} />
        ))}
        <circle r={R * 0.08} className="fill-red-600 dark:fill-red-500" />
        <line x1={-R} x2={R} y1={0} y2={0} className="stroke-slate-300 dark:stroke-slate-600" strokeWidth={0.5} />
        <line y1={-R} y2={R} x1={0} x2={0} className="stroke-slate-300 dark:stroke-slate-600" strokeWidth={0.5} />
        {punten.map(([x, y], i) => (
          <g key={i} transform={`translate(${x * R} ${-y * R})`}>
            <circle r={4.2} className="fill-blue-700 stroke-white dark:fill-sky-300 dark:stroke-slate-900" strokeWidth={1.2} />
          </g>
        ))}
      </svg>
      {letter && <figcaption className="text-sm font-semibold text-slate-700 dark:text-slate-200">Roos {letter}</figcaption>}
    </figure>
  )
}

export default function Roos({ d }: { d: RoosData }) {
  if (d.borden.length === 1) return <Bord punten={d.borden[0].punten} />
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {d.borden.map((b, i) => (
        <Bord key={i} punten={b.punten} letter={d.letters ? 'ABCD'[i] : undefined} />
      ))}
    </div>
  )
}
