import type { VideoVerwijzing } from '../components/VideoUitleg'

/** Wat alle vakken gemeen hebben aan een blok van de samenvatting; genoeg om er tekst uit te halen. */
export type RuwBlok = { t: string; tekst?: string; items?: string[]; rijen?: string[][]; bijschrift?: string }

const schoon = (s: string) => s.replace(/[*~]/g, '')

/** Platte tekst van een blok, om een fragment (`bij` van een video) in te vinden. */
export function blokTekst(b: RuwBlok): string {
  if (b.items) return b.items.map(schoon).join(' ')
  if (b.rijen) return b.rijen.flat().map(schoon).join(' ')
  return schoon(b.tekst ?? b.bijschrift ?? '')
}

/**
 * Verdeelt de video's van een sectie: die met `bij` komen onder het onderdeel waar ze over gaan (na dat blok; hoort het bij een tussenkopje,
 * dan na het hele onderdeel), de rest blijft onderaan de sectie. Een `bij` die nergens gevonden wordt, komt ook onderaan.
 */
export function plaatsVideos(blokken: readonly RuwBlok[], videos: VideoVerwijzing[]): { naBlok: Map<number, VideoVerwijzing[]>; onderaan: VideoVerwijzing[] } {
  const naBlok = new Map<number, VideoVerwijzing[]>()
  const onderaan: VideoVerwijzing[] = []
  const teksten = blokken.map(blokTekst)
  for (const v of videos) {
    const i = v.bij ? teksten.findIndex((t) => t.includes(v.bij!)) : -1
    if (i < 0) {
      onderaan.push(v)
      continue
    }
    let eind = i
    if (blokken[i].t === 'kop4') while (eind + 1 < blokken.length && blokken[eind + 1].t !== 'kop4') eind++
    naBlok.set(eind, [...(naBlok.get(eind) ?? []), v])
  }
  return { naBlok, onderaan }
}
