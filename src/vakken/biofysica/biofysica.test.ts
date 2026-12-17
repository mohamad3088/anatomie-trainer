// Biofysica fase 1: de samenvatting is volledig, elke formule rendert met KaTeX, figuren bestaan, geen ruwe markdown.
import fs from 'node:fs'
import path from 'node:path'
import katex from 'katex'
import { describe, expect, it } from 'vitest'
import { vakVan } from '../../lib/vakken'
import { VAKKEN, groepeer, jaarLabel, kernPaginas, opleidingVan, vakVanRoute } from '../register'
import { ALLE_DELEN, FORMULES, HOOFDSTUKKEN, LETOPS, OEFENVRAGEN, SECTIES, fragmenten, sectieBijKop, splitsOefenvraag } from './inhoud'
import { STANDAARD_EXAMENDATUM, dagenTot } from './opslag'
import { ontleed } from './ui/Tekst'

const blokken = ALLE_DELEN.flatMap((h) => h.secties.flatMap((s) => s.blokken))

describe('samenvatting Biofysica', () => {
  it('heeft BF0–BF6 en de drie slotdelen', () => {
    expect(HOOFDSTUKKEN.map((h) => h.id)).toEqual(['BF0', 'BF1', 'BF2', 'BF3', 'BF4', 'BF5', 'BF6'])
    expect(ALLE_DELEN.slice(7).map((h) => h.id)).toEqual(['BFZ1', 'BFZ2', 'BFZ3'])
  })
  it('sectie-id’s zijn uniek en volgen bf<H>-<slug>', () => {
    const ids = ALLE_DELEN.flatMap((h) => h.secties.map((s) => s.id))
    expect(new Set(ids).size).toBe(ids.length)
    for (const h of ALLE_DELEN) for (const s of h.secties) expect(s.id).toMatch(new RegExp(`^${h.id.toLowerCase()}-[a-z0-9-]+$`))
  })
  it('elke formule rendert met KaTeX (throwOnError)', () => {
    expect(FORMULES.length).toBeGreaterThan(50)
    for (const f of FORMULES) expect(() => katex.renderToString(f.tex, { throwOnError: true, displayMode: true }), `${f.sectie}: ${f.tex}`).not.toThrow()
  })
  it('elke figuur staat in public/figs-biofys, met bron', () => {
    const figs = blokken.filter((b) => b.t === 'figuur')
    expect(figs.length).toBe(33)
    for (const b of figs) {
      expect(fs.existsSync(path.resolve('public/figs-biofys', b.bestand)), b.bestand).toBe(true)
      expect(b.bron).toMatch(/^Bron: /)
    }
    expect(fs.existsSync(path.resolve('public/figs-biofys/formularium.pdf'))).toBe(true)
  })
  it('geen ruwe markdown in de tekst en alle markeringen worden herkend', () => {
    for (const t of blokken.flatMap(fragmenten)) {
      expect(t, t.slice(0, 80)).not.toMatch(/\$|!\[|!!|```|^#{1,6} /)
      // na het ontleden blijft geen losse *(…)*-markering over
      const ruw = t.match(/\*\((?:les|dia|werkzitting|cursus|oud examen|aanvulling)\b[^)*]*\)\*/g) ?? []
      expect(ontleed(t).filter((s) => s.merk).length, t.slice(0, 80)).toBe(ruw.length)
    }
  })
  it('Let op-kaders zijn genummerd per hoofdstuk en sectieBijKop vindt een kop', () => {
    expect(LETOPS.size).toBe(30)
    for (const [k, v] of LETOPS) {
      expect(k).toMatch(/^BF\d-LO\d+$/)
      expect(SECTIES.has(v.sectie)).toBe(true)
    }
    expect(sectieBijKop(2, 'De hefboom')).toBe('bf2-hefboom')
    expect(sectieBijKop(2, 'bestaat niet')).toBeNull()
  })
  it('een oefenvraag splitst zonder iets te verliezen en verklapt het antwoord niet vooraf', () => {
    for (const s of OEFENVRAGEN.secties.filter((x) => x.groep)) {
      const { vraag, uitwerking } = splitsOefenvraag(s)
      const tekst = (b: typeof s.blokken) => b.flatMap(fragmenten).join(' ').replace(/\s+/g, '')
      expect(tekst(vraag) + tekst(uitwerking)).toBe(tekst(s.blokken))
      expect(tekst(vraag)).not.toMatch(/\*\*Antwoord/)
      if (/^[ABC]\d/.test(s.titel)) expect(uitwerking.length, s.id).toBeGreaterThan(0)
    }
  })
})

describe('instellingen en kaarten', () => {
  it('examendatum: standaard een schatting in januari 2027; dagenTot rekent in kalenderdagen', () => {
    expect(STANDAARD_EXAMENDATUM).toMatch(/^2027-01-\d\d$/)
    expect(dagenTot('2027-01-15', new Date(2027, 0, 14, 23, 0))).toBe(1)
    expect(dagenTot('2027-01-15', new Date(2027, 0, 20))).toBe(0)
    expect(dagenTot('')).toBeNull()
  })
  it('kaarten met bf: horen bij biofysica', () => {
    expect(vakVan('bf:gen:katrol')).toBe('biofysica')
    expect(vakVan('bs:gen:x')).toBe('biostatistiek')
  })
})

describe('registratie', () => {
  const bf = VAKKEN.find((v) => v.id === 'biofysica')!
  it('is een tandheelkundevak in de groep "Tandheelkunde · 1e bachelor"', () => {
    expect(opleidingVan(bf)).toBe('tandheelkunde')
    expect(jaarLabel(bf)).toBe('Tandheelkunde · 1e bachelor')
    expect(groepeer(VAKKEN, 'tandheelkunde').find((g) => g.vakken.includes(bf))?.label).toBe('Tandheelkunde · 1e bachelor')
  })
  it('routes onder /biofys; onderbalk zonder Oefenen tot er een oefenpagina is', () => {
    expect(vakVanRoute('/biofys')).toBe('biofysica')
    expect(vakVanRoute('/biofys/lezen/bf2-de-hefboom')).toBe('biofysica')
    expect(kernPaginas(bf).map((p) => p.label)).toEqual(['Start', 'Lezen', 'Oefenvragen (uitgewerkt)'])
  })
})
