// De dagelijkse sessie: FSRS per kaart (zoals Anatomie I). Vervallen kaarten + nieuwe + zwakke, door elkaar
// (om de beurt hoofd-hals en lichaam, en geen twee keer dezelfde soort na elkaar als het anders kan).
// Nieuwe kaarten: eerst wat het vaakst op het examen komt (loopt_door, innerveert, tak_van, benoemen, strikvragen).
import { State } from 'ts-fsrs'
import type { KaartRec } from '../../lib/db'
import { shuffle, type Rng } from '../../lib/questions'
import type { OkSpec } from './kaarten'

export type Plan = { due: OkSpec[]; nieuw: OkSpec[]; zwak: OkSpec[]; volgorde: OkSpec[] }

/** hoe belangrijk is een soort kaart voor het examen (hoger = eerder als nieuwe kaart) */
export const PRIORITEIT: Record<string, number> = {
  loopt_door: 10, innerveert: 10, tak_van: 9, benoemen: 9, strik: 8, origo: 7, insertie: 7, functie: 7, soort_zenuw: 7,
  gevoel_van: 6, mondt_uit_in: 6, ligt_op_niveau: 6, route: 5, articuleert_met: 4, deel_van: 4, flashcard: 3,
}

export function planThk(p: {
  specs: readonly OkSpec[]
  kaarten: Map<string, KaartRec>
  now: Date
  nieuwPerDag: number
  maxPerSessie: number
  hoofdstukken: string[] | null
  metTwijfel: boolean
  /** flashcards: alleen vervallen (nieuwe start je op de flashcardpagina) */
  flashcards: boolean
  rng?: Rng
}): Plan {
  const rng = p.rng ?? Math.random
  const binnen = p.specs.filter((s) => s.fsrs && (!p.hoofdstukken || p.hoofdstukken.includes(s.hoofdstuk)) && (p.metTwijfel || !s.teControleren))
  const grens = p.now.getTime() + 20 * 60 * 1000
  const rec = (s: OkSpec) => p.kaarten.get(s.id)
  const due = binnen
    .filter((s) => { const k = rec(s); return !!k && k.state !== State.New && k.due.getTime() <= (k.state === State.Review ? p.now.getTime() : grens) && (s.herkomst !== 'fc' || p.flashcards) })
    .sort((a, b) => rec(a)!.due.getTime() - rec(b)!.due.getTime())
  const dag = new Date(p.now)
  dag.setHours(0, 0, 0, 0)
  const vandaag = binnen.filter((s) => s.herkomst !== 'fc' && (rec(s)?.eersteKeer ?? 0) >= dag.getTime()).length
  const nieuw = shuffle(binnen.filter((s) => s.herkomst !== 'fc' && !rec(s)), rng)
    .sort((a, b) => (PRIORITEIT[b.soort] ?? 0) - (PRIORITEIT[a.soort] ?? 0))
    .slice(0, Math.max(0, p.nieuwPerDag - vandaag))
  const zwak = binnen
    .filter((s) => { const k = rec(s); return !!k && k.lapses >= 2 && !due.includes(s) && s.herkomst !== 'fc' })
    .sort((a, b) => rec(b)!.lapses - rec(a)!.lapses)
    .slice(0, 5)
  const alles = [...due, ...nieuw, ...zwak].slice(0, p.maxPerSessie)
  return { due, nieuw, zwak, volgorde: meng(alles, rng) }
}

/** Om de beurt hoofd-hals en lichaam; zelfde soort niet na elkaar als het anders kan. */
export function meng(lijst: OkSpec[], rng: Rng): OkSpec[] {
  const rest = shuffle(lijst, rng)
  const uit: OkSpec[] = []
  while (rest.length) {
    const vorige = uit[uit.length - 1]
    let i = rest.findIndex((s) => !vorige || (s.regio !== vorige.regio && s.soort !== vorige.soort))
    if (i < 0) i = rest.findIndex((s) => !vorige || s.soort !== vorige.soort)
    if (i < 0) i = 0
    uit.push(rest.splice(i, 1)[0])
  }
  return uit
}
