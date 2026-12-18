// Tekent `opgave.figuur` met de tekenaar uit het register; een onbekende soort toont alleen de beschrijving.
import type { Figuur as FiguurT } from '../../types'
import { TEKENAARS } from '.'

export function Figuur({ figuur }: { figuur: FiguurT }) {
  const teken = TEKENAARS[figuur.soort]
  return (
    <figure className="rounded-xl border border-slate-200 bg-white p-2 dark:border-slate-700 dark:bg-slate-900">
      {teken ? teken(figuur.data) : <p className="text-sm text-slate-500">{figuur.alt ?? 'Figuur'}</p>}
    </figure>
  )
}
