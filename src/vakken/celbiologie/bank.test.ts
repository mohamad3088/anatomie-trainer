import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../../lib/questions'
import { zittingNaam } from './bouw'
import { CASUSSEN } from './data/casussen'
import { EXAMENVRAGEN } from './data/examen'
import { KLASSIEKERS } from './data/klassiekers'
import { GENERATOREN } from './gen'
import { SECTIES } from './inhoud'
import { CEL_SPECS, maakCelVraag } from './kaarten'
import { MISVATTINGEN } from './misvattingen'
import './stijl'

const klassiekerIds = new Set(KLASSIEKERS.map((k) => k.id))

describe('examenvragenbank', () => {
  it('heeft unieke id’s, vier verschillende opties en precies één juiste', () => {
    expect(new Set(EXAMENVRAGEN.map((v) => v.id)).size).toBe(EXAMENVRAGEN.length)
    const fout = EXAMENVRAGEN.filter((v) => v.opties.length !== 4 || new Set(v.opties.map((o) => o.tekst)).size !== 4 || v.opties.filter((o) => o.juist).length !== 1 || !v.uitleg.length)
    expect(fout.map((v) => v.id)).toEqual([])
  })
  it('verwijst naar bestaande secties, klassiekers, denkfouten en zittingen', () => {
    const fout: string[] = []
    for (const v of EXAMENVRAGEN) {
      if (!SECTIES.has(v.sectie)) fout.push(`${v.id} sectie ${v.sectie}`)
      if (v.klassieker && !klassiekerIds.has(v.klassieker)) fout.push(`${v.id} klassieker ${v.klassieker}`)
      for (const o of v.opties) if (o.mis && !MISVATTINGEN[o.mis]) fout.push(`${v.id} mis ${o.mis}`)
      for (const z of v.zittingen) if (!/^(jan|aug)20\d\d[ab]?$|^pe[12]$/.test(z) || !zittingNaam(z)) fout.push(`${v.id} zitting ${z}`)
    }
    for (const g of GENERATOREN) if (g.klassieker && !klassiekerIds.has(g.klassieker)) fout.push(`${g.id} klassieker ${g.klassieker}`)
    expect(fout).toEqual([])
  })
  it('casussen verwijzen naar bestaande secties', () => {
    expect(CASUSSEN.flatMap((c) => c.stappen).filter((s) => !SECTIES.has(s.sectie)).map((s) => s.sectie)).toEqual([])
  })
  it('elke kaart levert een vraag met vier opties', () => {
    expect(new Set(CEL_SPECS.map((s) => s.id)).size).toBe(CEL_SPECS.length)
    for (const s of CEL_SPECS) {
      const v = maakCelVraag(s, { rng: mulberry32(7) })
      expect(v, s.id).toBeTruthy()
      expect(v!.opties?.length ?? 0, s.id).toBe(4)
    }
  })
})

describe('uitleg per foute optie', () => {
  it('elke foute optie van elke examenvraag en generator heeft een reden', () => {
    for (const s of CEL_SPECS)
      for (let seed = 1; seed <= 3; seed++) {
        const v = maakCelVraag(s, { rng: mulberry32(seed) })!
        expect(Object.keys(v.hints ?? {}).length, s.id).toBe(3)
      }
  })
  it('elke gewone examenvraag heeft eigen redenen', () => {
    expect(EXAMENVRAGEN.filter((v) => v.vorm !== 'stellingen' && v.opties.some((o) => !o.juist && !o.waarom)).map((v) => v.id)).toEqual([])
  })
})
