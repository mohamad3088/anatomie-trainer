import { describe, expect, it } from 'vitest'
import anatomie from './anatomie/inhoud/samenvatting.json'
import biochemie from './biochemie/inhoud/samenvatting.json'
import celbiologie from './celbiologie/inhoud/samenvatting.json'
import histologie from './histologie/inhoud/samenvatting.json'
import psychologie from './psychologie/inhoud/samenvatting.json'
import nefro from './nefro/inhoud/samenvatting.json'
import adem from './adem/inhoud/samenvatting.json'
import epidemiologie from './epidemiologie/inhoud/samenvatting.json'
import zorgtraject from './zorgtraject/inhoud/samenvatting.json'
import biologieThk from './biologie-thk/inhoud/samenvatting.json'
import mpv from './mpv/inhoud/samenvatting.json'
import biofysica from './biofysica/inhoud/samenvatting.json'
import bloedsomloop from './bloedsomloop/inhoud/samenvatting.json'
import { HOOFDSTUK_VIDEOS, VIDEOS, videosVoorBegrip } from './videos'
import { VIDEO_BRONNEN, bronStukken } from './videoBronnen'

type Inhoud = { hoofdstukken?: { secties?: { id: string }[] }[] } | { secties?: { id: string }[] }[]
const ids = (d: Inhoud) => {
  const h = (Array.isArray(d) ? d : d.hoofdstukken ?? []) as { secties?: { id: string }[] }[]
  return new Set(h.flatMap((c) => (c.secties ?? []).map((s) => s.id)))
}
const alle = new Set([anatomie, biochemie, celbiologie, histologie, psychologie, nefro, adem, epidemiologie, zorgtraject, biologieThk, biofysica, mpv, bloedsomloop].flatMap((d) => [...ids(d as Inhoud)]))

describe('video-koppelingen', () => {
  it('verwijzen naar bestaande secties', () => {
    const onbekend = Object.keys(VIDEOS).filter((k) => !alle.has(k))
    expect(onbekend).toEqual([])
  })
  it('hebben een geldig YouTube-id en kloppende tijden', () => {
    for (const [sectie, lijst] of Object.entries(VIDEOS))
      for (const v of lijst) {
        expect(v.id, sectie).toMatch(/^[A-Za-z0-9_-]{11}$/)
        if (v.start !== undefined) expect(v.start, sectie).toBeGreaterThanOrEqual(0)
        if (v.einde !== undefined) expect(v.einde, sectie).toBeGreaterThan(v.start ?? 0)
      }
  })
  it('samenvattingen van een heel hoofdstuk: bestaand hoofdstuk, geldig id, lengte en elke video één keer', () => {
    const vakken: Record<string, { hoofdstukken: { id: string }[] }> = { anatomie, biochemie, histologie, celbiologie }
    const gezien = new Set<string>()
    for (const [vak, perHoofdstuk] of Object.entries(HOOFDSTUK_VIDEOS)) {
      expect(vakken[vak], `${vak} staat in deze test`).toBeTruthy()
      for (const [hoofdstuk, lijst] of Object.entries(perHoofdstuk)) {
        expect(vakken[vak].hoofdstukken.map((h) => h.id)).toContain(hoofdstuk)
        for (const v of lijst) {
          expect(v.id, hoofdstuk).toMatch(/^[A-Za-z0-9_-]{11}$/)
          expect(v.duur, hoofdstuk).toBeGreaterThan(0)
          expect(gezien.has(v.id), `${v.id} staat dubbel`).toBe(false)
          gezien.add(v.id)
        }
      }
    }
  })
  it('elke eigen video heeft korte bronnen, en elke CC-licentie is klikbaar', () => {
    const eigen = Object.values(HOOFDSTUK_VIDEOS).flatMap((h) => Object.values(h).flat()).map((v) => v.id)
    expect(Object.keys(VIDEO_BRONNEN).sort()).toEqual([...eigen].sort())
    for (const bron of Object.values(VIDEO_BRONNEN).flat()) {
      expect(bronStukken(bron).map((s) => s.tekst).join('')).toBe(bron)
      expect(bronStukken(bron).some((s) => s.url), bron).toBe(true)
    }
  })
  it('vindt video’s bij begrippen', () => {
    expect(videosVoorBegrip('glycolyse').length).toBeGreaterThan(0)
    expect(videosVoorBegrip('iets heel anders')).toEqual([])
  })
})

describe('video’s bij een onderdeel van een sectie (`bij`)', () => {
  it('vinden hun onderdeel in de samenvatting van het eigen vak', async () => {
    const { plaatsVideos } = await import('./videoPlaats')
    const blokken = new Map<string, never[]>()
    for (const d of [anatomie, biochemie, celbiologie, histologie, psychologie, nefro, adem, epidemiologie, zorgtraject, biologieThk, biofysica, mpv, bloedsomloop]) {
      const h = (Array.isArray(d) ? d : (d as { hoofdstukken?: unknown[] }).hoofdstukken ?? []) as { secties?: { id: string; blokken: never[] }[] }[]
      for (const c of h) for (const s of c.secties ?? []) blokken.set(s.id, s.blokken)
    }
    for (const [sectie, lijst] of Object.entries(VIDEOS)) {
      const metBij = lijst.filter((x) => x.bij)
      if (metBij.length === 0) continue
      const b = blokken.get(sectie)
      expect(b, `${sectie} bestaat`).toBeTruthy()
      expect(plaatsVideos(b!, metBij).onderaan.map((x) => x.bij), sectie).toEqual([])
    }
  })
})
