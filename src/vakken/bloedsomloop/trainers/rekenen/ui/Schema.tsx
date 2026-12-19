// Eigen schematische SVG-tekeningen bij de opgaven (vat, buis met stenose, greffe, collateraal, fistel, aorta en vena cava).
// Alleen ter oriëntatie: de getallen staan in de vraag. Geen interactie nodig (geen aanklikvragen in deze trainer).
import type { ReactNode } from 'react'
import { nl } from '../../basis'
import type { BeeldCtx } from '../../OefenOpgave'
import type { Beeld } from '../../types'

type Seg = { w: number; d: number; boven?: string; onder?: string; stijf?: boolean }
const B = 400
const MID = 78

/** Een horizontaal kanaal uit segmenten met een eigen diameter (in px), met korte overgangen. */
function Kanaal({ segs, x0 = 20, cy = MID }: { segs: Seg[]; x0?: number; cy?: number }) {
  const t = 14
  let x = x0
  const pos = segs.map((s) => { const a = x; x += s.w; return { ...s, a, b: x } })
  const boven: string[] = [], onder: string[] = []
  pos.forEach((s, i) => {
    const a = s.a + (i > 0 ? t / 2 : 0), b = s.b - (i < pos.length - 1 ? t / 2 : 0)
    boven.push(`${a},${cy - s.d / 2} ${b},${cy - s.d / 2}`)
    onder.unshift(`${b},${cy + s.d / 2} ${a},${cy + s.d / 2}`)
  })
  return (
    <g>
      <polygon points={[...boven, ...onder].join(' ')} className="fill-sky-100 stroke-sky-700 dark:fill-sky-900/40 dark:stroke-sky-400" strokeWidth={1.5} />
      {pos.map((s, i) => s.stijf && <rect key={i} x={s.a + t / 2} y={cy - s.d / 2} width={s.b - s.a - t} height={s.d} className="fill-slate-300/70 stroke-slate-600 dark:fill-slate-600/60 dark:stroke-slate-300" strokeDasharray="4 3" />)}
      {pos.map((s, i) => (
        <g key={`t${i}`} className="fill-slate-700 text-[11px] dark:fill-slate-200">
          {s.boven && <text x={(s.a + s.b) / 2} y={cy - Math.max(s.d / 2, 8) - 8} textAnchor="middle">{s.boven}</text>}
          {s.onder && <text x={(s.a + s.b) / 2} y={cy + Math.max(s.d / 2, 8) + 16} textAnchor="middle">{s.onder}</text>}
        </g>
      ))}
      <path d={`M ${x0 - 14} ${cy} l 10 0 m -4 -4 l 4 4 l -4 4`} className="stroke-slate-500" fill="none" strokeWidth={1.5} />
    </g>
  )
}

function Svg({ h = 160, children, titel }: { h?: number; children: ReactNode; titel: string }) {
  return (
    <svg viewBox={`0 0 ${B} ${h}`} className="mx-auto block w-full max-w-lg" role="img" aria-label={titel}>
      <title>{titel}</title>
      {children}
    </svg>
  )
}

/** px-diameters evenredig met de echte, de grootste 56 px, minimum 5 px */
const schaal = (ds: number[], max = 56) => { const m = Math.max(...ds); return ds.map((d) => Math.max(5, (d / m) * max)) }
const n = (x: unknown, d = 2) => (typeof x === 'number' ? nl(x, d) : '?')
const SUB = ['₁', '₂', '₃', '₄']

export function Schema({ beeld }: { beeld: Beeld }) {
  const b = beeld as Record<string, unknown> & { soort: string }
  switch (b.soort) {
    case 'vat': {
      const delen = [b.d !== undefined && `d = ${n(b.d, 1)} mm`, b.dP !== undefined && `ΔP = ${n(b.dP, 1)} mmHg`].filter(Boolean).join(' · ')
      const onder = [b.l !== undefined && `l = ${n(b.l, 0)} cm`, b.Qml !== undefined && `Q = ${n(b.Qml, 0)} ml/min`, b.Qs !== undefined && `Q = ${n(b.Qs, 0)} ml/s`, b.v !== undefined && `v = ${n(b.v, 0)} cm/s`].filter(Boolean).join(' · ')
      return <Svg titel="Vat"><Kanaal segs={[{ w: 360, d: 40, boven: delen || 'vat', onder: onder || undefined }]} /></Svg>
    }
    case 'coronair':
      return <Svg titel="Coronair segment"><Kanaal segs={[{ w: 360, d: 34, boven: `coronair: d = ${n(b.d, 1)} mm, ΔP = ${n(b.dP, 1)} mmHg`, onder: `l = ${n(b.l, 0)} cm` }]} /></Svg>
    case 'buis': {
      const ds = schaal(b.d as number[])
      const A = b.A as number[]
      const w = 360 / ds.length
      return <Svg titel="Buis met stukken van verschillende doorsnede"><Kanaal segs={ds.map((d, i) => ({ w, d, boven: `${i + 1}`, onder: A.length === ds.length && A.length > 3 ? `A${SUB[i]} = ${n(A[i], 1)} cm²` : undefined }))} /></Svg>
    }
    case 'stenose': {
      const [d1, d2] = schaal([b.D as number, b.ds as number])
      return <Svg titel="Aorta met stenose"><Kanaal segs={[{ w: 140, d: d1, boven: `aorta ${n(b.D, 1)} cm` }, { w: 100, d: d2, boven: `${n(b.p, 0)} % stenose`, onder: 'd = ?' }, { w: 120, d: d1, boven: 'verderop' }]} /></Svg>
    }
    case 'greffe': {
      const dp = typeof b.dp === 'number' ? b.dp : (b.dg as number) * 2
      const [p, g] = schaal([dp, b.dg as number])
      return <Svg titel="Gedilateerde proximale aorta en stijve greffe"><Kanaal segs={[{ w: 150, d: p, boven: `proximale aorta ${typeof b.dp === 'number' ? `${n(b.dp, 2)} cm` : 'd = ?'}`, onder: `Q = ${n(b.lmin, 0)} l/min` }, { w: 120, d: g, boven: `greffe ${n(b.dg, 1)} cm`, onder: 'niet-compliant', stijf: true }, { w: 90, d: g, boven: 'distaal' }]} /></Svg>
    }
    case 'coarctatie': {
      const [a, s] = schaal([12, (b.r as number) * 2])
      return <Svg titel="Aorta met coarctatio"><Kanaal segs={[{ w: 110, d: a, boven: `P = ${n(b.Pp, 0)} mmHg` }, { w: 150, d: s, boven: `r = ${n((b.r as number) / 10, 2)} cm`, onder: `l = ${n(b.l, 0)} cm` }, { w: 100, d: a, boven: 'P = ?' }]} /></Svg>
    }
    case 'dialyse': {
      const dv = (b.d1 as number | undefined) ?? (b.d0 as number)
      const [a, g, v] = schaal([6, b.dg as number, dv], 48)
      return <Svg titel="Arterioveneuze greffe"><Kanaal segs={[{ w: 110, d: a, boven: 'a. brachialis', onder: `${n(b.Pa, 0)} mmHg` }, { w: 140, d: g, boven: `greffe ${n(b.dg, 1)} mm`, onder: b.lcm ? `${n(b.lcm, 0)} cm` : 'l = ?', stijf: true }, { w: 110, d: v, boven: 'v. basilica', onder: `${n(dv, 0)} mm` }]} /></Svg>
    }
    case 'collateraal':
    case 'bypass': {
      const coll = b.soort === 'collateraal'
      const dA = coll ? (b.dA as number) : (b.d as number)
      const dC = coll ? ((b.dC as number | undefined) ?? dA) : (b.db as number)
      const [pa, pc] = schaal([dA, dC], 36)
      return (
        <Svg h={190} titel={coll ? 'Hoofdvat en collateraal parallel' : 'Bypass naast een stenose'}>
          <Kanaal cy={130} segs={coll ? [{ w: 360, d: pa, onder: `A: ${n(dA, 0)} mm` }] : [{ w: 120, d: pa }, { w: 120, d: pa / 2, onder: `stenose 75 %, ${n(b.ls, 0)} cm` }, { w: 120, d: pa }]} />
          <path d={`M 70 ${130 - pa / 2} C 90 40, 310 40, 330 ${130 - pa / 2}`} fill="none" className="stroke-sky-700 dark:stroke-sky-400" strokeWidth={pc} strokeOpacity={0.35} />
          <text x={200} y={40} textAnchor="middle" className="fill-slate-700 text-[11px] dark:fill-slate-200">{coll ? `C: ${b.dC ? `${n(b.dC, 1)} mm` : 'd = ?'}` : `bypass ${n(b.db, 0)} mm, l = ?`}</text>
        </Svg>
      )
    }
    case 'svr': {
      const [ra, rv] = schaal([b.dA as number, b.dV as number], 70)
      const ring = (cx: number, r: number, w: number, boven: string, onder: string) => (
        <g>
          <circle cx={cx} cy={85} r={r / 2} className="fill-sky-100 stroke-sky-700 dark:fill-sky-900/40 dark:stroke-sky-400" strokeWidth={Math.max(2, w)} />
          <text x={cx} y={30} textAnchor="middle" className="fill-slate-700 text-[11px] dark:fill-slate-200">{boven}</text>
          <text x={cx} y={150} textAnchor="middle" className="fill-slate-700 text-[11px] dark:fill-slate-200">{onder}</text>
        </g>
      )
      return (
        <Svg titel="Doorsnede van aorta en vena cava">
          {ring(110, ra, ((b.wA as number) / (b.dA as number)) * ra, `aorta, ${n(b.MAP, 0)} mmHg`, `d ${n(b.dA, 0)} mm, w ${n(b.wA, 1)} mm`)}
          {ring(290, rv, ((b.wV as number) / (b.dV as number)) * rv, 'vena cava, P = ?', `d ${n(b.dV, 0)} mm, w ${n(b.wV, 1)} mm`)}
        </Svg>
      )
    }
    case 'laplace': {
      return (
        <Svg titel="Doorsnede van een vat (Laplace)">
          <circle cx={200} cy={80} r={50} className="fill-sky-100 stroke-sky-700 dark:fill-sky-900/40 dark:stroke-sky-400" strokeWidth={b.w ? 8 : 3} />
          <line x1={200} y1={80} x2={250} y2={80} className="stroke-slate-600 dark:stroke-slate-300" strokeWidth={1.5} />
          <text x={225} y={74} textAnchor="middle" className="fill-slate-700 text-[11px] dark:fill-slate-200">r</text>
          <text x={200} y={22} textAnchor="middle" className="fill-slate-700 text-[11px] dark:fill-slate-200">{b.P !== undefined ? `P = ${n(b.P, 0)} mmHg` : 'aneurysma'}{b.w !== undefined ? ', wand w' : ''}</text>
          <text x={200} y={150} textAnchor="middle" className="fill-slate-700 text-[11px] dark:fill-slate-200">T = P·r, σ = P·r/w</text>
        </Svg>
      )
    }
    default:
      return null
  }
}

export const tekenBeeld = (beeld: Beeld, ctx: BeeldCtx) => { void ctx; return <Schema beeld={beeld} /> }
