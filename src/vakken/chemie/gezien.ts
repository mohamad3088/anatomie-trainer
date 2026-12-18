// Onthoudt welke varianten al getoond zijn (localStorage `chem:gezien`), zodat je eerst ongeziene krijgt.
// Een FSRS-kaart is een vaardigheid met een pool van varianten, geen vaste vraag (zelfde opzet als psychologie/gezien.ts).
import type { Rng } from '../../lib/questions'

const SLEUTEL = 'chem:gezien'
const MAX = 400

function laad(): Map<string, string[]> {
  try {
    return new Map(JSON.parse(globalThis.localStorage?.getItem(SLEUTEL) ?? '[]') as [string, string[]][])
  } catch {
    return new Map()
  }
}
let gezien = laad()

export const gezienVan = (kaart: string): readonly string[] => gezien.get(kaart) ?? []
export const alleGezien = (): ReadonlyMap<string, string[]> => gezien
/** Hoe vaak (in verschillende varianten) zag je deze kaart al? */
export const keerGezien = (kaart: string) => gezienVan(kaart).length

/** Nieuwste vooraan. */
export function onthoud(kaart: string, variant: string) {
  gezien.set(kaart, [variant, ...gezienVan(kaart).filter((x) => x !== variant)].slice(0, MAX))
  try {
    globalThis.localStorage?.setItem(SLEUTEL, JSON.stringify([...gezien]))
  } catch {
    // opslag vol of geblokkeerd: dan alleen binnen deze sessie
  }
}

export function wisGezien() {
  gezien = new Map()
  globalThis.localStorage?.removeItem(SLEUTEL)
}

/** Kies een nog niet geziene sleutel; is alles gezien, dan een van het langst geleden geziene derde. */
export function kiesOngezien(kaart: string, sleutels: readonly string[], rng: Rng): string {
  const lijst = gezienVan(kaart)
  const nieuw = sleutels.filter((s) => !lijst.includes(s))
  if (nieuw.length) return nieuw[Math.floor(rng() * nieuw.length)]
  const oudste = [...sleutels].sort((a, b) => lijst.indexOf(b) - lijst.indexOf(a)).slice(0, Math.max(1, Math.ceil(sleutels.length / 3)))
  return oudste[Math.floor(rng() * oudste.length)]
}

/**
 * Voor generatoren met (bijna) eindeloos veel varianten: maak tot `pogingen` keer een opgave en neem de eerste
 * ongeziene; lukt dat niet, dan de laatste poging.
 */
export function maakOngezien<T extends { variant: string }>(kaart: string, maak: () => T, pogingen = 25): T {
  const lijst = new Set(gezienVan(kaart))
  let o = maak()
  for (let i = 1; i < pogingen && lijst.has(o.variant); i++) o = maak()
  return o
}
