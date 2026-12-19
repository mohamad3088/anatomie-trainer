import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../basis'
import { testGenerator } from '../testhulp'
import type { MCAntwoord, Opgave } from '../types'
import { HARTTONEN, LETSELS, RICHTINGEN } from './data'
import { GENERATOREN, generatorenVoor, kiesAfleiders, maakWelke } from './generatoren'
import { activatie, aortaGetekend, NORMAAL, schemaLus, simuleer, systoleDuur } from './model'
import { cyclusVan, normaal, pastBij, TOESTAND_IDS, TOESTANDEN, type ToestandId } from './toestanden'

const ALLE = TOESTAND_IDS.flatMap((t) => [cyclusVan(t, 0), cyclusVan(t, 1)].map((c) => ({ t, c })))

describe('model van de hartcyclus', () => {
  it('normaalwaarden uit H5–H6 (EDV ± 120, ESV ± 50, SV ± 70, aorta ± 120/80, LA ± 8, EF ≥ 55 %)', () => {
    const m = normaal().m
    expect(m.edv).toBeGreaterThan(110); expect(m.edv).toBeLessThan(135)
    expect(m.esv).toBeGreaterThan(40); expect(m.esv).toBeLessThan(60)
    expect(m.sv).toBeGreaterThan(60); expect(m.sv).toBeLessThan(85)
    expect(m.ef).toBeGreaterThanOrEqual(0.55)
    expect(m.aoSys).toBeGreaterThan(105); expect(m.aoSys).toBeLessThan(135)
    expect(m.aoDia).toBeGreaterThan(65); expect(m.aoDia).toBeLessThan(90)
    expect(m.laGem).toBeGreaterThan(3); expect(m.laGem).toBeLessThan(12)
    expect(m.co).toBeGreaterThan(4.5); expect(m.co).toBeLessThan(6.5)
    // ± 300 ms systole, ± 500 ms diastole bij 75/min
    expect(m.systole).toBeGreaterThan(0.25); expect(m.systole).toBeLessThan(0.36)
    expect(m.diastole).toBeGreaterThan(0.44)
  })

  it('invarianten in elke toestand: SV = EDV − ESV, klepmomenten op de drukkruisingen, volgorde van de kleppen', () => {
    for (const { t, c } of ALLE) {
      const { m, iv, ev } = c
      expect(m.sv, t).toBeCloseTo(m.edv - m.esv, 9)
      expect(Math.max(...c.vlv), t).toBe(m.edv)
      expect(Math.min(...c.vlv), t).toBe(m.esv)
      // volgorde: mitralis dicht → aorta open → aorta dicht → mitralis open
      expect(ev.mitralisSluit, t).toBeLessThan(ev.aortaOpent)
      expect(ev.aortaOpent, t).toBeLessThan(ev.aortaSluit)
      expect(ev.aortaSluit, t).toBeLessThan(ev.mitralisOpent)
      // drukkruisingen: vlak voor en na elk klepmoment wisselt het teken van de gradiënt
      const k = (a: number[], b: number[], i: number) => Math.sign(a[i] - b[i])
      expect(k(c.plv, c.pla, iv.mitralisSluit - 1), t).toBeLessThan(0)
      expect(k(c.plv, c.pla, iv.mitralisSluit), t).toBeGreaterThanOrEqual(0)
      expect(k(c.plv, c.pao, iv.aortaOpent - 1), t).toBeLessThanOrEqual(0)
      expect(k(c.plv, c.pao, iv.aortaOpent), t).toBeGreaterThan(0)
      expect(k(c.plv, c.pao, iv.aortaSluit - 1), t).toBeGreaterThan(0)
      expect(k(c.plv, c.pao, iv.aortaSluit), t).toBeLessThanOrEqual(0)
      expect(k(c.plv, c.pla, iv.mitralisOpent - 1), t).toBeGreaterThanOrEqual(0)
      expect(k(c.plv, c.pla, iv.mitralisOpent), t).toBeLessThan(0)
      // voorwaartse flow door de aortaklep alleen tussen opening en sluiting
      c.qav.forEach((q, i) => { if (q > 0) { expect(i, t).toBeGreaterThanOrEqual(iv.aortaOpent); expect(i, t).toBeLessThan(iv.aortaSluit) } })
      // de cyclus is stabiel: begin en einde van het venster liggen dicht bij elkaar
      expect(Math.abs(c.vlv[0] - c.vlv[c.vlv.length - 1]), t).toBeLessThan(2)
      expect(Math.abs(c.pao[0] - c.pao[c.pao.length - 1]), t).toBeLessThan(2)
      // fysiologisch mogelijk
      expect(Math.min(...c.pao), t).toBeGreaterThan(20)
      expect(m.esv, t).toBeGreaterThan(c.params.v0)
    }
  })

  it('echte isovolumetrische fasen zonder lek, geen bij een insufficiëntie (H9)', () => {
    for (const { t, c } of ALLE) {
      const lek = c.params.rAr !== null || c.params.rMr !== null
      if (lek) expect(Math.max(Math.abs(c.m.dvContractie), Math.abs(c.m.dvRelaxatie)), t).toBeGreaterThan(3)
      else {
        expect(Math.abs(c.m.dvContractie), t).toBeLessThan(1)
        expect(Math.abs(c.m.dvRelaxatie), t).toBeLessThan(1)
      }
    }
  })

  it('kenmerken uit H5–H9 zijn meetbaar in de curves', () => {
    const n = normaal().m
    for (const e of [0, 1] as const) {
      const as = cyclusVan('aortaklepstenose', e).m
      expect(as.aortaGradient).toBeGreaterThan(20)
      const ai = cyclusVan('aortaklepinsufficientie', e).m
      expect(ai.polsdruk).toBeGreaterThan(n.polsdruk + 25)
      expect(ai.aoDia).toBeLessThan(n.aoDia - 12)
      expect(ai.dvRelaxatie).toBeGreaterThan(3)
      expect(ai.edv).toBeGreaterThan(n.edv + 30)
      const mi = cyclusVan('mitralisinsufficientie', e).m
      expect(mi.laSysMax).toBeGreaterThan(n.laSysMax + 6)
      expect(mi.esv).toBeLessThan(n.esv)
      expect(mi.svVoorwaarts).toBeLessThan(mi.sv)
      const ms = cyclusVan('mitralisstenose', e).m
      expect(ms.mitraalGradient).toBeGreaterThan(4)
      const r = cyclusVan('restrictie', e)
      expect(r.m.edp).toBeGreaterThan(n.edp + 8)
      expect(r.params.edK).toBeGreaterThan(NORMAAL.edK) // steilere EDPVR
      const cop = cyclusVan('contractiliteit-op', e)
      expect(cop.params.ees).toBeGreaterThan(NORMAAL.ees) // steilere ESPVR
      expect(cop.m.dpdtMax).toBeGreaterThan(n.dpdtMax)
      const b = cyclusVan('bradycardie', e).m
      // bij een tragere frequentie verlengt vooral de diastole (H5)
      expect(b.diastole - n.diastole).toBeGreaterThan(3 * Math.abs(b.systole - n.systole))
    }
    // dicrotic notch alleen bij een sluitende aortaklep
    const c = normaal()
    expect(aortaGetekend(c).some((x, i) => x !== c.pao[i])).toBe(true)
    const ai = cyclusVan('aortaklepinsufficientie')
    expect(aortaGetekend(ai)).toEqual(ai.pao)
  })

  it('elke toestand toont zijn eigen kenmerk; afleiders tonen het niet', () => {
    for (const w of ['pv', 'wiggers'] as const) {
      for (const t of TOESTAND_IDS) {
        if (!TOESTANDEN[t].vraagIn.includes(w)) continue
        for (const e of [0, 1] as const) expect(pastBij(t, cyclusVan(t, e), w), `${t} ${e} ${w}`).toBe(true)
      }
    }
    for (let s = 1; s <= 300; s++) {
      const rng = mulberry32(s)
      const w = s % 2 ? 'pv' : 'wiggers'
      const doelen = TOESTAND_IDS.filter((t) => TOESTANDEN[t].vraagIn.includes(w))
      const doel = doelen[s % doelen.length]
      const afl = kiesAfleiders(doel, w, ((s % 3) + 1) as 1 | 2 | 3, rng)
      expect(new Set(afl.map((a) => a.toestand)).size).toBe(3)
      for (const a of afl) expect(pastBij(doel, cyclusVan(a.toestand, a.ernst), w), `${doel} ← ${a.toestand}`).toBe(false)
    }
  })

  it('elk toestandspaar is onderscheidbaar: geen andere toestand (in geen enkele ernst) toont het kenmerk van het doel', () => {
    for (const w of ['pv', 'wiggers'] as const) {
      for (const doel of TOESTAND_IDS) {
        if (!TOESTANDEN[doel].vraagIn.includes(w)) continue
        for (const t of TOESTAND_IDS) {
          if (t === doel) continue
          for (const e of [0, 1] as const) expect(pastBij(doel, cyclusVan(t, e), w), `${w}: ${doel} ← ${t} (${e})`).toBe(false)
        }
      }
    }
  })

  it('aortaklepstenose: LV-piekdruk ± 170–210 mmHg, ruim boven elke andere toestand, met een zichtbare gradiënt (H9)', () => {
    const andere = TOESTAND_IDS.filter((t) => t !== 'aortaklepstenose').flatMap((t) => [0, 1].map((e) => cyclusVan(t, e as 0 | 1).m.plvMax))
    for (const e of [0, 1] as const) {
      const m = cyclusVan('aortaklepstenose', e).m
      expect(m.plvMax).toBeGreaterThan(170); expect(m.plvMax).toBeLessThan(210)
      expect(m.aoSys).toBeGreaterThan(100); expect(m.aoSys).toBeLessThan(125)
      expect(m.aortaGradient).toBeGreaterThan(50)
      expect(m.plvMax).toBeGreaterThan(Math.max(...andere) + 15) // ook boven "meer afterload"
    }
  })

  it('mitralisinsufficiëntie: aorta blijft ± 100–115/60–80 mmHg (een lage aortadruk is geen kenmerk van MI)', () => {
    for (const e of [0, 1] as const) {
      const m = cyclusVan('mitralisinsufficientie', e).m
      expect(m.aoSys).toBeGreaterThan(100); expect(m.aoSys).toBeLessThan(115)
      expect(m.aoDia).toBeGreaterThan(60); expect(m.aoDia).toBeLessThan(80)
    }
  })

  it('activatie: systole wordt maar weinig korter bij een hogere frequentie', () => {
    expect(systoleDuur(75)).toBeCloseTo(0.376, 2)
    expect(systoleDuur(150) / systoleDuur(75)).toBeGreaterThan(0.65)
    expect(activatie(-0.01, 75)).toBe(0)
    expect(activatie(systoleDuur(75) + 0.01, 75)).toBe(0)
    // ook bij 40 en 150/min vindt het model alle klepmomenten
    for (const hr of [40, 60, 100, 130, 150]) expect(() => simuleer({ ...NORMAAL, hr })).not.toThrow()
  })

  it('schematische lus: SV = EDV − ESV per constructie', () => {
    const l = schemaLus({ edv: 130, esv: 60, edp: 10, pDia: 80, pMax: 125 })
    expect(Math.max(...l.v) - Math.min(...l.v)).toBeCloseTo(70, 6)
    expect(l.v[l.hoek.ms]).toBe(130)
    expect(l.v[l.hoek.as]).toBeCloseTo(60, 6)
  })
})

describe('richtingen uit de samenvatting kloppen met het model', () => {
  it.each(RICHTINGEN.map((r) => [`${r.toestand}: ${r.grootheid} ${r.richting}`, r] as const))('%s', (_, r) => {
    const n = r.meet(normaal().m)
    for (const e of [0, 1] as const) {
      const x = r.meet(cyclusVan(r.toestand, e).m)
      const d = (x - n) / Math.max(1, Math.abs(n))
      if (r.richting === 'stijgt') expect(d).toBeGreaterThan(0.02)
      else if (r.richting === 'daalt') expect(d).toBeLessThan(-0.02)
      else expect(Math.abs(d)).toBeLessThan(0.02)
    }
  })
})

describe('feiten', () => {
  it('souffles: H5-regel (stenose waar de klep open moet, insufficiëntie waar ze dicht moet)', () => {
    const regel = (naam: string) => {
      const n = naam.toLowerCase()
      const semilunair = n.includes('aorta') || n.includes('pulmonalis')
      const stenose = n.includes('stenose')
      // systole: semilunaire kleppen open, AV-kleppen dicht
      return semilunair === stenose ? 'systolisch' : 'diastolisch'
    }
    for (const l of LETSELS) expect(l.timing, l.naam).toBe(regel(l.naam))
    expect(LETSELS.find((l) => l.naam === 'Mitralisinsufficiëntie')?.timing).toBe('systolisch') // Z2: vijf jaar terug
    expect(LETSELS.find((l) => l.naam === 'Mitralisstenose')?.timing).toBe('diastolisch')
    expect(HARTTONEN.map((h) => h.naam)).toEqual(['S1', 'S2', 'S3', 'S4'])
  })
})

describe('generatoren', () => {
  for (const g of GENERATOREN) it(`${g.naam} (300 seeds × 3 standen)`, () => void testGenerator(g, 300, { minVerschillend: 4 }))

  it('welke-grafiek: het juiste paneel toont het kenmerk, elk fout paneel niet', () => {
    for (const w of ['pv', 'wiggers'] as const) {
      const g = maakWelke(w)
      for (let s = 1; s <= 300; s++) {
        for (const m of [1, 2, 3] as const) {
          const o = g.maak(mulberry32(s * 31 + m), m) as Opgave & MCAntwoord
          const panelen = o.beeld!.panelen as { toestand: ToestandId; ernst: 0 | 1 }[]
          expect(panelen.length).toBe(4)
          const doel = panelen[o.juist].toestand
          expect(o.vraag).toContain(TOESTANDEN[doel].bij)
          panelen.forEach((p, i) => expect(pastBij(doel, cyclusVan(p.toestand, p.ernst), w), `${w} ${s} ${i}`).toBe(i === o.juist))
        }
      }
    }
  })

  it('rekenen: herberekening en voorbeelden uit H6 en Z2', () => {
    const g = GENERATOREN.find((x) => x.naam === 'hc-rekenen')!
    for (let s = 1; s <= 300; s++) for (const m of [1, 2, 3] as const) {
      const o = g.maak(mulberry32(s), m)
      if (o.vorm !== 'getal') throw new Error('getal verwacht')
      const b = o.beeld as { edv: number; esv: number } | undefined
      if (o.vraag.includes('slagvolume (SV)')) expect(o.juist).toBe(b!.edv - b!.esv)
      if (o.vraag.includes('ejectiefractie (EF)')) expect(o.juist).toBeCloseTo(((b!.edv - b!.esv) / b!.edv) * 100, 1)
      const hr = /frequentie is (\d+)/.exec(o.vraag)
      if (hr) expect(Math.abs(o.juist - ((b!.edv - b!.esv) * Number(hr[1])) / 1000)).toBeLessThanOrEqual(0.0051)
      const ef = /ejectiefractie is (\d+) % en het slagvolume (\d+)/.exec(o.vraag)
      if (ef) {
        const edv = Number(ef[2]) / (Number(ef[1]) / 100)
        expect(o.juist).toBeCloseTo(o.vraag.includes('ESV') ? edv - Number(ef[2]) : edv, 6)
      }
    }
    // H6/Z2: EDV 120, ESV 50 → EF ≈ 58 %; EDV 130, ESV 60 → EF ≈ 54 %; EF 25 % en SV 50 → ESV 150 ml
    expect(((120 - 50) / 120) * 100).toBeCloseTo(58.3, 1)
    expect(((130 - 60) / 130) * 100).toBeCloseTo(53.8, 1)
    expect(50 / 0.25 - 50).toBe(150)
  })

  it('instelling kiest de passende generatoren zonder de kaart-id te veranderen', () => {
    const namen = new Set(GENERATOREN.map((g) => g.naam))
    for (const s of ['aortaklepstenose', 'aortaklepinsufficientie', 'aortaklepinsufficiëntie', 'mitralisstenose', 'mitralisinsufficientie', 'preload', 'afterload', 'contractiliteit', 'restrictie', 'carotismassage', 'pvlus', 'wiggers', 'souffle', 'harttonen', 'ef']) {
      const lijst = generatorenVoor(s)
      expect(lijst, s).not.toBeNull()
      expect(lijst!.length, s).toBeGreaterThan(0)
      for (const g of lijst!) {
        expect(namen.has(g.naam), `${s}: ${g.naam}`).toBe(true)
        for (let k = 1; k <= 60; k++) for (const m of [1, 2, 3] as const) g.maak(mulberry32(k), m)
      }
    }
    expect(generatorenVoor('iets-anders')).toBeNull()
    expect(generatorenVoor(null)).toBeNull()
    // vaste toestand: elke welke-vraag gaat over die toestand
    const ai = generatorenVoor('aortaklepinsufficientie')!.find((g) => g.naam === 'hc-welke-wiggers')!
    for (let k = 1; k <= 50; k++) expect(ai.maak(mulberry32(k), 2).vraag).toContain('aortaklepinsufficiëntie')
  })
})
