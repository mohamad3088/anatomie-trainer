// Oefenreeksen zonder herhaling: eerst elke kaart één keer, daarna alleen kaarten die nog een andere variant hebben.
import { shuffle, type Rng } from '../../lib/questions'
import { variantenVan, type PsySpec } from './kaarten'

export function oefenLijst(pool: readonly PsySpec[], n: number, rng: Rng = Math.random): PsySpec[] {
  const max = new Map(pool.map((s) => [s.id, variantenVan(s)]))
  const uit: PsySpec[] = []
  for (let ronde = 0; uit.length < n; ronde++) {
    const kan = pool.filter((s) => ronde < max.get(s.id)!)
    if (!kan.length) break
    uit.push(...shuffle([...kan], rng).slice(0, n - uit.length))
  }
  return uit
}
