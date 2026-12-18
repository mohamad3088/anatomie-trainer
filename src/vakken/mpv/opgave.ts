// Een kaart-id omzetten naar een concrete vraag: uit de bank (mp:v:) of vers gegenereerd (mp:gen:).
import { mulberry32 } from '../../lib/questions'
import { VRAAG_BY_KAART } from './bank'
import { GENERATOR_BY_ID } from './gen'
import type { Opgave } from './types'

export function opgaveVoor(id: string, seed = Math.floor(Math.random() * 2 ** 31)): Opgave | null {
  return VRAAG_BY_KAART.get(id) ?? GENERATOR_BY_ID.get(id)?.maak(mulberry32(seed)) ?? null
}
