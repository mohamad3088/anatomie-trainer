import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../../lib/questions'
import { EXAMENVRAGEN } from './data/examen'
import { KIJKWIJZER, type Knoop } from './data/kijkwijzer'
import { MATRICES } from './data/matrices'
import { STRUCTUREN, STRUCTUUR } from './data/structuren'
import { TECHNIEK } from './data/techniek'
import { VOLGORDES } from './data/volgordes'
import { WEEFSEL, WEEFSELS } from './data/weefsels'
import { WERKZITTING } from './data/werkzitting'
import { STANDAARD_EXAMEN, bouwHistoExamen } from './examen'
import { GENERATOREN } from './gen'
import { PREPARAAT, PREPARATEN } from './gen/beeld'
import { FEITENGROEPEN } from './gen/tekst'
import { SECTIES } from './inhoud'
import { HISTO_SPECS, maakHistoVraag } from './kaarten'
import { PreparaatSchema, WeefselSchema, type HistoBeeld, type Moeilijkheid, type Opgave } from './types'

describe('histologie: gegevens', () => {
  it('preparaten zijn geldig en verwijzen naar bestaande weefsels, structuren en bestanden', () => {
    expect(new Set(PREPARATEN.map((p) => p.id)).size).toBe(PREPARATEN.length)
    for (const p of PREPARATEN) {
      PreparaatSchema.parse(p)
      expect(WEEFSEL.has(p.weefsel), `${p.id}: weefsel ${p.weefsel}`).toBe(true)
      expect(existsSync(`public/figs-histo/${p.bestand}`), p.bestand).toBe(true)
      for (const s of p.structuren) expect(STRUCTUUR.has(s.id), `${p.id}: structuur ${s.id}`).toBe(true)
    }
  })

  it('weefsels en structuren zijn uniek en hun verwijzingen kloppen', () => {
    expect(WEEFSEL.size).toBe(WEEFSELS.length)
    expect(STRUCTUUR.size).toBe(STRUCTUREN.length)
    for (const w of WEEFSELS) {
      WeefselSchema.parse(w)
      for (const l of w.lijktOp ?? []) expect(WEEFSEL.has(l), `${w.id} lijkt op ${l}`).toBe(true)
    }
    for (const s of STRUCTUREN) for (const v of s.verwar ?? []) expect(STRUCTUUR.has(v), `${s.id} verwar ${v}`).toBe(true)
  })

  it('elke sectieverwijzing bestaat in de samenvatting', () => {
    const lijst = [...WEEFSELS, ...STRUCTUREN, ...FEITENGROEPEN, ...MATRICES, ...VOLGORDES, ...TECHNIEK, ...EXAMENVRAGEN, ...GENERATOREN]
    for (const x of lijst) expect(SECTIES.has(x.sectie), `${x.id}: ${x.sectie}`).toBe(true)
  })

  it('feitengroepen en tabellen zijn volledig', () => {
    for (const g of FEITENGROEPEN) {
      expect(g.juist.length, g.id).toBeGreaterThanOrEqual(3)
      expect(g.fout.length, g.id).toBeGreaterThanOrEqual(3)
      const alle = [...g.juist, ...g.fout.map((f) => f[0])]
      expect(new Set(alle).size, g.id).toBe(alle.length)
    }
    for (const m of MATRICES) {
      for (const r of m.rijen) expect(r.waarden.length, `${m.id} ${r.label}`).toBe(m.items.length)
      for (const h of m.heeft ?? []) for (const i of h.items) expect(i).toBeLessThan(m.items.length)
    }
  })

  it('examenvragen: één juist antwoord, uitleg per foute optie, geldige foto', () => {
    expect(new Set(EXAMENVRAGEN.map((q) => q.id)).size).toBe(EXAMENVRAGEN.length)
    for (const q of EXAMENVRAGEN) {
      expect(q.opties.length, q.id).toBe(4)
      expect(q.opties.filter((o) => o.juist).length, q.id).toBe(1)
      expect(new Set(q.opties.map((o) => o.tekst)).size, q.id).toBe(4)
      for (const o of q.opties) if (!o.juist) expect(o.waarom, `${q.id}: ${o.tekst}`).toBeTruthy()
      if (q.foto) {
        const p = PREPARAAT.get(q.foto.prep)
        expect(p, `${q.id}: ${q.foto.prep}`).toBeTruthy()
        if (q.foto.structuur) expect(p!.structuren.some((s) => s.id === q.foto!.structuur), `${q.id}: ${q.foto.structuur}`).toBe(true)
      }
    }
  })

  it('werkzitting en kijkwijzer verwijzen naar bestaande beelden en weefsels', () => {
    expect(WERKZITTING.length).toBe(14)
    for (const w of WERKZITTING) {
      for (const f of w.fotos) expect(PREPARAAT.has(f), f).toBe(true)
      for (const t of w.taken) for (const s of t.structuren ?? []) expect(STRUCTUUR.has(s), `${w.nr}: ${s}`).toBe(true)
    }
    const loop = (k: Knoop) => k.takken.forEach((t) => {
      if (t.verder) loop(t.verder)
      else for (const id of t.weefsels!) expect(WEEFSEL.has(id), id).toBe(true)
    })
    loop(KIJKWIJZER)
  })
})

/** Alle pijlen en de volledige uitsnede liggen binnen het beeld. */
function beeldKlopt(b: HistoBeeld) {
  const [x, y, w, h] = b.uitsnede
  const e = 0.0015
  if (x < 0 || y < 0 || w <= 0.3 || h <= 0.3 || x + w > 1 + e || y + h > 1 + e) return `uitsnede ${b.uitsnede}`
  for (const m of b.markers ?? []) if (m.x < x - e || m.x > x + w + e || m.y < y - e || m.y > y + h + e) return `pijl buiten beeld (${m.x}, ${m.y}) in ${b.uitsnede}`
  return null
}

function controleer(o: Opgave, naam: string) {
  const teksten = o.opties.map((x) => x.tekst)
  if (o.opties.length !== 4) throw new Error(`${naam}: ${o.opties.length} opties: ${teksten.join(' / ')}`)
  if (o.opties.filter((x) => x.juist).length !== 1) throw new Error(`${naam}: niet precies één juist`)
  if (new Set(teksten).size !== 4) throw new Error(`${naam}: dubbele opties: ${teksten.join(' / ')}`)
  const alles = [o.vraag, o.sub ?? '', ...teksten, ...o.uitleg, ...o.opties.map((x) => x.waarom ?? '')].join(' ')
  if (/undefined|NaN|\[object/.test(alles)) throw new Error(`${naam}: ${alles}`)
  for (const b of o.beelden ?? []) {
    const fout = beeldKlopt(b)
    if (fout) throw new Error(`${naam} (${b.prep}): ${fout}`)
  }
}

describe('histologie: generatoren', () => {
  it('hebben unieke id’s', () => {
    expect(new Set(GENERATOREN.map((g) => g.id)).size).toBe(GENERATOREN.length)
  })

  it('geven telkens vier verschillende opties met één juiste', () => {
    for (const g of GENERATOREN) {
      for (let seed = 1; seed <= 500; seed++) controleer(g.maak(mulberry32(seed), ((seed % 3) + 1) as Moeilijkheid), `${g.id} seed ${seed}`)
    }
  }, 300_000)

  it('zijn deterministisch met dezelfde seed', () => {
    for (const g of GENERATOREN) expect(g.maak(mulberry32(7), 2)).toEqual(g.maak(mulberry32(7), 2))
  })

  it('alle kaarten leveren een vraag', () => {
    for (const s of HISTO_SPECS) {
      const v = maakHistoVraag(s, { rng: mulberry32(3) })!
      expect(v.kaartId).toBe(s.id)
      expect(v.opties!.length, s.id).toBe(4)
      expect(v.juisteIds!.length, s.id).toBe(1)
    }
  })

  it('het proefexamen telt 20 vragen, ongeveer de helft met foto', () => {
    for (let seed = 1; seed <= 25; seed++) {
      const v = bouwHistoExamen(STANDAARD_EXAMEN, mulberry32(seed))
      expect(v.length).toBe(20)
      expect(new Set(v.map((x) => x.kaartId)).size).toBe(20)
      const foto = v.filter((x) => x.histoBeelden).length
      expect(foto).toBeGreaterThanOrEqual(8)
      expect(foto).toBeLessThanOrEqual(12)
    }
  })
})
