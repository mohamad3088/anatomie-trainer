// Generatoren voor redeneer- en rekenvragen. Elke trekking geeft nieuwe getallen; de uitkomst komt uit fysica.ts.
import { shuffle, type Rng } from '../../lib/questions'
import { fmt, geheel, getalOpties, kies, type Fout } from '../celbiologie/basis'
import * as f from './fysica'
import type { Curve, Generator, GenOptie, Grafiek, Opgave } from './types'

const heel = (x: number) => String(Math.round(x)).replace('-', '−')
const teken = (x: number) => (x > 0 ? '+' : '') + fmt(x)
const getal = (juist: number, fouten: Fout[], eenheid: string, rng: Rng, toon: (x: number) => string = (x) => fmt(x)) =>
  getalOpties(juist, fouten, (x) => `${toon(x)}${eenheid ? ` ${eenheid}` : ''}`, rng)
/** Een partiële druk of een percentage kan niet negatief zijn: zulke afleiders vallen weg. */
const positief = (fouten: Fout[]) => fouten.filter((x) => x.waarde > 0)
/** Keuze uit vaste tekstopties; de volgorde wordt geschud. */
const keuze = (juist: string, fout: [string, string][], rng: Rng): GenOptie[] =>
  shuffle<GenOptie>([{ tekst: juist, juist: true }, ...fout.map(([tekst, waarom]) => ({ tekst, waarom }))], rng)
const rij = (label: string, opties: string[], juist: string, uitleg?: string) => ({ label, opties, juist, uitleg })
const RICHTING = ['stijgt', 'daalt', 'blijft gelijk']

// ---------- H5: gaswetten, longvolumes ----------
export function gaswet(rng: Rng): Opgave {
  const [plaats, pb] = kies([['op zeeniveau', 760], ['op 2500 m hoogte', 560], ['op 5500 m hoogte', 380], ['op de top van de Everest', 253], ['in een duikklok op 10 m diepte', 1520]] as const, rng)
  const droog = rng() < 0.4
  const juist = droog ? f.pDroog(f.FIO2, pb) : f.pTrachea(f.FIO2, pb)
  return {
    vraag: `Wat is de PO₂ van ${droog ? 'droge buitenlucht' : 'de ingeademde lucht in de trachea (volledig bevochtigd)'} ${plaats}? Barometerdruk ${pb} mmHg, FIO₂ 0,21${droog ? '' : ', waterdampspanning 47 mmHg'}.`,
    opties: getal(juist, positief([
      { waarde: droog ? f.pTrachea(f.FIO2, pb) : f.pDroog(f.FIO2, pb), waarom: droog ? 'Waterdamp afgetrokken, maar droge lucht bevat geen waterdamp.' : 'Waterdampspanning vergeten: eerst 47 mmHg van de barometerdruk aftrekken.' },
      { waarde: f.FIO2 * pb - f.PH2O, waarom: '47 mmHg na het vermenigvuldigen afgetrokken; de waterdamp gaat van de totale druk af.' },
      { waarde: f.pAO2(40, f.FIO2, pb), waarom: 'Dit is de alveolaire PO₂ (ook CO₂ afgetrokken).' },
    ]), 'mmHg', rng, heel),
    uitleg: [droog ? `PO₂ = FIO₂ × PB = 0,21 × ${pb} = ${heel(juist)} mmHg.` : `PO₂ = FIO₂ × (PB − PH₂O) = 0,21 × (${pb} − 47) = ${heel(juist)} mmHg.`, 'De fractie O₂ blijft 21 %, de partiële druk hangt af van de totale druk.'],
  }
}

export function volumes(rng: Rng): Opgave {
  const rv = kies([1, 1.2, 1.5], rng)
  const erv = kies([1, 1.2, 1.5], rng)
  const tv = kies([0.4, 0.5, 0.6], rng)
  const irv = kies([2.4, 2.8, 3.1], rng)
  const frc = rv + erv
  const vc = erv + tv + irv
  const tlc = rv + vc
  const vraag = kies(['FRC', 'VC', 'TLC', 'RV'] as const, rng)
  const uit = {
    FRC: { juist: frc, gegeven: `RV ${fmt(rv)} L, ERV ${fmt(erv)} L, teugvolume ${fmt(tv)} L`, fout: [{ waarde: erv + tv, waarom: 'FRC = RV + ERV; het teugvolume hoort er niet bij.' }, { waarde: rv + erv + tv, waarom: 'Dit is het volume aan het einde van een rustige inademing.' }, { waarde: erv, waarom: 'Het restvolume vergeten: na een gewone uitademing zit ook RV nog in de long.' }], som: `FRC = RV + ERV = ${fmt(rv)} + ${fmt(erv)} = ${fmt(frc)} L. Een spirometer kan RV (dus ook FRC) niet meten: heliumverdunning of plethysmografie.` },
    VC: { juist: vc, gegeven: `ERV ${fmt(erv)} L, teugvolume ${fmt(tv)} L, IRV ${fmt(irv)} L, RV ${fmt(rv)} L`, fout: [{ waarde: tlc, waarom: 'Dit is de TLC: het restvolume hoort niet bij de vitale capaciteit.' }, { waarde: irv + tv, waarom: 'Dit is de inspiratoire capaciteit.' }, { waarde: erv + irv, waarom: 'Het teugvolume vergeten.' }], som: `VC = IRV + TV + ERV = ${fmt(irv)} + ${fmt(tv)} + ${fmt(erv)} = ${fmt(vc)} L.` },
    TLC: { juist: tlc, gegeven: `RV ${fmt(rv)} L, ERV ${fmt(erv)} L, teugvolume ${fmt(tv)} L, IRV ${fmt(irv)} L`, fout: [{ waarde: vc, waarom: 'Dit is de vitale capaciteit: RV vergeten.' }, { waarde: frc + irv, waarom: 'Het teugvolume vergeten.' }, { waarde: tlc + rv, waarom: 'RV twee keer geteld.' }], som: `TLC = RV + ERV + TV + IRV = ${fmt(tlc)} L.` },
    RV: { juist: rv, gegeven: `FRC ${fmt(frc)} L (heliumverdunning), ERV ${fmt(erv)} L, teugvolume ${fmt(tv)} L`, fout: [{ waarde: frc - tv, waarom: 'RV = FRC − ERV, niet FRC − teugvolume.' }, { waarde: frc + erv, waarom: 'ERV moet je aftrekken, niet optellen.' }, { waarde: frc - erv - tv, waarom: 'Het teugvolume zit niet in de FRC.' }], som: `RV = FRC − ERV = ${fmt(frc)} − ${fmt(erv)} = ${fmt(rv)} L.` },
  }[vraag]
  return { vraag: `Gegeven: ${uit.gegeven}. Hoeveel is de ${vraag}?`, opties: getal(uit.juist, uit.fout, 'L', rng), uitleg: [uit.som] }
}

export function helium(rng: Rng): Opgave {
  const v1 = kies([2, 3, 4, 5], rng)
  const c1 = kies([8, 10, 12], rng)
  const c2 = c1 / kies([1.5, 2, 2.5], rng)
  const juist = f.frcHelium(v1, c1, c2)
  return {
    vraag: `Heliumverdunning: een spirometer van ${v1} L bevat ${fmt(c1)} % helium. Na een rustige uitademing ademt de proefpersoon in en uit het toestel tot evenwicht; de concentratie is dan ${fmt(c2)} %. Hoe groot is de FRC?`,
    opties: getal(juist, [
      { waarde: juist + v1, waarom: 'Dit is het totale volume (toestel + long): trek het toestelvolume nog af.' },
      { waarde: v1 * (c2 / c1), waarom: 'De concentraties omgekeerd gebruikt.' },
      { waarde: v1 * (1 - c2 / c1), waarom: 'Door C1 gedeeld in plaats van door C2.' },
    ], 'L', rng),
    uitleg: ['Helium wordt niet opgenomen: C1·V1 = C2·(V1 + FRC).', `FRC = V1 × (C1/C2 − 1) = ${v1} × (${fmt(c1)}/${fmt(c2)} − 1) = ${fmt(juist)} L.`],
  }
}

// ---------- H6: drukken, compliantie, Laplace ----------
/** Vier momenten van de rustige ademcyclus zoals op de dia (cmH2O en liter). */
export const CYCLUS = [
  { naam: 'aan het einde van de expiratie (vóór de inademing)', kort: 'A', pip: -5, pa: 0, volume: 3.2, flow: 'geen' },
  { naam: 'midden in de inademing', kort: 'B', pip: -7.5, pa: -1.25, volume: 3.45, flow: 'naar binnen' },
  { naam: 'aan het einde van de inspiratie', kort: 'C', pip: -7.5, pa: 0, volume: 3.7, flow: 'geen' },
  { naam: 'midden in de uitademing', kort: 'D', pip: -5, pa: 1.25, volume: 3.45, flow: 'naar buiten' },
] as const

export function drukken(rng: Rng): Opgave {
  if (rng() < 0.2) {
    const druk = rng() < 0.5 ? 'transpulmonale druk' : 'intrapleurale druk'
    return {
      vraag: `Pneumothorax: de pleuraholte staat open naar de buitenlucht en er is geen luchtstroom. Wat is de ${druk} over die long (ten opzichte van de atmosfeer)?`,
      opties: getal(0, [{ waarde: -5, waarom: '−5 cmH₂O is de intrapleurale druk in rust bij een intacte thorax.' }, { waarde: 5, waarom: '+5 cmH₂O is de normale transpulmonale druk bij FRC.' }, { waarde: -10, waarom: '−10 cmH₂O is de intrapleurale druk aan de apex van een gezonde long.' }], 'cmH₂O', rng, teken),
      uitleg: ['P_IP wordt gelijk aan de atmosferische druk (0). Zonder flow is P_A = 0.', 'P_TP = P_A − P_IP = 0: niets houdt de long nog open, ze collabeert en de thoraxwand veert naar buiten.'],
    }
  }
  const m = kies(CYCLUS, rng)
  const juist = f.ptp(m.pa, m.pip)
  return {
    vraag: `Rustige ademhaling, ${m.naam}: P_IP = ${fmt(m.pip)} cmH₂O en P_A = ${teken(m.pa)} cmH₂O. Wat is de transpulmonale druk?`,
    opties: getal(juist, [
      { waarde: m.pip - m.pa, waarom: 'Omgekeerd: P_TP = binnen (alveool) min buiten (pleura).' },
      { waarde: m.pa + m.pip, waarom: 'Opgeteld in plaats van afgetrokken.' },
      { waarde: m.pip, waarom: 'Dit is de intrapleurale druk.' },
      { waarde: m.pa, waarom: 'Dit is de alveolaire druk; die drijft de flow, niet het volume.' },
    ], 'cmH₂O', rng, teken),
    uitleg: [`P_TP = P_A − P_IP = ${teken(m.pa)} − (${fmt(m.pip)}) = ${teken(juist)} cmH₂O.`, 'Het teken van P_A bepaalt de richting van de flow, de grootte van P_TP het longvolume.'],
  }
}

export function cyclus(rng: Rng): Opgave {
  const m = kies(CYCLUS, rng)
  return {
    vraag: `Ademcyclus, moment ${m.kort}: ${m.naam}. Vul elke grootheid in.`,
    matrix: [
      rij('Alveolaire druk P_A', ['negatief', 'nul', 'positief'], m.pa < 0 ? 'negatief' : m.pa > 0 ? 'positief' : 'nul', 'Zonder flow is P_A = 0; bij inademen negatief, bij uitademen positief.'),
      rij('Intrapleurale druk P_IP', ['negatief', 'nul', 'positief'], 'negatief', 'Bij rustig ademen blijft P_IP altijd negatief.'),
      rij('Luchtstroom', ['naar binnen', 'geen', 'naar buiten'], m.flow),
      rij('Longvolume', ['FRC', 'tussen FRC en FRC + teugvolume', 'FRC + teugvolume'], m.kort === 'A' ? 'FRC' : m.kort === 'C' ? 'FRC + teugvolume' : 'tussen FRC en FRC + teugvolume'),
    ],
    uitleg: ['De alveolaire druk drijft de flow; de transpulmonale druk bepaalt het volume.'],
  }
}

export function compliantieVraag(rng: Rng): Opgave {
  if (rng() < 0.6) {
    const dV = kies([500, 600, 800, 1000], rng)
    const dP = kies([2.5, 4, 5, 8, 10, 20], rng)
    const juist = f.compliantie(dV, dP)
    return {
      vraag: `Het longvolume stijgt met ${dV} mL als de transpulmonale druk met ${fmt(dP)} cmH₂O toeneemt. Wat is de longcompliantie?`,
      opties: getal(juist, [
        { waarde: dP / dV, waarom: 'Omgekeerd: dit is de elastantie ΔP/ΔV.' },
        { waarde: dV * dP, waarom: 'Vermenigvuldigd in plaats van gedeeld.' },
        { waarde: juist * 2, waarom: 'Factor 2 te veel.' },
      ], 'mL/cmH₂O', rng),
      uitleg: [`C = ΔV/ΔP = ${dV}/${fmt(dP)} = ${fmt(juist)} mL/cmH₂O.`, 'Lage compliantie = stijve long (fibrose): meer drukverschil nodig voor hetzelfde volume.'],
    }
  }
  const [cl, cw] = kies([[200, 200], [100, 200], [300, 200], [50, 200]] as const, rng)
  const juist = f.serie(cl, cw)
  return {
    vraag: `Longcompliantie ${cl} mL/cmH₂O, thoraxwandcompliantie ${cw} mL/cmH₂O. Wat is de compliantie van het hele ademhalingssysteem?`,
    opties: getal(juist, [
      { waarde: cl + cw, waarom: 'Long en thoraxwand staan in serie: de omgekeerden tel je op.' },
      { waarde: (cl + cw) / 2, waarom: 'Het gemiddelde is niet juist.' },
      { waarde: Math.min(cl, cw), waarom: 'Het geheel is nog stijver dan het stijfste onderdeel.' },
    ], 'mL/cmH₂O', rng),
    uitleg: [`1/C_rs = 1/C_L + 1/C_W = 1/${cl} + 1/${cw} → C_rs = ${fmt(juist)} mL/cmH₂O.`, 'Het geheel is altijd minder compliant dan elk onderdeel apart.'],
  }
}

export function laplaceVraag(rng: Rng): Opgave {
  const r = kies([1, 2], rng)
  const T = kies([14, 20, 28], rng)
  if (rng() >= 0.35) {
    const p1 = f.laplace(T, 2 * r)
    const juist = f.laplace(T, r)
    return {
      vraag: `Twee alveolen met dezelfde oppervlaktespanning (geen surfactant) hangen aan dezelfde luchtweg. In de grote (straal 2r) is de druk ${fmt(p1)} eenheden. Wat is de druk in de kleine (straal r)?`,
      opties: getal(juist, [
        { waarde: p1, waarom: 'De druk hangt van de straal af: P = 2T/r.' },
        { waarde: p1 / 2, waarom: 'Omgekeerd: de kleine alveool heeft de hoogste druk.' },
        { waarde: p1 * 4, waarom: 'Laplace is omgekeerd evenredig met r, niet met r².' },
      ], '', rng),
      uitleg: [`P = 2T/r: halve straal → dubbele druk: ${fmt(juist)}.`, 'De kleine alveool leegt zich in de grote en collabeert. Surfactant voorkomt dat.'],
    }
  }
  return {
    vraag: 'Met surfactant is de oppervlaktespanning in een kleine alveool lager dan in een grote (de moleculen liggen dichter op elkaar). Wat is het gevolg?',
    opties: keuze('De drukken in kleine en grote alveolen worden gelijker: de kleine collabeert niet', [
      ['De druk in de kleine alveool stijgt nog meer', 'Een lagere T geeft volgens P = 2T/r net een lagere druk.'],
      ['De compliantie van de long daalt', 'Surfactant verhoogt de compliantie.'],
      ['De kleine alveool leegt zich sneller in de grote', 'Dat gebeurt zonder surfactant.'],
    ], rng),
    uitleg: ['P = 2T/r: als T mee daalt met r, blijft P in kleine en grote alveolen ongeveer gelijk.', 'Surfactant verlaagt de oppervlaktespanning, verhoogt de compliantie en houdt de alveolen stabiel en droog.'],
  }
}

// ---------- H7: weerstand, dynamische compressie ----------
export function poiseuille(rng: Rng): Opgave {
  const [factor, woord] = kies([[0.5, 'gehalveerd'], [2, 'verdubbeld']] as const, rng)
  const R = kies([1, 2, 16], rng)
  const juist = R * f.weerstandFactor(factor)
  return {
    vraag: `Laminaire stroming in een luchtweg met weerstand ${R} (eenheid). De straal wordt ${woord}, al de rest blijft gelijk. Wat is de nieuwe weerstand?`,
    opties: getal(juist, [
      { waarde: R / factor, waarom: 'Poiseuille: de weerstand is evenredig met 1/r⁴, niet 1/r.' },
      { waarde: R / factor ** 2, waarom: '1/r² is de oppervlakte; de weerstand gaat met 1/r⁴.' },
      { waarde: R * factor ** 4, waarom: 'Omgekeerd: een smallere buis geeft méér weerstand.' },
    ], '', rng, (x) => fmt(x, 4)),
    uitleg: [`R ∼ 8ηl/(πr⁴): straal × ${fmt(factor)} → weerstand × ${fmt(f.weerstandFactor(factor), 4)} = ${fmt(juist, 4)}.`],
  }
}

/** Dynamische compressie: drukken in cmH2O uit de generatorspecificatie. */
export const COMPRESSIE = {
  // telkens van de alveool naar de mond
  inspiratie: { naam: 'geforceerde inademing', pip: -20, lucht: [-12, -8, -4] },
  expiratie: { naam: 'geforceerde uitademing', pip: 10, lucht: [12, 8, 4] },
  lippen: { naam: 'uitademing met getuite lippen (pursed lips)', pip: 10, lucht: [14, 13, 12] },
} as const

export function compressie(rng: Rng): Opgave {
  const soort = kies(['inspiratie', 'expiratie', 'expiratie', 'lippen'] as const, rng)
  const c = COMPRESSIE[soort]
  const i = soort === 'inspiratie' ? geheel(0, 2, rng) : kies([1, 2, 2], rng)
  const lucht = c.lucht[i]
  const juist = lucht - c.pip
  const plek = ['Dicht bij de alveool', 'Halverwege', 'Dicht bij de mond'][i]
  const open = (x: number) => (x > 0 ? 'blijft open' : 'wordt samengedrukt')
  return {
    vraag: `Bij een ${c.naam} is P_IP ${teken(c.pip)} cmH₂O. ${plek} is de druk in de luchtweg ${teken(lucht)} cmH₂O. Wat geldt daar voor de luchtweg?`,
    opties: keuze(
      `Transmurale druk ${teken(juist)}: de luchtweg ${open(juist)}`,
      [
        [`Transmurale druk ${teken(-juist)}: de luchtweg ${open(-juist)}`, 'Omgekeerd: transmuraal = druk binnen − druk buiten (P_IP).'],
        [`Transmurale druk ${teken(juist)}: de luchtweg ${open(-juist)}`, 'Positief = binnen hoger dan buiten = open; negatief = samengedrukt.'],
        [`Transmurale druk ${teken(lucht + c.pip)}: de luchtweg ${open(lucht + c.pip)}`, 'Drukken opgeteld in plaats van afgetrokken.'],
      ],
      rng,
    ),
    uitleg: [`Transmuraal = P_luchtweg − P_IP = ${teken(lucht)} − (${teken(c.pip)}) = ${teken(juist)} cmH₂O.`, soort === 'lippen' ? 'Getuite lippen houden de druk in de luchtwegen hoog: minder compressie, daarom helpt het bij emfyseem.' : 'Alleen bij geforceerde uitademing wordt P_IP positief, en daalt de druk richting mond tot onder P_IP: dynamische compressie.'],
  }
}

// ---------- H8: content, DO2, VO2, dissociatiecurve ----------
/** [PaO₂, saturatie] die samen op de dissociatiecurve liggen */
export const PO2_SAT = [[40, 75], [50, 85], [60, 90], [70, 93], [80, 95], [100, 98]] as const
export function contentOpgave(rng: Rng, vast?: { hb: number; sat: number; po2: number }): Opgave {
  const trek = () => {
    const [po2, sat] = kies(PO2_SAT, rng)
    return { hb: kies([8, 9, 10, 12, 15, 17], rng), sat, po2 }
  }
  const { hb, sat, po2 } = vast ?? trek()
  const juist = f.content(hb, sat / 100, po2)
  return {
    vraag: `Hb ${hb} g/dL, saturatie ${sat} %, PaO₂ ${po2} mmHg. Hoeveel zuurstof bevat 100 mL arterieel bloed?`,
    opties: getal(juist, [
      { waarde: f.content(hb, 1, po2), waarom: 'Saturatie vergeten.' },
      { waarde: f.OPGELOST * po2, waarom: 'Alleen de opgeloste O₂: die is maar een klein deel.' },
      { waarde: f.HUFNER * hb * (sat / 100) + po2 * 0.03, waarom: 'Oplosbaarheid is 0,003 mL O₂/100 mL/mmHg.' },
      { waarde: juist * 10, waarom: 'Dit is per liter bloed.' },
    ], 'mL O₂/100 mL', rng),
    uitleg: [`C = 1,35 × Hb × sat + 0,003 × PO₂ = 1,35 × ${hb} × ${fmt(sat / 100)} + 0,003 × ${po2} = ${fmt(juist)} mL/100 mL.`],
  }
}

export function do2Opgave(rng: Rng, vast?: { hb: number; sat: number; po2: number; hr: number; sv: number; zonderHr?: boolean }): Opgave {
  const trek = () => {
    const [po2, sat] = kies(PO2_SAT.slice(1), rng)
    return { hb: kies([8, 9, 10, 12, 15], rng), sat, po2, hr: kies([60, 80, 100, 130], rng), sv: kies([25, 50, 70, 80], rng), zonderHr: rng() < 0.15 }
  }
  const v: { hb: number; sat: number; po2: number; hr: number; sv: number; zonderHr?: boolean } = vast ?? trek()
  const gegevens = `Hb ${v.hb} g/dL, SaO₂ ${v.sat} %, PaO₂ ${v.po2} mmHg, slagvolume ${v.sv} mL${v.zonderHr ? '' : `, hartfrequentie ${v.hr}/min`}`
  const ca = f.content(v.hb, v.sat / 100, v.po2)
  const co = f.hartdebiet(v.hr, v.sv)
  const juist = f.do2(co, ca)
  const toon = (x: number) => `${heel(x)} mL O₂/min`
  const opties = getalOpties(juist, [
    { waarde: juist / 10, waarom: 'De × 10 vergeten: content staat per 100 mL, het debiet per liter.' },
    { waarde: f.do2(co, f.HUFNER * v.hb), waarom: 'Saturatie vergeten.' },
    { waarde: f.do2(co, f.OPGELOST * v.po2), waarom: 'Alleen de opgeloste O₂ gebruikt.' },
    { waarde: f.do2(co, f.HUFNER * v.hb * (v.sat / 100)) * 2, waarom: 'Rekenfout met een factor 2.' },
  ], toon, rng)
  if (v.zonderHr)
    return {
      vraag: `${gegevens}. Hoe groot is het zuurstofaanbod (DO₂)?`,
      opties: shuffle<GenOptie>([{ tekst: 'Dit kan je niet berekenen met deze gegevens', juist: true }, ...opties.slice(0, 3).map((o) => ({ tekst: o.tekst, waarom: 'Zonder hartfrequentie ken je het hartdebiet niet.' }))], rng),
      uitleg: ['DO₂ = CO × CaO₂ × 10 en CO = hartfrequentie × slagvolume. De hartfrequentie ontbreekt.'],
    }
  return {
    vraag: `${gegevens}. Hoe groot is het zuurstofaanbod (DO₂)?`,
    opties,
    uitleg: [`CO = ${v.hr} × ${v.sv} mL = ${fmt(co)} L/min.`, `CaO₂ = 1,35 × ${v.hb} × ${fmt(v.sat / 100)} + 0,003 × ${v.po2} = ${fmt(ca)} mL/100 mL.`, `DO₂ = CO × CaO₂ × 10 = ${heel(juist)} mL O₂/min.`],
  }
}

export function vo2Opgave(rng: Rng): Opgave {
  const co = kies([4, 5, 6, 10, 15], rng)
  const ca = kies([18, 19, 20], rng)
  // een hoge extractie hoort bij een hoog debiet (inspanning), niet bij rust
  const cv = ca - kies(co <= 6 ? [4, 5, 6] : [11, 12, 13], rng)
  if (rng() < 0.5) {
    const juist = f.vo2(co, ca, cv)
    return {
      vraag: `Hartdebiet ${co} L/min, arteriële O₂-content ${ca} mL/100 mL, gemengd veneuze content ${cv} mL/100 mL. Wat is het zuurstofverbruik (VO₂)?`,
      opties: getal(juist, [{ waarde: f.do2(co, ca), waarom: 'Dit is het aanbod DO₂, niet het verbruik.' }, { waarde: juist / 10, waarom: 'De × 10 vergeten.' }, { waarde: f.do2(co, cv), waarom: 'Dit is de hoeveelheid die terugkeert.' }], 'mL/min', rng, heel),
      uitleg: [`Fick: VO₂ = CO × (CaO₂ − CvO₂) × 10 = ${co} × (${ca} − ${cv}) × 10 = ${heel(juist)} mL/min.`],
    }
  }
  const juist = f.extractie(ca, cv) * 100
  return {
    vraag: `Arteriële O₂-content ${ca} mL/100 mL, gemengd veneuze content ${cv} mL/100 mL. Wat is de zuurstofextractie?`,
    opties: getal(juist, [{ waarde: (cv / ca) * 100, waarom: 'Dit is het deel dat niet opgenomen wordt.' }, { waarde: ((ca - cv) / (ca + cv)) * 100, waarom: 'Door de som van beide contents gedeeld in plaats van door de arteriële.' }, { waarde: (cv / (ca + cv)) * 100, waarom: 'Teller en noemer fout: extractie = (CaO₂ − CvO₂)/CaO₂.' }, { waarde: juist / 2, waarom: 'Rekenfout met een factor 2.' }, { waarde: juist / 4, waarom: 'Rekenfout met een factor 4.' }], '%', rng, heel),
    uitleg: [`Extractie = (CaO₂ − CvO₂)/CaO₂ = (${ca} − ${cv})/${ca} = ${heel(juist)} %.`],
  }
}

export const curveO2 = (naam: string, p50: number, streep?: boolean): Curve => ({ naam, streep, punten: Array.from({ length: 51 }, (_, i) => [i * 2.6, f.hill(i * 2.6, p50)] as [number, number]) })
const curveBeeld = (reeksen: Curve[]): Grafiek => ({ soort: 'grafiek', xLabel: 'PO₂ (mmHg)', yLabel: 'Saturatie (%)', reeksen, x: [0, 130], y: [0, 100], xTicks: [0, 27, 40, 60, 100, 130], yTicks: [0, 50, 75, 90, 100] })

export const VERSCHUIVERS: { naam: string; richting: 'rechts' | 'links'; co?: boolean }[] = [
  { naam: 'de pH daalt', richting: 'rechts' },
  { naam: 'de PCO₂ stijgt', richting: 'rechts' },
  { naam: 'de temperatuur stijgt', richting: 'rechts' },
  { naam: 'het 2,3-DPG in de rode bloedcel stijgt', richting: 'rechts' },
  { naam: 'de pH stijgt', richting: 'links' },
  { naam: 'de PCO₂ daalt', richting: 'links' },
  { naam: 'de temperatuur daalt', richting: 'links' },
  { naam: 'het 2,3-DPG daalt', richting: 'links' },
  { naam: 'er is foetaal hemoglobine (HbF) in plaats van HbA', richting: 'links' },
  { naam: 'er is CO-hemoglobine (CO-intoxicatie)', richting: 'links', co: true },
]

export function curve(rng: Rng): Opgave {
  const v = kies(VERSCHUIVERS, rng)
  const R = v.richting === 'rechts'
  return {
    vraag: `Wat gebeurt er met de O₂-dissociatiecurve als ${v.naam}? Vergelijk bij dezelfde PO₂.`,
    matrix: [
      rij('De curve verschuift naar', ['links', 'rechts', 'niet'], v.richting),
      rij('De P50', RICHTING, R ? 'stijgt' : 'daalt', 'P50 = de PO₂ waarbij Hb half verzadigd is.'),
      rij('De affiniteit van Hb voor O₂', RICHTING, R ? 'daalt' : 'stijgt'),
      // bij CO bezet CO zelf de bindingsplaatsen: saturatie en content volgen dan niet de verschuiving
      ...(v.co
        ? [rij('De O₂-content bij dezelfde PO₂', RICHTING, 'daalt', 'CO bezet bindingsplaatsen: er kan minder O₂ op Hb.')]
        : [rij('De saturatie bij dezelfde PO₂', RICHTING, R ? 'daalt' : 'stijgt'), rij('De O₂-content bij dezelfde PO₂', RICHTING, R ? 'daalt' : 'stijgt', 'De content volgt de saturatie.')]),
      rij('O₂-afgifte aan de weefsels', ['makkelijker', 'moeilijker'], R ? 'makkelijker' : 'moeilijker'),
    ],
    visual: curveBeeld([curveO2('normaal', 27), curveO2(R ? 'naar rechts' : 'naar links', R ? 36 : 19, true)]),
    uitleg: [R ? 'Rechts = lagere affiniteit, makkelijker afgeven (Bohr-effect in actief weefsel).' : 'Links = hogere affiniteit: Hb bindt beter maar geeft moeilijker af.', 'De grafiek toont de verschuiving schematisch.'],
    teControleren: v.co ? 'Het effect van CO op de content bij dezelfde PO₂ is een redenering, geen letterlijke zin uit de samenvatting.' : undefined,
  }
}

// ---------- H9: diffusie ----------
export function fick(rng: Rng): Opgave {
  const [mwX, mwY] = kies([[4, 1], [9, 1], [16, 1], [16, 4], [36, 4], [64, 4]] as const, rng)
  const opl = kies([2, 3, 4, 6, 10], rng)
  const juist = f.diffusie(opl, mwX) / f.diffusie(1, mwY)
  return {
    vraag: `Gas X is ${opl} keer beter oplosbaar dan gas Y; het molecuulgewicht is ${mwX} (X) tegenover ${mwY} (Y). Zelfde membraan en zelfde drukverschil. Hoeveel keer sneller diffundeert X?`,
    opties: getal(juist, [
      { waarde: opl / (mwX / mwY), waarom: 'Het molecuulgewicht staat onder een vierkantswortel.' },
      { waarde: opl, waarom: 'Het molecuulgewicht vergeten.' },
      { waarde: opl * Math.sqrt(mwX / mwY), waarom: 'Omgekeerd: een zwaardere molecule diffundeert trager.' },
    ], '×', rng),
    uitleg: [`D ∼ oplosbaarheid/√MG: ${opl} / √(${mwX}/${mwY}) = ${fmt(juist)}.`],
  }
}

export const LIMITATIE = [
  { gas: 'CO (koolmonoxide)', limiet: 'diffusiegelimiteerd', evenwicht: 'nee', waarom: 'CO bindt zo sterk aan Hb dat de PCO in het plasma nauwelijks stijgt.' },
  { gas: 'N₂O (lachgas)', limiet: 'perfusiegelimiteerd', evenwicht: 'ja', waarom: 'Bindt niet aan Hb: de partiële druk in het bloed stijgt heel snel tot die in de alveool.' },
  { gas: 'O₂ in rust bij een gezonde long', limiet: 'perfusiegelimiteerd', evenwicht: 'ja', waarom: 'Evenwicht na ongeveer een derde van de transittijd.' },
  { gas: 'O₂ bij zware inspanning op grote hoogte', limiet: 'diffusiegelimiteerd', evenwicht: 'nee', waarom: 'Klein drukverschil en korte transittijd.' },
  { gas: 'O₂ bij een sterk verdikt alveolair membraan (fibrose) tijdens inspanning', limiet: 'diffusiegelimiteerd', evenwicht: 'nee', waarom: 'De barrière vertraagt de opname te veel.' },
] as const

export function limitatie(rng: Rng): Opgave {
  const g = kies(LIMITATIE, rng)
  const perf = g.limiet === 'perfusiegelimiteerd'
  return {
    vraag: `${g.gas}: hoe gedraagt dit gas zich in de longcapillair?`,
    matrix: [
      rij('De opname is', ['perfusiegelimiteerd', 'diffusiegelimiteerd'], g.limiet),
      rij('Evenwicht met het alveolaire gas aan het einde van de capillair', ['ja', 'nee'], g.evenwicht),
      rij('Meer doorbloeding doet de opname', ['duidelijk stijgen', 'nauwelijks veranderen'], perf ? 'duidelijk stijgen' : 'nauwelijks veranderen'),
      rij('Een dikker membraan doet de opname', ['meteen dalen', 'eerst weinig veranderen'], perf ? 'eerst weinig veranderen' : 'meteen dalen'),
    ],
    uitleg: [g.waarom],
  }
}

// ---------- H10: perfusie ----------
export function west(rng: Rng): Opgave {
  const [pa, ppa, ppv] = kies([[15, 8, 3], [2, 10, 6], [0, 14, 9], [20, 16, 8], [10, 25, 15], [5, 18, 8], [12, 9, 4], [8, 20, 4]] as const, rng)
  const zone = f.westZone(pa, ppa, ppv)
  const juistDrijf = zone === 1 ? 'geen' : String(f.westDrijf(pa, ppa, ppv))
  return {
    vraag: `In een stukje long is P_A = ${pa}, P_arterieel = ${ppa} en P_veneus = ${ppv} (cmH₂O). Over welke zone van West gaat het?`,
    matrix: [
      rij('Zone', ['zone 1', 'zone 2', 'zone 3'], `zone ${zone}`, zone === 1 ? 'P_A > P_a > P_v.' : zone === 2 ? 'P_a > P_A > P_v.' : 'P_a > P_v > P_A.'),
      rij('Drijvende druk voor de flow (cmH₂O)', shuffle([...new Set(['geen', juistDrijf, `${ppa - pa}`, `${ppa - ppv}`, `${pa - ppv}`])], rng), juistDrijf, zone === 1 ? 'Het capillair is dichtgedrukt.' : zone === 2 ? 'P_a − P_A: de veneuze druk doet er niet toe (waterval).' : 'P_a − P_v.'),
      rij('Transmurale druk aan het arteriële einde', ['positief', 'negatief'], ppa > pa ? 'positief' : 'negatief'),
      rij('Capillair', ['dicht (geen flow)', 'deels samengedrukt aan het veneuze einde', 'volledig open'], zone === 1 ? 'dicht (geen flow)' : zone === 2 ? 'deels samengedrukt aan het veneuze einde' : 'volledig open'),
    ],
    uitleg: ['Vergelijk de drie drukken: wie het hoogst is, bepaalt de zone. Zone 1 komt bij een gezonde long normaal niet voor (wel bij overdrukbeademing of bloeding).'],
  }
}

export function pvrSom(rng: Rng): Opgave {
  const [ppa, pla, co] = kies([[15, 8, 5], [25, 8, 5], [30, 10, 5], [18, 8, 10], [35, 15, 4], [20, 5, 5]] as const, rng)
  const juist = f.pvr(ppa, pla, co)
  return {
    vraag: `Gemiddelde druk in de a. pulmonalis ${ppa} mmHg, druk in het linker atrium ${pla} mmHg, hartdebiet ${co} L/min. Wat is de pulmonale vasculaire weerstand?`,
    opties: getal(juist, [
      { waarde: ppa / co, waarom: 'De linker-atriumdruk vergeten: het gaat om het drukverschil.' },
      { waarde: (ppa - pla) * co, waarom: 'Ohm: R = ΔP/debiet, niet ΔP × debiet.' },
      { waarde: co / (ppa - pla), waarom: 'Omgekeerd.' },
    ], 'mmHg·min/L', rng),
    uitleg: [`PVR = (P_PA − P_LA)/CO = (${ppa} − ${pla})/${co} = ${fmt(juist)} mmHg·min/L.`, 'Ter vergelijking: in de grote bloedsomloop is (95 − 2)/5 ≈ 18,6, ruim tien keer hoger.'],
  }
}

export const PVR_VOLUME = [
  { volume: 'bij residueel volume (RV)', totaal: 'hoog', extra: 'hoog (nauw)', alveolair: 'laag', waarom: 'Weinig tractie op de extra-alveolaire vaten: ze vallen dicht.' },
  { volume: 'bij FRC', totaal: 'minimaal', extra: 'tussenin', alveolair: 'tussenin', waarom: 'Het beste compromis tussen beide soorten vaten.' },
  { volume: 'bij totale longcapaciteit (TLC)', totaal: 'hoog', extra: 'laag (wijd)', alveolair: 'hoog', waarom: 'Uitgerekte alveolen knijpen de capillairen plat.' },
] as const

export function pvrVolume(rng: Rng): Opgave {
  const s = kies(PVR_VOLUME, rng)
  return {
    vraag: `Pulmonale vasculaire weerstand ${s.volume}: wat geldt er?`,
    matrix: [
      rij('Totale pulmonale vaatweerstand', ['minimaal', 'hoog'], s.totaal, 'De curve tegen longvolume is U-vormig met het minimum bij FRC.'),
      rij('Weerstand van de extra-alveolaire vaten', ['laag (wijd)', 'tussenin', 'hoog (nauw)'], s.extra),
      rij('Weerstand van de alveolaire capillairen', ['laag', 'tussenin', 'hoog'], s.alveolair),
    ],
    uitleg: [s.waarom],
  }
}

// ---------- H11: ventilatie en perfusie ----------
export function gasvergelijking(rng: Rng, vast?: { paco2: number; fio2?: number; pb?: number }): Opgave {
  const fio2 = vast?.fio2 ?? kies([0.21, 0.21, 0.21, 0.3, 0.4], rng)
  const pb = vast?.pb ?? (fio2 === 0.21 ? kies([760, 760, 560, 380], rng) : 760)
  // op hoogte hyperventileert men: een hoge PaCO₂ zou daar een onmogelijk lage PO₂ geven
  const paco2 = vast?.paco2 ?? kies(pb === 380 ? [20, 25] : pb === 560 ? [30, 40] : [20, 30, 40, 40, 50, 60, 80], rng)
  const juist = f.pAO2(paco2, fio2, pb)
  const pi = f.pTrachea(fio2, pb)
  const uitleg = [`P_IO₂ = ${fmt(fio2)} × (${pb} − 47) = ${heel(pi)} mmHg.`, `P_AO₂ = P_IO₂ − P_ACO₂/0,8 = ${heel(pi)} − ${paco2}/0,8 = ${heel(juist)} mmHg.`]
  const gegevens = `FIO₂ ${fmt(fio2)}, barometerdruk ${pb} mmHg, waterdampspanning 47 mmHg, PaCO₂ ${paco2} mmHg, RQ 0,8`
  if (!vast && rng() < 0.35) {
    // de gemeten PaO₂ moet leefbaar blijven
    const aa = kies([5, 8, 30, 45].filter((x) => Math.round(juist) - x >= 30), rng)
    const gemeten = Math.round(juist) - aa
    return {
      vraag: `${gegevens}. De gemeten PaO₂ is ${gemeten} mmHg. Hoe groot is de A-a-gradiënt?`,
      opties: getal(aa, positief([{ waarde: pi - gemeten, waarom: 'Met de ingeademde PO₂ in plaats van de alveolaire.' }, { waarde: gemeten - paco2, waarom: 'Dit is geen A-a-gradiënt.' }, { waarde: fio2 * pb - gemeten, waarom: 'Waterdamp en CO₂ vergeten.' }, { waarde: juist, waarom: 'Dit is de P_AO₂ zelf.' }]), 'mmHg', rng, heel),
      uitleg: [...uitleg, `A-a = ${heel(juist)} − ${gemeten} = ${aa} mmHg (${aa <= 10 ? 'normaal' : 'verhoogd: de long zelf is mee betrokken'}).`],
    }
  }
  return {
    vraag: `${gegevens}. Wat is de alveolaire PO₂?`,
    opties: getal(juist, positief([
      { waarde: pi, waarom: 'De CO₂ vergeten: dit is de PO₂ van de ingeademde lucht.' },
      { waarde: pi - paco2, waarom: 'Niet door het RQ gedeeld.' },
      { waarde: fio2 * pb - paco2 / f.RQ, waarom: 'De waterdampspanning vergeten.' },
      { waarde: pi - paco2 * f.RQ, waarom: 'Met RQ vermenigvuldigd in plaats van gedeeld.' },
    ]), 'mmHg', rng, heel),
    uitleg,
  }
}

export function ventilatie(rng: Rng): Opgave {
  if (rng() < 0.5) {
    const vt = kies([400, 500, 600], rng)
    const vd = 150
    const fr = kies([10, 12, 15, 20, 30], rng)
    const juist = f.va(vt, vd, fr) / 1000
    return {
      vraag: `Teugvolume ${vt} mL, dode ruimte ${vd} mL, ademfrequentie ${fr}/min. Wat is de alveolaire ventilatie?`,
      opties: getal(juist, [{ waarde: (vt * fr) / 1000, waarom: 'Dit is de minuutventilatie: de dode ruimte moet eraf.' }, { waarde: (vd * fr) / 1000, waarom: 'Dit is de dode-ruimteventilatie.' }, { waarde: (vt * fr - vd) / 1000, waarom: 'De dode ruimte gaat bij elke ademteug verloren.' }, { waarde: ((vt + vd) * fr) / 1000, waarom: 'Opgeteld in plaats van afgetrokken.' }], 'L/min', rng),
      uitleg: [`V_A = (V_T − V_D) × f = (${vt} − ${vd}) × ${fr} = ${fmt(juist)} L/min.`, `Minuutventilatie V_E = ${fmt((vt * fr) / 1000)} L/min; daarvan gaat ${fmt((vd * fr) / 1000)} L/min naar de dode ruimte.`],
    }
  }
  const va2 = kies([2.1, 2.8, 6.3, 8.4], rng)
  const juist = f.paco2Bij(4.2, 40, va2)
  return {
    vraag: `Bij een alveolaire ventilatie van 4,2 L/min is de PaCO₂ 40 mmHg. De CO₂-productie blijft gelijk en de alveolaire ventilatie wordt ${fmt(va2)} L/min. Wat wordt de PaCO₂?`,
    opties: getal(juist, [{ waarde: (40 * va2) / 4.2, waarom: 'Omgekeerd: meer ventilatie geeft een lagere PaCO₂.' }, { waarde: 40, waarom: 'De PaCO₂ hangt recht van de alveolaire ventilatie af.' }, { waarde: 40 + (4.2 - va2) * 5, waarom: 'Het verband is omgekeerd evenredig, niet lineair.' }], 'mmHg', rng, heel),
    uitleg: [`P_ACO₂ ∼ V̇CO₂/V_A: omgekeerd evenredig. 40 × 4,2/${fmt(va2)} = ${heel(juist)} mmHg.`, va2 < 4.2 ? 'Hypoventilatie → hypercapnie.' : 'Hyperventilatie → hypocapnie.'],
  }
}

export const VQ_GEVALLEN = [
  { naam: 'de apex van de long (rechtopstaand, vergeleken met de basis)', vent: 'lager', perf: 'lager', vq: 'hoger', po2: 'hoger', pco2: 'lager', waarom: 'Ventilatie en perfusie nemen allebei toe naar de basis, maar de perfusie veel sterker.' },
  { naam: 'de basis van de long (rechtopstaand, vergeleken met de apex)', vent: 'hoger', perf: 'hoger', vq: 'lager', po2: 'lager', pco2: 'hoger', waarom: 'Meer ventilatie, maar nog veel meer perfusie.' },
] as const

export function vqRegio(rng: Rng): Opgave {
  const g = kies(VQ_GEVALLEN, rng)
  const hl = ['hoger', 'lager']
  return {
    vraag: `Vergelijk ${g.naam}.`,
    matrix: [rij('Ventilatie', hl, g.vent), rij('Perfusie', hl, g.perf), rij('V/Q-verhouding', hl, g.vq), rij('Alveolaire PO₂', hl, g.po2), rij('Alveolaire PCO₂', hl, g.pco2)],
    uitleg: [g.waarom, 'Apex: V/Q ≈ 3,3 (PO₂ 132, PCO₂ 28). Basis: V/Q ≈ 0,63 (PO₂ 89, PCO₂ 42).'],
  }
}

export function vqExtreem(rng: Rng): Opgave {
  const shunt = rng() < 0.5
  return {
    vraag: shunt ? 'Een longgebied wordt wel doorbloed maar niet geventileerd (bv. atelectase). Vul in.' : 'Een longgebied wordt wel geventileerd maar niet doorbloed (bv. longembool). Vul in.',
    matrix: [
      rij('V/Q gaat naar', ['0', '1', '∞'], shunt ? '0' : '∞'),
      rij('Dit heet', ['shunt', 'dode ruimte'], shunt ? 'shunt' : 'dode ruimte'),
      rij('Het alveolaire gas gaat lijken op', ['gemengd veneus bloed', 'ingeademde lucht'], shunt ? 'gemengd veneus bloed' : 'ingeademde lucht'),
      rij('Extra zuurstof corrigeert de hypoxemie', ['goed', 'nauwelijks'], shunt ? 'nauwelijks' : 'goed', shunt ? 'Het shuntbloed komt de extra O₂ nooit tegen.' : 'De doorbloede alveolen kunnen wel meer O₂ opnemen.'),
    ],
    uitleg: [shunt ? 'Shunt: V/Q = 0; de alveool neemt de samenstelling van het gemengd veneuze bloed aan (PO₂ ±40, PCO₂ ±45).' : 'Dode ruimte: V/Q = ∞; de alveool houdt de samenstelling van de ingeademde lucht (PO₂ ±150, PCO₂ 0).'],
  }
}

// ---------- H12: controle van de ventilatie ----------
export const PRIKKELS = [
  { naam: 'Acute hypercapnie (PaCO₂ 50 mmHg)', centraal: 'ja', perifeer: 'ja', vent: 'stijgt', waarom: 'CO₂ passeert de bloed-hersenbarrière (pH in liquor daalt) en prikkelt ook de perifere receptoren. Sterkste prikkel.' },
  { naam: 'Hypoxie (PaO₂ 45 mmHg) bij normale PaCO₂', centraal: 'nee', perifeer: 'ja', vent: 'stijgt', waarom: 'Alleen de perifere chemoreceptoren meten de PO₂.' },
  { naam: 'Metabole acidose (H⁺ stijgt in bloed)', centraal: 'nee', perifeer: 'ja', vent: 'stijgt', waarom: 'H⁺ passeert de bloed-hersenbarrière niet vlot; de perifere receptoren reageren wel.' },
  { naam: 'Anemie met normale PaO₂ en PaCO₂', centraal: 'nee', perifeer: 'nee', vent: 'verandert niet', waarom: 'De chemoreceptoren meten de PO₂, niet de O₂-content.' },
  { naam: 'CO-intoxicatie met normale PaO₂', centraal: 'nee', perifeer: 'nee', vent: 'verandert niet', waarom: 'PaO₂ blijft normaal, enkel de content daalt.' },
  { naam: 'Hypocapnie na hyperventilatie', centraal: 'ja', perifeer: 'ja', vent: 'daalt', waarom: 'Minder CO₂-prikkel op beide soorten receptoren.' },
] as const

export function chemo(rng: Rng): Opgave {
  const p = kies(PRIKKELS, rng)
  return {
    vraag: `${p.naam}. Welke chemoreceptoren reageren, en wat doet de ventilatie?`,
    matrix: [rij('Centrale chemoreceptoren veranderen hun activiteit', ['ja', 'nee'], p.centraal), rij('Perifere chemoreceptoren veranderen hun activiteit', ['ja', 'nee'], p.perifeer), rij('Ventilatie', ['stijgt', 'daalt', 'verandert niet'], p.vent)],
    uitleg: [p.waarom],
  }
}

// ---------- H13: spirometrie ----------
const tempo = (fev1: number, fvc: number) => -Math.log(1 - Math.min(0.99, fev1 / fvc))
/** Seconden tot 98 % van de FVC uitgeademd is (minstens 6): bij obstructie duurt dat veel langer. */
export const expiratieDuur = (fev1: number, fvc: number) => Math.max(6, Math.ceil(Math.log(50) / tempo(fev1, fvc)))
/** Volume-tijdcurve van een geforceerde uitademing: FEV1 op 1 s, FVC als eindwaarde. */
export function expirogram(naam: string, fev1: number, fvc: number, streep?: boolean, duur = 6): Curve {
  const k = tempo(fev1, fvc)
  return { naam, streep, punten: Array.from({ length: duur * 10 + 1 }, (_, i) => [i / 10, fvc * (1 - Math.exp(-k * (i / 10)))] as [number, number]) }
}
export const spiroBeeld = (reeksen: Curve[], max: number, duur = 6): Grafiek => ({
  soort: 'grafiek', xLabel: 'Tijd (s)', yLabel: 'Uitgeademd volume (L)', reeksen, x: [0, duur], y: [0, max], xTicks: Array.from({ length: duur + 1 }, (_, i) => i).filter((i) => duur <= 8 || i === 1 || i % 2 === 0), yTicks: Array.from({ length: max + 1 }, (_, i) => i),
})

/** [FEV1, FVC, voorspelde FVC] */
export const SPIRO = [
  [3.0, 3.7, 3.8], [3.3, 4.0, 4.0], [4.0, 4.8, 4.9], [2.7, 3.2, 3.4],
  [2.3, 3.4, 3.8], [1.4, 3.0, 4.0], [0.6, 2.7, 3.8], [2.0, 3.6, 4.6],
  [2.2, 2.4, 4.0], [1.8, 2.0, 3.8], [2.6, 2.9, 4.8], [1.5, 1.7, 3.4],
] as const

export function spirometrie(rng: Rng): Opgave {
  const [fev1, fvc, voorspeld] = kies(SPIRO, rng)
  const p = f.patroon(fev1, fvc, voorspeld)
  const index = `${heel(f.tiffeneau(fev1, fvc) * 100)} %`
  const duur = expiratieDuur(fev1, fvc)
  return {
    vraag: `Geforceerde uitademing: FEV₁ ${fmt(fev1)} L, FVC ${fmt(fvc)} L, voorspelde FVC ${fmt(voorspeld)} L. Bepaal het patroon.`,
    matrix: [
      rij('Tiffeneau-index (FEV₁/FVC)', shuffle([...new Set([index, `${heel((fvc / voorspeld) * 100)} %`, `${heel((fev1 / voorspeld) * 100)} %`, `${heel((1 - fev1 / fvc) * 100)} %`])], rng), index, `${fmt(fev1)}/${fmt(fvc)} = ${index}.`),
      rij('Patroon', ['normaal', 'obstructief', 'restrictief'], p, p === 'obstructief' ? 'Verlaagde index: de uitademing is vertraagd.' : p === 'restrictief' ? 'Index behouden maar FVC duidelijk lager dan voorspeld.' : 'Index en FVC normaal.'),
      rij('Past bij', ['gezonde long', 'astma of COPD', 'longfibrose of thoraxwandstijfheid'], p === 'normaal' ? 'gezonde long' : p === 'obstructief' ? 'astma of COPD' : 'longfibrose of thoraxwandstijfheid'),
    ],
    visual: spiroBeeld([expirogram('patiënt', fev1, fvc, false, duur), expirogram('referentie', voorspeld * 0.82, voorspeld, true, duur)], Math.ceil(voorspeld), duur),
    uitleg: ['Normaal is de index ongeveer 80–85 %. Een spirometer meet het restvolume niet: restrictie bevestig je met de TLC.'],
  }
}

// ---------- H14: hypoxie ----------
const HYPOXIE_OPTIE: Record<f.HypoxieOorzaak, [string, string]> = {
  hypoventilatie: ['hypoventilatie', 'Bij hypoventilatie is de PaCO₂ verhoogd en de A-a-gradiënt normaal.'],
  'lage ingeademde PO2': ['lage ingeademde PO₂ (hoogte)', 'Een lage ingeademde PO₂ geeft een normale A-a-gradiënt en eerder een lage PaCO₂.'],
  'diffusie of V/Q-mismatch': ['diffusiestoornis of V/Q-mismatch', 'Diffusiestoornis en V/Q-mismatch geven een verhoogde A-a-gradiënt die goed op O₂ reageert.'],
  shunt: ['shunt', 'Een shunt geeft een verhoogde A-a-gradiënt die slecht op O₂ reageert.'],
}

export function hypoxie(rng: Rng): Opgave {
  const soort = kies(Object.keys(HYPOXIE_OPTIE) as f.HypoxieOorzaak[], rng)
  const hoogte = soort === 'lage ingeademde PO2'
  // de waarden zijn zo gekozen dat de PaO₂ altijd onder 60 ligt: er is echt hypoxemie
  const paco2 = soort === 'hypoventilatie' ? kies([70, 80], rng) : hoogte ? kies([28, 30], rng) : kies([36, 40], rng)
  const aa = soort === 'hypoventilatie' || hoogte ? kies([5, 8], rng) : kies([50, 55, 60], rng)
  const pao2 = Math.round(f.pAO2(paco2, f.FIO2, hoogte ? 450 : 760) - aa)
  const reageert = soort !== 'shunt'
  const juist = f.hypoxieOorzaak({ paco2, aa, reageertOpO2: reageert })
  return {
    vraag: `${hoogte ? 'Op grote hoogte' : 'Op zeeniveau, bij kamerlucht'}: PaO₂ ${pao2} mmHg, PaCO₂ ${paco2} mmHg, A-a-gradiënt ${aa} mmHg.${aa > 10 ? (reageert ? ' Met extra zuurstof stijgt de PaO₂ goed.' : ' Met 100 % zuurstof stijgt de PaO₂ nauwelijks.') : ''} Wat is de belangrijkste oorzaak van de hypoxemie?`,
    opties: keuze(HYPOXIE_OPTIE[juist][0], (Object.keys(HYPOXIE_OPTIE) as f.HypoxieOorzaak[]).filter((o) => o !== juist).map((o) => HYPOXIE_OPTIE[o]), rng),
    uitleg: ['Hypoxemie: PaO₂ < 60 mmHg; hypercapnie: PaCO₂ > 45 mmHg. A-a ≤ 10 is normaal.', aa <= 10 ? 'Normale A-a: de long zelf is gezond; kijk naar ventilatie (PaCO₂) en ingeademde PO₂.' : 'Verhoogde A-a: probleem in de long; de reactie op O₂ onderscheidt shunt van de rest.'],
  }
}

// ---------- H15: oedeem en beademing ----------
export function beademing(rng: Rng): Opgave {
  const volume = rng() < 0.5
  const [wat, soort] = kies([['de compliantie van de long daalt (ARDS, longoedeem)', 'C'], ['de luchtwegweerstand stijgt (secreties, bronchospasme)', 'R']] as const, rng)
  return {
    vraag: `${volume ? 'Volumegestuurde' : 'Drukgestuurde'} beademing: ${wat}. De instellingen blijven gelijk. Wat gebeurt er?`,
    matrix: [
      rij('Wat stel je vast in', ['het volume', 'de druk'], volume ? 'het volume' : 'de druk'),
      rij('Teugvolume', RICHTING, volume ? 'blijft gelijk' : 'daalt', volume ? 'Het toestel levert het ingestelde volume.' : soort === 'C' ? 'Bij dezelfde druk past er minder volume in een stijve long.' : 'Bij meer weerstand stroomt er in dezelfde inspiratietijd minder lucht binnen.'),
      rij('Piekdruk in de luchtwegen', RICHTING, volume ? 'stijgt' : 'blijft gelijk', volume ? 'Om hetzelfde volume te leveren is meer druk nodig: risico op barotrauma.' : 'De druk is begrensd door het toestel.'),
      rij('Richting van de druk', ['positief', 'negatief'], 'positief', 'Beide vormen duwen lucht naar binnen.'),
    ],
    uitleg: [volume ? 'Volumegestuurd: volume vast, druk volgt uit de druk-volumerelatie van de patiënt.' : 'Drukgestuurd: druk vast, volume volgt uit compliantie en weerstand.'],
    teControleren: !volume && soort === 'R' ? 'Het effect van weerstand bij drukgestuurde beademing hangt af van de inspiratietijd.' : undefined,
  }
}

export function pf(rng: Rng): Opgave {
  const [pao2, fio2] = kies([[100, 0.21], [80, 0.4], [70, 0.5], [120, 0.6], [60, 0.8], [90, 0.3], [150, 0.5]] as const, rng)
  const juist = pao2 / fio2
  return {
    vraag: `PaO₂ ${pao2} mmHg bij FIO₂ ${fmt(fio2)}. Wat is de P/F-ratio?`,
    opties: getal(juist, [{ waarde: pao2 * fio2, waarom: 'Delen, niet vermenigvuldigen.' }, { waarde: pao2, waarom: 'Je deelt door de FIO₂ om patiënten met verschillende zuurstoftoediening te vergelijken.' }, { waarde: (pao2 / fio2) * 0.21, waarom: 'Niet terugrekenen naar kamerlucht.' }], '', rng, heel),
    uitleg: [`P/F = PaO₂/FIO₂ = ${pao2}/${fmt(fio2)} = ${heel(juist)}.`, juist <= 300 ? '≤ 300: past bij ARDS.' : 'Normaal ongeveer 475.'],
    teControleren: 'De drempel voor ARDS komt uit een aanvulling, niet uit de les.',
  }
}

export function starling(rng: Rng): Opgave {
  const gevallen = [
    ['De druk in het linker atrium stijgt (linkerhartfalen)', 'hydrostatische druk in de capillair', 'cardiogeen (hydrostatisch)', 'weinig'],
    ['Het capillaire endotheel en alveolaire epitheel zijn beschadigd (sepsis, ARDS)', 'permeabiliteit van de wand', 'niet-cardiogeen (permeabiliteit)', 'veel'],
    ['Het eiwitgehalte in het plasma daalt sterk', 'colloïd-osmotische druk van het plasma', 'door lage oncotische druk', 'weinig'],
  ] as const
  const [wat, factor, soort, eiwit] = kies(gevallen, rng)
  return {
    vraag: `${wat}. Wat verandert er in de Starling-balans?`,
    matrix: [
      rij('Wat verandert vooral', gevallen.map((g) => g[1]), factor),
      rij('Soort oedeem', gevallen.map((g) => g[2]), soort),
      rij('Eiwit in het oedeemvocht', ['weinig', 'veel'], eiwit),
      rij('Netto vochtuittreding', ['meer', 'minder'], 'meer'),
    ],
    uitleg: ['Netto flux = K × [(P_c − P_i) − σ(π_c − π_i)].'],
  }
}

const G = (naam: string, titel: string, hoofdstuk: number, sectie: string, maak: (rng: Rng) => Opgave): Generator => ({ id: `ad:gen:${naam}`, titel, hoofdstuk, sectie, maak })

export const GENERATOREN: Generator[] = [
  G('gaswet', 'Partiële druk (Dalton)', 5, 'ad5-partiele-druk-de-wet-van-dalton-en-de-ideale-gaswet', gaswet),
  G('volumes', 'Longvolumes en capaciteiten', 5, 'ad5-spirometrie', volumes),
  G('helium', 'Heliumverdunning (FRC)', 5, 'ad5-spirometrie', helium),
  G('drukken', 'Transpulmonale druk', 6, 'ad6-het-drukverschil-over-de-wand-telt', drukken),
  G('compliantie', 'Compliantie', 6, 'ad6-compliantie-de-soepelheid', compliantieVraag),
  G('laplace', 'Laplace en surfactant', 6, 'ad6-de-alveool-als-zeepbel-de-wet-van-laplace', laplaceVraag),
  G('cyclus', 'De ademcyclus', 7, 'ad7-de-ademcyclus-stap-voor-stap', cyclus),
  G('poiseuille', 'Luchtwegweerstand (Poiseuille)', 7, 'ad7-poiseuille-en-reynolds', poiseuille),
  G('compressie', 'Dynamische compressie', 7, 'ad7-5-de-transmurale-druk-over-de-luchtweg-dynamische-compressie', compressie),
  G('content', 'O₂-content', 8, 'ad8-oxygen-content-hoeveel-zuurstof-zit-er-in-100-ml-bloed', contentOpgave),
  G('do2', 'O₂-aanbod (DO₂)', 8, 'ad8-oxygen-delivery-hoeveel-zuurstof-bieden-we-per-minuut-aan', do2Opgave),
  G('vo2', 'Verbruik en extractie', 8, 'ad8-verbruik-en-extractie', vo2Opgave),
  G('curve', 'Verschuiving van de dissociatiecurve', 8, 'ad8-verschuivingen-naar-links-en-rechts', curve),
  G('fick', 'Diffusiesnelheid (Fick en Graham)', 9, 'ad9-wat-is-diffusie', fick),
  G('limitatie', 'Diffusie- of perfusielimitatie', 9, 'ad9-extremen-bestaan', limitatie),
  G('pvr', 'Pulmonale vaatweerstand', 10, 'ad10-de-pulmonale-circulatie-meten', pvrSom),
  G('pvr-volume', 'Vaatweerstand en longvolume', 10, 'ad10-1-het-longvolume-minimaal-bij-frc', pvrVolume),
  G('west', 'Zones van West', 10, 'ad10-de-zones-van-west', west),
  G('gasvergelijking', 'Alveolaire gasvergelijking', 11, 'ad11-de-twee-vergelijkingen-gecombineerd', gasvergelijking),
  G('ventilatie', 'Alveolaire ventilatie en dode ruimte', 11, 'ad11-dode-ruimte-en-alveolaire-ventilatie', ventilatie),
  G('vq-regio', 'V/Q: apex tegenover basis', 11, 'ad11-regionale-verschillen-in-v-q', vqRegio),
  G('vq-extreem', 'Shunt en dode ruimte', 11, 'ad11-shunt-v-q-0', vqExtreem),
  G('chemo', 'Chemoreceptoren', 12, 'ad12-integratie-van-de-receptoren', chemo),
  G('spirometrie', 'Spirometrie: obstructief of restrictief', 13, 'ad13-obstructief-tegenover-restrictief', spirometrie),
  G('hypoxie', 'Oorzaak van hypoxemie', 14, 'ad14-samengevat', hypoxie),
  G('beademing', 'Volume- of drukgestuurde beademing', 15, 'ad15-volumegestuurd-tegenover-drukgestuurd', beademing),
  G('starling', 'Longoedeem (Starling)', 15, 'ad15-de-krachten-starling', starling),
  G('pf', 'P/F-ratio', 15, 'ad15-ards-permeabiliteitsoedeem', pf),
]
