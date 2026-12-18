// De dagelijkse sessie (puur): vervallen kaarten + nieuwe kaarten (proefexamenvragen eerst, dan herkennen,
// uitzonderingen en doorbraak), om beurt per vraagsoort zodat herkennen, regels, doorbraak en theorie afwisselen.
// Tekenen en open vragen hebben hun eigen pagina (Tekenen) en zitten niet in de reeks.
import { State } from 'ts-fsrs'
import type { KaartRec } from '../../lib/db'
import { shuffle, type Rng } from '../../lib/questions'
import { isReeksVorm, type MorfSpec } from './kaarten'

export type Plan = { due: string[]; nieuw: string[]; volgorde: MorfSpec[] }

const PRIORITEIT = (s: MorfSpec) => (s.proef ? 0 : s.vraagSoort === 'herkennen' ? 1 : s.vraagSoort === 'regels' ? 2 : s.vraagSoort === 'doorbraak' ? 3 : 4)

export function planMorf(p: { specs: readonly MorfSpec[]; kaarten: Map<string, KaartRec>; now: Date; nieuwPerDag: number; maxPerSessie: number; rng?: Rng }): Plan {
  const rng = p.rng ?? Math.random
  const lijst = p.specs.filter((s) => s.fsrs && isReeksVorm(s))
  const grens = p.now.getTime() + 20 * 60 * 1000
  const due = lijst
    .filter((s) => { const k = p.kaarten.get(s.id); return !!k && k.state !== State.New && k.due.getTime() <= (k.state === State.Review ? p.now.getTime() : grens) })
    .sort((a, b) => p.kaarten.get(a.id)!.due.getTime() - p.kaarten.get(b.id)!.due.getTime())
  const dag = new Date(p.now)
  dag.setHours(0, 0, 0, 0)
  const vandaag = [...p.kaarten.values()].filter((k) => k.id.startsWith('mo:') && k.eersteKeer >= dag.getTime()).length
  const nieuw = shuffle(lijst.filter((s) => !p.kaarten.has(s.id) && !s.teControleren), rng)
    .sort((a, b) => PRIORITEIT(a) - PRIORITEIT(b))
    .slice(0, Math.max(0, p.nieuwPerDag - vandaag))
  // om de beurt per vraagsoort (interleaving), vervallen eerst binnen elke soort
  const perSoort = new Map<string, MorfSpec[]>()
  for (const s of [...due, ...nieuw]) perSoort.set(s.vraagSoort, [...(perSoort.get(s.vraagSoort) ?? []), s])
  const rijen = shuffle([...perSoort.values()], rng)
  const volgorde: MorfSpec[] = []
  for (let i = 0; volgorde.length < p.maxPerSessie && rijen.some((r) => r[i]); i++) for (const r of rijen) if (r[i] && volgorde.length < p.maxPerSessie) volgorde.push(r[i])
  return { due: due.map((s) => s.id), nieuw: nieuw.map((s) => s.id), volgorde }
}
