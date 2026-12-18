// Tekent de `visual` van een opgave per `soort` (fase 3b: SPSS-tabellen, roos, forest en funnel plot).
// Een onbekende soort geeft een veilige, neutrale melding in plaats van een fout.
import type { ReactNode } from 'react'
import type { ForestData, FunnelData } from '../gen/forest'
import type { RoosData } from '../gen/roos'
import type { SpssTabel } from '../gen/spss'
import type { Opgave } from '../types'
import Forest from './visueel/Forest'
import Funnel from './visueel/Funnel'
import Roos from './visueel/Roos'
import Spss from './visueel/Spss'

type Visual = NonNullable<Opgave['visual']>

/** soort → tekening */
export const TEKENAARS: Record<string, (data: unknown) => ReactNode> = {
  spss: (d) => <Spss tabellen={d as SpssTabel[]} />,
  roos: (d) => <Roos d={d as RoosData} />,
  forest: (d) => <Forest d={d as ForestData} />,
  funnel: (d) => <Funnel d={d as FunnelData} />,
}

export default function Visueel({ v }: { v: Visual }) {
  const teken = TEKENAARS[v.soort]
  if (teken) return <figure className="overflow-x-auto">{teken(v.data)}</figure>
  return (
    <p className="rounded-lg border border-dashed border-slate-300 px-3 py-2 text-sm text-slate-500 dark:border-slate-600 dark:text-slate-400">
      Bij deze vraag hoort een figuur ({v.soort}) die hier nog niet getekend kan worden.
    </p>
  )
}
