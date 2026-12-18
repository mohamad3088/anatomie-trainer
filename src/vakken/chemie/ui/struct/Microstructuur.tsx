// Schematische microstructuur onder het eutectische punt: primaire korrels in een lamellair eutectisch mengsel.
import { mulberry32 } from '../../../../lib/questions'
import { FIGUUR } from './stijl'

export type MicroData = { primair: string; fractie: number; eutectisch?: boolean }

export default function Microstructuur({ data }: { data: MicroData }) {
  const W = 300
  const H = 200
  const rng = mulberry32(Math.round(data.fractie * 1000) + 7)
  const n = Math.max(1, Math.round(data.fractie * 14))
  const korrels = Array.from({ length: n }, () => ({ x: 20 + rng() * (W - 40), y: 20 + rng() * (H - 40), r: 14 + rng() * 10 }))
  return (
    <figure className={`${FIGUUR} max-w-sm`}>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`Microstructuur met primaire ${data.primair}`}>
        <defs>
          <clipPath id="micro-rand"><rect x={0} y={0} width={W} height={H} rx={10} /></clipPath>
          <pattern id="lamel" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
            <rect width="6" height="6" className="fill-slate-100 dark:fill-slate-800" />
            <rect width="3" height="6" className="fill-slate-400 dark:fill-slate-500" />
          </pattern>
        </defs>
        <g clipPath="url(#micro-rand)">
          <rect x={0} y={0} width={W} height={H} fill={data.eutectisch === false ? 'none' : 'url(#lamel)'} />
          {korrels.map((k, i) => (
            <ellipse key={i} cx={k.x} cy={k.y} rx={k.r} ry={k.r * 0.75} className="fill-cyan-100 stroke-cyan-700 dark:fill-cyan-900 dark:stroke-cyan-300" />
          ))}
        </g>
        <rect x={0.5} y={0.5} width={W - 1} height={H - 1} rx={10} fill="none" className="stroke-slate-400" />
      </svg>
      <figcaption className="mt-1 text-center text-xs text-slate-500 dark:text-slate-400">
        <span className="inline-block h-2 w-3 rounded-sm bg-cyan-200 align-middle dark:bg-cyan-800" /> primaire {data.primair}
        {data.eutectisch !== false && <> · <span className="inline-block h-2 w-3 rounded-sm bg-slate-400 align-middle" /> eutectisch mengsel (lamellen)</>}
      </figcaption>
    </figure>
  )
}
