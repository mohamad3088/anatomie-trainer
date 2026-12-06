// De samenvatting als data, met hulpfuncties voor zoeken en verwijzen.
import ruw from './inhoud/samenvatting.json'

export type Blok =
  | { t: 'p'; tekst: string }
  | { t: 'callout'; soort: string; tekst: string }
  | { t: 'ul'; items: string[] }
  | { t: 'ol'; items: string[]; start?: number }
  | { t: 'tabel'; rijen: string[][] }
  | { t: 'figuur'; id: string; bestand: string; w: number; h: number; bijschrift: string; bron: string }
  | { t: 'formule'; tekst: string }
  | { t: 'kop4'; tekst: string }

export type Sectie = { id: string; titel: string; pagina: number; blokken: Blok[] }
export type Hoofdstuk = { id: string; titel: string; secties: Sectie[] }

export const HOOFDSTUKKEN = (ruw as unknown as { hoofdstukken: Hoofdstuk[] }).hoofdstukken

/** Hoofdstukken waarover vragen bestaan (H1–H25). */
export const LEERHOOFDSTUKKEN = HOOFDSTUKKEN.filter((h) => /^H\d+$/.test(h.id))

export const SECTIES = new Map<string, Sectie>(HOOFDSTUKKEN.flatMap((h) => h.secties.map((s) => [s.id, s] as [string, Sectie])))

export const hoofdstukVanSectie = (sectie: string): string => 'H' + sectie.slice(1, sectie.indexOf('-'))
/** Code die in kaarten en logboek gebruikt wordt, zonder botsing met anatomie. */
export const bcCode = (hoofdstuk: string) => 'BC' + hoofdstuk.slice(1)
export const hoofdstukVanCode = (code: string) => 'H' + code.slice(2)
export const hoofdstukTitel = (id: string) => HOOFDSTUKKEN.find((h) => h.id === id)?.titel ?? id

export const sectieNaam = (id: string) => {
  const s = SECTIES.get(id)
  return s ? `${hoofdstukVanSectie(id)} · ${s.titel}` : id
}
export const bronVan = (sectie: string) => {
  const s = SECTIES.get(sectie)
  return s ? `Samenvatting ${sectieNaam(sectie)} (p. ${s.pagina})` : 'Samenvatting'
}

/** Tekst zonder opmaaktekens. */
export const plat = (tekst: string) => tekst.replace(/\*\*/g, '').replace(/~/g, '')

/** Alle doorlopende tekstfragmenten van een blok (met opmaak). */
export function fragmenten(b: Blok): string[] {
  switch (b.t) {
    case 'p':
    case 'callout':
    case 'formule':
    case 'kop4':
      return [b.tekst]
    case 'ul':
    case 'ol':
      return b.items
    case 'tabel':
      return b.rijen.map((r) => r.join(' · '))
    case 'figuur':
      return [b.bijschrift]
  }
}

export const zinnen = (tekst: string): string[] => tekst.split(/(?<=[.!?])\s+(?=[*~(]*[A-Z0-9ΔαβÀ-Þ])/).filter(Boolean)

const STOP = new Set('de het een en of van in op te is zijn dat die dit met aan voor bij er als niet wel ook naar door uit om tot welke wat hoe waarom deze meer geen kan wordt worden over hun zich dan maar'.split(' '))
const woorden = (t: string) =>
  plat(t)
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((w) => w.length > 2 && !STOP.has(w))

const cache = new Map<string, { zin: string; w: Set<string> }[]>()
function sectieZinnen(sectie: string) {
  let c = cache.get(sectie)
  if (!c) {
    c = (SECTIES.get(sectie)?.blokken ?? [])
      .flatMap(fragmenten)
      .flatMap(zinnen)
      .map((z) => ({ zin: plat(z).trim(), w: new Set(woorden(z)) }))
    cache.set(sectie, c)
  }
  return c
}

/** De zin uit de sectie die het best bij een vraag en antwoord past (voor "Lees dit na"). */
export function besteZin(sectie: string, tekst: string): string | undefined {
  const q = [...new Set(woorden(tekst))]
  let beste: { zin: string; score: number } | undefined
  for (const z of sectieZinnen(sectie)) {
    const score = q.filter((w) => z.w.has(w)).length / Math.sqrt(z.w.size + 4)
    if (score > 0 && (!beste || score > beste.score)) beste = { zin: z.zin, score }
  }
  return beste?.zin
}

export type Begrip = { term: string; sectie: string; zin: string }

/** Vetdruk die alleen nadruk legt is geen begrip. */
const NADRUK = new Set(
  'niet geen wel altijd nooit alle alleen eerst tegelijk samen beide volledig onveranderd verschillende zelfde langere kleiner groter levende dood energie evenwicht eiwit kooi vlak knik donor acceptor primaire secundaire versterkt regulatie efficiëntie covalent geactiveerd stabiliseert prevailing trans scenario eerste tweede derde omkeerbaar onomkeerbaar constant sneller trager direct indirect'.split(' '),
)
const isBegrip = (t: string) => !NADRUK.has(t.toLowerCase()) && !/[=<>:]|^(de|het|een|in|op|met|geen|niet) /i.test(t)

/** Vetgedrukte begrippen met de zin waarin ze uitgelegd worden. */
export const BEGRIPPEN: Begrip[] = (() => {
  const uit: Begrip[] = []
  const gezien = new Set<string>()
  for (const h of LEERHOOFDSTUKKEN)
    for (const s of h.secties)
      for (const b of s.blokken) {
        if (b.t !== 'p' && b.t !== 'ul' && b.t !== 'ol') continue
        for (const fragment of fragmenten(b))
          for (const zin of zinnen(fragment))
            for (const m of zin.matchAll(/\*\*(.+?)\*\*/g)) {
              const term = m[1].replace(/~/g, '').trim().replace(/[.:,;]$/, '')
              const sleutel = term.toLowerCase()
              const schoon = plat(zin).trim()
              if (gezien.has(sleutel)) continue
              if (term.length < 4 || term.length > 45 || !/\p{L}{3}/u.test(term) || !isBegrip(term)) continue
              if (schoon.length < 60 || schoon.length > 320 || schoon.length < term.length + 40) continue
              gezien.add(sleutel)
              uit.push({ term, sectie: s.id, zin: schoon })
            }
      }
  return uit
})()
