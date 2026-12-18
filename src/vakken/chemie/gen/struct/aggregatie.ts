// Generatoren voor H5 (aggregatietoestanden): p–T-diagrammen van water en CO₂ (pijlen → faseovergangen, fase in een punt,
// vaste punten), gaswet en Dalton, kookpunten en dampspanning rangschikken, sterkste secundaire interactie, en de
// klassieke begripsvragen (koken, snelkookpan, Everest, dampspanning, oppervlaktespanning, bevochtiging, oplosbaarheid).
// De waarheid komt uit data/struct/zuiver.ts en data/struct/metalen.ts (KOOKPUNTEN, ALCOHOLEN, GAS).
import type { Moeilijkheid } from '../../types'
import { FASE_NAAM, ZUIVER, fasenLangs, overgang, overgangen, type Fase, type Pad } from '../../data/struct/zuiver'
import { ALCOHOLEN, BRON_GAS, GAS, KOOKPUNTEN, type Kookpunt } from '../../data/struct/metalen'
import { fmt, getalOpties, kans, kies, metBronId, neem, opgave, opties, redeneringen, shuffle, volgordeOpties, type OptieIn, type Rng, type StructGenerator } from './basis'

const S_FASE = 'ch5-5-6-fasediagrammen-zuivere'
const S_GAS = 'ch5-5-2-gassen'
const S_VLOEI = 'ch5-5-3-vloeistoffen'
const S_DAMP = 'ch5-5-5-dampspanning'

// ---------------- 1. p–T-diagram: pijl → faseovergangen ----------------

const DRUK: Record<'water' | 'co2', number[]> = {
  water: [1, 2, 10, 100, 760, 7600, 100000, 218 * 760],
  co2: [0.5, 1, 2, 10, 50, 100, 1000, 2000],
}
const TEMP: Record<'water' | 'co2', number[]> = {
  water: [-30, -20, -10, -1, 10, 25, 50, 80, 120, 150],
  co2: [-100, -90, -80, -70, -60, -40, -20, 0, 20],
}
const drukTekst = (stof: 'water' | 'co2', p: number) =>
  stof === 'water' ? (p >= 7600 ? `${fmt(p / 760, 0)} atm` : `${fmt(p, Number.isInteger(p) ? 0 : 2)} Torr`) : `${fmt(p, Number.isInteger(p) ? 0 : 1)} atm`

const OVERGANG_LIJST = ['smelten', 'kristallisatie (stollen)', 'koken (verdampen)', 'condensatie', 'sublimatie', 'rijping (depositie)']
const omgekeerd: Record<string, string> = {
  smelten: 'kristallisatie (stollen)',
  'kristallisatie (stollen)': 'smelten',
  'koken (verdampen)': 'condensatie',
  condensatie: 'koken (verdampen)',
  sublimatie: 'rijping (depositie)',
  'rijping (depositie)': 'sublimatie',
}
const reeks = (o: string[]) => (o.length ? o.join(', daarna ') : 'geen faseovergang')

function robuust(pad: Pad): boolean {
  const ref = reeks(overgangen(fasenLangs(pad, 1500)))
  const var1 = pad.soort === 'isobaar' ? [{ ...pad, p0: pad.p0 * 1.15, p1: pad.p1 * 1.15 }, { ...pad, p0: pad.p0 / 1.15, p1: pad.p1 / 1.15 }] : [{ ...pad, T0: pad.T0 + 0.3, T1: pad.T1 + 0.3 }, { ...pad, T0: pad.T0 - 0.3, T1: pad.T1 - 0.3 }]
  const var2 = pad.soort === 'isobaar' ? [{ ...pad, T0: pad.T0 + Math.sign(pad.T0 - pad.T1) * 3 }, { ...pad, T1: pad.T1 + Math.sign(pad.T1 - pad.T0) * 3 }] : [{ ...pad, p0: pad.p0 * (pad.p0 > pad.p1 ? 1.3 : 1 / 1.3) }, { ...pad, p1: pad.p1 * (pad.p1 > pad.p0 ? 1.3 : 1 / 1.3) }]
  return [...var1, ...var2].every((q) => reeks(overgangen(fasenLangs(q, 1500))) === ref) && !fasenLangs(pad, 1500).includes('superkritisch')
}

function kiesPad(rng: Rng): Pad {
  for (let i = 0; i < 400; i++) {
    const stof = kans(0.55, rng) ? 'water' : 'co2'
    const soort = kans(0.5, rng) ? 'isobaar' : 'isotherm'
    let pad: Pad
    if (soort === 'isobaar') {
      const p = kies(DRUK[stof].slice(0, 6), rng)
      const [a, b] = neem(TEMP[stof], 2, rng)
      if (Math.abs(a - b) < 30) continue
      pad = { stof, soort, T0: a, T1: b, p0: p, p1: p }
    } else {
      const T = kies(TEMP[stof].filter((t) => t <= (stof === 'water' ? 150 : 20)), rng)
      const [a, b] = neem(DRUK[stof], 2, rng)
      if (Math.max(a, b) / Math.min(a, b) < 5) continue
      pad = { stof, soort, T0: T, T1: T, p0: a, p1: b }
    }
    if (robuust(pad)) return pad
  }
  return { stof: 'water', soort: 'isobaar', T0: -20, T1: 120, p0: 760, p1: 760 }
}

function padVraag(rng: Rng, m: Moeilijkheid) {
  const pad = kiesPad(rng)
  const z = ZUIVER[pad.stof]
  const fasen = fasenLangs(pad)
  const o = overgangen(fasen)
  const juist = reeks(o)
  const padTekst =
    pad.soort === 'isobaar'
      ? `Je ${pad.T1 > pad.T0 ? 'verwarmt' : 'koelt'} ${z.naam} bij een constante druk van ${drukTekst(pad.stof, pad.p0)} van ${fmt(pad.T0)} °C ${pad.T1 > pad.T0 ? 'tot' : 'af tot'} ${fmt(pad.T1)} °C.`
      : `Je ${pad.p1 > pad.p0 ? 'drukt' : 'laat'} ${z.naam} bij een constante temperatuur van ${fmt(pad.T0)} °C ${pad.p1 > pad.p0 ? 'samen' : 'uitzetten'} van ${drukTekst(pad.stof, pad.p0)} tot ${drukTekst(pad.stof, pad.p1)}.`
  const fouten: OptieIn[] = []
  if (o.length) fouten.push({ tekst: reeks(o.map((x) => omgekeerd[x])), waarom: 'Richting van de pijl omgekeerd: dat zijn de overgangen in de andere richting.' })
  if (o.length === 2) {
    fouten.push({ tekst: reeks([o[0]]), waarom: `Je stopt te vroeg: na ${o[0]} kruis je nog een tweede lijn.` })
    fouten.push({ tekst: reeks([overgang(fasen[0], fasen[2])]), waarom: `Je slaat de tussenliggende fase (${FASE_NAAM[fasen[1]]}) over.` })
  }
  if (o.length === 1 && o[0] === 'sublimatie') fouten.push({ tekst: 'smelten, daarna koken (verdampen)', waarom: `Onder het tripelpunt (${drukTekst(pad.stof, z.tripel.p)}) bestaat geen vloeistof: je gaat rechtstreeks van vast naar gas.` })
  if (o.length === 1 && o[0] === 'rijping (depositie)') fouten.push({ tekst: 'condensatie, daarna kristallisatie (stollen)', waarom: `Onder het tripelpunt bestaat geen vloeistof: gas gaat rechtstreeks over in vast.` })
  if (pad.stof === 'water' && pad.soort === 'isotherm' && o.includes('smelten'))
    fouten.push({ tekst: reeks(o.map((x) => (x === 'smelten' ? 'kristallisatie (stollen)' : x))), waarom: 'Water is uitzonderlijk: de smeltlijn helt naar links, dus samendrukken doet ijs smelten, niet stollen.', mis: 'water-druk-stollen' })
  if (pad.stof === 'water' && pad.soort === 'isotherm' && o.includes('kristallisatie (stollen)') && pad.p1 < pad.p0)
    fouten.push({ tekst: reeks(o.filter((x) => x !== 'kristallisatie (stollen)')), waarom: 'Bij water net onder 0 °C kruis je bij dalende druk eerst de smeltlijn (die naar links helt): de vloeistof stolt eerst.', mis: 'water-druk-stollen' })
  if (o.length) fouten.push({ tekst: 'geen faseovergang', waarom: 'De pijl kruist wel een of meer lijnen van het diagram.' })
  for (const x of shuffle(['smelten, daarna koken (verdampen)', 'condensatie, daarna kristallisatie (stollen)', ...OVERGANG_LIJST], rng)) fouten.push({ tekst: x, waarom: 'Dit past bij een andere pijl in het diagram, niet bij deze.' })
  const tripel = `${fmt(z.tripel.T, Number.isInteger(z.tripel.T) ? 0 : 2)} °C en ${drukTekst(pad.stof, z.tripel.p)}`
  return opgave({
    variant: `pt:${pad.stof}:${pad.soort}:${pad.T0}:${pad.T1}:${pad.p0}:${pad.p1}`,
    hoofdstuk: 'CH5',
    sectie: S_FASE,
    vaardigheid: 'diagram',
    moeilijkheid: m,
    klassieker: pad.stof === 'water' && pad.soort === 'isotherm',
    stam: `${padTekst} Welke faseovergang(en) treden op, in volgorde? (Fasediagram van ${z.naam}: tripelpunt ${tripel}; de smeltlijn helt ${z.helling === 'negatief' ? 'naar links (negatief)' : 'naar rechts (positief)'}.)`,
    opties: opties({ tekst: juist, waarom: `Langs de pijl doorloop je ${fasen.map((f) => FASE_NAAM[f]).join(' → ')}.` }, fouten, rng),
    stappen: [
      `Teken de pijl: ${pad.soort === 'isobaar' ? 'horizontaal (druk constant, T verandert)' : 'verticaal (T constant, druk verandert)'}.`,
      `Startpunt: ${FASE_NAAM[fasen[0]]}; eindpunt: ${FASE_NAAM[fasen[fasen.length - 1]]}.`,
      o.length ? `Onderweg kruis je ${o.length === 1 ? 'één lijn' : `${o.length} lijnen`}: ${fasen.map((f) => FASE_NAAM[f]).join(' → ')}.` : 'De pijl blijft in één gebied.',
      `Dus: ${juist}.`,
    ],
    redeneringen: redeneringen(
      `Volg de pijl van ${FASE_NAAM[fasen[0]]} naar ${FASE_NAAM[fasen[fasen.length - 1]]} en benoem elke lijn die je kruist: ${juist}.`,
      [`${juist}, want ${z.naam} doorloopt bij opwarmen altijd vast → vloeibaar → gas.`, 'Juist antwoord, foute reden: welke overgangen optreden hangt af van de druk (onder het tripelpunt geen vloeistof) en van de richting van de pijl.'],
      [`Startpunt en eindpunt juist; ${o.length ? `maar onderweg kruis je ${o.length === 1 ? 'nog een extra lijn' : 'maar één lijn'}` : 'maar onderweg kruis je een lijn'}.`, 'Fout in de laatste stap: de lijnen die de pijl kruist verkeerd geteld.'],
      [pad.soort === 'isobaar' ? 'Constante druk = een verticale pijl in het diagram.' : 'Constante temperatuur = een horizontale pijl in het diagram.', 'Verwisseld: T staat horizontaal, p verticaal; bij constante druk loopt de pijl horizontaal.'],
    ),
    bron: z.bron,
    figuur: { soort: 'pT', data: { stof: pad.stof, pad }, alt: `p–T-diagram van ${z.naam} met een pijl` },
  })
}

// ---------------- 2. p–T-diagram: fase in een punt en vaste punten ----------------

function puntVraag(rng: Rng, m: Moeilijkheid) {
  if (kans(0.3, rng)) return vastPuntVraag(rng, m)
  for (let i = 0; i < 300; i++) {
    const stof = kans(0.55, rng) ? 'water' : 'co2'
    const z = ZUIVER[stof]
    const T = kies(TEMP[stof], rng)
    const p = kies(DRUK[stof].slice(0, 7), rng)
    const f = z.fase(T, p)
    if (f === 'superkritisch') continue
    const ok = [z.fase(T + 2, p), z.fase(T - 2, p), z.fase(T, p * 1.25), z.fase(T, p / 1.25)].every((g) => g === f)
    if (!ok) continue
    const naam = (x: Fase) => ({ vast: 'vast', vloeistof: 'vloeibaar', gas: 'gas (damp)', superkritisch: 'superkritisch' })[x]
    const fouten: OptieIn[] = (['vast', 'vloeistof', 'gas'] as Fase[])
      .filter((x) => x !== f)
      .map((x) => ({
        tekst: naam(x),
        waarom:
          x === 'vloeistof' && p < z.tripel.p ? `Onder het tripelpunt (${drukTekst(stof, z.tripel.p)}) bestaat geen vloeistof.`
          : x === 'vloeistof' && stof === 'co2' && p <= 1 ? 'CO₂ is bij 1 atm nooit vloeibaar: het sublimeert (droog ijs).'
          : `Bij ${fmt(T)} °C en ${drukTekst(stof, p)} lig je niet in het gebied ${naam(x)}.`,
      }))
    fouten.push({ tekst: 'vast en vloeibaar in evenwicht', waarom: 'Twee fasen in evenwicht alleen óp een lijn; dit punt ligt in een gebied.' })
    return opgave({
      variant: `ptpunt:${stof}:${T}:${p}`,
      hoofdstuk: 'CH5',
      sectie: S_FASE,
      vaardigheid: 'diagram',
      moeilijkheid: m,
      stam: `In welke toestand bevindt ${z.naam} zich bij ${fmt(T)} °C en ${drukTekst(stof, p)}? (Tripelpunt ${fmt(z.tripel.T, Number.isInteger(z.tripel.T) ? 0 : 2)} °C en ${drukTekst(stof, z.tripel.p)}${stof === 'water' ? ', normaal kookpunt 100 °C, normaal smeltpunt 0 °C' : ', sublimatie bij 1 atm en −78 °C'}.)`,
      opties: opties({ tekst: naam(f), waarom: `Het punt ligt in het gebied ${naam(f)}.` }, fouten, rng),
      stappen: [
        `Zoek ${fmt(T)} °C (horizontaal) en ${drukTekst(stof, p)} (verticaal).`,
        p < z.tripel.p ? `De druk ligt onder het tripelpunt: alleen vast of gas mogelijk.` : `De druk ligt boven het tripelpunt: vast, vloeibaar of gas mogelijk.`,
        `Het punt ligt in het gebied: ${naam(f)}.`,
      ],
      redeneringen: redeneringen(
        `Bij ${drukTekst(stof, p)} en ${fmt(T)} °C ligt het punt ${p < z.tripel.p ? 'onder het tripelpunt, ' : ''}in het gebied ${naam(f)}.`,
        [`${naam(f)}, want bij ${fmt(T)} °C is ${z.naam} altijd ${naam(f)}.`, 'Juist antwoord, foute reden: de toestand hangt van T én p af.'],
        [`Juist punt gevonden, maar ${p < z.tripel.p ? 'onder het tripelpunt' : 'boven het tripelpunt'} geldt het andere gebied: ${fouten[0].tekst}.`, 'Fout in de laatste stap: verkeerd gebied benoemd.'],
        [`Ik zoek ${T} op de drukas en ${drukTekst(stof, p)} op de temperatuuras.`, 'Assen verwisseld: T horizontaal, p verticaal.'],
      ),
      bron: z.bron,
      figuur: { soort: 'pT', data: { stof, punt: [T, p] }, alt: `p–T-diagram van ${z.naam} met een punt` },
    })
  }
  return vastPuntVraag(rng, m)
}

const VASTE_PUNTEN = [
  { id: 'w-tripel', stam: 'Wat is het tripelpunt van water?', juist: '0,01 °C en 4,58 Torr', fouten: [['0 °C en 760 Torr', 'Dat is het normale smeltpunt (bij 1 atm), niet het tripelpunt.'], ['100 °C en 760 Torr', 'Dat is het normale kookpunt.'], ['374 °C en 218 atm', 'Dat is het kritisch punt.'], ['−57 °C en 5,2 atm', 'Dat is het tripelpunt van CO₂.']], stof: 'water' as const },
  { id: 'w-kritisch', stam: 'Wat is het kritisch punt van water?', juist: '374 °C en 218 atm', fouten: [['0,01 °C en 4,58 Torr', 'Dat is het tripelpunt.'], ['100 °C en 760 Torr', 'Dat is het normale kookpunt.'], ['0 °C en 760 Torr', 'Dat is het normale smeltpunt.']], stof: 'water' as const },
  { id: 'c-tripel', stam: 'Wat is het tripelpunt van CO₂?', juist: '−57 °C en 5,2 atm', fouten: [['−78 °C en 1 atm', 'Dat is het sublimatiepunt bij 1 atm, op de sublimatielijn.'], ['0,01 °C en 4,58 Torr', 'Dat is het tripelpunt van water.'], ['−57 °C en 1 atm', 'Bij 1 atm bestaat geen vloeibaar CO₂: het tripelpunt ligt boven 1 atm.']], stof: 'co2' as const },
  { id: 'c-1atm', stam: 'Wat gebeurt er als je droog ijs (vast CO₂) bij 1 atm opwarmt?', juist: 'het sublimeert bij −78 °C', fouten: [['het smelt bij −57 °C en kookt daarna', 'Smelten kan pas boven het tripelpunt (5,2 atm); 1 atm ligt eronder.'], ['het smelt bij 0 °C', 'Dat is water, niet CO₂.'], ['het smelt bij −78 °C', 'Bij 1 atm bestaat geen vloeibaar CO₂: −78 °C is het sublimatiepunt.']], stof: 'co2' as const },
  { id: 'w-helling', stam: 'Wat is bijzonder aan de smeltlijn van water vergeleken met die van CO₂?', juist: 'ze helt naar links: hogere druk verlaagt het smeltpunt', fouten: [['ze helt naar rechts: hogere druk verhoogt het smeltpunt', 'Dat is de gewone situatie (CO₂); water is de uitzondering.', 'water-druk-stollen'], ['ze is volledig verticaal: druk heeft geen invloed', 'Ze helt wel (licht) naar links.'], ['ze eindigt in het kritisch punt', 'De damplijn eindigt in het kritisch punt, niet de smeltlijn.']], stof: 'water' as const },
]

function vastPuntVraag(rng: Rng, m: Moeilijkheid) {
  const v = kies(VASTE_PUNTEN, rng)
  const z = ZUIVER[v.stof]
  const o = opties({ tekst: v.juist, waarom: 'Volgt uit het fasediagram in de samenvatting.' }, v.fouten.map(([t, w, mis]) => ({ tekst: t, waarom: w, mis })), rng)
  return opgave({
    variant: `ptvast:${v.id}:${o.map((x) => x.tekst).sort().join('|')}`,
    hoofdstuk: 'CH5',
    sectie: S_FASE,
    vaardigheid: 'diagram',
    moeilijkheid: m,
    klassieker: v.id === 'c-1atm' || v.id === 'w-helling',
    stam: v.stam,
    opties: o,
    stappen: [
      'Tripelpunt: de drie lijnen (smelt-, damp- en sublimatielijn) komen samen; vast, vloeibaar en gas in evenwicht.',
      'Kritisch punt: einde van de damplijn; daarboven geen onderscheid vloeistof/gas.',
      `${z.naam === 'water' ? 'Water: tripel 0,01 °C/4,58 Torr, kritisch 374 °C/218 atm, smeltlijn helt naar links.' : 'CO₂: tripel −57 °C/5,2 atm (boven 1 atm), dus bij 1 atm sublimatie bij −78 °C; smeltlijn helt naar rechts.'}`,
    ],
    redeneringen: redeneringen(
      `${v.juist}: zo staat het in het fasediagram van ${z.naam}.`,
      [`${v.juist}, want bij elk tripelpunt is de druk 1 atm.`, 'Juist antwoord, foute reden: het tripelpunt heeft zijn eigen druk (water 4,58 Torr, CO₂ 5,2 atm).'],
      ['Het tripelpunt ligt waar de damplijn eindigt.', 'Fout: daar ligt het kritisch punt; het tripelpunt is waar de drie lijnen samenkomen.'],
      ['Het normale kookpunt en het kritisch punt zijn hetzelfde punt.', 'Verwisseld: het normale kookpunt ligt op de damplijn bij 1 atm, het kritisch punt aan het einde ervan.'],
    ),
    bron: z.bron,
    figuur: { soort: 'pT', data: { stof: v.stof, labels: false }, alt: `p–T-diagram van ${z.naam}` },
  })
}

// ---------------- 3. gaswet en Dalton ----------------

const sig = (x: number) => (Math.abs(x) >= 100 ? fmt(x, 0) : Math.abs(x) >= 10 ? fmt(x, 1) : fmt(x, 2))

function gasVraag(rng: Rng, m: Moeilijkheid) {
  const vorm = kies(['p', 'p', 'n', 'dalton', 'inert'] as const, rng)
  const R = GAS.R
  if (vorm === 'p') {
    const n = kies([0.25, 0.5, 1, 1.5, 2, 3, 4], rng)
    const Tc = kies([10, 20, 25, 37, 50, 100, 127, 200], rng)
    const V = kies([1, 2, 5, 10, 20, 50], rng)
    const T = Tc + 273.15
    const p = (n * R * T) / V
    const o = getalOpties(
      p,
      [
        { waarde: (n * R * Tc) / V, waarom: 'T in °C ingevuld: de gaswet vraagt altijd kelvin.', mis: 'temperatuur-celsius' },
        { waarde: (n * GAS.RSI * T) / V, waarom: 'R = 8,314 hoort bij Pa en m³, niet bij atm en L.' },
        { waarde: (n * GAS.Vm) / V, waarom: '22,4 L/mol geldt alleen bij 0 °C en 1 atm.' },
        { waarde: (n * R * T) * V, waarom: 'Vermenigvuldigd met V in plaats van gedeeld.' },
        { waarde: V / (n * R * T), waarom: 'Formule omgekeerd.' },
      ],
      (x) => `${sig(x)} atm`,
      p * 0.2,
      [p * 2, p / 2, p * 3].map((w) => ({ waarde: w, waarom: 'Rekenfout in pV = nRT.' })),
    )
    return opgave({
      variant: `gas:p:${n}:${Tc}:${V}`,
      hoofdstuk: 'CH5',
      sectie: S_GAS,
      vaardigheid: 'rekenen',
      moeilijkheid: m,
      stam: `${fmt(n, 2)} mol van een ideaal gas zit in een vat van ${V} L bij ${Tc} °C. Wat is de druk? (R = 0,08206 L·atm·K⁻¹·mol⁻¹)`,
      opties: o,
      stappen: [`T = ${Tc} + 273,15 = ${fmt(T, 2)} K.`, `p = nRT/V = ${fmt(n, 2)} · 0,08206 · ${fmt(T, 2)} / ${V}.`, `p = ${sig(p)} atm.`],
      redeneringen: redeneringen(
        `pV = nRT met T in kelvin en R in L·atm: p = ${fmt(n, 2)} · 0,08206 · ${fmt(T, 2)} / ${V} = ${sig(p)} atm.`,
        [`${sig(p)} atm, want 1 mol gas neemt altijd 22,4 L in.`, 'Juist getal, foute reden: 22,4 L/mol geldt alleen bij 0 °C en 1 atm.'],
        [`p = nRT/V met T = ${Tc}.`, 'Fout in de laatste stap: T in °C in plaats van K.'],
        [`p = nRT/V met R = 8,314.`, 'Verwisseld: R = 8,314 hoort bij Pa en m³.'],
      ),
      bron: BRON_GAS,
    })
  }
  if (vorm === 'n') {
    // badkamer: verzadigd met waterdamp
    const [l, b, h] = [kies([2, 3, 4], rng), kies([2, 3], rng), kies([2.5, 3, 4], rng)]
    const V = l * b * h * 1000
    const pT = kies([17.5, 23.8, 31.8, 55.5], rng)
    const Tc = { 17.5: 20, 23.8: 25, 31.8: 30, 55.5: 40 }[pT]!
    const T = Tc + 273.15
    const n = ((pT / 760) * V) / (R * T)
    const g = n * 18
    const o = getalOpties(
      g / 1000,
      [
        { waarde: (pT * V * 18) / (R * T) / 1000, waarom: 'Torr niet omgezet naar atm (÷ 760).' },
        { waarde: ((pT / 760) * (V / 1000) * 18) / (R * T) / 1000, waarom: 'm³ niet omgezet naar L (× 1000).' },
        { waarde: ((pT / 760) * V * 18) / (R * Tc) / 1000, waarom: 'T in °C ingevuld in plaats van K.', mis: 'temperatuur-celsius' },
        { waarde: n / 1000, waarom: 'Mol en gram verward: vermenigvuldig met M = 18 g/mol.' },
      ],
      (x) => `± ${sig(x)} L water`,
      (g / 1000) * 0.3,
      [3, 1 / 3, 6].map((k) => ({ waarde: (g / 1000) * k, waarom: 'Rekenfout.' })),
      4,
      [0.02, 1e7],
    )
    return opgave({
      variant: `gas:bad:${l}:${b}:${h}:${pT}`,
      hoofdstuk: 'CH5',
      sectie: S_GAS,
      vaardigheid: 'rekenen',
      moeilijkheid: m,
      klassieker: true,
      stam: `Een badkamer van ${l} × ${b} × ${fmt(h, 1)} m³ is verzadigd met waterdamp; de partiële dampdruk bij ${Tc} °C is ${fmt(pT, 1)} Torr. Hoeveel liter (vloeibaar) water zit er in de lucht? (R = 0,082 L·atm·K⁻¹·mol⁻¹, M(H₂O) = 18 g/mol)`,
      opties: o,
      stappen: [
        `Eenheden: p = ${fmt(pT, 1)}/760 atm, V = ${fmt(l * b * h, 0)} m³ = ${fmt(V, 0)} L, T = ${fmt(T, 2)} K.`,
        `n = pV/RT = ${sig(n)} mol.`,
        `m = ${sig(n)} · 18 g = ${sig(g)} g ≈ ${sig(g / 1000)} L water.`,
      ],
      redeneringen: redeneringen(
        `Torr → atm, m³ → L, °C → K; n = pV/RT = ${sig(n)} mol, × 18 g/mol ≈ ${sig(g / 1000)} kg ≈ ${sig(g / 1000)} L.`,
        [`± ${sig(g / 1000)} L, want 1 mol gas neemt 22,4 L in, dus n = V/22,4.`, 'Juist getal, foute reden: 22,4 L/mol geldt alleen bij 0 °C en 1 atm; gebruik pV = nRT met de partiële druk.'],
        [`n = pV/RT juist; m = n gram.`, 'Fout in de laatste stap: vergeten te vermenigvuldigen met M = 18 g/mol.'],
        [`n = pV/RT met p = ${fmt(pT, 1)} (Torr) en V in m³.`, 'Verwisseld: met R = 0,082 horen atm en L.'],
      ),
      bron: `${BRON_GAS} (toepassing badkamer, dia)`,
    })
  }
  if (vorm === 'dalton') {
    const gassen = neem(['N₂', 'O₂', 'Ar', 'CO₂', 'He', 'H₂'], 2, rng)
    const nA = kies([1, 2, 3, 4], rng)
    let nB = kies([1, 2, 3, 5, 6], rng)
    if (nB === nA) nB += 2
    const p = kies([1, 2, 3, 5, 10], rng)
    const pA = (nA / (nA + nB)) * p
    const o = getalOpties(
      pA,
      [
        { waarde: p / 2, waarom: 'Niet half om half: de partiële druk is evenredig met het aantal mol.' },
        { waarde: (nB / (nA + nB)) * p, waarom: `Dat is de partiële druk van ${gassen[1]}.` },
        { waarde: p, waarom: 'Dat is de totale druk; de partiële druk is een deel ervan.' },
        { waarde: (nA / nB) * p, waarom: 'Gedeeld door het aantal mol van het andere gas in plaats van door het totaal.' },
      ],
      (x) => `${sig(x)} atm`,
      Math.max(pA * 0.15, 0.05),
      [pA * 1.5, pA / 1.5].map((w) => ({ waarde: w, waarom: 'Rekenfout met de molfractie.' })),
    )
    return opgave({
      variant: `gas:dalton:${gassen.join('')}:${nA}:${nB}:${p}`,
      hoofdstuk: 'CH5',
      sectie: S_GAS,
      vaardigheid: 'rekenen',
      moeilijkheid: m,
      stam: `Een vat bevat ${nA} mol ${gassen[0]} en ${nB} mol ${gassen[1]}; de totale druk is ${p} atm. Wat is de partiële druk van ${gassen[0]}?`,
      opties: o,
      stappen: [`Molfractie X(${gassen[0]}) = ${nA}/(${nA} + ${nB}) = ${fmt(nA / (nA + nB), 3)}.`, `Dalton: p(${gassen[0]}) = X · p = ${fmt(nA / (nA + nB), 3)} · ${p}.`, `= ${sig(pA)} atm.`],
      redeneringen: redeneringen(
        `De druk hangt alleen af van het aantal deeltjes: p(${gassen[0]}) = X · p = ${sig(pA)} atm.`,
        [`${sig(pA)} atm, want ${gassen[0]} is het lichtere gas en oefent dus minder druk uit.`, 'Juist getal, foute reden: de soort gas speelt geen rol, alleen het aantal mol.'],
        [`X(${gassen[0]}) = ${nA}/(${nA} + ${nB}) juist; p(${gassen[0]}) = X · p = ${sig((nB / (nA + nB)) * p)} atm.`, 'Fout in de laatste stap: de molfractie van het andere gas gebruikt.'],
        [`Elk gas oefent de totale druk uit; de partiële druk is dus ${p} atm.`, 'Verwisseld: de totale druk is de som van de partiële drukken.'],
      ),
      bron: BRON_GAS,
    })
  }
  // inert gas toevoegen
  const gas = kies(['O₂', 'N₂', 'CO₂'], rng)
  const pA = kies([0.2, 0.5, 1, 2, 3], rng)
  const pTot = pA + kies([0.5, 1, 2], rng)
  const extra = kies([1, 2, 5], rng)
  const vraagTot = kans(0.35, rng)
  const juist = vraagTot ? pTot + extra : pA
  const toon = (x: number) => `${sig(x)} atm`
  const o = vraagTot
    ? getalOpties(juist, [{ waarde: pTot, waarom: 'De totale druk stijgt wel: er komen deeltjes bij.' }, { waarde: extra, waarom: 'De gassen die er al waren tellen ook mee.' }, { waarde: pTot * 2, waarom: 'Tel de partiële druk van het nieuwe gas bij de oude totale druk.' }, { waarde: pA + extra, waarom: 'De andere gassen die er al zaten tellen ook mee.' }], toon, 0.15, [juist * 1.5, juist / 2].map((w) => ({ waarde: w, waarom: 'Rekenfout.' })))
    : getalOpties(juist, [{ waarde: pA + extra, waarom: 'Het inerte gas verhoogt de totale druk, niet de partiële druk van O₂/N₂/CO₂.', mis: 'inert-gas-partieel' }, { waarde: (pA * pTot) / (pTot + extra), waarom: 'De molfractie daalt, maar de totale druk stijgt evenveel: p = X · p_tot blijft gelijk.', mis: 'inert-gas-partieel' }, { waarde: pTot + extra, waarom: 'Dat is de nieuwe totale druk.' }, { waarde: pA + extra / 2, waarom: 'De partiële druk hangt alleen af van het aantal mol van dat gas.', mis: 'inert-gas-partieel' }], toon, 0.08, [pA * 3].map((w) => ({ waarde: w, waarom: 'Rekenfout.' })))
  return opgave({
    variant: `gas:inert:${gas}:${pA}:${pTot}:${extra}:${vraagTot}`,
    hoofdstuk: 'CH5',
    sectie: S_GAS,
    vaardigheid: 'rekenen',
    moeilijkheid: m,
    klassieker: true,
    stam: `In een stalen cilinder (vast volume, constante temperatuur) is de partiële druk van ${gas} ${sig(pA)} atm en de totale druk ${sig(pTot)} atm. Je injecteert argon (inert) tot de druk met ${extra} atm stijgt. Wat is daarna ${vraagTot ? 'de totale druk' : `de partiële druk van ${gas}`}?`,
    opties: o,
    stappen: [`De partiële druk van ${gas} = n(${gas})·RT/V: n, V en T veranderen niet.`, `Dus p(${gas}) blijft ${sig(pA)} atm.`, `Alleen de totale druk stijgt: ${sig(pTot)} + ${extra} = ${sig(pTot + extra)} atm.`],
    redeneringen: redeneringen(
      `Dalton: elk gas gedraagt zich alsof het alleen in het vat zit. p(${gas}) = n·RT/V blijft gelijk; p_tot stijgt met ${extra} atm.`,
      [`${toon(juist)}, want argon reageert niet met ${gas}.`, 'Juist antwoord, foute reden: ook een reactief gas dat er niet mee reageert zou de partiële druk niet veranderen; het gaat om n, V en T.'],
      [`p(${gas}) = X · p_tot; X daalt, dus p(${gas}) daalt.`, 'Fout in de laatste stap: X daalt, maar p_tot stijgt in dezelfde verhouding.'],
      ['Meer deeltjes in het vat duwen harder op elk gas, dus ook de partiële druk stijgt.', 'Verwisseld: de partiële druk is de druk die het gas alleen zou geven.'],
    ),
    bron: `${BRON_GAS} (vraag inert gas, dia)`,
  })
}

// ---------------- 4. kookpunten en dampspanning rangschikken ----------------

function kookpuntVraag(rng: Rng, m: Moeilijkheid) {
  let set: Kookpunt[] = []
  for (let i = 0; i < 200; i++) {
    set = neem(KOOKPUNTEN, kies([3, 3, 4], rng), rng)
    const Ts = set.map((k) => k.T).sort((a, b) => a - b)
    if (Ts.every((t, j) => j === 0 || t - Ts[j - 1] >= 8)) break
  }
  const damp = kans(0.4, rng)
  const op = [...set].sort((a, b) => a.T - b.T)
  // kookpunt: laag → hoog; dampspanning: hoog → laag is dezelfde volgorde → vraag dampspanning laag → hoog
  const juist = damp ? [...op].reverse() : op
  const opM = [...set].sort((a, b) => (a.M ?? 0) - (b.M ?? 0))
  const extra: OptieIn[] = []
  const mTekst = (damp ? [...opM].reverse() : opM).map((k) => k.stof).join(' < ')
  if (mTekst !== juist.map((k) => k.stof).join(' < ')) extra.push({ tekst: mTekst, waarom: 'Gerangschikt op molecuulmassa; maar het type interactie (H-bruggen) en de vorm wegen zwaarder.', mis: 'groter-altijd-hoger-kookpunt' })
  const wat = damp ? 'dampspanning bij 25 °C, van laag naar hoog' : 'normaal kookpunt, van laag naar hoog'
  return opgave({
    variant: `kp:${damp}:${set.map((k) => k.stof).sort().join(',')}`,
    hoofdstuk: 'CH5',
    sectie: damp ? S_DAMP : S_VLOEI,
    vaardigheid: 'trends',
    moeilijkheid: m,
    klassieker: set.some((k) => k.stof === 'neopentaan') || set.some((k) => k.stof === 'water'),
    stam: `Rangschik op ${wat}: ${shuffle(set.map((k) => k.stof), rng).join(', ')}.`,
    opties: volgordeOpties(
      juist.map((k) => k.stof),
      ' < ',
      rng,
      { omgekeerd: damp ? 'Omgekeerd: sterkere interacties geven een LAGERE dampspanning.' : 'Omgekeerd: sterkere interacties geven een HOGER kookpunt.', wissel: (a, b) => `${a} en ${b} verwisseld: vergelijk het type en de sterkte van hun secundaire interacties.` },
      extra,
    ),
    stappen: [
      'Bepaal per stof de sterkste secundaire interactie: ' + set.map((k) => `${k.stof} (${k.interactie === 'London' ? 'alleen London' : k.interactie === 'H-brug' ? 'H-bruggen' : 'dipool-dipool'})`).join(', ') + '.',
      'H-bruggen > dipool-dipool > London bij vergelijkbare grootte; bij London: groter en langgerekter molecule = sterker.',
      `Kookpunten: ${op.map((k) => `${k.stof} ${fmt(k.T, k.T % 1 ? 1 : 0)} °C`).join(', ')}.`,
      damp ? 'Hoger kookpunt = lagere dampspanning (sterkere interacties houden de moleculen in de vloeistof).' : 'Sterkere interacties = hoger kookpunt.',
    ],
    redeneringen: redeneringen(
      `Hoe sterker de secundaire interacties, hoe ${damp ? 'lager de dampspanning' : 'hoger het kookpunt'}: ${juist.map((k) => k.stof).join(' < ')}.`,
      [`${juist.map((k) => k.stof).join(' < ')}, want bij koken worden de covalente bindingen in de moleculen verbroken.`, 'Juist antwoord, foute reden: bij koken worden alleen secundaire interacties verbroken.'],
      [`Interacties juist bepaald; sterkere interacties geven een ${damp ? 'hogere dampspanning' : 'lager kookpunt'}.`, 'Fout in de laatste stap: het verband is omgekeerd.'],
      ['Hoe zwaarder het molecule, hoe hoger het kookpunt; de interacties spelen geen rol.', 'Verwisseld: massa helpt alleen via Londonkrachten; H-bruggen en vorm (n-pentaan vs neopentaan) wegen zwaarder.'],
    ),
    bron: set[0].bron + (damp ? '; H5 › 5.5 Dampspanning' : ''),
  })
}

// ---------------- 5. sterkste secundaire interactie ----------------

const INTERACTIES: { stof: string; i: 'London' | 'dipool' | 'H-brug'; waarom: string }[] = [
  { stof: 'water (H₂O)', i: 'H-brug', waarom: 'H gebonden op O, en O heeft vrije paren.' },
  { stof: 'waterstoffluoride (HF)', i: 'H-brug', waarom: 'H gebonden op F.' },
  { stof: 'ethanol (C₂H₅OH)', i: 'H-brug', waarom: 'ethanolmoleculen kunnen onderling H-bruggen vormen via de O–H-groep.' },
  { stof: 'waterstofchloride (HCl)', i: 'dipool', waarom: 'polair, maar Cl is te groot voor H-bruggen: dipool-dipool.' },
  { stof: 'chloroform (CHCl₃)', i: 'dipool', waarom: 'polair (asymmetrische tetraëder); H op C geeft geen H-bruggen.' },
  { stof: 'diethylether (C₂H₅OC₂H₅)', i: 'dipool', waarom: 'polair, maar alle H staan op C: geen onderlinge H-bruggen.' },
  { stof: 'tetrachloormethaan (CCl₄)', i: 'London', waarom: 'polaire bindingen, maar symmetrisch: apolair molecule.' },
  { stof: 'koolstofdioxide (CO₂)', i: 'London', waarom: 'lineair en symmetrisch: de dipolen heffen elkaar op.' },
  { stof: 'boortrichloride (BCl₃)', i: 'London', waarom: 'trigonaal vlak en symmetrisch: apolair.' },
  { stof: 'methaan (CH₄)', i: 'London', waarom: 'apolair; H op C geeft geen H-bruggen.' },
  { stof: 'jood (I₂)', i: 'London', waarom: 'apolair (twee gelijke atomen); groot en polariseerbaar.' },
  { stof: 'hexaan', i: 'London', waarom: 'koolwaterstof: apolair.' },
  { stof: 'neopentaan', i: 'London', waarom: 'koolwaterstof: apolair.' },
  { stof: 'radon (Rn)', i: 'London', waarom: 'edelgasatoom: alleen Londonkrachten.' },
]
const I_TEKST = { London: 'Londondispersiekrachten', dipool: 'dipool-dipoolinteracties', 'H-brug': 'waterstofbruggen' }

function interactieVraag(rng: Rng, m: Moeilijkheid) {
  const s = kies(INTERACTIES, rng)
  const fouten: OptieIn[] = (['London', 'dipool', 'H-brug'] as const)
    .filter((x) => x !== s.i)
    .map((x) => ({
      tekst: I_TEKST[x],
      waarom:
        x === 'H-brug' && /C/.test(s.stof) && s.i !== 'London' ? 'H op C vormt geen H-bruggen: daarvoor moet H op N, O of F staan.'
        : x === 'H-brug' ? 'Geen H op N, O of F: geen H-bruggen.'
        : x === 'dipool' && s.i === 'London' ? 'Het molecule is apolair (symmetrisch): geen permanente dipool.'
        : x === 'dipool' ? 'Er zijn dipool-dipoolinteracties, maar H-bruggen zijn sterker.'
        : 'Londonkrachten zijn er altijd, maar hier is er een sterkere interactie.',
      mis: x === 'H-brug' && /CHCl|ether/.test(s.stof) ? 'h-brug-vanaf-ch' : x === 'dipool' && s.i === 'London' && /Cl₄|CO₂|BCl/.test(s.stof) ? 'polaire-binding-polair-molecule' : undefined,
    }))
  fouten.push({ tekst: 'covalente bindingen tussen de moleculen', waarom: 'Covalente bindingen zitten binnen een molecule; tussen moleculen werken secundaire interacties.', mis: 'koken-breekt-covalent' })
  fouten.push({ tekst: 'ion-dipoolinteracties', waarom: 'Er zijn geen ionen aanwezig.', mis: 'secundair-bij-ionen' })
  return opgave({
    variant: `int:${s.stof}:${rng() < 0.5}`,
    hoofdstuk: 'CH5',
    sectie: S_VLOEI,
    vaardigheid: 'structuur',
    moeilijkheid: m,
    stam: kies([`Welke is de sterkste secundaire interactie tussen moleculen van ${s.stof}?`, `Wat bepaalt vooral het kookpunt van zuiver ${s.stof}?`], rng),
    opties: opties({ tekst: I_TEKST[s.i], waarom: s.waarom }, fouten, rng),
    stappen: ['Staat er H op N, O of F? Dan waterstofbruggen.', 'Zo niet: is het molecule polair (polaire bindingen én asymmetrisch)? Dan dipool-dipool.', `Anders alleen Londonkrachten. ${s.stof}: ${s.waarom}`],
    redeneringen: redeneringen(
      `${s.stof}: ${s.waarom} Dus ${I_TEKST[s.i]}.`,
      [`${I_TEKST[s.i]}, want het molecule bevat ${s.i === 'H-brug' ? 'waterstof' : s.i === 'dipool' ? 'chloor of zuurstof' : 'geen zuurstof'}.`, 'Juist antwoord, foute reden: het gaat om H op N/O/F en om de polariteit van het hele molecule.'],
      [s.i === 'London' ? 'Het molecule heeft polaire bindingen, dus dipool-dipoolinteracties.' : `Het molecule is polair; dus alleen Londonkrachten.`, s.i === 'London' ? 'Fout in de laatste stap: polaire bindingen in een symmetrisch molecule heffen elkaar op.' : 'Fout in de laatste stap: polair betekent minstens dipool-dipool.'],
      ['Bij koken breek je de covalente bindingen; hoe sterker die, hoe hoger het kookpunt.', 'Verwisseld: koken verbreekt secundaire interacties, niet de covalente bindingen.'],
    ),
    bron: 'Samenvatting H5, 5.3 Vloeistoffen (Polaire en apolaire moleculen, Dipool-dipoolinteracties, Londondispersiekrachten, Waterstofbruggen)',
  })
}

// ---------------- 6. begripsvragen (koken, dampspanning, oppervlak, oplosbaarheid) ----------------

type Begrip = { id: string; sectie: string; stammen: string[]; juist: string; jw: string; fouten: [string, string, string?][]; stappen: string[]; red: [string, [string, string], [string, string], [string, string]]; bron: string; klassieker?: boolean }

const BEGRIPPEN: Begrip[] = [
  {
    id: 'snelkookpan', sectie: S_DAMP, klassieker: true,
    stammen: ['Twee gesloten snelkookpannen staan op 120 °C: de ene met een laagje water, de andere bijna vol. Welke heeft de grootste druk?', 'Twee gesloten potten met water op dezelfde temperatuur bevatten een verschillende hoeveelheid water. Hoe verhouden de drukken zich?'],
    juist: 'beide dezelfde druk', jw: 'De dampspanning hangt alleen van de temperatuur en de stof af.',
    fouten: [['de pan met meer water', 'Meer vloeistof verandert de dampspanning niet.', 'dampspanning-hoeveelheid'], ['de pan met minder water (meer ruimte voor damp)', 'Meer damp, maar ook meer volume: n/V en dus de druk blijft gelijk.', 'dampspanning-hoeveelheid'], ['dat hangt af van het wateroppervlak in de pan', 'De dampspanning hangt niet af van het oppervlak.', 'dampspanning-oppervlak'], ['geen van beide: in een gesloten pan is er geen damp', 'Er stelt zich een evenwicht in met damp bij de dampspanning.']],
    stappen: ['In een gesloten pan stelt zich een dynamisch evenwicht in tussen verdampen en condenseren.', 'De druk is dan de dampspanning: alleen afhankelijk van T en de stof (interacties).', 'Zelfde T en zelfde stof: zelfde druk.'],
    red: ['Dampspanning = evenwicht dat alleen van T en de stof afhangt; de hoeveelheid water speelt geen rol.', ['Dezelfde druk, want beide pannen hebben hetzelfde volume.', 'Juist antwoord, foute reden: ook bij een ander volume zou de druk gelijk zijn (n/V past zich aan).'], ['In beide stelt zich een evenwicht in; de pan met minder water heeft meer damp, dus een hogere druk.', 'Fout in de laatste stap: meer damp maar ook meer volume: n/V blijft gelijk.'], ['De druk hangt af van de hoeveelheid vloeistof zoals bij een gas van het aantal mol.', 'Verwisseld: voor de damp boven een vloeistof in evenwicht ligt n/V vast door T.']],
    bron: 'Samenvatting H5, 5.5 Dampspanning, "Het dynamisch evenwicht" (snelkookpanvraag, les)',
  },
  {
    id: 'harder', sectie: S_DAMP, klassieker: true,
    stammen: ['Water kookt in een open pot bij 1 atm. Je zet het vuur hoger. Wat gebeurt er?', 'Wat is het effect van harder verwarmen op kokend water in een open pot (1 atm)?'],
    juist: 'het kookt heviger, maar de temperatuur blijft 100 °C', jw: 'Alle extra warmte gaat naar het verbreken van interacties (verdampen).',
    fouten: [['de temperatuur stijgt boven 100 °C', 'Tijdens het koken blijft T constant op het kookpunt.', 'harder-koken-heter'], ['de dampspanning stijgt boven 760 Torr', 'Bij 100 °C is de dampspanning 760 Torr; T stijgt niet, dus de dampspanning ook niet.', 'harder-koken-heter'], ['de O–H-bindingen breken sneller', 'Bij koken breken alleen de secundaire interacties.', 'koken-breekt-covalent']],
    stappen: ['Koken: de dampspanning is gelijk aan de buitendruk (760 Torr bij 100 °C).', 'Extra warmte gaat naar het verbreken van H-bruggen: meer water verdampt.', 'De temperatuur blijft constant: sneller koken, niet heter.'],
    red: ['Tijdens het koken is T constant: de extra warmte gaat naar verdampen.', ['T blijft 100 °C, want water kan niet heter worden dan 100 °C.', 'Juist antwoord, foute reden: in een snelkookpan of onder hogere druk wordt water wel heter.'], ['Koken = dampspanning = buitendruk; meer warmte geeft dus een hogere dampspanning en een hogere T.', 'Fout in de laatste stap: zolang er vloeistof kookt, blijft T op het kookpunt.'], ['Harder verwarmen breekt de covalente bindingen in water sneller.', 'Verwisseld: koken verbreekt secundaire interacties.']],
    bron: 'Samenvatting H5, 5.5 Dampspanning, "Koken"',
  },
  {
    id: 'everest', sectie: S_DAMP, klassieker: true,
    stammen: ['Op de Mount Everest is de luchtdruk 246 Torr. Bij welke temperatuur kookt water er?', 'Waarom is spaghetti koken op de Mount Everest (246 Torr) in een open pot lastig?'],
    juist: 'water kookt er al bij ± 69 °C', jw: 'Koken als de dampspanning gelijk is aan de buitendruk: 246 Torr bij 69 °C.',
    fouten: [['water kookt er pas boven 100 °C', 'Lagere druk geeft een lager kookpunt, niet een hoger.'], ['water kookt er ook bij 100 °C: het kookpunt is een stofconstante', 'Het kookpunt hangt af van de buitendruk; 100 °C is het normale kookpunt (1 atm).'], ['water kookt er niet: de druk is te laag', 'Bij lagere druk kookt water juist makkelijker.']],
    stappen: ['Koken: dampspanning = buitendruk.', 'Lees op de dampspanningscurve af bij 246 Torr: ± 69 °C.', 'Met een gesloten pot (snelkookpan) kan je toch boven 69 °C geraken.'],
    red: ['Koken als dampspanning = buitendruk; bij 246 Torr is dat ± 69 °C.', ['± 69 °C, want op grote hoogte is het kouder.', 'Juist antwoord, foute reden: het gaat om de lagere luchtdruk, niet de luchttemperatuur.'], ['Koken als dampspanning = buitendruk; de druk is lager, dus het kookpunt hoger.', 'Fout in de laatste stap: lagere druk = lager kookpunt.'], ['Het kookpunt is een vaste stofconstante, zoals de molaire massa.', 'Verwisseld: alleen het normale kookpunt (bij 1 atm) is een vaste waarde.']],
    bron: 'Samenvatting H5, 5.5 Dampspanning, "Koken" (Mount Everest)',
  },
  {
    id: 'vacuum', sectie: S_DAMP,
    stammen: ['Onder een vacuümklok kookt water bij kamertemperatuur. Waarom?', 'Hoe kan je water bij kamertemperatuur laten koken?'],
    juist: 'door de druk te verlagen tot de dampspanning bij die temperatuur', jw: 'Koken zodra de buitendruk tot de dampspanning (± 20 Torr) daalt.',
    fouten: [['door het water te roeren tot het opwarmt', 'Roeren verandert de dampspanning niet.'], ['dat kan niet: water kookt altijd bij 100 °C', 'Alleen bij 1 atm.'], ['door het wateroppervlak te vergroten', 'Oppervlak verhoogt de verdampingssnelheid in een open vat, maar niet de dampspanning.', 'dampspanning-oppervlak']],
    stappen: ['Koken: inwendige dampbellen kunnen ontstaan als de dampspanning ≥ de buitendruk.', 'Bij kamertemperatuur is de dampspanning van water ± 20 Torr.', 'Verlaag de buitendruk tot dat niveau: het water kookt.'],
    red: ['Koken = dampspanning gelijk aan de buitendruk; verlaag de druk tot ± 20 Torr en het kookt.', ['Door de druk te verlagen, want lage druk maakt water warmer.', 'Juist antwoord, foute reden: T verandert niet, de buitendruk daalt tot de dampspanning.'], ['Koken = dampspanning gelijk aan de buitendruk; dus moet je de dampspanning tot 760 Torr laten zakken.', 'Fout in de laatste stap: je verlaagt de buitendruk, niet de dampspanning.'], ['Water kookt als het de verdampingswarmte heeft opgenomen.', 'Verwisseld: verdampen kan altijd aan het oppervlak; koken (bellen binnenin) vraagt dampspanning = buitendruk.']],
    bron: 'Samenvatting H5, 5.5 Dampspanning, "Koken"',
  },
  {
    id: 'dampafh', sectie: S_DAMP, klassieker: true,
    stammen: ['Waarvan hangt de dampspanning van een vloeistof af?', 'Welke ingreep verandert de dampspanning van water?'],
    juist: 'alleen van de temperatuur en de sterkte van de interacties (de stof)', jw: 'Dampspanning is een stofeigenschap die met T stijgt.',
    fouten: [['ook van het vloeistofoppervlak', 'Het oppervlak verandert de snelheid, niet het evenwicht.', 'dampspanning-oppervlak'], ['ook van de hoeveelheid vloeistof', 'De hoeveelheid speelt geen rol.', 'dampspanning-hoeveelheid'], ['ook van het volume boven de vloeistof', 'Na een volumeverandering verdampt of condenseert er wat tot dezelfde dampspanning.', 'dampspanning-hoeveelheid'], ['van de buitendruk', 'De buitendruk bepaalt wanneer iets kookt, niet de dampspanning.']],
    stappen: ['Dampspanning = druk van de damp in evenwicht met de vloeistof (gesloten systeem).', 'Verdampingssnelheid hangt af van T en de interacties; condensatie past zich aan.', 'Oppervlak, hoeveelheid en volume beïnvloeden het evenwicht niet.'],
    red: ['Het evenwicht verdampen = condenseren ligt alleen vast door T en de interacties.', ['T en interacties, want een groter oppervlak verdampt sneller.', 'Juist antwoord, foute reden: een groter oppervlak versnelt ook de condensatie; het evenwicht verandert niet.'], ['T en interacties bepalen de verdampingssnelheid; dus ook het oppervlak, dat die snelheid verhoogt.', 'Fout in de laatste stap: het oppervlak versnelt verdampen én condenseren.'], ['De dampspanning is de buitendruk waarbij de vloeistof kookt, dus hangt ze van de luchtdruk af.', 'Verwisseld: de vloeistof kookt als haar dampspanning de buitendruk bereikt.']],
    bron: 'Samenvatting H5, 5.5 Dampspanning, "Het dynamisch evenwicht"',
  },
  {
    id: 'kamer', sectie: S_DAMP,
    stammen: ['Waarom kookt water niet bij kamertemperatuur en 1 atm, hoewel het wel verdampt?'],
    juist: 'de dampspanning (± 20 Torr) is veel kleiner dan de luchtdruk (760 Torr): inwendige bellen worden verhinderd', jw: 'Verdampen aan het oppervlak kan altijd; koken vraagt dampspanning = buitendruk.',
    fouten: [['de moleculen hebben bij kamertemperatuur geen kinetische energie', 'Ze hebben wel kinetische energie (Boltzmann-verdeling); de snelste ontsnappen.'], ['de H-bruggen breken pas bij 100 °C', 'H-bruggen breken en vormen zich voortdurend; de snelste moleculen ontsnappen al bij lage T.'], ['de covalente O–H-bindingen zijn te sterk', 'Bij koken breken geen covalente bindingen.', 'koken-breekt-covalent']],
    stappen: ['Verdamping: snelle moleculen ontsnappen aan het oppervlak, bij elke T.', 'Koken: dampbellen binnenin, mogelijk als dampspanning = buitendruk.', 'Bij kamertemperatuur ± 20 Torr ≪ 760 Torr: geen koken.'],
    red: ['Bellen binnenin moeten tegen de luchtdruk in groeien; met ± 20 Torr dampspanning lukt dat niet.', ['Omdat het kookpunt 100 °C is, want water kookt altijd bij 100 °C.', 'Juist besluit, foute reden: het kookpunt hangt van de druk af.'], ['Koken = dampspanning = buitendruk; bij kamertemperatuur is de dampspanning groter dan 760 Torr.', 'Fout in de laatste stap: ± 20 Torr is kleiner dan 760 Torr.'], ['Verdampen en koken zijn hetzelfde: water kookt dus wel bij kamertemperatuur.', 'Verwisseld: verdampen gebeurt aan het oppervlak, koken in de hele vloeistof.']],
    bron: 'Samenvatting H5, 5.5 Dampspanning, "Koken"',
  },
  {
    id: 'surfactant', sectie: S_VLOEI,
    stammen: ['Wat doet een detergent (bv. natriumlaurylsulfaat) met de oppervlaktespanning van water?', 'Een scheermesje drijft op water. Je voegt een druppel zeep toe. Wat gebeurt er?'],
    juist: 'het verlaagt de oppervlaktespanning (tot een kritische concentratie, daarna micellen)', jw: 'De staarten aan het oppervlak interageren zwakker dan watermoleculen onderling.',
    fouten: [['het verhoogt de oppervlaktespanning', 'Een surfactant verlaagt σ.', 'surfactant-verhoogt-sigma'], ['het verlaagt de oppervlaktespanning onbeperkt naarmate je meer toevoegt', 'Vanaf de kritische concentratie is het oppervlak verzadigd: σ blijft constant, er vormen micellen.'], ['geen effect: zeep lost alleen vet op', 'Zeep nestelt zich eerst in de grenslaag water–lucht en verlaagt σ.']],
    stappen: ['Het amfifiele molecule gaat eerst naar de grenslaag water–lucht (staart naar de lucht).', 'Staart-staartinteracties zijn zwakker dan H-bruggen tussen watermoleculen: σ daalt.', 'Boven de kritische concentratie: oppervlak verzadigd, σ constant, micellen.'],
    red: ['De surfactant vervangt watermoleculen aan het oppervlak door zwakker interagerende staarten: σ daalt.', ['σ daalt, want zeep maakt het water warmer.', 'Juist antwoord, foute reden: het gaat om de interacties aan het oppervlak.'], ['De surfactant gaat naar het oppervlak; daar komen extra interacties bij, dus σ stijgt.', 'Fout in de laatste stap: de staarten interageren zwakker dan water.'], ['Oppervlaktespanning is de energie om een molecule te verdampen.', 'Verwisseld: σ is de arbeid om nieuw oppervlak te maken.']],
    bron: 'Samenvatting H5, 5.3 Vloeistoffen, "Surfactanten"',
  },
  {
    id: 'bevochtiging', sectie: S_VLOEI,
    stammen: ['Waarom bevochtigt water glas wel, maar paraffine niet?', 'Een druppel water op paraffine blijft bol staan; op glas vloeit hij uit. Waarom?'],
    juist: 'water vormt H-bruggen met de O- en OH-groepen van glas; met paraffine (alleen London) niet', jw: 'Bevochtiging vraagt dat de aantrekking vloeistof–oppervlak minstens even groot is als vloeistof–vloeistof.',
    fouten: [['paraffine is ruwer dan glas', 'Het gaat om de interacties, niet de ruwheid.'], ['glas is polair omdat het ionen bevat die water aantrekken', 'Glas (SiO₂) is covalent; het bindt water via H-bruggen met O en OH.'], ['op paraffine verdampt water sneller', 'De druppelvorm komt door de interacties, niet door verdamping.']],
    stappen: ['Bevochtigen = nieuw oppervlak maken tegen een ander materiaal.', 'Glas: O-atomen en OH-groepen → H-bruggen met water: goede bevochtiging.', 'Paraffine: C–H-ketens, alleen London → water houdt liever zijn eigen H-bruggen: druppel.'],
    red: ['Aantrekking water–glas (H-bruggen) ≥ water–water; water–paraffine (London) < water–water.', ['Omdat paraffine vettig is en glas glad.', 'Juiste vaststelling, foute reden: het gaat om H-bruggen tegenover Londonkrachten.'], ['Water–glas: H-bruggen; water–paraffine: London. Dus water bevochtigt paraffine beter.', 'Fout in de laatste stap: zwakkere aantrekking geeft slechtere bevochtiging.'], ['De oppervlaktespanning van glas en paraffine bepaalt de vorm van de druppel.', 'Verwisseld: het gaat om de verhouding van de interacties vloeistof–oppervlak tegenover vloeistof–vloeistof.']],
    bron: 'Samenvatting H5, 5.3 Vloeistoffen, "Bevochtiging"',
  },
  {
    id: 'ethanolbrug', sectie: S_VLOEI, klassieker: true,
    stammen: ['Welke uitspraak over ethanol en diethylether is juist?'],
    juist: 'ethanolmoleculen kunnen onderling H-bruggen vormen; diethylethermoleculen niet', jw: 'Ethanol heeft H op O; in diethylether staan alle H op C.',
    fouten: [['ethanol heeft een waterstofbrug in het molecule', 'Een H-brug is een interactie tussen moleculen, geen binding in het molecule.', 'ethanol-h-brug'], ['beide vormen onderling H-bruggen, want beide bevatten O', 'Er moet ook H op O staan; bij diethylether staan alle H op C.', 'h-brug-vanaf-ch'], ['diethylether kookt hoger dan ethanol omdat het groter is', 'Ethanol (78 °C) kookt hoger dan diethylether (34 °C): H-bruggen wegen zwaarder.', 'groter-altijd-hoger-kookpunt']],
    stappen: ['H-brug: H op N, O of F van het ene molecule en een vrij paar op N, O of F van het andere.', 'Ethanol: O–H aanwezig → onderling H-bruggen.', 'Diethylether: alle H op C → geen onderlinge H-bruggen (wel acceptor met water).'],
    red: ['Ethanol heeft een O–H; diethylether alleen C–H: alleen ethanol vormt onderling H-bruggen.', ['Ethanol vormt H-bruggen omdat het kleiner is.', 'Juiste vaststelling, foute reden: het gaat om H op O.'], ['Ethanol heeft O–H; dus heeft ethanol een waterstofbrug in elk molecule.', 'Fout in de laatste stap: H-bruggen zijn interacties tussen moleculen.'], ['Elk molecule met O en H vormt H-bruggen.', 'Verwisseld: H moet op de O (of N, F) staan, niet op C.']],
    bron: 'Samenvatting H5, 5.3 Vloeistoffen, "Waterstofbruggen"',
  },
]

function begripVraag(rng: Rng, m: Moeilijkheid) {
  const b = kies(BEGRIPPEN, rng)
  const stam = kies(b.stammen, rng)
  const fouten = neem(b.fouten, 3, rng).map(([t, w, mis]) => ({ tekst: t, waarom: w, mis }))
  return opgave({
    variant: `begrip:${b.id}:${b.stammen.indexOf(stam)}:${fouten.map((f) => f.tekst).sort().join('|')}`,
    hoofdstuk: 'CH5',
    sectie: b.sectie,
    vaardigheid: 'stellingen',
    moeilijkheid: m,
    klassieker: b.klassieker,
    stam,
    opties: opties({ tekst: b.juist, waarom: b.jw }, fouten, rng),
    stappen: b.stappen,
    redeneringen: redeneringen(b.red[0], b.red[1], b.red[2], b.red[3]),
    bron: b.bron,
  })
}

// ---------------- 7. oplosbaarheid van alcoholen ----------------

function alcoholVraag(rng: Rng, m: Moeilijkheid) {
  const solvent = kans(0.65, rng) ? 'water' : 'hexaan'
  const val = (a: (typeof ALCOHOLEN)[number]) => (solvent === 'water' ? a.water : a.hexaan)
  // vier alcoholen met verschillende oplosbaarheid; precies één ∞ bij water
  const pool = solvent === 'water' ? [kies(ALCOHOLEN.slice(0, 3), rng), ...ALCOHOLEN.slice(3)] : [ALCOHOLEN[0], ...neem(ALCOHOLEN.slice(1), 3, rng)]
  const meest = kans(0.5, rng)
  const doel = solvent === 'water' ? (meest ? pool[0] : ALCOHOLEN[5]) : ALCOHOLEN[0]
  const vraagMeest = solvent === 'water' ? meest : false
  const t = (x: number) => (x === Infinity ? 'volledig mengbaar' : `${fmt(x, 3)} mol/kg`)
  const fouten = pool.filter((a) => a !== doel).map((a) => ({
    tekst: a.naam,
    waarom: `${a.naam} (${a.C} C): ${t(val(a))} in ${solvent}.`,
  }))
  return opgave({
    variant: `alc:${solvent}:${vraagMeest}:${pool.map((a) => a.naam).join(',')}`,
    hoofdstuk: 'CH5',
    sectie: S_VLOEI,
    vaardigheid: 'trends',
    moeilijkheid: m,
    stam: `Welke van deze alcoholen is het ${vraagMeest ? 'best' : 'minst'} oplosbaar in ${solvent}: ${shuffle(pool.map((a) => a.naam), rng).join(', ')}?`,
    opties: opties({ tekst: doel.naam, waarom: `${doel.naam}: ${t(val(doel))} in ${solvent}.` }, fouten, rng),
    stappen:
      solvent === 'water'
        ? ['De OH-groep vormt H-bruggen met water (hydrofiel); de koolwaterstofketen is hydrofoob.', 'Hoe langer de keten, hoe groter het hydrofobe deel: de oplosbaarheid in water daalt.', `Dus ${doel.naam} (${doel.C} C) is het ${vraagMeest ? 'best' : 'minst'} oplosbaar.`]
        : ['In hexaan (apolair) telt alleen het apolaire deel: Londonkrachten met de keten.', 'Methanol heeft de kortste keten: de OH-groep domineert en mengt slecht met hexaan.', 'Dus methanol is het minst oplosbaar in hexaan (1,2 mol/kg); de langere alcoholen zijn volledig mengbaar.'],
    redeneringen: redeneringen(
      solvent === 'water' ? `Hoe langer de koolwaterstofketen, hoe minder oplosbaar in water: ${doel.naam}.` : 'In hexaan lost op wat apolair is: de kortste keten (methanol) lost het slechtst op.',
      ['Volgt uit de molaire massa: lichtere moleculen lossen beter op.', 'Juist antwoord, foute reden: het gaat om de verhouding hydrofiel (OH) tegenover hydrofoob (keten).'],
      [solvent === 'water' ? 'Langere keten = meer Londonkrachten = beter oplosbaar in water.' : 'Methanol heeft de kortste keten en is dus het best oplosbaar in hexaan.', 'Fout in de laatste stap: het verband omgekeerd.'],
      ['Alle alcoholen hebben een OH-groep en lossen dus even goed op.', 'Verwisseld: de keten bepaalt mee; "gelijk lost gelijk op".'],
    ),
    bron: 'Samenvatting H5, 5.3 Vloeistoffen, "Oplosbaarheid" (tabel alcoholen, dia H5_s34)',
  })
}

export const AGGREGATIE_GENERATOREN: StructGenerator[] = metBronId([
  { id: 'ch:gen:pt-pijl', titel: 'p–T-diagram: welke faseovergangen?', hoofdstuk: 'CH5', vaardigheid: 'diagram', sectie: S_FASE, klassieker: true, maak: padVraag },
  { id: 'ch:gen:pt-punt', titel: 'p–T-diagram: toestand en vaste punten', hoofdstuk: 'CH5', vaardigheid: 'diagram', sectie: S_FASE, maak: puntVraag },
  { id: 'ch:gen:gaswet', titel: 'Gaswet en Dalton', hoofdstuk: 'CH5', vaardigheid: 'rekenen', sectie: S_GAS, maak: gasVraag },
  { id: 'ch:gen:kookpunt-rangschik', titel: 'Kookpunt en dampspanning rangschikken', hoofdstuk: 'CH5', vaardigheid: 'trends', sectie: S_VLOEI, klassieker: true, maak: kookpuntVraag },
  { id: 'ch:gen:interactie', titel: 'Sterkste secundaire interactie', hoofdstuk: 'CH5', vaardigheid: 'structuur', sectie: S_VLOEI, maak: interactieVraag },
  { id: 'ch:gen:h5-begrip', titel: 'Koken, dampspanning, oppervlak (begrip)', hoofdstuk: 'CH5', vaardigheid: 'stellingen', sectie: S_DAMP, klassieker: true, maak: begripVraag },
  { id: 'ch:gen:alcohol-oplosbaar', titel: 'Oplosbaarheid van alcoholen', hoofdstuk: 'CH5', vaardigheid: 'trends', sectie: S_VLOEI, maak: alcoholVraag },
])
