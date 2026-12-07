import { describe, expect, it } from 'vitest'
import { beoordeel, mulberry32 } from '../../lib/questions'
import { vakVan } from '../../lib/vakken'
import { MANNEN, VROUWEN } from './basis'
import { FAMILIES } from './data'
import { bouwPsyExamen, type PsyExamenConfig } from './examen'
import { wisGezien } from './gezien'
import { HOOFDSTUKKEN, SECTIES } from './inhoud'
import { PSY_SPECS, maakPsyVraag } from './kaarten'
import { KLASSIEKERS } from './klassiekers'
import { oefenLijst } from './oefenen'
import { stamVan, telBank } from './tellen'

const NAMEN = [...VROUWEN, ...MANNEN]
const hoofdstukken = HOOFDSTUKKEN.map((h) => h.id)

describe('psychologie: elke kaart', () => {
  it('heeft een eigen ps:-id, een bestaande sectie en hoort bij het vak', () => {
    expect(new Set(PSY_SPECS.map((s) => s.id)).size).toBe(PSY_SPECS.length)
    for (const s of PSY_SPECS) {
      expect(vakVan(s.id), s.id).toBe('psychologie')
      expect(SECTIES.has(s.sectie), `${s.id}: ${s.sectie}`).toBe(true)
      expect(s.sectie.startsWith(`ps${s.hoofdstuk.slice(2)}-`), `${s.id}: ${s.sectie}`).toBe(true)
      if (s.klassieker) expect(KLASSIEKERS[s.klassieker]).toBeTruthy()
    }
  })

  it('geeft over vele seeds 4 verschillende opties, 1 juiste en uitleg met bron', () => {
    const fouten: string[] = []
    for (const spec of PSY_SPECS) {
      const n = spec.kaartSoort === 'generator' || spec.kaartSoort === 'stelling' ? 500 : 25
      for (let seed = 0; seed < n; seed++) {
        const v = maakPsyVraag(spec, { rng: mulberry32(seed) })!
        const teksten = v.opties!.map((o) => o.tekst.trim().toLowerCase())
        const slecht =
          teksten.length !== 4 || new Set(teksten).size !== 4 ? `opties: ${teksten.join(' / ')}`
          : v.juisteIds!.length !== 1 ? 'niet precies 1 juiste'
          : !v.uitleg || !v.bron ? 'geen uitleg of bron'
          : v.opties!.some((o) => !v.juisteIds!.includes(o.id) && !v.hints![o.id]) ? 'foute optie zonder waarom'
          : /undefined|NaN|\{[vm]2?\}/.test(v.prompt + teksten.join() + v.uitleg + Object.values(v.hints!).join()) ? `rare tekst: ${v.prompt}`
          : ''
        if (slecht) {
          fouten.push(`${spec.id} seed ${seed}: ${slecht}`)
          break
        }
        expect(beoordeel(v, { soort: 'keuze', id: v.juisteIds![0] }).oordeel).toBe('juist')
      }
    }
    expect(fouten).toEqual([])
  }, 120_000)

  it('heeft in elke familie verschillende namen en minstens 4 kandidaten', () => {
    for (const f of FAMILIES) {
      expect(new Set(f.begrippen.map((b) => b.id)).size, f.id).toBe(f.begrippen.length)
      const alle = [...f.begrippen, ...(f.buren ?? []).flatMap((id) => FAMILIES.find((x) => x.id === id)!.begrippen)]
      expect(new Set(alle.map((b) => b.naam)).size + (f.lokazen?.length ?? 0), f.id).toBeGreaterThanOrEqual(4)
    }
  })
})

describe('psychologie: omvang en geen herhaling', () => {
  const telling = telBank(NAMEN)

  it('heeft per hoofdstuk ≥ 60 handgeschreven vragen en ≥ 200 varianten, samen ≥ 3000', () => {
    for (const t of telling) {
      expect(t.handgeschreven, `H${t.hoofdstuk} handgeschreven`).toBeGreaterThanOrEqual(60)
      expect(t.varianten, `H${t.hoofdstuk} varianten`).toBeGreaterThanOrEqual(200)
    }
    expect(telling.reduce((n, t) => n + t.varianten, 0)).toBeGreaterThanOrEqual(3000)
  }, 120_000)

  it('geeft per hoofdstuk bij 200 trekkingen minstens 90 % verschillende vragen', () => {
    for (const h of hoofdstukken) {
      const pool = PSY_SPECS.filter((s) => s.hoofdstuk === h && !s.oud)
      wisGezien()
      const lijst = oefenLijst(pool, 200, mulberry32(Number(h.slice(2)) * 101))
      expect(lijst.length, h).toBe(200)
      const stammen = new Set(lijst.map((s) => stamVan(maakPsyVraag(s)!)))
      expect(stammen.size / 200, h).toBeGreaterThanOrEqual(0.9)
    }
  }, 120_000)
})

describe('psychologie: proefexamen', () => {
  const cfg: PsyExamenConfig = { vak: 'psychologie', preset: 'echt', vanDiest: 20, vandenberghe: 10, duurMin: 60, oud: 30, oudCurriculum: false, hoofdstukken }

  it('telt 20 vragen H1–H9 en 10 vragen H10, zonder dubbels en zonder oud curriculum', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const v = bouwPsyExamen(cfg, mulberry32(seed))
      expect(v.length).toBe(30)
      expect(v.filter((x) => x.hoofdstuk === 'PS10').length).toBe(10)
      expect(new Set(v.map((x) => x.kaartId)).size).toBe(30)
      expect(v.some((x) => x.typeLabel === 'Oud curriculum')).toBe(false)
    }
  })

  it('kan 50 vragen, alleen klassiekers en alleen oude vragen samenstellen', () => {
    expect(bouwPsyExamen({ ...cfg, vanDiest: 33, vandenberghe: 17 }, mulberry32(3)).length).toBe(50)
    expect(bouwPsyExamen({ ...cfg, preset: 'klassiekers' }, mulberry32(4)).length).toBe(30)
    const oud = bouwPsyExamen({ ...cfg, preset: 'oud', oud: 100 }, mulberry32(5))
    expect(oud.every((x) => x.kaartId.startsWith('ps:ex:'))).toBe(true)
    expect(oud.length).toBeGreaterThanOrEqual(25)
  })
})
