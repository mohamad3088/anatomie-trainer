// Het lege tekenkader op schaal (kader.ts) als SVG, met optioneel de uitsnede uit de tekening van de prof
// (TOL_xx.jpg, kaders in tekeningen.json) eroverheen, geschaald op het kader. Ook de losse uitsnede voor de klikvraag.
// Het tekenvlak is altijd wit (papier), ook in de donkere modus: de tekeningen van de prof zijn zwart-blauw op wit.
import type { MouseEvent, ReactNode } from 'react'
import type { Kader } from '../kader'
import type { Tekening } from '../schema'
import Tekst from './Tekst'

export const FIG = (bestand: string) => `${import.meta.env.BASE_URL}figs-morf/fig/${bestand}`

type Vak = { x: number; y: number; w: number; h: number }

/** Rand rond het kader (in mm na vergroting) voor de labels. */
export function marge(k: Kader) {
  return Math.max(k.breedte, k.hoogte) * 0.16
}

/** De viewBox van een kader (met marge) als [x, y, b, h]. */
export function viewBox(k: Kader): [number, number, number, number] {
  const m = marge(k)
  return [-m, -m, k.breedte + 2 * m, k.hoogte + 2 * m]
}

/** Uitsnede van een afbeelding (relatief vak 0–1) in een rechthoek, uitgerekt op die rechthoek. */
function Uitsnede({ tekening, vak, x, y, w, h, opacity = 1 }: { tekening: Tekening; vak: Vak; x: number; y: number; w: number; h: number; opacity?: number }) {
  const vb = `${vak.x * tekening.breedte} ${vak.y * tekening.hoogte} ${vak.w * tekening.breedte} ${vak.h * tekening.hoogte}`
  return (
    <svg x={x} y={y} width={w} height={h} viewBox={vb} preserveAspectRatio="none" opacity={opacity}>
      <image href={FIG(tekening.bestand)} width={tekening.breedte} height={tekening.hoogte} preserveAspectRatio="none" />
    </svg>
  )
}

export function KaderSvg({ kader, overlay, breedte, hoogte, children }: {
  kader: Kader
  /** tekening van de prof over het kader */
  overlay?: { tekening: Tekening; vak: Vak; opacity: number } | null
  breedte: number
  hoogte: number
  children?: ReactNode
}) {
  const k = kader
  const [vx, vy, vw, vh] = viewBox(k)
  const fs = Math.max(vw, vh) * 0.032
  const m = marge(k)
  return (
    <svg viewBox={`${vx} ${vy} ${vw} ${vh}`} width={breedte} height={hoogte} className="block select-none" role="img" aria-label={`Leeg kader ${k.aanzicht}`}>
      <rect x={vx} y={vy} width={vw} height={vh} fill="#ffffff" />
      {overlay && <Uitsnede tekening={overlay.tekening} vak={overlay.vak} x={0} y={0} w={k.breedte} h={k.hoogte} opacity={overlay.opacity} />}
      <rect x={0} y={0} width={k.breedte} height={k.hoogte} fill="none" stroke="#0f172a" strokeWidth={fs * 0.12} />
      {/* middellijn (verticaal) */}
      <line x1={k.middellijn} y1={-m * 0.45} x2={k.middellijn} y2={k.hoogte + m * 0.45} stroke="#334155" strokeWidth={fs * 0.07} strokeDasharray={`${fs * 0.4} ${fs * 0.3}`} />
      {/* grens kroon-wortel (V, L, M) of horizontale middellijn (O) */}
      {k.grens !== undefined && <line x1={-m * 0.45} y1={k.grens} x2={k.breedte + m * 0.45} y2={k.grens} stroke="#334155" strokeWidth={fs * 0.07} strokeDasharray={`${fs * 0.4} ${fs * 0.3}`} />}
      {k.middenY !== undefined && <line x1={-m * 0.45} y1={k.middenY} x2={k.breedte + m * 0.45} y2={k.middenY} stroke="#334155" strokeWidth={fs * 0.07} strokeDasharray={`${fs * 0.4} ${fs * 0.3}`} />}
      {k.punten.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={fs * 0.28} fill="#dc2626"><title>{p.wat}</title></circle>
      ))}
      <g fontSize={fs} fill="#334155" fontFamily="inherit" fontWeight={600}>
        <text x={-m * 0.55} y={k.hoogte / 2} textAnchor="middle" dominantBaseline="central">{afk(k.links)}</text>
        <text x={k.breedte + m * 0.55} y={k.hoogte / 2} textAnchor="middle" dominantBaseline="central">{afk(k.rechts)}</text>
        {k.boven && <text x={k.breedte / 2} y={-m * 0.62} textAnchor="middle" dominantBaseline="central" fontSize={fs * 0.75} fontWeight={500}>{k.boven}</text>}
        {k.onder && <text x={k.breedte / 2} y={k.hoogte + m * 0.62} textAnchor="middle" dominantBaseline="central" fontSize={fs * 0.75} fontWeight={500}>{k.onder}</text>}
      </g>
      {children}
    </svg>
  )
}

/** "distaal" → "D", "vestibulair" → "V" … zoals op de tekening van de prof. */
const afk = (s: string) => ({ distaal: 'D', mesiaal: 'M', vestibulair: 'V', linguaal: 'L' })[s] ?? s

/** Rand rond de uitsnede van de prof voor de klikvraag (relatief 0–1): klein, zodat de letters naast het kader (cd, cm, cv …) buiten blijven. */
export const KLIK_MARGE = 0.006

export function klikVak(t: Tekening, aanzicht: string): Vak | null {
  const k = t.kaders.find((x) => x.aanzicht === aanzicht)
  if (!k) return null
  const x = Math.max(0, k.x - KLIK_MARGE)
  const y = Math.max(0, k.y - KLIK_MARGE)
  return { x, y, w: Math.min(1, k.x + k.w + KLIK_MARGE) - x, h: Math.min(1, k.y + k.h + KLIK_MARGE) - y }
}

/** Uitsnede van de prof-tekening waarop je klikt; geeft het punt terug in relatieve coördinaten van de HELE afbeelding. */
export function ProfKlik({ tekening, vak, hoogte, onKlik, punten }: {
  tekening: Tekening
  vak: Vak
  hoogte: number
  onKlik?: (p: { x: number; y: number }) => void
  punten?: { x: number; y: number; kleur: string; r?: number; label?: string }[]
}) {
  const pw = vak.w * tekening.breedte
  const ph = vak.h * tekening.hoogte
  const breedte = Math.round((hoogte * pw) / ph)
  const klik = (e: MouseEvent<SVGSVGElement>) => {
    if (!onKlik) return
    const r = e.currentTarget.getBoundingClientRect()
    onKlik({ x: vak.x + ((e.clientX - r.left) / r.width) * vak.w, y: vak.y + ((e.clientY - r.top) / r.height) * vak.h })
  }
  // markeringen in pixels van de afbeelding
  return (
    <svg viewBox={`${vak.x * tekening.breedte} ${vak.y * tekening.hoogte} ${pw} ${ph}`} width={breedte} height={hoogte} onClick={klik}
      className={`block max-w-full rounded-lg bg-white ${onKlik ? 'cursor-crosshair' : ''}`} style={{ height: 'auto', aspectRatio: `${pw} / ${ph}` }} role="img" aria-label="Tekening van de prof">
      <image href={FIG(tekening.bestand)} width={tekening.breedte} height={tekening.hoogte} />
      {punten?.map((p, i) => (
        <g key={i}>
          {p.r !== undefined && <circle cx={p.x * tekening.breedte} cy={p.y * tekening.hoogte} r={p.r * tekening.breedte} fill={p.kleur} fillOpacity={0.12} stroke={p.kleur} strokeWidth={pw * 0.008} strokeDasharray={`${pw * 0.03} ${pw * 0.02}`} />}
          <circle cx={p.x * tekening.breedte} cy={p.y * tekening.hoogte} r={pw * 0.035} fill={p.kleur} stroke="#fff" strokeWidth={pw * 0.01} />
        </g>
      ))}
    </svg>
  )
}

/** Modelantwoord (Markdown: alinea's, lijstjes met "- ", **vet**, *cursief*) met de tekstweergave van het vak. */
export function ModelTekst({ tekst }: { tekst: string }) {
  const blokken = tekst.split(/\n\s*\n/)
  return (
    <div className="space-y-2 text-sm leading-relaxed">
      {blokken.map((b, i) => {
        const regels = b.split('\n').filter((r) => r.trim())
        if (regels.length && regels.every((r) => /^\s*[-*] /.test(r)))
          return <ul key={i} className="list-disc space-y-1 pl-5">{regels.map((r, j) => <li key={j}><Tekst tekst={r.replace(/^\s*[-*] /, '')} /></li>)}</ul>
        return <p key={i}>{regels.map((r, j) => <span key={j}>{j > 0 && <br />}<Tekst tekst={r.replace(/^\s*[-*] /, '- ')} /></span>)}</p>
      })}
    </div>
  )
}

/** Checklist om zelf af te vinken; met gewichten (open vraag, op 4) of zonder (tekenen: elk punt even zwaar). */
export function Checklist({ punten, aan, zet, uit }: {
  punten: { tekst: string; gewicht?: number; uitzondering?: boolean; aanzicht?: string }[]
  aan: ReadonlySet<number>
  zet: (s: Set<number>) => void
  uit?: boolean
}) {
  return (
    <ul className="space-y-1.5">
      {punten.map((p, i) => {
        const v = aan.has(i)
        return (
          <li key={i}>
            <label className={`flex cursor-pointer items-start gap-2.5 rounded-lg border px-3 py-2 text-sm ${v ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' : 'border-slate-200 dark:border-slate-700'}`}>
              <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0" checked={v} disabled={uit} onChange={() => { const n = new Set(aan); if (v) n.delete(i); else n.add(i); zet(n) }} />
              <span className="min-w-0 flex-1"><Tekst tekst={p.tekst} />{p.uitzondering && <span className="chip ml-1.5 align-middle">uitzondering</span>}</span>
              {p.gewicht !== undefined && <span className="shrink-0 text-xs font-semibold tabular-nums text-slate-500 dark:text-slate-400">{String(p.gewicht).replace('.', ',')}</span>}
            </label>
          </li>
        )
      })}
    </ul>
  )
}
