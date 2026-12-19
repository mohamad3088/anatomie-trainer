// Gedeelde stukjes van de tekeningen: kleuren en het aanklikbare merkteken (letter in een bolletje).
export const KLEUR = {
  aorta: 'var(--color-teal-600)',
  lv: 'currentColor',
  la: '#d97706',
  volume: '#7c3aed',
  ref: 'currentColor',
}

/** Wat een tekening nodig heeft om een aanklikvraag te tonen. */
export type DoelCtx = {
  kies?: (id: string) => void
  klaar: boolean
  gekozen?: string
  juist?: string
  labels?: Record<string, string>
}

export function Merk({ id, x, y, letter, ctx }: { id: string; x: number; y: number; letter: string; ctx?: DoelCtx }) {
  const juist = ctx?.klaar && id === ctx.juist
  const fout = ctx?.klaar && id === ctx.gekozen && id !== ctx.juist
  const kleur = juist ? '#059669' : fout ? '#e11d48' : 'var(--color-teal-600)'
  const label = ctx?.klaar && (juist || fout) ? ctx.labels?.[id] : undefined
  const klik = ctx?.kies ? () => ctx.kies?.(id) : undefined
  return (
    <g
      className={klik ? 'cursor-pointer' : undefined}
      onClick={klik}
      role={klik ? 'button' : undefined}
      tabIndex={klik ? 0 : undefined}
      aria-label={klik ? `Keuze ${letter}` : undefined}
      onKeyDown={klik ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); klik() } } : undefined}
    >
      <circle cx={x} cy={y} r={16} fill="transparent" />
      <circle cx={x} cy={y} r={9.5} className="fill-white dark:fill-slate-900" stroke={kleur} strokeWidth={2} />
      <text x={x} y={y + 3.5} textAnchor="middle" fontSize="10.5" fontWeight="700" fill={kleur}>{letter}</text>
      {label && (
        <text x={x} y={y + 22} textAnchor="middle" fontSize="9.5" fontWeight="600" fill={kleur} className="[paint-order:stroke] stroke-white dark:stroke-slate-900" strokeWidth={3}>{label}</text>
      )}
    </g>
  )
}
