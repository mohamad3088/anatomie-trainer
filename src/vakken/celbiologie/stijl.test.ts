// De vaste vragen in examenstijl: vorm, index, spreiding op het proefexamen en in de dagplanning.
import { describe, expect, it } from 'vitest'
import type { KaartRec } from '../../lib/db'
import { mulberry32 } from '../../lib/questions'
import { KLASSIEKERS } from './data/klassiekers'
import { examenVerdeling, hoofdstukGewicht, kiesExamenSpecs } from './examen'
import { SECTIES, nummerVanSectie } from './inhoud'
import { CEL_SPECS, PLAN_SPECS, SPEC_BY_ID, maakCelVraag } from './kaarten'
import { MISVATTINGEN } from './misvattingen'
import { CEL_STANDAARD, planCel } from './opslag'
import { STIJLVRAGEN } from './stijl'

const specs = CEL_SPECS.filter((s) => s.kaartSoort === 'stijl')

describe('vragen in examenstijl', () => {
  it('index en inhoud horen bij elkaar', () => {
    expect(STIJLVRAGEN.length).toBeGreaterThan(700)
    expect(specs.map((s) => s.id)).toEqual(STIJLVRAGEN.map((v) => `cb:stijl:${v.id}`))
    for (const v of STIJLVRAGEN) {
      const s = SPEC_BY_ID.get(`cb:stijl:${v.id}`)!
      expect([s.sectie, s.soort, s.vormen[0], s.hoofdstuk], v.id).toEqual([v.sectie, v.vaardigheid, v.vorm, `CB${nummerVanSectie(v.sectie)}`])
      expect(SECTIES.has(v.sectie), v.id).toBe(true)
      if (v.klassieker) expect(KLASSIEKERS.some((k) => k.id === v.klassieker), v.id).toBe(true)
      for (const o of v.opties ?? []) if (o.mis) expect(MISVATTINGEN[o.mis], v.id).toBeTruthy()
    }
  })
  it('elke vraag heeft vier verschillende opties, één juiste en een reden bij elke foute', () => {
    for (const s of specs)
      for (const seed of [1, 2, 3]) {
        const v = maakCelVraag(s, { rng: mulberry32(seed) })!
        expect(new Set(v.opties!.map((o) => o.tekst)).size, s.id).toBe(4)
        expect(v.juisteIds, s.id).toHaveLength(1)
        expect(Object.keys(v.hints ?? {}), s.id).toHaveLength(3)
        expect(v.uitleg, s.id).toBeTruthy()
      }
  })
  it('de juiste optie is niet te herkennen aan haar lengte', () => {
    const mc = STIJLVRAGEN.filter((v) => v.opties)
    const langst = mc.filter((v) => v.opties!.every((o) => o.juist || o.tekst.length < v.opties!.find((x) => x.juist)!.tekst.length))
    expect(langst.length / mc.length).toBeLessThan(0.35)
  })
  it('het proefexamen volgt nog altijd het gewicht van de hoofdstukken', () => {
    const cfg = { vak: 'celbiologie' as const, preset: 'echt' as const, aantal: 50, duurMin: 180, oud: 0, verdeling: examenVerdeling(), hoofdstukken: Object.keys(hoofdstukGewicht()) }
    const tel: Record<string, number> = {}
    for (let seed = 1; seed <= 40; seed++) for (const s of kiesExamenSpecs(cfg, mulberry32(seed))) tel[s.hoofdstuk] = (tel[s.hoofdstuk] ?? 0) + 1
    expect(tel.CB3).toBeGreaterThan(tel.CB5)
    expect(tel.CB3 / (40 * 50)).toBeGreaterThan(0.25)
    expect((tel.CB1 + tel.CB7) / (40 * 50)).toBeLessThan(0.2)
  })
  it('een derde van de nieuwe kaarten per dag is in examenstijl, daarna alles', () => {
    const inst = { ...CEL_STANDAARD, nieuwPerDag: 24 }
    const stijl = (l: { id: string }[]) => l.filter((s) => s.id.startsWith('cb:stijl:')).length
    const plan = planCel(inst, new Map())
    expect(plan.nieuw).toHaveLength(24)
    expect(stijl(plan.nieuw)).toBe(8)
    expect(plan.volgorde).toHaveLength(24)
    const lang = new Date(Date.now() + 90 * 864e5)
    const gedaan = new Map(PLAN_SPECS.map((s) => [s.id, { id: s.id, eersteKeer: 0, due: lang, state: 2, lapses: 0, stability: 90 } as unknown as KaartRec]))
    expect(stijl(planCel(inst, gedaan).nieuw)).toBe(24)
  })
})
