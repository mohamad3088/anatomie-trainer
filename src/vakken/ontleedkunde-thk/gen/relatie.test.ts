// De vraaggenerator: elke vraag is te maken, het juiste antwoord staat in de databank en elke afleider of vervalste
// juist/fout-stelling is ZEKER fout (ook niet waar via een tak, stam of onderdeel).
import { describe, expect, it } from 'vitest'
import { controleerAntwoord } from '../../../lib/check'
import { mulberry32 } from '../../../lib/questions'
import { isEntiteitId, namenVan } from '../databank'
import { IX, REL } from '../kaarten'
import { isWaar, kanWaarZijn } from '../waarheid'
import { afleiders, jfStelling, maakRelatieVraag, vormenVoor } from './relatie'

const SEEDS = [1, 2, 3]

describe('relatievragen', { timeout: 120_000 }, () => {
  it('heeft voor bijna elke kaart minstens één vorm', () => {
    const zonder = REL.filter((k) => vormenVoor(IX, k).length === 0)
    expect(zonder.length / REL.length).toBeLessThan(0.02)
  })

  it('maakt elke mogelijke vorm voor elke kaart', () => {
    for (const k of REL)
      for (const v of vormenVoor(IX, k))
        for (const seed of SEEDS) expect(maakRelatieVraag(IX, k, v, mulberry32(seed)), `${k.id} ${v}`).not.toBeNull()
  })

  it('afleiders zijn nooit waar en nooit een juist antwoord', () => {
    for (const k of REL)
      for (const seed of SEEDS)
        for (const x of afleiders(IX, k, 4, mulberry32(seed))) {
          expect(k.antwoorden, k.id).not.toContain(x)
          if (k.richting === 'v') expect(kanWaarZijn(IX, k.gegeven, k.relatie, x), `${k.id} → ${x}`).toBe(false)
          else expect(kanWaarZijn(IX, x, k.relatie, k.gegeven), `${x} → ${k.id}`).toBe(false)
        }
  })

  it('een vervalste juist/fout-stelling is echt fout, een echte staat in de databank', () => {
    let vals = 0
    for (const k of REL)
      for (const seed of [1, 2, 3, 4, 5, 6]) {
        const st = jfStelling(IX, k, mulberry32(seed))
        if (!st) continue
        if (st.waar) expect(isWaar(IX, st.s, k.relatie, st.o), `${k.id}: ${st.s} ${st.o}`).toBe(true)
        else {
          vals++
          expect(isWaar(IX, st.s, k.relatie, st.o)).toBe(false)
          if (k.relatie !== 'soort_zenuw') expect(kanWaarZijn(IX, st.s, k.relatie, st.o), `${k.id}: ${st.s} ${st.o}`).toBe(false)
        }
      }
    expect(vals).toBeGreaterThan(1000)
  })

  it('meerkeuze: precies één juiste optie, de andere zijn fout', () => {
    for (const k of REL.filter((x) => vormenVoor(IX, x).includes('mc') && x.relatie !== 'soort_zenuw'))
      for (const seed of SEEDS) {
        const v = maakRelatieVraag(IX, k, 'mc', mulberry32(seed))!
        expect(v.opties).toHaveLength(4)
        expect(new Set(v.opties!.map((o) => o.tekst)).size).toBe(4)
        expect(k.antwoorden).toContain(v.juisteIds![0])
        for (const o of v.opties!) if (o.id !== v.juisteIds![0]) expect(k.antwoorden, `${k.id} optie ${o.id}`).not.toContain(o.id)
      }
  })

  it('meervoudig juist/fout: de rijen kloppen met de databank', () => {
    for (const k of REL.filter((x) => vormenVoor(IX, x).includes('multi')))
      for (const seed of SEEDS) {
        const v = maakRelatieVraag(IX, k, 'multi', mulberry32(seed))
        if (!v) continue
        const namen = new Map(k.antwoorden.map((a) => [IX.db.entiteiten.get(a)?.naam ?? a, a]))
        for (const r of v.matrix!) expect(r.juist === 'Juist', `${k.id}: ${r.label}`).toBe(namen.has(r.label))
      }
  })

  it('open: de naam van het juiste antwoord (en elk synoniem) wordt aanvaard', () => {
    for (const k of REL.filter((x) => vormenVoor(IX, x).includes('open')).slice(0, 800)) {
      const v = maakRelatieVraag(IX, k, 'open', mulberry32(1))!
      const a = k.antwoorden[0]
      const namen = isEntiteitId(a) ? namenVan(IX.db.entiteiten.get(a)!) : [a]
      for (const n of namen) expect(controleerAntwoord(n, v.geaccepteerd!).oordeel, `${k.id}: ${n}`).toBe('juist')
    }
  })
})
