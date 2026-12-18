// p–T-diagram van een zuivere stof (H5): water of CO₂. Druk logaritmisch, temperatuur schematisch (zoals op de dia's);
// de lijnen komen uit data/struct/zuiver.ts, dezelfde functies waarmee de generatoren rekenen.
import { ZUIVER, type Pad } from '../../data/struct/zuiver'
import { ACCENT, ACCENT_VUL, AS, FIGUUR, LIJN, TXT, TXT_ZWAK, getal } from './stijl'

export type PTData = { stof: 'water' | 'co2'; pad?: Pad; punt?: [number, number]; labels?: boolean }

const W = 400
const H = 290
const L = 62
const R = 14
const T = 14
const B = 40

/** Schematische T-as: knooppunten [T, fractie van de breedte]. */
const TAS: Record<'water' | 'co2', [number, number][]> = {
  water: [[-40, 0], [0.01, 0.28], [100, 0.56], [374, 0.88], [450, 1]],
  co2: [[-110, 0], [-78, 0.2], [-57, 0.38], [31, 0.85], [50, 1]],
}
const PAS: Record<'water' | 'co2', [number, number]> = { water: [0.5, 1e6], co2: [0.1, 500] }

function lin(knopen: [number, number][], t: number): number {
  if (t <= knopen[0][0]) return knopen[0][1] + ((t - knopen[0][0]) / (knopen[1][0] - knopen[0][0])) * (knopen[1][1] - knopen[0][1])
  for (let i = 1; i < knopen.length; i++) {
    const [a, fa] = knopen[i - 1]
    const [b, fb] = knopen[i]
    if (t <= b) return fa + ((t - a) / (b - a)) * (fb - fa)
  }
  const [a, fa] = knopen[knopen.length - 2]
  const [b, fb] = knopen[knopen.length - 1]
  return fb + ((t - b) / (b - a)) * (fb - fa)
}

export default function PT({ data }: { data: PTData }) {
  const z = ZUIVER[data.stof]
  const [pMin, pMax] = PAS[data.stof]
  const X = (t: number) => L + lin(TAS[data.stof], t) * (W - L - R)
  const Y = (p: number) => H - B - ((Math.log10(Math.max(p, pMin)) - Math.log10(pMin)) / (Math.log10(pMax) - Math.log10(pMin))) * (H - T - B)
  const tMin = TAS[data.stof][0][0]
  const tMax = TAS[data.stof][TAS[data.stof].length - 1][0]
  const reeks = (a: number, b: number, n = 80) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n)
  const sub = reeks(tMin, z.tripel.T).map((t) => [t, z.pSub(t)] as const).filter(([, p]) => p >= pMin)
  const tEind = z.kritisch?.T ?? tMax
  const damp = reeks(z.tripel.T, tEind).map((t) => [t, z.pDamp(t)] as const).filter(([, p]) => p <= pMax)
  const smelt = reeks(Math.log10(z.tripel.p), Math.log10(pMax)).map((lp) => [z.TSmelt(10 ** lp), 10 ** lp] as const)
  const pad = (pts: readonly (readonly [number, number])[]) => pts.map(([t, p], i) => `${i ? 'L' : 'M'}${X(t).toFixed(1)},${Y(p).toFixed(1)}`).join(' ')
  const eenh = z.eenheid
  const pTicks = data.stof === 'water' ? [z.tripel.p, z.atm, 218 * 760] : [1, z.tripel.p, 73]
  const tTicks = data.stof === 'water' ? [0.01, 100, 374] : [-78, -57, 31]
  const labels = data.labels !== false
  const vakTxt = data.stof === 'water'
    ? { vast: [-25, 2e4], vloeistof: [60, 2e4], gas: [200, 30] }
    : { vast: [-95, 60], vloeistof: [-20, 150], gas: [0, 0.6] }
  return (
    <figure className={FIGUUR}>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`p–T-diagram van ${z.naam}`}>
        <defs>
          <marker id={`pijl-pt-${data.stof}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M0,0 L10,5 L0,10 z" className={ACCENT_VUL} />
          </marker>
        </defs>
        <rect x={L} y={T} width={W - L - R} height={H - T - B} fill="none" className={AS} />
        {pTicks.map((p) => (
          <g key={`p${p}`}>
            <line x1={L - 4} x2={L} y1={Y(p)} y2={Y(p)} className={AS} />
            <line x1={L} x2={W - R} y1={Y(p)} y2={Y(p)} strokeDasharray="2 4" className="stroke-slate-300 dark:stroke-slate-600" />
            <text x={L - 6} y={Y(p) + 4} textAnchor="end" fontSize={10} className={TXT}>{getal(p >= 1e4 ? p / 760 : p)}{p >= 1e4 ? ' atm' : ''}</text>
          </g>
        ))}
        {tTicks.map((t) => (
          <g key={`t${t}`}>
            <line x1={X(t)} x2={X(t)} y1={H - B} y2={H - B + 4} className={AS} />
            <text x={X(t)} y={H - B + 15} textAnchor="middle" fontSize={10} className={TXT}>{getal(t)}</text>
          </g>
        ))}
        <path d={pad(sub)} fill="none" strokeWidth={2} className={LIJN} />
        <path d={pad(damp)} fill="none" strokeWidth={2} className={LIJN} />
        <path d={pad(smelt)} fill="none" strokeWidth={2} className={LIJN} />
        <circle cx={X(z.tripel.T)} cy={Y(z.tripel.p)} r={3.5} className="fill-slate-800 dark:fill-slate-100" />
        {z.kritisch && <circle cx={X(z.kritisch.T)} cy={Y(z.kritisch.p)} r={3.5} className="fill-slate-800 dark:fill-slate-100" />}
        {labels && (
          <g fontSize={12} className={TXT_ZWAK}>
            <text x={X(vakTxt.vast[0])} y={Y(vakTxt.vast[1])} textAnchor="middle">vast</text>
            <text x={X(vakTxt.vloeistof[0])} y={Y(vakTxt.vloeistof[1])} textAnchor="middle">vloeistof</text>
            <text x={X(vakTxt.gas[0])} y={Y(vakTxt.gas[1])} textAnchor="middle">gas</text>
            <text x={X(z.tripel.T) + 6} y={Y(z.tripel.p) + 14} fontSize={10}>tripelpunt</text>
            {z.kritisch && <text x={X(z.kritisch.T) - 4} y={Y(z.kritisch.p) - 8} fontSize={10} textAnchor="end">kritisch punt</text>}
          </g>
        )}
        {data.pad && (
          <line x1={X(data.pad.T0)} y1={Y(data.pad.p0)} x2={X(data.pad.T1)} y2={Y(data.pad.p1)} strokeWidth={2.4} className={ACCENT} markerEnd={`url(#pijl-pt-${data.stof})`} />
        )}
        {data.punt && <circle cx={X(data.punt[0])} cy={Y(data.punt[1])} r={5} strokeWidth={2} className={`${ACCENT} fill-white dark:fill-slate-900`} />}
        <text x={(L + W - R) / 2} y={H - 6} textAnchor="middle" fontSize={11} className={TXT}>T (°C, schematisch)</text>
        <text x={12} y={(T + H - B) / 2} textAnchor="middle" fontSize={11} className={TXT} transform={`rotate(-90 12 ${(T + H - B) / 2})`}>p ({eenh}, log)</text>
      </svg>
      <figcaption className="mt-1 text-center text-xs text-slate-500 dark:text-slate-400">Fasediagram van {z.naam} (schematisch)</figcaption>
    </figure>
  )
}
