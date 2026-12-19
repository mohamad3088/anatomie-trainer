// ECG op ruitjespapier (SVG, eenheden in mm: 1 klein hokje = 1 mm, 1 groot = 5 mm; 10 mm/mV; 25 of 50 mm/s).
// Panelen in rijen en kolommen, een ijksignaal van 1 mV links in elke rij, optioneel aanklikbare panelen (afleiding)
// of aanduidingen (balken onder de strook) voor aanklikvragen. Klik en tik via onClick (pointer en touch), ook toetsenbord.
import { useId, type KeyboardEvent } from 'react'
import { monsters, type EcgBeeld } from '../model'

const LINKS = 10 // marge voor het ijksignaal (mm)
const BALK = 7 // hoogte van een aanduiding (mm)

type Props = {
  beeld: EcgBeeld & { klikPanelen?: boolean }
  kies?: (id: string) => void
  klaar?: boolean
  gekozen?: string
  juist?: string
  /** aanduidingen met naam in plaats van letter (leermodus) */
  className?: string
}

const toets = (f: () => void) => (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f() } }

export default function Papier({ beeld, kies, klaar, gekozen, juist, className }: Props) {
  const id = useId().replace(/:/g, '')
  const v = beeld.snelheid
  const kol = Math.max(1, beeld.kolommen)
  const p0 = beeld.panelen[0]
  const w = ((p0.tot - p0.van) * v) / 1000
  const rijen = Math.ceil(beeld.panelen.length / kol)
  const rh = beeld.rijHoogte
  const aand = beeld.aanduidingen ?? []
  const hStrook = rijen * rh
  const H = Math.ceil((hStrook + (aand.length ? aand.length * BALK + 4 : 0)) / 5) * 5
  const W = Math.ceil((LINKS + kol * w) / 5) * 5
  const kleurKlik = (pid: string) => !klaar ? '' : pid === juist ? 'fill-emerald-500/20 stroke-emerald-600' : pid === gekozen ? 'fill-rose-500/20 stroke-rose-600' : ''
  const x0 = (c: number) => LINKS + c * w
  const tijdX = (c: number, van: number, t: number) => x0(c) + ((t - van) * v) / 1000
  const beschrijving = `ECG, ${v} mm/s, 10 mm/mV: ${beeld.panelen.map((p) => p.label).filter(Boolean).join(', ')}`
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={`mx-auto block h-auto w-full select-none ${className ?? ''}`} style={{ minWidth: Math.min(W * 3.2, 900), maxWidth: W * 8 }} role="img" aria-label={beschrijving}>
      <defs>
        <pattern id={`k${id}`} width="1" height="1" patternUnits="userSpaceOnUse">
          <path d="M1 0V1H0" fill="none" className="stroke-rose-200 dark:stroke-rose-950" strokeWidth="0.06" />
        </pattern>
        <pattern id={`g${id}`} width="5" height="5" patternUnits="userSpaceOnUse">
          <rect width="5" height="5" fill={`url(#k${id})`} />
          <path d="M5 0V5H0" fill="none" className="stroke-rose-300 dark:stroke-rose-900" strokeWidth="0.16" />
        </pattern>
      </defs>
      <rect width={W} height={H} className="fill-rose-50 dark:fill-slate-950" />
      <rect width={W} height={H} fill={`url(#g${id})`} />
      {beeld.panelen.map((p, i) => {
        const c = i % kol
        const r = Math.floor(i / kol)
        const basis = r * rh + rh / 2
        const pts = monsters(p.spoor, p.van, p.tot, v === 50 ? 2 : 4)
          .map(([t, mv]) => `${tijdX(c, p.van, t).toFixed(2)},${(basis - mv * 10).toFixed(2)}`)
          .join(' ')
        const klik = beeld.klikPanelen && p.label
        return (
          <g key={i}>
            {c === 0 && <path d={`M1 ${basis}H2.5V${basis - 10}H7.5V${basis}H9`} fill="none" className="stroke-slate-900 dark:stroke-slate-100" strokeWidth="0.3" />}
            {c > 0 && <line x1={x0(c)} x2={x0(c)} y1={basis - 3} y2={basis + 3} className="stroke-slate-500" strokeWidth="0.3" />}
            <polyline points={pts} fill="none" className="stroke-slate-900 dark:stroke-slate-100" strokeWidth="0.32" strokeLinejoin="round" />
            {p.label && <text x={x0(c) + 1} y={r * rh + 4.2} fontSize="3.4" fontWeight="700" className="fill-slate-800 dark:fill-slate-100">{p.label}</text>}
            {p.notitie && <text x={x0(c) + 1} y={(r + 1) * rh - 1.5} fontSize="2.8" className="fill-teal-700 dark:fill-teal-300">{p.notitie}</text>}
            {klik && (kies || klaar) && (
              <rect
                x={x0(c) + 0.3} y={r * rh + 0.3} width={w - 0.6} height={rh - 0.6} rx="1.2" strokeWidth="0.5"
                className={`${kies ? 'cursor-pointer fill-transparent stroke-transparent hover:fill-teal-500/10 hover:stroke-teal-500 focus-visible:stroke-teal-600 focus-visible:outline-none' : 'fill-transparent stroke-transparent'} ${kleurKlik(p.label!)}`}
                role={kies ? 'button' : undefined} tabIndex={kies ? 0 : undefined} aria-label={kies ? `Afleiding ${p.label}` : undefined}
                onClick={kies ? () => kies(p.label!) : undefined} onKeyDown={kies ? toets(() => kies(p.label!)) : undefined}
              />
            )}
          </g>
        )
      })}
      <text x={W - 1} y={H - 1.2} fontSize="2.6" textAnchor="end" className="fill-slate-500 dark:fill-slate-400">{v} mm/s · 10 mm/mV</text>
      {aand.map((a, i) => {
        const y = hStrook + 2 + i * BALK
        const xa = tijdX(0, p0.van, a.van)
        const xb = tijdX(0, p0.van, a.tot)
        const kleur = !klaar ? 'stroke-teal-700 dark:stroke-teal-300' : a.id === juist ? 'stroke-emerald-600' : a.id === gekozen ? 'stroke-rose-600' : 'stroke-slate-400'
        const ym = y + BALK / 2
        return (
          <g key={a.id}>
            <line x1={xa} x2={xa} y1={2} y2={ym} className="stroke-slate-400/70" strokeWidth="0.15" strokeDasharray="0.8 0.8" />
            <line x1={xb} x2={xb} y1={2} y2={ym} className="stroke-slate-400/70" strokeWidth="0.15" strokeDasharray="0.8 0.8" />
            <path d={`M${xa} ${ym - 1.5}V${ym + 1.5}M${xa} ${ym}H${xb}M${xb} ${ym - 1.5}V${ym + 1.5}`} fill="none" className={kleur} strokeWidth="0.6" />
            <text x={xa - 1.2} y={ym + 1.2} fontSize="3.2" fontWeight="700" textAnchor="end" className="fill-slate-800 dark:fill-slate-100">{a.label}</text>
            {(kies || klaar) && (
              <rect
                x={0} y={y} width={W} height={BALK} rx="1" strokeWidth="0.4"
                className={`${kies ? 'cursor-pointer fill-transparent stroke-transparent hover:fill-teal-500/10 focus-visible:stroke-teal-600 focus-visible:outline-none' : 'fill-transparent stroke-transparent'} ${kleurKlik(a.id)}`}
                role={kies ? 'button' : undefined} tabIndex={kies ? 0 : undefined} aria-label={kies ? `Aanduiding ${a.label}` : undefined}
                onClick={kies ? () => kies(a.id) : undefined} onKeyDown={kies ? toets(() => kies(a.id)) : undefined}
              />
            )}
          </g>
        )
      })}
    </svg>
  )
}
