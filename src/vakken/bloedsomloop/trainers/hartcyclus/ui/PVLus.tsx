// PV-lus: LV-druk (y) tegen LV-volume (x), tegen de klok in. Optioneel de grenslijnen ESPVR en EDPVR, een normale
// lus als stippellijn, aanklikbare doelen (hoeken, zijden, EDV, ESV, SV, grenslijnen) en een cursor.
import { useRef, type PointerEvent } from 'react'
import { edpvr, type Lus, type Params } from '../model'
import { KLEUR, Merk, type DoelCtx } from './gedeeld'

export type PVAssen = { vMax: number; pMax: number }

export function pvAssen(lussen: Lus[]): PVAssen {
  const v = Math.max(...lussen.flatMap((l) => l.v))
  const p = Math.max(...lussen.flatMap((l) => l.p))
  return { vMax: Math.max(200, Math.ceil((v + 25) / 50) * 50), pMax: Math.max(150, Math.ceil((p + 15) / 25) * 25) }
}

const W = 330
const H = 260
const L = 40
const R = 12
const T = 14
const B = 34

const midden = (l: Lus, van: number, tot: number) => {
  const n = l.v.length
  const lengte = (tot - van + n) % n
  return (van + Math.round(lengte / 2)) % n
}

export default function PVLus({ lus, params, referentie, lijnen, assen, doelen, ctx, cursor, onCursor, titel, getallen, pijl = true }: {
  lus: Lus
  /** parameters van het model (voor ESPVR en EDPVR) */
  params?: Params
  referentie?: Lus
  lijnen?: boolean
  assen?: PVAssen
  doelen?: string[]
  ctx?: DoelCtx
  /** index in de lus */
  cursor?: number
  onCursor?: (i: number) => void
  titel?: string
  /** EDV en ESV als getal op de as (rekenvragen) */
  getallen?: boolean
  pijl?: boolean
}) {
  const a = assen ?? pvAssen(referentie ? [lus, referentie] : [lus])
  const X = (v: number) => L + (v / a.vMax) * (W - L - R)
  const Y = (p: number) => H - B - (Math.min(a.pMax, Math.max(0, p)) / a.pMax) * (H - B - T)
  const pts = (l: Lus) => l.v.map((v, i) => (i % 2 === 0 ? `${X(v).toFixed(1)},${Y(l.p[i]).toFixed(1)}` : '')).filter(Boolean).join(' ') + ` ${X(l.v[0]).toFixed(1)},${Y(l.p[0]).toFixed(1)}`
  const svgRef = useRef<SVGSVGElement>(null)
  const edv = lus.v[lus.hoek.ms]
  const esv = lus.v[lus.hoek.as]
  const vMaxL = Math.max(...lus.v)
  const vMinL = Math.min(...lus.v)
  const pTop = Math.max(...lus.p)

  const naarCursor = (e: PointerEvent<SVGSVGElement>) => {
    const r = svgRef.current?.getBoundingClientRect()
    if (!r || !onCursor) return
    const x = ((e.clientX - r.left) / r.width) * W
    const y = ((e.clientY - r.top) / r.height) * H
    let best = 0
    let d = Infinity
    lus.v.forEach((v, i) => { const dd = (X(v) - x) ** 2 + (Y(lus.p[i]) - y) ** 2; if (dd < d) { d = dd; best = i } })
    onCursor(best)
  }

  const hoek = (l: Lus, k: 'ms' | 'ao' | 'as' | 'mo'): [number, number] => [X(l.v[l.hoek[k]]), Y(l.p[l.hoek[k]])]
  const espvrPunt = (p: number): [number, number] | null => (params ? [X(params.v0 + p / params.ees), Y(p)] : null)
  const plaats = (id: string): [number, number] | null => {
    const h = /^(ref-)?hoek-(ms|ao|as|mo)$/.exec(id)
    if (h) { const l = h[1] ? referentie : lus; return l ? hoek(l, h[2] as 'ms') : null }
    switch (id) {
      case 'zijde-vulling': { const i = midden(lus, lus.hoek.mo, lus.hoek.ms); return [X(lus.v[i]), Y(lus.p[i])] }
      case 'zijde-ivc': { const i = midden(lus, lus.hoek.ms, lus.hoek.ao); return [X(lus.v[i]), Y(lus.p[i])] }
      case 'zijde-ejectie': { const i = midden(lus, lus.hoek.ao, lus.hoek.as); return [X(lus.v[i]), Y(lus.p[i])] }
      case 'zijde-ivr': { const i = midden(lus, lus.hoek.as, lus.hoek.mo); return [X(lus.v[i]), Y(lus.p[i])] }
      case 'as-edv': return [X(edv), H - B]
      case 'as-esv': return [X(esv), H - B]
      case 'breedte-sv': return [X((vMaxL + vMinL) / 2), Y(pTop) - 14]
      case 'lijn-espvr': return espvrPunt(Math.min(a.pMax * 0.88, pTop + 30))
      case 'lijn-edpvr': {
        if (!params) return null
        const v = Math.min(a.vMax - 10, vMaxL + 25)
        return [X(v), Y(edpvr(params, v))]
      }
    }
    return null
  }

  // grenslijnen
  const espvrLijn = params && lijnen ? [[X(params.v0), Y(0)], espvrPunt(a.pMax)!] : null
  const edpvrPunten: string | null = params && lijnen
    ? Array.from({ length: 60 }, (_, k) => params.v0 + ((a.vMax - params.v0) * k) / 59).filter((v) => edpvr(params, v) <= a.pMax).map((v) => `${X(v).toFixed(1)},${Y(edpvr(params, v)).toFixed(1)}`).join(' ')
    : null
  const toonVolumes = getallen || doelen?.some((d) => d.startsWith('as-') || d === 'breedte-sv')
  const pijlI = midden(lus, lus.hoek.mo, lus.hoek.ms)
  const pijlJ = (pijlI + 3) % lus.v.length

  return (
    <figure className="w-full">
      {titel && <figcaption className="mb-1 text-center text-sm font-semibold">{titel}</figcaption>}
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className={`h-auto w-full select-none ${onCursor ? 'touch-none cursor-pointer' : ''}`}
        role="img"
        aria-label={`PV-lus${titel ? ` ${titel}` : ''}: LV-druk tegen LV-volume`}
        fontSize="10"
        fill="currentColor"
        onPointerDown={onCursor ? (e) => { e.currentTarget.setPointerCapture(e.pointerId); naarCursor(e) } : undefined}
        onPointerMove={onCursor ? (e) => { if (e.buttons) naarCursor(e) } : undefined}
      >
        {Array.from({ length: a.pMax / 25 + 1 }, (_, i) => i * 25).filter((p) => p % 50 === 0).map((p) => (
          <g key={`p${p}`}>
            <line x1={L} x2={W - R} y1={Y(p)} y2={Y(p)} stroke="currentColor" opacity={0.1} />
            <text x={L - 4} y={Y(p) + 3} textAnchor="end" opacity={0.75}>{p}</text>
          </g>
        ))}
        {Array.from({ length: a.vMax / 50 + 1 }, (_, i) => i * 50).map((v) => (
          <g key={`v${v}`}>
            <line x1={X(v)} x2={X(v)} y1={T} y2={H - B} stroke="currentColor" opacity={0.08} />
            {!(toonVolumes && getallen) && <text x={X(v)} y={H - B + 12} textAnchor="middle" opacity={0.75}>{v}</text>}
          </g>
        ))}
        <line x1={L} x2={L} y1={T} y2={H - B} stroke="currentColor" opacity={0.5} />
        <line x1={L} x2={W - R} y1={H - B} y2={H - B} stroke="currentColor" opacity={0.5} />
        <text x={(L + W) / 2} y={H - 4} textAnchor="middle" opacity={0.75}>LV-volume (ml)</text>
        <text transform={`translate(10 ${(H - B + T) / 2}) rotate(-90)`} textAnchor="middle" opacity={0.75}>LV-druk (mmHg)</text>

        {espvrLijn && <line x1={espvrLijn[0][0]} y1={espvrLijn[0][1]} x2={espvrLijn[1][0]} y2={espvrLijn[1][1]} stroke={KLEUR.aorta} strokeWidth={1.4} strokeDasharray="6 3" />}
        {edpvrPunten && <polyline points={edpvrPunten} fill="none" stroke={KLEUR.la} strokeWidth={1.4} strokeDasharray="6 3" />}
        {espvrLijn && !doelen?.includes('lijn-espvr') && <text x={espvrLijn[1][0] - 4} y={espvrLijn[1][1] + 12} textAnchor="end" fill={KLEUR.aorta} fontSize="9.5">ESPVR</text>}
        {edpvrPunten && params && !doelen?.includes('lijn-edpvr') && (() => {
          const v = Math.min(a.vMax - 5, params.v0 + Math.log((0.55 * a.pMax) / params.edA + 1) / params.edK)
          return <text x={X(v) - 6} y={Y(edpvr(params, v)) + 4} textAnchor="end" fill={KLEUR.la} fontSize="9.5">EDPVR</text>
        })()}

        {referentie && <polyline points={pts(referentie)} fill="none" stroke={KLEUR.ref} strokeWidth={1.3} strokeDasharray="3 3" opacity={0.55} />}
        <polyline points={pts(lus)} fill="none" stroke={KLEUR.lv} strokeWidth={2.2} strokeLinejoin="round" />
        {pijl && (() => {
          const [x1, y1, x2, y2] = [X(lus.v[pijlI]), Y(lus.p[pijlI]), X(lus.v[pijlJ]), Y(lus.p[pijlJ])]
          const hoekR = Math.atan2(y2 - y1, x2 - x1)
          const k = 7
          return <path d={`M${x2},${y2} L${x2 - k * Math.cos(hoekR - 0.45)},${y2 - k * Math.sin(hoekR - 0.45)} L${x2 - k * Math.cos(hoekR + 0.45)},${y2 - k * Math.sin(hoekR + 0.45)} Z`} fill="currentColor" />
        })()}

        {toonVolumes && (
          <g opacity={0.8}>
            <line x1={X(edv)} x2={X(edv)} y1={Y(lus.p[lus.hoek.ms])} y2={H - B} stroke="currentColor" strokeDasharray="2 3" />
            <line x1={X(esv)} x2={X(esv)} y1={Y(lus.p[lus.hoek.as])} y2={H - B} stroke="currentColor" strokeDasharray="2 3" />
            {doelen?.includes('breedte-sv') && <>
              <line x1={X(vMinL)} x2={X(vMaxL)} y1={Y(pTop) - 14} y2={Y(pTop) - 14} stroke="currentColor" />
              <line x1={X(vMinL)} x2={X(vMinL)} y1={Y(pTop) - 18} y2={Y(pTop) - 10} stroke="currentColor" />
              <line x1={X(vMaxL)} x2={X(vMaxL)} y1={Y(pTop) - 18} y2={Y(pTop) - 10} stroke="currentColor" />
            </>}
            {getallen && <>
              <text x={X(edv)} y={H - B + 12} textAnchor="middle" fontWeight="600">{Math.round(edv)}</text>
              <text x={X(esv)} y={H - B + 12} textAnchor="middle" fontWeight="600">{Math.round(esv)}</text>
            </>}
          </g>
        )}

        {cursor !== undefined && cursor >= 0 && cursor < lus.v.length && (
          <circle cx={X(lus.v[cursor])} cy={Y(lus.p[cursor])} r={5} fill={KLEUR.aorta} stroke="white" strokeWidth={1.5} pointerEvents="none" />
        )}

        {doelen?.map((d, k) => {
          const p = plaats(d)
          if (!p) return null
          return <Merk key={d} id={d} x={p[0]} y={Math.max(11, Math.min(H - B, p[1]))} letter={String.fromCharCode(65 + k)} ctx={ctx} />
        })}
      </svg>
    </figure>
  )
}

