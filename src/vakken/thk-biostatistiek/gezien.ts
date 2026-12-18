// Geen herhaling: per kaart onthouden welke varianten al getoond zijn (localStorage "thkbs:gezien").
// Bij een kaart komt eerst een ongeziene variant; zijn alle varianten al gezien, dan de variant die het langst
// geleden was. Bij stellingen, scenario's en PICO telt ook de "kern" (de doelstelling of het soort vraag): eerst een
// ongeziene kern, zodat een herhaalde kaart een andere vraag en andere afleiders geeft.
import type { Opgave } from './types'

export const GEZIEN_SLEUTEL = 'thkbs:gezien'
/** zoveel varianten per kaart onthouden (de nieuwste eerst) */
export const MAX_PER_KAART = 80

export type GezienOpslag = {
  lijst: (kaart: string) => string[]
  noteer: (kaart: string, variant: string) => void
  /** hoe vaak de kaart al getoond werd (afgekapt op MAX_PER_KAART) */
  keren: (kaart: string) => number
}

/** Opslag in het geheugen, eventueel bewaard in localStorage (zonder: alleen binnen deze sessie, bv. in de tests). */
export function maakGezien(opslag: Pick<Storage, 'getItem' | 'setItem'> | null = globalThis.localStorage ?? null): GezienOpslag {
  let kaart = new Map<string, string[]>()
  try {
    kaart = new Map(Object.entries(JSON.parse(opslag?.getItem(GEZIEN_SLEUTEL) ?? '{}') as Record<string, string[]>))
  } catch {
    // kapotte waarde: opnieuw beginnen
  }
  return {
    lijst: (k) => kaart.get(k) ?? [],
    keren: (k) => kaart.get(k)?.length ?? 0,
    noteer: (k, v) => {
      kaart.set(k, [v, ...(kaart.get(k) ?? []).filter((x) => x !== v)].slice(0, MAX_PER_KAART))
      try {
        opslag?.setItem(GEZIEN_SLEUTEL, JSON.stringify(Object.fromEntries(kaart)))
      } catch {
        // opslag vol of geblokkeerd: alleen binnen deze sessie onthouden
      }
    },
  }
}

/** De kern van een variantsleutel: alles vóór de eerste "/" (bv. "fout:3/1,4,6" → "fout:3"). */
export const kernVan = (variant: string) => variant.split('/')[0]

/**
 * Kies een opgave voor een kaart: probeert tot `pogingen` keer en neemt de eerste met een ongeziene kern én variant;
 * anders de beste: ongeziene variant > langst geleden geziene variant.
 */
export function kiesOpgave(maak: () => Opgave | null, gezien: string[], pogingen = 40): Opgave | null {
  const kernen = new Set(gezien.map(kernVan))
  const score = (o: Opgave) => {
    const i = gezien.indexOf(o.variant)
    if (i < 0) return kernen.has(kernVan(o.variant)) ? 1000 : 2000
    return i // hoe verder in de lijst, hoe langer geleden
  }
  let beste: Opgave | null = null
  let besteScore = -1
  for (let n = 0; n < pogingen; n++) {
    const o = maak()
    if (!o) return beste
    const s = score(o)
    if (s > besteScore) {
      beste = o
      besteScore = s
    }
    if (s >= 2000) break
  }
  return beste
}

/** Fisher-Yates met een eigen rng (geen import uit andere vakken nodig). */
export function schud<T>(a: readonly T[], rng: () => number): T[] {
  const r = [...a]
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[r[i], r[j]] = [r[j], r[i]]
  }
  return r
}

/** Opties schudden, behalve bij `vasteVolgorde`. */
export const schudOpties = (o: Opgave, rng: () => number): Opgave => (o.vasteVolgorde ? o : { ...o, opties: schud(o.opties, rng) })

/** Vingerafdruk van een vraag zoals de student ze ziet (stam + opties, volgorde telt niet). */
export const afdruk = (o: Pick<Opgave, 'stam' | 'opties'>) => `${o.stam}\n${o.opties.map((x) => x.tekst).sort().join('\n')}`
