// Hulp voor de pagina's Oefenen, Begrippen en Oude examens: kaarten uit de vragenbank als reeks voor ui/Reeks.tsx.
import { shuffle } from '../../../lib/questions'
import { maakBankVraag, type BankSpec } from '../bank'
import { logSpec } from '../bouw'
import { gezienVan } from '../gezien'
import { nummer } from '../inhoud'
import type { Item } from './Reeks'

export const bankItem = (s: BankSpec): Item => ({ vraag: maakBankVraag(s.id), spec: logSpec(s.id, nummer(s.hoofdstuk), s.concepten) })

/** Kies `aantal` kaarten: eerst wat je nog nooit zag (in deze browser), dan de rest; telkens geschud. */
export function kiesReeks(pool: readonly BankSpec[], aantal: number): BankSpec[] {
  const nieuw = shuffle(pool.filter((s) => !gezienVan(s.id).length))
  const oud = shuffle(pool.filter((s) => gezienVan(s.id).length))
  return [...nieuw, ...oud].slice(0, aantal)
}

/** `volgende` voor ui/Reeks.tsx: loopt de gekozen lijst af. */
export function volgendeUit(lijst: BankSpec[]) {
  let i = 0
  return () => bankItem(lijst[i++ % lijst.length])
}
