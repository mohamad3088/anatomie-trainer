// Rooster van bouwstenen bij een open vraag, gegroepeerd per onderdeel van het skelet. Voorgevinkt via trefwoorden;
// de student bevestigt zelf (geen AI-beoordeling).
import Md from '../../epidemiologie/ui/Md'
import { roosterFractie } from '../score'
import type { Bouwsteen } from '../schema'

const nl = (x: number) => String(Math.round(x * 10) / 10).replace('.', ',')

export function Rooster({ bouwstenen, skelet, aan, zet, alleenLezen = false }: { bouwstenen: Bouwsteen[]; skelet?: string[]; aan: number[]; zet?: (a: number[]) => void; alleenLezen?: boolean }) {
  const totaal = bouwstenen.reduce((s, b) => s + b.gewicht, 0)
  let vorige = -1
  return (
    <div className="space-y-2">
      <ul className="space-y-1.5">
        {bouwstenen.map((b, i) => {
          const kop = skelet && b.skelet !== vorige ? skelet[b.skelet] : null
          vorige = b.skelet
          return (
            <li key={b.id}>
              {kop && <p className="pt-2 text-xs font-semibold text-slate-500">{kop}</p>}
              <label className={`flex items-start gap-2 rounded-lg border px-2 py-1.5 text-sm ${aan.includes(i) ? 'border-emerald-400 bg-emerald-50/60 dark:border-emerald-700 dark:bg-emerald-950/30' : 'border-slate-200 dark:border-slate-700'}`}>
                <input type="checkbox" className="mt-1" disabled={alleenLezen} checked={aan.includes(i)} onChange={() => zet?.(aan.includes(i) ? aan.filter((x) => x !== i) : [...aan, i])} />
                <span className="min-w-0 flex-1"><Md tekst={b.tekst} /></span>
                <span className="shrink-0 text-xs font-semibold tabular-nums text-slate-500">{nl(b.gewicht)}</span>
              </label>
            </li>
          )
        })}
      </ul>
      <p className="text-sm font-semibold tabular-nums">Score: {nl(roosterFractie(bouwstenen, aan) * totaal)} / {nl(totaal)} ({nl(roosterFractie(bouwstenen, aan) * 10)}/10)</p>
    </div>
  )
}
