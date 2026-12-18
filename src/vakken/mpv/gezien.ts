// Onthoudt welke vragen al getoond zijn (in de browser, `mpv:gezien`: kaart-id → aantal keer), zodat eerst de ongeziene komen.
const SLEUTEL = 'mpv:gezien'

function laad(): Map<string, number> {
  try {
    return new Map(Object.entries(JSON.parse(globalThis.localStorage?.getItem(SLEUTEL) ?? '{}') as Record<string, number>))
  } catch {
    return new Map()
  }
}
let gezien = laad()

export const aantalGezien = (kaart: string) => gezien.get(kaart) ?? 0
export function onthoud(kaart: string) {
  gezien.set(kaart, aantalGezien(kaart) + 1)
  try {
    globalThis.localStorage?.setItem(SLEUTEL, JSON.stringify(Object.fromEntries(gezien)))
  } catch {
    // opslag vol of geblokkeerd: dan alleen binnen deze sessie
  }
}
export function wisGezien() {
  gezien = new Map()
  globalThis.localStorage?.removeItem(SLEUTEL)
}
/** Minst geziene eerst (stabiel binnen gelijke aantallen: de volgorde die je meegeeft, bv. geschud). Generatoren tellen voor een derde. */
export const ongezienEerst = (ids: string[]) => [...ids].sort((a, b) => aantalGezien(a) / (a.startsWith('mp:gen:') ? 3 : 1) - aantalGezien(b) / (b.startsWith('mp:gen:') ? 3 : 1))
