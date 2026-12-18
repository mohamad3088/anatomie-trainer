// Controle van de vragenbank van Filosofie (bank/*.json) en van wat de site ervan maakt.
import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../../lib/questions'
import {
  ARGUMENTEN,
  BEGRIPPEN,
  BEGRIP_BY_ID,
  CONCEPTEN,
  DENKERS,
  ESSAYS,
  EXAMEN,
  EXPERIMENTEN,
  EXTRA_CONCEPTEN,
  FAMILIES,
  FAMILIE_BY_ID,
  HOOFDSTUK_BANKEN,
  LIJST,
  STELLINGEN,
  TOEPASSINGEN,
  UITSPRAKEN,
  examenItem,
  sectieVanBron,
} from './bank'
import { normaliseer } from './controleer'
import { STELLING_GENERATOREN, vulIn } from './gen/stelling'
import { ALLE_SPECS, ITEMS, SPEC_BY_ID } from './kaarten'
import { maakOpgave, omgekeerdOpties } from './opgaven'
import { foutBereik, raak, woordenVan } from './ui/Kaarten'

const n = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
const woordIn = (tekst: string, w: string) => new RegExp(`(^|[^a-z0-9])${n(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^a-z0-9])`).test(n(tekst))

/**
 * Invulzinnen die een woord met dezelfde stam als het antwoord bevatten, bewust (zo staat het in de les of op het examen,
 * zoals A3) of vals alarm. Begrip-id → de stam die mag.
 */
const STAM_UITZONDERINGEN: Record<string, string[]> = {
  // "Een voorwaarde zonder welke iets anders niet kan bestaan, heet een ___." (de prof vraagt het tweede woord erbij)
  'noodzakelijke-voorwaarde': ['voorwaa'],
  // "De analyse van Jerome Wakefield … heet in het Engels de ___." (Nederlands woord, Engels antwoord)
  'harmful-dysfunction-analysis': ['analy'],
}

describe('filosofie: vragenbank', () => {
  it('elk begrip van de begrippenlijst heeft een invulkaart in hetzelfde hoofdstuk, met minstens 2 zinnen', () => {
    const mis: string[] = []
    for (const regel of LIJST)
      for (const b of regel.begrippen) {
        const k = BEGRIP_BY_ID.get(b.id)
        if (!k) mis.push(`${b.id} ontbreekt`)
        else {
          if (k.hoofdstuk !== regel.hoofdstuk) mis.push(`${b.id} staat in ${k.hoofdstuk}, lijst zegt ${regel.hoofdstuk}`)
          if (!k.lijst) mis.push(`${b.id}: lijst=false`)
          if (k.zinnen.length < 2) mis.push(`${b.id}: ${k.zinnen.length} zin(nen)`)
        }
      }
    expect(mis).toEqual([])
    expect(LIJST.flatMap((r) => r.begrippen)).toHaveLength(155)
  })

  it('elke bron is een bestaande kop in de samenvatting (sterretjes genegeerd)', () => {
    const bronnen: [string, string][] = []
    for (const b of BEGRIPPEN) bronnen.push([b.id, b.bron], ...b.zinnen.map((z, i) => [`${b.id} zin ${i}`, z.bron] as [string, string]))
    for (const x of [...STELLINGEN, ...ESSAYS, ...UITSPRAKEN, ...DENKERS, ...FAMILIES, ...ARGUMENTEN, ...EXPERIMENTEN, ...TOEPASSINGEN]) bronnen.push([x.id, x.bron])
    for (const c of EXTRA_CONCEPTEN) bronnen.push([c.tag, c.bron])
    for (const v of EXAMEN.vragen) bronnen.push([`${v.zitting}-${v.nr}`, v.bron])
    expect(bronnen.filter(([, b]) => !sectieVanBron(b))).toEqual([])
    expect(sectieVanBron('H2 › Paley en het *argument from design*')).not.toBeNull()
  })

  it('elke concepttag bestaat (begrip-id, denker-id of concepten.json) en elk item heeft er 1–3', () => {
    const fout: string[] = []
    const alle = [...BEGRIPPEN, ...STELLINGEN, ...ESSAYS, ...UITSPRAKEN, ...DENKERS, ...ARGUMENTEN, ...EXPERIMENTEN, ...TOEPASSINGEN]
    for (const x of alle) for (const t of x.concepten) if (!CONCEPTEN.has(t)) fout.push(`${x.id}: ${t}`)
    for (const v of EXAMEN.vragen) for (const t of v.concepten) if (!CONCEPTEN.has(t)) fout.push(`${v.zitting}-${v.nr}: ${t}`)
    for (const d of DENKERS) for (const k of d.kernbegrippen) if (!CONCEPTEN.has(k)) fout.push(`${d.id} kernbegrip ${k}`)
    expect(fout).toEqual([])
  })

  it('families: begrip-familie, leden en uitspraken verwijzen naar wat bestaat', () => {
    const fout: string[] = []
    for (const b of BEGRIPPEN) if (b.familie && !FAMILIE_BY_ID.has(b.familie)) fout.push(`${b.id}: familie ${b.familie}`)
    for (const f of FAMILIES) {
      if (new Set(f.leden.map((l) => l.naam)).size !== f.leden.length) fout.push(`${f.id}: dubbele ledennaam`)
      for (const l of f.leden) {
        if (l.waarden.length !== f.dimensies.length) fout.push(`${f.id}/${l.naam}: ${l.waarden.length} waarden voor ${f.dimensies.length} dimensies`)
        if (l.begrip && !CONCEPTEN.has(l.begrip)) fout.push(`${f.id}/${l.naam}: begrip ${l.begrip}`)
      }
    }
    for (const u of UITSPRAKEN) {
      const sleutels = [...u.tekst.matchAll(/\{([^}]+)\}/g)].map((m) => m[1])
      if ([...sleutels].sort().join() !== Object.keys(u.plekken).sort().join()) fout.push(`${u.id}: plekken ${sleutels} ≠ ${Object.keys(u.plekken)}`)
      for (const [k, p] of Object.entries(u.plekken)) {
        const f = FAMILIE_BY_ID.get(p.familie)
        if (!f) {
          fout.push(`${u.id}.${k}: familie ${p.familie}`)
          continue
        }
        const leden = f.leden.map((l) => l.naam)
        if (!leden.includes(p.waarde)) fout.push(`${u.id}.${k}: waarde «${p.waarde}» is geen lid van ${p.familie}`)
        for (const o of p.ookJuist) if (!leden.includes(o)) fout.push(`${u.id}.${k}: ookJuist «${o}» is geen lid van ${p.familie}`)
      }
    }
    expect(fout).toEqual([])
  })

  it('geen dubbele id’s (per soort; een stroming deelt bewust haar id met het begrip)', () => {
    const dubbel = (ids: string[]) => ids.filter((x, i) => ids.indexOf(x) !== i)
    expect(dubbel(BEGRIPPEN.map((b) => b.id))).toEqual([])
    expect(dubbel([...STELLINGEN, ...ESSAYS, ...UITSPRAKEN].map((x) => x.id))).toEqual([])
    for (const lijst of [DENKERS, FAMILIES, ARGUMENTEN, EXPERIMENTEN, TOEPASSINGEN]) expect(dubbel(lijst.map((x) => x.id))).toEqual([])
    expect(dubbel(EXTRA_CONCEPTEN.map((c) => c.tag))).toEqual([])
    expect(dubbel(EXAMEN.vragen.map((v) => `${v.zitting}-${v.nr}`))).toEqual([])
    // stellingen, essays en uitspraken hebben het voorvoegsel van hun hoofdstuk
    for (const h of HOOFDSTUK_BANKEN) for (const x of [...h.stellingen, ...h.essays, ...h.uitspraken]) expect(x.id.startsWith(`${h.hoofdstuk.toLowerCase()}-`), x.id).toBe(true)
  })

  it('invulzinnen: precies één ___ en het antwoord (of een woord met dezelfde stam) staat er niet in', () => {
    const fout: string[] = []
    for (const b of BEGRIPPEN) {
      if (b.woorden !== b.begrip.trim().split(/\s+/).length) fout.push(`${b.id}: woorden ${b.woorden}`)
      for (const z of b.zinnen) {
        if ((z.tekst.match(/___/g) ?? []).length !== 1) fout.push(`${b.id}: geen of meer dan één gat: ${z.tekst}`)
        for (const a of [b.begrip, ...b.varianten]) {
          if (woordIn(z.tekst, a)) fout.push(`${b.id}: antwoord «${a}» staat in de zin`)
          for (const w of n(a).split(/[\s-]+/).filter((x) => x.length >= 6)) {
            const stam = w.slice(0, Math.max(5, w.length - 3))
            if ((STAM_UITZONDERINGEN[b.id] ?? []).includes(stam)) continue
            if (new RegExp(`(^|[^a-z])${stam}`).test(n(z.tekst))) fout.push(`${b.id}: stam «${stam}» in «${z.tekst}»`)
          }
        }
      }
      if (woordIn(b.omschrijving, b.begrip)) fout.push(`${b.id}: omschrijving noemt het begrip`)
    }
    expect(fout).toEqual([])
  })

  it('stellingen: fout = foutWoord één keer, correct + 3 afleiders verschillend; juist = 3 redenafleiders', () => {
    const fout: string[] = []
    for (const s of STELLINGEN) {
      if (s.juist) {
        if (s.redenAfleiders.length !== 3) fout.push(`${s.id}: redenAfleiders`)
        continue
      }
      if (s.tekst.split(s.foutWoord).length - 1 !== 1) fout.push(`${s.id}: «${s.foutWoord}» niet precies één keer`)
      const opties = [s.correct, ...s.correctAfleiders.map((a) => a.tekst)].map(normaliseer)
      if (new Set(opties).size !== 4) fout.push(`${s.id}: opties niet verschillend`)
      if (opties.includes(normaliseer(s.foutWoord))) fout.push(`${s.id}: het foute woord is ook een optie`)
    }
    expect(fout).toEqual([])
  })

  it('essays: gewichten samen = punten, bouwstenen in de volgorde kader → kern → besluit', () => {
    const volg = { kader: 0, kern: 1, besluit: 2 }
    for (const e of ESSAYS) {
      expect(e.bouwstenen.reduce((a, b) => a + b.gewicht, 0), e.id).toBeCloseTo(e.punten, 6)
      const r = e.bouwstenen.map((b) => volg[b.rol])
      expect(r, e.id).toEqual([...r].sort((a, b) => a - b))
    }
  })

  it('minima per hoofdstuk: ≥ 25 stellingen (beide soorten), ≥ 6 essays met elk van de drie soorten, ≥ 10 uitspraken', () => {
    for (const h of HOOFDSTUK_BANKEN) {
      expect(h.stellingen.length, h.hoofdstuk).toBeGreaterThanOrEqual(25)
      expect(h.stellingen.some((s) => s.juist) && h.stellingen.some((s) => !s.juist), h.hoofdstuk).toBe(true)
      expect(h.essays.length, h.hoofdstuk).toBeGreaterThanOrEqual(6)
      expect(new Set(h.essays.map((e) => e.soort)).size, h.hoofdstuk).toBe(3)
      expect(h.uitspraken.length, h.hoofdstuk).toBeGreaterThanOrEqual(10)
    }
    expect(HOOFDSTUK_BANKEN.map((h) => h.hoofdstuk)).toEqual(Array.from({ length: 11 }, (_, i) => `FI${i + 1}`))
  })

  it('voorbeeldexamen: 15 vragen, elk gekoppeld aan het item in de FI-bestanden', () => {
    expect(EXAMEN.vragen.map((v) => v.nr)).toEqual(Array.from({ length: 15 }, (_, i) => i + 1))
    for (const v of EXAMEN.vragen) {
      const x = examenItem(v)
      expect(x?.vorm, `${v.nr}`).toBe(v.vorm)
      if (x?.vorm === 'invul') expect([x.begrip.begrip, ...x.begrip.varianten].map(normaliseer)).toContain(normaliseer(v.antwoord ?? ''))
      if (x?.vorm === 'stelling' && v.juist !== undefined) expect(x.stelling.juist, `${v.nr}`).toBe(v.juist)
    }
  })
})

describe('filosofie: kaarten en opgaven', () => {
  it('kaart-id’s hebben de vaste vorm en zijn uniek; FSRS alleen op fi:concept', () => {
    expect(SPEC_BY_ID.size).toBe(ALLE_SPECS.length)
    for (const s of ALLE_SPECS) {
      expect(s.id).toMatch(/^fi:(beg|stel|ess|gen|ex|arg|exp|tp|concept):[a-z0-9-]+$/)
      expect(s.fsrs).toBe(s.kaart === 'concept')
    }
    expect(SPEC_BY_ID.has('fi:beg:falsifieerbaarheid')).toBe(true)
    expect(SPEC_BY_ID.has('fi:ex:vb2026-13')).toBe(true)
    expect(SPEC_BY_ID.has('fi:gen:stelling')).toBe(true)
    expect(SPEC_BY_ID.has('fi:concept:popper')).toBe(true)
  })

  it('elk item geeft een opgave; invul heeft één gat', () => {
    for (const it of ITEMS) {
      if (it.vorm === 'essay') continue // essays: eigen trainer (essay.test.ts)
      if (['trainer', 'argument', 'experiment', 'toepassing'].includes(it.vorm)) continue // fase 3b: vormen.ts (gen/trainers/trainers.test.ts)
      const o = maakOpgave(it, mulberry32(7))
      expect(o, it.sleutel).not.toBeNull()
      if (o?.soort === 'invul') expect(o.tekst.split('___').length, it.sleutel).toBe(2)
    }
  })

  it('omgekeerd: 4 verschillende omschrijvingen, precies één juist, geen afleider noemt het begrip', () => {
    for (const b of BEGRIPPEN) {
      const o = omgekeerdOpties(b, mulberry32(3))
      expect(o, b.id).toHaveLength(4)
      expect(o.filter((x) => x.juist), b.id).toHaveLength(1)
      expect(new Set(o.map((x) => normaliseer(x.tekst))).size, b.id).toBe(4)
      for (const x of o.filter((y) => !y.juist)) expect(normaliseer(x.tekst).includes(normaliseer(b.begrip)), b.id).toBe(false)
    }
  })

  it('stellingentrainer: het foute stuk is klikbaar, elk woord ervan telt', () => {
    for (const s of STELLINGEN.filter((x) => !x.juist)) {
      const r = foutBereik(s)
      expect(r, s.id).not.toBeNull()
      const geraakt = woordenVan(s.tekst).filter((w) => raak(w, r))
      expect(geraakt.length, s.id).toBeGreaterThanOrEqual(1)
      expect(geraakt.map((w) => w.tekst).join(' '), s.id).toContain(s.foutWoord.split(/\s+/)[0].replace(/[^\p{L}\p{N}'’-]/gu, ''))
    }
  })
})

describe('filosofie: stellingengenerator (300 seeds)', () => {
  it('heeft een generator over alles en per hoofdstuk', () => {
    expect(STELLING_GENERATOREN[0].id).toBe('fi:gen:stelling')
    expect(STELLING_GENERATOREN.length).toBeGreaterThanOrEqual(8)
  })
  for (const g of STELLING_GENERATOREN)
    it(`${g.id}: precies één juist, 4 verschillende opties, echt fout, niets verklapt`, () => {
      let juist = 0
      for (let seed = 1; seed <= 300; seed++) {
        const s = g.maak(mulberry32(seed), ((seed % 3) + 1) as 1 | 2 | 3)
        const u = UITSPRAKEN.find((x) => x.id === s.uitspraak)
        expect(u, `${g.id} seed ${seed}`).toBeDefined()
        if (s.juist) {
          juist++
          const opties = [s.reden, ...(s.redenAfleiders ?? []).map((a) => a.tekst)]
          expect(new Set(opties.map(normaliseer)).size, `seed ${seed}`).toBe(4)
          expect(s.foutWoord).toBeUndefined()
          // geen enkele redenoptie noemt een lid van de familie (anders zegt de optie bij welk lid ze hoort)
          const naam = /«(.+?)»/.exec(s.redenVraag ?? '')?.[1] ?? ''
          const fam = FAMILIES.find((f) => f.leden.some((l) => l.naam === naam))!
          for (const o of opties) for (const l of fam.leden) expect(woordIn(o, l.naam), `${seed}: «${o}» noemt ${l.naam}`).toBe(false)
          continue
        }
        const opties = [s.correct!, ...(s.correctAfleiders ?? []).map((a) => a.tekst)]
        expect(opties, `seed ${seed}`).toHaveLength(4)
        expect(new Set(opties.map(normaliseer)).size, `seed ${seed}`).toBe(4)
        expect(s.tekst.split(s.foutWoord!).length - 1, `seed ${seed}: ${s.tekst}`).toBe(1)
        // de verwisseling maakt de stelling echt fout: het ingevoegde lid is niet de waarde en staat niet in ookJuist
        const plek = Object.values(u!.plekken).find((p) => p.waarde === s.correct && s.tekst === vulIn(u!, { sleutel: Object.keys(u!.plekken).find((k) => u!.plekken[k] === p)!, door: s.foutWoord! }))!
        expect(plek, `seed ${seed}`).toBeDefined()
        const ingevoegd = normaliseer(s.foutWoord!)
        expect(ingevoegd).not.toBe(normaliseer(plek.waarde))
        expect(plek.ookJuist.map(normaliseer)).not.toContain(ingevoegd)
        for (const a of s.correctAfleiders ?? []) {
          expect(plek.ookJuist.map(normaliseer), `seed ${seed}`).not.toContain(normaliseer(a.tekst))
          expect(normaliseer(a.tekst)).not.toBe(ingevoegd)
        }
        // geen verklappende woorden: geen enkele optie staat al ergens in de stelling
        for (const o of opties) expect(woordIn(s.tekst, o), `seed ${seed}: «${o}» staat in «${s.tekst}»`).toBe(false)
      }
      if (g.juist.length && g.fout.length) expect(juist).toBeGreaterThan(60)
    })
})
