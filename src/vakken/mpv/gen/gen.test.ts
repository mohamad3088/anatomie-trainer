// Elke generator over 300 seeds: geldige vorm, unieke opties, kop bestaat; de rekengeneratoren worden herrekend.
import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../../../lib/questions'
import { sectieBijKop } from '../inhoud'
import { GENERATOREN } from '.'
import { kansUitOdds, klasse, lrPlus, nakans, odds, ppw, stappen, uk } from './redeneren'

const nl = (x: number, d: number) => String(Math.round(x * 10 ** d) / 10 ** d).replace('.', ',')

describe('generatoren MPV', () => {
  it('kop van elke generator bestaat in de samenvatting', () => {
    for (const g of GENERATOREN) expect(sectieBijKop(g.hoofdstuk, g.kop), g.id).not.toBeNull()
    expect(new Set(GENERATOREN.map((g) => g.id)).size).toBe(GENERATOREN.length)
  })
  for (const g of GENERATOREN)
    it(`${g.id}: 300 seeds`, () => {
      for (let s = 1; s <= 300; s++) {
        const o = g.maak(mulberry32(s * 7919))
        expect(o.kaart).toBe(g.id)
        expect(new Set(o.opties).size, `${g.id} seed ${s}: opties uniek`).toBe(o.opties.length)
        expect(o.waarom.length).toBe(o.opties.length)
        if (o.vorm === 'een') {
          expect(o.opties.length).toBeGreaterThanOrEqual(5)
          expect(o.juist.length).toBe(1)
          expect(o.waarom[o.juist[0]].startsWith('Juist')).toBe(true)
          expect(o.waarom.filter((w) => w.startsWith('Juist')).length).toBe(1)
        } else {
          expect(o.vorm).toBe('sorteer')
          expect(o.bakVan!.length).toBe(o.opties.length)
          expect(o.bakVan!.every((b) => b >= 0 && b < o.bakken!.length)).toBe(true)
        }
        for (const t of [o.casus, o.vraag, ...o.opties]) expect(t).not.toMatch(/NaN|undefined|Infinity/)
        const d = o.data ?? {}
        const juist = o.opties[o.juist[0]]
        if (g.id === 'mp:gen:aantonende-kracht') expect(juist).toContain(`(${klasse(lrPlus(d.sens as number, d.spec as number))})`)
        if (g.id === 'mp:gen:uitsluitende-kracht') expect(juist).toContain(`(${klasse(uk(d.sens as number, d.spec as number))})`)
        if (g.id === 'mp:gen:nakans') {
          const n = kansUitOdds(odds(d.p as number) * (d.lr as number))
          expect(juist).toBe(`${nl(n * 100, n * 100 < 10 ? 1 : 0)} %`)
        }
        if (g.id === 'mp:gen:ppw') {
          const w = ppw(d.prev as number, d.sens as number, d.spec as number)
          expect(juist).toBe(`${nl(w * 100, w * 100 < 10 ? 1 : 0)} %`)
        }
        if (g.id === 'mp:gen:stappen') expect(Math.abs(d.stappen as number)).toBe(stappen(klasse(d.kracht as number)))
        if (g.id === 'mp:gen:testveld') {
          const p = d.p as number
          const t = d.t as number
          const na = p < t ? nakans(p, d.ak as number) : nakans(p, 1 / (d.uk as number))
          expect(d.situatie).toBe(p < t ? (na >= t ? 'A' : 'B') : na < t ? 'C' : 'D')
        }
        if (g.id === 'mp:gen:deelcontacten') expect(juist.startsWith(`${d.n} `)).toBe(true)
        if (g.id === 'mp:gen:outcome-indicator') expect(juist).toContain(`${d.k}/${d.n} =`)
      }
    })
  it('woordscores volgen de tabel van H4', () => {
    expect([1, 1.3, 2, 5, 5.5, 6, 16, 17, 57, 58, 100].map(klasse)).toEqual(['niet bruikbaar', 'niet bruikbaar', 'zwak', 'zwak', 'goed', 'goed', 'goed', 'sterk', 'sterk', 'zeer sterk', 'zeer sterk'])
    // voorbeelden uit H5: troponine (98/83), D-dimeren (91/55), EEG (30/98,5)
    expect(klasse(lrPlus(0.98, 0.83))).toBe('goed')
    expect(klasse(uk(0.98, 0.83))).toBe('sterk')
    expect(klasse(lrPlus(0.91, 0.55))).toBe('zwak')
    expect(klasse(uk(0.91, 0.55))).toBe('goed')
    expect(Math.round(lrPlus(0.3, 0.985))).toBe(20)
    // pneumonie: 10 % en LR 6 → ±40 % (H5: "≈ 38 %" met afgeronde odds 3/5)
    expect(nakans(0.1, 6)).toBeCloseTo(0.4, 2)
    // PPW 1/1000, sens 100 %, spec 95 % → 1,96 %
    expect(ppw(0.001, 1, 0.95)).toBeCloseTo(0.0196, 3)
  })
})
