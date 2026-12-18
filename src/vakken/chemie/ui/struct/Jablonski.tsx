// Jablonski-diagram (H4, dia H4_s68–s69): S₀, S₁, T₁ met trillingsniveaus en de processen 1–8 uit data/struct/atomen.ts.
import { JABLONSKI } from '../../data/struct/atomen'
import { FIGUUR } from './stijl'

export type JablonskiData = { markeer?: number[] }

const W = 380
const H = 260
const NIV = { S0: 220, S1: 70, T1: 115 }

export default function Jablonski({ data }: { data: JablonskiData }) {
  const mark = new Set(data.markeer ?? [])
  const niveau = (x0: number, x1: number, y: number, naam: string) => (
    <g key={naam}>
      <line x1={x0} x2={x1} y1={y} y2={y} strokeWidth={2.2} className="stroke-slate-800 dark:stroke-slate-100" />
      {[1, 2, 3].map((k) => (
        <line key={k} x1={x0} x2={x1} y1={y - k * 9} y2={y - k * 9} strokeWidth={0.8} className="stroke-slate-400 dark:stroke-slate-500" />
      ))}
      <text x={x0 - 6} y={y + 4} textAnchor="end" fontSize={12} fontWeight={600} className="fill-slate-700 dark:fill-slate-200">{naam}</text>
    </g>
  )
  // [x, y van, y naar, golvend (zonder licht)]
  const P: Record<number, [number, number, number, boolean]> = {
    1: [60, NIV.S0, NIV.S1 - 27, false],
    2: [92, NIV.S1 - 27, NIV.S1, true],
    3: [122, NIV.S1, NIV.S0, false],
    4: [152, NIV.S1, NIV.S0, true],
  }
  const kleur = (nr: number, licht: boolean) => (mark.size && !mark.has(nr) ? 'stroke-slate-300 dark:stroke-slate-600' : licht ? 'stroke-cyan-600 dark:stroke-cyan-400' : 'stroke-rose-600 dark:stroke-rose-400')
  const pijl = (nr: number, x: number, ya: number, yb: number, golf: boolean, licht: boolean) => {
    const d = golf
      ? `M${x},${ya} ` + Array.from({ length: 8 }, (_, i) => `Q${x + (i % 2 ? -5 : 5)},${ya + ((yb - ya) * (i + 0.5)) / 8} ${x},${ya + ((yb - ya) * (i + 1)) / 8}`).join(' ')
      : `M${x},${ya} L${x},${yb}`
    return (
      <g key={nr}>
        <path d={d} fill="none" strokeWidth={2} className={kleur(nr, licht)} markerEnd={`url(#jb-${licht ? 'l' : 'w'})`} />
        <text x={x} y={Math.min(ya, yb) - 4} textAnchor="middle" fontSize={11} fontWeight={600} className="fill-slate-700 dark:fill-slate-200">{nr}</text>
      </g>
    )
  }
  return (
    <figure className={`${FIGUUR} max-w-md`}>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Jablonski-diagram">
        <defs>
          <marker id="jb-l" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" className="fill-cyan-600 dark:fill-cyan-400" /></marker>
          <marker id="jb-w" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" className="fill-rose-600 dark:fill-rose-400" /></marker>
        </defs>
        {niveau(40, 180, NIV.S1, 'S₁')}
        {niveau(40, 340, NIV.S0, 'S₀')}
        {niveau(230, 340, NIV.T1, 'T₁')}
        {[1, 2, 3, 4].map((nr) => pijl(nr, P[nr][0], P[nr][1], P[nr][2], P[nr][3], JABLONSKI[nr - 1].licht))}
        {/* 5: S1 -> T1 (schuin, golvend weergegeven als stippellijn) */}
        <g>
          <path d={`M170,${NIV.S1} L240,${NIV.T1 - 27}`} fill="none" strokeWidth={2} strokeDasharray="4 3" className={kleur(5, false)} markerEnd="url(#jb-w)" />
          <text x={205} y={NIV.S1 + 8} fontSize={11} fontWeight={600} className="fill-slate-700 dark:fill-slate-200">5</text>
        </g>
        {pijl(6, 255, NIV.T1 - 27, NIV.T1, true, false)}
        {pijl(7, 285, NIV.T1, NIV.S0, false, true)}
        {pijl(8, 318, NIV.T1, NIV.S0, true, false)}
        <g fontSize={10} className="fill-slate-500 dark:fill-slate-400">
          <text x={40} y={250}>rechte pijl = met licht (blauw) · golf = zonder licht, warmte (rood)</text>
        </g>
      </svg>
      <figcaption className="mt-1 text-center text-xs text-slate-500 dark:text-slate-400">
        Jablonski-diagram (schematisch): S₀ grondtoestand, S₁ aangeslagen singlet, T₁ triplet; dunne lijnen = trillingsniveaus
      </figcaption>
    </figure>
  )
}
