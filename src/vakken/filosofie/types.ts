// Gedeelde vormen voor de oefenvormen van Filosofie (handgeschreven en gegenereerde stellingen gebruiken dezelfde weergave).
import type { Afleider } from './schema'

/** Een stelling zoals de stellingentrainer ze toont (uit de bank of uit de stellingengenerator). */
export type StellingOpgave = {
  id: string
  tekst: string
  juist: boolean
  /** bij fout: het foute woord of de woordgroep (komt precies één keer voor in `tekst`) */
  foutWoord?: string
  correct?: string
  correctAfleiders?: Afleider[]
  /** het modelantwoord (1–2 zinnen) */
  reden: string
  /** bij juist: 3 foute redenen */
  redenAfleiders?: Afleider[]
  /** bij juist: de vraag van stap b (standaard "Waarom is de stelling juist?") */
  redenVraag?: string
  uitleg: string
  concepten: string[]
  bron: string
  teControleren: boolean
  /** bij de generator: de uitspraak waaruit de stelling komt */
  uitspraak?: string
}

/** Hoe moeilijk de generator het maakt: 1 = willekeurige afleiders, 2–3 = eerst leden uit hetzelfde hoofdstuk. */
export type Moeilijkheid = 1 | 2 | 3
