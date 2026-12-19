// De hemostase als aanklikbare SVG: primaire hemostase, intrinsiek, gemeenschappelijk, extrinsiek, natuurlijke
// antistolling en fibrinolyse. Knopen en pijlen komen uit data/cascade.ts. Klikken via pointer events (muis en touch).
import { KNOPEN, KNOOP, PIJLEN, type Groep, type Knoop } from '../data/cascade'

const KLEUR: Record<Groep, string> = {
  primair: 'var(--color-amber-500)',
  intrinsiek: 'var(--color-violet-500)',
  gemeenschappelijk: 'var(--color-teal-500)',
  extrinsiek: 'var(--color-sky-500)',
  antistolling: 'var(--color-emerald-500)',
  fibrinolyse: 'var(--color-rose-500)',
}

const BANDEN: { titel: string; y: number; h: number; tx: number; kleur: string }[] = [
  { titel: 'Primaire hemostase (bloedplaatjes)', y: 4, h: 122, tx: 8, kleur: KLEUR.primair },
  { titel: 'Secundaire hemostase (stollingscascade)', y: 136, h: 266, tx: 8, kleur: KLEUR.gemeenschappelijk },
  { titel: 'Natuurlijke antistolling', y: 412, h: 72, tx: 8, kleur: KLEUR.antistolling },
  { titel: 'Fibrinolyse', y: 494, h: 72, tx: 8, kleur: KLEUR.fibrinolyse },
]

const KOLOMMEN = [
  { titel: 'Intrinsiek', x: 58, kleur: KLEUR.intrinsiek },
  { titel: 'Gemeenschappelijk', x: 220, kleur: KLEUR.gemeenschappelijk },
  { titel: 'Extrinsiek', x: 382, kleur: KLEUR.extrinsiek },
]

/** Snijpunt van de lijn van het middelpunt naar (tx, ty) met de rand van de knoop. */
function rand(k: Knoop, tx: number, ty: number): [number, number] {
  const cx = k.x + k.w / 2, cy = k.y + k.h / 2
  const dx = tx - cx, dy = ty - cy
  const s = Math.min(dx ? k.w / 2 / Math.abs(dx) : Infinity, dy ? k.h / 2 / Math.abs(dy) : Infinity)
  return [cx + dx * s, cy + dy * s]
}

/** Pijlen die om andere knopen heen moeten. */
const ROUTE: Record<string, string> = {
  'ix>x': 'M108 298 H140 V198 H168',
  'ii>plug': 'M270 250 H316 V120',
}

export type CascadeProps = {
  /** knopen die oplichten (leermodus: getroffen stappen) */
  licht?: string[]
  /** aanklikken: roept kies(id) aan */
  kies?: (id: string) => void
  /** na het antwoord: juist doel groen, gekozen fout rood */
  juist?: string
  gekozen?: string
  /** geselecteerde knoop (leermodus) */
  actief?: string
  label?: string
}

export default function Cascade({ licht = [], kies, juist, gekozen, actief, label }: CascadeProps) {
  const dim = licht.length > 0
  const kleurVan = (k: Knoop) => (k.id === 'vitk' ? 'var(--color-slate-500)' : KLEUR[k.groep])
  return (
    <svg viewBox="0 0 440 572" className="mx-auto h-auto w-full min-w-[24rem] max-w-xl select-none" role="img" aria-label={label ?? 'Stollingscascade met primaire hemostase, intrinsieke, extrinsieke en gemeenschappelijke pathway, natuurlijke antistolling en fibrinolyse'} fill="currentColor" fontSize="11">
      <defs>
        <marker id="hemo-pijl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="currentColor" opacity="0.6" />
        </marker>
      </defs>
      {BANDEN.map((b) => (
        <g key={b.titel}>
          <rect x="1" y={b.y} width="438" height={b.h} rx="10" fill={b.kleur} opacity="0.06" stroke={b.kleur} strokeOpacity="0.35" />
          <text x={b.tx} y={b.y + 15} fontWeight="700" fontSize="11.5">{b.titel}</text>
        </g>
      ))}
      {KOLOMMEN.map((k) => <text key={k.titel} x={k.x} y="171" textAnchor="middle" fontSize="10.5" fontWeight="600" fill={k.kleur}>{k.titel}</text>)}
      {PIJLEN.filter((p) => p.soort !== 'remt').map((p) => {
        const a = KNOOP[p.van], b = KNOOP[p.naar]
        const route = ROUTE[`${p.van}>${p.naar}`]
        const streep = p.soort === 'activeert' ? undefined : '4 3'
        if (route) return <path key={p.van + p.naar} d={route} fill="none" stroke="currentColor" strokeOpacity="0.5" strokeDasharray={streep} markerEnd="url(#hemo-pijl)" />
        const [x1, y1] = rand(a, b.x + b.w / 2, b.y + b.h / 2)
        const [x2, y2] = rand(b, a.x + a.w / 2, a.y + a.h / 2)
        return <line key={p.van + p.naar} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeOpacity="0.5" strokeDasharray={streep} markerEnd="url(#hemo-pijl)" />
      })}
      <text x="321" y="146" fontSize="9" opacity="0.7">trombine activeert</text>
      <text x="321" y="156" fontSize="9" opacity="0.7">de plaatjes</text>
      {KNOPEN.map((k) => {
        const aan = licht.includes(k.id) || actief === k.id
        const isJuist = juist === k.id
        const isFout = gekozen !== undefined && gekozen === k.id && gekozen !== juist
        const kleur = kleurVan(k)
        const lijn = isJuist ? 'var(--color-emerald-600)' : isFout ? 'var(--color-rose-600)' : kleur
        const klik = kies ? () => kies(k.id) : undefined
        return (
          <g
            key={k.id}
            role={kies ? 'button' : undefined}
            tabIndex={kies ? 0 : undefined}
            aria-label={kies ? k.label : undefined}
            onPointerUp={klik}
            onKeyDown={kies ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); kies(k.id) } } : undefined}
            className={kies ? 'cursor-pointer [&:hover>rect]:opacity-100 focus:outline-none [&:focus-visible>rect]:stroke-[3]' : undefined}
            opacity={dim && !aan && !isJuist && !isFout ? 0.35 : 1}
          >
            <rect x={k.x} y={k.y} width={k.w} height={k.h} rx="7" fill={isJuist ? 'var(--color-emerald-500)' : isFout ? 'var(--color-rose-500)' : kleur} fillOpacity={aan || isJuist || isFout ? 0.35 : 0.13} stroke={lijn} strokeWidth={aan || isJuist || isFout ? 2.5 : 1.2} />
            <text x={k.x + k.w / 2} y={k.y + (k.h > 36 ? 17 : 15)} textAnchor="middle" fontWeight="700" fontSize="11.5">{k.label}</text>
            <text x={k.x + k.w / 2} y={k.y + (k.h > 36 ? 31 : 28)} textAnchor="middle" fontSize="9" opacity="0.8">{k.sub}</text>
          </g>
        )
      })}
    </svg>
  )
}
