// Elke generator van Morfologie over 300 seeds: 4–5 opties, precies één juist, geen dubbele opties, waarom bij elke
// foute optie, bron. Plus de herkenningsstappen, de leeftijdsgenerator tegen de doorbraaktabel en de argumenten.
import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../../../lib/questions'
import { aanwezigOp, redeneer, vanJaren } from '../doorbraak'
import { spiegel, typeId } from '../fdi'
import { INHOUD, TAND } from '../inhoud'
import { MORF_KAARTEN, TABEL, maakOpgave, vasteOpgave } from '../kaarten'
import { controleer, norm } from '../opgave'
import { aantalVraag, gebitOp, hoeOud, inKwadrant, kwadrantVraag, veiligeLeeftijden, vakken } from './doorbraak'
import { FDI_SOORTEN, fdiVraag } from './fdi'
import { maakHerkenning } from './herkennen'
import { STEL_VARIANTEN, maakStelling, variantenVoor } from './stellingen'

const SEEDS = 300
const T = INHOUD.tanden

describe('generatoren (300 seeds)', () => {
  it('elke kaart met een meerkeuzevorm', () => {
    const fouten: string[] = []
    for (const s of MORF_KAARTEN) {
      if (s.vorm === 'teken' || s.vorm === 'open') continue
      for (let seed = 1; seed <= (s.id.startsWith('mo:v:') ? 3 : SEEDS / 10); seed++) {
        const o = maakOpgave(s, mulberry32(seed))
        if (!o) { fouten.push(`${s.id}: geen opgave (seed ${seed})`); continue }
        for (const f of controleer(o)) fouten.push(`${s.id} seed ${seed}: ${f}`)
      }
    }
    expect(fouten.slice(0, 20)).toEqual([])
  })
  it('stellingen per variant', () => {
    const fouten: string[] = []
    for (const t of T.filter((x) => !x.kort))
      for (const v of STEL_VARIANTEN) {
        if (!variantenVoor(TABEL, t).includes(v)) continue
        for (let seed = 1; seed <= SEEDS; seed++) {
          const o = maakStelling(TABEL, t, mulberry32(seed), [v])
          if (!o) { fouten.push(`${t.id}/${v}: null`); break }
          for (const f of controleer(o)) fouten.push(`${t.id}/${v} seed ${seed}: ${f}`)
        }
      }
    expect(fouten.slice(0, 20)).toEqual([])
  })
  it('"Bij welke tand": geen afleider heeft dezelfde waarde', () => {
    for (const t of T.filter((x) => !x.kort))
      for (let seed = 1; seed <= 60; seed++) {
        const o = maakStelling(TABEL, t, mulberry32(seed), ['welke'])
        if (!o) continue
        const kolom = TABEL.d.kenmerken.kolommen.find((k) => o.vraag === k.vraag.replace('{w}', TABEL.get(t.id, k.id)?.waarde ?? '§'))
        if (!kolom) continue
        const w = TABEL.get(t.id, kolom.id)!.waarde
        for (const x of o.opties.filter((x) => !x.juist)) expect(TABEL.get(x.id, kolom.id)?.waarde, `${t.id} ${kolom.id} ${x.id}`).not.toBe(w)
      }
  })
  it('FDI-drill', () => {
    for (const s of FDI_SOORTEN) for (let seed = 1; seed <= SEEDS; seed++) expect(controleer(fdiVraag(s, mulberry32(seed))), `${s} ${seed}`).toEqual([])
  })
  it('herkennen: stappen en argumenten', () => {
    for (const b of INHOUD.beelden)
      for (const sp of [false, true]) {
        if (sp && !b.spiegelbaar) continue
        const h = maakHerkenning(b, TAND, mulberry32(b.id.length * 7 + Number(sp)), sp)!
        expect(h, b.id).toBeTruthy()
        expect(h.fdi).toBe(sp ? spiegel(b.fdi) : b.fdi)
        expect(typeId(h.fdi)).toBe(b.tand)
        expect(h.stap5.length).toBe(5)
        expect(h.stap5.filter((o) => o.juist).map((o) => o.tekst)).toEqual([String(h.fdi)])
        expect(new Set(h.stap5.map((o) => o.tekst)).size).toBe(5)
        expect(h.stap6.length).toBe(6)
        expect(h.stap6.filter((o) => o.juist).length).toBe(3)
        expect(new Set(h.stap6.map((o) => norm(o.tekst))).size).toBe(6)
        for (const st of [h.stap1, h.stap2, h.stap3]) expect(st.filter((o) => o.juist).length).toBe(1)
        if (h.stap4) {
          const p = b.panelen[h.stap4.paneel]
          const spiegelKant = { links: 'rechts', rechts: 'links', boven: 'boven', onder: 'onder' } as const
          expect(h.stap4.kant).toBe(sp ? spiegelKant[p.mesiaal!] : p.mesiaal)
        }
      }
  })
  it('argumenten van een tand zijn niet gelijk aan die van zijn verwar-partner', () => {
    for (const t of T)
      for (const v of t.verwar) {
        const p = TAND.get(v)!
        const eigen = new Set(t.argumenten.map(norm))
        for (const a of p.argumenten) expect(eigen.has(norm(a)), `${t.id} ↔ ${v}: "${a}"`).toBe(false)
      }
  })
  it('vaste vragen behouden hun juiste antwoord na het schudden', () => {
    for (const v of INHOUD.vragen) {
      const o = vasteOpgave(`mo:v:${v.id}`, v, mulberry32(5))
      expect(o.opties.find((x) => x.juist)?.tekst).toBe(v.opties.find((x) => x.juist)?.tekst)
    }
  })
})

describe('leeftijdsgenerator ↔ doorbraaktabel', () => {
  it('elk leeftijdsvak: het gebit past bij de redenering (ondergrens = begin vak, bovengrens = einde vak)', () => {
    for (const v of vakken(T).filter((x) => x.hi !== null)) {
      const a = (v.lo + v.hi!) / 2
      const g = gebitOp(T, a)
      // elke tand in de mond is doorgebroken op deze leeftijd volgens de tabel, elke ontbrekende (geen gewisselde melktand) nog niet
      for (const t of T) {
        const [n] = [t.fdi]
        const erIn = g.aanwezig.includes(n)
        if (t.gebit === 'definitief') expect(erIn, `${t.id} op ${a}`).toBe(vanJaren(t) <= a)
      }
      const r = redeneer(T, g.aanwezig)
      if (v.lo > 0) expect(r.ondergrens).toBeCloseTo(v.lo, 6)
      expect(r.bovengrens).toBeCloseTo(v.hi!, 6)
    }
  })
  it('hoe oud: het juiste vak bevat de leeftijd van het getekende gebit', () => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const o = hoeOud(T, mulberry32(seed))
      const juist = o.opties.find((x) => x.juist)!.tekst
      const v = vakken(T).find((x) => x.tekst === juist)!
      expect(aanwezigOp(T, (v.lo + v.hi!) / 2)).toEqual(o.boog!.aanwezig)
    }
  })
  it('kwadrant: de juiste reeks is het kwadrant van het getekende gebit', () => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const o = kwadrantVraag(T, mulberry32(seed))
      if (!o) continue
      const kw = Number(/kwadrant (\d)/.exec(o.vraag)![1])
      expect(o.opties.find((x) => x.juist)!.tekst).toBe(inKwadrant(o.boog!.aanwezig, kw).join(', '))
    }
  })
  it('hoeveel tanden: op 3 jaar zijn het er 20 (Z2 A4), nooit tijdens een doorbraak', () => {
    expect(aanwezigOp(T, 3).length).toBe(20)
    expect(veiligeLeeftijden(T)).toContain(3)
    for (let seed = 1; seed <= 50; seed++) expect(controleer(aantalVraag(T, mulberry32(seed)))).toEqual([])
  })
})
