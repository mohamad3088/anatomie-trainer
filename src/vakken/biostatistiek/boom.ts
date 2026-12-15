// Gemeenschappelijk voor de keuzeboom-trainer en het rapport.
import type { AsRij } from './types'

export const boomKaartId = (scenario: string) => `bs:boom:${scenario}`
export const isBoomKaart = (id: string) => id.startsWith('bs:boom:')

export const AS_LABEL: Record<string, string> = {
  uitkomst: 'Type uitkomst',
  opzet: 'Groepen of predictoren',
  afhankelijkheid: 'Samenhang tussen de metingen',
  techniek: 'Techniek',
}

/** Welke assen fout of leeg waren; `gegeven` is de antwoordtekst "label: keuze · …" van de tabelvraag. */
export function gemisteAssen(assen: AsRij[], gegeven: string | undefined): string[] {
  const delen = new Set((gegeven ?? '').split(' · '))
  return assen.filter((a) => !delen.has(`${a.label}: ${a.juist}`)).map((a) => a.as)
}
