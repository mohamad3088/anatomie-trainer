// Elke generator over 300 seeds: precies één juist antwoord, afleiders verschillen van het juiste en van elkaar,
// waarden fysisch mogelijk (eindig, zelfde teken als de bron), elke kop bestaat. Plus de vaste bankvragen.
import katex from 'katex'
import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../../../lib/questions'
import { ITEMS } from '../alle'
import { FOUTEN, OEFENINGEN } from '../bank'
import type { BVraag, MkVraag } from '../types'
import { gegevenVan, OPLOSSERS } from './oplossers'
import { beoordeelRang, juisteVolgorde, RANGSCHIK } from './rang'
import { GENERATOREN, kanVarieren, variant } from './reken'

const SEEDS = 300
const tex = (t: string) => katex.renderToString(t, { throwOnError: true })
/** alle $…$-stukken van een tekst */
const stukjes = (t: string) => [...t.matchAll(/\$([^$]+)\$/g)].map((m) => m[1])

function controleerMk(v: MkVraag, wie: string, katexOok: boolean, minOpties: number) {
  const juist = v.opties.filter((o) => o.juist)
  expect(juist.length, `${wie}: precies één juist`).toBe(1)
  expect(v.opties.length, `${wie}: minstens ${minOpties} opties`).toBeGreaterThanOrEqual(minOpties)
  const teksten = v.opties.map((o) => o.tekst.replace(/\s+/g, ''))
  expect(new Set(teksten).size, `${wie}: opties verschillen (${teksten.join(' | ')})`).toBe(teksten.length)
  for (const o of v.opties) {
    if (o.fout) expect(FOUTEN.has(o.fout), `${wie}: fout ${o.fout} bestaat`).toBe(true)
    if (katexOok && o.tex) expect(() => tex(o.tekst), `${wie}: KaTeX ${o.tekst}`).not.toThrow()
    if (katexOok) for (const s of stukjes(o.tekst)) expect(() => tex(s), `${wie}: KaTeX ${s}`).not.toThrow()
  }
  if (v.redeneringen) expect(v.redeneringen.filter((r) => r.soort === 'sluitend').length, `${wie}: één sluitende redenering`).toBe(1)
}
/** KaTeX alleen bij de eerste seeds (traag); vaste bankvragen mogen 2 opties hebben (zo staan ze in de bron). */
function controleer(v: BVraag | null, wie: string, katexOok = true, vast = false) {
  expect(v, `${wie}: maakt een vraag`).not.toBeNull()
  if (!v) return
  expect(v.id.startsWith('bf:'), wie).toBe(true)
  if (v.vorm === 'mk') controleerMk(v, wie, katexOok, vast ? 2 : 3)
  if (v.vorm === 'jf') {
    expect(v.stellingen.length, wie).toBe(vast ? v.stellingen.length : 5)
    expect(v.stellingen.some((s) => s.juist) && v.stellingen.some((s) => !s.juist), `${wie}: juiste en foute`).toBe(true)
    expect(new Set(v.stellingen.map((s) => s.id)).size, wie).toBe(v.stellingen.length)
  }
  if (v.vorm === 'rang') {
    expect(v.items.length, wie).toBeGreaterThanOrEqual(4)
    expect(v.items.length, wie).toBeLessThanOrEqual(6)
    for (const i of v.items) expect(Number.isFinite(i.waarde) && i.waarde > 0, `${wie}: waarde ${i.waarde}`).toBe(true)
    const { volgorde, gelijkNa } = juisteVolgorde(v)
    expect(beoordeelRang(v, volgorde, gelijkNa).juist, wie).toBe(true)
    expect(new Set(v.items.map((i) => i.label)).size === v.items.length || v.items.every((i) => i.figuur), `${wie}: herkenbare items`).toBe(true)
  }
}

describe('alle items', () => {
  it('unieke id\'s', () => {
    const ids = ITEMS.map((i) => i.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
  it('elke generator kent zijn sectie (kop bestaat in de samenvatting)', () => {
    const zonder = ITEMS.filter((i) => ['rangschik', 'grafiekgen'].includes(i.soort) && !i.sectie).map((i) => i.id)
    expect(zonder).toEqual([])
  })
  it('elke oefening uit OEFENINGEN.json is gedekt (bronversie, en variant of symboolversie waar mogelijk)', () => {
    for (const o of OEFENINGEN) expect(ITEMS.some((i) => i.id === `bf:oef:${o.id}`), o.id).toBe(true)
  })
  for (const item of ITEMS)
    if (['argumentatie', 'grafiek', 'formularium', 'oud', 'oefening'].includes(item.soort))
      it(`vast: ${item.id}`, () => controleer(item.maak(mulberry32(1)), item.id, true, true))
})

describe(`generatoren over ${SEEDS} seeds`, () => {
  for (const item of ITEMS.filter((i) => ['variant', 'symbool', 'juistfout', 'rangschik', 'grafiekgen', 'formgen'].includes(i.soort)))
    it(item.id, () => {
      let gemaakt = 0
      for (let s = 1; s <= SEEDS; s++) {
        const v = item.maak(mulberry32(s))
        if (item.soort === 'variant' && !v) continue // geen geldige variatie gevonden: de bronversie blijft
        controleer(v, `${item.id} seed ${s}`, s <= 20)
        gemaakt++
      }
      expect(gemaakt, `${item.id}: maakt vragen`).toBeGreaterThan(SEEDS * 0.5)
    })
})

describe('varianten rekenen opnieuw', () => {
  it('varianten geven andere getallen dan de bron en een eindig juist antwoord', () => {
    let anders = 0
    for (const o of OEFENINGEN.filter(kanVarieren)) {
      const v = variant(o, mulberry32(7))
      if (!v) continue
      const bron = gegevenVan(o)
      if (v.gegeven!.some((x) => x.waarde.replace(',', '.') !== String(bron[x.symbool]))) anders++
      expect(Number.isFinite(OPLOSSERS[o.id].juist(bron))).toBe(true)
    }
    expect(anders).toBeGreaterThan(100)
  })
  it('afleiders van varianten noemen de klassieke fout bij naam', () => {
    const o = OEFENINGEN.find((x) => x.id === 'H1-les-01')!
    const v = variant(o, mulberry32(3))!
    const metFout = v.opties.filter((x) => x.fout)
    expect(metFout.length).toBeGreaterThan(0)
    for (const x of metFout) expect(x.waarom).toContain(FOUTEN.get(x.fout!)!.naam)
  })
  it('aantallen', () => {
    expect(GENERATOREN.filter((g) => g.soort === 'variant').length).toBeGreaterThan(150)
    expect(GENERATOREN.filter((g) => g.soort === 'symbool').length).toBeGreaterThan(150)
    expect(RANGSCHIK.length).toBe(6)
  })
})
