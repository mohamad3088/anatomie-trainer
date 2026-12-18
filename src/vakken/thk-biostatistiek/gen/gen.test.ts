// Tandheelkunde – Biostatistiek fase 3b: alle generatoren over 300 seeds (vorm, secties, concepten, getallen, KaTeX),
// herberekening van het juiste antwoord uit de getoonde getallen, ondubbelzinnigheid van de roos, en het aantal
// verschillende varianten per generator over 1000 seeds (gerapporteerd).
import katex from 'katex'
import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../../../lib/questions'
import concepten from '../data/concepten.json'
import { SECTIES } from '../inhoud'
import type { Opgave } from '../types'
import { lees, nl, dec, pct } from './basis'
import type { ForestData, FunnelData } from './forest'
import { GENERATOREN, TRAINERS } from './index'
import { MAKERS, GEEN, type Invoer } from './rekenen'
import type { Punt, RoosData } from './roos'
import { SCENARIOS, TOETS_NAAM, type Toets } from './toets'

const TAGS = new Set((concepten as { tag: string }[]).map((c) => c.tag))
const SEEDS = 300

function getallenOk(x: unknown, pad = ''): string | null {
  if (typeof x === 'number') return Number.isFinite(x) ? null : `${pad} = ${x}`
  if (typeof x === 'string') return /NaN|Infinity|undefined/.test(x) ? `${pad}: "${x.slice(0, 80)}"` : null
  if (Array.isArray(x)) {
    for (let i = 0; i < x.length; i++) {
      const f = getallenOk(x[i], `${pad}[${i}]`)
      if (f) return f
    }
    return null
  }
  if (x && typeof x === 'object') {
    for (const [k, v] of Object.entries(x)) {
      const f = getallenOk(v, `${pad}.${k}`)
      if (f) return f
    }
  }
  return null
}
const formules = (s: string) => [...s.matchAll(/\$\$([^$]+)\$\$|\$([^$\n]+)\$/g)].map((m) => m[1] ?? m[2])

function controleer(o: Opgave, g: string) {
  const w = `${g}: ${o.stam.slice(0, 60)}`
  expect(o.id, w).toBe(`tbs:gen:${g}`)
  expect(o.opties.length, w).toBe(4)
  expect(o.opties.filter((x) => x.juist).length, w).toBe(1)
  expect(new Set(o.opties.map((x) => x.tekst.trim())).size, w).toBe(4)
  for (const x of o.opties) {
    expect(x.tekst.trim(), w).not.toBe('')
    if (!x.juist) expect(x.waarom?.trim(), `${w} / ${x.tekst}`).toBeTruthy()
  }
  expect(o.uitleg.trim(), w).toBeTruthy()
  expect(SECTIES.has(o.sectie), `${w}: sectie ${o.sectie}`).toBe(true)
  expect(o.kop, w).toBeTruthy()
  expect(o.concepten.length, w).toBeGreaterThan(0)
  for (const c of o.concepten) expect(TAGS.has(c), `${w}: concept ${c}`).toBe(true)
  expect(getallenOk(o), w).toBeNull()
  for (const t of [o.stam, o.uitleg, ...o.opties.flatMap((x) => [x.tekst, x.waarom ?? ''])])
    for (const f of formules(t)) expect(() => katex.renderToString(f, { throwOnError: true }), `${w}: ${f}`).not.toThrow()
}

describe('generatoren: vorm over 300 seeds', () => {
  it('unieke ids, kleine letters', () => {
    const ids = GENERATOREN.map((g) => g.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) expect(id).toMatch(/^[a-z0-9-]+$/)
    for (const g of GENERATOREN) {
      expect(SECTIES.has(g.sectie), g.id).toBe(true)
      for (const c of g.concepten) expect(TAGS.has(c), `${g.id}: ${c}`).toBe(true)
    }
  })
  it('elke generator hoort bij precies één trainer', () => {
    const alle = TRAINERS.flatMap((t) => t.generatoren)
    expect(alle.sort()).toEqual(GENERATOREN.map((g) => g.id).sort())
    expect(TRAINERS.length).toBe(6)
  })
  for (const g of GENERATOREN)
    it(g.id, () => {
      for (let s = 0; s < SEEDS; s++) controleer(g.maak(mulberry32(s)), g.id)
    }, 60_000)
})

describe('varianten over 1000 seeds', () => {
  it('rapport', () => {
    const regels: string[] = []
    for (const g of GENERATOREN) {
      const v = new Set<string>()
      for (let s = 0; s < 1000; s++) v.add(g.maak(mulberry32(10_000 + s)).variant)
      regels.push(`${g.id.padEnd(18)} ${v.size}`)
      expect(v.size, g.id).toBeGreaterThanOrEqual(6)
    }
    console.log(`Verschillende varianten per generator (1000 seeds):\n${regels.join('\n')}`)
  }, 120_000)
})

// ---------------------------------------------------------------- toetskeuze: verwachte toets per scenario (met de hand, uit de samenvatting)
const VERWACHT: Record<string, Toets> = {
  fluoridelak: 'chi2', 'titanic-geslacht': 'chi2', 'wzc-geslacht': 'chi2', 'roken-paro': 'chi2', 'angst-geslacht': 'chi2',
  'implantaat-piloot': 'fisher', 'gevoelig-2x3': 'fisher', flunarizine: 'fisher', 'carcinoom-klein': 'fisher',
  'sealant-praktijken': 'cmh', 'titanic-klasse': 'cmh', 'placebo-geslacht': 'cmh',
  knie: 'mcnemar', cdrsb: 'mcnemar', 'allergie-kans': 'mcnemar', 'plaque-kans': 'mcnemar',
  'allergie-verband': 'chi2fisher', 'bloeding-verband': 'chi2fisher',
  'bmi-geslacht': 'tongepaard', 'inkomen-geslacht': 'tongepaard', borstel: 'tongepaard', speeksel: 'tongepaard',
  captopril: 'tgepaard', 'dieet-gewicht': 'tgepaard', 'cdrsb-continu': 'tgepaard', 'split-mouth': 'tgepaard', mondspoeling: 'tgepaard',
  'inkomen-opleiding': 'anova', 'adl-woon': 'anova', tandpasta: 'anova', 'opname-opleiding': 'anova',
  'lengte-gewicht': 'regressie', 'adl-opname': 'regressie', 'mmse-adl': 'regressie', 'poetsen-plaque': 'regressie', 'leeftijd-pocket': 'regressie',
}

describe('toetskeuze', () => {
  it('elk scenario heeft een verwachte toets', () => {
    for (const s of SCENARIOS) expect(VERWACHT[s.id], s.id).toBeDefined()
  })
  it('het juiste antwoord is de verwachte toets; geen tweede geldige toets als afleider', () => {
    const g = GENERATOREN.find((x) => x.id === 'toetskeuze')!
    for (let s = 0; s < SEEDS; s++) {
      const o = g.maak(mulberry32(s))
      const id = o.variant.split('/')[0]
      const j = o.opties.find((x) => x.juist)!
      expect(j.tekst, id).toBe(TOETS_NAAM[VERWACHT[id]])
      const fout = o.opties.filter((x) => !x.juist).map((x) => x.sleutel)
      if (VERWACHT[id] === 'chi2') for (const f of ['fisher', 'chi2cc', 'chi2fisher']) expect(fout, id).not.toContain(f)
      if (VERWACHT[id] === 'tongepaard') expect(fout, id).not.toContain('anova')
      if (VERWACHT[id] === 'tgepaard') expect(fout, id).not.toContain('tongepaard')
    }
  })
  it('zelfde tabel, andere H₀: gelijk → McNemar, onafhankelijk → χ²/Fisher', () => {
    const g = GENERATOREN.find((x) => x.id === 'toets-h0')!
    for (let s = 0; s < SEEDS; s++) {
      const o = g.maak(mulberry32(s))
      const j = o.opties.find((x) => x.juist)!.tekst
      if (o.stam.includes('**gelijk**')) expect(j).toBe(TOETS_NAAM.mcnemar)
      else expect(j).toBe(TOETS_NAAM.chi2fisher)
    }
  })
})

// ---------------------------------------------------------------- rekenen: onafhankelijk herrekenen
const n = (x: Invoer, k: string) => x[k] as number
const HERREKEN: Record<string, (x: Invoer) => string | number> = {
  'reken-df': (x) => (n(x, 'r') - 1) * (n(x, 'k') - 1),
  'reken-verwacht': (x) => {
    const [a, b, c, d] = ['a', 'b', 'c', 'd'].map((k) => n(x, k))
    const N = a + b + c + d
    const cel = n(x, 'cel')
    const rij = cel < 2 ? a + b : c + d
    const kol = cel % 2 === 0 ? a + c : b + d
    return (rij * kol) / N
  },
  'reken-chi2': (x) => {
    const o = ['a', 'b', 'c', 'd'].map((k) => n(x, k))
    const N = o[0] + o[1] + o[2] + o[3]
    const r = [o[0] + o[1], o[2] + o[3]]
    const k = [o[0] + o[2], o[1] + o[3]]
    return o.reduce((s, v, i) => {
      const e = (r[Math.floor(i / 2)] * k[i % 2]) / N
      return s + (v - e) ** 2 / e
    }, 0)
  },
  'reken-bi': (x) => {
    const h = (1.96 * n(x, 's')) / Math.sqrt(n(x, 'n'))
    return `[${nl(n(x, 'm') - h, 2)}; ${nl(n(x, 'm') + h, 2)}]`
  },
  'reken-t': (x) => n(x, 'md') / (n(x, 'sd') / Math.sqrt(n(x, 'n'))),
  'reken-impact': (x) => (n(x, 'c1') + n(x, 'c2')) / (n(x, 'a1') + n(x, 'a2')),
  'reken-diagnose': (x) => {
    const [tp, fp, fn, tn] = ['tp', 'fp', 'fn', 'tn'].map((k) => n(x, k))
    const sens = tp / (tp + fn)
    const spec = tn / (tn + fp)
    return { sens, spec, ppv: tp / (tp + fp), npv: tn / (tn + fn), lrp: sens / (1 - spec), lrn: (1 - sens) / spec }[x.doel as string]!
  },
  'reken-rct': (x) => {
    const rt = n(x, 'a') / n(x, 'na')
    const rc = n(x, 'c') / n(x, 'nc')
    return { rr: rt / rc, arr: rc - rt, rrr: (rc - rt) / rc, nnt: 1 / (rc - rt) }[x.doel as string]!
  },
  'reken-uitval': (x) => {
    const N = n(x, 'N')
    const beh = x.arm === 'beh'
    const ev = beh ? n(x, 'e1') : n(x, 'e2')
    const uit = N - (beh ? n(x, 'm1') : n(x, 'm2'))
    // best case: uitvallers behandeling geen event, controle wel; worst case omgekeerd
    const telt = (x.sc === 'best') !== beh
    return `${ev + (telt ? uit : 0)}/${N}`
  },
}

describe('rekenen: antwoord herrekend uit de getoonde getallen', () => {
  it('elke rekengenerator heeft een herberekening', () => {
    for (const id of Object.keys(MAKERS)) expect(HERREKEN[id], id).toBeDefined()
  })
  for (const [id, maak] of Object.entries(MAKERS))
    it(id, () => {
      for (let s = 0; s < SEEDS; s++) {
        const { deel, invoer } = maak(mulberry32(s))
        const juist = deel.opties.find((o) => o.juist)!.tekst
        const v = HERREKEN[id](invoer)
        if (typeof v === 'string') {
          expect(juist, id).toBe(v)
          continue
        }
        if (id === 'reken-impact' && juist === GEEN) {
          for (const o of deel.opties.filter((x) => x.tekst !== GEEN)) expect(Math.abs(lees(o.tekst) - v), id).toBeGreaterThan(0.06)
          continue
        }
        const getal = lees(juist.replace(/\s*%$/, ''))
        const schaal = juist.endsWith('%') ? 100 : 1
        const dec = (juist.split(',')[1] ?? '').replace(/\D/g, '').length
        expect(Math.abs(getal - v * schaal), `${id}: ${juist} vs ${v}`).toBeLessThanOrEqual(0.5 * 10 ** -dec + 1e-9)
        for (const o of deel.opties.filter((x) => !x.juist && x.tekst !== GEEN)) expect(o.tekst, id).not.toBe(juist)
      }
    })
})

// ---------------------------------------------------------------- roos: ondubbelzinnig
function eigenKlasse(p: Punt[]) {
  const cx = p.reduce((s, q) => s + q[0], 0) / p.length
  const cy = p.reduce((s, q) => s + q[1], 0) / p.length
  const rms = Math.sqrt(p.reduce((s, q) => s + (q[0] - cx) ** 2 + (q[1] - cy) ** 2, 0) / p.length)
  const af = Math.hypot(cx, cy)
  // ruime grijze zone: wat ertussen valt is niet visueel ondubbelzinnig
  expect(af < 0.13 || af > 0.34, `afstand ${af}`).toBe(true)
  expect(rms < 0.13 || rms > 0.24, `spreiding ${rms}`).toBe(true)
  const bias = af > 0.34
  const breed = rms > 0.24
  return bias ? (breed ? 'beide' : 'bias') : breed ? 'imprecisie' : 'geen'
}
describe('roos', () => {
  it('elk bord is ondubbelzinnig en past bij het juiste antwoord', () => {
    const g = GENERATOREN.find((x) => x.id === 'roos')!
    let borden = 0
    for (let s = 0; s < SEEDS; s++) {
      const o = g.maak(mulberry32(s))
      if (!o.visual) continue
      const d = o.visual.data as RoosData
      const kl = d.borden.map((b) => eigenKlasse(b.punten))
      borden += kl.length
      for (const b of d.borden) for (const q of b.punten) expect(Math.hypot(q[0], q[1])).toBeLessThan(1)
      const j = o.opties.find((x) => x.juist)!
      if (d.borden.length === 4) {
        expect(kl.filter((k) => k === 'geen').length).toBe(1)
        expect(j.tekst).toBe(`Roos ${'ABCD'[kl.indexOf('geen')]}`)
      } else expect(j.sleutel).toBe(kl[0])
    }
    expect(borden).toBeGreaterThan(200)
  })
})

// ---------------------------------------------------------------- forest en funnel: afgelezen uit de tekening
const log = (d: ForestData, x: number) => (d.schaal === 'log' ? Math.log(x) : x)
const significant = (d: ForestData, s: { lo: number; hi: number }) => s.lo > d.nul || s.hi < d.nul
describe('forest en funnel', () => {
  it('gewichten, gepoold effect en significantie kloppen met de getekende intervallen', () => {
    const g = GENERATOREN.find((x) => x.id === 'forest')!
    for (let s = 0; s < SEEDS; s++) {
      const o = g.maak(mulberry32(s))
      const d = o.visual!.data as ForestData
      // gewicht ~ 1/SE², SE uit de breedte van het BI
      const inv = d.studies.map((x) => 1 / ((log(d, x.hi) - log(d, x.lo)) / 3.92) ** 2)
      const tot = inv.reduce((a, b) => a + b, 0)
      d.studies.forEach((x, i) => expect(Math.abs(x.w - (100 * inv[i]) / tot), x.naam).toBeLessThan(0.6))
      const pooled = d.studies.reduce((a, x, i) => a + inv[i] * log(d, x.est), 0) / tot
      expect(Math.abs(pooled - log(d, d.pooled.est))).toBeLessThan(0.02)
      const j = o.opties.find((x) => x.juist)!
      if (o.variant.startsWith('gewicht')) expect(j.tekst).toBe(d.studies.reduce((a, b) => (b.w > a.w ? b : a)).naam)
      if (o.variant.startsWith('enige')) {
        const wel = o.variant.startsWith('enige:sig')
        const treffers = d.studies.filter((x) => significant(d, x) === wel)
        expect(treffers.map((x) => x.naam)).toEqual([j.tekst])
      }
      if (o.variant.startsWith('pooled')) expect(j.sleutel).toBe(significant(d, d.pooled) ? 'ja' : 'nee')
    }
  })
  it('funnel: symmetrisch of scheef zoals het juiste antwoord zegt', () => {
    const g = GENERATOREN.find((x) => x.id === 'funnel')!
    for (let s = 0; s < SEEDS; s++) {
      const o = g.maak(mulberry32(s))
      const d = o.visual!.data as FunnelData
      const ys = d.punten.map((p) => p.y).sort((a, b) => a - b)
      const med = ys[Math.floor(ys.length / 2)]
      const klein = d.punten.filter((p) => p.y < med)
      const rechts = klein.filter((p) => p.x > d.midden).length / klein.length
      const j = o.opties.find((x) => x.juist)!
      if (j.sleutel === 'asym') expect(rechts).toBeLessThanOrEqual(0.2)
      if (j.sleutel === 'sym') expect(rechts > 0.3 && rechts < 0.7).toBe(true)
      if (o.variant.startsWith('bias:')) expect(j.sleutel).toBe(o.variant.startsWith('bias:a') ? 'asym' : 'sym')
    }
  })
})

// opmaakhulpjes blijven consistent (komma, minteken, percent)
it('getalopmaak', () => {
  expect(dec(-0.5, 2)).toBe('−0,50')
  expect(nl(12.5, 2)).toBe('12,5')
  expect(pct(0.123, 1)).toBe('12,3\u00a0%')
  expect(lees('−1,25')).toBe(-1.25)
})

// ---------------------------------------------------------------- herstel na de controle (18/12)
it('afronden gaat half naar boven, ook bij rekenruis (0,1075 → 0,108)', () => {
  expect(dec(18 / 100 - 29 / 400, 3)).toBe('0,108')
  expect(dec(0.1725, 3)).toBe('0,173')
  expect(dec(0.0575, 3)).toBe('0,058')
  expect(nl(29 / 400, 3)).toBe('0,073')
  expect(dec(-0.0575, 3)).toBe('−0,058')
  expect(dec(1.005, 2)).toBe('1,01')
})

it('reken-diagnose: alleen geloofwaardige tests (sens en spec > 50 %, LR+ > 1, LR− < 1) over 2000 seeds', () => {
  for (let s = 0; s < 2000; s++) {
    const { invoer } = MAKERS['reken-diagnose'](mulberry32(s))
    const [tp, fp, fn, tn] = ['tp', 'fp', 'fn', 'tn'].map((k) => invoer[k] as number)
    const sens = tp / (tp + fn)
    const spec = tn / (tn + fp)
    expect(sens, `seed ${s}`).toBeGreaterThan(0.5)
    expect(spec, `seed ${s}`).toBeGreaterThan(0.5)
    expect(sens / (1 - spec), `seed ${s}`).toBeGreaterThan(1)
    expect((1 - sens) / spec, `seed ${s}`).toBeLessThan(1)
  }
})
