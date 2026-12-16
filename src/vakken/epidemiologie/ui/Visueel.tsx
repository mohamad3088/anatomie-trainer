// Eigen tekeningen: tabellen, grafieken (SVG), tijdlijnen voor persoonsjaren en Rothman-taarten.
import type { ReactNode } from 'react'
import { nl } from '../gen/basis'
import type { Grafiek as GrafiekT, Tabel as TabelT, Taarten, Tijdlijn as TijdlijnT, Visueel as VisueelT } from '../types'
import Md from './Md'

export function Tabel({ t }: { t: TabelT }) {
  return (
    <div className="overflow-x-auto">
      {t.titel && <p className="mb-1 text-sm font-semibold">{t.titel}</p>}
      <table className="border-collapse text-sm tabular-nums">
        <thead>
          <tr className="bg-slate-100 dark:bg-slate-800">{t.kop.map((k, i) => <th key={i} className="border border-slate-300 px-2 py-1 text-left font-semibold dark:border-slate-600">{k}</th>)}</tr>
        </thead>
        <tbody>
          {t.rijen.map((r, i) => (
            <tr key={i}>{r.map((c, j) => <td key={j} className={`border border-slate-300 px-2 py-1 dark:border-slate-600 ${j === 0 ? 'font-medium' : 'text-right'}`}><Md tekst={c} /></td>)}</tr>
          ))}
        </tbody>
      </table>
      {t.voet && <p className="mt-1 text-xs text-slate-500">{t.voet}</p>}
    </div>
  )
}

const KLEUR = ['#059669', '#2563eb', '#d97706', '#9333ea', '#dc2626']
const B = 340
const H = 220
const M = { l: 48, r: 16, t: 26, b: 40 }

function schaal(min: number, max: number, van: number, tot: number) {
  const s = max === min ? 1 : (tot - van) / (max - min)
  return (v: number) => van + (v - min) * s
}
/** Ronde asverdeling voor [min, max]: stap 1, 2, 2,5 of 5 × een macht van 10. */
function rondeAs(min: number, max: number, n = 4): { van: number; tot: number; ticks: number[] } {
  const ruw = (max - min) / n || 1
  const m = 10 ** Math.floor(Math.log10(ruw))
  const stap = ([1, 2, 2.5, 5, 10].find((f) => f * m >= ruw) ?? 10) * m
  const van = Math.floor(min / stap) * stap
  const tot = Math.ceil(max / stap) * stap
  const ticks: number[] = []
  for (let v = van; v <= tot + stap / 1000; v += stap) ticks.push(Math.round(v * 1000) / 1000)
  return { van, tot, ticks }
}
/** Een mooie bovengrens voor de as (een veelvoud van een ronde stap). */
const mooi = (x: number) => (x <= 0 ? 1 : rondeAs(0, x).tot)
/** Ronde streepjes van 0 tot max. */
const rondeStreepjes = (max: number) => rondeAs(0, max).ticks.filter((v) => v <= max + 1e-9)
/** Labelplaatsen voor punten zonder overlap (eerst rechtsboven, dan andere hoeken). */
function labelPlaatsen(pts: { x: number; y: number }[]): { x: number; y: number; anker: 'start' | 'end' }[] {
  const gezet: { x: number; y: number }[] = []
  const opties: [number, number, 'start' | 'end'][] = [[5, -5, 'start'], [5, 12, 'start'], [-5, -5, 'end'], [-5, 12, 'end'], [9, 3, 'start'], [-9, 3, 'end']]
  return pts.map((p) => {
    const kies = opties.map(([dx, dy, a]) => ({ x: p.x + dx, y: p.y + dy, anker: a, mid: p.x + dx + (a === 'start' ? 3 : -3) }))
    const vrij = kies.find((k) => gezet.every((g) => Math.abs(g.x - k.mid) > 8 || Math.abs(g.y - k.y) > 9) && pts.every((q) => q === p || Math.abs(q.x - k.mid) > 5 || Math.abs(q.y - (k.y - 3)) > 5)) ?? kies[0]
    gezet.push({ x: vrij.mid, y: vrij.y })
    return { x: vrij.x, y: vrij.y, anker: vrij.anker }
  })
}
const kort = (v: number) => nl(v, Math.abs(v) >= 100 ? 0 : Math.abs(v) >= 10 ? 1 : 2)

export function Grafiek({ g }: { g: GrafiekT }) {
  const breed = g.soort === 'lijnen' && g.reeksen.some((r) => r.rechts) ? M.r + 36 : M.r
  const xs = (a: number, b: number) => schaal(a, b, M.l, B - breed)
  let inhoud: ReactNode = null
  let legenda: { naam: string; kleur: string; streep?: boolean }[] = []
  const yMin = 0
  let yMax = 1
  if (g.soort === 'spreiding') {
    const as = rondeAs(Math.min(...g.punten.map((p) => p.x)), Math.max(...g.punten.map((p) => p.x)))
    yMax = mooi(Math.max(...g.punten.map((p) => p.y)) * 1.05)
    const x = xs(as.van, as.tot)
    const y = schaal(0, yMax, H - M.b, M.t)
    const plaats = labelPlaatsen(g.punten.map((p) => ({ x: x(p.x), y: y(p.y) })))
    inhoud = g.punten.map((p, i) => (
      <g key={i}>
        <circle cx={x(p.x)} cy={y(p.y)} r={4} fill={KLEUR[0]} />
        {p.label && <text x={plaats[i].x} y={plaats[i].y} textAnchor={plaats[i].anker} fontSize={9} className="fill-slate-600 dark:fill-slate-300">{p.label}</text>}
      </g>
    ))
  } else if (g.soort === 'lijnen') {
    const links = g.reeksen.filter((r) => !r.rechts)
    const rechts = g.reeksen.filter((r) => r.rechts)
    const alleX = g.reeksen.flatMap((r) => r.punten.map((p) => p[0]))
    const x = xs(Math.min(...alleX), Math.max(...alleX))
    yMax = mooi(Math.max(...links.flatMap((r) => r.punten.map((p) => p[1]))) * 1.05)
    const y = schaal(0, yMax, H - M.b, M.t)
    const y2Max = rechts.length ? mooi(Math.max(...rechts.flatMap((r) => r.punten.map((p) => p[1]))) * 1.05) : 1
    const y2 = schaal(0, y2Max, H - M.b, M.t)
    legenda = g.reeksen.map((r, i) => ({ naam: r.naam + (r.rechts ? ' (rechts)' : ''), kleur: KLEUR[i], streep: r.streep }))
    inhoud = (
      <>
        {g.reeksen.map((r, i) => (
          <polyline key={i} fill="none" stroke={KLEUR[i]} strokeWidth={2} strokeDasharray={r.streep ? '5 4' : undefined} points={r.punten.map(([a, b]) => `${x(a)},${(r.rechts ? y2 : y)(b)}`).join(' ')} />
        ))}
        {rechts.length > 0 &&
          rondeStreepjes(y2Max).map((v, i) => (
            <text key={i} x={B - breed + 4} y={y2(v) + 3} fontSize={9} className="fill-slate-500">{kort(v)}</text>
          ))}
        {[...new Set(alleX)].filter((_, i, a) => a.length <= 8 || i % Math.ceil(a.length / 8) === 0).map((v) => (
          <text key={v} x={x(v)} y={H - M.b + 13} fontSize={9} textAnchor="middle" className="fill-slate-500">{v}</text>
        ))}
      </>
    )
  } else if (g.soort === 'staven' || g.soort === 'gestapeld') {
    const n = g.soort === 'staven' ? g.staven.length : g.kolommen.length
    const w = (B - M.l - breed) / n
    yMax = mooi(g.soort === 'staven' ? Math.max(...g.staven.map((s) => s.waarde)) * 1.05 : Math.max(...g.kolommen.map((k) => k.waarden.reduce((a, b) => a + b, 0))))
    const y = schaal(0, yMax, H - M.b, M.t)
    if (g.soort === 'gestapeld') legenda = g.delen.map((d, i) => ({ naam: d, kleur: KLEUR[i] }))
    inhoud = (g.soort === 'staven' ? g.staven.map((s) => ({ label: s.label, waarden: [s.waarde] })) : g.kolommen).map((k, i) => {
      let top = 0
      return (
        <g key={i}>
          {k.waarden.map((v, j) => {
            const a = y(top)
            top += v
            return <rect key={j} x={M.l + i * w + w * 0.15} width={w * 0.7} y={y(top)} height={Math.max(0, a - y(top))} fill={KLEUR[j]} opacity={0.85} />
          })}
          <text x={M.l + i * w + w / 2} y={H - M.b + 13} fontSize={9} textAnchor="middle" className="fill-slate-500">{k.label}</text>
        </g>
      )
    })
  }
  const y = schaal(yMin, yMax, H - M.b, M.t)
  return (
    <figure className="space-y-1">
      <figcaption className="text-sm font-semibold">{g.titel}</figcaption>
      <svg viewBox={`0 0 ${B} ${H}`} className="w-full max-w-xl" role="img" aria-label={g.titel}>
        <line x1={M.l} y1={H - M.b} x2={B - breedte(g)} y2={H - M.b} className="stroke-slate-400" />
        <line x1={M.l} y1={M.t} x2={M.l} y2={H - M.b} className="stroke-slate-400" />
        {rondeStreepjes(yMax).map((v, i) => (
          <g key={i}>
            <line x1={M.l - 3} x2={M.l} y1={y(v)} y2={y(v)} className="stroke-slate-400" />
            <text x={M.l - 5} y={y(v) + 3} fontSize={9} textAnchor="end" className="fill-slate-500">{kort(v)}</text>
          </g>
        ))}
        {g.soort === 'spreiding' && (() => {
          const as = rondeAs(Math.min(...g.punten.map((p) => p.x)), Math.max(...g.punten.map((p) => p.x)))
          const x = xs(as.van, as.tot)
          return as.ticks.map((v, i) => <text key={i} x={x(v)} y={H - M.b + 13} fontSize={9} textAnchor="middle" className="fill-slate-500">{kort(v)}</text>)
        })()}
        {inhoud}
        <text x={(M.l + B) / 2} y={H - 6} fontSize={10} textAnchor="middle" className="fill-slate-600 dark:fill-slate-300">{g.x}</text>
        <text x={12} y={(M.t + H - M.b) / 2} fontSize={10} textAnchor="middle" transform={`rotate(-90 12 ${(M.t + H - M.b) / 2})`} className="fill-slate-600 dark:fill-slate-300">{g.y}</text>
        {g.soort === 'lijnen' && g.y2 && <text x={B - 6} y={(M.t + H - M.b) / 2} fontSize={10} textAnchor="middle" transform={`rotate(90 ${B - 6} ${(M.t + H - M.b) / 2})`} className="fill-slate-600 dark:fill-slate-300">{g.y2}</text>}
      </svg>
      {legenda.length > 0 && (
        <ul className="flex flex-wrap gap-3 text-xs">
          {legenda.map((l) => (
            <li key={l.naam} className="flex items-center gap-1">
              <svg width="20" height="8" aria-hidden><line x1="0" y1="4" x2="20" y2="4" stroke={l.kleur} strokeWidth={3} strokeDasharray={l.streep ? '4 3' : undefined} /></svg>
              {l.naam}
            </li>
          ))}
        </ul>
      )}
    </figure>
  )
}
const breedte = (g: GrafiekT) => (g.soort === 'lijnen' && g.reeksen.some((r) => r.rechts) ? M.r + 36 : M.r)

/** Tijdlijn: elke persoon een balk van instap tot uitstap; een kruis = ziek (daarna niet meer at risk). */
export function Tijdlijn({ t, metJaren = false }: { t: TijdlijnT; metJaren?: boolean }) {
  const rij = 26
  const h = 30 + t.personen.length * rij
  const x = schaal(t.van, t.tot, 70, B - 50)
  const jaren = Array.from({ length: t.tot - t.van + 1 }, (_, i) => t.van + i)
  return (
    <figure>
      <svg viewBox={`0 0 ${B} ${h}`} className="w-full max-w-xl" role="img" aria-label="Tijdlijn van de deelnemers">
        {jaren.map((j) => (
          <g key={j}>
            <line x1={x(j)} x2={x(j)} y1={14} y2={h - 6} className="stroke-slate-200 dark:stroke-slate-700" />
            <text x={x(j)} y={10} fontSize={9} textAnchor="middle" className="fill-slate-500">{j}</text>
          </g>
        ))}
        {t.personen.map((p, i) => {
          const y = 26 + i * rij
          const eind = p.ziek ?? p.uit
          return (
            <g key={p.naam}>
              <text x={4} y={y + 4} fontSize={10} className="fill-slate-700 dark:fill-slate-200">{p.naam}</text>
              <line x1={x(p.in)} x2={x(eind)} y1={y} y2={y} stroke={KLEUR[0]} strokeWidth={6} strokeLinecap="round" />
              {p.ziek !== undefined && <line x1={x(p.ziek)} x2={x(p.uit)} y1={y} y2={y} className="stroke-slate-300 dark:stroke-slate-600" strokeWidth={2} strokeDasharray="3 3" />}
              {p.ziek !== undefined && <text x={x(p.ziek)} y={y + 4} fontSize={13} textAnchor="middle" fill="#dc2626" fontWeight="bold">✕</text>}
              <text x={B - 46} y={y + 4} fontSize={9} className="fill-slate-500">{metJaren ? `${nl(eind - p.in)} j` : ''}</text>
            </g>
          )
        })}
      </svg>
      <figcaption className="text-xs text-slate-500">Groene balk = at risk. ✕ = diagnose (daarna niet meer at risk). {t.personen.some((p) => p.reden) && t.personen.map((p) => `${p.naam}: ${p.reden}`).join(' · ')}</figcaption>
    </figure>
  )
}

/** Rothman: elke taart is een voldoende oorzaak; elk stuk een componentoorzaak. */
export function Taart({ t }: { t: Taarten }) {
  const letters = [...new Set(t.taarten.flat())].sort()
  const kleur = (l: string) => KLEUR[letters.indexOf(l) % KLEUR.length]
  return (
    <div className="flex flex-wrap gap-4">
      {t.taarten.map((taart, i) => {
        const r = 46
        const n = taart.length
        return (
          <figure key={i} className="text-center">
            <svg viewBox="-50 -50 100 100" width="110" height="110" role="img" aria-label={`Taart ${i + 1}: ${taart.join(', ')}`}>
              {taart.map((l, j) => {
                const a0 = (2 * Math.PI * j) / n - Math.PI / 2
                const a1 = (2 * Math.PI * (j + 1)) / n - Math.PI / 2
                const groot = a1 - a0 > Math.PI ? 1 : 0
                const mid = (a0 + a1) / 2
                return (
                  <g key={l}>
                    {n === 1 ? <circle r={r} fill={kleur(l)} opacity={0.8} /> : <path d={`M0 0 L${r * Math.cos(a0)} ${r * Math.sin(a0)} A${r} ${r} 0 ${groot} 1 ${r * Math.cos(a1)} ${r * Math.sin(a1)} Z`} fill={kleur(l)} opacity={0.8} stroke="white" strokeWidth={1.5} />}
                    <text x={n === 1 ? 0 : 27 * Math.cos(mid)} y={(n === 1 ? 0 : 27 * Math.sin(mid)) + 5} fontSize={15} fontWeight="bold" textAnchor="middle" fill="white">{l}</text>
                  </g>
                )
              })}
            </svg>
            <figcaption className="text-xs">Voldoende oorzaak {['I', 'II', 'III', 'IV', 'V'][i]}</figcaption>
          </figure>
        )
      })}
    </div>
  )
}

export default function Visueel({ v }: { v: VisueelT }) {
  return (
    <div className="space-y-3">
      {v.tabellen?.map((t, i) => <Tabel key={i} t={t} />)}
      {v.grafiek && <Grafiek g={v.grafiek} />}
      {v.tijdlijn && <Tijdlijn t={v.tijdlijn} />}
      {v.taarten && <Taart t={v.taarten} />}
    </div>
  )
}
