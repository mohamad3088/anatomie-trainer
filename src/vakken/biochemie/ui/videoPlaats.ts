import type { VideoVerwijzing } from '../../../components/VideoUitleg'
import { plat, type Blok } from '../inhoud'

/** Platte tekst van een blok, om een fragment (`bij` van een video) in te vinden. */
export function blokTekst(b: Blok): string {
  switch (b.t) {
    case 'ul':
    case 'ol':
      return b.items.map(plat).join(' ')
    case 'tabel':
      return b.rijen.flat().map(plat).join(' ')
    case 'figuur':
      return plat(b.bijschrift)
    default:
      return plat(b.tekst)
  }
}

/**
 * Verdeelt de video's van een sectie: die met `bij` komen onder het onderdeel waar ze over gaan (na dat blok; hoort het bij een tussenkopje,
 * dan na het hele onderdeel), de rest blijft onderaan de sectie. Geeft ook terug welke `bij` nergens gevonden werd (die komen dan onderaan).
 */
export function plaatsVideos(blokken: Blok[], videos: VideoVerwijzing[]): { naBlok: Map<number, VideoVerwijzing[]>; onderaan: VideoVerwijzing[] } {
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
