// Logische trainers (fase 3b) en de vormen argument, experiment en toepassing. Elke trainer over 300 seeds per
// moeilijkheid: precies één juist, 4 verschillende opties, elke foute optie met een waarom, de juiste optie staat niet
// letterlijk in de vraag, de bron-kop bestaat, en het juiste antwoord wordt hier ONAFHANKELIJK herberekend uit de
// definities (eigen tabellen, niet de regels van de trainers).
import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../../../../lib/questions'
import { ARGUMENTEN, ARGUMENT_BY_ID, CONCEPTEN, EXPERIMENTEN, TOEPASSINGEN, sectieVanBron } from '../../bank'
import { ITEMS, SPEC_BY_ID } from '../../kaarten'
import type { Moeilijkheid } from '../../types'
import { argumentOpgave, argumentVormen, experimentOpgave, experimentVormen, maakVorm, toepassingOpgave, type VormOpgave } from '../../vormen'
import type { TrainerOpgave } from './basis'
import { TRAINERS } from '.'

const norm = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
const juisteSleutel = (o: TrainerOpgave) => o.opties.find((x) => x.juist)!.sleutel
type C = Record<string, unknown>

// ---------------------------------------------------------------- onafhankelijke herberekening per trainer
const ZIEKTE_TABEL: Record<string, [boolean, boolean, boolean]> = {
  // "schade,disfunctie" → [normativisme, naturalisme, hybridisme] (H7: de tabel "wat staat centraal")
  'false,false': [false, false, false],
  'true,false': [true, false, false],
  'false,true': [false, true, false],
  'true,true': [true, true, true],
}
const POS = ['normativisme', 'naturalisme', 'hybridisme']
const DEONTISCH_VIERKANT: Record<string, string> = {
  'verplicht|verboden': 'contrair',
  'toelaatbaar|niet-vereist': 'subcontrair',
  'verplicht|niet-vereist': 'contradictoir',
  'toelaatbaar|verboden': 'contradictoir',
  'verplicht|toelaatbaar': 'subaltern',
  'verboden|niet-vereist': 'subaltern',
}
const rel = (a: string, b: string) => DEONTISCH_VIERKANT[`${a}|${b}`] ?? DEONTISCH_VIERKANT[`${b}|${a}`]
const BOVEN = new Set(['verplicht', 'verboden'])

const HERREKEN: Record<string, (c: C, o: TrainerOpgave) => string> = {
  'fi:gen:ziekte': (c, o) => {
    const t = ZIEKTE_TABEL[`${c.schade},${c.disfunctie}`]
    if (c.vraag === 'combo') return `n${+t[0]}-a${+t[1]}-h${+t[2]}`
    if (c.vraag === 'positie') {
      expect(t.filter(Boolean)).toHaveLength(1)
      return POS[t.indexOf(true)]
    }
    expect(o.vraag).toContain(String(c.welk))
    return String(c.welk)
  },
  'fi:gen:therapie': (c) => (c.doet === 'informeert' ? 'informatie' : c.ziek && c.doet === 'geneest' ? 'therapie' : 'verbetering'),
  'fi:gen:pervers': (c) => {
    if (c.vraag === 'combo') return `t${c.hetero ? 0 : 1}-n${c.niveau === 3 ? 0 : 1}`
    if (c.vraag === 'niveau') return String(c.niveau)
    if (c.vraag === 'oordeel') return String(c.oordeel)
    return `m${c.moreel ? 1 : 0}-n${c.nietMoreel ? 1 : 0}`
  },
  'fi:gen:popper': (c) => (c.vraag === 'falsifieerbaar' ? (c.falsifieerbaar ? 'ja' : 'nee') : c.vraag === 'term' ? String(c.term) : String(c.antwoord)),
  'fi:gen:hume': (c) => (!c.conjunctie ? 'conjunctie' : !c.prioriteit ? 'prioriteit' : !c.contiguiteit ? 'contiguiteit' : 'geen'),
  'fi:gen:deontisch': (c) => {
    const r = rel(String(c.a), String(c.b))
    if (c.vraag === 'relatie') return r
    const w = c.waar as boolean
    const u =
      r === 'contradictoir' ? (w ? 'onwaar' : 'waar') : r === 'contrair' ? (w ? 'onwaar' : 'onbepaald') : r === 'subcontrair' ? (w ? 'onbepaald' : 'waar') : BOVEN.has(String(c.a)) ? 'waar' : 'onbepaald'
    if (r === 'subaltern') expect(w, 'subaltern alleen vanuit "waar"').toBe(true)
    return `${u}|${r}`
  },
  'fi:gen:epicurus': (c) => {
    const e = ARGUMENT_BY_ID.get('epicurus-dood')!
    if (c.vraag === 'premisse') return `p${e.tegen[c.tegen as number].valtWeg}`
    const hits = e.tegen.map((t, i) => ({ t, i })).filter((x) => x.t.valtWeg === c.premisse)
    expect(hits).toHaveLength(1)
    return `t${hits[0].i}`
  },
}

describe('filosofie: logische trainers', () => {
  it('elke trainer heeft een herberekening, een geldige id, bestaande concepttags en een bestaande bron', () => {
    for (const t of TRAINERS) {
      expect(HERREKEN[t.id], t.id).toBeDefined()
      expect(t.id).toMatch(/^fi:gen:[a-z0-9-]+$/)
      expect(SPEC_BY_ID.get(t.id)?.kaart, t.id).toBe('gen')
      expect(sectieVanBron(t.bron), t.bron).not.toBeNull()
      for (const g of t.tags) expect(CONCEPTEN.has(g), `${t.id}: ${g}`).toBe(true)
    }
  })

  for (const t of TRAINERS)
    it(`${t.id}: 300 seeds × 3 moeilijkheden`, () => {
      const gezien = new Set<string>()
      for (const m of [1, 2, 3] as Moeilijkheid[])
        for (let seed = 1; seed <= 300; seed++) {
          const o = t.maak(mulberry32(seed * 31 + m), m)
          const w = `${t.id} m${m} seed ${seed}`
          expect(o.kaartId, w).toBe(t.id)
          expect(o.opties, w).toHaveLength(4)
          expect(o.opties.filter((x) => x.juist), w).toHaveLength(1)
          expect(new Set(o.opties.map((x) => norm(x.tekst))).size, w).toBe(4)
          expect(new Set(o.opties.map((x) => x.sleutel)).size, w).toBe(4)
          for (const x of o.opties) expect(x.waarom.trim().length, `${w}: waarom bij «${x.tekst}»`).toBeGreaterThan(5)
          const vraag = norm(`${o.situatie} ${o.vraag}`)
          const juist = o.opties.find((x) => x.juist)!
          expect(vraag.includes(norm(juist.tekst)), `${w}: «${juist.tekst}» staat in de vraag`).toBe(false)
          expect(sectieVanBron(o.bron), `${w}: ${o.bron}`).not.toBeNull()
          for (const g of o.tags) expect(CONCEPTEN.has(g), `${w}: tag ${g}`).toBe(true)
          expect(juisteSleutel(o), `${w}: ${o.situatie}`).toBe(HERREKEN[t.id](o.controle, o))
          gezien.add(`${o.situatie}|${o.vraag}`)
        }
      expect(gezien.size, `${t.id}: verschillende vragen`).toBeGreaterThanOrEqual(4) // Epicurus heeft er precies 4 (3 tegenargumenten + 1 premisse met één tegenargument)
    })
})

// ---------------------------------------------------------------- argumenten, experimenten, toepassing
function controleerKeuze(o: VormOpgave, w: string) {
  if (o.soort === 'keuze') {
    expect(o.opties.length, w).toBeGreaterThanOrEqual(o.vorm === 'toepassing' ? 2 : 4)
    expect(o.opties.length, w).toBeLessThanOrEqual(4)
    expect(o.opties.filter((x) => x.juist), w).toHaveLength(1)
    expect(new Set(o.opties.map((x) => norm(x.tekst))).size, w).toBe(o.opties.length)
    for (const x of o.opties.filter((y) => !y.juist)) expect(x.waarom.trim().length, w).toBeGreaterThan(3)
  } else if (o.soort === 'koppel') {
    expect(o.links.length, w).toBeGreaterThanOrEqual(2)
    for (const l of o.links) expect(o.doelen.some((d) => d.id === o.juist[l.id]), w).toBe(true)
    expect(new Set(o.links.map((l) => norm(l.tekst))).size, w).toBe(o.links.length)
  } else {
    expect(o.stappen.length, w).toBeGreaterThanOrEqual(3)
    expect(new Set(o.stappen).size, w).toBe(o.stappen.length)
    expect([...o.start].sort(), w).toEqual([...o.stappen].sort())
  }
  expect(sectieVanBron(o.bron), `${w}: ${o.bron}`).not.toBeNull()
}

describe('filosofie: argumenten, experimenten, toepassing', () => {
  it('elk argument: elke vorm over 20 seeds, precies één juist en verschillende opties', () => {
    for (const a of ARGUMENTEN)
      for (const v of argumentVormen(a))
        for (let s = 1; s <= 20; s++) {
          const o = argumentOpgave(a, v, mulberry32(s))
          controleerKeuze(o, `${a.id} ${v} ${s}`)
          if (o.soort === 'koppel') for (const l of o.links) expect(o.juist[l.id]).toBe(`p${a.tegen[Number(l.id.slice(1))].valtWeg}`)
          if (o.soort === 'keuze' && v === 'conclusie') expect(o.opties.find((x) => x.juist)!.tekst).toBe(a.conclusie)
        }
  })
  it('elk experiment: elke vorm over 20 seeds; "wie bedacht het" verklapt de naam niet', () => {
    for (const e of EXPERIMENTEN)
      for (const v of experimentVormen(e))
        for (let s = 1; s <= 20; s++) {
          const o = experimentOpgave(e, v, mulberry32(s))
          controleerKeuze(o, `${e.id} ${v} ${s}`)
          const j = o.opties.find((x) => x.juist)!.tekst
          expect(j).toBe(v === 'aantonen' ? e.wilAantonen : v === 'positie' ? e.tegenPositie : e.bedenker)
          if (v === 'bedenker') expect(norm(o.situatie).includes(norm(e.bedenker!.split(' ').at(-1)!)), e.id).toBe(false)
        }
  })
  it('toepassing: precies één juist, opties verschillend, label eigen vraag', () => {
    for (const t of TOEPASSINGEN) {
      const o = toepassingOpgave(t, mulberry32(1))
      controleerKeuze(o, t.id)
      expect(o.eigen).toBe(true)
    }
  })
  it('elk item van fase 3b geeft een opgave', () => {
    const vormen = ['trainer', 'argument', 'experiment', 'toepassing']
    const fase3b = ITEMS.filter((i) => vormen.includes(i.vorm))
    expect(fase3b.filter((i) => i.vorm === 'trainer')).toHaveLength(TRAINERS.length)
    expect(fase3b.filter((i) => i.vorm === 'toepassing')).toHaveLength(TOEPASSINGEN.length)
    for (const it of fase3b) {
      const o = maakVorm(it, mulberry32(5))
      expect(o, it.sleutel).not.toBeNull()
      expect(SPEC_BY_ID.has(it.kaartId), it.kaartId).toBe(true)
    }
  })
})
