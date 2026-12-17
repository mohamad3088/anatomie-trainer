// Rekenen en scores: elk antwoord wordt hier opnieuw uitgerekend uit de getrokken getallen, met de formules uit de samenvatting.
import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../../../lib/questions'
import type { TrainerOpgave } from '../types'
import { nl } from './basis'
import { APFEL_RISICO, akiPerDag, alvaradoBeleid, ardsErnst, map, onderhoud30, osmolaliteit, regel421, REKEN } from './reken'

const gen = (id: string) => REKEN.find((g) => g.id === `zt:gen:${id}`)!
const juist = (o: TrainerOpgave, i: number) => o.stappen[i].opties.find((x) => x.juist)!.tekst
const reeks = (id: string, n = 300) => Array.from({ length: n }, (_, i) => gen(id).maak(mulberry32(i + 1)))

describe('zorgtraject: rekenen en scores', () => {
  it('voorbeelden uit de samenvatting', () => {
    expect(regel421(75)).toBe(115) // Z2 vraag 18
    expect(regel421(70)).toBe(110)
    expect(onderhoud30(75)).toBeCloseTo(93.75) // ≈ 94 ml/u (Z2 vraag 18)
    expect(onderhoud30(90)).toBe(100) // maximum 100 ml/u
    expect(Math.round(1000 * (5 / 60))).toBe(83) // glucose 5 %
    expect(ardsErnst(476)).toBe('geen')
    expect(ardsErnst(150)).toBe('matig')
    expect(ardsErnst(100)).toBe('ernstig')
    expect(map(120, 60)).toBe(80)
    expect(osmolaliteit(140, 90, 30)).toBe(290)
    // Z2 vraag 77 / H10: baseline 0,6; opname 0,8; dag 1 0,9; dag 2 1,0 → AKI op dag 1 en dag 2
    expect(akiPerDag(0.6, [0.8, 0.9, 1.0]).map((x) => x.aki)).toEqual([false, true, true])
    expect(APFEL_RISICO).toEqual([10, 20, 40, 60, 80])
    expect([10, 9, 8, 7, 6, 5, 4].map(alvaradoBeleid)).toEqual(['Laparoscopie', 'Laparoscopie', 'Echo of CT', 'Echo of CT', 'Observatie', 'Observatie', 'Observatie'])
  })

  it('plasma-expansie', () => {
    for (const o of reeks('plasma-expansie')) {
      const d = o.data as { liter: number; factor: number; vloeistof: string }
      const f = { albumine: 1, nacl: 0.25, plasmalyte: 0.25, hartmann: 0.25, glucose: 5 / 60 }[d.vloeistof]!
      expect(juist(o, 0)).toBe(`± ${nl(Math.round(1000 * d.liter * f), 0)} ml`)
    }
  })
  it('onderhoudsvocht: 30 ml/kg/dag met maximum 100 ml/u en 4-2-1', () => {
    for (const o of reeks('onderhoud-30')) expect(juist(o, 0)).toBe(`± ${nl(Math.round(Math.min(100, (30 * Number(o.data.kg)) / 24)), 0)} ml/u`)
    for (const o of reeks('onderhoud-421')) {
      const kg = Number(o.data.kg)
      expect(juist(o, 0)).toBe(`${kg + 40} ml/u`)
    }
  })
  it('basisbehoeften', () => {
    const per: Record<string, [number, number]> = { water: [25, 35], natrium: [1, 2], kalium: [0.5, 1], chloor: [1, 1] }
    for (const o of reeks('basisbehoefte')) {
      const [a, b] = per[String(o.data.wat)]
      expect(o.data.laag).toBe(a * Number(o.data.kg))
      expect(o.data.hoog).toBe(b * Number(o.data.kg))
      expect(juist(o, 0)).toContain(nl(a * Number(o.data.kg), 0))
    }
  })
  it('P/F en ernst', () => {
    for (const o of reeks('pf-ards')) {
      const pf = Number(o.data.pao2) / Number(o.data.fio2)
      expect(juist(o, 0)).toBe(`± ${nl(Math.round(pf), 0)}`)
      const e = juist(o, 1)
      if (o.data.spontaan) expect(e).toContain('Formeel geen ARDS')
      else expect(e.toLowerCase()).toContain(pf > 300 ? 'geen ards' : pf > 200 ? 'mild' : pf > 100 ? 'matig' : 'ernstig')
    }
  })
  it('MAP en septische shock', () => {
    for (const o of reeks('map')) {
      const m = (Number(o.data.s) + 2 * Number(o.data.d)) / 3
      expect(juist(o, 0)).toBe(`± ${nl(Math.round(m), 0)} mmHg`)
      if (o.data.sepsis) expect(juist(o, 1)).toBe(m < 65 && Number(o.data.lactaat) > 2 ? 'Septische shock' : 'Sepsis, (nog) geen septische shock')
    }
  })
  it('osmolaliteit', () => {
    for (const o of reeks('osmolaliteit')) {
      const { na, glu, ureum } = o.data as Record<string, number>
      expect(juist(o, 0)).toBe(`± ${nl(Math.round(2 * na + glu / 18 + ureum / 6), 0)} mOsm/kg`)
    }
  })
  it('AKI: eerste dag met ≥ 0,3 binnen 48 u of ≥ 50 % boven de baseline', () => {
    const dagen = ['Bij opname', 'Dag 1', 'Dag 2', 'Dag 3']
    let met = 0
    let zonder = 0
    for (const o of reeks('aki')) {
      const b = Number(o.data.baseline)
      const r = String(o.data.reeks).split(';').map(Number)
      let eerste = -1
      for (let i = 0; i < r.length && eerste < 0; i++) {
        const pct = r[i] >= 1.5 * b - 1e-9
        const stijg = r.slice(Math.max(0, i - 2), i).some((x) => r[i] - x >= 0.3 - 1e-9)
        if (pct || stijg) eerste = i
      }
      expect(juist(o, 0)).toBe(eerste < 0 ? 'Geen AKI' : dagen[eerste])
      if (eerste < 0) zonder++
      else met++
    }
    expect(met).toBeGreaterThan(20)
    expect(zonder).toBeGreaterThan(5)
  })
  it('KCl: 1 g = 13 meq', () => {
    for (const o of reeks('kcl')) {
      if (o.data.naarMeq) expect(juist(o, 0)).toBe(`${nl(Number(o.data.g) * 13, 1)} meq K⁺`)
      else expect(juist(o, 0)).toBe(`± ${nl(Math.round((Number(o.data.meq) / 13) * 10) / 10, 1)} g KCl`)
    }
  })
  it('Apfel', () => {
    for (const o of reeks('apfel')) {
      const { vrouw, roker, ponv, opioiden } = o.data as Record<string, boolean>
      const n = [vrouw, !roker, ponv, opioiden].filter(Boolean).length
      expect(juist(o, 0)).toBe(String(n))
      expect(juist(o, 1)).toBe(`± ${APFEL_RISICO[n]} %`)
      if (n >= 1) expect(juist(o, 2)).toBe(n <= 2 ? '2 middelen' : '3–4 middelen')
    }
  })
  it('Aldrete ≥ 9/10', () => {
    for (const o of reeks('aldrete')) expect(juist(o, 1).startsWith(Number(o.data.som) >= 9 ? 'Ja' : 'Nee')).toBe(true)
  })
  it('Lee: aantal factoren', () => {
    for (const o of reeks('lee')) expect(juist(o, 0)).toBe(String(Number(o.data.ziekten) + (o.data.ingreepLee ? 1 : 0)))
  })
  it('Alvarado: score uit de tekst opnieuw tellen', () => {
    for (const o of reeks('alvarado')) {
      const t = o.casus
      let s = 0
      if (t.includes('zakte naar rechtsonder')) s += 1
      if (t.includes('geen eetlust')) s += 1
      if (t.includes('misselijk, braakte')) s += 1
      if (t.includes('; duidelijke drukpijn')) s += 2
      if (/; loslaatpijn/.test(t)) s += 1
      const temp = Number(/temperatuur (\d+,\d)/.exec(t)![1].replace(',', '.'))
      if (temp >= 37.3) s += 1
      const lab = /leukocyten ([\d ]+)\/mm³ met (\d+) %/.exec(t)
      if (lab) {
        if (Number(lab[1].replace(/\s/g, '')) >= 10000) s += 2
        if (Number(lab[2]) > 75) s += 1
      }
      expect(s).toBe(o.data.score)
      expect(juist(o, 0)).toBe(`${s}/10`)
      expect(juist(o, 1)).toBe(alvaradoBeleid(s))
    }
  })
  it('ΔSOFA en Sepsis-3', () => {
    for (const o of reeks('sofa')) {
      const d = Number(o.data.delta)
      expect(juist(o, 0)).toBe(String(d))
      expect(juist(o, 1)).toBe(d < 2 ? 'Infectie zonder sepsis (ΔSOFA < 2)' : o.data.shock ? 'Septische shock' : 'Sepsis')
      if (o.data.shock) expect(Number(o.data.lactaat)).toBeGreaterThan(2)
    }
  })
  it('nuchterheid: 8 / 6 / 1 uur', () => {
    const klok = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
    for (const o of reeks('nuchter')) {
      const { t1, t2 } = o.data as Record<string, number>
      const u = o.data.soort === 'vet' ? 8 : 6
      const klaar = Math.max(t1 + 60 * u, o.data.metDrank ? t2 + 60 : 0)
      expect(juist(o, 0)).toBe(klok(klaar))
      expect(juist(o, 1)).toContain('Rapid sequence induction')
    }
  })
})

describe('Lee: geen tegenstrijdige patiënt', () => {
  it('nooit insulineafhankelijke diabetes samen met metformine-diabetes, of twee creatininewaarden', () => {
    for (const o of reeks('lee')) {
      const c = o.casus
      expect(c.includes('insulineafhankelijke') && c.includes('metformine'), c).toBe(false)
      expect(c.includes('2,4 mg/dl') && c.includes('1,4 mg/dl'), c).toBe(false)
    }
  })
})
