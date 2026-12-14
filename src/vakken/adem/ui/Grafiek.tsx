// Eigen SVG-grafiek: lijnen, assen en korte opschriften. Kleuren volgen licht en donker.
import type { Grafiek as G } from '../types'

const W = 360
const KLEUR = ['var(--color-teal-600)', '#f59e0b', '#10b981', '#ef4444']

export default function Grafiek({ g, hoogte = 250 }: { g: G; hoogte?: number }) {
  const links = 46
  const onder = 34
  const boven = 10
  const rechts = 12
  const X = (x: number) => links + ((x - g.x[0]) / (g.x[1] - g.x[0])) * (W - links - rechts)
  const Y = (y: number) => hoogte - onder - ((y - g.y[0]) / (g.y[1] - g.y[0])) * (hoogte - onder - boven)
  const getal = (n: number) => String(n).replace('.', ',').replace('-', '−')
  const beschrijving = `${g.titel ?? 'Grafiek'}: ${g.yLabel} tegen ${g.xLabel}`
  return (
    <figure className="mx-auto w-full max-w-md">
      {g.titel && <figcaption className="text-center text-sm font-medium">{g.titel}</figcaption>}
      <svg viewBox={`0 0 ${W} ${hoogte}`} className="h-auto w-full" role="img" aria-label={beschrijving} fill="currentColor" fontSize="11">
        {g.yTicks.map((t) => (
          <g key={`y${t}`}>
            <line x1={links} x2={W - rechts} y1={Y(t)} y2={Y(t)} stroke="currentColor" opacity="0.15" />
            <text x={links - 5} y={Y(t) + 4} textAnchor="end">{getal(t)}</text>
          </g>
        ))}
        {g.xTicks.map((t) => (
          <g key={`x${t}`}>
            <line x1={X(t)} x2={X(t)} y1={boven} y2={hoogte - onder} stroke="currentColor" opacity="0.1" />
            <text x={X(t)} y={hoogte - onder + 13} textAnchor="middle">{g.xNamen?.[t] ?? getal(t)}</text>
          </g>
        ))}
        <line x1={links} x2={links} y1={boven} y2={hoogte - onder} stroke="currentColor" />
        <line x1={links} x2={W - rechts} y1={Math.min(hoogte - onder, Math.max(boven, Y(0)))} y2={Math.min(hoogte - onder, Math.max(boven, Y(0)))} stroke="currentColor" />
        <text x={(links + W) / 2} y={hoogte - 4} textAnchor="middle">{g.xLabel}</text>
        <text transform={`translate(11 ${(hoogte - onder) / 2}) rotate(-90)`} textAnchor="middle">{g.yLabel}</text>
        {g.reeksen.map((r, i) => (
          <polyline key={r.naam} fill="none" stroke={KLEUR[i % KLEUR.length]} strokeWidth="2" strokeDasharray={r.streep ? '5 4' : undefined} points={r.punten.map(([x, y]) => `${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(' ')} />
        ))}
        {g.merken?.map((m) => (
          <text key={`${m.x}-${m.tekst}`} x={X(m.x)} y={Y(m.y)} textAnchor={m.anker ?? 'middle'} fontWeight="600">{m.tekst}</text>
        ))}
      </svg>
      {g.reeksen.length > 1 && (
        <p className="flex flex-wrap justify-center gap-x-3 text-xs">
          {g.reeksen.map((r, i) => (
            <span key={r.naam} className="flex items-center gap-1"><span aria-hidden className="inline-block w-5 border-t-2" style={{ borderColor: KLEUR[i % KLEUR.length], borderStyle: r.streep ? 'dashed' : 'solid' }} />{r.naam}</span>
          ))}
        </p>
      )}
    </figure>
  )
}
