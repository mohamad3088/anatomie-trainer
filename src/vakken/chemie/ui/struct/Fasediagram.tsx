// Binair fasediagram (H3): lijnen en gebieden uit data/struct/fasen.ts, met optioneel een punt, verbindingslijn of afkoellijn.
import { DIAGRAM, gebiedBij, verbindingslijn } from '../../data/struct/fasen'
import { ACCENT, ACCENT_VUL, AS, FIGUUR, LIJN, RASTER, ROOD, ROOD_VUL, TXT, TXT_ZWAK, getal } from './stijl'

export type FasediagramData = {
  diagram: string
  punt?: [number, number]
  labels?: boolean
  verbindingslijn?: boolean
  pad?: number
  markeerX?: number
}

const W = 400
const H = 290
const L = 52
const R = 14
const T = 16
const B = 40

export default function Fasediagram({ data }: { data: FasediagramData }) {
  const d = DIAGRAM[data.diagram]
  if (!d) return <p className="text-sm text-slate-500">Onbekend diagram.</p>
  const X = (x: number) => L + (x / 100) * (W - L - R)
  const Y = (t: number) => H - B - ((t - d.TMin) / (d.TMax - d.TMin)) * (H - T - B)
  const stap = d.TMax - d.TMin > 500 ? 100 : 50
  const tT: number[] = []
  for (let t = Math.ceil(d.TMin / stap) * stap; t <= d.TMax; t += stap) tT.push(t)
  const xT = [0, 20, 40, 60, 80, 100]
  const toonLabels = data.labels !== false
  const vl = data.punt && data.verbindingslijn ? verbindingslijn(d, data.punt[0], data.punt[1]) : null
  const g = data.punt ? gebiedBij(d, data.punt[0], data.punt[1]) : null
  return (
    <figure className={FIGUUR}>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`Fasediagram ${d.naam}`}>
        {tT.map((t) => (
          <g key={`t${t}`}>
            <line x1={L} x2={W - R} y1={Y(t)} y2={Y(t)} className={RASTER} />
            <text x={L - 6} y={Y(t) + 4} textAnchor="end" fontSize={11} className={TXT}>{getal(t)}</text>
          </g>
        ))}
        {xT.map((x) => (
          <g key={`x${x}`}>
            <line x1={X(x)} x2={X(x)} y1={H - B} y2={H - B + 4} className={AS} />
            <text x={X(x)} y={H - B + 16} textAnchor="middle" fontSize={11} className={TXT}>{x}</text>
          </g>
        ))}
        <rect x={L} y={T} width={W - L - R} height={H - T - B} fill="none" className={AS} />
        {d.gebieden.map((gb) => (
          <polygon key={gb.id} points={gb.poly.map(([x, t]) => `${X(x)},${Y(t)}`).join(' ')} className={g?.id === gb.id && data.verbindingslijn ? 'fill-cyan-500/10' : 'fill-transparent'} />
        ))}
        {d.lijnen.map((l) => (
          <polyline key={l.naam} points={l.punten.map(([x, t]) => `${X(x)},${Y(t)}`).join(' ')} fill="none" strokeWidth={l.soort === 'liquidus' ? 2 : 1.6} className={LIJN} />
        ))}
        {toonLabels &&
          d.gebieden.map((gb) => (
            <text key={`l${gb.id}`} x={X(gb.pos[0])} y={Y(gb.pos[1]) + 4} textAnchor="middle" fontSize={12} className={TXT_ZWAK}>{gb.label}</text>
          ))}
        <text x={W - R} y={T - 4} textAnchor="end" fontSize={11} className={TXT_ZWAK}>{d.links} links, {d.rechts} rechts</text>
        <text x={(L + W - R) / 2} y={H - 6} textAnchor="middle" fontSize={11} className={TXT}>{d.xLabel}</text>
        <text x={12} y={(T + H - B) / 2} textAnchor="middle" fontSize={11} className={TXT} transform={`rotate(-90 12 ${(T + H - B) / 2})`}>T (°C)</text>
        {data.pad !== undefined && (
          <g>
            <line x1={X(data.pad)} x2={X(data.pad)} y1={T + 2} y2={H - B - 2} strokeWidth={2} strokeDasharray="5 4" className={ACCENT} markerEnd="url(#pijl-fd)" />
            <defs>
              <marker id="pijl-fd" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M0,0 L10,5 L0,10 z" className={ACCENT_VUL} />
              </marker>
            </defs>
          </g>
        )}
        {data.markeerX !== undefined && <line x1={X(data.markeerX)} x2={X(data.markeerX)} y1={T} y2={H - B} strokeDasharray="2 3" className={AS} />}
        {vl && (
          <g>
            <line x1={X(vl.links.C)} x2={X(vl.rechts.C)} y1={Y(data.punt![1])} y2={Y(data.punt![1])} strokeWidth={2} className={ROOD} />
            <circle cx={X(vl.links.C)} cy={Y(data.punt![1])} r={3} className={ROOD_VUL} />
            <circle cx={X(vl.rechts.C)} cy={Y(data.punt![1])} r={3} className={ROOD_VUL} />
          </g>
        )}
        {data.punt && <circle cx={X(data.punt[0])} cy={Y(data.punt[1])} r={5} strokeWidth={2} className={`${ACCENT} fill-white dark:fill-slate-900`} />}
      </svg>
      <figcaption className="mt-1 text-center text-xs text-slate-500 dark:text-slate-400">
        {d.naam}{data.punt ? ` · punt bij ${getal(data.punt[0])} % en ${getal(data.punt[1])} °C` : ''}
      </figcaption>
    </figure>
  )
}
