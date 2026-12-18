// MO-diagram van een homonucleair diatomisch deeltje (H4): atoomorbitalen links en rechts, MO's in het midden,
// gevuld met pijltjes volgens Aufbau, Pauli en Hund. Bezetting uit moTekening (dezelfde code als de generator).
import { moTekening } from '../../gen/struct/moleculen'
import { FIGUUR } from './stijl'

/** gevuld: pijltjes tonen (standaard niet, anders verklapt de figuur het antwoord). */
export type MOData = { el: string; lading?: number; gevuld?: boolean }

const W = 360
const BALK = 34

export default function MO({ data }: { data: MOData }) {
  const t = moTekening(data.el, data.lading ?? 0)
  const n = t.mos.length
  const rij = 40
  const H = n * rij + 50
  const Y = (i: number) => H - 30 - i * rij
  // atoomniveaus: s-type tussen σ en σ*, p-type: 2s tussen σ2s/σ*2s, 2p tussen de bindende en antibindende p-niveaus
  const aoY = t.soort === 's' ? [(Y(0) + Y(1)) / 2] : [(Y(0) + Y(1)) / 2, (Y(3) + Y(4)) / 2]
  const pijlen = (cx: number, y: number, e: number, orb: number) => {
    const uit: { x: number; op: boolean }[] = []
    const xs = Array.from({ length: orb }, (_, i) => cx + (i - (orb - 1) / 2) * (BALK + 8))
    for (let k = 0; k < e; k++) uit.push({ x: xs[k % orb] + (k < orb ? -5 : 5), op: k < orb })
    return uit.map((p, i) => (
      <path key={i} d={p.op ? `M${p.x},${y + 9} L${p.x},${y - 9} M${p.x - 3},${y - 5} L${p.x},${y - 9} L${p.x + 3},${y - 5}` : `M${p.x},${y - 9} L${p.x},${y + 9} M${p.x - 3},${y + 5} L${p.x},${y + 9} L${p.x + 3},${y + 5}`} fill="none" strokeWidth={1.8} className="stroke-cyan-700 dark:stroke-cyan-300" />
    ))
  }
  const balken = (cx: number, y: number, orb: number, cls: string) =>
    Array.from({ length: orb }, (_, i) => cx + (i - (orb - 1) / 2) * (BALK + 8)).map((x, i) => (
      <line key={i} x1={x - BALK / 2} x2={x + BALK / 2} y1={y} y2={y} strokeWidth={2.4} className={cls} />
    ))
  const MID = W / 2
  const LINKS = 50
  const RECHTS = W - 50
  return (
    <figure className={`${FIGUUR} max-w-md`}>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`MO-diagram van ${t.naam}`}>
        <text x={LINKS} y={16} textAnchor="middle" fontSize={11} className="fill-slate-500 dark:fill-slate-400">{data.el}</text>
        <text x={MID} y={16} textAnchor="middle" fontSize={12} fontWeight={600} className="fill-slate-700 dark:fill-slate-200">{t.naam}</text>
        <text x={RECHTS} y={16} textAnchor="middle" fontSize={11} className="fill-slate-500 dark:fill-slate-400">{data.el}</text>
        <line x1={14} x2={14} y1={H - 20} y2={24} strokeWidth={1} className="stroke-slate-400" markerEnd="url(#mo-pijl)" />
        <defs>
          <marker id="mo-pijl" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0,0 L10,5 L0,10 z" className="fill-slate-400" />
          </marker>
        </defs>
        <text x={8} y={H / 2} fontSize={10} transform={`rotate(-90 8 ${H / 2})`} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400">E</text>
        {t.ao.map((naam, i) => {
          const orb = naam.endsWith('p') ? 3 : 1
          const y = aoY[i]
          return (
            <g key={naam}>
              {[LINKS, RECHTS].map((cx) => (
                <g key={cx}>
                  {balken(cx, y, 1, 'stroke-slate-500 dark:stroke-slate-400')}
                  <text x={cx} y={y + 16} textAnchor="middle" fontSize={10} className="fill-slate-500 dark:fill-slate-400">{naam}{orb === 3 ? ' (×3)' : ''}</text>
                </g>
              ))}
            </g>
          )
        })}
        {t.mos.map((mo, i) => {
          const y = Y(i)
          const ao = t.soort === 's' ? aoY[0] : i < 2 ? aoY[0] : aoY[1]
          const breedte = mo.n * (BALK + 8) / 2
          return (
            <g key={mo.naam}>
              <line x1={LINKS + BALK / 2} y1={ao} x2={MID - breedte + 4} y2={y} strokeDasharray="3 3" className="stroke-slate-300 dark:stroke-slate-600" />
              <line x1={RECHTS - BALK / 2} y1={ao} x2={MID + breedte - 4} y2={y} strokeDasharray="3 3" className="stroke-slate-300 dark:stroke-slate-600" />
              {balken(MID, y, mo.n, mo.bindend ? 'stroke-slate-800 dark:stroke-slate-100' : 'stroke-rose-600 dark:stroke-rose-400')}
              {data.gevuld && pijlen(MID, y, mo.e, mo.n)}
              <text x={MID + breedte + 6} y={y + 4} fontSize={11} className={mo.bindend ? 'fill-slate-700 dark:fill-slate-200' : 'fill-rose-600 dark:fill-rose-400'}>{mo.naam}</text>
            </g>
          )
        })}
      </svg>
      <figcaption className="mt-1 text-center text-xs text-slate-500 dark:text-slate-400">
        Valentie-MO's van {t.naam}{t.soort === 'p2-licht' ? ' (volgorde Li₂–N₂: π2p onder σ2p)' : t.soort === 'p2' ? ' (volgorde O₂–Ne₂: σ2p onder π2p)' : ''}; rood = antibindend
      </figcaption>
    </figure>
  )
}
