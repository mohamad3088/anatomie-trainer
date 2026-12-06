import type { Netwerk } from './data/regeling'

export type Richting = 1 | -1

export type Gevolg = {
  knoop: string
  richting: Richting
  /** De schakel die tot dit gevolg leidt. */
  van: string
  waarom: string
  /** Aantal schakels vanaf de start. */
  diepte: number
}

/**
 * Plant de beginveranderingen door het netwerk. Een knoop krijgt het teken van de som
 * van alle inkomende invloeden; is die nul (tegengesteld), dan wordt ze niet gevraagd.
 */
export function bereken(net: Netwerk, omgekeerd = false): Gevolg[] {
  const waarde = new Map<string, number>()
  const diepte = new Map<string, number>()
  for (const [k, v] of Object.entries(net.start)) {
    waarde.set(k, omgekeerd ? -v : v)
    diepte.set(k, 0)
  }
  const klaar = new Set(Object.keys(net.start))
  const uit: Gevolg[] = []
  let voortgang = true
  while (voortgang) {
    voortgang = false
    for (const [, naar] of net.pijlen) {
      if (klaar.has(naar)) continue
      const inkomend = net.pijlen.filter((p) => p[1] === naar)
      // wacht tot alle bronnen die zelf een gevolg zijn berekend zijn
      if (inkomend.some(([van]) => !klaar.has(van) && net.pijlen.some((p) => p[1] === van))) continue
      const actief = inkomend.filter(([van]) => waarde.get(van))
      const som = actief.reduce((s, [van, , teken]) => s + waarde.get(van)! * teken, 0)
      const richting = Math.sign(som)
      klaar.add(naar)
      voortgang = true
      if (!richting) continue
      waarde.set(naar, richting)
      const bron = actief.find(([van, , teken]) => waarde.get(van)! * teken === richting)!
      const d = (diepte.get(bron[0]) ?? 0) + 1
      diepte.set(naar, d)
      uit.push({ knoop: naar, richting: richting as Richting, van: bron[0], waarom: bron[3], diepte: d })
    }
  }
  return uit.sort((a, b) => a.diepte - b.diepte)
}

export const pijlTeken = (r: Richting) => (r > 0 ? '↑' : '↓')
