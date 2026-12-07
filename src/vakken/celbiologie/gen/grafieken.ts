// Grafiektrainer: alle curven komen uit modellen, zodat het juiste antwoord altijd uit de code volgt.
import type { Rng } from '../../../lib/questions'
import { shuffle } from '../../../lib/questions'
import { fmt, geheel, kans, kies, neem, reken } from '../basis'
import * as f from '../fysica'
import type { CelVisual, Generator, Moeilijkheid, Opgave, Optie, Reeks } from '../types'

type Punt = [number, number]
const xs = (van: number, tot: number, n = 80) => Array.from({ length: n + 1 }, (_, i) => van + ((tot - van) * i) / n)
const curve = (van: number, tot: number, fn: (x: number) => number, n = 80): Punt[] => xs(van, tot, n).map((x) => [x, fn(x)])

type Variant = {
  /** korte naam van de situatie, ook als antwoordoptie */
  naam: string
  punten: Punt[]
  uitleg: string
}

/**
 * Drie soorten vragen uit dezelfde familie van curven:
 * welke grafiek hoort bij X, wat verklaart het verschil met de controle, welke stof gaf deze curve.
 */
function familieVraag(
  rng: Rng,
  cfg: { assen: { xLabel: string; yLabel: string; x?: [number, number]; y?: [number, number]; xTicks?: number[]; yTicks?: number[] }; context: string; controle: Variant; varianten: Variant[]; mis?: string },
): Opgave {
  const doel = kies(cfg.varianten, rng)
  const mis = cfg.mis ?? 'grafiek-aflezen'
  const grafiek = (v: Variant, metControle: boolean): CelVisual => ({
    soort: 'grafiek',
    ...cfg.assen,
    reeksen: [...(metControle ? [{ naam: 'controle', punten: cfg.controle.punten, kleur: 0 }] : []), { naam: metControle ? 'met behandeling' : 'meting', punten: v.punten, kleur: 1, streep: metControle }],
  })
  const uniek = cfg.varianten.filter((v) => v === doel || JSON.stringify(v.punten) !== JSON.stringify(doel.punten))
  const soort = kies(uniek.length >= 4 ? (['verklaar', 'kies', 'verklaar'] as const) : (['verklaar'] as const), rng)
  const anderen = neem(uniek.filter((v) => v !== doel), 3, rng)
  if (soort === 'kies') {
    const volgorde = shuffle([doel, ...anderen], rng)
    return {
      vorm: 'grafiekkeuze',
      vraag: `${cfg.context} In elke grafiek is de volle lijn de controle. Welke grafiek toont het verloop bij: ${doel.naam}?`,
      visual: { soort: 'panelen', panelen: volgorde.map((v, i) => ({ label: 'ABCD'[i], visual: grafiek(v, true) })) },
      vast: true,
      opties: volgorde.map((v, i) => ({ tekst: `Grafiek ${'ABCD'[i]}`, juist: v === doel, mis: v === doel ? undefined : mis, waarom: v === doel ? undefined : `Dit verloop hoort bij: ${v.naam}.` })),
      uitleg: [doel.uitleg],
    }
  }
  return {
    vorm: 'grafiekkeuze',
    vraag: `${cfg.context} De volle lijn is de controle, de stippellijn de meting met behandeling. Wat verklaart het verschil?`,
    visual: grafiek(doel, true),
    opties: [{ tekst: doel.naam, juist: true }, ...anderen.map((v) => ({ tekst: v.naam, mis, waarom: v.uitleg }))],
    uitleg: [doel.uitleg],
  }
}

// ---------- 1. I-V-curven met meerdere ionen ----------
export type Kanaal = { ion: string; E: number; g: number }
const IV_IONEN = [
  { ion: 'K⁺', E: -90 },
  { ion: 'Na⁺', E: 60 },
  { ion: 'Cl⁻', E: -40 },
  { ion: 'Ca²⁺', E: 120 },
]
const ivLijn = (g: number, E: number): Punt[] => curve(-120, 130, (V) => g * (V - E), 10)
const ivAssen = { xLabel: 'Vₘ (mV)', yLabel: 'I (pA)', x: [-120, 130] as [number, number], xTicks: [-90, -40, 0, 60, 120] }

function ivMeerdere(rng: Rng, m: Moeilijkheid): Opgave {
  const gekozen = neem(IV_IONEN, 3, rng)
  const gs = shuffle([1, 2, 4], rng)
  const k: Kanaal[] = gekozen.map((c, i) => ({ ...c, g: gs[i] / 100 }))
  const reeksen: Reeks[] = k.map((c, i) => ({ naam: `kanaal ${'XYZ'[i]}`, punten: ivLijn(c.g, c.E), kleur: i }))
  const visual: CelVisual = { soort: 'grafiek', ...ivAssen, reeksen }
  const tekst = 'De grafiek toont de I-V-relaties van drie ionenkanalen. E_K = −90 mV, E_Cl = −40 mV, E_Na = +60 mV, E_Ca = +120 mV.'
  const soort = m === 1 ? 'welk' : kies(['welk', 'g', 'som', 'richting'] as const, rng)
  const i = geheel(0, 2, rng)
  if (soort === 'welk') {
    return {
      vorm: 'grafiekkeuze',
      vraag: `${tekst} Welk ion gaat door kanaal ${'XYZ'[i]}?`,
      visual,
      opties: IV_IONEN.map((c) => ({ tekst: c.ion, juist: c.ion === k[i].ion, mis: c.ion === k[i].ion ? undefined : 'grafiek-aflezen' })),
      uitleg: [`De curve van kanaal ${'XYZ'[i]} snijdt de V-as (I = 0) bij ${fmt(k[i].E)} mV: dat is de omkeerpotentiaal, dus E van ${k[i].ion}.`],
    }
  }
  if (soort === 'g') {
    const max = [...k].sort((a, b) => b.g - a.g)[0]
    return {
      vorm: 'grafiekkeuze',
      vraag: `${tekst} Welk kanaal heeft de grootste geleidbaarheid?`,
      visual,
      vast: true,
      opties: [...k.map((c, j) => ({ tekst: `Kanaal ${'XYZ'[j]}`, juist: c === max, mis: c === max ? undefined : 'grafiek-aflezen' })), { tekst: 'Ze hebben alle drie dezelfde geleidbaarheid', mis: 'grafiek-aflezen' }],
      uitleg: ['De geleidbaarheid g is de helling van de I-V-curve (I = g·(V − E)). De steilste lijn heeft de grootste g.'],
    }
  }
  if (soort === 'som') {
    const [a, b] = [k[0], k[1]]
    const Erev = f.vmGewogen([a, b])
    const toon = (x: number) => `${fmt(Math.round(x))} mV`
    const kandidaten = [Erev, (a.E + b.E) / 2, a.E + b.E, f.vmGewogen([{ g: b.g, E: a.E }, { g: a.g, E: b.E }]), a.E, b.E]
    const opties: Optie[] = []
    for (const w of kandidaten) if (opties.length < 4 && !opties.some((o) => Math.abs(parseFloat(o.tekst.replace('−', '-')) - Math.round(w)) < 6)) opties.push({ tekst: toon(w), juist: w === Erev, mis: w === Erev ? undefined : 'gewogen-gemiddelde' })
    for (let d = 25; opties.length < 4; d += 25) opties.push({ tekst: toon(Erev + d), mis: 'grafiek-aflezen' })
    return reken({
      vraag: `${tekst} Een cel heeft enkel kanaal X en kanaal Y, allebei open. Bij welke spanning is de totale stroom nul?`,
      visual,
      vast: false,
      opties,
      formule: 'Vₘ = Σ g·E / Σ g',
      uitleg: [`g van X : g van Y = ${fmt(a.g * 100)} : ${fmt(b.g * 100)} (helling).`, `E_rev = (g_X·E_X + g_Y·E_Y)/(g_X + g_Y) = ${toon(Erev)}: het nulpunt van de som van beide curven ligt dichter bij de steilste.`],
    })
  }
  const V = kies([-70, -20, 20], rng)
  const uit = V > k[i].E
  const anion = k[i].ion === 'Cl⁻'
  const naarBuiten = anion ? !uit : uit
  const optie = (a: boolean, b: boolean) => `${a ? 'Uitwaartse' : 'Inwaartse'} stroom; ${k[i].ion} gaat ${b ? 'naar buiten' : 'naar binnen'}`
  const juist = optie(uit, naarBuiten)
  return {
    vorm: 'grafiekkeuze',
    vraag: `${tekst} Wat gebeurt er door kanaal ${'XYZ'[i]} bij Vₘ = ${fmt(V)} mV?`,
    visual,
    opties: [true, false].flatMap((a) => [true, false].map((b) => ({ tekst: optie(a, b), juist: optie(a, b) === juist, mis: optie(a, b) === juist ? undefined : anion ? 'stroom-flux-anion' : 'richting-omgekeerd' }))),
    uitleg: [`Bij ${fmt(V)} mV ligt de curve ${uit ? 'boven' : 'onder'} de V-as: de stroom is ${uit ? 'positief (uitwaarts)' : 'negatief (inwaarts)'}.`, anion ? 'Cl⁻ is negatief: de ionen bewegen tegengesteld aan de stroom.' : 'Positieve ionen bewegen in de richting van de stroom.'],
  }
}

// ---------- 2. spanningsgeschakelde stroom ----------
export const gebogenIV = (E: number, Vh: number, g: number) => curve(-100, 130, (V) => g * f.boltzmann(V, Vh, 7) * (V - E))
const vgAssen = { xLabel: 'Vₘ (mV)', yLabel: 'piekstroom (nA)', x: [-100, 130] as [number, number], xTicks: [-90, -40, 0, 60, 120] }

function ivSpanning(rng: Rng): Opgave {
  const kanalen = [
    { naam: 'Een spanningsgeschakeld Na⁺-kanaal', E: 60, Vh: -25, g: 1, u: 'inwaartse (negatieve) stroom vanaf de activatiedrempel, omkering rond E_Na ≈ +60 mV' },
    { naam: 'Een spanningsgeschakeld Ca²⁺-kanaal', E: 120, Vh: -15, g: 0.5, u: 'inwaartse stroom die pas bij een zeer positieve spanning (≈ +120 mV, E_Ca) omkeert' },
    { naam: 'Een spanningsgeschakeld K⁺-kanaal', E: -90, Vh: -10, g: 0.8, u: 'uitwaartse (positieve) stroom zodra de membraan gedepolariseerd is' },
    { naam: 'Een spanningsonafhankelijk (lek)kanaal voor K⁺', E: -90, Vh: -500, g: 0.5, u: 'een rechte lijn door E_K: de open-kans hangt niet van de spanning af' },
  ]
  const doel = kies(kanalen.slice(0, 3), rng)
  const visual: CelVisual = { soort: 'grafiek', ...vgAssen, reeksen: [{ naam: 'gemeten stroom', punten: gebogenIV(doel.E, doel.Vh, doel.g) }], zonderLegende: true }
  return {
    vorm: 'grafiekkeuze',
    vraag: 'Met een whole-cell patch-clamp werd deze I-V-curve gemeten. Welk kanaal past erbij?',
    visual,
    opties: kanalen.map((c) => ({ tekst: c.naam, juist: c === doel, mis: c === doel ? undefined : 'kanaal-ion', waarom: c === doel ? undefined : `Dan zie je: ${c.u}.` })),
    uitleg: [`Je ziet een ${doel.u}.`, 'De kromming komt van de spanningsafhankelijke P_open (Boltzmann), het teken en nulpunt van de drijvende kracht Vₘ − E.'],
    sectie: 'cb4-spanningsgeschakelde-kanalen-structuur-p',
  }
}

// ---------- 3. I-V van de actiepotentiaal: drie snijpunten ----------
const apIV = (gK: number, gNaMax: number): Punt[] => curve(-80, 50, (V) => gK * (V + 70) + gNaMax * f.boltzmann(V, -28, 6) * (V - 60), 130)
export function snijpunten(punten: Punt[]) {
  const uit: number[] = []
  for (let i = 1; i < punten.length; i++) {
    const [x0, y0] = punten[i - 1]
    const [x1, y1] = punten[i]
    if (y0 === 0 || y0 * y1 < 0) uit.push(x0 - (y0 * (x1 - x0)) / (y1 - y0))
  }
  return uit
}
const apAssen = { xLabel: 'Vₘ (mV)', yLabel: 'totale stroom', x: [-80, 50] as [number, number], xTicks: [-70, -50, -30, -10, 10, 30] }

function ivActiepotentiaal(rng: Rng, m: Moeilijkheid): Opgave {
  const punten = apIV(1, 4)
  const [rust, drempel, piek] = snijpunten(punten)
  const markeringen = [{ x: rust, y: 0, tekst: 'A' }, { x: drempel, y: 0, tekst: 'B' }, { x: piek, y: 0, tekst: 'C' }]
  const visual: CelVisual = { soort: 'grafiek', ...apAssen, reeksen: [{ naam: 'I_totaal = I_K + I_Na', punten }], markeringen, zonderLegende: true }
  const basis = 'De grafiek toont de totale ionenstroom van een prikkelbare cel (K⁺-lekkanalen plus spanningsgeschakelde Na⁺-kanalen) in functie van Vₘ.'
  const soort = m === 1 ? 'punt' : kies(['punt', 'halothaan', 'gebied'] as const, rng)
  if (soort === 'punt') {
    const i = geheel(0, 2, rng)
    const namen = ['de rustmembraanpotentiaal (stabiel)', 'de drempelpotentiaal (onstabiel)', 'de potentiaal nabij de piek van de actiepotentiaal (stabiel)']
    return {
      vorm: 'letters',
      vraag: `${basis} Waarmee komt punt ${'ABC'[i]} overeen?`,
      visual,
      opties: [...namen.map((t, j) => ({ tekst: t[0].toUpperCase() + t.slice(1), juist: j === i, mis: j === i ? undefined : 'grafiek-aflezen' })), { tekst: 'De evenwichtspotentiaal van Cl⁻', mis: 'grafiek-aflezen' }],
      uitleg: ['Bij elk snijpunt is de nettostroom nul. A en C zijn stabiel (een kleine afwijking wekt een herstellende stroom op); B is onstabiel: net erboven wordt de stroom inwaarts en depolariseert de cel verder → dat is de drempel.'],
    }
  }
  if (soort === 'halothaan') {
    const gK = kies([1.8, 2], rng)
    const nieuw = apIV(gK, 4)
    const d2 = snijpunten(nieuw)[1]
    const opties = ['De drempel verschuift naar een positievere waarde (minder prikkelbaar)', 'De drempel verschuift naar een negatievere waarde (prikkelbaarder)', 'De drempel blijft gelijk, alleen de rustpotentiaal verandert', 'De rustpotentiaal wordt positiever en de drempel blijft gelijk']
    return {
      vorm: 'grafiekkeuze',
      vraag: `${basis} Het anesthesiegas halothaan opent bijkomende K⁺-kanalen (g_K stijgt). Volle lijn: controle; stippellijn: met halothaan. Wat is het gevolg?`,
      visual: { soort: 'grafiek', ...apAssen, reeksen: [{ naam: 'controle', punten }, { naam: 'met halothaan', punten: nieuw, streep: true, kleur: 1 }] },
      opties: opties.map((t, j) => ({ tekst: t, juist: j === 0, mis: j === 0 ? undefined : 'grafiek-aflezen' })),
      uitleg: [`Meer uitwaartse K⁺-stroom moet overwonnen worden: het middelste nulpunt schuift van ${fmt(Math.round(drempel))} naar ${fmt(Math.round(d2))} mV. Er is een grotere depolarisatie nodig → hogere drempel.`],
      sectie: 'cb4-hoe-wordt-drempel-bereikt',
    }
  }
  const gevallen = [
    { t: `Net boven B (de drempel)`, a: 'De nettostroom is inwaarts en de cel depolariseert verder tot bij C' },
    { t: `Net onder B (de drempel)`, a: 'De nettostroom is uitwaarts en de cel keert terug naar A' },
  ]
  const g = kies(gevallen, rng)
  return {
    vorm: 'letters',
    vraag: `${basis} Door een stimulus komt Vₘ ${g.t.toLowerCase()}. Wat gebeurt er na het wegvallen van de stimulus?`,
    visual,
    opties: [...gevallen.map((x) => ({ tekst: x.a, juist: x === g, mis: x === g ? undefined : 'richting-omgekeerd' })), { tekst: 'Vₘ blijft op de nieuwe waarde staan', mis: 'grafiek-aflezen' }, { tekst: 'De cel hyperpolariseert tot ver onder A', mis: 'grafiek-aflezen' }],
    uitleg: ['Positieve stroom = uitwaarts = repolariserend; negatieve stroom = inwaarts = depolariserend. Lees het teken van de curve af aan weerszijden van B.'],
  }
}

// ---------- 4. Boltzmann: verschuivingen ----------
function boltzmannVerschuiving(rng: Rng): Opgave {
  const Vh = -30
  const nieuwVh = kies([-45, -15], rng)
  const links = nieuwVh < Vh
  const visual: CelVisual = {
    soort: 'grafiek',
    xLabel: 'Vₘ (mV)',
    yLabel: 'P_open',
    x: [-90, 30],
    y: [0, 1],
    xTicks: [-75, -60, -45, -30, -15, 0, 15],
    yTicks: [0, 0.5, 1],
    reeksen: [
      { naam: 'normaal', punten: curve(-90, 30, (V) => f.boltzmann(V, Vh, 7)) },
      { naam: 'mutant', punten: curve(-90, 30, (V) => f.boltzmann(V, nieuwVh, 7)), streep: true, kleur: 1 },
    ],
  }
  const s = (t: string, w: boolean) => ({ t, w })
  const paren = [
    [s('V½ van het mutante kanaal is lager (negatiever).', links), s('De drempel voor een actiepotentiaal wordt hierdoor negatiever (de cel is prikkelbaarder).', links)],
    [s('V½ van het mutante kanaal is hoger (positiever).', !links), s('Er is een grotere depolarisatie nodig om evenveel Na⁺-kanalen te openen.', !links)],
    [s('Bij −30 mV staat het mutante kanaal vaker open dan het normale.', links), s('V½ is de spanning waarbij P_open = 0,5.', true)],
  ]
  const [a, b] = kies(paren, rng)
  const j = a.w ? (b.w ? 2 : 0) : b.w ? 1 : 3
  return {
    vorm: 'stellingen',
    vraag: 'De grafiek toont de open-kans van een normaal en een gemuteerd spanningsgeschakeld Na⁺-kanaal.',
    sub: `Stelling 1: ${a.t}\nStelling 2: ${b.t}`,
    visual,
    vast: true,
    opties: ['Enkel stelling 1 is juist', 'Enkel stelling 2 is juist', 'Beide stellingen zijn juist', 'Beide stellingen zijn fout'].map((t, i) => ({ tekst: t, juist: i === j, mis: i === j ? undefined : 'grafiek-aflezen' })),
    uitleg: [`V½ (waar P_open = 0,5): normaal ${fmt(Vh)} mV, mutant ${fmt(nieuwVh)} mV (curve naar ${links ? 'links' : 'rechts'}).`, links ? 'Verschuiving naar links: het kanaal opent al bij kleinere depolarisatie → lagere drempel, hyperexciteerbaar.' : 'Verschuiving naar rechts: meer depolarisatie nodig → hogere drempel, minder prikkelbaar.'],
  }
}

// ---------- 5. Michaelis-Menten ----------
function mmIsovormen(rng: Rng, m: Moeilijkheid): Opgave {
  const vmax = shuffle([10, 7, 4], rng)
  const km = shuffle([0.5, 2, 6], rng)
  const iso = ['A', 'B', 'C'].map((n, i) => ({ n, V: vmax[i], K: km[i] }))
  const visual: CelVisual = { soort: 'grafiek', xLabel: '[S] (mM)', yLabel: 'snelheid', x: [0, 20], y: [0, 11], reeksen: iso.map((e, i) => ({ naam: `transporter ${e.n}`, punten: curve(0, 20, (s) => f.michaelis(s, e.V, e.K)), kleur: i, streep: i === 2 })) }
  const hoogsteV = [...iso].sort((a, b) => b.V - a.V)[0]
  const hoogsteAff = [...iso].sort((a, b) => a.K - b.K)[0]
  const laagsteAff = [...iso].sort((a, b) => b.K - a.K)[0]
  const q = kies(m === 1 ? (['v', 'aff'] as const) : (['v', 'aff', 'laag', 'combi'] as const), rng)
  const uitleg = [iso.map((e) => `${e.n}: Vmax ≈ ${e.V}, Km ≈ ${fmt(e.K)} mM`).join(' · '), 'Vmax = het plateau; Km = de [S] bij ½·Vmax; lage Km = hoge affiniteit.']
  if (q === 'combi') {
    const optie = (a: string, b: string) => `${a} heeft de hoogste Vmax, ${b} de hoogste affiniteit`
    const juist = optie(hoogsteV.n, hoogsteAff.n)
    const alle = iso.flatMap((a) => iso.map((b) => optie(a.n, b.n))).filter((t) => t !== juist)
    return { vorm: 'grafiekkeuze', vraag: 'De grafiek toont de transportsnelheid van drie isovormen van een transporter. Wat klopt?', visual, opties: [{ tekst: juist, juist: true }, ...neem(alle, 3, rng).map((t) => ({ tekst: t, mis: 'vmax-affiniteit' }))], uitleg }
  }
  const doel = q === 'v' ? hoogsteV : q === 'aff' ? hoogsteAff : laagsteAff
  const wat = q === 'v' ? 'de hoogste Vmax' : q === 'aff' ? 'de hoogste affiniteit' : 'de hoogste Km'
  return {
    vorm: 'grafiekkeuze',
    vraag: `De grafiek toont de transportsnelheid van drie isovormen van een transporter. Welke heeft ${wat}?`,
    visual,
    vast: true,
    opties: [...iso.map((e) => ({ tekst: `Transporter ${e.n}`, juist: e === doel, mis: e === doel ? undefined : q === 'v' ? 'vmax-affiniteit' : 'kd-affiniteit' })), { tekst: 'Dat kan je uit deze grafiek niet afleiden', mis: 'onnodig-opgegeven' }],
    uitleg,
  }
}

function mmRemmer(rng: Rng): Opgave {
  const lijn = (V: number, K: number) => curve(0, 20, (s) => f.michaelis(s, V, K))
  return {
    ...familieVraag(rng, {
      assen: { xLabel: '[S] (mM)', yLabel: 'snelheid', x: [0, 20], y: [0, 17] },
      context: 'Je meet de opname van substraat S in cellen in functie van [S].',
      controle: { naam: 'controle', punten: lijn(8, 2), uitleg: '' },
      varianten: [
        { naam: 'een competitieve remmer', punten: lijn(8, 7), uitleg: 'Competitieve remmer: Vmax blijft gelijk (bij hoge [S] verdringt het substraat de remmer), de schijnbare Km stijgt.' },
        { naam: 'een niet-competitieve remmer', punten: lijn(4, 2), uitleg: 'Niet-competitieve remmer: Vmax daalt, Km blijft gelijk.' },
        { naam: 'dubbel zoveel transporters in de membraan', punten: lijn(16, 2), uitleg: 'Meer transporters: Vmax stijgt, de affiniteit (Km) blijft dezelfde.' },
        { naam: 'een mutatie die de affiniteit voor S verhoogt', punten: lijn(8, 0.5), uitleg: 'Hogere affiniteit: lagere Km (curve stijgt sneller), zelfde Vmax.' },
        { naam: 'een mutatie die de affiniteit voor S verlaagt en de helft van de transporters', punten: lijn(4, 7), uitleg: 'Zowel Km hoger als Vmax lager.' },
      ],
      mis: 'competitief-niet',
    }),
    sectie: 'cb3-eigenschappen-carriertransport-specificiteit-saturatie',
  }
}

// ---------- 6. Ca2+-signaal ----------
const tijd = (fn: (t: number) => number) => curve(0, 100, fn, 100)
const piek = (t: number, h: number) => (t < 10 ? 0 : h * ((t - 10) / 4) * Math.exp(1 - (t - 10) / 4))
const plateau = (t: number, h: number) => (t < 12 || t > 80 ? (t > 80 ? h * Math.exp(-(t - 80) / 4) : 0) : h * (1 - Math.exp(-(t - 12) / 8)))
const ca = (p: number, pl: number, basis = 0.1) => tijd((t) => basis + Math.max(piek(t, p), plateau(t, pl)) )

function caSignaal(rng: Rng): Opgave {
  return {
    ...familieVraag(rng, {
      assen: { xLabel: 'tijd (s)', yLabel: '[Ca²⁺]ᵢ (µM)', x: [0, 100], y: [0, 1.4], xTicks: [0, 10, 80, 100] },
      context: 'Een niet-prikkelbare cel met een Gq-gekoppelde receptor wordt vanaf t = 10 s tot t = 80 s gestimuleerd.',
      controle: { naam: 'controle', punten: ca(1, 0.4), uitleg: '' },
      varianten: [
        { naam: 'geen Ca²⁺ in het extracellulair medium', punten: ca(1, 0), uitleg: 'De piek (vrijzetting uit het ER via de IP₃-receptor) blijft; het plateau (influx van buiten) valt weg.' },
        { naam: 'een blokker van de IP₃-receptor', punten: ca(0, 0), uitleg: 'Zonder Ca²⁺-vrijzetting uit het ER raakt het ER niet leeg: geen piek en ook geen store-operated influx (plateau).' },
        { naam: 'een remmer van PLCβ', punten: ca(0.03, 0.02), uitleg: 'Zonder PLCβ geen IP₃: geen vrijzetting en geen influx.' },
        { naam: 'een remmer van SERCA (vooraf toegediend; de stores zijn dan al geleegd)', punten: tijd((t) => 0.1 + plateau(t, 0.4)), uitleg: 'SERCA-remming leegt het ER vooraf: bij stimulatie geen piek meer, alleen influx via het plasmamembraankanaal.' },
        { naam: 'een blokker van de store-operated/TRPC-kanalen in de plasmamembraan', punten: ca(1, 0.04), uitleg: 'De piek uit het ER is normaal; de aanhoudende influx (plateau) is geblokkeerd.' },
        { naam: 'een remmer van de Ca²⁺-pomp PMCA', punten: ca(1.25, 0.8), uitleg: 'Ca²⁺ wordt trager uit de cel gepompt: hogere piek en hoger plateau.' },
      ],
      mis: 'stroomop-stroomaf',
    }),
    sectie: 'cb5-hoe-ontstaat-ca-signaal',
  }
}

// ---------- 7. kleurstofopname: twee permeabiliteiten ----------
function kleurstofCurves(rng: Rng): Opgave {
  const c = (co: number, tau: number) => curve(0, 100, (t) => co * (1 - Math.exp(-t / tau)))
  return {
    ...familieVraag(rng, {
      assen: { xLabel: 'tijd', yLabel: '[kleurstof]ᵢ', x: [0, 100], y: [0, 210] },
      context: 'Een cel zonder kleurstof wordt in een oplossing met kleurstof gebracht (eenvoudige diffusie).',
      controle: { naam: 'controle', punten: c(100, 18), uitleg: '' },
      varianten: [
        { naam: 'een kleurstof met een hogere permeabiliteit P', punten: c(100, 6), uitleg: 'Grotere P → kleinere τ = V/(A·P): sneller evenwicht, zelfde eindconcentratie.' },
        { naam: 'een kleurstof met een lagere permeabiliteit P', punten: c(100, 60), uitleg: 'Kleinere P → grotere τ: trager, maar uiteindelijk dezelfde eindconcentratie.' },
        { naam: 'een dubbel zo hoge buitenconcentratie', punten: c(200, 18), uitleg: 'Zelfde τ, dubbele eindwaarde.' },
        { naam: 'een dubbel zo hoge buitenconcentratie én een hogere P', punten: c(200, 6), uitleg: 'Hogere eindwaarde en sneller evenwicht.' },
      ],
    }),
    sectie: 'cb3-hoe-snel-verdwijnt-gradient',
  }
}

// ---------- 8. celvolume ----------
const volKrimp = (t: number, doel: number, tau = 3) => (t < 10 ? 100 : doel + (100 - doel) * Math.exp(-(t - 10) / tau))
const volReg = (t: number, doel: number) => (t < 10 ? 100 : 100 + (doel - 100) * (1 - Math.exp(-(t - 10) / 3)) * Math.exp(-Math.max(0, t - 18) / 18))
const volUreum = (t: number, doel: number) => (t < 10 ? 100 : 100 + (doel - 100) * (1 - Math.exp(-(t - 10) / 2.5)) * Math.exp(-Math.max(0, t - 15) / 10))

function celvolumeCurves(rng: Rng, m: Moeilijkheid): Opgave {
  const V = (fn: (t: number) => number) => tijd(fn)
  const varianten: Variant[] = [
    { naam: 'hypotone oplossing zonder volumeregulatie', punten: V((t) => volKrimp(t, 140)), uitleg: 'Water stroomt in: de cel zwelt en blijft gezwollen.' },
    { naam: 'hypotone oplossing met RVD (regulatory volume decrease)', punten: V((t) => volReg(t, 140)), uitleg: 'Eerst zwellen, dan verlies van KCl (en water) langs o.a. K⁺-kanalen en LRRC8: het volume keert terug.' },
    { naam: 'hypertone NaCl-oplossing zonder volumeregulatie', punten: V((t) => volKrimp(t, 65)), uitleg: 'Water stroomt uit: de cel krimpt en blijft gekrompen.' },
    { naam: 'hypertone NaCl-oplossing met RVI (regulatory volume increase)', punten: V((t) => volReg(t, 65)), uitleg: 'Eerst krimpen, dan opname van ionen (NHE, NKCC) en water: het volume herstelt.' },
    { naam: 'extra ureum (permeabel) in het medium', punten: V((t) => volUreum(t, 68)), uitleg: 'Ureum is eerst osmotisch werkzaam (water uit), maar dringt zelf binnen: water volgt en het volume keert terug tot de beginwaarde, ook zonder volumeregulatie.' },
  ]
  const cfg = {
    assen: { xLabel: 'tijd', yLabel: 'celvolume (%)', x: [0, 100] as [number, number], y: [50, 160] as [number, number], yTicks: [60, 80, 100, 120, 140] },
    context: 'Op t = 10 verandert het medium rond een cel.',
    controle: { naam: 'isotoon', punten: V(() => 100), uitleg: '' },
    varianten: m === 1 ? varianten.filter((_, i) => i !== 4) : varianten,
    mis: 'tonic-richting',
  }
  return { ...familieVraag(rng, cfg), sectie: 'cb3-volumeregulatie-door-cel-rvd' }
}

// ---------- 9. smelttemperatuur ----------
const VETZUREN = [
  { n: '14:0', c: 14, d: 0 },
  { n: '16:0', c: 16, d: 0 },
  { n: '18:0', c: 18, d: 0 },
  { n: '20:0', c: 20, d: 0 },
  { n: '18:1', c: 18, d: 1 },
  { n: '18:2', c: 18, d: 2 },
  { n: '16:1', c: 16, d: 1 },
]
const tm = (v: { c: number; d: number }) => v.c * 7 - 55 - v.d * 38

function smeltpunt(rng: Rng, m: Moeilijkheid): Opgave {
  if (m >= 2 && kans(0.4, rng)) {
    const x = [14, 16, 18, 20]
    const reeks = (naam: string, fn: (c: number) => number, i: number): Reeks => ({ naam, punten: x.map((c) => [c, fn(c)]), kleur: i, streep: i === 1 })
    const juist = { a: (c: number) => c * 7 - 55, b: (c: number) => c * 7 - 93 }
    const sets = shuffle([
      { juist: true, r: [reeks('verzadigd', juist.a, 0), reeks('onverzadigd', juist.b, 1)] },
      { juist: false, r: [reeks('verzadigd', juist.b, 0), reeks('onverzadigd', juist.a, 1)] },
      { juist: false, r: [reeks('verzadigd', (c) => 170 - c * 7, 0), reeks('onverzadigd', (c) => 130 - c * 7, 1)] },
      { juist: false, r: [reeks('verzadigd', (c) => 150 - c * 7, 1), reeks('onverzadigd', (c) => c * 7 - 55, 0)] },
    ], rng)
    return {
      vorm: 'grafiekkeuze',
      vraag: 'Welke grafiek geeft het verband tussen de ketenlengte van de vetzuren en de overgangstemperatuur Tm van een dubbellaag correct weer?',
      visual: { soort: 'panelen', panelen: sets.map((s, i) => ({ label: 'ABCD'[i], visual: { soort: 'grafiek', xLabel: 'aantal C', yLabel: 'Tm (°C)', reeksen: s.r, x: [14, 20], xTicks: x } })) },
      vast: true,
      opties: sets.map((s, i) => ({ tekst: `Grafiek ${'ABCD'[i]}`, juist: s.juist, mis: s.juist ? undefined : 'eigenschap-verwisseld' })),
      uitleg: ['Tm stijgt met de ketenlengte (meer van-der-Waalsinteracties) en daalt door dubbele bindingen (de cis-knik verstoort de pakking).'],
      sectie: 'cb2-fluiditeit-membraan',
    }
  }
  const keuze = neem(VETZUREN, 4, rng)
  if (new Set(keuze.map(tm)).size < 4) return smeltpunt(rng, 1)
  const vraagHoog = kans(0.5, rng)
  const fluid = kans(0.5, rng)
  const doel = [...keuze].sort((a, b) => (vraagHoog ? tm(b) - tm(a) : tm(a) - tm(b)))[0]
  const vraag = fluid
    ? `Vier dubbellagen verschillen enkel in hun vetzuren (aantal C : aantal dubbele bindingen). Welke is bij 37 °C het ${vraagHoog ? 'minst' : 'meest'} fluïde?`
    : `Vier dubbellagen verschillen enkel in hun vetzuren (aantal C : aantal dubbele bindingen). Welke heeft de ${vraagHoog ? 'hoogste' : 'laagste'} overgangstemperatuur Tm?`
  return {
    vorm: 'mc',
    vraag,
    opties: keuze.map((v) => ({ tekst: `vetzuren ${v.n}`, juist: v === doel, mis: v === doel ? undefined : 'eigenschap-verwisseld' })),
    uitleg: ['Hoe langer en hoe meer verzadigd de staarten, hoe hoger Tm en hoe minder fluïde. Elke cis-dubbele binding verlaagt Tm sterk.', `Antwoord: ${doel.n}.`],
    sectie: 'cb2-fluiditeit-membraan',
  }
}

// ---------- 10. EPSP/IPSP-summatie ----------
const psp = (t: number, t0: number, A: number) => (t < t0 ? 0 : A * ((t - t0) / 5) * Math.exp(1 - (t - t0) / 5))
const vm = (pulsen: [number, number][]) => curve(0, 80, (t) => Math.min(35, -70 + pulsen.reduce((s, [t0, A]) => s + psp(t, t0, A), 0)), 160)

function summatie(rng: Rng): Opgave {
  const gevallen = [
    { naam: 'één EPSP (onder de drempel)', p: [[15, 8]] as [number, number][], u: 'Eén kleine depolarisatie die uitdooft.' },
    { naam: 'temporele summatie van twee EPSP’s uit dezelfde synaps', p: [[15, 8], [20, 8]] as [number, number][], u: 'Het tweede EPSP komt vóór het eerste uitgedoofd is: ze tellen op in de tijd (één hogere, bredere bult).' },
    { naam: 'twee EPSP’s die te ver uit elkaar liggen om te summeren', p: [[12, 8], [48, 8]] as [number, number][], u: 'Twee gescheiden bulten van gelijke grootte.' },
    { naam: 'een EPSP en een gelijktijdige IPSP', p: [[15, 8], [15, -6]] as [number, number][], u: 'De IPSP compenseert het grootste deel van de depolarisatie.' },
    { naam: 'alleen een IPSP', p: [[15, -7]] as [number, number][], u: 'Een hyperpolarisatie.' },
    { naam: 'spatiale summatie van drie gelijktijdige EPSP’s (onder de drempel)', p: [[15, 6], [15, 6], [15, 6]] as [number, number][], u: 'Gelijktijdige EPSP’s van verschillende synapsen tellen op tot één grote bult.' },
  ]
  const alle: Variant[] = gevallen.map((g) => ({ naam: g.naam, punten: vm(g.p), uitleg: g.u }))
  const doel = kies(alle, rng)
  const anderen = neem(alle.filter((a) => a !== doel), 3, rng)
  const assen = { xLabel: 't (ms)', yLabel: 'Vₘ (mV)', x: [0, 80] as [number, number], y: [-82, -45] as [number, number], yTicks: [-80, -70, -60, -50] }
  if (kans(0.5, rng)) {
    return { vorm: 'grafiekkeuze', vraag: 'De grafiek toont de membraanpotentiaal van een postsynaptisch neuron. Wat zie je?', visual: { soort: 'grafiek', ...assen, reeksen: [{ naam: 'Vₘ', punten: doel.punten }], zonderLegende: true }, opties: [{ tekst: doel.naam, juist: true }, ...anderen.map((a) => ({ tekst: a.naam, mis: 'epsp-ipsp', waarom: a.uitleg }))], uitleg: [doel.uitleg], sectie: 'cb4-integratie-epsp-ipsp-czs' }
  }
  const volgorde = shuffle([doel, ...anderen], rng)
  return {
    vorm: 'grafiekkeuze',
    vraag: `Welke registratie toont ${doel.naam}?`,
    visual: { soort: 'panelen', panelen: volgorde.map((v, i) => ({ label: 'ABCD'[i], visual: { soort: 'grafiek', ...assen, reeksen: [{ naam: 'Vₘ', punten: v.punten }], zonderLegende: true } })) },
    vast: true,
    opties: volgorde.map((v, i) => ({ tekst: `Registratie ${'ABCD'[i]}`, juist: v === doel, mis: v === doel ? undefined : 'epsp-ipsp', waarom: v === doel ? undefined : `Dit is: ${v.naam}.` })),
    uitleg: [doel.uitleg],
    sectie: 'cb4-integratie-epsp-ipsp-czs',
  }
}

// ---------- 11. eindplaatpotentiaal ----------
const epp = (A: number, tau: number, extra = 0) => curve(0, 40, (t) => -90 + extra + (t < 5 ? 0 : A * ((t - 5) / tau) * Math.exp(1 - (t - 5) / tau)), 160)

function eindplaat(rng: Rng): Opgave {
  return {
    ...familieVraag(rng, {
      assen: { xLabel: 't (ms)', yLabel: 'Vₘ eindplaat (mV)', x: [0, 40], y: [-100, 0], yTicks: [-90, -60, -30, 0] },
      context: 'Je meet de eindplaatpotentiaal (EPP) van een spiervezel na stimulatie van de motorische zenuw (spanningsgeschakelde Na⁺-kanalen uitgeschakeld voor de meting).',
      controle: { naam: 'controle', punten: epp(50, 3), uitleg: '' },
      varianten: [
        { naam: 'een remmer van acetylcholine-esterase', punten: epp(62, 8), uitleg: 'ACh blijft langer in de spleet: de EPP is groter en duurt veel langer.' },
        { naam: 'tubocurarine (competitieve antagonist van de nicotinereceptor)', punten: epp(18, 3), uitleg: 'Minder receptoren kunnen ACh binden: kleinere EPP, mogelijk onder de drempel.' },
        { naam: 'botulinumtoxine', punten: epp(0, 3), uitleg: 'De vesikels met ACh kunnen niet fuseren: er komt geen ACh vrij, dus geen EPP.' },
        { naam: 'nicotine, toegediend vlak vóór de zenuwprikkel (agonist)', punten: epp(30, 3, 22), uitleg: 'Nicotine opent zelf al receptoren: de membraan is vooraf gedepolariseerd en de bijkomende EPP is kleiner.' },
      ],
      mis: 'agonist-antagonist',
    }),
    sectie: 'cb4-neuromusculaire-junctie',
  }
}

// ---------- 12. actiepotentiaal en geneesmiddelen ----------
type ApVorm = { amp?: number; start?: number; duur?: number; rust?: number; herhaal?: boolean }
function apCurve({ amp = 100, start = 2, duur = 1, rust = -70, herhaal = false }: ApVorm): Punt[] {
  const ap = (t: number, t0: number, a: number) => {
    const u = (t - t0) / duur
    if (u < 0) return 0
    if (u < 0.5) return a * Math.sin((u / 0.5) * (Math.PI / 2))
    if (u < 1.6) return a * Math.cos(((u - 0.5) / 1.1) * (Math.PI / 2)) ** 2
    return u < 5 ? -8 * Math.sin(((u - 1.6) / 3.4) * Math.PI) : 0
  }
  return curve(0, 20, (t) => {
    if (amp === 0) return rust + (t > start && t < start + 3 ? 8 * Math.exp(-(t - start)) : 0)
    return rust + ap(t, start, amp) + (herhaal ? ap(t, start + 5, amp) + ap(t, start + 10, amp) : 0)
  }, 200)
}

function actiepotentiaalStoffen(rng: Rng): Opgave {
  return {
    ...familieVraag(rng, {
      assen: { xLabel: 't (ms)', yLabel: 'Vₘ (mV)', x: [0, 20], y: [-85, 45], yTicks: [-70, -40, 0, 40] },
      context: 'Een neuron wordt op t = 2 ms kort gestimuleerd.',
      controle: { naam: 'controle', punten: apCurve({}), uitleg: '' },
      varianten: [
        { naam: 'tetrodotoxine (TTX): blokkeert spanningsgeschakelde Na⁺-kanalen', punten: apCurve({ amp: 0 }), uitleg: 'Zonder Na⁺-influx is er geen actiepotentiaal, alleen de passieve respons op de stimulus.' },
        { naam: 'een K⁺-kanaalblokker (bv. KTX)', punten: apCurve({ duur: 3 }), uitleg: 'Repolarisatie verloopt trager: een veel bredere actiepotentiaal.' },
        { naam: 'aconitine: Na⁺-kanalen blijven te lang open (herhaalde ontladingen)', punten: apCurve({ herhaal: true }), uitleg: 'Aconitine houdt Na⁺-kanalen open: de cel vuurt herhaaldelijk na één stimulus.' },
        { naam: 'een lagere extracellulaire Na⁺-concentratie', punten: apCurve({ amp: 70 }), uitleg: 'E_Na daalt: de piek van de actiepotentiaal is lager.' },
        { naam: 'een hogere extracellulaire K⁺-concentratie (zonder AP-blok)', punten: apCurve({ rust: -60, amp: 90 }), uitleg: 'E_K en dus de rustpotentiaal worden minder negatief.' },
      ],
      mis: 'kanaal-ion',
    }),
    sectie: 'cb4-modulatie-ap-toxines-geneesmiddelen',
  }
}

function refractair(rng: Rng): Opgave {
  const dt = kies([{ t: 0.7, soort: 'absoluut' }, { t: 3, soort: 'relatief' }, { t: 12, soort: 'geen' }], rng)
  const opties = [
    { s: 'absoluut', t: 'Er ontstaat geen tweede actiepotentiaal, hoe sterk de stimulus ook is' },
    { s: 'relatief', t: 'Een tweede actiepotentiaal kan, maar alleen met een sterkere stimulus' },
    { s: 'geen', t: 'Een even sterke stimulus geeft opnieuw een normale actiepotentiaal' },
    { s: 'x', t: 'De tweede actiepotentiaal telt op bij de eerste en wordt dubbel zo hoog' },
  ]
  return {
    vorm: 'grafiekkeuze',
    vraag: `Een neuron vuurt een actiepotentiaal (start t = 2 ms). Een tweede stimulus komt ${fmt(dt.t)} ms na het begin van de eerste. Wat gebeurt er?`,
    visual: { soort: 'grafiek', xLabel: 't (ms)', yLabel: 'Vₘ (mV)', x: [0, 20], y: [-85, 45], reeksen: [{ naam: 'eerste AP', punten: apCurve({}) }], markeringen: [{ x: 2 + dt.t, y: -80, tekst: '↑ 2e stimulus' }], zonderLegende: true },
    opties: opties.map((o) => ({ tekst: o.t, juist: o.s === dt.soort, mis: o.s === dt.soort ? undefined : 'eigenschap-verwisseld' })),
    uitleg: [dt.soort === 'absoluut' ? 'Tijdens de AP zijn de Na⁺-kanalen open of geïnactiveerd: absoluut refractaire periode.' : dt.soort === 'relatief' ? 'Tijdens de na-hyperpolarisatie zijn een deel van de Na⁺-kanalen hersteld en staan K⁺-kanalen nog open: relatief refractair.' : 'De Na⁺-kanalen zijn volledig hersteld.', 'Actiepotentialen summeren nooit (alles-of-niets).'],
    sectie: 'cb4-ionale-basis-actiepotentiaal',
  }
}

// ---------- 13. pH en pHi ----------
const phLast = (laagste: number, herstel: number, eind = 7.2) => curve(0, 100, (t) => (t < 10 ? 7.2 : eind + (laagste - 7.2) * (1 - Math.exp(-(t - 10) / 2)) * Math.exp(-Math.max(0, t - 15) / herstel)), 100)

function pHi(rng: Rng): Opgave {
  const alkalisch = kans(0.4, rng)
  return {
    ...familieVraag(rng, {
      assen: { xLabel: 'tijd', yLabel: 'pHᵢ', x: [0, 100], y: [6.5, 7.8], yTicks: [6.6, 6.9, 7.2, 7.5] },
      context: alkalisch ? 'Op t = 10 krijgt een cel een alkalische belasting (daling van PCO₂).' : 'Op t = 10 krijgt een cel een zure belasting.',
      controle: { naam: 'controle', punten: phLast(alkalisch ? 7.6 : 6.7, 15), uitleg: '' },
      varianten: alkalisch
        ? [
            { naam: 'een blokker van de Cl⁻/HCO₃⁻-uitwisselaar (AE)', punten: phLast(7.6, 5000), uitleg: 'Na een alkalische belasting herstelt de cel door HCO₃⁻ naar buiten te brengen via AE. Zonder AE blijft pHᵢ hoog.' },
            { naam: 'dubbel zo veel Cl⁻/HCO₃⁻-uitwisselaars', punten: phLast(7.6, 5), uitleg: 'Sneller herstel.' },
            { naam: 'een blokker van NHE (amiloride)', punten: phLast(7.6, 15.01), uitleg: 'NHE herstelt zure, niet alkalische belasting.' },
            { naam: 'een grotere alkalische belasting', punten: phLast(7.75, 15), uitleg: 'Grotere uitwijking, zelfde herstelsnelheid.' },
          ]
        : [
            { naam: 'een blokker van de Na⁺/H⁺-uitwisselaar (NHE)', punten: phLast(6.7, 5000), uitleg: 'NHE pompt H⁺ naar buiten na een zure belasting; zonder NHE blijft pHᵢ laag.' },
            { naam: 'dubbel zo veel NHE in de membraan', punten: phLast(6.7, 5), uitleg: 'Sneller herstel.' },
            { naam: 'een Na⁺-vrij extracellulair medium én NHE half geremd', punten: phLast(6.7, 60), uitleg: 'NHE heeft de Na⁺-gradiënt nodig: herstel is veel trager.' },
            { naam: 'een grotere zuurbelasting', punten: phLast(6.55, 15), uitleg: 'Diepere daling, zelfde herstel.' },
          ],
      mis: 'compensatie-richting',
    }),
    sectie: 'cb3-intracellulaire-ph-regulatie',
  }
}

// ---------- 14. ΔG in de tijd bij GLUT1 ----------
function dgTijd(rng: Rng): Opgave {
  const lijn = (fn: (t: number) => number) => curve(0, 100, fn)
  const juist = lijn((t) => -100 * Math.exp(-t / 22))
  const alle = shuffle([
    { juist: true, p: juist, u: 'ΔG begint negatief en nadert 0.' },
    { juist: false, p: lijn((t) => 100 * Math.exp(-t / 22)), u: 'ΔG positief: dan zou glucose niet spontaan binnenkomen.' },
    { juist: false, p: lijn((t) => -100 + 0.001 * t), u: 'ΔG blijft constant: dan verandert de gradiënt niet.' },
    { juist: false, p: lijn((t) => -100 * (1 - Math.exp(-t / 22))), u: 'ΔG wordt steeds negatiever: de gradiënt zou groeien.' },
  ], rng)
  return {
    vorm: 'grafiekkeuze',
    vraag: 'Een cel zonder glucose met GLUT1-transporters wordt op t = 0 in een grote hoeveelheid medium met 5 mM glucose gebracht (glucose wordt niet gemetaboliseerd). Welke grafiek toont ΔG voor de influx van glucose in functie van de tijd?',
    visual: { soort: 'panelen', panelen: alle.map((a, i) => ({ label: 'ABCD'[i], visual: { soort: 'grafiek', xLabel: 't', yLabel: 'ΔG', reeksen: [{ naam: 'ΔG', punten: a.p }], y: [-110, 110], yTicks: [0], xTicks: [], zonderLegende: true } })) },
    vast: true,
    opties: alle.map((a, i) => ({ tekst: `Grafiek ${'ABCD'[i]}`, juist: a.juist, mis: a.juist ? undefined : 'conc-term-vergeten', waarom: a.juist ? undefined : a.u })),
    uitleg: ['ΔG = RT·ln(Cᵢ/Cₒ): bij Cᵢ ≈ 0 is ΔG sterk negatief; naarmate Cᵢ naar Cₒ gaat, nadert ΔG tot 0 (evenwicht). GLUT1 kan een stof niet tegen de gradiënt in brengen.'],
    sectie: 'cb3-geladen-deeltjes-elektrochemische-gradient',
  }
}

// ---------- 15. dosis-respons ----------
function dosisRespons(rng: Rng): Opgave {
  const c = (max: number, ec: number) => curve(-10, -3, (x) => (max * 10 ** x) / (10 ** x + 10 ** ec))
  return {
    ...familieVraag(rng, {
      assen: { xLabel: 'log [agonist] (M)', yLabel: 'respons (%)', x: [-10, -3], y: [0, 110], xTicks: [-10, -9, -8, -7, -6, -5, -4, -3], yTicks: [0, 50, 100] },
      context: 'Dosis-responscurve van een agonist op een weefsel.',
      controle: { naam: 'controle', punten: c(100, -7), uitleg: '' },
      varianten: [
        { naam: 'samen met een competitieve antagonist', punten: c(100, -5.5), uitleg: 'Competitief: de curve schuift naar rechts (lagere sensitiviteit), de maximale respons blijft bereikbaar.' },
        { naam: 'minder receptoren of een niet-competitieve antagonist', punten: c(55, -7), uitleg: 'Lagere maximale respons (responsiviteit), zelfde EC50.' },
        { naam: 'een hogere affiniteit van de receptor (hogere sensitiviteit)', punten: c(100, -8.4), uitleg: 'De curve schuift naar links.' },
        { naam: 'zowel minder receptoren als een competitieve antagonist', punten: c(55, -5.5), uitleg: 'Rechtsverschuiving en lager maximum.' },
      ],
      mis: 'agonist-antagonist',
    }),
    sectie: 'cb5-cellulaire-respons-sensitiviteit-responsiviteit',
  }
}

// ---------- 16. bindingscurven ----------
function bindingscurven(rng: Rng): Opgave {
  const B = shuffle([100, 60], rng)
  const K = shuffle([1, 8], rng)
  const cel = [0, 1].map((i) => ({ B: B[i], K: K[i] }))
  const affiniteit = cel[0].K < cel[1].K ? 'hogere' : 'lagere'
  const aantal = cel[0].B > cel[1].B ? 'meer' : 'minder'
  const optie = (a: string, n: string) => `Cel 1 heeft een ${a} affiniteit en ${n} receptoren dan cel 2`
  const juist = optie(affiniteit, aantal)
  return {
    vorm: 'grafiekkeuze',
    vraag: 'Bindingscurven van hetzelfde ligand op twee celtypes. Wat klopt?',
    visual: { soort: 'grafiek', xLabel: '[L] (nM)', yLabel: 'gebonden ligand', x: [0, 40], y: [0, 110], reeksen: cel.map((c, i) => ({ naam: `cel ${i + 1}`, punten: curve(0, 40, (L) => c.B * f.bezetting(L, c.K)), kleur: i, streep: i === 1 })) },
    opties: ['hogere', 'lagere'].flatMap((a) => ['meer', 'minder'].map((n) => ({ tekst: optie(a, n), juist: optie(a, n) === juist, mis: optie(a, n) === juist ? undefined : 'kd-affiniteit' }))),
    uitleg: ['Het plateau geeft het aantal receptoren; de [L] bij half-maximale binding is de K_d (lage K_d = hoge affiniteit).', `Cel 1: plateau ${cel[0].B}, K_d ≈ ${cel[0].K} nM; cel 2: plateau ${cel[1].B}, K_d ≈ ${cel[1].K} nM.`],
    sectie: 'cb5-binding-aan-receptor-k',
  }
}

// ---------- 17. best geschikte sensor ----------
function sensorCurve(rng: Rng): Opgave {
  const kds = [10, 100, 1000, 10000]
  const volgorde = shuffle(kds, rng)
  const rust = kies([30, 300], rng)
  const doel = rust === 30 ? 100 : 1000
  return {
    vorm: 'grafiekkeuze',
    vraag: `De cytosolische [Ca²⁺] stijgt bij stimulatie van ${rust} nM naar ${rust * 10} nM. Welke sensor (curve) geeft het grootste verschil in bezetting en is dus het best geschikt?`,
    visual: { soort: 'grafiek', xLabel: 'log [Ca²⁺] (nM)', yLabel: 'fractie gebonden', x: [0, 5], y: [0, 1], xTicks: [0, 1, 2, 3, 4, 5], reeksen: volgorde.map((kd, i) => ({ naam: `sensor ${'ABCD'[i]}`, punten: curve(0, 5, (x) => f.bezetting(10 ** x, kd)), kleur: i })), markeringen: [{ x: Math.log10(rust), y: 0.02, tekst: 'rust' }, { x: Math.log10(rust * 10), y: 0.02, tekst: 'piek' }] },
    vast: true,
    opties: volgorde.map((kd, i) => ({ tekst: `Sensor ${'ABCD'[i]}`, juist: kd === doel, mis: kd === doel ? undefined : 'kd-affiniteit', waarom: kd === doel ? undefined : `Bezetting gaat van ${fmt(100 * f.bezetting(rust, kd), 2)} % naar ${fmt(100 * f.bezetting(rust * 10, kd), 2)} %.` })),
    uitleg: [`De beste sensor heeft zijn K_d tussen rust en piek: K_d = ${doel} nM gaat van ${fmt(100 * f.bezetting(rust, doel), 2)} % naar ${fmt(100 * f.bezetting(rust * 10, doel), 2)} %.`],
    sectie: 'cb5-ca-als-second-messenger',
  }
}

const gen = (id: string, titel: string, hoofdstuk: Generator['hoofdstuk'], sectie: string, maak: Generator['maak'], klassieker?: string): Generator => ({ id: `cb:gen:${id}`, titel, hoofdstuk, vaardigheid: 'grafiek', vormen: ['grafiekkeuze'], sectie, klassieker, maak })

export const GRAFIEK_GENERATOREN: Generator[] = [
  gen('iv-meerdere', 'I-V-curven van meerdere kanalen', 3, 'cb3-patch-clamp-stroom-spanningsdiagram', ivMeerdere, 'iv'),
  gen('iv-spanning', 'I-V van spanningsgeschakelde kanalen', 4, 'cb4-spanningsgeschakelde-kanalen-structuur-p', (r) => ivSpanning(r), 'iv'),
  gen('iv-ap', 'I-V-curve en drempel', 4, 'cb4-eenvoudigste-prikkelbare-cel-i', ivActiepotentiaal, 'halothaan'),
  gen('boltzmann', 'P_open-curve verschuiven', 4, 'cb4-spanningsgeschakelde-kanalen-structuur-p', (r) => boltzmannVerschuiving(r), 'popen'),
  gen('mm-isovormen', 'Michaelis-Menten: isovormen', 3, 'cb3-eigenschappen-carriertransport-specificiteit-saturatie', mmIsovormen, 'vmax'),
  gen('mm-remmer', 'Michaelis-Menten: remmers', 3, 'cb3-eigenschappen-carriertransport-specificiteit-saturatie', (r) => mmRemmer(r), 'vmax'),
  gen('ca-signaal', 'Ca²⁺-signaal: piek en plateau', 5, 'cb5-hoe-ontstaat-ca-signaal', (r) => caSignaal(r), 'ca-plateau'),
  gen('kleurstof-curve', 'Opnamecurven en permeabiliteit', 3, 'cb3-hoe-snel-verdwijnt-gradient', (r) => kleurstofCurves(r), 'kleurstof'),
  gen('celvolume-curve', 'Celvolume in de tijd', 3, 'cb3-volumeregulatie-door-cel-rvd', celvolumeCurves, 'volume'),
  gen('smeltpunt', 'Smelttemperatuur en fluïditeit', 2, 'cb2-fluiditeit-membraan', smeltpunt, 'tm'),
  gen('summatie', 'EPSP en IPSP summeren', 4, 'cb4-integratie-epsp-ipsp-czs', (r) => summatie(r)),
  gen('eindplaat', 'Eindplaatpotentiaal', 4, 'cb4-neuromusculaire-junctie', (r) => eindplaat(r), 'epp'),
  gen('ap-stoffen', 'Actiepotentiaal en toxines', 4, 'cb4-modulatie-ap-toxines-geneesmiddelen', (r) => actiepotentiaalStoffen(r)),
  gen('refractair', 'Refractaire periode', 4, 'cb4-ionale-basis-actiepotentiaal', (r) => refractair(r)),
  gen('phi', 'pHᵢ na zure of basische belasting', 3, 'cb3-intracellulaire-ph-regulatie', (r) => pHi(r)),
  gen('dg-tijd', 'ΔG in de tijd', 3, 'cb3-geladen-deeltjes-elektrochemische-gradient', (r) => dgTijd(r), 'dg-tijd'),
  gen('dosis-respons', 'Dosis-responscurven', 5, 'cb5-agonist-antagonist', (r) => dosisRespons(r), 'dosis'),
  gen('binding', 'Bindingscurven', 5, 'cb5-binding-aan-receptor-k', (r) => bindingscurven(r), 'kd'),
  gen('sensor', 'De beste sensor', 5, 'cb5-ca-als-second-messenger', (r) => sensorCurve(r), 'sensor'),
]
