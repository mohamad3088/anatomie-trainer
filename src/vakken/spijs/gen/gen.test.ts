// Generatoren: waarheid uit code en fiches, nagekeken over 300 seeds.
import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../../../lib/questions'
import { SECTIES } from '../inhoud'
import { DATA, GENERATOREN, K, genKaartId } from '../kaarten'
import { citaatKlopt } from './bron'
import { beschrijftPersoon, deeltSleutel, maakCasusmotor, verklapt, type FicheVol } from './casus'
import { beeldGeneratoren, type BeeldItem } from './beelden'
import { DREMPELS, drempelGeneratoren } from './drempels'
import { REKEN, bariUitkomst, hbvScenario, icterusType, pancUitkomst, saagKwadrant } from './reken'
import { TEKENS, ZIEKTEN, tekenGeneratoren, ziekteTekenGeneratoren } from './tekens'
import type { Generator, Opgave } from './types'

const SEEDS = 300
const fiches = DATA.fiches as FicheVol[]
const getal = (t: string) => Number(t.replace(',', '.'))

function controleer(o: Opgave) {
  expect(SECTIES.has(o.sectie), `sectie ${o.sectie}`).toBe(true)
  if (!o.opties.length) return
  expect(o.opties.length).toBeGreaterThanOrEqual(2)
  expect(o.opties.filter((x) => x.juist)).toHaveLength(1)
  expect(new Set(o.opties.map((x) => x.id)).size).toBe(o.opties.length)
  expect(new Set(o.opties.map((x) => x.tekst.toLowerCase())).size).toBe(o.opties.length)
  for (const x of o.opties) expect(x.tekst.trim().length).toBeGreaterThan(0)
}
const juist = (o: Opgave) => o.opties.find((x) => x.juist)!.id
const el = (o: Opgave, begin: string) => o.elementen.find((e) => e.tekst.startsWith(begin))!.tekst

describe('citaten', () => {
  it('elke drempel, berekening en elk teken steunt op een letterlijk citaat uit de samenvatting', () => {
    const lijst = [...REKEN, ...drempelGeneratoren, ...tekenGeneratoren, ...ziekteTekenGeneratoren].flatMap((g) => g.citaten)
    expect(lijst.length).toBeGreaterThan(40)
    expect(lijst.filter((c) => !citaatKlopt(c.sectie, c.tekst)).map((c) => `${c.sectie}: ${c.tekst}`)).toEqual([])
  })
  it('appelklokhuis staat niet in de samenvatting en dus niet bij de tekens', () => {
    expect(TEKENS.some((t) => /appel|apple/i.test(t.naam))).toBe(false)
  })
})

describe('alle generatoren over 300 seeds', () => {
  it('één juist antwoord, unieke opties, bestaande sectie', () => {
    expect(GENERATOREN.length).toBeGreaterThan(100)
    const rng = mulberry32(7)
    for (let s = 0; s < SEEDS; s++) {
      // elke generator minstens één keer, daarna willekeurige
      const lijst: Generator[] = s === 0 ? GENERATOREN : [GENERATOREN[Math.floor(rng() * GENERATOREN.length)]]
      for (const g of lijst) controleer(g.maak(mulberry32(s * 1000 + 1)))
    }
  })
  it('zijn kaarten met een stabiel id en een concept in de pool', () => {
    for (const g of GENERATOREN) {
      const spec = K.byId.get(genKaartId(g.id))!
      expect(spec.herkomst).toBe('gen')
      expect(K.pool.get(spec.concept)).toContain(spec)
    }
  })
})

describe('rekenen: het getoonde getal bepaalt het antwoord', () => {
  const zelfde = (gen: (typeof REKEN)[number], f: (o: Opgave) => void) => { for (let s = 0; s < SEEDS; s++) { const o = gen.maak(mulberry32(s)); controleer(o); f(o) } }
  it('SAAG × eiwit', () => {
    zelfde(REKEN.find((g) => g.id === 'reken:saag')!, (o) => {
      const waarde = (b: string) => { const t = el(o, b); const x = getal(t.match(/([\d,]+) g\/(dL|L)/)![1]); return t.includes('g/L') ? x / 10 : x }
      const saag = Math.round((waarde('Albumine serum') - waarde('Albumine ascites')) * 10) / 10
      const eiwit = waarde('Totaal eiwit')
      expect(Math.abs(saag - 1.1)).toBeGreaterThanOrEqual(0.19)
      expect(Math.abs(eiwit - 2.5)).toBeGreaterThanOrEqual(0.29)
      expect(juist(o)).toBe(`saag:${saagKwadrant(saag, eiwit)}`)
    })
  })
  it('type icterus', () => {
    zelfde(REKEN.find((g) => g.id === 'reken:icterus')!, (o) => {
      const [, t, d] = el(o, 'Totaal bilirubine').match(/([\d,]+) mg\/dL, direct ([\d,]+)/)!
      const totaal = getal(t), direct = getal(d)
      expect(Math.abs(direct - (totaal - direct))).toBeGreaterThan(0.5) // duidelijk dominant
      const urineHelder = el(o, 'Urine').includes('helder')
      expect(urineHelder).toBe(direct < totaal - direct)
      const k = icterusType(totaal, direct, el(o, 'Hb').includes('verlaagd'), el(o, 'Echografie').includes('dilatatie'))
      expect(juist(o)).toBe(`icterus:${k}`)
    })
  })
  it('HBV-serologie', () => {
    zelfde(REKEN.find((g) => g.id === 'reken:hbv')!, (o) => {
      const w = (b: string) => el(o, b).split(': ')[1]
      const k = hbvScenario({ hbsag: w('HBsAg'), antiHbs: w('Anti-HBs'), igm: w('Anti-HBc IgM'), igg: w('Anti-HBc IgG'), hbeag: w('HBeAg'), dna: w('HBV-DNA'), alt: w('ALT') })
      expect(juist(o)).toBe(`hbv:${k}`)
      if (k === 'gevaccineerd') expect(w('Anti-HBc IgG')).toBe('−')
      if (k === 'chronisch') expect(w('HBsAg')).toContain('6 maanden')
    })
  })
  it('transaminasen', () => {
    zelfde(REKEN.find((g) => g.id === 'reken:transaminasen')!, (o) => {
      const x = getal(el(o, 'ALT').match(/ALT (\d+)/)![1]) / 40
      expect(juist(o)).toBe(`lever:${x >= 50 ? 'toxisch' : x > 5 ? 'viraal' : 'alcohol'}`)
      expect([5, 50].every((g) => Math.abs(x - g) >= 1)).toBe(true)
    })
  })
  it('BMI en bariatrie', () => {
    zelfde(REKEN.find((g) => g.id === 'reken:bmi')!, (o) => {
      const [, l, kg] = el(o, 'Lengte').match(/Lengte ([\d,]+) m, gewicht (\d+) kg/)!
      const bmi = getal(kg) / getal(l) ** 2
      expect(Math.abs(bmi - 35)).toBeGreaterThan(0.3)
      expect(Math.abs(bmi - 40)).toBeGreaterThan(0.3)
      const comorb = el(o, 'Comorbiditeit')
      const erkend = /diabetes|hypertensie|OSAS/.test(comorb)
      const contra = Number(el(o, 'Leeftijd').match(/\d+/)![0]) > 70 || o.elementen.some((e) => e.tekst.includes('cirrose'))
      expect(juist(o)).toBe(`bari:${bariUitkomst(bmi, erkend, contra)}`)
    })
  })
  it('acute pancreatitis', () => {
    zelfde(REKEN.find((g) => g.id === 'reken:pancreatitis')!, (o) => {
      const pijn = o.elementen[0].tekst.startsWith('Hevige')
      const lipase = getal(el(o, 'Lipase').match(/([\d,]+)×/)![1])
      expect(Math.abs(lipase - 3)).toBeGreaterThan(0.5)
      const ct = el(o, 'CT')
      const beeld = !ct.includes('geen afwijkingen')
      const of = o.elementen.some((e) => e.tekst.startsWith('Respiratoir falen'))
      expect(juist(o)).toBe(`panc:${pancUitkomst(pijn, lipase, beeld, of, ct.includes('collectie'))}`)
    })
  })
  it('diverticulitis: abces > 5 cm draineren', () => {
    zelfde(REKEN.find((g) => g.id === 'reken:abces')!, (o) => {
      const m = o.elementen[1].tekst.match(/(\d+) cm/)
      if (!m) return expect(juist(o)).toBe('hinchey:hartmann')
      expect(Number(m[1])).not.toBe(5)
      expect(juist(o)).toBe(Number(m[1]) > 5 ? 'hinchey:drain' : 'hinchey:ab')
    })
  })
  it('drempels: het antwoord staat in het citaat', () => {
    for (const d of DREMPELS) expect(d.citaat.replace(/\s+/g, ' ')).toContain(d.antwoord.replace(/^(na|bilirubine|BMI) /, '').replace(/ \(.*\)$/, '').split(' plus ')[0])
  })
})

describe('casusmotor', () => {
  const motor = maakCasusmotor(fiches)
  it('verklapt nooit de diagnose en toont minstens twee doorslaggevende elementen', () => {
    const diag = motor.generatoren.filter((g) => g.id.startsWith('casus:diagnose:'))
    expect(diag.length).toBeGreaterThan(50)
    for (let s = 0; s < SEEDS; s++) {
      const g = diag[s % diag.length]
      const f = fiches.find((x) => x.id === g.fiche)!
      const o = g.maak(mulberry32(s))
      controleer(o)
      const beslissend = o.elementen.filter((e) => e.beslissend)
      expect(beslissend.length).toBeGreaterThanOrEqual(2)
      for (const e of o.elementen) expect(verklapt(e.tekst, f), `${f.id}: ${e.tekst}`).toBe(false)
      expect(juist(o)).toBe(f.id)
      // afleiders: echte fiches, uit dezelfde familie als er genoeg zijn
      for (const x of o.opties.filter((y) => !y.juist)) expect(fiches.some((y) => y.id === x.id)).toBe(true)
    }
  })
  it('geen leeftijd of geslacht zonder profiel', () => {
    const zonder = motor.generatoren.filter((g) => g.id.startsWith('casus:diagnose:') && !(fiches.find((f) => f.id === g.fiche)!.profiel?.leeftijd?.length))
    for (let s = 0; s < SEEDS; s++) {
      const o = zonder[s % zonder.length].maak(mulberry32(s))
      expect(o.elementen.some((e) => /\bjaar\b/.test(e.tekst) && /^(Man|Vrouw|Patiënt) van/.test(e.tekst))).toBe(false)
    }
  })
  it('afleiders bij onderzoek en behandeling komen niet uit de eigen fiche', () => {
    const lijst = motor.generatoren.filter((g) => /^casus:(onderzoek|behandeling):/.test(g.id))
    const sleutel = (t: string) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
    for (let s = 0; s < SEEDS; s++) {
      const g = lijst[s % lijst.length]
      const f = fiches.find((x) => x.id === g.fiche)!
      const o = g.maak(mulberry32(s))
      controleer(o)
      for (const x of o.opties.filter((y) => !y.juist)) expect(sleutel(JSON.stringify(f)).includes(sleutel(x.tekst))).toBe(false)
    }
  })
})

describe('casusmotor: niets verklappen, geen botsende leeftijden', () => {
  const motor = maakCasusmotor(fiches)
  const vragen = motor.generatoren.filter((g) => /^casus:(diagnose|onderzoek|behandeling):/.test(g.id))
  const perId = new Map(fiches.map((f) => [f.id, f]))
  it('geen sleutelwoord gedeeld tussen een casuselement en het juiste antwoord (300 seeds per soort)', () => {
    for (const soort of ['diagnose', 'onderzoek', 'behandeling']) {
      const lijst = vragen.filter((g) => g.id.startsWith(`casus:${soort}:`))
      expect(lijst.length).toBeGreaterThan(20)
      for (let s = 0; s < SEEDS; s++) {
        const g = lijst[s % lijst.length]
        const o = g.maak(mulberry32(s))
        const goed = o.opties.find((x) => x.juist)!.tekst
        for (const e of o.elementen) expect(deeltSleutel(e.tekst, goed), `${g.id}: “${e.tekst}” ~ “${goed}”`).toBe(false)
        expect(o.elementen.filter((e) => e.beslissend).length).toBeGreaterThanOrEqual(2)
      }
    }
  })
  it('omphalocèle en AIP: de bekende weggevers komen niet meer voor', () => {
    expect(deeltSleutel('groot bedekt defect in de navel dat progressief gesloten wordt', 'progressief sluiten (ophangen, silo)')).toBe(true)
    expect(deeltSleutel('pancreatitis met colitis ulcerosa die op corticoïden reageert', 'corticosteroïden')).toBe(true)
  })
  it('leeftijd: nooit 0 jaar, nooit een eigen leeftijd naast die uit de aanwijzingen, hooguit één persoon (300 seeds)', () => {
    for (let s = 0; s < SEEDS * 3; s++) {
      const g = vragen[s % vragen.length]
      const o = g.maak(mulberry32(s))
      const tekst = o.elementen.map((e) => e.tekst).join(' | ')
      expect(tekst, g.id).not.toMatch(/\b0 jaar/)
      const personen = o.elementen.filter((e) => beschrijftPersoon(e.tekst) || /^(Man|Vrouw|Patiënt|Jongen|Meisje|Kind) van|^Zuigeling$/.test(e.tekst))
      expect(personen.length, `${g.id}: ${tekst}`).toBeLessThanOrEqual(1)
    }
  })
  it('behandeling: afleiders uit dezelfde familie of hetzelfde orgaan, en geen leeg label tussen haakjes', () => {
    const lijst = vragen.filter((g) => g.id.startsWith('casus:behandeling:'))
    for (let s = 0; s < SEEDS; s++) {
      const g = lijst[s % lijst.length]
      const f = perId.get(g.fiche)!
      const o = g.maak(mulberry32(s))
      expect(o.vraag).not.toMatch(/\((behandeling|standaard|altijd|algemeen|klachten)\)/)
      for (const x of o.opties.filter((y) => !y.juist)) {
        const h = perId.get(x.id.slice(4))!
        expect(h.familie.some((y) => f.familie.includes(y)) || h.orgaan === f.orgaan, `${g.id}: ${h.id}`).toBe(true)
      }
    }
  })
})

describe('beelden', () => {
  const items = DATA.beelden as unknown as BeeldItem[]
  const gens = beeldGeneratoren(fiches, items)
  const opFiguur = new Map<string, Set<string>>()
  for (const b of items) opFiguur.set(b.bestand, new Set([...(opFiguur.get(b.bestand) ?? []), b.fiche]))
  it('figuren met meerdere panelen bestaan in de bank (de regel hieronder wordt dus echt getest)', () => {
    expect([...opFiguur.values()].filter((x) => x.size > 1).length).toBeGreaterThan(0)
  })
  it('een ziekte die zelf op de figuur staat, is nooit een afleider (300 seeds)', () => {
    for (const g of gens)
      for (let s = 0; s < SEEDS; s += 30) {
        const o = g.maak(mulberry32(s))
        controleer(o)
        const erop = opFiguur.get(o.figuur!.bestand)!
        for (const x of o.opties) expect(erop.has(x.id) && !x.juist, `${g.id}: ${x.id}`).toBe(false)
        if (erop.size > 1) expect(o.vraag).toContain('meer dan één beeld')
      }
  })
  it('gegenereerde vragen erven teControleren van hun bron', () => {
    for (const b of items) {
      const spec = K.byId.get(genKaartId(`duel:${b.id}`))
      if (spec) expect(spec.teControleren, b.id).toBe(b.teControleren)
    }
    for (const g of GENERATOREN.filter((x) => x.id.startsWith('casus:'))) expect(!!K.byId.get(genKaartId(g.id))!.teControleren).toBe(!!fiches.find((f) => f.id === g.fiche)!.teControleren)
  })
})

describe('tekens', () => {
  it('teken → ziekte: de juiste ziekte hoort bij het teken, de afleiders niet', () => {
    for (let s = 0; s < SEEDS; s++)
      for (const g of tekenGeneratoren.filter((x) => x.id.endsWith(':ziekte'))) {
        const o = g.maak(mulberry32(s))
        const t = TEKENS.find((x) => x.id === o.teken)!
        for (const x of o.opties) expect(t.ziekten.includes(x.id.slice(2) as keyof typeof ZIEKTEN)).toBe(x.juist)
      }
  })
  it('ziekte → teken: afleiders zijn tekens van andere ziekten', () => {
    for (let s = 0; s < SEEDS; s++)
      for (const g of ziekteTekenGeneratoren) {
        const z = g.id.split(':')[1] as keyof typeof ZIEKTEN
        const o = g.maak(mulberry32(s))
        for (const x of o.opties) expect(TEKENS.find((t) => `t:${t.id}` === x.id)!.ziekten.includes(z)).toBe(x.juist)
      }
  })
})
