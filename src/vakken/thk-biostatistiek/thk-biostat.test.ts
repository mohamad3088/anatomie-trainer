import fs from 'node:fs'
import path from 'node:path'
import katex from 'katex'
import { describe, expect, it } from 'vitest'
import { ALLE_DELEN, FIGUREN, HOOFDSTUKKEN, LEES_SECTIES, SECTIES, eersteSectie, zoek } from './inhoud'
import { EXAMEN_BLOKKEN, EXAMEN_TOTAAL } from './examen'
import { dagenTot } from './opslag'
import { isThkBiostatExamen, isThkBiostatKaart, vakVan } from '../../lib/vakken'
import { vakVanRoute, vakInfo } from '../register'

describe('tandheelkunde – biostatistiek: samenvatting', () => {
  it('laadt H0–H13 en de drie slotdelen', () => {
    expect(HOOFDSTUKKEN.map((h) => h.id)).toEqual(Array.from({ length: 14 }, (_, i) => `TBS${i}`))
    expect(ALLE_DELEN.slice(14).map((h) => h.id)).toEqual(['TBSZ1', 'TBSZ2', 'TBSZ3'])
    expect(LEES_SECTIES.length).toBeGreaterThan(100)
  })
  it('heeft unieke sectie-id’s met het juiste voorvoegsel', () => {
    const ids = ALLE_DELEN.flatMap((h) => h.secties.map((s) => s.id))
    expect(new Set(ids).size).toBe(ids.length)
    expect(SECTIES.size).toBe(ids.length)
    for (const id of ids) expect(id).toMatch(/^tbsz?\d+-[a-z0-9-]+$/)
  })
  it('alle figuren bestaan in public/figs-thk-biostat', () => {
    expect(FIGUREN.length).toBe(22)
    for (const f of FIGUREN) expect(fs.existsSync(path.resolve('public/figs-thk-biostat', f)), f).toBe(true)
  })
  it('elke formule rendert met KaTeX zonder fout', () => {
    const formules = ALLE_DELEN.flatMap((h) => h.secties.flatMap((s) => s.blokken.filter((b) => b.t === 'formule')))
    expect(formules.length).toBeGreaterThan(30)
    for (const b of formules) expect(() => katex.renderToString(b.tekst, { throwOnError: true, displayMode: true }), b.tekst).not.toThrow()
  })
  it('zoekt in de samenvatting', () => {
    expect(zoek('PICO').length).toBeGreaterThan(0)
  })
})

describe('tandheelkunde – biostatistiek: examenkaart en scheiding', () => {
  it('de vier blokken tellen op tot 40 (18/9/7/6) en verwijzen naar bestaande hoofdstukken', () => {
    expect(EXAMEN_BLOKKEN.map((b) => b.vragen)).toEqual([18, 9, 7, 6])
    expect(EXAMEN_BLOKKEN.reduce((n, b) => n + b.vragen, 0)).toBe(EXAMEN_TOTAAL)
    for (const b of EXAMEN_BLOKKEN) for (const n of b.hoofdstukken) expect(eersteSectie(n), `H${n}`).toBeTruthy()
  })
  it('kaarten "tbs:" horen bij dit vak, "bs:" blijft geneeskunde-biostatistiek', () => {
    expect(isThkBiostatKaart('tbs:concept:x')).toBe(true)
    expect(vakVan('tbs:concept:x')).toBe('thk-biostatistiek')
    expect(vakVan('bs:concept:x')).toBe('biostatistiek')
    expect(isThkBiostatExamen({ config: { vak: 'thk-biostatistiek' } })).toBe(true)
    expect(isThkBiostatExamen({ config: { vak: 'biostatistiek' } })).toBe(false)
  })
  it('routes onder /thk/biostat horen bij dit vak, /biostat niet', () => {
    expect(vakVanRoute('/thk/biostat')).toBe('thk-biostatistiek')
    expect(vakVanRoute('/thk/biostat/lezen/tbs5-wat-is-statistiek')).toBe('thk-biostatistiek')
    expect(vakVanRoute('/biostat')).toBe('biostatistiek')
    expect(vakInfo('thk-biostatistiek').opleiding).toBe('tandheelkunde')
  })
  it('zonder examendatum geen aftelling', () => {
    expect(dagenTot('')).toBeNull()
    expect(dagenTot('2027-01-20', new Date(2027, 0, 10).getTime())).toBe(10)
  })
})
