// Vragenbank (fase 5) en etiketlezer (fase 6) van Preventieve mondzorg.
import { describe, expect, it } from 'vitest'
import { mulberry32, type Vraag } from '../../lib/questions'
import { BANK, BANK_BY_ID, BEGRIPPEN, MISVATTINGEN, OUD, maakBankVraag, zijnSpiegel } from './bank'
import { SECTIES } from './inhoud'
import concepten from './inhoud/concepten.json'
import { KLASSIEKERS_PER_HOOFDSTUK, klassiekerVan } from './klassiekers'

const SLUGS = new Set((concepten as { slug: string }[]).map((c) => c.slug))
/** alle varianten van alle kaarten, met een vaste seed */
const ALLE: { id: string; sleutel: string; v: Vraag }[] = BANK.flatMap((s) => s.sleutels.map((k, i) => ({ id: s.id, sleutel: k, v: maakBankVraag(s.id, { sleutel: k, rng: mulberry32(i + 7) }) })))

describe('vragenbank', () => {
  it('heeft alle vormen', () => {
    const per = (v: string) => BANK.filter((s) => s.vorm === v).length
    for (const v of ['familie', 'misvatting', 'stelling', 'keten', 'sorteer', 'begrip', 'mc', 'open', 'oud']) expect(per(v), v).toBeGreaterThan(0)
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
    const mcs = ALLE.map((x) => x.v).filter((v) => v.vorm === 'mc')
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

