// Een beeld uit public/figs-morf/ met afdekvlakken (maskers), eventueel horizontaal gespiegeld, met een omkaderd paneel
// en een klik-callback in de getoonde coördinaten (0–1). De maskers worden mee gespiegeld (ze zitten in het beeld zelf).
import type { MouseEvent } from 'react'

export type Vlak = { x: number; y: number; w: number; h: number }

export const figPad = (bestand: string) => `${import.meta.env.BASE_URL}figs-morf/${bestand}`

/** Een vlak in getoonde coördinaten (na spiegelen). */
export const getoond = (v: Vlak, gespiegeld: boolean): Vlak => (gespiegeld ? { ...v, x: 1 - v.x - v.w } : v)

export default function Beeld({ bestand, maskers = [], gespiegeld = false, paneel, punt, onKlik, alt, className }: {
  bestand: string
  maskers?: Vlak[]
  gespiegeld?: boolean
  /** omkaderd paneel (in beeldcoördinaten, vóór spiegelen) */
  paneel?: Vlak & { kleur?: 'accent' | 'juist' | 'fout' }
  /** een geklikt punt (getoonde coördinaten) */
  punt?: { x: number; y: number; juist?: boolean }
  onKlik?: (x: number, y: number) => void
  alt: string
  className?: string
}) {
  const klik = onKlik
    ? (e: MouseEvent<HTMLDivElement>) => {
        const r = e.currentTarget.getBoundingClientRect()
        onKlik((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height)
      }
    : undefined
  const p = paneel && getoond(paneel, gespiegeld)
  const randKleur = paneel?.kleur === 'juist' ? 'border-emerald-500' : paneel?.kleur === 'fout' ? 'border-rose-500' : 'border-teal-500'
  return (
    <div className={`relative mx-auto w-fit max-w-full select-none overflow-hidden rounded-xl bg-white ring-1 ring-slate-200 dark:ring-slate-700 ${onKlik ? 'cursor-crosshair' : ''} ${className ?? ''}`} onClick={klik}>
      <div style={gespiegeld ? { transform: 'scaleX(-1)' } : undefined} className="relative">
        <img src={figPad(bestand)} alt={alt} className="block max-h-[60vh] w-auto max-w-full" draggable={false} />
        {maskers.map((m, i) => (
          <span key={i} aria-hidden className="absolute bg-zinc-700 dark:bg-zinc-600" style={{ left: `${m.x * 100}%`, top: `${m.y * 100}%`, width: `${m.w * 100}%`, height: `${m.h * 100}%` }} />
        ))}
      </div>
      {p && <span aria-hidden className={`pointer-events-none absolute rounded-md border-2 border-dashed ${randKleur}`} style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%`, width: `${p.w * 100}%`, height: `${p.h * 100}%` }} />}
      {punt && <span aria-hidden className={`pointer-events-none absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow ${punt.juist === undefined ? 'bg-teal-600' : punt.juist ? 'bg-emerald-600' : 'bg-rose-600'}`} style={{ left: `${punt.x * 100}%`, top: `${punt.y * 100}%` }} />}
    </div>
  )
}
