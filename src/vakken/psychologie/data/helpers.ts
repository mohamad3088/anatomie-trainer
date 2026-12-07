// Korte schrijfwijze voor de inhoud.
import type { Begrip, Familie, Kort, Stelgroep } from '../types'

export const b = (id: string, naam: string, def: string, kenmerk: string, situaties: string[], extra: Partial<Begrip> = {}): Begrip => ({ id, naam, def, kenmerk, situaties, ...extra })

export const familie = (id: string, sectie: string, titel: string, stam: string[], begrippen: Begrip[], extra: Partial<Familie> = {}): Familie => ({
  id,
  hoofdstuk: Number(/^ps(\d+)/.exec(sectie)![1]),
  sectie,
  titel,
  stam,
  begrippen,
  ...extra,
})

export const groep = (id: string, sectie: string, over: string, waar: string[], fout: [string, string][], klassieker?: string): Stelgroep => ({
  id,
  hoofdstuk: Number(/^ps(\d+)/.exec(sectie)![1]),
  sectie,
  over,
  waar,
  fout,
  klassieker,
})

/** Koppelt elke vraag aan het hoofdstuk uit haar sectie. */
export const metHoofdstuk = (lijst: Kort[]) => lijst.map((vraag) => ({ hoofdstuk: Number(/^ps(\d+)/.exec(vraag[1])![1]), vraag }))
