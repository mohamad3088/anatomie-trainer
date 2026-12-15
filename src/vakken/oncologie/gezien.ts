// Onthoudt welke varianten al getoond zijn (in de browser, `onco:gezien`), zodat je eerst nieuwe krijgt.
import type { Rng } from '../../lib/questions'

const SLEUTEL = 'onco:gezien'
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

export function onthoud(kaart: string, sleutel: string) {
  gezien.set(kaart, [sleutel, ...gezienVan(kaart).filter((x) => x !== sleutel)].slice(0, MAX))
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

/** Kies een nog niet geziene sleutel; is alles gezien, dan een van de langst geleden geziene. */
export function kiesOngezien(kaart: string, sleutels: readonly string[], rng: Rng): string {
  const lijst = gezienVan(kaart)
  const nieuw = sleutels.filter((s) => !lijst.includes(s))
  if (nieuw.length) return nieuw[Math.floor(rng() * nieuw.length)]
  const oudste = [...sleutels].sort((a, b) => lijst.indexOf(b) - lijst.indexOf(a)).slice(0, Math.max(1, Math.ceil(sleutels.length / 3)))
  return oudste[Math.floor(rng() * oudste.length)]
}

export const hash = (tekst: string) => {
  let h = 5381
  for (let i = 0; i < tekst.length; i++) h = (h * 33) ^ tekst.charCodeAt(i)
  return (h >>> 0).toString(36)
}
