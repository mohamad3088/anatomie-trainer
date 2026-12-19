// Het gedeelde geraamte van de trainers: register, contract en hulpjes. De generatoren zelf testen de
// trainer-bouwers in trainers/<naam>/<naam>.test.ts (testGenerator over ≥ 300 seeds).
import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { vakInfo } from '../../register'
import { SECTIES } from '../inhoud'
import { getal, leesGetal, mc, mcVast, mulberry32, nl } from './basis'
import { ALLE_GENERATOREN, GENERATOREN_PER_TRAINER } from './register'
import { testGenerator } from './testhulp'
import { TRAINERS } from './trainers'
import { binnenMarge, controleerGenerator, controleerOpgave, kaartId, TRAINER_NAMEN, type Generator, type Opgave } from './types'

const SECTIE = 'bl10-basisgrootheden-druk-debiet-weerstand'
const basis = { id: 'bl:gen:proef', trainer: 'rekenen', concept: 'proef', vraag: 'Vraag?', uitleg: 'Uitleg.', sectie: SECTIE, vaardigheid: 'rekenen', moeilijkheid: 1 } as const

describe('register', () => {
  it('kent precies de zeven trainers, elk met een map, een pagina en gegevens', () => {
    expect(Object.keys(GENERATOREN_PER_TRAINER).sort()).toEqual([...TRAINER_NAMEN].sort())
    expect(TRAINERS.map((t) => t.naam)).toEqual([...TRAINER_NAMEN])
    for (const t of TRAINERS) {
      expect(SECTIES.has(t.sectie), t.sectie).toBe(true)
      expect(t.pad).toBe(`/bloed/${t.naam}`)
      expect(fs.existsSync(path.join(__dirname, t.naam, 'Pagina.tsx')), t.naam).toBe(true)
    }
  })

  it('elke generator hoort bij zijn eigen trainer en heeft een unieke naam', () => {
    for (const [t, lijst] of Object.entries(GENERATOREN_PER_TRAINER)) for (const g of lijst) {
      expect(g.trainer, g.naam).toBe(t)
      expect(controleerGenerator(g), g.naam).toEqual([])
    }
    const namen = ALLE_GENERATOREN.map((g) => g.naam)
    expect(new Set(namen).size).toBe(namen.length)
  })

  it('elke trainer staat in het register (groep oefenen), met dezelfde titel', () => {
    const paginas = vakInfo('bloedsomloop').paginas
    for (const t of TRAINERS) expect(paginas.find((p) => p.to === t.pad), t.pad).toMatchObject({ label: t.titel, icon: t.icoon, groep: 'oefenen' })
  })

  it('elke route staat in App.tsx', () => {
    const app = fs.readFileSync(path.resolve(__dirname, '../../../App.tsx'), 'utf8')
    for (const t of TRAINERS) expect(app.includes(`path="${t.pad}"`), t.pad).toBe(true)
  })
})

describe('controleerOpgave', () => {
  it('aanvaardt een correcte opgave van elke vorm', () => {
    const goed: Opgave[] = [
      { ...basis, vorm: 'mc', opties: [{ tekst: 'a' }, { tekst: 'b', fout: 'f' }], juist: 0 },
      { ...basis, vorm: 'getal', juist: 10, marge: 0.03, fouten: [{ waarde: 20, fout: 'straal in plaats van diameter' }] },
      { ...basis, vorm: 'aanklik', doelen: [{ id: 'x', label: 'A' }, { id: 'y', label: 'B', fout: 'f' }], juist: 'x' },
      { ...basis, vorm: 'volgorde', items: [{ id: 'b', tekst: 'B' }, { id: 'a', tekst: 'A' }], juist: ['a', 'b'] },
      { ...basis, vorm: 'getal', juist: 1, marge: 0.03, stappen: [{ vorm: 'getal', juist: 2, marge: 0.03, vraag: 'Stap?', uitleg: 'U.', punten: 1 }] },
    ]
    for (const o of goed) expect(controleerOpgave(o)).toEqual([])
  })

  it('weigert fouten tegen het contract', () => {
    const fout = (o: Opgave) => expect(controleerOpgave(o).length).toBeGreaterThan(0)
    fout({ ...basis, vorm: 'mc', opties: [{ tekst: 'a' }, { tekst: 'A', fout: 'f' }], juist: 0 }) // dubbel
    fout({ ...basis, vorm: 'mc', opties: [{ tekst: 'a' }, { tekst: 'b' }], juist: 0 }) // foute optie zonder fout
    fout({ ...basis, vorm: 'mc', opties: [{ tekst: 'a' }, { tekst: 'b', fout: 'f' }], juist: 2 })
    fout({ ...basis, sectie: 'bestaat-niet', vorm: 'mc', opties: [{ tekst: 'a' }, { tekst: 'b', fout: 'f' }], juist: 0 })
    fout({ ...basis, uitleg: ' ', vorm: 'mc', opties: [{ tekst: 'a' }, { tekst: 'b', fout: 'f' }], juist: 0 })
    fout({ ...basis, id: 'bl:gen:Foute Naam', vorm: 'mc', opties: [{ tekst: 'a' }, { tekst: 'b', fout: 'f' }], juist: 0 })
    fout({ ...basis, vorm: 'getal', juist: 10, marge: 0.03, fouten: [{ waarde: 10.1, fout: 'te dicht' }] })
    fout({ ...basis, vorm: 'getal', juist: 10, marge: 0 })
    fout({ ...basis, vorm: 'aanklik', doelen: [{ id: 'x', label: 'A' }, { id: 'y', label: 'B' }], juist: 'z' })
    fout({ ...basis, vorm: 'volgorde', items: [{ id: 'a', tekst: 'A' }, { id: 'b', tekst: 'B' }], juist: ['a'] })
  })

  it('binnenMarge: relatief en absoluut', () => {
    expect(binnenMarge(103, { juist: 100, marge: 0.03 })).toBe(true)
    expect(binnenMarge(104, { juist: 100, marge: 0.03 })).toBe(false)
    expect(binnenMarge(0.4, { juist: 0, marge: 0.03, margeAbs: 0.5 })).toBe(true)
  })
})

describe('basis', () => {
  it('leesGetal en nl', () => {
    expect(leesGetal('3,5')).toBe(3.5)
    expect(leesGetal(' −2.25 ')).toBe(-2.25)
    expect(leesGetal('1e-3')).toBe(0.001)
    expect(leesGetal('abc')).toBeNull()
    expect(leesGetal('')).toBeNull()
    expect(nl(-1.5)).toBe('−1,5')
    expect(nl(2, 1, true)).toBe('2,0')
  })

  it('mc, mcVast en getal bouwen geldige antwoorden', () => {
    const a = mc('juist', [{ tekst: 'x', fout: 'f1' }, { tekst: 'JUIST', fout: 'dubbel' }, { tekst: 'y', fout: 'f2' }], mulberry32(1))
    expect(a.opties).toHaveLength(3)
    expect(a.opties[a.juist].tekst).toBe('juist')
    const v = mcVast(['stijgt', 'daalt', 'blijft gelijk'], 'daalt', { stijgt: 'omgekeerd' })
    expect(v.juist).toBe(1)
    expect(v.opties.every((o, i) => (i === v.juist) === !o.fout)).toBe(true)
    const g = getal(100, { fouten: [{ waarde: 101, fout: 'te dicht' }, { waarde: 200, fout: 'diameter' }, { waarde: 201, fout: 'dubbel' }] })
    expect(g.fouten?.map((f) => f.waarde)).toEqual([200])
  })

  it('testGenerator draait een voorbeeldgenerator', () => {
    const gen: Generator = {
      naam: 'proef', trainer: 'rekenen', concept: 'proef', titel: 'Proef', sectie: SECTIE,
      maak: (rng, m) => {
        const x = 1 + Math.floor(rng() * 9)
        return { ...basis, id: kaartId('proef'), moeilijkheid: m, vraag: `Hoeveel is ${x} × 2?`, ...getal(2 * x, { fouten: [{ waarde: x, fout: 'vergeten te vermenigvuldigen' }] }) }
      },
    }
    expect(testGenerator(gen, 20)).toHaveLength(60)
  })
})
