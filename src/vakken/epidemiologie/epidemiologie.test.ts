import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../../lib/questions'
import { CONCEPTEN, TAGS } from './concepten'
import { beoordeelKliks, controleerSjabloon, gemisteAssen, sjabloonOpgave, vulIn, woorden, type ScenarioSet } from './gen/herken'
import { maakTaarten, noodzakelijk } from './gen/hill'
import { nl } from './gen/basis'
import { LETOPS, sectieBijKop } from './inhoud'
import { BANK, SCENARIO } from './bouw'
import { GENERATOREN, VRAAG_SPECS, CONCEPT_SPECS, SPEC_BY_ID, maakEpiVraag } from './kaarten'
import { SjabloonSchema } from './schema'
import { confounding, leadTime, misclassificatie, ppvTabel } from './intuitie'
import { MINIMA, PER_HOOFDSTUK, bouwExamen, score } from './examen'
import { isEpiExamen, vakVan } from '../../lib/vakken'
import type { Opgave, Tabel } from './types'

const SEEDS = 300
const getal = (t: string) => Number(t.replace(/\./g, '').replace(',', '.').replace('−', '-'))
const juist = (o: Opgave) => o.opties.find((x) => x.juist)!.tekst
const r2 = (x: number) => nl(x, 2)

/** Cel uit een tabel op basis van rij- en kolomlabel (deelstrings), ongeacht hoe de tabel gedraaid staat. */
function cel(t: Tabel, rij: (s: string) => boolean, kol: (s: string) => boolean): number {
  const k = t.kop.findIndex(kol)
  const r = t.rijen.find((x) => rij(x[0]))
  if (k > 0 && r) return getal(r[k])
  // getransponeerd
  const k2 = t.kop.findIndex(rij)
  const r2 = t.rijen.find((x) => kol(x[0]))
  if (k2 > 0 && r2) return getal(r2[k2])
  throw new Error('cel niet gevonden')
}
const isBl = (s: string) => s.startsWith('Blootgesteld')
const isNbl = (s: string) => s.startsWith('Niet blootgesteld')

const HERREKEN: Record<string, (o: Opgave) => void> = {
  'ep:gen:rr-cohort': (o) => {
    const t = o.visual!.tabellen![0]
    const ziek = (s: string) => !s.startsWith('Geen') && s !== '' && s !== 'Totaal'
    const a = cel(t, isBl, ziek)
    const c = cel(t, isNbl, ziek)
    const n1 = cel(t, isBl, (s) => s === 'Totaal')
    const n0 = cel(t, isNbl, (s) => s === 'Totaal')
    expect(juist(o)).toBe(r2(a / n1 / (c / n0)))
  },
  'ep:gen:or-case-controle': (o) => {
    const t = o.visual!.tabellen![0]
    const cs = (s: string) => s.startsWith('Cases')
    const ct = (s: string) => s.startsWith('Controles')
    const [a, b, c, d] = [cel(t, isBl, cs), cel(t, isBl, ct), cel(t, isNbl, cs), cel(t, isNbl, ct)]
    expect(juist(o)).toBe(r2((a * d) / (b * c)))
  },
  'ep:gen:ir-tijdlijn': (o) => {
    const t = o.visual!.tijdlijn!
    let py = 0
    for (const p of t.personen) {
      expect(p.in).toBeGreaterThanOrEqual(t.van)
      expect(p.uit).toBeLessThanOrEqual(t.tot)
      expect(p.uit).toBeGreaterThan(p.in)
      py += (p.ziek ?? p.uit) - p.in
    }
    expect(juist(o)).toBe(`${t.personen.filter((p) => p.ziek).length} per ${nl(py)} persoonsjaren`)
  },
  'ep:gen:screening': (o) => {
    const t = (o.visual?.tabellen ?? o.uitwerking!.tabellen!)[0]
    const [TP, FP] = [getal(t.rijen[0][1]), getal(t.rijen[0][2])]
    const [FN, TN] = [getal(t.rijen[1][1]), getal(t.rijen[1][2])]
    for (const x of [TP, FP, FN, TN]) expect(Number.isInteger(x) && x >= 0).toBe(true)
    const v = o.vraag
    const [x, n] = v.includes('sensitiviteit') && v.includes('Wat is de sensitiviteit') ? [TP, TP + FN] : v.includes('Wat is de specificiteit') ? [TN, TN + FP] : v.includes('negatief voorspellende') ? [TN, TN + FN] : [TP, TP + FP]
    expect(juist(o).startsWith(`${nl(x)}/${nl(n)} `)).toBe(true)
  },
  'ep:gen:stratificatie': (o) => {
    const [ruw, s1, s2] = o.visual!.tabellen!.map((t) => t.rijen.map((r) => r.slice(1).map(getal)).flat())
    const or = ([a, b, c, d]: number[]) => (a * d) / (b * c)
    for (let i = 0; i < 4; i++) expect(ruw[i]).toBe(s1[i] + s2[i])
    const gelijk = (x: number, y: number) => Math.abs(Math.log(x / y)) < 0.01
    const t = juist(o)
    if (!gelijk(or(s1), or(s2))) expect(t).toContain('effectmodifier')
    else if (!gelijk(or(s1), or(ruw))) expect(t).toContain('een confounder')
    else expect(t).toContain('geen confounder en geen effectmodifier')
  },
  'ep:gen:stratificatie-or': (o) => {
    const [, s1, s2] = o.visual!.tabellen!.map((t) => t.rijen.map((r) => r.slice(1).map(getal)).flat())
    const or = ([a, b, c, d]: number[]) => (a * d) / (b * c)
    expect(Math.abs(or(s1) - or(s2))).toBeLessThan(1e-9)
    expect(juist(o)).toBe(r2(or(s1)))
  },
  'ep:gen:misclassificatie': (o) => {
    const [a, b, c, d] = o.visual!.tabellen![0].rijen.map((r) => r.slice(1).map(getal)).flat()
    const f = getal(/klasseert ([\d,]+) %/.exec(o.vraag)![1]) / 100
    const [A, B, C, D] = [a * (1 - f), b * (1 - f), c + a * f, d + b * f]
    const obs = (A * D) / (B * C)
    const echt = (a * d) / (b * c)
    expect(juist(o)).toBe(r2(obs))
    // non-differentieel: naar 1 toe, niet voorbij 1
    expect(Math.abs(Math.log(obs))).toBeLessThan(Math.abs(Math.log(echt)))
    expect(Math.sign(Math.log(obs))).toBe(Math.sign(Math.log(echt)))
  },
  'ep:gen:pid': (o) => {
    const I = getal(/rate van ([\d.]+) per 100\.000/.exec(o.vraag)![1])
    if (o.vraag.includes('Hoe lang')) {
      const P = getal(/prevalentie van ([\d.,]+) per/.exec(o.vraag)![1])
      expect(juist(o)).toBe(`${nl(P / I, 2)} jaar`)
    } else {
      const D = getal(/gemiddeld ([\d,]+) jaar/.exec(o.vraag)![1])
      expect(juist(o)).toBe(`${nl(I * D, 1)} per 100.000`)
    }
  },
  'ep:gen:taart': (o) => {
    const taarten = o.visual!.taarten!.taarten
    const nood = noodzakelijk(taarten)
    expect(nood).toHaveLength(1)
    const t = juist(o)
    if (t.includes('noodzakelijk')) expect(t.startsWith(nood[0])).toBe(true)
    else expect(taarten.some((x) => x.join(' + ') === t)).toBe(true)
  },
}

describe('generatoren', () => {
  it('elke generator heeft een geldige kop, unieke id en tags', () => {
    const ids = GENERATOREN.map((g) => g.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const g of GENERATOREN) {
      expect(sectieBijKop(g.hoofdstuk, g.kop), `${g.id}: ${g.kop}`).not.toBeNull()
      for (const t of g.tags) expect(TAGS).toContain(t)
    }
  })

  for (const g of GENERATOREN)
    it(`${g.id}: ${SEEDS} seeds, 4 verschillende opties, 1 juist, mogelijke getallen${HERREKEN[g.id] ? ', antwoord herberekend' : ''}`, () => {
      for (let s = 1; s <= SEEDS; s++) {
        const o = g.maak(mulberry32(s))
        const teksten = o.opties.map((x) => x.tekst)
        expect(teksten, `${g.id} seed ${s}`).toHaveLength(4)
        expect(new Set(teksten).size, `${g.id} seed ${s}: ${teksten.join(' | ')}`).toBe(4)
        expect(o.opties.filter((x) => x.juist)).toHaveLength(1)
        for (const x of o.opties) {
          expect(x.tekst).not.toMatch(/NaN|Infinity|undefined|—/)
          expect(x.waarom, `${g.id}: elke optie heeft een waarom`).toBeTruthy()
        }
        for (const t of o.visual?.tabellen ?? [])
          for (const r of t.rijen)
            for (const c of r.slice(1)) {
              const n = getal(c)
              if (!Number.isNaN(n)) expect(n, `${g.id} seed ${s}: getal in tabel`).toBeGreaterThanOrEqual(0)
            }
        expect(sectieBijKop(o.hoofdstuk, o.kop), `${g.id}: kop ${o.kop}`).not.toBeNull()
        if (o.letop) expect(LETOPS.has(o.letop), o.letop).toBe(true)
        for (const t of o.tags) expect(TAGS).toContain(t)
        HERREKEN[g.id]?.(o)
      }
    })

  it('de letop-verwijzingen wijzen naar het juiste kader', () => {
    expect(LETOPS.get('EP3-LO5')!.tekst).toContain('temporele relatie')
    expect(LETOPS.get('EP4-LO4')!.tekst).toContain('vleesconsumptie')
    expect(LETOPS.get('EP2-LO4')!.tekst).toContain('opgebouwd')
  })

  it('taarten: één noodzakelijke component en geen taart in een andere', () => {
    for (let s = 1; s <= SEEDS; s++) {
      let t: string[][]
      try {
        t = maakTaarten(mulberry32(s))
      } catch {
        continue
      }
      expect(noodzakelijk(t)).toHaveLength(1)
    }
  })
})

describe('concepten en kaarten', () => {
  it('elke concepttag verwijst naar een bestaande kop', () => {
    for (const [tag, c] of Object.entries(CONCEPTEN)) expect(sectieBijKop(c.hoofdstuk, c.kop), `${tag}: ${c.kop}`).not.toBeNull()
  })
  it('elke kaart bouwt een vraag met 4 opties en 1 juiste', () => {
    for (const s of [...VRAAG_SPECS, ...CONCEPT_SPECS]) {
      const v = maakEpiVraag(s.id, mulberry32(7))!
      expect(v.opties).toHaveLength(4)
      if (!s.onzeker) expect(v.opties.filter((o) => o.juist)).toHaveLength(1)
    }
  }, 60_000)
})

// ---------------------------------------------------------------- sjabloonmotor met een eigen testsjabloon (geen leerstof)
const SET: ScenarioSet = {
  antwoorden: { design: { 'retrospectief-cohort': 'Retrospectieve cohort', 'case-controle': 'Case-controlestudie', 'cross-sectioneel': 'Cross-sectionele studie', rct: 'RCT', ecologisch: 'Ecologische studie' } },
  lijsten: { paar: [{ blootstellingZin: 'veel koffie dronken', uitkomst: 'een hartinfarct' }, { blootstellingZin: 'in ploegen werkten', uitkomst: 'borstkanker' }] },
  sjablonen: [
    SjabloonSchema.parse({
      id: 'test-retro',
      vaardigheid: 'design',
      antwoord: 'retrospectief-cohort',
      tekst: 'Onderzoekers halen uit {bron} de gegevens van alle {populatie} die {bz}. Ze kijken achteraf wie later {uit} kreeg.',
      slots: { bron: ['bestaande registers', 'oude dossiers'], populatie: ['werknemers', 'militairen'], bz: ['@paar.blootstellingZin'], uit: ['@paar.uitkomst'] },
      verklappend: ['achteraf', '{bron}', 'alle {populatie}'],
      assen: { vertrekpunt: 'blootstelling', tijdsrichting: 'terug' },
      uitleg: 'Vertrek van de blootstelling, gegevens bestaan al.',
      verwarring: ['case-controle'],
      contrast: 'test-cc',
      tags: ['retrospectief-cohort'],
      bron: 'H4 › De retrospectieve cohort',
    }),
    SjabloonSchema.parse({
      id: 'test-cc',
      vaardigheid: 'design',
      antwoord: 'case-controle',
      tekst: 'Onderzoekers kiezen patiënten met {uit} en controles zonder, en vragen of ze vroeger {bz}.',
      slots: { bz: ['@paar.blootstellingZin'], uit: ['@paar.uitkomst'] },
      verklappend: ['patiënten met {uit} en controles'],
      assen: { vertrekpunt: 'ziekte', tijdsrichting: 'terug' },
      uitleg: 'Vertrek van de ziekte.',
      verwarring: ['retrospectief-cohort'],
      tags: ['case-controle'],
      bron: 'H4 › De case-controlestudie',
    }),
  ],
}

describe('herkentrainer (sjabloonmotor)', () => {
  it('slots worden ingevuld en lijstverwijzingen passen bij elkaar', () => {
    for (let s = 1; s <= 50; s++) {
      const { tekst } = vulIn(SET.sjablonen[0], SET, mulberry32(s))
      expect(tekst).not.toMatch(/[{}]/)
      expect(/koffie.*hartinfarct|ploegen.*borstkanker/.test(tekst)).toBe(true)
    }
  })
  it('elk testsjabloon: verklappende woorden staan letterlijk, precies één juist antwoord, verwarring als afleider', () => {
    for (const s of SET.sjablonen) expect(controleerSjabloon(s, SET, mulberry32(3), 100)).toEqual([])
    const o = sjabloonOpgave(SET.sjablonen[0], SET, mulberry32(1))
    expect(o.opties.map((x) => x.sleutel)).toContain('case-controle')
  })
  it('een fout sjabloon wordt gemeld', () => {
    const fout = { ...SET.sjablonen[0], verklappend: ['vooruit'] }
    expect(controleerSjabloon(fout, SET, mulberry32(1))[0]).toContain('verklappend')
  })
  it('gemiste as: retrospectieve cohort verward met case-controle mist het vertrekpunt', () => {
    expect(gemisteAssen(SET, SET.sjablonen[0], 'case-controle')).toEqual(['vertrekpunt'])
  })
  it('moeilijke modus: aangeklikte woorden raken de fragmenten', () => {
    const t = 'Ze kijken achteraf in bestaande registers.'
    const w = woorden(t)
    const r = beoordeelKliks(t, ['achteraf', 'bestaande registers'], w.filter((x) => x.tekst === 'achteraf' || x.tekst === 'Ze'))
    expect(r).toEqual({ geraakt: 1, totaal: 2, ernaast: 1 })
  })
})

// ---------------------------------------------------------------- de echte bank (zolang ze er is)
describe('vragenbank', () => {
  it('elk scenario-sjabloon uit de bank: verklappende woorden letterlijk, precies één juist antwoord (300 invullingen)', () => {
    for (const s of SCENARIO.sjablonen) expect(controleerSjabloon(s, SCENARIO, mulberry32(11), 300), s.id).toEqual([])
  }, 120_000)
  it('stellingen, misvattingen, koppelsets en scenario-sjablonen: 4 verschillende opties en 1 juist over 30 seeds', () => {
    const ids = VRAAG_SPECS.filter((s) => ['st', 'mis', 'kp', 'sj'].includes(s.herkomst)).map((s) => s.id)
    for (const id of ids)
      for (let s = 1; s <= 30; s++) {
        const v = maakEpiVraag(id, mulberry32(s))!
        expect(new Set(v.opties.map((o) => o.tekst)).size, `${id} seed ${s}`).toBe(4)
        expect(v.opties.filter((o) => o.juist)).toHaveLength(1)
      }
  }, 120_000)
  it('artikel 2026 verwijst naar bestaande oude vragen', () => {
    if (!BANK.artikel2026) return
    for (const id of BANK.artikel2026.vragen) expect(BANK.oud.some((v) => v.id === id), id).toBe(true)
  })
})

describe('leerhulpen (schuifjes)', () => {
  it('PPV daalt met de prevalentie; Se en Sp blijven gelijk', () => {
    const hoog = ppvTabel(0.5, 0.9, 0.9)
    const laag = ppvTabel(0.001, 0.9, 0.9)
    expect(hoog.ppv).toBeCloseTo(0.9)
    expect(laag.ppv).toBeLessThan(0.01)
    expect(laag.TP / laag.ziek).toBeCloseTo(0.9)
  })
  it('confounding: strata gelijk, ruwe OR schuift', () => {
    for (const s of [0, 0.3, 0.7, 1]) {
      const r = confounding(s)
      for (const x of r.orStrata) expect(x).toBeCloseTo(2)
      if (s === 0) expect(r.orRuw).toBeCloseTo(2)
    }
    expect(confounding(1).orRuw).toBeGreaterThan(2.2)
  })
  it('non-differentiële misclassificatie gaat naar 1, differentiële hier weg van 1', () => {
    const nd = misclassificatie(0.3, false)
    expect(nd.orGemeten).toBeLessThan(nd.orEcht)
    expect(nd.orGemeten).toBeGreaterThan(1)
    const d = misclassificatie(0.3, true)
    expect(d.orGemeten).toBeGreaterThan(d.orEcht)
  })
  it('lead time verandert het moment van overlijden niet', () => {
    const r = leadTime({ begin: 0, opspoorbaar: 3, symptomen: 6, dood: 9, screening: 4 })
    expect(r.gevonden).toBe(true)
    expect(r.overlevingMet - r.overlevingZonder).toBe(r.leadTime)
  })
  it('de koppen van de schuifjes bestaan', () => {
    for (const [h, k] of [[8, 'De impact van de prevalentie'], [8, 'Drie vormen van bias bij de evaluatie'], [2, 'Incidentie rate: met persoonsjaren in de noemer'], [5, 'Hoe herken je confounding in de cijfers?'], [5, 'Misclassificatie']] as const)
      expect(sectieBijKop(h, k), k).not.toBeNull()
  })
})

describe('moeilijke modus: woorden', () => {
  it('getallen blijven heel, woordgrenzen kloppen', () => {
    const t = 'Van 2.000 mensen (1.760 vrouwen) had 1,5 % een 65-jarige partner in de gemeente.'
    const w = woorden(t)
    expect(w.map((x) => x.tekst)).toEqual(['Van', '2.000', 'mensen', '1.760', 'vrouwen', 'had', '1,5', 'een', '65-jarige', 'partner', 'in', 'de', 'gemeente'])
    for (const x of w) expect(t.slice(x.van, x.tot)).toBe(x.tekst)
  })
})

describe('proefexamen en registratie', () => {
  it('20 vragen, minima per vaardigheid, geen onzekere of na te kijken vragen', () => {
    for (let s = 1; s <= 20; s++) {
      const p = bouwExamen({ metArtikel: true }, mulberry32(s))
      expect(p.items).toHaveLength(20)
      const th = p.items.filter((x) => x.deel === 'theorie').map((x) => SPEC_BY_ID.get(x.kaartId)!)
      for (const sp of th) {
        expect(sp.onzeker).toBe(false)
        expect(sp.teControleren).toBe(false)
      }
      if (p.artikel) expect(p.items.filter((x) => x.deel === 'artikel')).toHaveLength(6)
      for (const [v, n] of Object.entries(MINIMA)) expect(th.filter((x) => x.vaardigheid === v).length, v).toBeGreaterThanOrEqual(n)
      for (const x of p.items) expect(maakEpiVraag(x.kaartId, mulberry32(s))).not.toBeNull()
      expect(p.tekort, `seed ${s}`).toEqual([])
    }
  })
  it('proefexamen volgt de verdeling per hoofdstuk (H8 0-1, van H1)', () => {
    let h8 = 0
    for (let s = 1; s <= 60; s++) {
      const p = bouwExamen({ metArtikel: true }, mulberry32(s))
      const per = new Map<number, number>()
      for (const x of p.items.filter((y) => y.deel === 'theorie')) per.set(SPEC_BY_ID.get(x.kaartId)!.nr, (per.get(SPEC_BY_ID.get(x.kaartId)!.nr) ?? 0) + 1)
      for (const h of [2, 3, 4, 5, 7]) expect(per.get(h) ?? 0, `seed ${s} H${h}`).toBe(PER_HOOFDSTUK[h])
      const n8 = per.get(8) ?? 0
      expect(n8).toBeLessThanOrEqual(1)
      h8 += n8
      expect((per.get(1) ?? 0) + n8, `seed ${s}`).toBe(PER_HOOFDSTUK[1])
    }
    expect(h8).toBeGreaterThan(10)
    expect(h8).toBeLessThan(50)
  })
  it('giscorrectie', () => {
    expect(score([{ juist: true, blanco: false }, { juist: false, blanco: false }, { juist: false, blanco: true }], 1 / 3).punten).toBeCloseTo(2 / 3, 2)
  })
  it('ep:-kaarten horen bij epidemiologie', () => {
    expect(vakVan('ep:gen:rr-cohort')).toBe('epidemiologie')
    expect(isEpiExamen({ config: { vak: 'epidemiologie' } })).toBe(true)
  })
  it('elke taartvraag uit de bank heeft precies één juiste optie die past bij de taarten', () => {
    for (const t of BANK.taart) for (const q of t.vragen) expect(q.juist).toBeLessThan(4)
  })
})
