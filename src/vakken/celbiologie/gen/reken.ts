// Rekentrainer: elke generator trekt nieuwe getallen; de uitkomst komt uit fysica.ts.
import type { Rng } from '../../../lib/questions'
import { shuffle } from '../../../lib/questions'
import { fmt, geheel, getalOpties, kans, kies, macht, metNietTeBerekenen, metTeken, neem, reken, wet, GEEN_BEREKENING } from '../basis'
import * as f from '../fysica'
import type { Generator, Moeilijkheid, Opgave, Optie } from '../types'

const aantal = (x: number) => wet(x, 2)

// ---------- ionenstroom → ATP ----------
export function atpOpgave(rng: Rng, m: Moeilijkheid, vast?: { nA: number; ms: number }): Opgave {
  const pomp = vast ? 'nak' : m === 1 ? 'nak' : kies(['nak', 'nak', 'pmca', 'serca'] as const, rng)
  const [nA, ms] = vast ? [vast.nA, vast.ms] : kies([[1.6, 3], [3.2, 3], [4.8, 2], [3.2, 5], [1.6, 6], [6.4, 2.5], [0.8, 3], [4.8, 1], [8, 6]] as const, rng)
  const z = pomp === 'nak' ? 1 : 2
  const per = pomp === 'nak' ? 3 : pomp === 'pmca' ? 1 : 2
  const ionen = f.ionenUitStroom(nA * 1e-9, ms * 1e-3, z)
  const atp = f.atpNodig(ionen, per)
  const ion = pomp === 'nak' ? 'Na⁺' : 'Ca²⁺'
  const pompNaam = pomp === 'nak' ? 'de Na⁺/K⁺-pomp' : pomp === 'pmca' ? 'de PMCA (Ca²⁺-ATPase van de plasmamembraan)' : 'SERCA'
  const waar = pomp === 'serca' ? 'weer in het ER te pompen' : 'weer naar buiten te pompen'
  const inleiding = pomp === 'nak' ? `Tijdens een actiepotentiaal stroomt gedurende ${fmt(ms)} ms een Na⁺-stroom van ${fmt(nA)} nA de cel in.` : `Gedurende ${fmt(ms)} ms stroomt een Ca²⁺-stroom van ${fmt(nA)} nA het cytosol in.`
  const fouten = [
    { waarde: per > 1 ? ionen : ionen / 2, mis: per > 1 ? 'geen-delen-stoichiometrie' : 'eigenschap-verwisseld', waarom: per > 1 ? `Dit is het aantal ${ion}-ionen; er moet nog door ${per} gedeeld worden.` : 'De PMCA pompt maar 1 Ca²⁺ per ATP (SERCA pompt er 2).' },
    { waarde: atp * 1000, mis: 'ms-s-verward', waarom: 'Milliseconden of nanoampère niet correct omgezet.' },
    { waarde: z === 2 ? atp * 2 : atp * 2, mis: z === 2 ? 'valentie-vergeten' : 'rekenfout-factor', waarom: z === 2 ? 'Q/e gebruikt in plaats van Q/(2e): Ca²⁺ draagt twee ladingen.' : 'Factor 2 te veel.' },
    { waarde: atp / 10, mis: 'rekenfout-factor' },
    { waarde: ionen * per, mis: 'geen-delen-stoichiometrie', waarom: 'Vermenigvuldigd in plaats van gedeeld door de stoichiometrie.' },
  ]
  return reken({
    vraag: `${inleiding} Daarna moet ${pompNaam} alle ionen ${waar}. Hoeveel ATP-moleculen zijn daarvoor nodig?`,
    opties: vast ? getalOpties(atp, fouten, aantal, rng) : metNietTeBerekenen(getalOpties(atp, fouten, aantal, rng), rng, 0.2),
    formule: 'Q = ∫I·dt    (e = 1,602·10⁻¹⁹ C)',
    uitleg: [
      `Lading: Q = I·t = ${fmt(nA)}·10⁻⁹ A × ${fmt(ms)}·10⁻³ s = ${wet(nA * ms * 1e-12)} C.`,
      `Aantal ionen: Q/(${z === 2 ? '2·' : ''}e) = ${aantal(ionen)} ${ion}.`,
      `${pomp === 'nak' ? 'De Na⁺/K⁺-pomp verplaatst 3 Na⁺ per ATP' : pomp === 'pmca' ? 'De PMCA verplaatst 1 Ca²⁺ per ATP' : 'SERCA verplaatst 2 Ca²⁺ per ATP'}: ATP = ${aantal(ionen)}/${per} = ${aantal(atp)}.`,
    ],
  })
}

// ---------- ΔV door ionen ----------
export function dvOpgave(rng: Rng, m: Moeilijkheid, vast?: { vorm: 'kubus' | 'bol'; maat: number; n: number; z: number }): Opgave {
  const vorm = vast?.vorm ?? (m === 3 && kans(0.5, rng) ? 'bol' : 'kubus')
  const maat = vast?.maat ?? (vorm === 'kubus' ? kies([10, 20, 20, 30], rng) : kies([5, 10, 20], rng))
  const n = vast?.n ?? kies([1e5, 1e6, 1e6, 3e6], rng)
  const z = vast?.z ?? (m === 1 ? 2 : kies([1, 2, 2], rng))
  const ion = z === 2 ? 'Ca²⁺' : 'Na⁺'
  const A = vorm === 'kubus' ? f.oppervlakKubus(maat) : f.oppervlakBol(maat)
  const dv = f.deltaVmV(n, z, A)
  const toon = (x: number) => `${fmt(x, 2)} mV`
  const fouten = [
    { waarde: f.deltaVmV(n, z === 2 ? 1 : 2, A), mis: 'valentie-vergeten', waarom: z === 2 ? 'Ca²⁺ draagt 2 ladingen per ion.' : 'Na⁺ draagt maar 1 lading.' },
    { waarde: dv * (vorm === 'kubus' ? 6 : 4), mis: 'oppervlak-fout', waarom: vorm === 'kubus' ? 'Slechts één zijvlak gerekend; een kubus heeft er zes.' : 'Oppervlakte van een bol is 4πr², niet πr².' },
    { waarde: dv * 2, mis: 'rekenfout-factor' },
    { waarde: dv * 4, mis: 'straal-diameter', waarom: 'Ribbe/straal en de helft ervan verward (oppervlakte schaalt met het kwadraat).' },
    { waarde: dv / 2, mis: 'rekenfout-factor' },
  ]
  return reken({
    vraag: `Een ${vorm === 'kubus' ? `kubusvormige cel met ribbe ${maat} µm` : `bolvormige cel met straal ${maat} µm`} heeft een membraanpotentiaal van 0 mV. Er stromen ${wet(n)} ${ion}-ionen de cel in. Hoe groot is de verandering van de membraanpotentiaal?`,
    opties: vast ? getalOpties(dv, fouten, toon, rng) : metNietTeBerekenen(getalOpties(dv, fouten, toon, rng), rng, 0.2),
    formule: 'Q = V·C    (C_specifiek = 0,01 pF/µm²)',
    uitleg: [
      `Oppervlakte: ${vorm === 'kubus' ? `6·${maat}² = ${fmt(A, 4)} µm²` : `4π·${maat}² ≈ ${fmt(A, 4)} µm²`}.`,
      `Capaciteit: C = 0,01 pF/µm² × ${fmt(A, 4)} µm² = ${fmt(0.01 * A)} pF.`,
      `Lading: Q = ${wet(n)} × ${z} × 1,6·10⁻¹⁹ C = ${wet(n * z * f.E)} C.`,
      `ΔV = Q/C = ${fmt(dv, 2)} mV (positieve ionen gaan naar binnen: depolarisatie).`,
    ],
  })
}

// ---------- lading uit een stroom-tijdgrafiek ----------
function ladingGrafiek(rng: Rng, m: Moeilijkheid): Opgave {
  const I = kies([1.6, 3.2, 4.8, 6.4], rng)
  const t = kies([2, 3, 4, 6], rng)
  const vorm = m === 1 ? 'blok' : kies(['blok', 'driehoek', 'trapezium'] as const, rng)
  const punten: [number, number][] =
    vorm === 'blok' ? [[0, 0], [1, 0], [1, I], [1 + t, I], [1 + t, 0], [t + 2, 0]] : vorm === 'driehoek' ? [[0, 0], [1, 0], [1 + t / 2, I], [1 + t, 0], [t + 2, 0]] : [[0, 0], [1, 0], [2, I], [1 + t, I], [2 + t, 0], [t + 3, 0]]
  const opp = vorm === 'blok' ? I * t : vorm === 'driehoek' ? (I * t) / 2 : I * t // trapezium: basissen t+1 en t-1
  const ionen = f.ionenUitStroom(opp * 1e-9, 1e-3)
  const vraagAtp = m >= 2 && kans(0.6, rng)
  const juist = vraagAtp ? ionen / 3 : ionen
  const fouten = [
    { waarde: vraagAtp ? ionen : ionen / 3, mis: 'geen-delen-stoichiometrie' },
    { waarde: vorm === 'driehoek' ? juist * 2 : juist / 2, mis: 'grafiek-aflezen', waarom: 'De oppervlakte onder de curve is fout berekend.' },
    { waarde: juist * 1000, mis: 'ms-s-verward' },
    { waarde: juist * 3, mis: 'geen-delen-stoichiometrie' },
  ]
  return reken({
    vraag: `De grafiek toont de grootte van een Na⁺-stroom die een cel binnenkomt. ${vraagAtp ? 'Hoeveel ATP-moleculen heeft de Na⁺/K⁺-pomp nodig om dit Na⁺ weer naar buiten te pompen?' : 'Hoeveel Na⁺-ionen zijn de cel binnengekomen?'}`,
    visual: { soort: 'grafiek', xLabel: 't (ms)', yLabel: 'I (nA)', reeksen: [{ naam: 'Na⁺-stroom', punten }], xTicks: Array.from({ length: Math.floor(punten[punten.length - 1][0]) + 1 }, (_, i) => i), yTicks: [0, I / 2, I], zonderLegende: true },
    opties: getalOpties(juist, fouten, aantal, rng),
    formule: 'Q = ∫I·dt',
    uitleg: [
      `Q = oppervlakte onder de curve = ${fmt(opp)} nA·ms = ${wet(opp * 1e-12)} C.`,
      `Aantal ionen = Q/e = ${aantal(ionen)}.`,
      ...(vraagAtp ? [`ATP = ionen/3 = ${aantal(ionen / 3)}.`] : []),
    ],
  })
}

// ---------- diffusietijd en -afstand ----------
function diffusie(rng: Rng, m: Moeilijkheid): Opgave {
  const dim = m === 1 ? 3 : kies([1, 2, 3, 3] as const, rng)
  const dimTekst = dim === 3 ? 'in drie dimensies (in het weefsel)' : dim === 2 ? 'in twee dimensies (in het vlak van een membraan)' : 'in één dimensie (langs een dunne uitloper)'
  const D = kies([1, 2, 5, 10], rng) * 1e-6
  const dUm = kies([30, 60, 120, 300], rng)
  const d = dUm * 1e-4
  const formule = 'd_rms = √(2Dt) (1D), √(4Dt) (2D), √(6Dt) (3D)'
  if (m === 3 && kans(0.35, rng)) {
    const k = kies([2, 3, 10], rng)
    const t0 = kies([2, 5, 20], rng)
    const juist = t0 * k * k
    return reken({
      vraag: `Een molecule doet er gemiddeld ${t0} ms over om door diffusie ${dUm} µm af te leggen. Hoe lang doet ze er gemiddeld over om ${dUm * k} µm af te leggen?`,
      opties: getalOpties(juist, [{ waarde: t0 * k, mis: 'kwadraat-vergeten', waarom: 'De tijd is evenredig met het kwadraat van de afstand.' }, { waarde: t0 * Math.sqrt(k), mis: 'kwadraat-vergeten' }, { waarde: t0 * k ** 3, mis: 'rekenfout-factor' }, { waarde: t0 * 2 * k, mis: 'rekenfout-factor' }], (x) => `${fmt(x, 3)} ms`, rng),
      formule,
      uitleg: [`t is evenredig met d². De afstand wordt ${k}× groter, dus de tijd ${k * k}× langer: ${fmt(juist)} ms.`],
    })
  }
  if (m >= 2 && kans(0.35, rng)) {
    const t = kies([1, 10, 100, 3600], rng)
    const juist = f.diffusieAfstand(t, D, dim) * 1e4
    const toon = (x: number) => `${fmt(x, 2)} µm`
    return reken({
      vraag: `Een stof met diffusiecoëfficiënt ${wet(D)} cm²/s diffundeert ${dimTekst}. Hoe ver geraakt een molecule gemiddeld in ${t} s?`,
      opties: getalOpties(juist, [{ waarde: f.diffusieAfstand(t, D, dim === 1 ? 3 : 1) * 1e4, mis: 'dimensie-diffusie' }, { waarde: 2 * dim * D * t * 1e4, mis: 'kwadraat-vergeten', waarom: 'De wortel vergeten.' }, { waarde: juist * 10, mis: 'ms-s-verward' }, { waarde: juist / 10, mis: 'ms-s-verward' }], toon, rng),
      formule,
      uitleg: [`d = √(${2 * dim}·D·t) = √(${2 * dim} × ${wet(D)} × ${t}) cm = ${wet(juist * 1e-4)} cm = ${fmt(juist, 2)} µm.`],
    })
  }
  const t = f.diffusieTijd(d, D, dim)
  const toon = (x: number) => (x >= 120 ? `${fmt(x / 60, 2)} min` : x < 0.5 ? `${fmt(x * 1000, 2)} ms` : `${fmt(x, 2)} s`)
  return reken({
    vraag: `Een tumorcel scheidt een signaalmolecule af (D = ${wet(D)} cm²/s) dat ${dimTekst} diffundeert. Hoe lang duurt het gemiddeld voor het ${dUm} µm heeft afgelegd?`,
    opties: getalOpties(t, [{ waarde: f.diffusieTijd(d, D, dim === 1 ? 3 : 1), mis: 'dimensie-diffusie' }, { waarde: t * 100, mis: 'ms-s-verward', waarom: 'µm niet correct naar cm omgezet.' }, { waarde: t / 100, mis: 'ms-s-verward' }, { waarde: t * 10, mis: 'rekenfout-factor' }, { waarde: f.diffusieTijd(d, D, 2) === t ? t * 2 : f.diffusieTijd(d, D, 2), mis: 'dimensie-diffusie' }], toon, rng),
    formule,
    uitleg: [`Zet alles in cm: ${dUm} µm = ${wet(d)} cm.`, `t = d²/(${2 * dim}D) = (${wet(d)})² / (${2 * dim} × ${wet(D)}) = ${toon(t)}.`],
  })
}

// ---------- flux en permeabiliteit ----------
function flux(rng: Rng, m: Moeilijkheid): Opgave {
  if (m >= 2 && kans(0.4, rng)) {
    const k = kies([2, 3, 4], rng)
    const wat = kies(['beta', 'dx', 'D'] as const, rng)
    const naam = wat === 'beta' ? 'de partitiecoëfficiënt β' : wat === 'dx' ? 'de dikte Δx van de membraan' : 'de diffusiecoëfficiënt D in de membraan'
    const omhoog = wat !== 'dx'
    const opties: Optie[] = [
      { tekst: `P wordt ${k}× groter`, juist: omhoog },
      { tekst: `P wordt ${k}× kleiner`, juist: !omhoog, mis: omhoog ? 'rekenfout-factor' : undefined },
      { tekst: `P wordt ${k * k}× groter`, mis: 'schaal-exponent' },
      { tekst: 'P verandert niet', mis: 'eigenschap-verwisseld', waarom: 'Elk van D, β en Δx komt in P = Dβ/Δx voor.' },
    ]
    return reken({
      vraag: `Van twee stoffen verschilt enkel ${naam}: die is voor stof 2 ${k}× groter dan voor stof 1. Wat geldt voor de permeabiliteit P van stof 2?`,
      opties,
      formule: 'J = −P·(Cᵢ − Cₒ)  met  P = D·β/Δx',
      uitleg: [`P = Dβ/Δx: P is recht evenredig met D en β en omgekeerd evenredig met Δx. Dus P wordt ${k}× ${omhoog ? 'groter' : 'kleiner'}.`],
    })
  }
  const P = kies([1, 2, 5], rng) * kies([1e-6, 1e-5], rng)
  const co = kies([1, 5, 10, 20], rng)
  const ci = kans(0.5, rng) ? 0 : co * kies([2, 3, 0.2], rng)
  const J = -P * (ci - co) * 1e-6 // mM = 1e-6 mol/cm³
  const naarBinnen = co > ci
  const richting = naarBinnen ? 'de cel in' : 'de cel uit'
  const toon = (x: number) => `${wet(Math.abs(x), 2)} mol/(cm²·s), ${(x > 0) === J > 0 ? richting : naarBinnen ? 'de cel uit' : 'de cel in'}`
  const fouten: Optie[] = [
    { tekst: toon(-J), mis: 'richting-omgekeerd', waarom: 'De netto flux loopt van hoge naar lage concentratie.' },
    { tekst: toon(J * 1000), mis: 'ms-s-verward', waarom: '1 mM = 10⁻⁶ mol/cm³.' },
    { tekst: toon((J * (ci + co)) / Math.abs(ci - co) === J ? J / 1000 : (J * (ci + co)) / Math.abs(ci - co)), mis: 'rekenfout-factor', waarom: 'Het concentratieverschil, niet de som.' },
  ]
  return reken({
    vraag: `De permeabiliteitscoëfficiënt van een membraan voor stof X is ${wet(P)} cm/s. Buiten de cel is [X] = ${fmt(co)} mM, binnen ${fmt(ci)} mM. Hoe groot is de flux van X en in welke richting?`,
    vast: false,
    opties: [{ tekst: toon(J), juist: true }, ...fouten],
    formule: 'J = −P·(Cᵢ − Cₒ)',
    uitleg: [`1 mM = 10⁻⁶ mol/cm³.`, `J = −${wet(P)} × (${fmt(ci)} − ${fmt(co)})·10⁻⁶ = ${wet(J, 2)} mol/(cm²·s).`, `Netto ${richting}: van hoge naar lage concentratie.`],
  })
}

// ---------- kleurstof in een cel ----------
export function kleurstofOpgave(rng: Rng, m: Moeilijkheid, vast?: { vorm: 'bol' | 'kubus'; maat: number; P: number; t: number; c: number; richting: 'in' | 'uit' }): Opgave {
  const vorm = vast?.vorm ?? (m === 3 && kans(0.4, rng) ? 'kubus' : 'bol')
  // kies maat en P zo dat tau een mooi getal is
  const [maat, P] = vast ? [vast.maat, vast.P] : vorm === 'bol' ? kies([[30, 1e-6], [15, 1e-6], [30, 5e-7], [60, 2e-6], [15, 5e-6]] as const, rng) : kies([[60, 1e-6], [30, 1e-6], [60, 2e-6], [12, 1e-6]] as const, rng)
  const tau = vorm === 'bol' ? f.tauBol(maat * 1e-4, P) : f.tauKubus(maat * 1e-4, P)
  const n = vast ? vast.t / tau : kies([1, 2, 2], rng)
  const t = Math.round(tau * n)
  const c = vast?.c ?? kies([200, 100, 400], rng)
  const richting = vast?.richting ?? (kans(0.5, rng) ? 'in' : 'uit')
  const rest = Math.exp(-n) // e^-1 = 0,37 en e^-2 = 0,14 zoals op het formularium
  const e = n === 1 ? 0.37 : n === 2 ? 0.14 : rest
  const juist = richting === 'in' ? c * (1 - e) : c * e
  const alle = [c * 0.14, c * 0.37, c * 0.63, c * 0.86]
  const toon = (x: number) => `${fmt(Math.round(x), 3)} µM`
  const misVan = (x: number): Pick<Optie, 'mis' | 'waarom'> => {
    if (Math.abs(x - (c - juist)) < 1) return { mis: 'in-uit-verward', waarom: 'Dit hoort bij de omgekeerde situatie (cel vol/leeg verwisseld), of het is ΔC in plaats van Cᵢ.' }
    return { mis: 'r3-vergeten', waarom: 'Dit krijg je met een verkeerde τ (andere waarde van t/τ).' }
  }
  const opties: Optie[] = alle.map((x) => (Math.abs(x - juist) < 1 ? { tekst: toon(x), juist: true } : { tekst: toon(x), ...misVan(x) }))
  const cel = vorm === 'bol' ? `bolvormige cel met straal ${maat} µm` : `kubusvormige cel met ribbe ${maat} µm`
  const situatie =
    richting === 'in'
      ? `Een ${cel} bevindt zich in een beker met isotone oplossing. Aan de oplossing wordt kleurstof A toegevoegd tot een concentratie van ${c} µM (de cel bevat in het begin geen kleurstof).`
      : `Een ${cel} bevat kleurstof A in een concentratie van ${c} µM en wordt in een grote hoeveelheid isotone oplossing zonder kleurstof gebracht.`
  return reken({
    vraag: `${situatie} De permeabiliteitscoëfficiënt voor A is ${wet(P)} cm/s. Hoe groot is de intracellulaire concentratie van A na ${t} s?`,
    opties,
    formule: 'ΔC(t) = ΔC(0)·e^(−t/τ)  met  τ = V_cel/(A_cel·P)',
    uitleg: [
      `τ = V/(A·P) = ${vorm === 'bol' ? 'r/(3P)' : 'a/(6P)'} = ${wet(maat * 1e-4)} cm / (${vorm === 'bol' ? 3 : 6} × ${wet(P)} cm/s) = ${fmt(tau, 4)} s.`,
      `t/τ = ${fmt(n)}, dus e^(−t/τ) = ${fmt(e, 2)} (formularium).`,
      richting === 'in' ? `Cᵢ = ${c} × (1 − ${fmt(e, 2)}) = ${toon(juist)}.` : `Cᵢ = ${c} × ${fmt(e, 2)} = ${toon(juist)}.`,
    ],
  })
}

// ---------- osmolariteit: isotoon maken ----------
const gram = (mol: number, M: number) => Math.round(mol * M * 10) / 10

export function isotoonOpgave(rng: Rng, m: Moeilijkheid, vast?: 'water1450' | 'zout5l'): Opgave {
  const variant = vast ?? (m === 1 ? 'water' : kies(['water', 'water', 'zout'] as const, rng))
  if (variant === 'water' || variant === 'water1450') {
    const [nNa, nK, nGl] = variant === 'water1450' ? [0.5, 0.2, 0.05] : kies([[0.2, 0.05, 0.1], [0.3, 0.1, 0.1], [0.3, 0.2, 0.2], [0.5, 0.2, 0.05], [0.4, 0.15, 0.1]] as const, rng)
    const V0 = variant === 'water1450' ? 1 : kies([1, 1, 2], rng)
    const na = gram(nNa * V0, 58)
    const k = gram(nK * V0, 75)
    const gl = gram(nGl * V0, 180)
    const osm = Math.round((2 * nNa + 2 * nK + nGl) * 1000)
    const eind = Math.round(osm / 290) * V0
    const juist = eind - V0
    const opties: Optie[] = [
      { tekst: `Hypertoon: voeg ${fmt(juist)} liter water toe`, juist: true },
      { tekst: `Hypertoon: voeg ${fmt(eind)} liter water toe`, mis: 'water-of-eindvolume', waarom: `${fmt(eind)} l is het eindvolume; je had al ${fmt(V0)} l.` },
      { tekst: `Hypertoon: voeg ${fmt(Math.max(V0, Math.round((nNa + nK + nGl) / 0.29) * V0 - V0))} liter water toe`, mis: 'nacl-1-osmol', waarom: 'NaCl en KCl leveren elk 2 osmol per mol.' },
      { tekst: `Hypotoon: voeg ${fmt(gl)} g glucose toe`, mis: 'molariteit-niet-gedeeld', waarom: `De osmolariteit is ${osm} mOsm, veel hoger dan 290.` },
    ]
    // vang dubbele teksten op
    if (new Set(opties.map((o) => o.tekst)).size < 4) opties[2] = { tekst: `Hypertoon: voeg ${fmt(juist + 2 * V0)} liter water toe`, mis: 'rekenfout-factor' }
    return reken({
      vraag: `Je lost ${fmt(na)} g NaCl (M = 58), ${fmt(k)} g KCl (M = 75) en ${fmt(gl)} g glucose (M = 180) op in water tot ${fmt(V0)} liter. Hoe maak je deze oplossing isotoon?`,
      opties,
      vast: false,
      uitleg: [
        `NaCl: ${fmt(na)}/58 = ${fmt(nNa * V0)} mol → ${fmt(2 * nNa * V0)} osmol.`,
        `KCl: ${fmt(k)}/75 = ${fmt(nK * V0)} mol → ${fmt(2 * nK * V0)} osmol.`,
        `Glucose: ${fmt(gl)}/180 = ${fmt(nGl * V0)} mol → ${fmt(nGl * V0)} osmol.`,
        `Samen ${fmt(osm * V0 / 1000)} osmol in ${fmt(V0)} l = ${osm} mOsm. Isotoon ≈ 290 mOsm → eindvolume ≈ ${fmt(eind)} l, dus ${fmt(juist)} l water toevoegen.`,
      ],
    })
  }
  const V = variant === 'zout5l' ? 5 : kies([2, 4, 5, 10], rng)
  const nK = variant === 'zout5l' ? 0.2 : kies([0.1, 0.2], rng)
  const nGl = variant === 'zout5l' ? 0.05 : kies([0.05, 0.1], rng) * (V === 10 ? 2 : 1)
  const al = (2 * nK + nGl) / V // osmol/l
  const zout = kans(0.75, rng) || variant === 'zout5l' ? 'NaCl' : 'glucose'
  const doel = 0.29
  const nodigOsmol = (doel - al) * V
  const grammen = zout === 'NaCl' ? (nodigOsmol / 2) * 58 : nodigOsmol * 180
  const toon = (x: number) => `${fmt(x, 2)} g`
  return reken({
    vraag: `Een waterige oplossing van ${V} liter bevat ${fmt(gram(nGl, 180))} g glucose (M = 180) en ${fmt(gram(nK, 75))} g KCl (M = 75). Hoeveel gram ${zout} (M = ${zout === 'NaCl' ? 58 : 180}) moet je toevoegen om de oplossing isotoon (≈ 290 mOsm) te maken?`,
    opties: getalOpties(grammen, [{ waarde: grammen * 2, mis: 'nacl-1-osmol' }, { waarde: grammen / V, mis: 'molariteit-niet-gedeeld' }, { waarde: zout === 'NaCl' ? (doel / 2) * V * 58 : doel * V * 180, mis: 'gegeven-gemist', waarom: 'De al aanwezige deeltjes vergeten af te trekken.' }, { waarde: grammen / 2, mis: 'rekenfout-factor' }], toon, rng),
    uitleg: [
      `Al aanwezig: KCl ${fmt(nK)} mol → ${fmt(2 * nK)} osmol; glucose ${fmt(nGl)} osmol; samen ${fmt(al * 1000)} mOsm.`,
      `Nog nodig: ${fmt((doel - al) * 1000)} mOsm × ${V} l = ${fmt(nodigOsmol)} osmol.`,
      zout === 'NaCl' ? `NaCl geeft 2 osmol per mol: ${fmt(nodigOsmol / 2)} mol × 58 = ${toon(grammen)}.` : `Glucose: ${fmt(nodigOsmol)} mol × 180 = ${toon(grammen)}.`,
    ],
  })
}

// ---------- osmolariteit versus toniciteit ----------
function toniciteit(rng: Rng, m: Moeilijkheid): Opgave {
  const na = kies([75, 100, 145, 150, 200], rng)
  const extra = m === 1 ? 'ureum' : kies(['ureum', 'ureum', 'glucose'] as const, rng)
  const x = extra === 'ureum' ? kies([50, 100, 200, 300], rng) : kies([50, 100], rng)
  const osm = 2 * na + x
  const eff = 2 * na + (extra === 'ureum' ? 0 : x)
  const kl = (v: number) => (v > 310 ? 'hyper' : v < 280 ? 'hypo' : 'iso')
  const naam = (o: string, t: string) => `${o}osmotisch en ${t}toon`
  const juist = naam(kl(osm), kl(eff))
  const alle = shuffle(['iso', 'hyper', 'hypo'].flatMap((o) => ['iso', 'hyper', 'hypo'].map((t) => naam(o, t))), rng).filter((n) => n !== juist)
  const verward = naam(kl(osm), kl(osm))
  const fouten = [...(verward !== juist ? [verward] : []), ...alle.filter((n) => n !== verward)].slice(0, 3)
  return reken({
    vraag: `Een cel (intracellulair ≈ 290 mOsm) wordt in een oplossing van ${na} mM NaCl met ${x} mM ${extra} gebracht. Hoe noem je deze oplossing ten opzichte van de cel?`,
    vast: false,
    opties: [{ tekst: juist, juist: true }, ...fouten.map((t) => ({ tekst: t, mis: t === verward ? 'ureum-effectief' : 'nacl-1-osmol' }))],
    uitleg: [
      `Osmolariteit telt álle deeltjes: 2×${na} + ${x} = ${osm} mOsm → ${kl(osm)}osmotisch.`,
      `Toniciteit telt alleen de niet-penetrerende deeltjes${extra === 'ureum' ? ' (ureum gaat door de membraan en telt niet)' : ''}: ${eff} mOsm → ${kl(eff)}toon.`,
      kl(eff) === 'hyper' ? 'De cel krimpt.' : kl(eff) === 'hypo' ? 'De cel zwelt.' : 'Het celvolume blijft uiteindelijk gelijk.',
    ],
  })
}

// ---------- celvolume na osmotische schok ----------
function volume(rng: Rng, m: Moeilijkheid): Opgave {
  const V0 = kies([600, 900, 1000, 1200, 2000], rng)
  const nacl = kies([75, 100, 200, 300, 450], rng)
  const ureum = m === 1 ? 0 : kies([0, 0, 100, 200], rng)
  const C = 2 * nacl
  const juist = (V0 * 300) / C
  const toon = (v: number) => `${fmt(v, 3)} µm³`
  return reken({
    vraag: `Een cel met een volume van ${V0} µm³ en een intracellulaire osmolariteit van 300 mOsm wordt in een oplossing met ${nacl} mM NaCl${ureum ? ` en ${ureum} mM ureum` : ''} gebracht. Hoe groot is het celvolume bij het nieuwe evenwicht (zonder volumeregulatie)?`,
    opties: getalOpties(juist, [{ waarde: (V0 * C) / 300, mis: 'tonic-richting', waarom: 'Verhouding omgekeerd: V_f/V₀ = C₀/C_nieuw.' }, { waarde: (V0 * 300) / nacl, mis: 'nacl-1-osmol' }, { waarde: (V0 * 300) / (C + ureum), mis: 'ureum-effectief' }, { waarde: V0, mis: 'tonic-richting' }], toon, rng),
    formule: 'V_finaal/V₀ = C₀/C_nieuw',
    uitleg: [`Effectieve osmolariteit buiten: 2×${nacl} = ${C} mOsm${ureum ? ' (ureum telt niet: het verdeelt zich over beide zijden)' : ''}.`, `V = ${V0} × 300/${C} = ${toon(juist)}.`],
  })
}

// ---------- Darrow-Yannet ----------
function darrow(rng: Rng, m: Moeilijkheid): Opgave {
  const icv = kies([20, 25, 28], rng)
  const ecv = kies([12, 15, 17], rng)
  const liters = kies([2, 3, 4], rng)
  const nacl = kies(m === 1 ? [0, 145, 300] : [0, 75, 100, 120, 145, 200, 300], rng)
  const glu = nacl === 145 ? 0 : 0
  const osm = 290
  const inOsm = 2 * nacl + glu
  const na = f.darrowYannet(icv, ecv, osm, liters, inOsm)
  const voor = { icv, ecv, osm }
  const oplossing = nacl === 0 ? 'zuiver water' : `een oplossing van ${nacl} mM NaCl`
  const type = Math.abs(inOsm - osm) <= 10 ? 'iso' : inOsm > osm ? 'hyper' : inOsm === 0 ? 'water' : 'hypo'
  const uitleg = [
    `Het infuus heeft ${inOsm} mOsm (NaCl telt dubbel) en komt eerst in het ECV; NaCl gaat niet in de cellen.`,
    `Nieuwe osmolariteit overal: (${icv + ecv}×${osm} + ${liters}×${inOsm}) / ${icv + ecv + liters} = ${fmt(na.osm)} mOsm.`,
    `ICV = ${icv}×${osm}/${fmt(na.osm)} = ${fmt(na.icv)} l (${metTeken(na.icv - icv, 2)} l); ECV = ${fmt(na.ecv)} l (${metTeken(na.ecv - ecv, 2)} l).`,
  ]
  const vraag = `Een patiënt heeft een ICV van ${icv} l en een ECV van ${ecv} l, beide ${osm} mOsm. Via een infuus krijgt de patiënt ${liters} l ${oplossing} toegediend.`
  if (kans(0.5, rng)) {
    // juiste diagram kiezen
    const kandidaten = [
      { na, juist: true as const },
      { na: { icv: icv + (liters * icv) / (icv + ecv), ecv: ecv + (liters * ecv) / (icv + ecv), osm: (osm * (icv + ecv)) / (icv + ecv + liters) }, mis: 'darrow-compartiment' },
      { na: { icv, ecv: ecv + liters, osm }, mis: 'darrow-compartiment' },
      { na: { icv: icv - liters / 2, ecv: ecv + liters * 1.5, osm: osm + 25 }, mis: 'tonic-richting' },
      { na: { icv: icv + liters, ecv, osm: osm - 25 }, mis: 'darrow-compartiment' },
      { na: { icv: icv + liters / 2, ecv: ecv + liters * 1.5, osm: osm + 20 }, mis: 'tonic-richting' },
    ]
    const sleutel = (k: (typeof kandidaten)[number]) => `${k.na.icv.toFixed(0)}-${k.na.ecv.toFixed(0)}-${(k.na.osm / 8).toFixed(0)}`
    const gekozen: typeof kandidaten = [kandidaten[0]]
    for (const k of shuffle(kandidaten.slice(1), rng)) if (gekozen.length < 4 && !gekozen.some((g) => sleutel(g) === sleutel(k))) gekozen.push(k)
    const volgorde = shuffle(gekozen, rng)
    return {
      vorm: 'grafiekkeuze',
      vraag: `${vraag} Welk Darrow-Yannet-diagram geeft het nieuwe evenwicht (stippellijn) het best weer?`,
      visual: { soort: 'panelen', panelen: volgorde.map((k, i) => ({ label: 'ABCD'[i], visual: { soort: 'darrow', voor, na: k.na } })) },
      vast: true,
      opties: volgorde.map((k, i) => ({ tekst: `Diagram ${'ABCD'[i]}`, juist: 'juist' in k, mis: 'mis' in k ? k.mis : undefined })),
      uitleg,
    }
  }
  const dI = na.icv - icv
  const klasse = (d: number) => (Math.abs(d) < 0.05 ? 'blijft gelijk' : d < 0 ? 'daalt' : d > liters + 0.05 ? 'stijgt met meer dan' : 'stijgt met minder dan')
  const wie = kans(0.5, rng) ? 'ICV' : 'ECV'
  const d = wie === 'ICV' ? dI : na.ecv - ecv
  const tekst = (k: string) => (k.startsWith('stijgt met') ? `Het ${wie} ${k} ${liters} l` : `Het ${wie} ${k}`)
  const alle = ['stijgt met meer dan', 'stijgt met minder dan', 'blijft gelijk', 'daalt']
  const juistK = Math.abs(d - liters) < 0.05 ? null : klasse(d)
  const opties: Optie[] = alle.map((k) => ({ tekst: tekst(k), juist: k === juistK, mis: k === juistK ? undefined : type === 'hyper' || type === 'hypo' ? 'tonic-richting' : 'darrow-compartiment' }))
  if (juistK === null) opties[0] = { tekst: `Het ${wie} stijgt met precies ${liters} l`, juist: true }
  return reken({ vraag: `${vraag} Wat gebeurt er met het ${wie}?`, opties, visual: { soort: 'darrow', voor }, uitleg, vorm: 'mc' })
}

// ---------- Darrow-Yannet omgekeerd ----------
function darrowOmgekeerd(rng: Rng): Opgave {
  const soorten = [
    { tekst: 'zuiver water', osm: 0 },
    { tekst: 'een isotone NaCl-oplossing (145 mM)', osm: 290 },
    { tekst: 'een hypertone NaCl-oplossing (450 mM)', osm: 900 },
    { tekst: 'een hypotone NaCl-oplossing (75 mM)', osm: 150 },
  ]
  const i = geheel(0, 3, rng)
  const icv = kies([20, 25], rng)
  const ecv = kies([15, 20], rng)
  const liters = kies([4, 5, 6], rng)
  const na = f.darrowYannet(icv, ecv, 290, liters, soorten[i].osm)
  return {
    vorm: 'grafiekkeuze',
    vraag: `Het Darrow-Yannet-diagram toont de toestand vóór (volle lijn) en na (stippellijn) een infuus van ${liters} l. Wat werd toegediend?`,
    visual: { soort: 'darrow', voor: { icv, ecv, osm: 290 }, na },
    opties: soorten.map((s, k) => ({ tekst: s.tekst, juist: k === i, mis: k === i ? undefined : 'darrow-compartiment' })),
    uitleg: [`ICV verandert met ${metTeken(na.icv - icv, 2)} l, ECV met ${metTeken(na.ecv - ecv, 2)} l en de osmolariteit wordt ${fmt(na.osm)} mOsm.`, 'Zuiver water verdeelt zich over beide compartimenten volgens hun volume; isotoon NaCl blijft volledig extracellulair; hypertoon NaCl trekt water uit de cellen; hypotoon NaCl vergroot beide, het ECV het meest.'],
  }
}

// ---------- Van 't Hoff en Starling ----------
function osmotischeDruk(rng: Rng, m: Moeilijkheid): Opgave {
  const variant = m === 1 ? 'druk' : kies(['druk', 'sigma', 'starling'] as const, rng)
  if (variant === 'druk') {
    const dC = kies([1, 5, 10, 25, 100], rng)
    const juist = f.vantHoff(dC, 310) / 1000
    const toon = (x: number) => `${fmt(x, 2)} kPa`
    return reken({
      vraag: `Over een semipermeabele membraan is er een concentratieverschil van ${dC} mM van een stof die niet door de membraan kan. Hoe groot is het osmotisch drukverschil bij 37 °C (310 K)?`,
      opties: getalOpties(juist, [{ waarde: juist * 1000, mis: 'ms-s-verward', waarom: '1 mM = 1 mol/m³; de uitkomst van RTΔC is dan in Pa.' }, { waarde: (f.R * 37 * dC) / 1000, mis: 'rekenfout-factor', waarom: 'Temperatuur in kelvin invullen, niet in °C.' }, { waarde: juist / 1000, mis: 'ms-s-verward' }, { waarde: juist * 2, mis: 'rekenfout-factor' }], toon, rng),
      formule: 'Δπ = R·T·ΔC_solute',
      uitleg: [`ΔC = ${dC} mM = ${dC} mol/m³.`, `Δπ = 8,315 × 310 × ${dC} = ${fmt(juist * 1000)} Pa = ${toon(juist)}.`],
    })
  }
  if (variant === 'sigma') {
    const s = kies([0, 0.25, 0.5, 0.75, 1], rng)
    const verh = fmt(1 - s, 2)
    const toon = (x: number) => fmt(x, 2)
    return reken({
      vraag: `Voor een stof is P_solute/P_water = ${verh}. Hoe groot is de reflectiecoëfficiënt σ van de membraan voor deze stof?`,
      opties: getalOpties(s, [{ waarde: 1 - s, mis: 'richting-omgekeerd', waarom: 'σ = 1 − P_solute/P_water.' }, { waarde: s + 0.25 > 1 ? s - 0.5 : s + 0.25 }, { waarde: s === 0 ? 0.1 : s / 2 }, { waarde: s === 1 ? 0.9 : 2 - s }], toon, rng),
      formule: 'σ = 1 − P_solute/P_water',
      uitleg: [`σ = 1 − ${verh} = ${fmt(s, 2)}. σ = 1: de stof wordt volledig tegengehouden en is volledig osmotisch actief; σ = 0: de stof telt niet mee.`],
    })
  }
  const dpi = kies([25, 28, 30], rng)
  const dP = kies([10, 15, 35, 45], rng)
  const s = kies([1, 0.9], rng)
  const netto = s * dpi - dP
  const opties: Optie[] = [
    { tekst: netto > 0 ? 'Water gaat in de richting van de osmotische druk (reabsorptie)' : 'Water wordt in de richting van de hydrostatische druk geperst (filtratie)', juist: true },
    { tekst: netto > 0 ? 'Water wordt in de richting van de hydrostatische druk geperst (filtratie)' : 'Water gaat in de richting van de osmotische druk (reabsorptie)', mis: 'richting-omgekeerd' },
    { tekst: 'Er is geen netto waterverplaatsing', mis: 'rekenfout-factor' },
    { tekst: GEEN_BEREKENING + ' (K_f ontbreekt)', mis: 'onnodig-opgegeven', waarom: 'K_f bepaalt de grootte van de flux, niet de richting.' },
  ]
  return reken({
    vraag: `Over een capillairwand is σ = ${fmt(s)}, het osmotisch drukverschil Δπ = ${dpi} mmHg en het hydrostatisch drukverschil ΔP = ${dP} mmHg (in tegengestelde richting werkend). Wat gebeurt er met het water?`,
    opties,
    vorm: 'mc',
    vast: false,
    formule: 'J_v = K_f·(σ·Δπ − ΔP)',
    uitleg: [`σΔπ − ΔP = ${fmt(s)}×${dpi} − ${dP} = ${fmt(netto)} mmHg → ${netto > 0 ? 'de osmotische drijfkracht wint' : 'de hydrostatische druk wint'}.`],
  })
}

// ---------- Nernst, drijvende kracht, richting ----------
type Ion = { naam: string; z: number; xo: number; xi: number }
export const IONEN: Ion[] = [
  { naam: 'K⁺', z: 1, xo: 5, xi: 150 },
  { naam: 'K⁺', z: 1, xo: 15, xi: 150 },
  { naam: 'Na⁺', z: 1, xo: 150, xi: 15 },
  { naam: 'Na⁺', z: 1, xo: 145, xi: 14.5 },
  { naam: 'Cl⁻', z: -1, xo: 120, xi: 12 },
  { naam: 'Cl⁻', z: -1, xo: 120, xi: 120 },
  { naam: 'Cl⁻', z: -1, xo: 125, xi: 10 },
  { naam: 'Ca²⁺', z: 2, xo: 1, xi: 0.0001 },
  { naam: 'Ca²⁺', z: 2, xo: 2, xi: 0.0002 },
]
const conc = (x: number) => (x < 0.001 ? `${fmt(x * 1e6)} nM` : `${fmt(x)} mM`)
const mv = (x: number) => `${metTeken(Math.round(x))} mV`

function nernstVraag(rng: Rng, m: Moeilijkheid): Opgave {
  const ion = kies(m === 1 ? IONEN.slice(0, 6) : IONEN, rng)
  const E = f.nernst(ion.xo, ion.xi, ion.z)
  const uitleg = [`E = (60/z)·log([X]ₒ/[X]ᵢ) = (60/${ion.z})·log(${conc(ion.xo)}/${conc(ion.xi)}) = ${mv(E)}.`]
  const formule = 'E_X ≈ (60/z)·log([X]ₒ/[X]ᵢ)  (mV)'
  if (m === 1 || kans(0.35, rng)) {
    return reken({
      vraag: `Voor ${ion.naam} is de extracellulaire concentratie ${conc(ion.xo)} en de intracellulaire ${conc(ion.xi)}. Hoe groot is de evenwichtspotentiaal?`,
      opties: getalOpties(E, [{ waarde: -E, mis: ion.z < 0 ? 'teken-z' : 'nernst-omgekeerd' }, { waarde: E * Math.abs(ion.z) * (Math.abs(ion.z) === 2 ? 1 : 2), mis: ion.z === 2 ? 'valentie-vergeten' : 'rekenfout-factor' }, { waarde: E * Math.LN10, mis: 'ln-log' }, { waarde: E === 0 ? 60 : E / 2, mis: 'rekenfout-factor' }, { waarde: E === 0 ? -60 : E + (E > 0 ? 30 : -30) }], mv, rng),
      formule,
      uitleg,
    })
  }
  const Vm = kies([-90, -70, -60, -40, 0, 20], rng)
  const dk = Vm - E
  if (kans(0.4, rng)) {
    return reken({
      vraag: `${ion.naam}: [X]ₒ = ${conc(ion.xo)}, [X]ᵢ = ${conc(ion.xi)}, Vₘ = ${mv(Vm)}. Hoe groot is de drijvende kracht voor ${ion.naam}?`,
      opties: getalOpties(dk, [{ waarde: -dk, mis: 'drijvende-kracht-omgekeerd', waarom: 'Drijvende kracht = Vₘ − E_X.' }, { waarde: Vm + E, mis: 'teken-z' }, { waarde: E, mis: 'gegeven-gemist', waarom: 'Dat is de evenwichtspotentiaal, niet de drijvende kracht.' }, { waarde: Vm - f.nernst(ion.xi, ion.xo, ion.z), mis: 'nernst-omgekeerd' }], mv, rng),
      formule: formule + '    drijvende kracht = Vₘ − E_X',
      uitleg: [...uitleg, `Drijvende kracht = Vₘ − E = ${mv(Vm)} − (${mv(E)}) = ${mv(dk)}.`],
    })
  }
  // richting van stroom en flux
  if (Math.abs(dk) < 1) return nernstVraag(rng, m)
  const stroomUit = dk > 0 // I = g·(Vm − E): positief = uitwaarts, voor kationen én anionen
  const fluxUit = ion.z > 0 ? dk > 0 : dk < 0
  const optie = (su: boolean, fu: boolean) => `${su ? 'Uitwaartse' : 'Inwaartse'} stroom, ${ion.naam} stroomt netto ${fu ? 'naar buiten' : 'naar binnen'}`
  const juist = optie(stroomUit, fluxUit)
  const opties: Optie[] = [true, false].flatMap((su) => [true, false].map((fu) => ({ tekst: optie(su, fu), juist: optie(su, fu) === juist, mis: optie(su, fu) === juist ? undefined : ion.z < 0 ? 'stroom-flux-anion' : 'richting-omgekeerd' })))
  return reken({
    vraag: `In een cel met Vₘ = ${mv(Vm)} openen ${ion.naam}-kanalen ([X]ₒ = ${conc(ion.xo)}, [X]ᵢ = ${conc(ion.xi)}). Wat geldt voor de stroom en de ionenflux?`,
    vorm: 'mc',
    vast: false,
    opties,
    formule: 'I_X = g_X·(Vₘ − E_X)',
    uitleg: [...uitleg, `I = g·(Vₘ − E): Vₘ − E = ${mv(dk)}, dus de stroom is ${stroomUit ? 'positief (uitwaarts)' : 'negatief (inwaarts)'}.`, `${ion.z < 0 ? 'Bij een anion is de stroomrichting tegengesteld aan de richting van de ionen: ' : 'Bij een kation volgen de ionen de stroomrichting: '}${ion.naam} gaat ${fluxUit ? 'naar buiten' : 'naar binnen'}.`],
  })
}

// ---------- gewogen Vm ----------
const ENa = 60
const EK = -60
export function vmOpgave(rng: Rng, m: Moeilijkheid, vast?: { gK: number; gNa: number; vraag: 'K' | 'Cl' | 'drempel' }): Opgave {
  const basis = 'Intracellulair: 150 mM KCl en 15 mM NaCl. Extracellulair: 15 mM KCl en 150 mM NaCl. Andere ionen laat je buiten beschouwing.'
  const soort = vast?.vraag ?? (m === 1 ? 'Vm' : kies(['Vm', 'K', 'Na', 'Cl', 'drempel'] as const, rng))
  const [gK, gNa] = vast ? [vast.gK, vast.gNa] : kies([[9, 1], [6, 3], [5, 1], [8, 2], [3, 3], [2, 4], [4, 1]] as const, rng)
  const Vm = f.vmGewogen([{ g: gK, E: EK }, { g: gNa, E: ENa }])
  const uitlegE = `E_K = 60·log(15/150) = −60 mV, E_Na = +60 mV, E_Cl = 0 mV (165 mM aan beide kanten).`
  const formule = 'Vₘ = (g_K·E_K + g_Na·E_Na + g_Cl·E_Cl)/(g_K + g_Na + g_Cl)'
  if (soort === 'drempel') {
    const drempel = kies([-30, -20, 0], rng)
    const th = vast ? -30 : drempel
    const gk = vast ? 9 : kies([9, 6, 12], rng)
    // (gk·(−60) + g·60)/(gk+g) = th → g = gk(th+60)/(60−th)
    const g = (gk * (th + 60)) / (60 - th)
    const toon = (x: number) => `${fmt(x, 2)} nS`
    return reken({
      vraag: `${basis} g_K = ${gk} nS en g_Cl = 0. De drempelpotentiaal is ${th} mV. Hoe groot moet g_Na minstens worden opdat er een actiepotentiaal ontstaat?`,
      opties: getalOpties(g, [{ waarde: gk, mis: 'gewogen-gemiddelde', waarom: 'Bij g_Na = g_K komt Vₘ op 0 mV.' }, { waarde: g * 2, mis: 'rekenfout-factor' }, { waarde: (gk * (60 - th)) / (th + 60 || 1), mis: 'nernst-omgekeerd' }, { waarde: g * 4, mis: 'rekenfout-factor' }, { waarde: g / 3, mis: 'rekenfout-factor' }], toon, rng),
      formule,
      uitleg: [uitlegE, `Stel Vₘ = ${th}: (${gk}·(−60) + g·60)/(${gk} + g) = ${th}.`, `g_Na = ${toon(g)}.`],
    })
  }
  const doel = soort === 'Vm' ? Vm : soort === 'K' ? Vm - EK : soort === 'Na' ? Vm - ENa : Vm - 0
  const wat = soort === 'Vm' ? 'de membraanpotentiaal' : `de drijvende kracht voor ${soort === 'K' ? 'K⁺' : soort === 'Na' ? 'Na⁺' : 'Cl⁻'}`
  return reken({
    vraag: `Voor een epitheelcel geldt: ${basis} g_K = ${gK} nS, g_Na = ${gNa} nS, g_Cl = 0 nS. Hoe groot is ${wat}?`,
    opties: getalOpties(doel, [{ waarde: Vm, mis: 'gegeven-gemist', waarom: 'Dat is Vₘ zelf.' }, { waarde: -doel, mis: 'drijvende-kracht-omgekeerd' }, { waarde: f.vmGewogen([{ g: gNa, E: EK }, { g: gK, E: ENa }]), mis: 'gewogen-gemiddelde' }, { waarde: soort === 'K' ? EK : soort === 'Na' ? ENa : 0, mis: 'gewogen-gemiddelde' }, { waarde: doel + 20 }, { waarde: doel - 20 }], mv, rng),
    formule,
    uitleg: [uitlegE, `Vₘ = (${gK}·(−60) + ${gNa}·60)/${gK + gNa} = ${mv(Vm)}.`, ...(soort === 'Vm' ? [] : [`Drijvende kracht = Vₘ − E = ${mv(doel)}.`])],
  })
}

// ---------- omkeerpotentiaal van een niet-selectief kanaal ----------
function erev(rng: Rng): Opgave {
  const [pk, pna] = kies([[2, 1], [1, 2], [3, 1], [1, 3], [1, 1]] as const, rng)
  const E = f.vmGewogen([{ g: pk, E: EK }, { g: pna, E: ENa }])
  const intervallen = ['E_rev ≤ E_K (−60 mV)', 'E_K (−60 mV) < E_rev < −10 mV', '−10 mV ≤ E_rev ≤ +10 mV', '+10 mV < E_rev < E_Na (+60 mV)']
  const idx = E <= -60 ? 0 : E < -10 ? 1 : E <= 10 ? 2 : 3
  const verh = pk === pna ? 'P_K = P_Na' : pk > pna ? `P_K = ${pk}·P_Na` : `P_Na = ${pna}·P_K`
  return reken({
    vraag: `Een ligandgestuurd niet-selectief kationkanaal is permeabel voor Na⁺ en K⁺ met ${verh}. Extracellulair: 150 mM Na⁺ en 15 mM K⁺; intracellulair: 15 mM Na⁺ en 150 mM K⁺. Wat geldt voor de omkeerpotentiaal?`,
    vorm: 'mc',
    opties: intervallen.map((t, i) => ({ tekst: t, juist: i === idx, mis: i === idx ? undefined : i === 0 ? 'gewogen-gemiddelde' : 'eigenschap-verwisseld' })),
    uitleg: ['E_K = −60 mV en E_Na = +60 mV. De omkeerpotentiaal ligt altijd tussen beide en dichter bij het ion met de grootste permeabiliteit.', `Bij ${verh}: E_rev ≈ ${mv(E)}.`],
    formule: 'Vₘ = Σ g·E / Σ g',
  })
}

// ---------- single-channel: welk ion en welke γ ----------
function kanaalstroom(rng: Rng, m: Moeilijkheid): Opgave {
  const kanalen = [
    { ion: 'K⁺', E: -89 },
    { ion: 'Na⁺', E: 60 },
    { ion: 'Cl⁻', E: 0 },
    { ion: 'Ca²⁺', E: 120 },
  ]
  const concTekst = 'K⁺: 150 mM binnen, 5 mM buiten · Na⁺: 15 mM binnen, 150 mM buiten · Cl⁻: 120 mM binnen en buiten · Ca²⁺: 100 nM binnen, 1 mM buiten.'
  const j = geheel(0, 3, rng)
  const V = kies([-40, 20, 40, -20].filter((v) => Math.abs(v - kanalen[j].E) >= 20), rng)
  const gamma = kies([10, 20, 25, 50, 100], rng)
  const i = (gamma * (V - kanalen[j].E)) / 1000 // pS × mV = fA → pA
  const opties: Optie[] = kanalen.map((k, idx) => {
    const nodig = (i * 1000) / (V - k.E)
    if (idx === j) return { tekst: `Een ${k.ion}-selectief kanaal met γ = ${gamma} pS`, juist: true }
    let g = nodig > 0 ? gamma * kies([2, 5], rng) : gamma
    if (Math.abs((g * (V - k.E)) / 1000 - i) < 0.05) g *= 3
    return { tekst: `Een ${k.ion}-selectief kanaal met γ = ${fmt(g, 2)} pS`, mis: nodig > 0 ? 'rekenfout-factor' : 'drijvende-kracht-omgekeerd', waarom: nodig > 0 ? `Met die γ krijg je i = ${fmt((g * (V - k.E)) / 1000, 2)} pA.` : `Bij ${k.ion} heeft de stroom bij ${mv(V)} het andere teken (E = ${mv(k.E)}).` }
  })
  if (m === 1) {
    return reken({
      vraag: `Een ${kanalen[j].ion}-kanaal (E = ${mv(kanalen[j].E)}) heeft een geleidbaarheid van ${gamma} pS. Hoe groot is de stroom door één open kanaal bij Vₘ = ${mv(V)}?`,
      opties: getalOpties(i, [{ waarde: -i, mis: 'drijvende-kracht-omgekeerd' }, { waarde: (gamma * V) / 1000, mis: 'gegeven-gemist', waarom: 'De evenwichtspotentiaal vergeten.' }, { waarde: (gamma * (V + kanalen[j].E)) / 1000, mis: 'teken-z' }, { waarde: i * 1000, mis: 'ms-s-verward' }], (x) => `${metTeken(x, 2)} pA`, rng),
      formule: 'i_X = γ_X·(Vₘ − E_X)',
      uitleg: [`i = ${gamma} pS × (${mv(V)} − (${mv(kanalen[j].E)})) = ${metTeken(i, 2)} pA.`],
    })
  }
  return reken({
    vraag: `In een patch-clampmeting bij Vₘ = ${mv(V)} meet je door één kanaal een stroom van ${metTeken(i, 3)} pA. ${concTekst} Welk kanaal is dit?`,
    vorm: 'mc',
    vast: false,
    opties,
    formule: 'i_X = γ_X·(Vₘ − E_X)',
    uitleg: [`E_K ≈ −89 mV, E_Na = +60 mV, E_Cl = 0 mV, E_Ca = +120 mV.`, `Voor ${kanalen[j].ion}: γ = i/(Vₘ − E) = ${metTeken(i)} pA / (${V - kanalen[j].E} mV) = ${gamma} pS. Een γ moet positief zijn.`],
  })
}

// ---------- macroscopische stroom ----------
function stroomMacro(rng: Rng): Opgave {
  const N = kies([1000, 2000, 5000, 10000], rng)
  const P = kies([0.1, 0.2, 0.5, 0.8], rng)
  const gamma = kies([10, 20, 25, 50], rng)
  const dV = kies([40, 50, 80, 100], rng)
  const I = (N * P * gamma * dV) / 1e6 // pS·mV = fA; /1e6 → nA
  const toon = (x: number) => `${fmt(x, 2)} nA`
  return reken({
    vraag: `Een cel heeft ${N} identieke kanalen met γ = ${gamma} pS en P_open = ${fmt(P)}. De drijvende kracht bedraagt ${dV} mV. Hoe groot is de totale stroom?`,
    opties: getalOpties(I, [{ waarde: I / P, mis: 'gegeven-gemist', waarom: 'P_open vergeten.' }, { waarde: I * 1000, mis: 'ms-s-verward' }, { waarde: (gamma * dV) / 1e6, mis: 'gegeven-gemist', waarom: 'Dit is de stroom door maar één kanaal.' }, { waarde: I / 10 }, { waarde: I * P, mis: 'rekenfout-factor' }], toon, rng),
    formule: 'g_X = N·P_open·γ_X   en   I_X = g_X·(Vₘ − E_X)',
    uitleg: [`g = N·P_open·γ = ${N}×${fmt(P)}×${gamma} pS = ${fmt((N * P * gamma) / 1000)} nS.`, `I = g × ${dV} mV = ${fmt((N * P * gamma * dV) / 1000)} pA = ${toon(I)}.`],
  })
}

// ---------- P_open uit een registratie / Boltzmann ----------
function popen(rng: Rng, m: Moeilijkheid): Opgave {
  const formule = 'P_open = t_open/t_totaal   ·   P_open = 1/(1 + e^(−(Vₘ − V½)/V_s))'
  if (m === 1 || kans(0.45, rng)) {
    const p = kies([0.1, 0.2, 0.25, 0.4, 0.5, 0.6, 0.75], rng)
    const T = 40
    const open = Math.round(p * T)
    const blokken = kies([2, 3, 4], rng)
    const duur = open / blokken
    const gat = (T - open) / blokken
    const punten: [number, number][] = [[0, 0]]
    let x = 0
    for (let k = 0; k < blokken; k++) {
      x += gat / 2
      punten.push([x, 0], [x, 1], [x + duur, 1], [x + duur, 0])
      x += duur + gat / 2
      punten.push([x, 0])
    }
    return reken({
      vraag: 'De grafiek toont een registratie van één ionenkanaal (0 = dicht, 1 = open). Hoe groot is P_open?',
      visual: { soort: 'grafiek', xLabel: 't (ms)', yLabel: 'kanaal', reeksen: [{ naam: 'single channel', punten }], x: [0, 40], y: [0, 1.3], xTicks: [0, 5, 10, 15, 20, 25, 30, 35, 40], yTicks: [0, 1], zonderLegende: true },
      opties: getalOpties(open / T, [{ waarde: 1 - open / T, mis: 'grafiek-aflezen', waarom: 'Dat is de fractie dicht.' }, { waarde: open / (T - open), mis: 'rekenfout-factor', waarom: 'Delen door de totale tijd, niet door de dichte tijd.' }, { waarde: duur / T, mis: 'grafiek-aflezen', waarom: 'Alle openingen optellen.' }, { waarde: Math.min(0.95, open / T + 0.15) }], (v) => fmt(v, 2), rng),
      formule,
      uitleg: [`Totale open tijd = ${fmt(open)} ms van ${T} ms: P_open = ${fmt(open / T, 2)}.`],
    })
  }
  const Vh = kies([-40, -30, -20], rng)
  const Vs = kies([5, 8, 10], rng)
  const k = kies([-2, -1, 0, 1, 2], rng)
  const V = Vh + k * Vs
  const juist = f.boltzmann(V, Vh, Vs)
  const waarden = [0.12, 0.27, 0.5, 0.73, 0.88]
  const opties: Optie[] = neem(waarden.filter((w) => Math.abs(w - juist) > 0.02), 3, rng).map((w) => ({ tekst: fmt(w, 2), mis: Math.abs(w - (1 - juist)) < 0.02 ? 'teken-z' : 'rekenfout-factor' }))
  opties.push({ tekst: fmt(juist, 2), juist: true })
  opties.sort((a, b) => Number(a.tekst.replace(',', '.')) - Number(b.tekst.replace(',', '.')))
  return reken({
    vraag: `Voor een spanningsgeschakeld kanaal is V½ = ${Vh} mV en V_s = ${Vs} mV. Hoe groot is P_open bij Vₘ = ${V} mV?`,
    opties,
    formule,
    uitleg: [`(Vₘ − V½)/V_s = ${k}.`, `P_open = 1/(1 + e^(${-k})) = ${fmt(juist, 2)}.`, 'Bij Vₘ = V½ staat het kanaal de helft van de tijd open.'],
  })
}

// ---------- P_open uit metingen: welke curve? ----------
function popenCurve(rng: Rng): Opgave {
  const spanningen = [-60, -40, -20, 0]
  const Vh = kies([-40, -30, -20], rng)
  const Vs = kies([8, 10], rng)
  const curves = shuffle(
    [
      { Vh, Vs, juist: true },
      { Vh: Vh - 20, Vs, juist: false },
      { Vh: Vh + 20, Vs, juist: false },
      { Vh, Vs: Vs * 3, juist: false },
    ],
    rng,
  )
  const metingen = spanningen.map((V) => `${V} mV: ${Math.round(f.boltzmann(V, Vh, Vs) * 100)} ms open op 100 ms`)
  const x = Array.from({ length: 41 }, (_, i) => -90 + i * 3)
  return {
    vorm: 'grafiekkeuze',
    vraag: 'Bij vier spanningen werd van één kanaaltype gemeten hoelang het open stond. Welke curve past bij deze metingen?',
    sub: metingen.join('\n'),
    visual: { soort: 'grafiek', xLabel: 'Vₘ (mV)', yLabel: 'P_open', reeksen: curves.map((c, i) => ({ naam: `curve ${'abcd'[i]}`, punten: x.map((V) => [V, f.boltzmann(V, c.Vh, c.Vs)] as [number, number]), streep: i % 2 === 1, kleur: i })), x: [-90, 30], y: [0, 1], xTicks: [-80, -60, -40, -20, 0, 20], yTicks: [0, 0.25, 0.5, 0.75, 1] },
    vast: true,
    opties: curves.map((c, i) => ({ tekst: `Curve ${'abcd'[i]}`, juist: c.juist, mis: c.juist ? undefined : 'grafiek-aflezen' })),
    uitleg: [`P_open = t_open/t_totaal: ${spanningen.map((V) => fmt(f.boltzmann(V, Vh, Vs), 2)).join(' · ')} bij −60, −40, −20 en 0 mV.`, 'Zet die punten op de grafiek: alleen één curve gaat door alle vier (schrap eerst de curves die bij één punt duidelijk niet kloppen).'],
    formule: 'P_open = t_open/t_totaal',
  }
}

// ---------- binomiaal ----------
function binomiaal(rng: Rng, m: Moeilijkheid): Opgave {
  const n = kies(m === 1 ? [2, 3] : [3, 4, 5], rng)
  const p = kies([0.5, 0.1, 0.2], rng)
  const minstens = m === 3 && kans(0.5, rng)
  const k = minstens ? 1 : geheel(0, n, rng)
  const juist = minstens ? 1 - f.binomiaal(n, 0, p) : f.binomiaal(n, k, p)
  const toon = (x: number) => `${fmt(x * 100, 2)} %`
  return reken({
    vraag: `Een stukje membraan bevat ${n} identieke, onafhankelijke kanalen, elk met P_open = ${fmt(p)}. Hoe groot is de kans dat er op een bepaald ogenblik ${minstens ? 'minstens 1 kanaal' : `precies ${k} kanaal(en)`} open ${minstens || k === 1 ? 'staat' : 'staan'}?`,
    opties: getalOpties(juist, [{ waarde: p ** Math.max(1, k), mis: 'gegeven-gemist', waarom: 'De dichte kanalen en het aantal combinaties vergeten.' }, { waarde: f.binomiaal(n, 0, p), mis: 'richting-omgekeerd' }, { waarde: Math.min(0.99, p * n), mis: 'rekenfout-factor' }, { waarde: p ** k * (1 - p) ** (n - k), mis: 'gegeven-gemist', waarom: 'Het aantal combinaties (n boven k) vergeten.' }, { waarde: 1 - juist }], toon, rng),
    formule: 'P[X = k] = (n boven k)·p^k·q^(n−k)',
    uitleg: [minstens ? `P(minstens 1) = 1 − P(0) = 1 − ${fmt(1 - p)}^${n} = ${toon(juist)}.` : `(${n} boven ${k})·${fmt(p)}^${k}·${fmt(1 - p)}^${n - k} = ${toon(juist)}.`],
  })
}

// ---------- ΔG: maagzuur ----------
export function maagOpgave(rng: Rng, m: Moeilijkheid, vast?: { pHbuiten: number; Vm: number; mmol: number }): Opgave {
  const pH = vast?.pHbuiten ?? kies([1, 2], rng)
  const Vm = vast?.Vm ?? (m === 1 ? -70 : kies([-70, -50, -60, -40], rng))
  const mmol = vast?.mmol ?? kies([5, 10, 20, 50], rng)
  const perMol = -f.deltaG(10 ** -7, 10 ** -pH, 1, Vm) // J/mol voor transport naar buiten
  const J = (perMol * mmol) / 1000
  const toon = (x: number) => `${fmt(x, 2)} J`
  return reken({
    vraag: `Een maag is gevuld met maagsap met pH ${pH}. Wat is de energetische kost om ${mmol} mmol protonen vanuit het maagepitheel (pHᵢ = 7) naar het maagsap te transporteren, als over de apicale membraan Vₘ = ${Vm} mV?`,
    opties: getalOpties(J, [{ waarde: ((6000 * (7 - pH) + 100 * Vm) * mmol) / 1000, mis: 'teken-zfv', waarom: 'De spanning werkt hier mee tégen: H⁺ naar buiten gaat ook tegen de elektrische gradiënt in.' }, { waarde: (6000 * (7 - pH) * mmol) / 1000, mis: 'conc-term-vergeten', waarom: 'De elektrische term vergeten.' }, { waarde: J * 10, mis: 'ms-s-verward' }, { waarde: J * 2, mis: 'rekenfout-factor' }, { waarde: J / 2, mis: 'rekenfout-factor' }], toon, rng),
    formule: 'ΔG ≈ 6000·log(Cᵢ/Cₒ) + z·100·Vₘ  (J/mol, Vₘ in mV)',
    uitleg: [
      `Voor influx: ΔG = 6000·log(10⁻⁷/10${macht(-pH)}) + 1·100·(${Vm}) = ${fmt(-6000 * (7 - pH))} + ${fmt(100 * Vm)} = ${fmt(-perMol)} J/mol.`,
      `Transport naar buiten (maagsap) kost dus +${fmt(perMol)} J/mol.`,
      `Voor ${mmol} mmol = ${fmt(mmol / 1000)} mol: ${toon(J)}.`,
    ],
  })
}

// ---------- ΔG algemeen ----------
function dgAlgemeen(rng: Rng, m: Moeilijkheid): Opgave {
  const stof = kies([{ n: 'glucose', z: 0 }, { n: 'Na⁺', z: 1 }, { n: 'K⁺', z: 1 }, { n: 'Cl⁻', z: -1 }, { n: 'Ca²⁺', z: 2 }, { n: 'een aminozuur met lading −1', z: -1 }], rng)
  const verh = kies([-2, -1, 1, 2], rng) // log(Ci/Co)
  const co = verh > 0 ? 1 : 10 ** -verh
  const ci = verh > 0 ? 10 ** verh : 1
  const Vm = kies([-90, -70, -60, -30], rng)
  const dG = f.deltaG(ci, co, stof.z, Vm)
  if (Math.abs(dG) < 500) return dgAlgemeen(rng, m)
  const toon = (x: number) => `${metTeken(x / 1000, 3)} kJ/mol`
  const gegevens = `[X]ᵢ = ${fmt(ci)} mM, [X]ₒ = ${fmt(co)} mM en Vₘ = ${Vm} mV`
  const uitleg = [`ΔG(in) = 6000·log(${fmt(ci)}/${fmt(co)}) + (${stof.z})·100·(${Vm}) = ${fmt(6000 * verh)} + ${fmt(stof.z * 100 * Vm)} = ${fmt(dG)} J/mol.`, `ΔG ${dG < 0 ? '< 0: influx verloopt passief' : '> 0: influx vergt energie (actief)'}.`]
  const formule = 'ΔG = RT·ln(Cᵢ/Cₒ) + zF·Vₘ ≈ 6000·log(Cᵢ/Cₒ) + z·100·Vₘ'
  if (m === 1 || kans(0.5, rng)) {
    return reken({
      vraag: `Stof X is ${stof.n}. ${gegevens}. Hoe groot is ΔG voor het transport van X de cel in?`,
      opties: getalOpties(dG, [{ waarde: 6000 * verh - stof.z * 100 * Vm, mis: stof.z === 0 ? 'rekenfout-factor' : 'teken-zfv' }, { waarde: -dG, mis: 'richting-omgekeerd' }, { waarde: 6000 * verh, mis: 'conc-term-vergeten' }, { waarde: -6000 * verh + stof.z * 100 * Vm, mis: 'nernst-omgekeerd' }, { waarde: dG * Math.LN10, mis: 'ln-log' }], toon, rng),
      formule,
      uitleg,
    })
  }
  const opties: Optie[] = [
    { tekst: 'Influx is passief (ΔG < 0)', juist: dG < 0 },
    { tekst: 'Influx is actief (ΔG > 0)', juist: dG > 0 },
    { tekst: 'X is in elektrochemisch evenwicht', mis: 'conc-term-vergeten' },
    { tekst: 'Dat hangt af van het aantal transporters', mis: 'vmax-affiniteit', waarom: 'Het aantal transporters bepaalt de snelheid, niet de richting.' },
  ].map((o) => ({ ...o, mis: o.juist ? undefined : o.mis ?? 'actief-passief' }))
  return reken({ vraag: `Stof X is ${stof.n}. ${gegevens}. Wat geldt voor het transport van X de cel in?`, vorm: 'mc', vast: false, opties, formule, uitleg })
}

// ---------- wat heb je minimaal nodig ----------
function minimaleGegevens(rng: Rng): Opgave {
  const geval = kies(
    [
      { stof: 'een ion', juist: 'Intra- en extracellulaire concentratie, valentie van het ion en membraanpotentiaal', waarom: 'ΔG = RT·ln(Cᵢ/Cₒ) + zFVₘ: het teken hangt af van de concentratieverhouding, z en Vₘ; de temperatuur schaalt alleen de eerste term en je gebruikt de standaardwaarde (6000·log).' },
      { stof: 'een ongeladen molecule zoals glucose', juist: 'Alleen de intra- en extracellulaire concentratie', waarom: 'z = 0, dus de elektrische term valt weg: enkel de concentratiegradiënt telt.' },
    ],
    rng,
  )
  const opties = [
    'Alleen de intra- en extracellulaire concentratie',
    'Intra- en extracellulaire concentratie, valentie van het ion en membraanpotentiaal',
    'Intra- en extracellulaire concentratie, valentie en temperatuur',
    'Membraanpotentiaal, valentie en temperatuur',
  ]
  return reken({
    vraag: `Wat heb je minimaal nodig om te bepalen of het transport van ${geval.stof} over de membraan actief of passief verloopt?`,
    vorm: 'mc',
    vast: false,
    opties: opties.map((t) => ({ tekst: t, juist: t === geval.juist, mis: t === geval.juist ? undefined : 'conc-term-vergeten' })),
    uitleg: [geval.waarom],
    formule: 'ΔG = RT·ln(Cᵢ/Cₒ) + zF·Vₘ',
  })
}

// ---------- buffers ----------
export function bufferOpgave(rng: Rng, m: Moeilijkheid, vast?: number): Opgave {
  const variant = vast != null ? 'max' : m === 1 ? 'max' : kies(['max', 'fout', 'fosfaat', 'halfweg'] as const, rng)
  const formule = 'β = 2,3·[TB]·[H⁺]·K/([H⁺] + K)²   ·   pH = pK + log([base]/[zuur])'
  if (variant === 'max') {
    const tb = vast ?? kies([10, 20, 40, 50, 100], rng)
    const juist = f.betaMax(tb)
    const toon = (x: number) => `${fmt(x, 2)} mM per pH-eenheid`
    return reken({
      vraag: `De totale bufferconcentratie [TB] is ${tb} mM. Hoeveel bedraagt de maximale buffercapaciteit?`,
      opties: getalOpties(juist, [{ waarde: 2.3 * tb, mis: 'buffer-formule', waarom: 'Bij pH = pK is [H⁺]K/([H⁺]+K)² = ¼.' }, { waarde: juist / 10, mis: 'rekenfout-factor' }, { waarde: (2.3 * tb) / 2, mis: 'buffer-formule' }, { waarde: juist * 4 / 10, mis: 'rekenfout-factor' }, { waarde: tb / 2 }], toon, rng),
      formule,
      uitleg: [`β is maximaal bij pH = pK ([H⁺] = K): [H⁺]K/([H⁺]+K)² = ¼.`, `β_max = 2,3 × ${tb} × ¼ = ${toon(juist)}.`],
    })
  }
  const pK = kies([6.4, 8.4], rng)
  const fys = 7.4
  const verh = 10 ** (fys - pK) // base/zuur
  if (variant === 'fout') {
    const tb = kies([20, 40], rng)
    const juisteOpties = [
      `Bij pH = ${fmt(pK)} is [base] = ½ [TB]`,
      `Als [TB] = ${tb} mM, is de maximale buffercapaciteit ${fmt(f.betaMax(tb), 2)} mM per pH-eenheid`,
      `Als [TB] verdubbelt (bij gelijke pH), verdubbelen zowel [zuur] als [base]`,
      verh > 1 ? 'Bij de fysiologische extracellulaire pH is [base] = 10 × [zuur]' : 'Bij de fysiologische extracellulaire pH is [zuur] = 10 × [base]',
    ]
    const vals = kies(
      [
        { i: 3, t: verh > 1 ? 'Bij de fysiologische extracellulaire pH is [zuur] = 10 × [base]' : 'Bij de fysiologische extracellulaire pH is [base] = 10 × [zuur]', mis: 'hh-omgekeerd' },
        { i: 2, t: 'Als [TB] verdubbelt (bij gelijke pH), halveren zowel [zuur] als [base]', mis: 'eigenschap-verwisseld' },
        { i: 1, t: `Als [TB] = ${tb} mM, is de maximale buffercapaciteit ${fmt(2.3 * tb, 2)} mM per pH-eenheid`, mis: 'buffer-formule' },
      ],
      rng,
    )
    return reken({
      vraag: `Een buffer heeft pK = ${fmt(pK)}. Welke uitspraak is FOUT?`,
      vorm: 'niet',
      vast: false,
      opties: juisteOpties.map((t, i) => (i === vals.i ? { tekst: vals.t, juist: true, mis: undefined } : { tekst: t, mis: vals.mis, waarom: 'Deze uitspraak is juist.' })),
      formule,
      uitleg: [`pH = pK + log([base]/[zuur]). Bij pH = 7,4 is [base]/[zuur] = 10^(7,4 − ${fmt(pK)}) = ${fmt(verh, 2)}.`, `Maximale β = 0,575·[TB]; bij gelijke pH is de verdeling zuur/base vast, dus beide schalen mee met [TB].`],
    })
  }
  if (variant === 'halfweg') {
    const dpH = kies([1, -1], rng)
    const tb = kies([20, 40, 100], rng)
    const juist = f.betaBuffer(tb, 6.4 + dpH, 6.4)
    const toon = (x: number) => `${fmt(x, 2)} mM/pH`
    return reken({
      vraag: `Een buffer (pK = 6,4) heeft [TB] = ${tb} mM. Hoe groot is de buffercapaciteit bij pH ${fmt(6.4 + dpH)}?`,
      opties: getalOpties(juist, [{ waarde: f.betaMax(tb), mis: 'buffer-formule', waarom: 'Dat is β bij pH = pK.' }, { waarde: 2.3 * tb, mis: 'buffer-formule' }, { waarde: f.betaMax(tb) / 2, mis: 'rekenfout-factor' }, { waarde: juist / 10, mis: 'rekenfout-factor' }], toon, rng),
      formule,
      uitleg: [`Eén pH-eenheid van pK is [H⁺] = ${dpH > 0 ? '0,1·K' : '10·K'}: [H⁺]K/([H⁺]+K)² = 0,1/1,21 ≈ 0,083.`, `β ≈ 2,3 × ${tb} × 0,083 = ${toon(juist)}: veel lager dan de maximale ${fmt(f.betaMax(tb), 2)}.`],
    })
  }
  const base = kies([20, 40], rng)
  const zuur = base / 10
  const hcl = (base - zuur) / 2
  const s1waar = kans(0.5, rng)
  const s2waar = kans(0.5, rng)
  const op: Opgave = {
    vorm: 'stellingen',
    vraag: `Een fosfaatbuffer bevat ${zuur} mM H₂PO₄⁻ en ${base} mM HPO₄²⁻ (pK = 6,4).`,
    sub: `Stelling 1: De pH van deze oplossing is ${s1waar ? '7,4' : '5,4'}.\nStelling 2: Toevoegen van ${hcl} mM HCl doet de pH dalen tot ${s2waar ? '6,4' : '5,4'}.`,
    vast: true,
    opties: ['Enkel stelling 1 is juist', 'Enkel stelling 2 is juist', 'Beide stellingen zijn juist', 'Beide stellingen zijn fout'].map((t, i) => {
      const j = s1waar ? (s2waar ? 2 : 0) : s2waar ? 1 : 3
      return { tekst: t, juist: i === j, mis: i === j ? undefined : 'hh-omgekeerd' }
    }),
    uitleg: [`pH = 6,4 + log(${base}/${zuur}) = 7,4.`, `${hcl} mM HCl zet ${hcl} mM HPO₄²⁻ om in H₂PO₄⁻: ${zuur + hcl} mM van elk, dus pH = pK = 6,4.`],
    formule,
  }
  return op
}

// ---------- Henderson-Hasselbalch en zuur-basestoornissen ----------
function zuurBase(rng: Rng, m: Moeilijkheid): Opgave {
  const g = kies(
    [
      { type: 'Respiratoire acidose', pco2: 60, hco3: 26, oorzaak: 'hypoventilatie bij een longprobleem' },
      { type: 'Respiratoire alkalose', pco2: 20, hco3: 22, oorzaak: 'hyperventilatie bij een paniekaanval' },
      { type: 'Metabole acidose', pco2: 40, hco3: 12, oorzaak: 'opstapeling van zuren in het bloed' },
      { type: 'Metabole alkalose', pco2: 40, hco3: 36, oorzaak: 'verlies van maagzuur door braken' },
    ],
    rng,
  )
  const pH = f.phBicarbonaat(g.hco3, g.pco2)
  const formule = 'pH = 6,1 + log([HCO₃⁻]/(0,03·P_CO₂))'
  if (m >= 2 && kans(0.4, rng)) {
    const h = kies([12, 24, 36], rng)
    const p = kies([20, 40, 60, 80], rng)
    const juist = f.phBicarbonaat(h, p)
    return reken({
      vraag: `[HCO₃⁻] = ${h} mM en P_CO₂ = ${p} mmHg. Hoe groot is de pH van het plasma?`,
      opties: getalOpties(juist, [{ waarde: 6.1 + Math.log10((0.03 * p) / h), mis: 'hh-omgekeerd' }, { waarde: 6.1 + Math.log10(h / p), mis: 'gegeven-gemist', waarom: 'De oplosbaarheid s = 0,03 vergeten.' }, { waarde: juist + 0.3 }, { waarde: juist - 0.3 }], (x) => fmt(x, 3), rng),
      formule,
      uitleg: [`0,03 × ${p} = ${fmt(0.03 * p)} mM CO₂.`, `pH = 6,1 + log(${h}/${fmt(0.03 * p)}) = ${fmt(juist, 3)}.`],
    })
  }
  const typen = ['Respiratoire acidose', 'Respiratoire alkalose', 'Metabole acidose', 'Metabole alkalose']
  return reken({
    vraag: `Een bloedstaal toont P_CO₂ = ${g.pco2} mmHg en [HCO₃⁻] = ${g.hco3} mM (normaal 40 mmHg en 24 mM). Om welke stoornis gaat het?`,
    vorm: 'mc',
    opties: typen.map((t) => ({ tekst: t, juist: t === g.type, mis: t === g.type ? undefined : 'zuur-base-type' })),
    formule,
    uitleg: [`pH = 6,1 + log(${g.hco3}/${fmt(0.03 * g.pco2)}) = ${fmt(pH, 3)} → ${pH < 7.4 ? 'acidose' : 'alkalose'}.`, `De primaire afwijking zit in ${g.pco2 !== 40 ? 'P_CO₂ (respiratoir)' : 'HCO₃⁻ (metabool)'}, passend bij ${g.oorzaak}.`],
  })
}

// ---------- receptorbezetting ----------
export function bezettingOpgave(rng: Rng, m: Moeilijkheid, vast?: { kdExp: number; lExp: number }): Opgave {
  const variant = vast ? 'drempel' : m === 1 ? 'drempel' : kies(['drempel', 'procent', 'sensor'] as const, rng)
  const formule = 'bezetting = [L]/([L] + K_d)'
  if (variant === 'drempel') {
    const kdExp = vast?.kdExp ?? kies([-6, -7, -8, -9], rng)
    const verschil = vast ? vast.lExp - vast.kdExp : kies([-1, 1, 0], rng)
    const ontbreekt = !vast && kans(0.2, rng)
    const lTekst = `10${macht(kdExp + verschil)} M`
    const juistIdx = ontbreekt ? 3 : verschil > 0 ? 2 : verschil < 0 ? 0 : 1
    const opties = ['Minder dan 50 %', 'Precies 50 %', 'Meer dan 50 %', GEEN_BEREKENING]
    return reken({
      vraag: ontbreekt ? `De extracellulaire concentratie van een ligand is ${lTekst}. De receptor in de plasmamembraan heeft een hoge affiniteit voor het ligand. Welk percentage van de receptoren heeft een ligand gebonden?` : `De K_d van een membraanreceptor voor zijn ligand is 10${macht(kdExp)} M en de extracellulaire ligandconcentratie is ${lTekst}. Welk percentage van de receptoren heeft een ligand gebonden?`,
      vorm: 'mc',
      opties: opties.map((t, i) => ({ tekst: t, juist: i === juistIdx, mis: i === juistIdx ? undefined : ontbreekt ? 'gegeven-gemist' : i === 3 ? 'onnodig-opgegeven' : 'kd-affiniteit' })),
      formule,
      uitleg: ontbreekt ? ['Zonder K_d weet je niet hoe [L] zich verhoudt tot de halfverzadigingsconcentratie.'] : [`Bij [L] = K_d is precies de helft bezet. Hier is [L] ${verschil > 0 ? '10× groter' : verschil < 0 ? '10× kleiner' : 'gelijk'} → ${fmt(100 * f.bezetting(10 ** verschil, 1), 2)} %.`],
    })
  }
  if (variant === 'procent') {
    const k = kies([1 / 9, 1 / 4, 1 / 3, 1, 3, 4, 9, 99], rng)
    const Kd = kies([2, 5, 10, 20], rng)
    const L = Kd * k
    const juist = 100 * f.bezetting(L, Kd)
    return reken({
      vraag: `Een receptor heeft K_d = ${Kd} nM. De ligandconcentratie is ${fmt(L)} nM. Welk deel van de receptoren is bezet?`,
      opties: getalOpties(juist, [{ waarde: 100 - juist, mis: 'kd-affiniteit' }, { waarde: Math.min(100, (100 * L) / Kd), mis: 'rekenfout-factor', waarom: 'Delen door [L] + K_d, niet door K_d.' }, { waarde: 50, mis: 'rekenfout-factor' }, { waarde: juist > 50 ? 99 : 1 }, { waarde: juist / 2 }], (x) => `${fmt(Math.min(100, x), 2)} %`, rng),
      formule,
      uitleg: [`${fmt(L)}/(${fmt(L)} + ${Kd}) = ${fmt(juist, 2)} %.`],
    })
  }
  const rust = kies([10, 100, 1000], rng)
  const factor = 10
  const waarden = [rust / 10, rust / 3, rust * 3, rust * 30]
  return reken({
    vraag: `In rust is de cytosolische concentratie van een second messenger ${rust} nM; bij stimulatie stijgt ze ${factor}× (tot ${rust * factor} nM). Welke K_d maakt een sensoreiwit het best geschikt om dit signaal waar te nemen?`,
    opties: waarden.map((w) => ({ tekst: `${fmt(w, 2)} nM`, juist: w === rust * 3, mis: w === rust * 3 ? undefined : 'kd-affiniteit', waarom: w === rust * 3 ? undefined : w < rust ? 'Dan is de sensor in rust al grotendeels bezet.' : 'Dan wordt de sensor bij stimulatie nauwelijks bezet.' })),
    formule,
    uitleg: [`Een goede sensor heeft K_d tussen de rust- en de piekconcentratie: ${rust} nM < ${rust * 3} nM < ${rust * factor} nM.`, `Bezetting: ${fmt(100 * f.bezetting(rust, rust * 3), 2)} % in rust en ${fmt(100 * f.bezetting(rust * factor, rust * 3), 2)} % bij stimulatie.`],
  })
}

// ---------- kabeltheorie ----------
export function kabelOpgave(rng: Rng, m: Moeilijkheid, vast?: { drempel: number }): Opgave {
  const rest = -70
  const piek = 30
  const dV0 = piek - rest
  const lambda = vast ? 1 : kies([1, 2], rng)
  const L = lambda // internodale afstand = oorspronkelijke λ
  const lambdaMS = lambda / 2
  const bij = rest + f.kabel(dV0, L, lambdaMS)
  const drempel = vast?.drempel ?? kies([-50, -60, -45, -62, -55], rng)
  const gaatDoor = bij >= drempel
  const gegevens = `Een gemyeliniseerd axon: V_rust = ${rest} mV, drempel = ${drempel} mV, piek van de actiepotentiaal = +${piek} mV, lengteconstante = ${lambda} mm, afstand tussen twee knopen van Ranvier = ${L} mm. Door multiple sclerose daalt de soortelijke membraanweerstand ρm tot 25 % van de beginwaarde.`
  const uitleg = [
    `λ = √(a·ρm/(2ρi)): ρm × ¼ → λ × ½ = ${fmt(lambdaMS)} mm.`,
    `ΔV₀ = ${piek} − (${rest}) = ${dV0} mV. Bij de volgende knoop: ΔV = ${dV0}·e^(−${L}/${fmt(lambdaMS)}) = ${dV0} × 0,14 = 14 mV.`,
    `Vₘ daar = ${rest} + 14 = ${fmt(bij, 2)} mV ${gaatDoor ? '≥' : '<'} drempel ${drempel} mV → saltatorische geleiding ${gaatDoor ? 'blijft mogelijk' : 'valt uit'}.`,
  ]
  const formule = 'ΔV = ΔV₀·e^(−x/λ)   ·   λ = √(a·ρm/(2·ρi))'
  const variant = vast ? 'stellingen' : kies(['stellingen', 'mc', m === 3 ? 'max' : 'mc'] as const, rng)
  if (variant === 'stellingen') {
    const s1neemtAf = vast ? true : kans(0.7, rng)
    const s2geen = vast ? true : kans(0.5, rng)
    const w1 = s1neemtAf
    const w2 = s2geen ? !gaatDoor : gaatDoor
    const j = w1 ? (w2 ? 2 : 0) : w2 ? 1 : 3
    return {
      vorm: 'stellingen',
      vraag: gegevens,
      sub: `Stelling 1: De lengteconstante ${s1neemtAf ? 'neemt af' : 'neemt toe'}.\nStelling 2: Saltatorische voortgeleiding is ${s2geen ? 'niet meer' : 'nog'} mogelijk.`,
      vast: true,
      opties: ['Enkel stelling 1 is juist', 'Enkel stelling 2 is juist', 'Beide stellingen zijn juist', 'Beide stellingen zijn fout'].map((t, i) => ({ tekst: t, juist: i === j, mis: i === j ? undefined : 'lambda-richting' })),
      uitleg,
      formule,
    }
  }
  if (variant === 'max') {
    const th = kies([{ d: -33, e: 1 }, { d: -56, e: 2 }], rng)
    const xmax = th.e * lambdaMS
    return reken({
      vraag: `Een axon heeft na demyelinisatie nog λ = ${fmt(lambdaMS)} mm. V_rust = −70 mV, piek = +30 mV, drempel = ${th.d} mV. Hoe groot mag de afstand tot de volgende knoop van Ranvier maximaal zijn opdat de drempel nog bereikt wordt?`,
      opties: getalOpties(xmax, [{ waarde: xmax / 2, mis: 'rekenfout-factor' }, { waarde: xmax * 2, mis: 'lambda-richting' }, { waarde: xmax * 4 }, { waarde: xmax * 1.5, mis: 'drempel-niet-getoetst' }], (x) => `${fmt(x, 2)} mm`, rng),
      formule,
      uitleg: [`Nodig: ΔV = ${th.d} − (−70) = ${th.d + 70} mV = 100 × ${th.e === 1 ? '0,37' : '0,14'} = 100·e^(−${th.e}).`, `x/λ = ${th.e} → x = ${fmt(xmax)} mm.`],
    })
  }
  const opties: Optie[] = [
    { tekst: gaatDoor ? 'λ daalt, maar de volgende knoop haalt de drempel nog' : 'De volgende knoop haalt de drempel niet: geen saltatorische geleiding', juist: true },
    { tekst: gaatDoor ? 'De volgende knoop haalt de drempel niet: geen saltatorische geleiding' : 'λ daalt, maar de volgende knoop haalt de drempel nog', mis: 'drempel-niet-getoetst' },
    { tekst: 'De lengteconstante neemt toe en de geleiding versnelt', mis: 'lambda-richting' },
    { tekst: 'De drempelpotentiaal daalt mee, zodat er niets verandert', mis: 'eigenschap-verwisseld' },
  ]
  return reken({ vraag: `${gegevens} Wat is het gevolg?`, vorm: 'mc', vast: false, opties, uitleg, formule })
}

// ---------- λ en afmetingen ----------
function lambdaSchaal(rng: Rng): Opgave {
  const k = kies([4, 9, 16], rng)
  const wat = kies([{ n: 'de straal a van het axon', f: Math.sqrt(k), s: 'groter' }, { n: 'de soortelijke membraanweerstand ρm', f: Math.sqrt(k), s: 'groter' }, { n: 'de soortelijke weerstand van het axoplasma ρi', f: Math.sqrt(k), s: 'kleiner' }], rng)
  const opties: Optie[] = [
    { tekst: `λ wordt ${fmt(wat.f)}× ${wat.s}`, juist: true },
    { tekst: `λ wordt ${k}× ${wat.s}`, mis: 'rho-wortel' },
    { tekst: `λ wordt ${fmt(wat.f)}× ${wat.s === 'groter' ? 'kleiner' : 'groter'}`, mis: 'lambda-richting' },
    { tekst: 'λ verandert niet', mis: 'eigenschap-verwisseld' },
  ]
  return reken({ vraag: `Van een axon wordt alleen ${wat.n} ${k}× groter. Wat gebeurt er met de lengteconstante λ?`, vorm: 'mc', vast: false, opties, formule: 'λ = √(a·ρm/(2·ρi))', uitleg: [`λ hangt af van de wortel: √${k} = ${fmt(Math.sqrt(k))}.`] })
}

// ---------- RC-lading ----------
export function rcOpgave(rng: Rng, m: Moeilijkheid, vast?: { pA: number; R: number; opp: number; drempel: number }): Opgave {
  const rest = -70
  const R_ = vast?.R ?? kies([100, 200, 500], rng)
  const opp = vast?.opp ?? kies([1000, 500, 2000], rng)
  const C = 0.01 * opp // pF
  const tau = (R_ * C) / 1000 // ms
  let pA: number
  let drempel: number
  if (vast) {
    pA = vast.pA
    drempel = vast.drempel
  } else {
    const IR = kies([20, 40, 80], rng)
    pA = (IR / R_) * 1000
    const genoeg = kans(0.7, rng)
    // fractie 0,63 (t = τ), 0,86 (t = 2τ) of nooit
    drempel = genoeg ? rest + Math.round(IR * kies([0.63, 0.86], rng)) : rest + IR + kies([3, 5, 10], rng)
  }
  const IR = (pA * R_) / 1000
  const nodig = drempel - rest
  const nooit = nodig >= IR
  const t = nooit ? 0 : -tau * Math.log(1 - nodig / IR)
  const toon = (x: number) => `Na ongeveer ${fmt(Number(x.toPrecision(1)), 2)} ms`
  const NOOIT = 'Er is depolarisatie, maar de drempel wordt nooit bereikt'
  const kandidaten = nooit ? [tau, 5 * tau, 10 * tau] : [Number(t.toPrecision(1)), Number(t.toPrecision(1)) * 5, Number(t.toPrecision(1)) * 10]
  const opties: Optie[] = [
    ...kandidaten.map((x, i) => ({ tekst: toon(x), juist: !nooit && i === 0, mis: !nooit && i === 0 ? undefined : nooit ? 'asymptoot' : 'ms-s-verward' })),
    { tekst: NOOIT, juist: nooit, mis: nooit ? undefined : 'drempel-niet-getoetst' },
  ]
  return reken({
    vraag: `V_rust = ${rest} mV, drempelpotentiaal = ${drempel} mV, membraanweerstand R = ${R_} MΩ, membraanoppervlakte ${opp} µm². Er wordt een inwaartse stroom van ${fmt(pA)} pA geïnjecteerd. Wanneer ontstaat de eerste actiepotentiaal?`,
    opties,
    formule: 'V = I·R·(1 − e^(−t/RC))   ·   C = 0,01 pF/µm² × oppervlakte',
    uitleg: [
      `C = 0,01 × ${opp} = ${fmt(C)} pF; τ = RC = ${fmt(tau)} ms.`,
      `Maximale depolarisatie I·R = ${fmt(pA)} pA × ${R_} MΩ = ${fmt(IR)} mV; nodig: ${fmt(nodig)} mV.`,
      nooit ? 'I·R is kleiner dan wat nodig is: de drempel wordt nooit gehaald.' : `${fmt(nodig)} = ${fmt(IR)}·(1 − e^(−t/τ)) → t ≈ ${fmt(t, 2)} ms.`,
    ],
  })
}

// ---------- schaal ----------
function schaal(rng: Rng, m: Moeilijkheid): Opgave {
  const k = kies([2, 3, 4, 10], rng)
  const vorm = kans(0.5, rng) ? 'bol' : 'kubus'
  const maat = vorm === 'bol' ? 'straal' : 'ribbe'
  if (m === 3 && kans(0.5, rng)) {
    const items = [
      { t: `De membraancapaciteit wordt ${k * k}× groter`, w: true },
      { t: `De maximale transportcapaciteit van de plasmamembraan wordt ${k * k}× groter`, w: true },
      { t: `De oppervlakte-volumeverhouding wordt ${k}× kleiner`, w: true },
    ]
    const vals = kies(
      [
        { t: `De membraancapaciteit wordt ${k}× groter`, mis: 'schaal-exponent' },
        { t: `De oppervlakte-volumeverhouding wordt ${k * k}× kleiner`, mis: 'schaal-exponent' },
        { t: `Het volume wordt ${k * k}× groter`, mis: 'schaal-exponent' },
        { t: `De oppervlakte-volumeverhouding wordt ${k}× groter`, mis: 'schaal-exponent' },
      ],
      rng,
    )
    return reken({
      vraag: `Van een ${vorm}vormige cel wordt de ${maat} ${k}× groter. Welke uitspraak is NIET juist?`,
      vorm: 'niet',
      vast: false,
      opties: [{ tekst: vals.t, juist: true }, ...items.map((i) => ({ tekst: i.t, mis: vals.mis, waarom: 'Deze uitspraak is juist.' }))],
      uitleg: [`Oppervlakte ∝ ${maat}², volume ∝ ${maat}³, oppervlakte/volume ∝ 1/${maat}.`],
    })
  }
  const g = kies(
    [
      { n: 'de maximale transportcapaciteit van de plasmamembraan', e: 2 },
      { n: 'de membraancapaciteit', e: 2 },
      { n: 'het volume van de cel', e: 3 },
      { n: 'de tijdsconstante τ voor het evenwicht van een permeabele stof', e: 1 },
    ],
    rng,
  )
  const juist = k ** g.e
  const toon = (x: number) => `Een factor ${fmt(x)}`
  return reken({
    vraag: `De ${maat} van een ${vorm}vormige cel neemt toe met een factor ${k}. Met welke factor neemt ${g.n} toe?`,
    opties: getalOpties(juist, [{ waarde: k, mis: 'schaal-exponent' }, { waarde: k * k, mis: 'schaal-exponent' }, { waarde: k ** 3, mis: 'schaal-exponent' }, { waarde: 2 * k, mis: 'schaal-exponent' }, { waarde: k ** 4, mis: 'schaal-exponent' }], toon, rng),
    uitleg: [`${g.e === 2 ? 'Evenredig met de oppervlakte (∝ maat²)' : g.e === 3 ? 'Volume ∝ maat³' : 'τ = V/(A·P) ∝ maat'}: factor ${juist}.`],
  })
}

// ---------- aminozuren ----------
const AZ = {
  neg: ['glutamaat (Glu)', 'aspartaat (Asp)'],
  pos: ['lysine (Lys)', 'arginine (Arg)'],
  neutraal: ['alanine (Ala)', 'leucine (Leu)', 'valine (Val)'],
}
function porieMutatie(rng: Rng): Opgave {
  const naarAnion = kans(0.5, rng)
  const van = kies(naarAnion ? AZ.neg : AZ.pos, rng)
  const naar = kies(naarAnion ? AZ.pos : AZ.neg, rng)
  const opties: Optie[] = [
    { tekst: `In de porie: ${van} → ${naar}`, juist: true },
    { tekst: `In de porie: ${naar} → ${van}`, mis: 'aa-lading', waarom: 'Dit versterkt net de oorspronkelijke selectiviteit.' },
    { tekst: `In de porie: ${van} → ${kies((naarAnion ? AZ.neg : AZ.pos).filter((a) => a !== van), rng)}`, mis: 'aa-lading', waarom: 'De lading blijft dezelfde.' },
    { tekst: 'Een mutatie die alleen de porie vernauwt', mis: 'kanaal-ion', waarom: 'Een kleinere porie maakt het kanaal niet selectief voor het tegengesteld geladen ion.' },
  ]
  return reken({
    vraag: naarAnion ? 'Een ligandgestuurd niet-selectief kationkanaal wordt door een mutatie plots permeabel voor Cl⁻ en niet meer voor kationen. Welke verandering verklaart dit het best?' : 'De GABA_A-receptor (Cl⁻-kanaal) wordt door een mutatie permeabel voor kationen en niet meer voor anionen. Welke verandering verklaart dit het best?',
    vorm: 'mc',
    vast: false,
    opties,
    uitleg: [`De lading van de zijketens aan de porie bepaalt of kationen of anionen passeren. ${naarAnion ? 'Negatieve (zure) aminozuren trekken kationen aan; vervang je ze door positieve, dan passeren anionen.' : 'Positieve (basische) aminozuren trekken anionen aan; vervang je ze door negatieve, dan passeren kationen.'}`],
  })
}

function aminozuurModificatie(rng: Rng): Opgave {
  const g = kies(
    [
      { vraag: 'Welk peptide bevat een sequentie die N-glycosylering mogelijk maakt?', juist: ['–Asn–Gly–Ser–', '–Asn–Ala–Thr–', '–Asn–Val–Ser–', '–N–L–T–'], fout: ['–Gln–Gly–Ser–', '–Asp–Ala–Thr–', '–Ser–Gly–Asn–', '–Asn–Ser–Gly–', '–Lys–Asp–Glu–Leu', '–N–S–A–'], uitleg: 'N-glycosylering gebeurt op asparagine (N) in de sequentie N-X-S/T.', mis: 'eigenschap-verwisseld' },
      { vraag: 'Welk aminozuur kan door een proteïnekinase gefosforyleerd worden?', juist: ['Serine (S)', 'Threonine (T)', 'Tyrosine (Y)'], fout: ['Alanine (A)', 'Valine (V)', 'Lysine (K)', 'Leucine (L)', 'Phenylalanine (F)', 'Glycine (G)'], uitleg: 'Kinasen zetten een fosfaat op de OH-groep van serine, threonine of tyrosine.', mis: 'eigenschap-verwisseld' },
      { vraag: 'Welk aminozuur is nodig om een disulfidebrug te kunnen vormen?', juist: ['Cysteïne (C)'], fout: ['Serine (S)', 'Methionine (M)', 'Asparagine (N)', 'Lysine (K)', 'Proline (P)'], uitleg: 'Een disulfidebrug verbindt de thiolgroepen van twee cysteïnes (gevormd met PDI in het ER-lumen).', mis: 'eigenschap-verwisseld' },
      { vraag: 'Welk aminozuur heeft bij fysiologische pH een positief geladen zijketen?', juist: ['Lysine (K)', 'Arginine (R)'], fout: ['Glutamaat (E)', 'Aspartaat (D)', 'Alanine (A)', 'Glutamine (Q)', 'Serine (S)'], uitleg: 'Basisch en positief: lysine en arginine; zuur en negatief: aspartaat en glutamaat.', mis: 'aa-lading' },
    ],
    rng,
  )
  return reken({
    vraag: g.vraag,
    vorm: 'mc',
    vast: false,
    opties: [{ tekst: kies(g.juist, rng), juist: true }, ...neem(g.fout, 3, rng).map((t) => ({ tekst: t, mis: g.mis }))],
    uitleg: [g.uitleg],
  })
}

// ---------- soms ontbreekt er echt een gegeven ----------
function ontbrekend(rng: Rng): Opgave {
  const nA = kies([1.6, 3.2, 4.8], rng)
  const t = kies([2, 3, 5], rng)
  const a = kies([10, 20, 30], rng)
  const geval = kies(
    [
      { v: `Een Na⁺-stroom van ${fmt(nA)} nA stroomt een cel binnen. Hoeveel ATP heeft de Na⁺/K⁺-pomp nodig om dit Na⁺ weer naar buiten te pompen?`, mist: 'de duur van de stroom', u: 'Q = I·t: zonder tijd ken je de lading niet.' },
      { v: `Er stromen 10⁶ Ca²⁺-ionen een kubusvormige cel binnen. Hoe groot is de verandering van de membraanpotentiaal?`, mist: 'de afmeting van de cel', u: 'ΔV = Q/C en C hangt af van de membraanoppervlakte.' },
      { v: `Een bolvormige cel met straal ${a} µm wordt in een oplossing met 200 µM kleurstof gebracht. Hoe groot is de concentratie in de cel na ${t * 100} s?`, mist: 'de permeabiliteitscoëfficiënt', u: 'τ = V/(A·P): zonder P ken je de snelheid niet.' },
      { v: `Hoe groot is de stroom door een open K⁺-kanaal met γ = 20 pS ([K⁺]ᵢ = 150 mM, [K⁺]ₒ = 5 mM)?`, mist: 'de membraanpotentiaal', u: 'i = γ·(Vₘ − E_K): E_K kan je berekenen, Vₘ niet.' },
      { v: `Een signaalmolecule moet ${a * 10} µm diffunderen in drie dimensies. Hoe lang duurt dat gemiddeld?`, mist: 'de diffusiecoëfficiënt', u: 't = d²/(6D).' },
    ],
    rng,
  )
  const getallen = geval.v.includes('ATP') ? [wet((nA * 1e-12 * t) / f.E / 3, 1), wet((nA * 1e-12 * t) / f.E, 1), wet((nA * 1e-15 * t) / f.E / 3, 1)] : geval.v.includes('membraanpotentiaal?') ? [`${a === 10 ? 53 : a === 20 ? 13 : 6} mV`, `${a === 10 ? 27 : a === 20 ? 7 : 3} mV`, '130 mV'] : geval.v.includes('kleurstof') ? ['28 µM', '126 µM', '172 µM'] : geval.v.includes('kanaal') ? ['+0,4 pA', '+1,8 pA', '−1,2 pA'] : ['0,2 s', '2 s', '20 s']
  return reken({
    vraag: geval.v,
    opties: [...getallen.map((t2) => ({ tekst: t2, mis: 'gegeven-gemist', waarom: `Om dit te berekenen heb je ${geval.mist} nodig.` })), { tekst: GEEN_BEREKENING, juist: true }],
    uitleg: [`Er ontbreekt ${geval.mist}. ${geval.u}`],
  })
}

const gen = (id: string, titel: string, hoofdstuk: Generator['hoofdstuk'], sectie: string, maak: Generator['maak'], extra: Partial<Generator> = {}): Generator => ({ id: `cb:gen:${id}`, titel, hoofdstuk, vaardigheid: 'rekenen', vormen: ['reken'], sectie, bron: 'Formularium + samenvatting', maak, ...extra })

export const REKEN_GENERATOREN: Generator[] = [
  gen('atp-uit-stroom', 'ATP uit een ionenstroom', 3, 'cb3-primair-actief-transport-pompen', (r, m) => atpOpgave(r, m), { klassieker: 'atp' }),
  gen('dv-cel', 'ΔV na een ionenstroom', 4, 'cb4-squid-giant-axon-rc', (r, m) => dvOpgave(r, m), { klassieker: 'dv-kubus' }),
  gen('lading-grafiek', 'Lading uit een stroom-tijdgrafiek', 3, 'cb3-primair-actief-transport-pompen', ladingGrafiek),
  gen('diffusie', 'Diffusietijd en -afstand', 3, 'cb3-eenvoudige-diffusie-random-walk', diffusie, { klassieker: 'diffusie' }),
  gen('flux', 'Flux en permeabiliteit', 3, 'cb3-macroscopische-diffusie-eerste-wet', flux),
  gen('kleurstof', 'Kleurstof in een cel (τ)', 3, 'cb3-hoe-snel-verdwijnt-gradient', (r, m) => kleurstofOpgave(r, m), { klassieker: 'kleurstof' }),
  gen('isotoon', 'Oplossing isotoon maken', 3, 'cb3-osmolariteit-versus-toniciteit', (r, m) => isotoonOpgave(r, m), { klassieker: 'isotoon' }),
  gen('toniciteit', 'Osmolariteit en toniciteit', 3, 'cb3-osmolariteit-versus-toniciteit', toniciteit),
  gen('celvolume', 'Celvolume na osmose', 3, 'cb3-volumeveranderingen-berekenen', volume),
  gen('darrow', 'Darrow-Yannet', 3, 'cb3-vloeistofcompartimenten-darrow-yannet-diagram', darrow, { klassieker: 'darrow' }),
  gen('darrow-infuus', 'Darrow-Yannet: welk infuus?', 3, 'cb3-vloeistofcompartimenten-darrow-yannet-diagram', (r) => darrowOmgekeerd(r), { klassieker: 'darrow' }),
  gen('osmotische-druk', 'Van ’t Hoff, σ en Starling', 3, 'cb3-waarom-water-beweegt', osmotischeDruk),
  gen('nernst', 'Nernst en drijvende kracht', 3, 'cb3-evenwichtspotentiaal', nernstVraag),
  gen('vm-gewogen', 'Vₘ met conductanties', 3, 'cb3-rustpotentiaal', (r, m) => vmOpgave(r, m), { klassieker: 'vm-gewogen' }),
  gen('erev', 'Omkeerpotentiaal niet-selectief kanaal', 4, 'cb4-postsynaps-ligandgestuurde-ionenkanalen', (r) => erev(r), { klassieker: 'erev' }),
  gen('kanaalstroom', 'Single-channelstroom en γ', 3, 'cb3-patch-clamp-stroom-spanningsdiagram', kanaalstroom, { klassieker: 'single-channel' }),
  gen('stroom-totaal', 'Stroom door N kanalen', 3, 'cb3-drijvende-kracht-wet-ohm', (r) => stroomMacro(r)),
  gen('popen', 'P_open en Boltzmann', 4, 'cb4-spanningsgeschakelde-kanalen-structuur-p', popen),
  gen('popen-curve', 'P_open: welke curve?', 4, 'cb4-spanningsgeschakelde-kanalen-structuur-p', (r) => popenCurve(r), { klassieker: 'popen', vaardigheid: 'grafiek', vormen: ['grafiekkeuze'] }),
  gen('binomiaal', 'Binomiaalverdeling voor kanalen', 3, 'cb3-patch-clamp-stroom-spanningsdiagram', binomiaal),
  gen('maagzuur', 'Energie om protonen te pompen', 3, 'cb3-geladen-deeltjes-elektrochemische-gradient', (r, m) => maagOpgave(r, m), { klassieker: 'maag' }),
  gen('delta-g', 'ΔG van transport', 3, 'cb3-geladen-deeltjes-elektrochemische-gradient', dgAlgemeen),
  gen('minimale-gegevens', 'Wat heb je nodig voor actief/passief?', 3, 'cb3-geladen-deeltjes-elektrochemische-gradient', (r) => minimaleGegevens(r), { klassieker: 'minimaal', vormen: ['mc'] }),
  gen('buffer', 'Buffercapaciteit', 3, 'cb3-buffers', (r, m) => bufferOpgave(r, m), { klassieker: 'buffer' }),
  gen('zuur-base', 'Henderson-Hasselbalch', 3, 'cb3-zuur-basestoornissen', zuurBase),
  gen('bezetting', 'Receptorbezetting en K_d', 5, 'cb5-binding-aan-receptor-k', (r, m) => bezettingOpgave(r, m), { klassieker: 'kd' }),
  gen('kabel', 'Kabeltheorie en MS', 4, 'cb4-myeline-saltatorische-geleiding', (r, m) => kabelOpgave(r, m), { klassieker: 'ms' }),
  gen('lambda', 'De lengteconstante λ', 4, 'cb4-passieve-voortgeleiding-kabelmodel', (r) => lambdaSchaal(r)),
  gen('rc', 'Tijd tot de drempel (RC)', 4, 'cb4-hoe-wordt-drempel-bereikt', (r, m) => rcOpgave(r, m), { klassieker: 'rc' }),
  gen('ontbrekend-gegeven', 'Kan je dit berekenen?', 3, 'cb3-geladen-deeltjes-elektrochemische-gradient', (r) => ontbrekend(r)),
  gen('schaal', 'Schalen van cellen', 1, 'cb1-waarom-zijn-cellen-micrometers', schaal, { klassieker: 'schaal' }),
  gen('porie-mutatie', 'Selectiviteit door aminozuren', 3, 'cb3-selectiviteit', (r) => porieMutatie(r), { klassieker: 'porie', vaardigheid: 'netwerk', vormen: ['mc'] }),
  gen('aa-modificatie', 'Aminozuren en modificaties', 6, 'cb6-modificatie-eiwitten-rer', (r) => aminozuurModificatie(r), { vaardigheid: 'feit', vormen: ['mc'] }),
]
