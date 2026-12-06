// Eigen grafieken: de curven worden berekend, de vraag volgt uit de parameters.

import { michaelis } from './reken'
import { fmt, geheel, kies, tekstOpties, type Generator, type Reeks } from './types'

export type Inhibitie = 'competitief' | 'niet-competitief' | 'oncompetitief'

/** Schijnbare Km en Vmax bij een omkeerbare inhibitor met factor alfa > 1. */
export function geremd(km: number, vmax: number, soort: Inhibitie, alfa: number) {
  if (soort === 'competitief') return { km: km * alfa, vmax }
  if (soort === 'niet-competitief') return { km, vmax: vmax / alfa }
  return { km: km / alfa, vmax: vmax / alfa }
}

const punten = (f: (x: number) => number, van: number, tot: number, n = 60): [number, number][] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const x = van + ((tot - van) * i) / n
    return [x, f(x)]
  })

const SOORTEN: Inhibitie[] = ['competitief', 'niet-competitief', 'oncompetitief']
const NAAM: Record<Inhibitie, string> = {
  competitief: 'competitieve inhibitie',
  'niet-competitief': 'zuiver niet-competitieve inhibitie',
  oncompetitief: 'oncompetitieve inhibitie',
}
const GEVOLG: Record<Inhibitie, string> = {
  competitief: 'schijnbare Km stijgt, Vmax blijft gelijk',
  'niet-competitief': 'Km blijft gelijk, Vmax daalt',
  oncompetitief: 'schijnbare Km én Vmax dalen',
}

const mmCurve: Generator = {
  id: 'graf-mm',
  titel: 'Michaelis-Menten-curven met inhibitor',
  vaardigheid: 'grafieken',
  sectie: 'h6-s9',
  maak: (rng) => {
    const soort = kies(rng, SOORTEN)
    const km = 2
    const vmax = 100
    const i = geremd(km, vmax, soort, 3)
    const reeksen: Reeks[] = [
      { naam: 'zonder remmer', punten: punten((s) => michaelis(vmax, km, s), 0, 20) },
      { naam: 'met remmer', punten: punten((s) => michaelis(i.vmax, i.km, s), 0, 20) },
    ]
    return {
      vraag: 'Welk type omkeerbare inhibitie toont deze grafiek?',
      opties: tekstOpties(NAAM[soort], [...SOORTEN.filter((x) => x !== soort).map((x) => NAAM[x]), 'Een verdubbeling van de enzymconcentratie']),
      uitleg: `Bij ${NAAM[soort]}: ${GEVOLG[soort]}.`,
      visual: { soort: 'grafiek', xLabel: '[S]', yLabel: 'v₀', reeksen },
    }
  },
}

const lbPlot: Generator = {
  id: 'graf-lb',
  titel: 'Lineweaver-Burk',
  vaardigheid: 'grafieken',
  sectie: 'h6-s9',
  maak: (rng) => {
    const km = kies(rng, [2, 4, 5])
    const vmax = kies(rng, [10, 20, 25, 50])
    const lijn = (k: number, v: number) => (x: number) => (k / v) * x + 1 / v
    const soort = kies(rng, SOORTEN)
    if (rng() < 0.6) {
      const i = geremd(km, vmax, soort, 2)
      const links = -1.2 / Math.min(km, i.km)
      const teken = (k: number, v: number): [number, number][] => punten(lijn(k, v), Math.max(links, -1 / k), 1, 2)
      return {
        vraag: 'Welk type omkeerbare inhibitie toont deze Lineweaver-Burk-grafiek?',
        opties: tekstOpties(NAAM[soort], [...SOORTEN.filter((x) => x !== soort).map((x) => NAAM[x]), 'Geen inhibitie, enkel minder substraat']),
        uitleg: `Y-snijpunt = 1/Vmax, x-snijpunt = −1/Km. Bij ${NAAM[soort]}: ${GEVOLG[soort]}${soort === 'oncompetitief' ? ' (evenwijdige rechten)' : ''}.`,
        visual: {
          soort: 'grafiek',
          xLabel: '1/[S]',
          yLabel: '1/v₀',
          reeksen: [
            { naam: 'zonder remmer', punten: teken(km, vmax) },
            { naam: 'met remmer', punten: teken(i.km, i.vmax) },
          ],
        },
      }
    }
    const t = (k: number, v: number) => `Km = ${fmt(k, k % 1 ? 2 : 0)} mM en Vmax = ${fmt(v, v % 1 ? 2 : 0)} µM/s`
    return {
      vraag: 'Lees Km en Vmax af uit deze Lineweaver-Burk-grafiek ([S] in mM, v₀ in µM/s).',
      opties: tekstOpties(t(km, vmax), [{ tekst: t(1 / km, 1 / vmax), hint: 'De snijpunten geven −1/Km en 1/Vmax: neem het omgekeerde.' }, { tekst: t(vmax, km), hint: 'Y-as hoort bij Vmax, x-as bij Km.' }, t(km * 2, vmax), t(km, vmax * 2)]),
      uitleg: `X-snijpunt −1/Km = ${fmt(-1 / km, 2)} → Km = ${km} mM. Y-snijpunt 1/Vmax = ${fmt(1 / vmax, 3)} → Vmax = ${vmax} µM/s.`,
      visual: {
        soort: 'grafiek',
        xLabel: '1/[S]',
        yLabel: '1/v₀',
        reeksen: [{ naam: 'enzym', punten: punten(lijn(km, vmax), -1 / km, 1, 2) }],
        xMarks: [{ x: -1 / km, tekst: fmt(-1 / km, 2) }],
        yMarks: [{ y: 1 / vmax, tekst: fmt(1 / vmax, 3) }],
      },
    }
  },
}

const sigmoid: Generator = {
  id: 'graf-sigmoid',
  titel: 'Allosterische curve van PFK-1',
  vaardigheid: 'grafieken',
  sectie: 'h9-s8',
  maak: (rng) => {
    const effector = kies(rng, [
      { naam: 'fructose-2,6-bisfosfaat', activeert: true },
      { naam: 'AMP', activeert: true },
      { naam: 'citraat', activeert: false },
      { naam: 'ATP in hoge concentratie (allosterische plaats)', activeert: false },
    ])
    const hill = (k: number) => (s: number) => (100 * s ** 3) / (k ** 3 + s ** 3)
    const metK = effector.activeert ? 2 : 8
    const aIsMet = rng() < 0.5
    const met = punten(hill(metK), 0, 14)
    const zonder = punten(hill(4.5), 0, 14)
    const juistLetter = aIsMet ? 'A' : 'B'
    return {
      vraag: `De grafiek toont de activiteit van fosfofructokinase-1 in functie van [fructose-6-fosfaat], met en zonder ${effector.naam}. Welke uitspraak klopt?`,
      opties: tekstOpties(`Curve ${juistLetter} is mét de effector`, [
        { tekst: `Curve ${juistLetter === 'A' ? 'B' : 'A'} is mét de effector`, hint: `${effector.naam} ${effector.activeert ? 'activeert' : 'remt'} PFK-1: de curve schuift naar ${effector.activeert ? 'links' : 'rechts'}.` },
        'De effector verandert ΔG van de reactie',
        'De curve is hyperbolisch, dus PFK-1 is niet allosterisch',
      ]),
      uitleg: `${effector.naam} ${effector.activeert ? 'activeert' : 'remt'} PFK-1: de sigmoïdale curve verschuift naar ${effector.activeert ? 'links (hogere activiteit bij dezelfde [F6P])' : 'rechts'}.`,
      visual: {
        soort: 'grafiek',
        xLabel: '[fructose-6-fosfaat]',
        yLabel: 'activiteit (%)',
        reeksen: [
          { naam: 'curve A', punten: aIsMet ? met : zonder },
          { naam: 'curve B', punten: aIsMet ? zonder : met },
        ],
      },
    }
  },
}

const dgGrafiek: Generator = {
  id: 'graf-dg',
  titel: 'ΔG′ in functie van [P]/[S]',
  vaardigheid: 'grafieken',
  sectie: 'h5-s7',
  maak: (rng) => {
    const e = kies(rng, [-3, -2, -1, 1, 2, 3])
    const dG0 = -1.36 * e
    const opt = (x: number) => `K′eq = 10^${fmt(x)}`
    const vraagK = rng() < 0.5
    const waarde = geheel(rng, -4, 4)
    const dG = dG0 + 1.36 * waarde
    const visual = {
      soort: 'grafiek' as const,
      xLabel: 'log ([P]/[S])',
      yLabel: 'ΔG′ (kcal/mol)',
      reeksen: [{ naam: 'reactie S ⇌ P', punten: punten((x) => dG0 + 1.36 * x, -4, 4, 2) }],
      xMarks: [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((x) => ({ x, tekst: fmt(x) })),
      yMarks: [{ y: 0, tekst: '0' }, { y: dG0, tekst: fmt(dG0, 2) }],
    }
    if (vraagK) {
      return {
        vraag: 'Wat is de evenwichtsconstante van deze reactie?',
        opties: tekstOpties(opt(e), [{ tekst: opt(-e), hint: 'Evenwicht ligt waar de rechte ΔG′ = 0 snijdt.' }, opt(0), opt(e > 0 ? e + 1 : e - 1)]),
        uitleg: `Evenwicht: ΔG′ = 0, bij log([P]/[S]) = ${fmt(e)}. Dus K′eq = 10^${fmt(e)}.`,
        visual,
      }
    }
    const richting = (x: number) => (x < -0.01 ? 'S → P (naar rechts)' : x > 0.01 ? 'P → S (naar links)' : 'geen netto reactie: evenwicht')
    return {
      vraag: `In welke richting verloopt de reactie spontaan als [P]/[S] = 10^${fmt(waarde)}?`,
      opties: tekstOpties(richting(dG), [richting(-1), richting(1), richting(0), 'Dat hangt alleen van de enzymconcentratie af']),
      uitleg: `ΔG′ = ${fmt(dG0, 2)} + 1,36 × ${fmt(waarde)} = ${fmt(dG, 2)} kcal/mol.`,
      visual,
    }
  },
}

export const GRAFIEK_GENERATOREN: Generator[] = [mmCurve, lbPlot, sigmoid, dgGrafiek]
