import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { mulberry32 } from '../../../../lib/questions'
import { GEN_STRUCTUUR } from '../../gen/struct'
import { TEKENAARS_STRUCT } from '.'
import { DIAGRAMMEN } from '../../data/struct/fasen'
import { MOLECULEN } from '../../data/struct/moleculen'

describe('structuurtekeningen', () => {
  it('elke figuur van een generator heeft een tekenaar en tekent zonder fout of NaN', () => {
    const soorten = new Set<string>()
    for (const g of GEN_STRUCTUUR)
      for (let s = 0; s < 60; s++) {
        const o = g.maak(mulberry32(s * 7919 + 1), ((s % 3) + 1) as 1 | 2 | 3)
        if (!o.figuur) continue
        soorten.add(o.figuur.soort)
        const t = TEKENAARS_STRUCT[o.figuur.soort]
        expect(t, `${g.id}: ${o.figuur.soort}`).toBeTruthy()
        const html = renderToStaticMarkup(t(o.figuur.data))
        expect(html, g.id).toContain('<svg')
        expect(html, g.id).not.toMatch(/NaN|undefined|Infinity/)
      }
    expect([...soorten].sort()).toEqual(Object.keys(TEKENAARS_STRUCT).sort())
  }, 120000)
  it('alle diagrammen en moleculen tekenen', () => {
    for (const d of DIAGRAMMEN) expect(renderToStaticMarkup(TEKENAARS_STRUCT.fasediagram({ diagram: d.id }))).not.toMatch(/NaN/)
    for (const m of MOLECULEN) expect(renderToStaticMarkup(TEKENAARS_STRUCT.molecuul({ id: m.id, toonHyb: true }))).not.toMatch(/NaN/)
    for (const el of ['H', 'He', 'Li', 'B', 'N', 'O', 'F', 'Ne']) expect(renderToStaticMarkup(TEKENAARS_STRUCT.mo({ el, gevuld: true }))).not.toMatch(/NaN/)
  })
})
