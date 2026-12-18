// Tekent de `visual` van een opgave per `soort`. Fase 3b voegt tekeningen toe aan TEKENAARS (SPSS-tabel, roos, plots …).
// Een onbekende soort geeft een veilige, neutrale melding in plaats van een fout.
import type { ReactNode } from 'react'
import type { Opgave } from '../types'

type Visual = NonNullable<Opgave['visual']>

/** soort → tekening. Leeg in fase 3a. */
export const TEKENAARS: Record<string, (data: unknown) => ReactNode> = {}

export default function Visueel({ v }: { v: Visual }) {
  const teken = TEKENAARS[v.soort]
  if (teken) return <figure className="overflow-x-auto">{teken(v.data)}</figure>
  return (
    <p className="rounded-lg border border-dashed border-slate-300 px-3 py-2 text-sm text-slate-500 dark:border-slate-600 dark:text-slate-400">
      Bij deze vraag hoort een figuur ({v.soort}) die hier nog niet getekend kan worden.
    </p>
  )
}
