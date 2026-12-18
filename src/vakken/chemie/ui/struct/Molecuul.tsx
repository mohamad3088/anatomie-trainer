// Structuurformule (H4) uit de atoomcoördinaten van data/struct/moleculen.ts: enkel-, dubbel- en drievoudige bindingen,
// vrije elektronenparen als puntjes, ladingen, optioneel gemarkeerde atomen en de hybridisatie per atoom.
import { MOLECULEN } from '../../data/struct/moleculen'
import { hybridisatie } from '../../data/struct/moltypes'

export type MolecuulData = { id: string; markeer?: string[]; toonHyb?: boolean }

const KLEUR: Record<string, string> = {
  O: 'fill-rose-600 dark:fill-rose-400',
  N: 'fill-blue-600 dark:fill-blue-400',
  Cl: 'fill-emerald-600 dark:fill-emerald-400',
  F: 'fill-emerald-600 dark:fill-emerald-400',
  S: 'fill-amber-600 dark:fill-amber-400',
}
const HYB: Record<string, string> = { sp: 'sp', sp2: 'sp²', sp3: 'sp³' }
const LAD = (q: number) => (q === 1 ? '+' : q === -1 ? '−' : q > 0 ? `${q}+` : `${-q}−`)

export default function Molecuul({ data }: { data: MolecuulData }) {
  const m = MOLECULEN.find((x) => x.id === data.id)
  if (!m) return <p className="text-sm text-slate-500">Onbekende molecule.</p>
  const xs = m.atomen.map((a) => a.x)
  const ys = m.atomen.map((a) => a.y)
  const S = 46
  const pad = 30
  const x0 = Math.min(...xs)
  const y1 = Math.max(...ys)
  const W = (Math.max(...xs) - x0) * S + 2 * pad
  const H = (y1 - Math.min(...ys)) * S + 2 * pad
  const X = (x: number) => pad + (x - x0) * S
  const Y = (y: number) => pad + (y1 - y) * S
  const pos = Object.fromEntries(m.atomen.map((a) => [a.id, a]))
  const mark = new Set(data.markeer ?? [])
  const breed = W > 360
  return (
    <figure className={`mx-auto w-full ${breed ? 'max-w-2xl' : 'max-w-sm'}`}>
      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" style={{ minWidth: breed ? Math.min(W, 520) : undefined }} role="img" aria-label={`Structuur van ${m.naam}`}>
          {m.bindingen.map((b, i) => {
            const a = pos[b.van]
            const c = pos[b.naar]
            const dx = X(c.x) - X(a.x)
            const dy = Y(c.y) - Y(a.y)
            const len = Math.hypot(dx, dy) || 1
            const ox = (-dy / len) * 3.4
            const oy = (dx / len) * 3.4
            const kort = (v: number, w: number, t: number) => v + (w - v) * t
            const t0 = a.el === 'C' ? 0.12 : 0.26
            const t1 = c.el === 'C' ? 0.88 : 0.74
            const lijn = (k: number) => (
              <line key={k} x1={kort(X(a.x), X(c.x), t0) + ox * k} y1={kort(Y(a.y), Y(c.y), t0) + oy * k} x2={kort(X(a.x), X(c.x), t1) + ox * k} y2={kort(Y(a.y), Y(c.y), t1) + oy * k} strokeWidth={1.6} className="stroke-slate-700 dark:stroke-slate-200" />
            )
            const ks = b.orde === 1 ? [0] : b.orde === 2 ? [-0.6, 0.6] : [-1.1, 0, 1.1]
            return <g key={i}>{ks.map(lijn)}</g>
          })}
          {m.atomen.map((a) => {
            const toon = a.el !== 'C' || mark.has(a.id) || data.toonHyb
            const buren = m.bindingen.filter((b) => b.van === a.id || b.naar === a.id).map((b) => pos[b.van === a.id ? b.naar : b.van])
            // vrije paren aan de kant waar geen bindingen zijn
            const hoek0 = buren.length ? Math.atan2(-buren.reduce((s, n) => s + (n.y - a.y), 0), buren.reduce((s, n) => s + (n.x - a.x), 0)) + Math.PI : -Math.PI / 2
            const paren = Array.from({ length: a.vp }, (_, i) => hoek0 + (i - (a.vp - 1) / 2) * 0.9)
            const h = hybridisatie(m, a)
            return (
              <g key={a.id}>
                {mark.has(a.id) && <circle cx={X(a.x)} cy={Y(a.y)} r={12} className="fill-cyan-500/20 stroke-cyan-600 dark:stroke-cyan-400" strokeWidth={2} />}
                {toon && (
                  <>
                    <circle cx={X(a.x)} cy={Y(a.y)} r={8} className="fill-white dark:fill-slate-900" />
                    <text x={X(a.x)} y={Y(a.y) + 5} textAnchor="middle" fontSize={14} fontWeight={600} className={KLEUR[a.el] ?? 'fill-slate-800 dark:fill-slate-100'}>{a.el}</text>
                  </>
                )}
                {paren.map((hk, i) => {
                  const cx = X(a.x) + Math.cos(hk) * 13
                  const cy = Y(a.y) + Math.sin(hk) * 13
                  const px = -Math.sin(hk) * 2.4
                  const py = Math.cos(hk) * 2.4
                  return (
                    <g key={i} className="fill-slate-600 dark:fill-slate-300">
                      <circle cx={cx + px} cy={cy + py} r={1.5} />
                      <circle cx={cx - px} cy={cy - py} r={1.5} />
                    </g>
                  )
                })}
                {a.lading ? <text x={X(a.x) + 10} y={Y(a.y) - 7} fontSize={11} className="fill-slate-700 dark:fill-slate-200">{LAD(a.lading)}</text> : null}
                {data.toonHyb && h && <text x={X(a.x)} y={Y(a.y) + 20} textAnchor="middle" fontSize={9} className="fill-cyan-700 dark:fill-cyan-300">{HYB[h]}</text>}
              </g>
            )
          })}
        </svg>
      </div>
      <figcaption className="mt-1 text-center text-xs text-slate-500 dark:text-slate-400">{m.naam}</figcaption>
    </figure>
  )
}
