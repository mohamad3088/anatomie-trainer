// Vragenbank (fase 5) en etiketlezer (fase 6) van Preventieve mondzorg.
import { describe, expect, it } from 'vitest'
import { mulberry32, type Vraag } from '../../lib/questions'
import { BANK, BANK_BY_ID, BEGRIPPEN, MISVATTINGEN, OUD, maakBankVraag, zijnSpiegel } from './bank'
import { STOF } from './data/ingredienten'
import { ETIKET_GENERATOREN, type Product } from './gen/etiket'
import { stelPlanOp } from './gen/zorgplan'
import { SECTIES } from './inhoud'
import concepten from './inhoud/concepten.json'
import { KLASSIEKERS_PER_HOOFDSTUK, klassiekerVan } from './klassiekers'
import type { Patient } from './types'

const SLUGS = new Set((concepten as { slug: string }[]).map((c) => c.slug))
/** alle varianten van alle kaarten, met een vaste seed */
const ALLE: { id: string; sleutel: string; v: Vraag }[] = BANK.flatMap((s) => s.sleutels.map((k, i) => ({ id: s.id, sleutel: k, v: maakBankVraag(s.id, { sleutel: k, rng: mulberry32(i + 7) }) })))

describe('vragenbank', () => {
  it('heeft alle vormen', () => {
    const per = (v: string) => BANK.filter((s) => s.vorm === v).length
    for (const v of ['familie', 'misvatting', 'stelling', 'keten', 'sorteer', 'begrip', 'mc', 'open', 'oud', 'generator']) expect(per(v), v).toBeGreaterThan(0)
    expect(BANK.length).toBeGreaterThan(1000)
  })

  it('elke sectie bestaat, elke bron is niet leeg, id’s uniek en met pm:', () => {
    expect(BANK_BY_ID.size).toBe(BANK.length)
    for (const s of BANK) {
      expect(s.id.startsWith('pm:'), s.id).toBe(true)
      expect(SECTIES.has(s.sectie), `${s.id} ${s.sectie}`).toBe(true)
      expect(s.bron.trim(), s.id).not.toBe('')
      expect(/^PM\d+$/.test(s.hoofdstuk), s.id).toBe(true)
      expect(s.concepten.length, s.id).toBeGreaterThanOrEqual(1)
      for (const c of s.concepten) expect(SLUGS.has(c), `${s.id} ${c}`).toBe(true)
    }
  })

  it('elke variant is een geldige vraag: MC met 5 verschillende opties, precies 1 juist, waarom bij elke foute', () => {
    for (const { id, sleutel, v } of ALLE) {
      expect(v.kaartId).toBe(id)
      expect(v.prompt.trim()).not.toBe('')
      if (v.vorm !== 'mc') continue
      const w = `${id} ${sleutel}`
      expect(v.opties, w).toHaveLength(5)
      expect(new Set(v.opties!.map((o) => o.tekst.trim().toLowerCase())).size, w).toBe(5)
      expect(v.juisteIds, w).toHaveLength(1)
      const stelling = id.startsWith('pm:stel:')
      if (!stelling) for (const o of v.opties!) if (!v.juisteIds!.includes(o.id)) expect(v.hints?.[o.id]?.trim(), `${w}: ${o.tekst}`).toBeTruthy()
    }
  })

  it('geen spiegelparen samen in één misvattingsvraag', () => {
    const tekstVan = new Map<string, string[]>()
    for (const m of MISVATTINGEN) for (const t of [m.fout, m.juist]) tekstVan.set(t, [...(tekstVan.get(t) ?? []), m.id])
    let paren = 0
    for (const { id, v } of ALLE.filter((x) => x.id.startsWith('pm:mis:'))) {
      const ids = v.opties!.flatMap((o) => tekstVan.get(o.tekst) ?? [])
      for (const a of ids) for (const b of ids) if (a !== b && zijnSpiegel(a, b)) paren++
      expect(paren, id).toBe(0)
    }
    expect(MISVATTINGEN.some((m) => m.spiegelVan?.length)).toBe(true)
  })

  it('raadbaarheid: de juiste optie is in ≤ 35 % van alle MC’s de (enige) langste', () => {
    const mcs = [...ALLE.map((x) => x.v), ...ETIKET_GENERATOREN.flatMap((g) => Array.from({ length: 100 }, (_, i) => maakBankVraag(g.id, { rng: mulberry32(i + 1), sleutel: 'gen' })))].filter((v) => v.vorm === 'mc')
    let langst = 0
    for (const v of mcs) {
      const l = v.opties!.map((o) => o.tekst.length)
      const j = l[v.opties!.findIndex((o) => v.juisteIds!.includes(o.id))]
      if (l.filter((x) => x >= j).length === 1) langst++
    }
    expect(langst / mcs.length).toBeLessThanOrEqual(0.35)
  })

  it('flashcards en open vragen hebben geen FSRS; niet meer gedoceerd staat niet in de sessie', () => {
    for (const s of BANK) {
      if (s.vorm === 'begrip' || s.vorm === 'open' || s.vorm === 'oud') expect(s.fsrs, s.id).toBe(false)
      if (s.nietMeerGedoceerd) expect(s.inSessie, s.id).toBe(false)
    }
    const niet = OUD.filter((o) => o.nietMeerGedoceerd)
    expect(niet.length).toBeGreaterThan(0)
    for (const o of niet) expect(BANK_BY_ID.get(o.id)!.inSessie).toBe(false)
    expect(BEGRIPPEN.every((b) => BANK_BY_ID.has(b.id) && BANK_BY_ID.has(`${b.id}.mc1`))).toBe(true)
  })

  it('open vragen en oude examens: checklist met gewichten 1–3 en een model', () => {
    for (const { v, id } of ALLE.filter((x) => x.v.vorm === 'bespreek')) {
      expect(v.checklist!.length, id).toBeGreaterThan(0)
      for (const c of v.checklist!) expect([1, 2, 3]).toContain(c.gewicht)
      expect(v.antwoordTekst.trim(), id).not.toBe('')
    }
  })

  it('klassiekers komen uit de examenanalyse', () => {
    expect(klassiekerVan('fluoride-tandpasta')?.aantal).toBeGreaterThan(1)
    expect(Object.keys(KLASSIEKERS_PER_HOOFDSTUK).length).toBeGreaterThan(0)
  })
})

// ---------- etiketlezer: onafhankelijke herberekening ----------
const stoffen = (pr: Product) => pr.stoffen.map((id) => STOF.get(id)!)
function verwachtProbleem(pr: Product, p: Patient): string | null {
  const plan = stelPlanOp(p)
  const s = stoffen(pr)
  const fl = s.find((x) => ['naf', 'mfp', 'amf', 'snf2'].includes(x.id))
  const goedPpm = [plan.ppm, ...plan.ppmOok].includes(pr.ppm)
  const r: string[] = []
  if (!goedPpm) r.push(pr.ppm < plan.ppm ? 'weinig' : 'veel')
  if (plan.soort === 'sls-vrij' && pr.stoffen.includes('sls')) r.push('sls')
  if (p.melkeiwitallergie && pr.stoffen.includes('cppacp')) r.push('melkeiwit')
  if (fl && fl.id !== 'mfp' && pr.stoffen.includes('caco3')) r.push('compat')
  if (plan.soort === 'tinfluoride' && !plan.soortOok.includes('gewoon') && !pr.stoffen.includes('snf2')) r.push('tin')
  expect(r.length).toBeLessThanOrEqual(1)
  return r[0] ?? null
}

describe('etiketlezer over 300 seeds', () => {
  for (const g of ETIKET_GENERATOREN)
    it(g.id, () => {
      const juisten = new Set<string>()
      for (let seed = 1; seed <= 300; seed++) {
        const o = g.maak(mulberry32(seed))
        expect(o.opties).toHaveLength(5)
        expect(new Set(o.opties.map((x) => x.tekst)).size).toBe(5)
        expect(o.opties.filter((x) => x.juist)).toHaveLength(1)
        for (const x of o.opties) if (!x.juist) expect(x.waarom).toBeTruthy()
        expect(SECTIES.has(o.sectie)).toBe(true)
        for (const c of o.concepten) expect(SLUGS.has(c)).toBe(true)
        expect(o.visual?.soort).toBe('etiket')
        const juist = o.opties.find((x) => x.juist)!.tekst
        juisten.add(juist)
        const pr = o.meta!.product as Product
        // geen echte merknamen: alleen de fictieve namen
        expect(/^(Velmora|Dentovia|Quarzo|Lumidan|Zirkel|Orvanta) /.test(pr.naam)).toBe(true)
        if (g.id.endsWith('functie')) {
          const rol = o.meta!.rol as string
          const met = stoffen(pr).filter((s) => (s.rollen as string[]).includes(rol))
          expect(met).toHaveLength(1)
          expect(juist).toBe(met[0].naam)
          for (const x of o.opties) expect(pr.stoffen.some((id) => STOF.get(id)!.naam === x.tekst)).toBe(true)
        }
        if (g.id.endsWith('geschikt')) {
          const p = o.meta!.patient as Patient
          const v = verwachtProbleem(pr, p)
          expect(o.meta!.probleem ?? null).toBe(v)
          expect(juist.startsWith(v ? 'Nee' : 'Ja')).toBe(true)
        }
        if (g.id.endsWith('ontbreekt')) {
          const p = o.meta!.patient as Patient
          const plan = stelPlanOp(p)
          const tin = plan.soort === 'tinfluoride' && !plan.soortOok.includes('gewoon')
          const nodig = tin ? 'snf2' : 'naf'
          expect(pr.stoffen).not.toContain(nodig)
          expect(juist).toBe(STOF.get(nodig)!.naam)
          // na het toevoegen van de ontbrekende stof is het product geschikt
          const fl = ['naf', 'mfp', 'amf', 'snf2']
          const hersteld: Product = { ...pr, ppm: pr.ppm || plan.ppm, stoffen: [nodig, ...pr.stoffen.filter((x) => !fl.includes(x))] }
          expect(verwachtProbleem(hersteld, p)).toBe(null)
          for (const x of o.opties) expect(pr.stoffen.some((id) => STOF.get(id)!.naam === x.tekst)).toBe(false)
        }
      }
      expect(juisten.size).toBeGreaterThan(1)
    })
})
