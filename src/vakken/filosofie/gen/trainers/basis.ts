// Gedeelde vormen van de logische trainers van Filosofie (gen/trainers/*.ts). Elke trainer is een generator
// `(rng, moeilijkheid) => TrainerOpgave` met kaart-id `fi:gen:<naam>` (nooit hernoemen: voortgang).
// De waarheid komt uit code: elke trainer heeft een kleine tabel met de definities uit de samenvatting en rekent daarmee
// het juiste antwoord uit. Elke situatie komt uit de samenvatting (`bron` = "H<n> › kop") of is een neutrale situatie
// waarin alle gegevens expliciet staan. Elke foute optie krijgt een `waarom`.
import { shuffle, type Rng } from '../../../../lib/questions'
import type { Moeilijkheid } from '../../types'

export type TrainerOptie = { tekst: string; waarom: string; /** machinesleutel (voor de tests en de log) */ sleutel: string }
export type TrainerMk = TrainerOptie & { id: string; juist: boolean }

export type TrainerOpgave = {
  kaartId: string
  /** korte titel boven de kaart */
  label: string
  /** de situatie of de uitspraak (mag leeg) */
  situatie: string
  vraag: string
  opties: TrainerMk[]
  uitleg: string
  bron: string
  tags: string[]
  /** de gegevens waaruit het juiste antwoord berekend werd (voor de onafhankelijke controle in de test) */
  controle: Record<string, unknown>
}

export type TrainerGenerator = {
  id: string
  naam: string
  /** korte uitleg op de pagina Trainers */
  uitleg: string
  hoofdstuk: string
  /** de hoofdbron (voor de link op de pagina) */
  bron: string
  tags: string[]
  maak: (rng: Rng, moeilijkheid?: Moeilijkheid) => TrainerOpgave
}

export const kies = <T,>(a: readonly T[], rng: Rng): T => a[Math.floor(rng() * a.length)]

const norm = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim()

/** Juiste optie + 3 foute → 4 geschudde opties. Gooit een fout als de opties niet verschillend zijn (de tests vangen dat). */
export function opties(juist: TrainerOptie, fout: TrainerOptie[], rng: Rng): TrainerMk[] {
  const alle = [{ ...juist, juist: true }, ...fout.map((f) => ({ ...f, juist: false }))]
  if (alle.length !== 4) throw new Error(`trainer: ${alle.length} opties in plaats van 4`)
  if (new Set(alle.map((o) => norm(o.tekst))).size !== 4) throw new Error(`trainer: opties niet verschillend: ${alle.map((o) => o.tekst).join(' | ')}`)
  return shuffle(alle, rng).map((o, i) => ({ ...o, id: `o${i}` }))
}

/** Een situatie uit de samenvatting (met bron) of een neutrale situatie (bron = de definitie). */
export type Situatie<D> = { id: string; tekst: string; bron: string; uit: 'bron' | 'neutraal'; data: D; noot?: string }
