// Het oorzaak-gevolgnetwerk als SVG: vaste knopen (HR, SV, CO, MAP, SVR, …), pijlen die oplichten per stap.
// Alles komt uit ./model.ts; de tekening rekent niets zelf uit.
import { IN_NETWERK, KNOPEN, PIJL, SCENARIO, VARIABELEN, pijlenVan, type Bron, type Fase, type Richting, type VarId } from '../model'

const B = 92 // breedte van een knoop
const H = 28
const OORZAAK_B = 236

/** kortere namen in de knopen (de volledige naam staat in de vraag en de uitleg) */
const SVG_LABEL: Partial<Record<VarId, string>> = { baro: 'Baroreceptor', VR: 'Ven. return' }

const halve = (id: Bron) => (id === 'oorzaak' ? OORZAAK_B / 2 : B / 2)

/** Punt op de rand van de knoop richting (dx, dy). */
function rand(id: Bron, dx: number, dy: number) {
  const p = KNOPEN[id]!
  const hw = halve(id), hh = H / 2
  const t = Math.min(dx ? hw / Math.abs(dx) : Infinity, dy ? hh / Math.abs(dy) : Infinity)
  return { x: p.x + dx * t, y: p.y + dy * t }
}

/** Raakt de kromme (punten) een andere knoop dan begin en eind? */
function raakt(punten: { x: number; y: number }[], van: Bron, naar: VarId) {
  return (Object.keys(KNOPEN) as (VarId | 'oorzaak')[]).some((k) => {
    if (k === van || k === naar) return false
    const p = KNOPEN[k]!, hw = halve(k) + 3, hh = H / 2 + 3
    return punten.some((q) => Math.abs(q.x - p.x) < hw && Math.abs(q.y - p.y) < hh)
  })
}

/** Pad van een pijl (gebogen, met een grotere bocht als hij anders door een knoop zou lopen) en de pijlkop. */
function pijlPad(van: Bron, naar: VarId) {
  if (van === 'MAP' && naar === 'baro') {
    // rond de rechterkant, buiten de andere knopen
    return { d: 'M 392 344 C 495 344, 495 88, 426 88', eind: { x: 426, y: 88 }, richting: { x: -1, y: 0 } }
  }
  const a = KNOPEN[van]!, b = KNOPEN[naar]!
  const dx = b.x - a.x, dy = b.y - a.y
  const s = rand(van, dx, dy)
  const e0 = rand(naar, -dx, -dy)
  const lengte = Math.hypot(e0.x - s.x, e0.y - s.y) || 1
  const ux = (e0.x - s.x) / lengte, uy = (e0.y - s.y) / lengte
  const e = { x: e0.x - ux * 2, y: e0.y - uy * 2 }
  const klein = Math.min(18, lengte * 0.12)
  let c = { x: (s.x + e.x) / 2, y: (s.y + e.y) / 2 }
  for (const bocht of [klein, -klein, 40, -40, 65, -65, 90, -90]) {
    const kand = { x: (s.x + e.x) / 2 - uy * bocht, y: (s.y + e.y) / 2 + ux * bocht }
    const punten = Array.from({ length: 21 }, (_, i) => { const t = i / 20; return { x: (1 - t) ** 2 * s.x + 2 * (1 - t) * t * kand.x + t * t * e.x, y: (1 - t) ** 2 * s.y + 2 * (1 - t) * t * kand.y + t * t * e.y } })
    c = kand
    if (!raakt(punten.slice(2, -2), van, naar)) break
  }
  const rl = Math.hypot(e.x - c.x, e.y - c.y) || 1
  return { d: `M ${s.x.toFixed(1)} ${s.y.toFixed(1)} Q ${c.x.toFixed(1)} ${c.y.toFixed(1)} ${e.x.toFixed(1)} ${e.y.toFixed(1)}`, eind: e, richting: { x: (e.x - c.x) / rl, y: (e.y - c.y) / rl } }
}

const KLEUR: Record<Richting, { rand: string; vul: string; tekst: string; lijn: string }> = {
  op: { rand: 'stroke-teal-600 dark:stroke-teal-400', vul: 'fill-teal-50 dark:fill-teal-950', tekst: 'fill-teal-700 dark:fill-teal-300', lijn: 'stroke-teal-600 dark:stroke-teal-400' },
  neer: { rand: 'stroke-rose-600 dark:stroke-rose-400', vul: 'fill-rose-50 dark:fill-rose-950', tekst: 'fill-rose-700 dark:fill-rose-300', lijn: 'stroke-rose-600 dark:stroke-rose-400' },
  gelijk: { rand: 'stroke-slate-500 dark:stroke-slate-400', vul: 'fill-slate-100 dark:fill-slate-800', tekst: 'fill-slate-700 dark:fill-slate-200', lijn: 'stroke-slate-500 dark:stroke-slate-400' },
}
const PIJLKOP: Record<Richting, string> = { op: 'fill-teal-600 dark:fill-teal-400', neer: 'fill-rose-600 dark:fill-rose-400', gelijk: 'fill-slate-500 dark:fill-slate-400' }

export type NetwerkProps = {
  scenario: string
  fase: string
  /** hoeveel effecten (in volgorde) zichtbaar zijn; standaard alles */
  toon?: number
  /** index van het effect dat nu oplicht */
  actief?: number
  /** variabelen waarnaar gevraagd wordt (met een vraagteken, zolang ze verborgen zijn) */
  vraag?: VarId[]
}

export function faseVan(scenario: string, fase: string): Fase | undefined {
  return SCENARIO[scenario]?.fasen.find((f) => f.id === fase)
}

export default function Netwerk({ scenario, fase, toon, actief, vraag = [] }: NetwerkProps) {
  const sc = SCENARIO[scenario]
  const f = faseVan(scenario, fase)
  if (!sc || !f) return null
  const zichtbaar = toon ?? f.effecten.length
  const richting = new Map<VarId, { r: Richting; stap: number }>()
  f.effecten.forEach((x, i) => { if (i < zichtbaar) richting.set(x.v, { r: x.r, stap: i }) })
  const pijlen = pijlenVan(f).filter((p) => p.stap < zichtbaar && p.van !== 'oorzaak' && IN_NETWERK(p.naar))
  // knopen die rechtstreeks door de oorzaak veranderen: korte donkere pijl van boven (geen lange lijnen door het netwerk)
  const direct = new Set(f.effecten.filter((x, i) => i < zichtbaar && x.door.includes('oorzaak')).map((x) => x.v))
  const extra = f.effecten.map((x, i) => ({ ...x, i })).filter((x) => !IN_NETWERK(x.v))
  const label = `Oorzaak-gevolgnetwerk: ${sc.naam}, ${f.naam}. ` + f.effecten.slice(0, zichtbaar).map((x) => `${VARIABELEN[x.v].kort} ${x.r === 'op' ? 'stijgt' : x.r === 'neer' ? 'daalt' : 'blijft gelijk'}`).join(', ')

  return (
    <figure className="mx-auto w-full max-w-2xl space-y-2">
      <div className="overflow-x-auto">
        <svg viewBox="0 0 500 368" className="h-auto w-full min-w-[440px] text-slate-800 dark:text-slate-100" role="img" aria-label={label} fontSize="12">
          {/* pijlen onder de knopen */}
          {pijlen.map((p, k) => {
            const { d, eind, richting: u } = pijlPad(p.van, p.naar)
            const r = richting.get(p.naar)!.r
            const nu = p.stap === actief
            const kop = `${eind.x},${eind.y} ${eind.x - u.x * 8 - u.y * 4},${eind.y - u.y * 8 + u.x * 4} ${eind.x - u.x * 8 + u.y * 4},${eind.y - u.y * 8 - u.x * 4}`
            return (
              <g key={k} className={actief !== undefined && !nu ? 'opacity-35' : ''}>
                <path d={d} fill="none" className={KLEUR[r].lijn} strokeWidth={nu ? 3 : 1.6} />
                <polygon points={kop} className={PIJLKOP[r]} />
              </g>
            )
          })}
          {/* oorzaak */}
          <g>
            <rect x={250 - OORZAAK_B / 2} y={24 - H / 2} width={OORZAAK_B} height={H} rx="14" className="fill-slate-800 dark:fill-slate-100" />
            <text x="250" y="28" textAnchor="middle" fontWeight="700" className="fill-white dark:fill-slate-900">{sc.oorzaak}</text>
          </g>
          {(Object.keys(KNOPEN) as (VarId | 'oorzaak')[]).filter((k): k is VarId => k !== 'oorzaak').map((v) => {
            const p = KNOPEN[v]!
            const x = richting.get(v)
            const gevraagd = vraag.includes(v) && !x
            const k = x ? KLEUR[x.r] : null
            const nu = x && x.stap === actief
            return (
              <g key={v} className={actief !== undefined && x && !nu ? 'opacity-70' : ''}>
                <rect x={p.x - B / 2} y={p.y - H / 2} width={B} height={H} rx="7"
                  className={k ? `${k.vul} ${k.rand}` : gevraagd ? 'fill-amber-50 stroke-amber-500 dark:fill-amber-950 dark:stroke-amber-400' : 'fill-white stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-600'}
                  strokeWidth={nu || gevraagd ? 2.5 : 1.2} strokeDasharray={gevraagd ? '4 3' : undefined} />
                {direct.has(v) && <g className="fill-slate-800 stroke-slate-800 dark:fill-slate-100 dark:stroke-slate-100"><line x1={p.x - B / 2 + 12} y1={p.y - H / 2 - 13} x2={p.x - B / 2 + 12} y2={p.y - H / 2 - 5} strokeWidth="2.5" /><polygon points={`${p.x - B / 2 + 12},${p.y - H / 2 - 1} ${p.x - B / 2 + 7},${p.y - H / 2 - 7} ${p.x - B / 2 + 17},${p.y - H / 2 - 7}`} /></g>}
                <text x={p.x} y={p.y + 4} textAnchor="middle" className={x ? k!.tekst : 'fill-current'} opacity={x || gevraagd ? 1 : 0.6}>{SVG_LABEL[v] ?? VARIABELEN[v].kort}</text>
                {(x || gevraagd) && (
                  <g>
                    <circle cx={p.x + B / 2 - 3} cy={p.y - H / 2 + 1} r="9" className={x ? `${k!.vul} ${k!.rand}` : 'fill-amber-50 stroke-amber-500 dark:fill-amber-950 dark:stroke-amber-400'} strokeWidth="1.5" />
                    <text x={p.x + B / 2 - 3} y={p.y - H / 2 + 5.5} textAnchor="middle" fontSize="12" fontWeight="700" className={x ? k!.tekst : 'fill-amber-600 dark:fill-amber-400'}>{x ? PIJL[x.r] : '?'}</text>
                  </g>
                )}
              </g>
            )
          })}
        </svg>
      </div>
      {extra.length > 0 && (
        <ul className="flex flex-wrap justify-center gap-1.5 text-xs" aria-label="Andere gevolgen">
          {extra.map((x) => {
            const zien = x.i < zichtbaar
            const gevraagd = vraag.includes(x.v) && !zien
            return (
              <li key={x.v} className={`rounded-lg border px-2 py-1 ${zien ? (x.r === 'op' ? 'border-teal-500 bg-teal-50 text-teal-800 dark:bg-teal-950 dark:text-teal-200' : x.r === 'neer' ? 'border-rose-500 bg-rose-50 text-rose-800 dark:bg-rose-950 dark:text-rose-200' : 'border-slate-400 bg-slate-100 dark:bg-slate-800') : gevraagd ? 'border-dashed border-amber-500 bg-amber-50 dark:bg-amber-950' : 'border-slate-200 text-slate-400 dark:border-slate-700'} ${x.i === actief ? 'ring-2 ring-teal-500' : ''}`}>
                {VARIABELEN[x.v].kort} {zien ? PIJL[x.r] : gevraagd ? '?' : ''}
              </li>
            )
          })}
        </ul>
      )}
      <figcaption className="flex flex-wrap justify-center gap-3 text-xs text-slate-500 dark:text-slate-400">
        <span><b className="text-teal-600 dark:text-teal-400">↑</b> stijgt</span>
        <span><b className="text-rose-600 dark:text-rose-400">↓</b> daalt</span>
        <span><b>=</b> ongeveer gelijk</span>
        <span>tegenover normaal</span>
        <span><b>▼</b> rechtstreeks door de oorzaak</span>
      </figcaption>
    </figure>
  )
}
