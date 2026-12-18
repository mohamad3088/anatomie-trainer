// Tests van de zuivere logica van Morfologie der tanden. Fixtures in dit bestand (de inhoudsbestanden worden apart geschreven).
import { describe, expect, it } from 'vitest'
import * as F from './fdi'
import { aanwezigOp, doorbraakTabel, inHetBot, redeneer, type DoorbraakTand } from './doorbraak'
import { kaders, verhouding } from './kader'
import { examenScore, mcPunt, mcScore, openScore } from './score'
import { LEEG, TandSchema, controleerVerwijzingen, VraagSchema, OpenVraagSchema } from './schema'
import { TANDEN as TANDEN_ECHT, laadInhoud } from './inhoud'
import sam from './inhoud/samenvatting.json'

// Doorbraaktijden uit de samenvatting H6 › 6.2 (melk in maanden, definitief in jaren)
const D: [number, number, number][] = [
  [81, 6, 6], [82, 7, 7], [51, 7.5, 7.5], [52, 9, 9], [84, 12, 12], [54, 14, 14], [83, 16, 16], [53, 18, 18], [85, 20, 20], [55, 24, 30],
  [11, 7, 8], [41, 6, 7], [12, 8, 9], [42, 7, 8], [13, 11, 12], [43, 9, 10], [14, 10, 11], [44, 10, 12], [15, 10, 12], [45, 11, 12],
  [16, 6, 7], [46, 6, 7], [17, 12, 13], [47, 12, 13], [18, 17, 22], [48, 17, 22],
]
const TANDEN: DoorbraakTand[] = D.map(([fdi, van, tot]) => ({
  id: `t${fdi}`, fdi, gebit: fdi >= 50 ? 'melk' : 'definitief', kaak: F.kaakVan(fdi), naam: F.naam(fdi),
  doorbraak: { van, tot, eenheid: fdi >= 50 ? 'maand' : 'jaar', bron: 'H6 › 6.2' },
  ...(fdi >= 50 ? { opvolger: `t${fdi - 40}` } : fdi % 10 <= 5 ? { voorganger: `t${fdi + 40}` } : {}),
}))

describe('FDI', () => {
  it('kwadrant, kaak en zijde', () => {
    expect(F.kwadrant(46)).toBe(4)
    expect(F.kaakVan(21)).toBe('boven')
    expect(F.kaakVan(74)).toBe('onder')
    expect(F.zijdePatient(11)).toBe('rechts')
    // je kijkt naar de patiënt: kwadrant 1 en 4 links op het schema
    expect([11, 48, 55, 81].map(F.zijdeSchema)).toEqual(['links', 'links', 'links', 'links'])
    expect([21, 36, 64, 73].map(F.zijdeSchema)).toEqual(['rechts', 'rechts', 'rechts', 'rechts'])
  })
  it('spiegel', () => {
    expect(F.spiegel(11)).toBe(21)
    expect(F.spiegel(46)).toBe(36)
    expect(F.spiegel(54)).toBe(64)
    expect(F.spiegel(84)).toBe(74)
    for (const n of F.alleNummers()) expect(F.spiegel(F.spiegel(n))).toBe(n)
  })
  it('melk en definitief (+40), opvolger en voorganger', () => {
    expect(F.naarDefinitief(74)).toBe(34)
    expect(F.naarMelk(14)).toBe(54)
    expect(F.naarMelk(16)).toBeNull()
    expect(F.opvolger(53)).toBe(13)
    expect(F.opvolger(74)).toBe(34)
    expect(F.opvolger(14)).toBeNull()
    expect(F.voorganger(45)).toBe(85)
    expect(F.voorganger(36)).toBeNull()
    expect(F.voorganger(18)).toBeNull()
  })
  it('type-id', () => {
    expect(F.typeId(21)).toBe('t11')
    expect(F.typeId(74)).toBe('t84')
    expect(F.typeId(36)).toBe('t46')
    expect(F.typeId(64)).toBe('t54')
    expect(F.typeId(47)).toBe('t47')
    expect(F.nummersVanType('t55')).toEqual([55, 65])
    expect(new Set(F.alleNummers().map(F.typeId)).size).toBe(26)
  })
  it('namen', () => {
    expect(F.naam(11)).toBe('centrale bovensnijtand')
    expect(F.naam(43)).toBe('onderhoektand')
    expect(F.naam(24)).toBe('eerste bovenpremolaar')
    expect(F.naam(47)).toBe('tweede ondermolaar')
    expect(F.naam(54)).toBe('eerste bovenmelkmolaar')
    expect(F.naam(85)).toBe('tweede ondermelkmolaar')
    expect(F.naam(73)).toBe('ondermelkhoektand')
    expect(F.volledigeNaam(21)).toBe('linker centrale bovensnijtand')
  })
  it('geldig', () => {
    expect(F.alleNummers()).toHaveLength(52)
    expect([11, 18, 48, 55, 85].every(F.geldig)).toBe(true)
    expect([10, 19, 56, 86, 91, 5, 11.5].some(F.geldig)).toBe(false)
    expect(() => F.spiegel(19)).toThrow()
  })
})

describe('doorbraak', () => {
  it('tabel volgt de volgorde van H6 › 6.2', () => {
    const t = doorbraakTabel(TANDEN)
    expect(t.melk.map((r) => r.fdi)).toEqual([81, 82, 51, 52, 84, 54, 83, 53, 85, 55])
    // definitief: eerst 6 jaar (onder eerst), de derde molaren als laatste
    expect(t.definitief.slice(0, 3).map((r) => r.fdi)).toEqual([41, 46, 16])
    expect(t.definitief.at(-1)!.vanJaren).toBe(17)
    // de onderhoektand (9–10) vóór de premolaren, de bovenhoektand (11–12) erna
    const i = (n: number) => t.definitief.findIndex((r) => r.fdi === n)
    expect(i(43)).toBeLessThan(i(14))
    expect(i(13)).toBeGreaterThan(i(15))
  })
  it('0 en 3 jaar', () => {
    expect(aanwezigOp(TANDEN, 0.4)).toEqual([])
    expect(aanwezigOp(TANDEN, 0.5)).toEqual([71, 81])
    const drie = aanwezigOp(TANDEN, 3)
    expect(drie).toHaveLength(20)
    expect(drie.every((n) => n >= 50)).toBe(true)
  })
  it('melktand verdwijnt als de opvolger doorbreekt; molaren komen erbij', () => {
    const zes = aanwezigOp(TANDEN, 6)
    expect(zes).toContain(16)
    expect(zes).toContain(46)
    expect(zes).toContain(41)
    expect(zes).not.toContain(81)
    expect(zes).toContain(51)
    expect(zes).toHaveLength(20 - 2 + 6)
    expect(aanwezigOp(TANDEN, 13).every((n) => n < 50)).toBe(true)
    expect(aanwezigOp(TANDEN, 25)).toHaveLength(32)
    expect(inHetBot(TANDEN, 6)).toContain(13)
    expect(inHetBot(TANDEN, 6)).toContain(11)
    expect(inHetBot(TANDEN, 6)).not.toContain(41) // al doorgebroken
  })
  it('voorbeeld uit de les: 8–9 jaar', () => {
    const acht = aanwezigOp(TANDEN, 8)
    // bovenkaak: definitieve 11, 12, melkhoektand, beide melkmolaren, 16; onderkaak: 41, 42, melkhoektand, melkmolaren, 46
    expect(acht.filter((n) => [1, 5].includes(F.kwadrant(n))).sort()).toEqual([11, 12, 16, 53, 54, 55])
    expect(acht.filter((n) => [4, 8].includes(F.kwadrant(n))).sort()).toEqual([41, 42, 46, 83, 84, 85])
    const r = redeneer(TANDEN, acht)
    expect(r.ondergrens).toBe(8)
    expect(r.bovengrens).toBe(9)
    expect(r.laatst!.id).toBe('t12')
    expect(r.eerstOntbrekend!.id).toBe('t43')
    expect(r.tekst).toContain('laterale bovensnijtand')
  })
  it('alle melktanden, nog geen definitieve: 2–6 jaar', () => {
    const r = redeneer(TANDEN, aanwezigOp(TANDEN, 4))
    expect(r.ondergrens).toBe(2)
    expect(r.bovengrens).toBe(6)
  })
  it('redenering is consistent met aanwezigOp op elke leeftijd', () => {
    for (let l = 0.5; l <= 25; l += 0.25) {
      const r = redeneer(TANDEN, aanwezigOp(TANDEN, l))
      expect(r.ondergrens).toBeLessThanOrEqual(l)
      if (r.bovengrens !== null) expect(r.bovengrens).toBeGreaterThan(l)
    }
  })
})

describe('kaders (H1 › 1.10, centrale bovensnijtand)', () => {
  const a11 = { kroon: 11.2, wortel: 13, mdMax: 8.6, mdCerv: 6.4, vlMax: 7.1, vlCerv: 6.3, curvM: 2.8, curvD: 2.3 }
  const k = kaders(a11, 'boven')
  it('afmetingen ×3', () => {
    expect(k.V.hoogte).toBeCloseTo(33.6 + 39)
    expect(k.V.breedte).toBeCloseTo(25.8)
    expect(k.L.breedte).toBeCloseTo(25.8)
    expect(k.M.breedte).toBeCloseTo(21.3)
    expect([k.O.breedte, k.O.hoogte]).toEqual([25.8, 21.3])
    expect(k.V.middellijn).toBeCloseTo(12.9)
  })
  it('boventand: kroon onderaan, grens op de wortellengte', () => {
    expect(k.V.grens).toBeCloseTo(39)
    expect(k.V.onder).toBe('incisaal/occlusaal')
    const o = kaders(a11, 'onder')
    expect(o.V.grens).toBeCloseTo(33.6)
    expect(o.V.boven).toBe('incisaal/occlusaal')
  })
  it('cervicale curvatuur: mesiaal 8,4 en distaal 6,9 mm van de grens naar de kroon, op de cervicale M-D (19,2)', () => {
    const m = k.V.punten.find((p) => p.wat === 'mesiale curvatuur')!
    const d = k.V.punten.find((p) => p.wat === 'distale curvatuur')!
    expect(m.x - d.x).toBeCloseTo(19.2)
    expect(m.y - k.V.grens!).toBeCloseTo(8.4)
    expect(d.y - k.V.grens!).toBeCloseTo(6.9)
    expect(m.x).toBeGreaterThan(d.x) // V-kader: mesiaal rechts
    const lm = k.L.punten.find((p) => p.wat === 'mesiale curvatuur')!
    expect(lm.x).toBeLessThan(k.L.middellijn) // L-kader: mesiaal links
    // M-kader: cervicale V-L 18,9 op de grens, mesiale curvatuur in het midden
    const [cv, cl, mc] = k.M.punten
    expect(cl.x - cv.x).toBeCloseTo(18.9)
    expect(cv.y).toBeCloseTo(39)
    expect(mc.x).toBeCloseTo(k.M.middellijn)
    expect(mc.y - 39).toBeCloseTo(8.4)
    // ondertand: naar de kroon = omhoog
    const o = kaders(a11, 'onder')
    expect(o.V.punten[1].y).toBeCloseTo(33.6 - 8.4)
  })
  it('verhouding', () => {
    expect(verhouding(a11)).toBe('hoger dan breed')
    expect(verhouding({ ...a11, kroon: 7.5, mdMax: 10.4 })).toBe('breder dan hoog')
  })
})

describe('score', () => {
  it('giscorrectie per vraag', () => {
    expect(mcPunt({ antwoord: 'juist', opties: 4 })).toBe(1)
    expect(mcPunt({ antwoord: 'fout', opties: 4 })).toBeCloseTo(-1 / 3)
    expect(mcPunt({ antwoord: 'fout', opties: 5 })).toBeCloseTo(-1 / 4)
    expect(mcPunt({ antwoord: 'blanco', opties: 4 })).toBe(0)
  })
  it('MC op 12', () => {
    const alles = Array.from({ length: 18 }, () => ({ antwoord: 'juist' as const, opties: 4 }))
    expect(mcScore(alles).score).toBe(12)
    const half = alles.map((a, i) => (i < 9 ? a : { antwoord: 'blanco' as const, opties: 4 }))
    expect(mcScore(half).score).toBe(6)
    // 12 juist, 6 fout bij 4 opties: 12 − 2 = 10 → 10/18 × 12
    const mix = alles.map((a, i) => (i < 12 ? a : { antwoord: 'fout' as const, opties: 4 }))
    expect(mcScore(mix).score).toBeCloseTo((10 / 18) * 12)
    // nooit onder 0
    expect(mcScore(alles.map(() => ({ antwoord: 'fout' as const, opties: 4 }))).score).toBe(0)
  })
  it('open vragen en totaal op 20', () => {
    expect(openScore({ afgevinkt: [1, 1, 0.5] })).toBe(2.5)
    expect(openScore({ afgevinkt: [4, 1] })).toBe(4)
    const alles = Array.from({ length: 18 }, () => ({ antwoord: 'juist' as const, opties: 4 }))
    const s = examenScore(alles, [{ afgevinkt: [2, 2] }, { afgevinkt: [1] }])
    expect(s.totaal).toBe(12 + 4 + 1)
  })
})

describe('schema en laden', () => {
  const tand = {
    id: 't54', fdi: 54, gebit: 'melk', groep: 'melkmolaar', kaak: 'boven', naam: 'eerste bovenmelkmolaar', afk: '1ste BMM', kern: 'x', wortels: 3, cuspides: 4,
    kenmerken: [{ aanzicht: 'V', tekst: 'x', bron: 'H6' }], argumenten: ['a'], verwar: ['t14'], doorbraak: { van: 14, tot: 14, eenheid: 'maand', bron: 'H6 › 6.2' }, opvolger: 't14',
  }
  it('een geldige tand', () => {
    expect(TandSchema.safeParse(tand).success).toBe(true)
    expect(TandSchema.safeParse({ ...tand, id: 't64' }).success).toBe(false)
    expect(TandSchema.safeParse({ ...tand, gebit: 'definitief' }).success).toBe(false)
    expect(TandSchema.safeParse({ ...tand, onbekend: 1 }).success).toBe(false)
  })
  it('vragen: precies één juist; open: gewichten 4', () => {
    const v = { id: 'pe-02', soort: 'herkennen', hoofdstuk: 'MO2', stam: 's', opties: ['a', 'b', 'c', 'd'].map((t, i) => ({ tekst: t, juist: i === 0 })), uitleg: 'u', bron: 'b' }
    expect(VraagSchema.safeParse(v).success).toBe(true)
    expect(VraagSchema.safeParse({ ...v, opties: v.opties.map((o) => ({ ...o, juist: true })) }).success).toBe(false)
    const o = { id: 'pe-27', vraag: 'v', tanden: ['t11'], model: 'm', checklist: [{ tekst: 'a', gewicht: 3 }, { tekst: 'b', gewicht: 1 }], bron: 'b' }
    expect(OpenVraagSchema.safeParse(o).success).toBe(true)
    expect(OpenVraagSchema.safeParse({ ...o, checklist: [{ tekst: 'a', gewicht: 3 }] }).success).toBe(false)
  })
  it('ontbrekende bestanden worden leeg, verwijzingen worden gecontroleerd', () => {
    const r = laadInhoud({})
    expect(r.ontbreekt).toHaveLength(9)
    expect(r.fouten).toEqual([])
    expect(r.inhoud).toEqual(LEEG)
    const met = laadInhoud({ tanden: [tand] })
    expect(met.fouten.some((f) => f.includes('t14'))).toBe(true) // verwar en opvolger t14 bestaan niet
    expect(controleerVerwijzingen({ ...LEEG, beelden: [] }, () => false)).toEqual([])
  })
})

describe('samenvatting', () => {
  it('H0–H6 en Z1, unieke sectie-id', () => {
    expect(sam.hoofdstukken.map((h) => h.id)).toEqual(['MO0', 'MO1', 'MO2', 'MO3', 'MO4', 'MO5', 'MO6'])
    expect(sam.grotelijn.id).toBe('MOZ1')
    const ids = [...sam.hoofdstukken, sam.grotelijn].flatMap((h) => h.secties.map((s) => s.id))
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids.every((id) => /^mo(z1|\d)-[a-z0-9-]+$/.test(id))).toBe(true)
  })
})

describe('echte tanden.json (zodra aanwezig)', () => {
  it.skipIf(TANDEN_ECHT.length === 0)('doorbraaktijden kloppen met H6 › 6.2 en met de fixtures', () => {
    for (const [fdi, van, tot] of D) {
      const t = TANDEN_ECHT.find((x) => x.fdi === fdi)
      expect(t, `t${fdi}`).toBeDefined()
      expect([t!.doorbraak.van, t!.doorbraak.tot], `t${fdi}`).toEqual([van, tot])
    }
    expect(aanwezigOp(TANDEN_ECHT, 3)).toHaveLength(20)
    const r = redeneer(TANDEN_ECHT, aanwezigOp(TANDEN_ECHT, 8))
    expect([r.ondergrens, r.bovengrens]).toEqual([8, 9])
    for (const t of TANDEN_ECHT) if (t.afmetingen) expect(kaders(t.afmetingen, t.kaak).V.hoogte).toBeCloseTo((t.afmetingen.kroon + t.afmetingen.wortel) * 3)
  })
})
