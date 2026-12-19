// Antwoorden van de trainers als tekst (voor het logboek, het rapport en het verslag van het proefexamen).
// Een getal kan als getal (OpgaveKaart) of als getypte tekst (proefexamen) binnenkomen.
import { leesGetal, nl } from './basis'
import type { Antwoord, Json } from './types'

export const ingevuld = (g: Json | undefined) => g !== null && g !== undefined && !(typeof g === 'string' && !g.trim())

/** Het gegeven getal, of null. */
export const getalVan = (g: Json | undefined): number | null => (typeof g === 'number' ? g : typeof g === 'string' ? leesGetal(g) : null)

/** Het gekozen antwoord als tekst ("blanco" als er niets is). */
export function tekstVan(a: Antwoord, g: Json | undefined): string {
  if (!ingevuld(g)) return 'blanco'
  switch (a.vorm) {
    case 'mc': return a.opties[g as number]?.tekst ?? '?'
    case 'getal': return `${typeof g === 'number' ? nl(g, a.decimalen ?? 2) : String(g)}${a.eenheid ? ` ${a.eenheid}` : ''}`
    case 'aanklik': return a.doelen.find((d) => d.id === g)?.label ?? String(g)
    case 'volgorde': return Array.isArray(g) ? g.map((id) => a.items.find((x) => x.id === id)?.tekst ?? String(id)).join(' → ') : String(g)
  }
}

/** Het juiste antwoord als tekst. */
export function juistTekst(a: Antwoord): string {
  switch (a.vorm) {
    case 'mc': return a.opties[a.juist].tekst
    case 'getal': return `${nl(a.juist, a.decimalen ?? 2)}${a.eenheid ? ` ${a.eenheid}` : ''}`
    case 'aanklik': return a.doelen.find((d) => d.id === a.juist)?.label ?? a.juist
    case 'volgorde': return a.juist.map((id) => a.items.find((x) => x.id === id)?.tekst ?? id).join(' → ')
  }
}
