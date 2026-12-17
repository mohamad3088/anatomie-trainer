import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../../lib/questions'
import { controleerAlgoritme, juistPad, oefVragen, vraagKolommen } from './oefeningen'
import type { Algoritme, Oefening } from './types'

const basis = { hoofdstuk: 18, kop: 'Ascites', sectie: 'sp18-ascites', uitleg: '', bron: '', teControleren: false }
const tabel: Oefening = { ...basis, id: 'sp-oef-h18-01', type: 'tabel', titel: 'SAAG × eiwit', kolommen: ['Oorzaak', 'SAAG', 'Eiwit'], rijen: [['Cirrose', '≥ 1,1', '< 2,5'], ['Budd-Chiari', '≥ 1,1', '≥ 2,5'], ['Nefrotisch syndroom', '< 1,1', '< 2,5'], ['Carcinomatose', '< 1,1', '≥ 2,5']] }

describe('matrixtrainer', () => {
  it('tabel: een matrix per kolom, elke rij heeft haar eigen cel als juist antwoord', () => {
    for (let s = 0; s < 300; s++) {
      const v = oefVragen(tabel, mulberry32(s))
      expect(v).toHaveLength(2)
      for (const q of v) {
        expect(q.vorm).toBe('matrix')
        for (const r of q.matrix!) {
          const rij = (tabel as Extract<Oefening, { type: 'tabel' }>).rijen.find((x) => x[0] === r.label)!
          expect(r.opties).toContain(r.juist)
          expect(rij).toContain(r.juist)
        }
      }
    }
  })
  it('kolommen met één waarde zijn geen vraag', () => {
    const t = { ...tabel, rijen: tabel.type === 'tabel' ? tabel.rijen.map((r) => [r[0], 'x', r[2]]) : [] } as Extract<Oefening, { type: 'tabel' }>
    expect(vraagKolommen(t)).toEqual([2])
  })
  it('koppel en volgorde', () => {
    const k: Oefening = { ...basis, id: 'sp-oef-h18-02', type: 'koppel', titel: 'k', paren: [{ links: 'a', rechts: '1' }, { links: 'b', rechts: '2' }, { links: 'c', rechts: '3' }] }
    const m = oefVragen(k, mulberry32(1))[0]
    expect(m.matrix!.map((r) => [r.label, r.juist]).sort()).toEqual([['a', '1'], ['b', '2'], ['c', '3']])
    const vo: Oefening = { ...basis, id: 'sp-oef-h18-03', type: 'volgorde', titel: 'v', items: ['een', 'twee', 'drie'] }
    expect(oefVragen(vo, mulberry32(1))[0].juisteVolgorde).toEqual(['een', 'twee', 'drie'])
  })
})

describe('beslisbomen', () => {
  const a: Algoritme = {
    id: 'test', titel: 't', hoofdstukken: [18], fiches: [], start: 's1', sectieIds: [], bron: '', teControleren: false,
    stappen: {
      s1: { situatie: 'x', vraag: '?', opties: [{ tekst: 'a', naar: 's2', juist: true, uitleg: '' }, { tekst: 'b', juist: false, uitleg: 'nee' }, { tekst: 'c', juist: false, uitleg: 'nee' }] },
      s2: { situatie: 'y', einde: true, conclusie: 'klaar' },
    },
  }
  it('een correcte boom geeft geen fouten en een pad tot het einde', () => {
    expect(controleerAlgoritme(a)).toEqual([])
    expect(juistPad(a)).toEqual(['s1', 's2'])
  })
  it('vindt onbereikbare stappen en twee juiste opties', () => {
    const b: Algoritme = { ...a, stappen: { ...a.stappen, s3: { situatie: '', einde: true, conclusie: 'z' }, s1: { ...a.stappen.s1, opties: a.stappen.s1.opties!.map((o) => ({ ...o, juist: true })) } } }
    const f = controleerAlgoritme(b)
    expect(f.some((x) => x.includes('niet bereikbaar'))).toBe(true)
    expect(f.some((x) => x.includes('3 juiste'))).toBe(true)
  })
})
