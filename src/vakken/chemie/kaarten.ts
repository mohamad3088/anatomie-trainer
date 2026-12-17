// De kaarten van chemie. Een kaart is een vaardigheid met een pool van varianten: `maak(rng, moeilijkheid)` geeft
// telkens een opgave, en `gezien.ts` zorgt dat ongeziene varianten eerst komen. Kaart-id's (nooit hernoemen):
//   ch:gen:<naam>   generator          ch:hand:<id>  handgeschreven vraag
//   ch:ex:<id>      oude examenvraag   ch:stel:<id>  stelling/misvatting
import type { KaartSpec, Rng } from '../../lib/questions'
import { shuffle } from '../../lib/questions'
import { VOORBEELDEN } from './data/voorbeelden'
import { maakOngezien, onthoud } from './gezien'
import { KAART_PREFIX, type ChemHoofdstuk, type Herkomst, type Moeilijkheid, type Opgave, type Vaardigheid } from './types'

export const CHEM_PREFIX = 'ch:'

export type ChemKaart = {
  id: string
  herkomst: Herkomst
  hoofdstuk: ChemHoofdstuk
  sectie: string
  vaardigheid: Vaardigheid
  moeilijkheid: Moeilijkheid
  klassieker?: boolean
  /** tijdelijke voorbeeldvraag (fase 1) */
  demo?: boolean
  maak: (rng: Rng, moeilijkheid: Moeilijkheid) => Opgave
}

/** Herkomst uit het id; null als het id niet in het schema past. */
export function herkomstVan(id: string): Herkomst | null {
  for (const [h, p] of Object.entries(KAART_PREFIX) as [Herkomst, string][]) if (id.startsWith(p) && id.length > p.length) return h
  return null
}

/** Een vaste opgave als kaart: elke keer dezelfde inhoud, de opties in een andere volgorde. */
function vast(id: string, o: Opgave, extra: Partial<ChemKaart> = {}): ChemKaart {
  const herkomst = herkomstVan(id)
  if (!herkomst) throw new Error(`kaart-id past niet in het schema: ${id}`)
  return { id, herkomst, hoofdstuk: o.hoofdstuk, sectie: o.sectie, vaardigheid: o.vaardigheid, moeilijkheid: o.moeilijkheid, klassieker: o.klassieker, maak: () => o, ...extra }
}

export const KAARTEN: ChemKaart[] = [...VOORBEELDEN.map((v) => vast(v.id, v.opgave, { demo: true }))]
export const KAART = new Map(KAARTEN.map((k) => [k.id, k]))

/** Gedeelde kaartspecificatie (Dexie `kaarten`/`logs`). `type: "chem"` = eigen weergave (maakVraagVoor geeft null). */
export const specVan = (k: ChemKaart): KaartSpec => ({ id: k.id, type: 'chem', hoofdstuk: k.hoofdstuk, prof: 'goderis', soort: k.vaardigheid, fsrs: true })
export const CHEM_SPECS: KaartSpec[] = KAARTEN.map(specVan)

/**
 * De opgave die je nu krijgt: een ongeziene variant, met geschudde opties en redeneringen.
 * Wordt meteen als gezien onthouden.
 */
export function volgendeOpgave(k: ChemKaart, rng: Rng, moeilijkheid: Moeilijkheid = k.moeilijkheid): Opgave {
  const o = maakOngezien(k.id, () => k.maak(rng, moeilijkheid))
  onthoud(k.id, o.variant)
  return { ...o, opties: shuffle([...o.opties], rng), redeneringen: shuffle([...o.redeneringen], rng) }
}
