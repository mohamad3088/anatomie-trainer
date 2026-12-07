import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../../lib/questions'
import { GENERATOREN } from './gen'
import { SECTIES } from './inhoud'
import { MISVATTINGEN } from './misvattingen'
import type { CelVisual, Moeilijkheid } from './types'

const getallen = (v: CelVisual): number[] =>
  v.soort === 'grafiek' ? v.reeksen.flatMap((r) => r.punten.flat()) : v.soort === 'panelen' ? v.panelen.flatMap((p) => getallen(p.visual)) : v.soort === 'staven' ? v.groepen.flatMap((g) => g.waarden) : v.soort === 'darrow' ? [v.voor, v.na ?? v.voor].flatMap((c) => [c.icv, c.ecv, c.osm]) : []

describe('elke generator, 500 seeds', () => {
  it('heeft unieke id’s en bestaande secties', () => {
    expect(new Set(GENERATOREN.map((g) => g.id)).size).toBe(GENERATOREN.length)
    expect(GENERATOREN.filter((g) => !g.id.startsWith('cb:gen:') || !SECTIES.has(g.sectie)).map((g) => `${g.id} ${g.sectie}`)).toEqual([])
  })
  it.each(GENERATOREN.map((g) => [g.id, g] as const))('%s', (_id, g) => {
    const fouten = new Set<string>()
    const varianten = new Set<string>()
    for (let seed = 1; seed <= 500; seed++) {
      const o = g.maak(mulberry32(seed), ((seed % 3) + 1) as Moeilijkheid)
      const teksten = o.opties.map((x) => x.tekst)
      const alles = [o.vraag, o.sub ?? '', ...teksten, ...o.uitleg].join(' ')
      if (o.opties.length !== 4) fouten.add(`seed ${seed}: ${o.opties.length} opties: ${teksten.join(' | ')}`)
      if (new Set(teksten).size !== teksten.length) fouten.add(`seed ${seed}: dubbele optie: ${teksten.join(' | ')}`)
      if (o.opties.filter((x) => x.juist).length !== 1) fouten.add(`seed ${seed}: niet precies één juist: ${o.vraag}`)
      if (/NaN|Infinity|undefined|—$|\[object/.test(alles) || teksten.includes('—')) fouten.add(`seed ${seed}: onzin in tekst: ${alles.slice(0, 200)}`)
      if (o.visual && getallen(o.visual).some((n) => !Number.isFinite(n))) fouten.add(`seed ${seed}: ongeldig getal in figuur`)
      for (const x of o.opties) if (x.mis && !MISVATTINGEN[x.mis]) fouten.add(`onbekende misvatting ${x.mis}`)
      if (!o.uitleg.length) fouten.add(`seed ${seed}: geen uitleg`)
      if (o.sectie && !SECTIES.has(o.sectie)) fouten.add(`onbekende sectie ${o.sectie}`)
      varianten.add(o.vraag + o.sub + teksten.find((_t, i) => o.opties[i].juist))
    }
    expect([...fouten].slice(0, 5)).toEqual([])
    expect(varianten.size).toBeGreaterThan(1)
  })
})
