// Rekenvragen die zonder rekenmachine kunnen (zoals op het examen): ronde getallen, en de afleiders zijn de
// klassieke vergissingen met hun naam erbij.
import { shuffle, type Rng } from '../../lib/questions'
import { geheel, kies, neem } from '../celbiologie/basis'
import type { Concept } from './concepten'
import type { Generator, Opgave, Tabel } from './types'

/** Nederlands getal, zonder overbodige nullen. */
export const getal = (x: number, d = 3) => {
  const s = String(Number(x.toFixed(d)))
  return s.replace('.', ',').replace('-', '−')
}
const tex = (s: string) => s.replace(/,/g, '{,}').replace(/−/g, '-')

type Kandidaat = { t: string; waarom: string }

/** Juiste antwoord plus drie verschillende afleiders; kandidaten die toevallig samenvallen met het juiste vallen weg. */
function opties(juist: string, fouten: Kandidaat[], rng: Rng, reserve: (i: number) => string): Opgave['opties'] {
  const gezien = new Set([juist])
  const uit: Kandidaat[] = []
  const voeg = (k: Kandidaat) => {
    if (uit.length >= 3 || gezien.has(k.t)) return
    gezien.add(k.t)
    uit.push(k)
  }
  fouten.forEach(voeg)
  for (let i = 1; uit.length < 3 && i < 30; i++) {
    voeg({ t: reserve(i), waarom: 'Reken de stappen na.' })
  }
  return shuffle([{ tekst: juist, juist: true }, ...uit.map((k) => ({ tekst: k.t, waarom: k.waarom }))], rng)
}

// ---------- betrouwbaarheidsinterval ----------
export function biGemiddelde(rng: Rng): Opgave {
  const n = kies([25, 100, 400], rng)
  const wortel = Math.sqrt(n)
  const se = kies([0.5, 1, 1.5, 2, 2.5, 3], rng)
  const s = se * wortel
  const gem = geheel(12, 28, rng) * 5
  const z = 1.96
  const bi = (h: number) => `[${getal(gem - h, 2)} ; ${getal(gem + h, 2)}]`
  return {
    vraag: `In een aselecte steekproef van n = ${n} personen is de gemiddelde systolische bloeddruk ${gem} mmHg, met standaarddeviatie ${getal(s)} mmHg. Wat is het 95 %-betrouwbaarheidsinterval voor het populatiegemiddelde?`,
    opties: opties(
      bi(z * se),
      [
        { t: bi(z * s), waarom: 'Je gebruikte de standaarddeviatie in plaats van de standaardfout s/√n. Dit is ongeveer het interval voor individuen.' },
        { t: bi(se), waarom: 'Dit is ± 1 standaardfout (ongeveer 68 %), niet ± 1,96.' },
        { t: bi(z * (s / n)), waarom: 'Je deelde door n in plaats van door √n.' },
      ],
      rng,
      (i) => bi(z * se * (i + 1)),
    ),
    uitleg: [`Standaardfout = ${getal(s)} / √${n} = ${getal(se)}. Interval: ${gem} ± 1,96 × ${getal(se)} = ${bi(z * se)} (hoofdrekenen mag met 2: ongeveer ${bi(2 * se)}).`],
    formule: tex(`\\bar{x} \\pm 1{,}96\\cdot\\frac{s}{\\sqrt{n}} = ${gem} \\pm 1,96\\cdot\\frac{${getal(s)}}{\\sqrt{${n}}}`),
  }
}

export function seViervoud(rng: Rng): Opgave {
  const [k, factor] = kies([[4, 2], [9, 3], [16, 4]] as const, rng)
  const se = factor * kies([1, 2, 3, 5], rng)
  return {
    vraag: `De standaardfout van een gemiddelde is ${se}. Je maakt de steekproef ${k} keer zo groot (zelfde populatie). Welke standaardfout verwacht je?`,
    opties: opties(
      getal(se / factor),
      [
        { t: getal(se / k), waarom: `De standaardfout daalt met √n, niet met n: delen door √${k} = ${factor}.` },
        { t: getal(se), waarom: 'De standaardfout hangt wél af van n (de standaarddeviatie niet).' },
        { t: getal(se * factor), waarom: 'Een grotere steekproef maakt de schatting preciezer: de standaardfout wordt kleiner.' },
      ],
      rng,
      (i) => getal(se / factor + i),
    ),
    uitleg: [`SE = σ/√n. ${k} keer zoveel personen: delen door √${k} = ${factor}, dus ${se} / ${factor} = ${getal(se / factor)}.`],
    formule: 'SE=\\sigma/\\sqrt{n}',
  }
}

export function biHelling(rng: Rng): Opgave {
  const se = kies([0.05, 0.1, 0.2, 0.25, 0.5], rng)
  const b = Math.round(se * kies([-6, -4, -3, 3, 4, 6, 1, -1], rng) * 100) / 100
  const bi = (h: number) => `[${getal(b - h)} ; ${getal(b + h)}]`
  const nul = Math.abs(b) < 2 * se
  return {
    vraag: `In een lineaire regressie is B = ${getal(b)} met standaardfout ${getal(se)} (grote steekproef). Wat is ongeveer het 95 %-betrouwbaarheidsinterval voor de helling?`,
    opties: opties(
      bi(2 * se),
      [
        { t: bi(se), waarom: 'Je nam ± 1 standaardfout; voor 95 % is het ongeveer ± 2.' },
        { t: bi(4 * se), waarom: 'Je telde de breedte dubbel: de grenzen liggen op 2 standaardfouten van B.' },
        { t: `[0 ; ${getal(2 * b)}]`, waarom: 'Het interval ligt rond B met een breedte die door de standaardfout bepaald wordt, niet door B.' },
      ],
      rng,
      (i) => bi((2 + i) * se),
    ),
    uitleg: [`B ± 2 × SE = ${getal(b)} ± ${getal(2 * se)} = ${bi(2 * se)}.`, nul ? 'Het interval bevat 0: niet significant op 5 %.' : 'Het interval bevat 0 niet: significant op 5 %.'],
    formule: 'B \\pm 2\\cdot SE(B)',
  }
}

// ---------- kruistabellen ----------
export function dfTabel(rng: Rng): Opgave {
  const r = geheel(2, 5, rng)
  const k = geheel(3, 6, rng)
  const juist = (r - 1) * (k - 1)
  return {
    vraag: `Een kruistabel heeft ${r} rijen en ${k} kolommen. Hoeveel vrijheidsgraden heeft de χ²-toets?`,
    opties: opties(
      String(juist),
      [
        { t: String(r * k - 1), waarom: 'R × K − 1 is niet de formule; de rij- en kolomtotalen liggen vast: (R − 1)(K − 1).' },
        { t: String(r * k), waarom: 'Dat is het aantal cellen.' },
        { t: String((r - 1) + (k - 1)), waarom: 'Je telde de twee op in plaats van ze te vermenigvuldigen.' },
      ],
      rng,
      (i) => String(juist + i),
    ),
    uitleg: [`df = (${r} − 1) × (${k} − 1) = ${juist}.`],
    formule: 'df=(R-1)(K-1)',
  }
}

/** 2 × 2-tabel met gehele verwachte aantallen. */
function tabel22(rng: Rng) {
  for (;;) {
    const r1 = kies([40, 50, 60, 80, 100], rng)
    const r2 = kies([40, 50, 60, 100, 120], rng)
    const k1 = kies([20, 30, 40, 60, 80], rng)
    const n = r1 + r2
    const e = (r1 * k1) / n
    if (!Number.isInteger(e) || k1 >= n) continue
    const a = e + kies([-10, -8, -5, 5, 8, 10], rng)
    if (a < 1 || k1 - a < 1 || r1 - a < 1 || r2 - (k1 - a) < 1) continue
    return { r1, r2, k1, n, e, a }
  }
}
const kruis = (t: ReturnType<typeof tabel22>): Tabel => ({
  titel: 'Waargenomen aantallen',
  kop: ['', 'ziek', 'niet ziek', 'totaal'],
  rijen: [
    ['blootgesteld', String(t.a), String(t.r1 - t.a), String(t.r1)],
    ['niet blootgesteld', String(t.k1 - t.a), String(t.r2 - (t.k1 - t.a)), String(t.r2)],
    ['totaal', String(t.k1), String(t.n - t.k1), String(t.n)],
  ],
})

export function verwachtAantal(rng: Rng): Opgave {
  const t = tabel22(rng)
  return {
    vraag: 'Wat is onder H₀ (geen verband) het verwachte aantal in de cel "blootgesteld en ziek"?',
    opties: opties(
      getal(t.e),
      [
        { t: getal(t.a), waarom: 'Dat is het waargenomen aantal.' },
        { t: getal((t.r1 * t.r2) / t.n), waarom: 'Je vermenigvuldigde de twee rijtotalen; neem rijtotaal × kolomtotaal.' },
        { t: getal(t.n / 4), waarom: 'Onder H₀ verdeel je niet gelijk over de 4 cellen: je houdt de rij- en kolomtotalen vast.' },
        { t: getal(t.k1 / 2), waarom: 'Dat geldt alleen als beide rijen even groot zijn.' },
      ],
      rng,
      (i) => getal(t.e + 2 * i),
    ),
    uitleg: [`E = rijtotaal × kolomtotaal / N = ${t.r1} × ${t.k1} / ${t.n} = ${getal(t.e)}.`],
    formule: tex(`E=\\frac{${t.r1}\\cdot ${t.k1}}{${t.n}}=${getal(t.e)}`),
    visual: { tabellen: [kruis(t)] },
  }
}

export function chiBijdrage(rng: Rng): Opgave {
  const e = kies([10, 20, 25, 50, 100], rng)
  const stap = kies([2, 4, 5, 10], rng)
  // het waargenomen aantal blijft positief
  const d = stap < e && rng() < 0.5 ? -stap : stap
  const o = e + d
  const juist = (d * d) / e
  return {
    vraag: `Een cel heeft waargenomen aantal ${o} en verwacht aantal ${e}. Wat is de bijdrage van deze cel aan de χ²-statistiek?`,
    opties: opties(
      getal(juist),
      [
        { t: getal(Math.abs(d) / e), waarom: 'Je kwadrateerde het verschil niet.' },
        { t: getal((d * d) / o), waarom: 'Je deelt door het verwachte aantal, niet door het waargenomene.' },
        { t: getal(d * d), waarom: 'Je vergat te delen door het verwachte aantal.' },
        { t: getal(d / e), waarom: 'Het verschil wordt gekwadrateerd; een bijdrage is nooit negatief.' },
      ],
      rng,
      (i) => getal(juist + i),
    ),
    uitleg: [`(O − E)² / E = (${o} − ${e})² / ${e} = ${d * d} / ${e} = ${getal(juist)}.`],
    formule: tex(`\\frac{(O-E)^2}{E}=\\frac{(${o}-${e})^2}{${e}}`),
  }
}

export function oddsRatio(rng: Rng): Opgave {
  // odds in beide groepen als eenvoudige breuken
  const b = kies([10, 20, 30, 40], rng)
  const d = kies([20, 30, 40, 50, 60], rng)
  const odds2 = kies([0.25, 0.5, 1], rng)
  const or = kies([2, 3, 4, 6], rng)
  const a = b * odds2 * or
  const c = d * odds2
  if (!Number.isInteger(a) || !Number.isInteger(c)) return oddsRatio(rng)
  const rr = a / (a + b) / (c / (c + d))
  return {
    vraag: 'Wat is de odds ratio voor ziekte bij blootgestelden tegenover niet-blootgestelden?',
    opties: opties(
      getal(or),
      [
        { t: getal(rr, 2), waarom: 'Dat is het relatieve risico (verhouding van kansen), niet van odds.' },
        { t: getal(1 / or, 2), waarom: 'Je draaide de verhouding om: de gevraagde groep hoort in de teller.' },
        { t: getal(a / c, 2), waarom: 'Je vergeleek alleen de aantallen zieken; een odds is ziek / niet ziek binnen de groep.' },
        { t: getal(a / b, 2), waarom: 'Dat is de odds in de blootgestelde groep alleen.' },
      ],
      rng,
      (i) => getal(or + i),
    ),
    uitleg: [`Odds blootgesteld = ${a}/${b} = ${getal(a / b)}; odds niet-blootgesteld = ${c}/${d} = ${getal(c / d)}. OR = ${getal(or)} = (a·d)/(b·c).`],
    formule: tex(`OR=\\frac{a\\cdot d}{b\\cdot c}=\\frac{${a}\\cdot ${d}}{${b}\\cdot ${c}}=${getal(or)}`),
    visual: { tabellen: [{ titel: 'Waargenomen aantallen', kop: ['', 'ziek', 'niet ziek'], rijen: [['blootgesteld', String(a), String(b)], ['niet blootgesteld', String(c), String(d)]] }] },
  }
}

export function kansOdds(rng: Rng): Opgave {
  const p = kies([0.2, 0.25, 0.5, 0.75, 0.8, 0.9], rng)
  const odds = p / (1 - p)
  const naarOdds = rng() < 0.5
  if (naarOdds)
    return {
      vraag: `De kans op een gebeurtenis is ${getal(p)}. Wat is de odds?`,
      opties: opties(
        getal(odds, 2),
        [
          { t: getal(p), waarom: 'Odds is niet hetzelfde als kans: p / (1 − p).' },
          { t: getal((1 - p) / p, 2), waarom: 'Dat is de odds op de gebeurtenis NIET.' },
          { t: getal(p / (1 + p), 2), waarom: 'Zo reken je van odds naar kans, niet omgekeerd.' },
        ],
        rng,
        (i) => getal(odds + i, 2),
      ),
      uitleg: [`Odds = p / (1 − p) = ${getal(p)} / ${getal(1 - p)} = ${getal(odds, 2)}.`],
      formule: 'odds=\\frac{p}{1-p}',
    }
  return {
    vraag: `De odds op een gebeurtenis is ${getal(odds, 2)}. Wat is de kans?`,
    opties: opties(
      getal(p),
      [
        { t: getal(odds, 2), waarom: 'Een kans is niet gelijk aan de odds en kan nooit boven 1 liggen.' },
        { t: getal(1 - p), waarom: 'Dat is de kans dat de gebeurtenis niet optreedt.' },
        { t: getal(1 / odds, 2), waarom: 'Je nam gewoon het omgekeerde.' },
      ],
      rng,
      (i) => getal(p / (i + 1), 2),
    ),
    uitleg: [`p = odds / (1 + odds) = ${getal(odds, 2)} / ${getal(1 + odds, 2)} = ${getal(p)}.`],
    formule: 'p=\\frac{odds}{1+odds}',
  }
}

// ---------- Kaplan-Meier ----------
export function kaplanMeier(rng: Rng): Opgave {
  // n at risk en aantal gebeurtenissen zo dat de factoren mooie breuken zijn
  const [n1, d1, c1, n2, d2] = kies(
    [
      [10, 2, 2, 6, 3], [10, 1, 3, 6, 2], [20, 5, 3, 12, 3], [20, 4, 6, 10, 2], [8, 2, 1, 5, 1], [12, 3, 3, 6, 3], [25, 5, 4, 16, 4], [15, 3, 2, 10, 5],
    ] as const,
    rng,
  )
  const t1 = geheel(5, 15, rng)
  const tc = t1 + geheel(3, 8, rng)
  const t2 = tc + geheel(3, 8, rng)
  const t = t2 + geheel(2, 6, rng)
  const s = (1 - d1 / n1) * (1 - d2 / n2)
  const zonderCensuur = (1 - d1 / n1) * (1 - d2 / (n1 - d1))
  return {
    vraag: `Wat is de Kaplan-Meier-schatting van de overlevingskans na ${t} maanden, S(${t})?`,
    opties: opties(
      getal(s, 3),
      [
        { t: getal((n1 - d1 - d2) / n1, 3), waarom: 'Je deelde het aantal overlevers door het startaantal en negeerde de censurering.' },
        { t: getal(1 - d2 / n2, 3), waarom: 'Dat is enkel de factor van het laatste tijdstip; vermenigvuldig met de vorige.' },
        { t: getal(zonderCensuur, 3), waarom: 'Je vergat de gecensureerden uit het aantal "at risk" te halen.' },
        { t: getal(1 - d1 / n1 + (1 - d2 / n2) - 1, 3), waarom: 'De factoren worden vermenigvuldigd, niet opgeteld.' },
      ],
      rng,
      (i) => getal(Math.max(0.05, s - 0.1 * i), 3),
    ),
    uitleg: [`Op ${t1}: factor 1 − ${d1}/${n1} = ${getal(1 - d1 / n1, 3)}. De ${c1} gecensureerden verlagen alleen het aantal at risk (${n1} − ${d1} − ${c1} = ${n2}). Op ${t2}: factor 1 − ${d2}/${n2} = ${getal(1 - d2 / n2, 3)}. Product: ${getal(s, 3)}; tussen ${t2} en ${t} verandert er niets.`],
    formule: tex(`S(${t})=\\left(1-\\frac{${d1}}{${n1}}\\right)\\left(1-\\frac{${d2}}{${n2}}\\right)=${getal(s, 3)}`),
    visual: {
      tabellen: [
        {
          titel: `Opvolging van ${n1} patiënten`,
          kop: ['tijd (maanden)', 'wat gebeurt er', 'aantal'],
          rijen: [[String(t1), 'gebeurtenis', String(d1)], [String(tc), 'gecensureerd', String(c1)], [String(t2), 'gebeurtenis', String(d2)]],
        },
      ],
    },
  }
}

// ---------- ICC ----------
export function iccRekenen(rng: Rng): Opgave {
  const [t, r] = kies([[10, 90], [20, 80], [30, 70], [40, 60], [60, 40], [70, 30], [75, 25], [80, 20], [25, 75], [30, 10], [10, 30], [45, 15]] as const, rng)
  const icc = t / (t + r)
  return {
    vraag: `In een random-intercept-model is de variantie van het intercept ${t} en de residuele variantie ${r}. Hoe groot is de intraclass-correlatie?`,
    opties: opties(
      getal(icc, 2),
      [
        { t: getal(r / (t + r), 2), waarom: 'Je zette de residuele variantie in de teller: dat is het deel binnen personen.' },
        { t: getal(t / r, 2), waarom: 'De noemer is de totale variantie (beide samen).' },
        { t: getal(Math.sqrt(icc), 2), waarom: 'Er komt geen wortel bij: de ICC is een verhouding van varianties.' },
        { t: getal(t / 100, 2), waarom: 'Deel door de totale variantie, niet door 100.' },
      ],
      rng,
      (i) => getal(Math.abs(icc - 0.1 * i), 2),
    ),
    uitleg: [`ICC = ${t} / (${t} + ${r}) = ${getal(icc, 2)}.`],
    formule: tex(`ICC=\\frac{\\sigma^2_{tussen}}{\\sigma^2_{tussen}+\\sigma^2_{res}}=\\frac{${t}}{${t}+${r}}`),
  }
}

// ---------- meervoudig toetsen ----------
export function alfaSter(rng: Rng): Opgave {
  const k = kies([2, 3, 5, 10, 20], rng)
  const a = 1 - 0.95 ** k
  const pct = (x: number) => `${getal(Math.min(100, x * 100), 0)} %`
  return {
    vraag: `Je voert ${k} onafhankelijke toetsen uit, elk op α = 0,05, en alle nulhypothesen zijn waar. Hoe groot is de kans op minstens één vals-positief resultaat?`,
    opties: opties(
      `ongeveer ${pct(a)}`,
      [
        { t: 'ongeveer 5 %', waarom: 'Dat is de kans per toets; over alle toetsen samen is ze groter.' },
        { t: `ongeveer ${pct(0.05 * k)}`, waarom: 'k × 0,05 is enkel een bovengrens (Bonferroni); de kans is 1 − 0,95^k.' },
        { t: `ongeveer ${pct(0.95 ** k)}`, waarom: 'Dat is de kans dat er GEEN enkele vals-positief is.' },
        { t: `ongeveer ${pct(0.05 ** k)}`, waarom: 'Dat is de kans dat ALLE toetsen vals-positief zijn.' },
      ],
      rng,
      (i) => `ongeveer ${pct(a + 0.11 * i)}`,
    ),
    uitleg: [`α* = 1 − (1 − 0,05)^k = 1 − 0,95^${k} ≈ ${pct(a)}. Uit het hoofd: bij kleine k iets onder k × 5 %.`, ...(k >= 10 ? ['Bij veel toetsen wordt minstens één "vondst" door toeval heel waarschijnlijk.'] : [])],
    formule: `\\alpha^*=1-0{,}95^{${k}}`,
  }
}

export function bonferroni(rng: Rng): Opgave {
  const k = kies([4, 5, 10, 25, 50], rng)
  const juist = 0.05 / k
  return {
    vraag: `Je test ${k} eindpunten en wil de globale type I-fout op 0,05 houden met de Bonferroni-correctie. Welk significantieniveau gebruik je per toets?`,
    opties: opties(
      getal(juist, 4),
      [
        { t: getal(0.05 * k, 4), waarom: 'Je vermenigvuldigde in plaats van te delen: per toets moet je strenger zijn.' },
        { t: '0,05', waarom: 'Zonder correctie loopt de globale type I-fout op.' },
        { t: getal(1 / k, 4), waarom: 'Deel α = 0,05 door het aantal toetsen.' },
      ],
      rng,
      (i) => getal(juist / (i + 1), 4),
    ),
    uitleg: [`α per toets = 0,05 / ${k} = ${getal(juist, 4)}. Gelijkwaardig: elke p-waarde × ${k} en vergelijken met 0,05.`],
    formule: `\\alpha_{per\\ toets}=0{,}05/${k}`,
  }
}

// ---------- randomisatie ----------
export function blokRandomisatie(rng: Rng): Opgave {
  const blok = kies([4, 6, 8], rng)
  const max = blok / 2
  const n = blok * geheel(3, 8, rng) + max
  return {
    vraag: `Je randomiseert 1:1 over twee groepen met blokken van ${blok}. De inclusie stopt na ${n} patiënten. Wat is het grootst mogelijke verschil in aantal tussen de twee groepen?`,
    opties: opties(
      String(max),
      [
        { t: '0', waarom: `Na elk vol blok is het verschil 0, maar ${n} eindigt midden in een blok.` },
        { t: String(blok), waarom: 'Binnen een blok krijgt elke groep er hoogstens de helft: het verschil is maximaal de halve blokgrootte.' },
        { t: '1', waarom: 'Dat zou alleen gelden bij blokken van 2.' },
        { t: String(Math.round(Math.sqrt(n))), waarom: 'Zo groot kan het verschil zijn bij enkelvoudige randomisatie, niet bij blokken.' },
      ],
      rng,
      (i) => String(max + i + 1),
    ),
    uitleg: [`Binnen het laatste blok kunnen de eerste ${max} patiënten allemaal in dezelfde groep komen: maximaal verschil = blokgrootte / 2 = ${max}.`],
  }
}

export function simpelRandom(rng: Rng): Opgave {
  const n = kies([100, 400, 900], rng)
  const sd = Math.sqrt(n * 0.25)
  return {
    vraag: `Bij enkelvoudige (ongerestricteerde) randomisatie van ${n} patiënten met kans ½: wat is ongeveer de standaarddeviatie van het aantal patiënten in groep A?`,
    opties: opties(
      String(sd),
      [
        { t: String(n / 4), waarom: 'Dat is de variantie n·p·(1 − p); neem de wortel.' },
        { t: String(n / 2), waarom: 'Dat is het verwachte aantal, niet de spreiding.' },
        { t: '0', waarom: 'Enkelvoudige randomisatie garandeert geen gelijke groepen.' },
        { t: String(Math.sqrt(n)), waarom: 'De wortel van n·½·½ is √n / 2.' },
      ],
      rng,
      (i) => String(sd + 2 * i),
    ),
    uitleg: [`Binomiaal: variantie = n·½·½ = ${n / 4}, dus sd = ${sd}. Verwacht ${n / 2} per groep, maar een afwijking van 2 sd (${2 * sd}) is niet uitzonderlijk.`],
    formule: `\\sqrt{n\\cdot\\tfrac12\\cdot\\tfrac12}=\\sqrt{${n / 4}}=${sd}`,
  }
}

// ---------- steekproefgrootte: richting ----------
export function steekproefgrootte(rng: Rng): Opgave {
  const meer = [
    'je een kleiner verschil Δ wil kunnen aantonen',
    'je meer power wil (bv. 90 % in plaats van 80 %)',
    'je α kleiner kiest (bv. 0,01 in plaats van 0,05)',
    'de spreiding σ van de uitkomst groter is',
  ]
  const minder = [
    'je alleen een groter verschil Δ wil aantonen',
    'je met minder power genoegen neemt',
    'je α groter kiest (bv. 0,10 in plaats van 0,05)',
    'de spreiding σ van de uitkomst kleiner is',
  ]
  const groter = rng() < 0.5
  const juist = kies(groter ? meer : minder, rng)
  const fout = neem(groter ? minder : meer, 3, rng)
  return {
    vraag: `In welke situatie heb je ${groter ? 'MEER' : 'MINDER'} proefpersonen nodig (de rest blijft gelijk)?`,
    opties: shuffle([{ tekst: `Als ${juist}.`, juist: true }, ...fout.map((f) => ({ tekst: `Als ${f}.`, waarom: `Dan heb je net ${groter ? 'minder' : 'meer'} proefpersonen nodig.` }))], rng),
    uitleg: ['n stijgt als de spreiding groter is, het te detecteren verschil kleiner, de power hoger of α kleiner: n is evenredig met σ²/Δ².'],
    formule: 'n \\propto \\frac{(z_{\\alpha/2}+z_{\\beta})^2\\,\\sigma^2}{\\Delta^2}',
  }
}

export function steekproefFactor(rng: Rng): Opgave {
  const n = kies([50, 80, 100, 120], rng)
  const halveer = rng() < 0.6
  const juist = halveer ? 4 * n : n / 4
  return {
    vraag: `Voor een bepaald verschil Δ heb je ${n} personen per groep nodig. Hoeveel heb je er ongeveer nodig als je een ${halveer ? 'half zo groot' : 'dubbel zo groot'} verschil wil aantonen (zelfde α, power en σ)?`,
    opties: opties(
      getal(juist),
      [
        { t: getal(halveer ? 2 * n : n / 2), waarom: 'n hangt kwadratisch van Δ af, niet lineair: factor 4.' },
        { t: getal(n), waarom: 'n hangt sterk af van Δ.' },
        { t: getal(halveer ? n / 4 : 4 * n), waarom: 'De richting klopt niet: een kleiner verschil vraagt meer personen.' },
      ],
      rng,
      (i) => getal(juist + 10 * i),
    ),
    uitleg: [`n is evenredig met 1/Δ². ${halveer ? 'Δ halveren' : 'Δ verdubbelen'} geeft n × ${halveer ? '4' : '¼'} = ${getal(juist)}.`],
    formule: 'n \\propto 1/\\Delta^2',
  }
}

// ---------- ANOVA / regressie ----------
export function r2Rekenen(rng: Rng): Opgave {
  const totaal = kies([100, 200, 500, 1000], rng)
  const frac = kies([0.2, 0.25, 0.4, 0.6, 0.75, 0.8], rng)
  const ssr = totaal * frac
  const sse = totaal - ssr
  return {
    vraag: `In een regressieanalyse is SS Regression = ${getal(ssr)} en SS Residual = ${getal(sse)}. Wat is R²?`,
    opties: opties(
      getal(frac),
      [
        { t: getal(1 - frac), waarom: 'Dat is SSE / SSTO, het onverklaarde deel.' },
        { t: getal(ssr / sse, 2), waarom: 'De noemer is SS Total = SSR + SSE, niet SSE.' },
        { t: getal(Math.sqrt(frac), 2), waarom: 'Dat is R (de correlatie), niet R².' },
      ],
      rng,
      (i) => getal(Math.abs(frac - 0.1 * i), 2),
    ),
    uitleg: [`SS Total = ${getal(ssr)} + ${getal(sse)} = ${totaal}. R² = ${getal(ssr)} / ${totaal} = ${getal(frac)}.`],
    formule: 'R^2=\\frac{SSR}{SSR+SSE}',
  }
}

export function anovaDf(rng: Rng): Opgave {
  const k = geheel(3, 6, rng)
  const per = geheel(5, 20, rng)
  const n = k * per
  const paar = (a: number, b: number) => `${a} en ${b}`
  return {
    vraag: `Een eenweg-ANOVA vergelijkt ${k} groepen met elk ${per} personen. Welke vrijheidsgraden heeft de F-toets (teller en noemer)?`,
    opties: opties(
      paar(k - 1, n - k),
      [
        { t: paar(k, n), waarom: 'Je trok niets af: tussen = r − 1, binnen = N − r.' },
        { t: paar(k - 1, n - 1), waarom: 'N − 1 zijn de totale vrijheidsgraden, niet die binnen de groepen.' },
        { t: paar(n - k, k - 1), waarom: 'De volgorde is omgekeerd.' },
        { t: paar(k - 1, per - 1), waarom: 'Binnen de groepen tel je over alle groepen: r × (n − 1).' },
      ],
      rng,
      (i) => paar(k - 1 + i, n - k),
    ),
    uitleg: [`Teller: ${k} − 1 = ${k - 1}. Noemer: ${n} − ${k} = ${n - k}.`],
    formule: `F\\sim F_{r-1,\\;N-r}=F_{${k - 1},${n - k}}`,
  }
}

export function orUitB(rng: Rng): Opgave {
  const [b, or] = kies([[0.693, 2], [1.099, 3], [1.386, 4], [-0.693, 0.5], [-1.386, 0.25], [1.609, 5]] as const, rng)
  return {
    vraag: `In een logistische regressie is B = ${getal(b)} voor roken (ja tegenover nee). Gegeven: ln 2 = 0,693; ln 3 = 1,099; ln 5 = 1,609. Wat is de odds ratio?`,
    opties: opties(
      getal(or),
      [
        { t: getal(b), waarom: 'B is de log-odds ratio; de OR is e^B.' },
        { t: getal(1 / or), waarom: 'Het teken is omgekeerd: positieve B geeft OR > 1, negatieve OR < 1.' },
        { t: getal(1 + b), waarom: 'e^B is niet 1 + B (dat is enkel een benadering voor heel kleine B).' },
        { t: getal(or / (1 + or), 2), waarom: 'Dat is een kans, geen odds ratio.' },
      ],
      rng,
      (i) => getal(or + i),
    ),
    uitleg: [`OR = e^B = e^(${getal(b)}) = ${getal(or)}.`],
    formule: tex(`OR=e^{B}=e^{${getal(b)}}=${getal(or)}`),
  }
}

// ---------- registratie ----------
const gen = (id: string, titel: string, hoofdstuk: number, sectie: string, concept: [Concept, ...Concept[]], maak: (rng: Rng) => Opgave): Generator => ({
  id: `bs:gen:${id}`,
  titel,
  groep: 'reken',
  hoofdstuk,
  sectie,
  concept,
  maak,
})

export const REKEN_GENERATOREN: Generator[] = [
  gen('rk-bi', '95 %-BI van een gemiddelde', 1, 'Het betrouwbaarheidsinterval', ['bi-formule', 'se-steekproefgrootte'], biGemiddelde),
  gen('rk-se', 'Standaardfout en steekproefgrootte', 1, 'Onder de motorkap: standaardfout, 1,96 en de z-statistiek', ['se-steekproefgrootte'], seViervoud),
  gen('rk-bihelling', 'BI van een helling', 4, 'Statistische inferentie', ['regressie-bi'], biHelling),
  gen('rk-df', 'df van een kruistabel', 2, 'Uitbreiding: R × C-tabellen', ['df-kruistabel'], dfTabel),
  gen('rk-verwacht', 'Verwacht aantal', 2, 'De chi-kwadraattoets', ['chi2-fisher'], verwachtAantal),
  gen('rk-chi', 'Bijdrage aan χ²', 2, 'De chi-kwadraattoets', ['chi2-fisher'], chiBijdrage),
  gen('rk-or', 'Odds ratio uit een tabel', 2, 'Een maat voor de associatie: de odds ratio', ['kans-odds'], oddsRatio),
  gen('rk-odds', 'Kans en odds omrekenen', 2, 'Een maat voor de associatie: de odds ratio', ['kans-odds'], kansOdds),
  gen('rk-orb', 'Odds ratio uit B', 6, 'Odds ratio en relatief risico', ['logistisch-or'], orUitB),
  gen('rk-km', 'Kaplan-Meier-stap', 11, 'Kaplan-Meier-schatting', ['kaplan-meier', 'censurering'], kaplanMeier),
  gen('rk-icc', 'Intraclass-correlatie', 9, 'Random intercept', ['icc'], iccRekenen),
  gen('rk-alfa', 'Kans op minstens één vals-positief', 1, 'Meervoudig toetsen', ['meervoudig-toetsen'], alfaSter),
  gen('rk-bonferroni', 'Bonferroni', 1, 'Meervoudig toetsen', ['meervoudig-toetsen'], bonferroni),
  gen('rk-blok', 'Blokrandomisatie', 8, 'Randomisatie', ['randomisatie'], blokRandomisatie),
  gen('rk-simpel', 'Enkelvoudige randomisatie', 8, 'Randomisatie', ['randomisatie'], simpelRandom),
  gen('rk-n', 'Steekproefgrootte: richting', 13, 'Steekproefgrootte berekenen', ['steekproefgrootte', 'type-fouten-power'], steekproefgrootte),
  gen('rk-nfactor', 'Steekproefgrootte en Δ', 13, 'Steekproefgrootte berekenen', ['steekproefgrootte'], steekproefFactor),
  gen('rk-r2', 'R² uit de kwadratensommen', 4, 'Variantie-opdeling: SSTO, SSR, SSE en R²', ['r2-f'], r2Rekenen),
  gen('rk-anovadf', 'Vrijheidsgraden van de F-toets', 5, '1-weg ANOVA: signaal tegenover ruis', ['anova'], anovaDf),
]

