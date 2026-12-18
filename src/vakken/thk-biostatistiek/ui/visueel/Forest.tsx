// Forest plot (H11): vierkant = schatting (oppervlakte ~ gewicht), lijn = 95%-BI, ruit = gepoold, verticale lijn = geen effect.
import type { ForestData } from '../../gen/forest'

const fmt = (x: number) => (Math.abs(x) >= 10 ? x.toFixed(1) : x.toFixed(2)).replace('.', ',').replace('-', '−')

/** Op een breed scherm de volledige plot met de kolommen rechts; op gsm een smalle plot (zonder afsnijden) met de getallen eronder. */
export default function Forest({ d }: { d: ForestData }) {
  return (
    <>
      <div className="hidden sm:block"><Plot d={d} breed /></div>
      <div className="space-y-2 sm:hidden">
        <Plot d={d} breed={false} />
        <table className="w-full text-xs tabular-nums">
          <thead>
            <tr className="text-left"><th className="pr-2 font-semibold">Studie</th><th className="pr-2 font-semibold">{d.maat} [95%-BI]</th><th className="text-right font-semibold">gewicht</th></tr>
          </thead>
          <tbody>
            {d.studies.map((s) => (
              <tr key={s.naam}><td className="pr-2">{s.naam}</td><td className="pr-2">{fmt(s.est)} [{fmt(s.lo)}; {fmt(s.hi)}]</td><td className="text-right">{s.w.toFixed(1).replace('.', ',')} %</td></tr>
            ))}
            <tr className="font-semibold"><td className="pr-2">Gepoold</td><td className="pr-2">{fmt(d.pooled.est)} [{fmt(d.pooled.lo)}; {fmt(d.pooled.hi)}]</td><td /></tr>
          </tbody>
        </table>
      </div>
    </>
  )
}

function Plot({ d, breed }: { d: ForestData; breed: boolean }) {
  const log = d.schaal === 'log'
  const t = (x: number) => (log ? Math.log(x) : x)
  const alle = [...d.studies.flatMap((s) => [s.lo, s.hi]), d.pooled.lo, d.pooled.hi, d.nul].map(t)
  const pad = (Math.max(...alle) - Math.min(...alle)) * 0.06
  const lo = Math.min(...alle) - pad
  const hi = Math.max(...alle) + pad
  const L = 128
  const W = 250
  const X = (v: number) => L + ((t(v) - lo) / (hi - lo)) * W
  const rij = 22
  const top = 26
  const n = d.studies.length
  const H = top + (n + 1) * rij + 40
  const maxW = Math.max(...d.studies.map((s) => s.w))
  const ticks = log ? [0.1, 0.2, 0.5, 1, 2, 5, 10].filter((v) => t(v) >= lo && t(v) <= hi) : (() => {
    const stap = (hi - lo) / 4 > 0.1 ? 0.2 : 0.1
    const r: number[] = []
    for (let v = Math.ceil(lo / stap) * stap; v <= hi; v += stap) r.push(Math.round(v * 100) / 100)
    return r
  })()
  const yP = top + n * rij + rij / 2 + 4
  return (
    <svg viewBox={`0 0 ${breed ? L + W + 170 : L + W + 14} ${H}`} className={`h-auto w-full text-slate-800 dark:text-slate-100 ${breed ? 'min-w-[520px]' : ''}`} role="img" aria-label="Forest plot">
      <text x={4} y={14} className="fill-current text-[10px] font-semibold">Studie</text>
      {breed && <text x={L + W + 8} y={14} className="fill-current text-[10px] font-semibold">{d.maat} [95%-BI]</text>}
      {breed && <text x={L + W + 122} y={14} className="fill-current text-[10px] font-semibold">gewicht</text>}
      <line x1={X(d.nul)} x2={X(d.nul)} y1={top - 6} y2={yP + 12} className="stroke-current" strokeWidth={1} />
      {d.studies.map((s, i) => {
        const y = top + i * rij + rij / 2
        const z = 3 + 7 * Math.sqrt(s.w / maxW)
        return (
          <g key={s.naam}>
            <text x={4} y={y + 3.5} className="fill-current text-[10px]">{s.naam}</text>
            <line x1={X(s.lo)} x2={X(s.hi)} y1={y} y2={y} className="stroke-current" strokeWidth={1.2} />
            <rect x={X(s.est) - z / 2} y={y - z / 2} width={z} height={z} className="fill-blue-700 dark:fill-sky-300" />
            {breed && <text x={L + W + 8} y={y + 3.5} className="fill-current text-[9.5px] tabular-nums">{fmt(s.est)} [{fmt(s.lo)}; {fmt(s.hi)}]</text>}
            {breed && <text x={L + W + 122} y={y + 3.5} className="fill-current text-[9.5px] tabular-nums">{s.w.toFixed(1).replace('.', ',')} %</text>}
          </g>
        )
      })}
      <text x={4} y={yP + 3.5} className="fill-current text-[10px] font-semibold">Gepoold</text>
      <polygon points={`${X(d.pooled.lo)},${yP} ${X(d.pooled.est)},${yP - 6} ${X(d.pooled.hi)},${yP} ${X(d.pooled.est)},${yP + 6}`} className="fill-slate-800 dark:fill-slate-100" />
      {breed && <text x={L + W + 8} y={yP + 3.5} className="fill-current text-[9.5px] font-semibold tabular-nums">{fmt(d.pooled.est)} [{fmt(d.pooled.lo)}; {fmt(d.pooled.hi)}]</text>}
      <line x1={L} x2={L + W} y1={yP + 14} y2={yP + 14} className="stroke-current" strokeWidth={0.8} />
      {ticks.map((v) => (
        <g key={v}>
          <line x1={X(v)} x2={X(v)} y1={yP + 14} y2={yP + 18} className="stroke-current" strokeWidth={0.8} />
          <text x={X(v)} y={yP + 27} textAnchor="middle" className="fill-current text-[9px] tabular-nums">{String(v).replace('.', ',').replace('-', '−')}</text>
        </g>
      ))}
      {breed ? (
        <>
          <text x={X(d.nul) - 4} y={H - 3} textAnchor="end" className="fill-current text-[9px] italic">← {d.links}</text>
          <text x={X(d.nul) + 4} y={H - 3} className="fill-current text-[9px] italic">{d.rechts} →</text>
        </>
      ) : (
        <>
          {/* smal: de labels aan de uiteinden van de as, zodat niets buiten het beeld valt */}
          <text x={L} y={H - 3} className="fill-current text-[9px] italic">← {d.links}</text>
          <text x={L + W} y={H - 3} textAnchor="end" className="fill-current text-[9px] italic">{d.rechts} →</text>
        </>
      )}
    </svg>
  )
}
