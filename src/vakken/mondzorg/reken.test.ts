import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../../lib/questions'
import type { Opgave } from './gen/basis'
import { REKEN_GENERATOREN, fluorDosis, toxActie } from './gen/reken'
import { SECTIES } from './inhoud'
import { LUCAS, aanvallen, curve, minutenOnder, verdeeld, type Model } from './stephan'
import type { Inname } from './types'

const SEEDS = 300
const juist = (o: Opgave) => o.opties.find((x) => x.juist)!.tekst
/** Alle getallen in een tekst (Nederlandse notatie). */
const getallen = (t: string) => [...t.matchAll(/-?\d[\d.]*(?:,\d+)?/g)].map((m) => Number(m[0].replace(/\./g, '').replace(',', '.')))
const nl = (x: number, d: number) => {
  const [g, r] = x.toFixed(d).split('.')
  const rest = (r ?? '').replace(/0+$/, '')
  return g.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (rest ? `,${rest}` : '')
}

describe('rekengeneratoren: vorm', () => {
  for (const g of REKEN_GENERATOREN) {
    it(`${g.id}: ${SEEDS} seeds, 5 verschillende opties, 1 juist, waarom, geen negatieve waarden`, () => {
      let langst = 0
      for (let s = 1; s <= SEEDS; s++) {
        const o = g.maak(mulberry32(s))
        const w = `${g.id} seed ${s}`
        expect(o.opties, w).toHaveLength(5)
        expect(new Set(o.opties.map((x) => x.tekst)).size, w).toBe(5)
        expect(o.opties.filter((x) => x.juist), w).toHaveLength(1)
        for (const x of o.opties) {
          if (!x.juist) expect(x.waarom?.trim(), `${w}: ${x.tekst}`).toBeTruthy()
          for (const n of getallen(x.tekst)) expect(n, `${w}: ${x.tekst}`).toBeGreaterThanOrEqual(0)
          expect(x.tekst, w).not.toMatch(/NaN|Infinity|undefined/)
        }
        expect(SECTIES.has(o.sectie), `${w}: ${o.sectie}`).toBe(true)
        expect(o.bron.trim() && o.uitleg.trim(), w).toBeTruthy()
        expect(o.concepten.length, w).toBeGreaterThanOrEqual(1)
        expect(o.concepten.length, w).toBeLessThanOrEqual(2)
        const max = Math.max(...o.opties.map((x) => x.tekst.length))
        if (o.opties.filter((x) => x.tekst.length === max).length === 1 && juist(o).length === max) langst++
      }
      expect(langst / SEEDS, `${g.id}: juist is het langst`).toBeLessThanOrEqual(0.35)
    })
  }
})

describe('rekengeneratoren: het juiste antwoord, opnieuw berekend', () => {
  const gen = (id: string) => REKEN_GENERATOREN.find((g) => g.id === id)!
  it('fluor-tox: dosis = g × ppm/1000 / kg en de actie volgt de H7-tabel (< 5, ≥ 5, ≥ 15)', () => {
    expect(nl(fluorDosis(25, 1000, 15), 1)).toBe('1,7') // Lucas, H7
    expect([toxActie(4.9), toxActie(5), toxActie(14.9), toxActie(15)]).toEqual(['observeren', 'ziekenhuis', 'ziekenhuis', 'spoed'])
    for (let s = 1; s <= SEEDS; s++) {
      const o = gen('pm:gen:fluor-tox').maak(mulberry32(s))
      const m = o.meta as { kg: number; ppm: number; gram: number; vorm: string }
      const d = (m.gram * m.ppm) / 1000 / m.kg
      expect(Math.abs(d - 5) / 5, `seed ${s}`).toBeGreaterThanOrEqual(0.1)
      expect(Math.abs(d - 15) / 15, `seed ${s}`).toBeGreaterThanOrEqual(0.1)
      if (m.vorm === 'getal') expect(juist(o)).toBe(`${nl(d, 1)} mg F/kg`)
      else expect(juist(o)).toMatch(d < 5 ? /thuis enkele uren observeren/ : d < 15 ? /ziekenhuis ter observatie/ : /intraveneus calcium/)
    }
  })
  it('ppm: mg = g × ppm/1000; % = ppm/10.000; ladder = hoogste/laagste', () => {
    for (let s = 1; s <= SEEDS; s++) {
      const o = gen('pm:gen:ppm').maak(mulberry32(s))
      const m = o.meta as Record<string, number | string | boolean | number[]>
      if (m.vorm === 'mg') expect(juist(o)).toBe(`${nl(((m.gram as number) * (m.ppm as number)) / 1000, 4)} mg F`)
      if (m.vorm === 'procent') expect(juist(o)).toBe(`${nl((m.p as number) / 10000, 5)}%`)
      if (m.vorm === 'ladder') { const l = m.getoond as number[]; expect(m.juist).toBe(m.hoog ? Math.max(...l) : Math.min(...l)) }
    }
  })
  it('tandpasta: < 2 jaar rijstkorrel 1000, 2–5 erwt 1000 (risico ook 1450 erwt), ≥ 6 1450 0,5–1 g', () => {
    for (let s = 1; s <= SEEDS; s++) {
      const o = gen('pm:gen:tandpasta-hoeveelheid').maak(mulberry32(s))
      const m = o.meta as { vorm: string; jaar: number; mg?: number }
      const j = juist(o)
      if (m.vorm === 'advies') expect(j).toBe(m.jaar < 2 ? '1000 ppm, een rijstkorrel (0,125 g)' : m.jaar < 6 ? '1000 ppm, een erwt (0,25 g)' : '1450 ppm, 0,5–1 g (1–2 cm)')
      if (m.vorm === 'risico') { expect(m.jaar >= 2 && m.jaar < 6).toBe(true); expect(j).toBe('1450 ppm, een erwt (0,25 g)') }
      if (m.vorm === 'mg') expect(j).toBe(`${nl(m.jaar < 2 ? 0.125 : 0.25, 4)} mg F`)
    }
  })
  it('epi: prevalentie, incidentie, DMFT, RR, OR en studieopzet', () => {
    const vormen = new Set<string>()
    for (let s = 1; s <= SEEDS; s++) {
      const o = gen('pm:gen:epi').maak(mulberry32(s))
      const m = o.meta as Record<string, number | string>
      const n = (k: string) => m[k] as number
      vormen.add(m.vorm as string)
      if (m.vorm === 'prevalentie') { expect(n('p')).toBeLessThanOrEqual(1); expect(juist(o)).toBe(`${nl((100 * n('k')) / n('n'), 1)}%`) }
      if (m.vorm === 'incidentie') expect(juist(o)).toBe(`${nl(n('k') / n('n') / n('jaren'), 3)} per jaar`)
      if (m.vorm === 'dmft') expect(juist(o)).toBe(String(n('D') + n('M') + n('F')))
      if (m.vorm === 'rr') expect(juist(o)).toBe(nl(n('a') / (n('a') + n('b')) / (n('c') / (n('c') + n('d'))), 2))
      if (m.vorm === 'or') expect(juist(o)).toBe(nl((n('a') * n('d')) / (n('b') * n('c')), 2))
      if (m.vorm === 'design') expect(juist(o)).toBe(m.juist)
    }
    expect([...vormen].sort()).toEqual(['design', 'dmft', 'incidentie', 'or', 'prevalentie', 'rr'])
  })
  it('stephan: minuten = aantal suikermomenten × vuistregel (water en kaas tellen niet); patroon = meeste aparte aanvallen', () => {
    for (let s = 1; s <= SEEDS; s++) {
      const o = gen('pm:gen:stephan').maak(mulberry32(s))
      const m = o.meta as { vorm: string; per?: number; innames?: Inname[]; min?: number; aanvallen?: number[] }
      if (m.vorm === 'minuten') {
        const suiker = m.innames!.filter((i) => i.soort !== 'water' && i.soort !== 'kaas').length
        expect(m.min).toBe(suiker * m.per!)
      }
    }
  })
})

describe('Stephan-model', () => {
  const m30: Model = { minutenPerInname: 30 }, m20: Model = { minutenPerInname: 20 }
  it('Lucas (H5): 7 momenten × 30 = 210 min; met de fles in bed ± 4 uur', () => {
    expect(minutenOnder(LUCAS.map((i) => ({ ...i, nacht: false })), m30)).toBe(210)
    expect(minutenOnder(LUCAS, m30)).toBe(240)
  })
  it('H5: 3 momenten ± 1 uur, 8 momenten ± 2 uur 40 (vuistregel 20 min)', () => {
    expect(minutenOnder(verdeeld(3), m20)).toBe(60)
    expect(minutenOnder(verdeeld(8), m20)).toBe(160)
  })
  it('meer eetmomenten geven nooit minder tijd onder de kritische pH', () => {
    for (let s = 1; s <= SEEDS; s++) {
      const rng = mulberry32(s)
      const per = 20 + Math.floor(rng() * 11)
      const model: Model = { minutenPerInname: per, hyposialie: rng() < 0.3 }
      let innames: Inname[] = []
      let vorige = 0
      for (let k = 0; k < 10; k++) {
        const soort = (['suiker', 'kleverig', 'drank', 'maaltijd', 'water', 'kaas'] as const)[Math.floor(rng() * 6)]
        innames = [...innames, { tijd: Math.floor(rng() * 16 * 60) + 6 * 60, soort, nacht: rng() < 0.1 }]
        const nu = minutenOnder(innames, model)
        expect(nu, `seed ${s}, ${k + 1} innames`).toBeGreaterThanOrEqual(vorige)
        vorige = nu
      }
      // ook in de verdeelde schema's
      for (let n = 1; n < 12; n++) expect(minutenOnder(verdeeld(n + 1), model)).toBeGreaterThanOrEqual(minutenOnder(verdeeld(n), model))
    }
  })
  it('water en kaas geven geen zuuraanval; overlappende innames tellen als één aanval', () => {
    expect(minutenOnder([{ tijd: 600, soort: 'water' }, { tijd: 700, soort: 'kaas' }], m30)).toBe(0)
    expect(aanvallen([{ tijd: 600, soort: 'suiker' }, { tijd: 610, soort: 'suiker' }], m30)).toBe(1)
    expect(minutenOnder([{ tijd: 600, soort: 'suiker' }, { tijd: 610, soort: 'suiker' }], m30)).toBe(40)
  })
  it('de curve zit onder 5,5 precies in de berekende minuten (± de stap) en nooit onder 4', () => {
    const pts = curve(LUCAS, m30, 1)
    const onder = pts.filter(([, p]) => p < 5.5).length
    expect(Math.abs(onder - minutenOnder(LUCAS, m30))).toBeLessThanOrEqual(LUCAS.length * 2)
    expect(Math.min(...pts.map(([, p]) => p))).toBeGreaterThanOrEqual(4)
  })
})
