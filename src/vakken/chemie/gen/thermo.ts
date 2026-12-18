// Thermodynamica (H6): ΔH° uit bindingsenergieën (formulariumtabel) en uit vormingsenthalpieën (wet van Hess),
// K = e^(−ΔG°/RT) en de ligging (tabel ±17 kJ), de omzettingsgraad van A ⇌ B, en K bij een andere temperatuur.
// Alle getallen komen uit data/thermo.ts; de waarheid wordt hier berekend.
import type { Rng } from '../../../lib/questions'
import { BINDINGSENERGIE, OVERIG, PROCESSEN, REACTIES_THERMO, VORMINGSENTHALPIE } from '../data/thermo'
import type { Opgave } from '../types'
import { dec, fmt, formule, getalOpties, geheel, heel, kGetal, kies, metHerkansing, redeneringen, rubriek, tekstOpties, type Fout, type Generator } from './basis'

export const R = 8.3145
const BE = (binding: string) => BINDINGSENERGIE.find((b) => b.binding === binding)!.kJ_mol
const HF = (id: string) => VORMINGSENTHALPIE.find((v) => v.id === id)!.dHf_kJ_mol

// ---------- ΔH° uit bindingsenergieën ----------
type Binding = [string, number]
type BindingsReactie = { sleutel: string; vergelijking: string; brandstof: string; M: number; gebroken: Binding[]; gevormd: Binding[]; /** de verkeerde H4-tabel (C–C ethaan 376) */ h4?: Binding[] }
export const BINDINGS_REACTIES: BindingsReactie[] = [
  { sleutel: 'h2', vergelijking: '2 H₂ + O₂ → 2 H₂O', brandstof: 'waterstof (H₂)', M: 2 * 1.008, gebroken: [['H–H', 2], ['O=O', 1]], gevormd: [['O–H', 4]] },
  { sleutel: 'ch4', vergelijking: 'CH₄ + 2 O₂ → CO₂ + 2 H₂O', brandstof: 'aardgas (CH₄)', M: 12.01 + 4 * 1.008, gebroken: [['C–H', 4], ['O=O', 2]], gevormd: [['C=O', 2], ['O–H', 4]] },
  { sleutel: 'ethanol', vergelijking: 'C₂H₅OH + 3 O₂ → 2 CO₂ + 3 H₂O', brandstof: 'ethanol (C₂H₅OH)', M: 2 * 12.01 + 6 * 1.008 + 16, gebroken: [['C–H', 5], ['C–C', 1], ['C–O', 1], ['O–H', 1], ['O=O', 3]], gevormd: [['C=O', 4], ['O–H', 6]], h4: [['C–C', 376]] },
]
export const somBE = (l: Binding[]) => l.reduce((s, [b, n]) => s + BE(b) * n, 0)
export const dhBindingen = (r: BindingsReactie) => somBE(r.gebroken) - somBE(r.gevormd)
const lijst = (l: Binding[]) => l.map(([b, n]) => `${n} × ${b} (${BE(b)})`).join(' + ')

function dhBindingenOpgave(rng: Rng): Opgave {
  const r = kies(BINDINGS_REACTIES, rng)
  const vraag = kies(['reactie', 'mol', 'gram'] as const, rng)
  const per = dhBindingen(r) // kJ per reactie zoals geschreven
  const molBrandstof = r.sleutel === 'h2' ? 2 : 1
  const n = vraag === 'reactie' ? 1 : vraag === 'mol' ? geheel(2, 9, rng) : geheel(2, 20, rng) * 5
  const factor = vraag === 'reactie' ? 1 : vraag === 'mol' ? n / molBrandstof : n / r.M / molBrandstof
  const juist = per * factor
  const omgekeerd = somBE(r.gevormd) - somBE(r.gebroken)
  const fouten: Fout[] = [
    { waarde: omgekeerd * factor, misvatting: 'bindingsenergie-teken', waarom: 'Teken omgedraaid: ΔH° = Σ(gebroken) − Σ(gevormd). Bindingen breken kost energie, bindingen vormen levert energie op.' },
    { waarde: (r.gebroken.reduce((s, [b]) => s + BE(b), 0) - r.gevormd.reduce((s, [b]) => s + BE(b), 0)) * factor, misvatting: 'coefficient-vergeten', waarom: 'De coëfficiënten (en het aantal bindingen per molecule) zijn vergeten: elke binding telt zo vaak als ze voorkomt.' },
  ]
  if (r.h4) {
    const metH4 = per - BE('C–C') + 376
    fouten.push({ waarde: metH4 * factor, misvatting: 'verkeerde-tabel', waarom: 'Met C–C = 376 kJ/mol (H4-dia over ethaan) in plaats van 347 kJ/mol uit de formulariumtabel: gebruik de tabel bij de vraag.' })
  }
  if (vraag !== 'reactie') fouten.push({ waarde: per, misvatting: 'rekenfout-factor', waarom: `Dat is ΔH° voor de reactie zoals geschreven, niet voor ${vraag === 'mol' ? `${n} mol` : `${n} g`} brandstof.` })
  const opties = getalOpties(juist, fouten, (x) => `${fmt(x, 3)} kJ`, rng)
  const hoeveel = vraag === 'reactie' ? 'voor de reactie zoals geschreven' : vraag === 'mol' ? `bij de verbranding van ${n} mol ${r.brandstof}` : `bij de verbranding van ${n} g ${r.brandstof} (M = ${dec(r.M, 2)} g/mol)`
  const stapFactor = vraag === 'reactie' ? 'Geen omrekening nodig: per reactie zoals geschreven.' : vraag === 'mol' ? `Omrekenen: ${n} mol brandstof = ${fmt(factor, 3)} × de reactie (er staat ${molBrandstof} mol brandstof in de vergelijking).` : `Omrekenen: ${n} g / ${dec(r.M, 2)} g/mol = ${fmt(n / r.M, 3)} mol brandstof = ${fmt(factor, 3)} × de reactie.`
  return {
    variant: `dhb|${r.sleutel}|${vraag}|${n}`,
    hoofdstuk: 'CH6',
    sectie: 'ch6-6-3-reactie-enthalpie',
    vaardigheid: 'rekenen',
    moeilijkheid: vraag === 'reactie' ? 1 : 2,
    stam: `Bereken met de bindingsenergieën uit de tabel van het formularium (H–H 432, O=O 494, O–H 460, C–H 410, C–O 360, C=O 799, C–C 347 kJ/mol) de reactie-enthalpie ΔH° ${hoeveel}. Reactie (alles gasvormig): ${r.vergelijking}.`,
    opties,
    stappen: [
      `Gebroken bindingen: ${lijst(r.gebroken)} = ${somBE(r.gebroken)} kJ.`,
      `Gevormde bindingen: ${lijst(r.gevormd)} = ${somBE(r.gevormd)} kJ.`,
      `ΔH° = Σ gebroken − Σ gevormd = ${somBE(r.gebroken)} − ${somBE(r.gevormd)} = ${heel(per)} kJ per reactie.`,
      stapFactor,
      `Antwoord: ΔH° = ${fmt(juist, 3)} kJ (negatief: exotherm, er komt warmte vrij).`,
    ],
    redeneringen: redeneringen(
      `Breken kost energie (+${somBE(r.gebroken)} kJ), vormen levert op (−${somBE(r.gevormd)} kJ): ΔH° = ${heel(per)} kJ per reactie${vraag === 'reactie' ? '' : `, × ${fmt(factor, 3)} = ${fmt(juist, 3)} kJ`}.`,
      { tekst: `ΔH° = ${fmt(juist, 3)} kJ, want verbrandingen zijn altijd exotherm en dit is de grootste negatieve waarde.`, waarom: 'Juist getal, maar zonder berekening: de verantwoording moet de bindingsbalans tonen.' },
      { tekst: `Σ gebroken = ${somBE(r.gebroken)} kJ en Σ gevormd = ${somBE(r.gevormd)} kJ, dus ΔH° = ${somBE(r.gevormd)} − ${somBE(r.gebroken)} = ${heel(-per)} kJ per reactie.`, waarom: 'De sommen kloppen, maar de aftrekking is omgekeerd: gebroken − gevormd.' },
      { tekst: `ΔH° = Σ ΔH_f(producten) − Σ ΔH_f(reagentia), met de bindingsenergieën als vormingsenthalpieën.`, waarom: 'Verwisseld principe: bindingsenergieën zijn geen vormingsenthalpieën; met bindingsenergieën reken je gebroken − gevormd.' },
    ),
    rubriek: rubriek('Gebroken en gevormde bindingen met de coëfficiënten geteld', 'ΔH° = Σ gebroken − Σ gevormd', vraag === 'reactie' ? 'Teken en eenheid (kJ)' : 'Omgerekend naar de gevraagde hoeveelheid'),
    modelantwoord: `Gebroken: ${somBE(r.gebroken)} kJ; gevormd: ${somBE(r.gevormd)} kJ. ΔH° = ${somBE(r.gebroken)} − ${somBE(r.gevormd)} = ${heel(per)} kJ per reactie. ${stapFactor} ΔH° = ${fmt(juist, 3)} kJ.`,
    bron: `H6 › 6.3 De reactie-enthalpie ΔH° › ΔH° uit bindingsenergieën; ${BINDINGSENERGIE[0].bron}`,
    controle: { soort: 'dhb', reactie: r.sleutel, factor, juist },
  }
}

// ---------- ΔH° uit vormingsenthalpieën (Hess) ----------
type HessReactie = { sleutel: string; vergelijking: string; reagentia: [string, number][]; producten: [string, number][]; stof: string; M?: number }
export const HESS_REACTIES: HessReactie[] = [
  { sleutel: 'glucose', vergelijking: 'C₆H₁₂O₆(s) + 6 O₂(g) → 6 CO₂(g) + 6 H₂O(l)', reagentia: [['th-hf-c6h12o6', 1], ['th-hf-o2', 6]], producten: [['th-hf-co2', 6], ['th-hf-h2o', 6]], stof: 'glucose', M: 6 * 12.01 + 12 * 1.008 + 6 * 16 },
  { sleutel: 'co', vergelijking: '2 CO(g) + O₂(g) → 2 CO₂(g)', reagentia: [['th-hf-co', 2], ['th-hf-o2', 1]], producten: [['th-hf-co2', 2]], stof: 'CO' },
  { sleutel: 'h2', vergelijking: '2 H₂(g) + O₂(g) → 2 H₂O(l)', reagentia: [['th-hf-h2', 2], ['th-hf-o2', 1]], producten: [['th-hf-h2o', 2]], stof: 'H₂' },
  { sleutel: 'c', vergelijking: 'C(s, grafiet) + O₂(g) → CO₂(g)', reagentia: [['th-hf-c', 1], ['th-hf-o2', 1]], producten: [['th-hf-co2', 1]], stof: 'C' },
]
const somHF = (l: [string, number][]) => l.reduce((s, [id, n]) => s + HF(id) * n, 0)
export const dhHess = (r: HessReactie) => somHF(r.producten) - somHF(r.reagentia)
const naam = (id: string) => formule(VORMINGSENTHALPIE.find((v) => v.id === id)!.stof)

function dhHessOpgave(rng: Rng): Opgave {
  const r = kies(HESS_REACTIES, rng)
  const omgekeerdeReactie = rng() < 0.3
  const juistPer = dhHess(r) * (omgekeerdeReactie ? -1 : 1)
  const n = r.M && rng() < 0.4 ? geheel(2, 20, rng) * 10 : 0 // gram glucose
  const factor = n ? n / r.M! : 1
  const juist = juistPer * factor
  const zonderCoef = (r.producten.reduce((s, [id]) => s + HF(id), 0) - r.reagentia.reduce((s, [id]) => s + HF(id), 0)) * (omgekeerdeReactie ? -1 : 1)
  const fouten: Fout[] = [
    { waarde: -juist, misvatting: 'hess-omgekeerd', waarom: 'Omgekeerd afgetrokken: ΔH° = Σ ΔH_f(producten) − Σ ΔH_f(reagentia).' },
    { waarde: zonderCoef * factor, misvatting: 'coefficient-vergeten', waarom: 'De coëfficiënten zijn vergeten: elke ΔH_f wordt vermenigvuldigd met het aantal mol in de vergelijking.' },
  ]
  if (n) fouten.push({ waarde: juistPer, misvatting: 'rekenfout-factor', waarom: `Dat is ΔH° per mol ${r.stof}, niet voor ${n} g.` })
  const opties = getalOpties(juist, fouten, (x) => `${fmt(x, 4)} kJ`, rng)
  const vergelijking = omgekeerdeReactie ? r.vergelijking.split(' → ').reverse().join(' → ') : r.vergelijking
  const gegeven = [...new Set([...r.reagentia, ...r.producten].map(([id]) => id))].filter((id) => HF(id) !== 0).map((id) => `${naam(id)}: ${dec(HF(id), 1)} kJ/mol`).join('; ')
  const reag = omgekeerdeReactie ? r.producten : r.reagentia
  const prod = omgekeerdeReactie ? r.reagentia : r.producten
  return {
    variant: `hess|${r.sleutel}|${omgekeerdeReactie ? 'om' : 'heen'}|${n}`,
    hoofdstuk: 'CH6',
    sectie: 'ch6-6-3-reactie-enthalpie',
    vaardigheid: 'rekenen',
    moeilijkheid: 2,
    stam: `Gegeven de standaardvormingsenthalpieën (${gegeven}). Bereken ΔH° voor ${vergelijking}${n ? `, voor ${n} g ${r.stof} (M = ${dec(r.M!, 2)} g/mol)` : ''}.`,
    opties,
    stappen: [
      'Elementen in hun meest stabiele vorm (O₂, H₂, C grafiet) hebben ΔH_f° = 0.',
      `Σ ΔH_f(producten) = ${prod.map(([id, k]) => `${k} × ${dec(HF(id), 1)}`).join(' + ')} = ${dec(somHF(prod), 1)} kJ.`,
      `Σ ΔH_f(reagentia) = ${reag.map(([id, k]) => `${k} × ${dec(HF(id), 1)}`).join(' + ')} = ${dec(somHF(reag), 1)} kJ.`,
      `ΔH° = producten − reagentia = ${dec(juistPer, 1)} kJ${n ? `; × ${fmt(factor, 3)} mol = ${fmt(juist, 4)} kJ` : ''}.`,
    ],
    redeneringen: redeneringen(
      `Wet van Hess: ΔH° = Σ ΔH_f(producten) − Σ ΔH_f(reagentia) = ${dec(somHF(prod), 1)} − (${dec(somHF(reag), 1)}) = ${dec(juistPer, 1)} kJ${n ? ` per mol, × ${fmt(factor, 3)}` : ''}.`,
      { tekst: `ΔH° = ${fmt(juist, 4)} kJ, want ${omgekeerdeReactie ? 'de omgekeerde reactie heeft hetzelfde ΔH°' : 'een verbranding geeft altijd evenveel warmte als de vormingsenthalpie van CO₂'}.`, waarom: 'Foute reden: de omgekeerde reactie heeft het tegengestelde teken, en het antwoord volgt alleen uit de Hess-som.' },
      { tekst: `Σ producten = ${dec(somHF(prod), 1)} kJ en Σ reagentia = ${dec(somHF(reag), 1)} kJ, dus ΔH° = reagentia − producten = ${dec(-juistPer, 1)} kJ.`, waarom: 'Sommen juist, laatste stap omgekeerd: producten − reagentia.' },
      { tekst: 'O₂ heeft als gas een grote vormingsenthalpie die je moet meetellen.', waarom: 'Verwisseld principe: een element in zijn meest stabiele vorm heeft per definitie ΔH_f° = 0.' },
    ),
    rubriek: rubriek('ΔH° = Σ producten − Σ reagentia (met coëfficiënten)', 'Elementen: ΔH_f° = 0', 'Teken en eenheid'),
    modelantwoord: `ΔH° = Σ ΔH_f(producten) − Σ ΔH_f(reagentia) = ${dec(somHF(prod), 1)} − (${dec(somHF(reag), 1)}) = ${dec(juistPer, 1)} kJ${n ? `; voor ${n} g (${fmt(factor, 3)} mol): ${fmt(juist, 4)} kJ` : ''}.`,
    bron: `${VORMINGSENTHALPIE[0].bron}${r.sleutel === 'glucose' ? `; ${REACTIES_THERMO[0].bron}` : ''}`,
    controle: { soort: 'hess', reactie: r.sleutel, omgekeerd: omgekeerdeReactie, factor, juist },
  }
}

// ---------- K uit ΔG° en de ligging ----------
export const kUitDG = (dGkJ: number, T: number) => Math.exp((-dGkJ * 1000) / (R * T))
const LIGGING = (OVERIG['th-ligging'] as unknown as { rijen: { ligging: string; dG: string; K: string }[]; bron: string })

export function liggingIndex(dGkJ: number): number {
  if (dGkJ > 17) return 0
  if (dGkJ > 1) return 1
  if (dGkJ >= -1) return 2
  if (dGkJ >= -17) return 3
  return 4
}

function kOpgave(rng: Rng): Opgave {
  const T = kies([298, 298, 310, 273, 350], rng)
  let dG = geheel(-40, 40, rng)
  if (Math.abs(dG) < 3) dG = dG < 0 ? -5 : 5
  const K = kUitDG(dG, T)
  const vraagLigging = T === 298 && rng() < 0.4
  if (vraagLigging) {
    const i = liggingIndex(dG)
    if (i === 2 || Math.abs(Math.abs(dG) - 17) < 2) throw new Error('grensgeval')
    const rijen = LIGGING.rijen
    const fout = (j: number) => ({ tekst: `${rijen[j].ligging} (K ${rijen[j].K})`, misvatting: j === 4 - i ? 'teken-dg-vergeten' : j === 2 ? 'dg-nul-geen-reactie' : 'deltag-alles-of-niets', waarom: j === 4 - i ? 'Teken omgedraaid: een negatieve ΔG° geeft K > 1 (producten), een positieve K < 1.' : `Bij ΔG° = ${dG} kJ/mol is K = ${kGetal(K, 2)}: ${rijen[i].ligging}. De grens van 17 kJ/mol hoort bij een factor 1000 in K.` })
    const andere = [0, 1, 3, 4].filter((j) => j !== i)
    const opties = tekstOpties({ tekst: `${rijen[i].ligging} (K ${rijen[i].K})`, waarom: `K = e^(−ΔG°/RT) = ${kGetal(K, 2)}.` }, [fout(4 - i), ...andere.filter((j) => j !== 4 - i).map(fout)].slice(0, 3))
    return {
      variant: `lig|${dG}`,
      hoofdstuk: 'CH6', sectie: 'ch6-6-5-reactie-gibbs', vaardigheid: 'concept', moeilijkheid: 1,
      stam: `Een reactie heeft bij 25 °C een ΔG° = ${dG > 0 ? '+' : '−'}${Math.abs(dG)} kJ/mol. Hoe ligt het evenwicht?`,
      opties,
      stappen: ['K = e^(−ΔG°/RT); bij 298 K hoort 17 kJ/mol bij een factor 1000 in K.', `ΔG° = ${dG} kJ/mol → K = ${kGetal(K, 2)}.`, `Ligging: ${rijen[i].ligging}.`],
      redeneringen: redeneringen(
        `K = e^(−ΔG°/RT) = ${kGetal(K, 2)}; ${Math.abs(dG) > 17 ? 'voorbij' : 'binnen'} de grens van 17 kJ/mol (factor 1000), dus ${rijen[i].ligging}.`,
        { tekst: `${rijen[i].ligging}, want een reactie met ${dG < 0 ? 'negatieve' : 'positieve'} ΔG° verloopt ${dG < 0 ? 'snel' : 'traag'}.`, waarom: 'ΔG° zegt niets over de snelheid (dat is kinetiek), alleen over de ligging van het evenwicht.' },
        { tekst: `K = e^(−ΔG°/RT) = ${kGetal(K, 2)}, dus ${rijen[4 - i].ligging}.`, waarom: 'K is juist berekend maar verkeerd gelezen: K > 1 = producten, K < 1 = reagentia.' },
        { tekst: 'ΔG° < 0 betekent dat de reactie volledig aflopend is; ΔG° > 0 dat ze helemaal niet opgaat.', waarom: 'Verwisseld principe: door de mengentropie is er altijd een evenwicht; pas voorbij ±17 kJ/mol is ze (bijna) aflopend of gaat ze (bijna) niet op.' },
      ),
      rubriek: rubriek('K = e^(−ΔG°/RT) toegepast', 'Grens 17 kJ/mol ↔ K 1000 of 0,001', 'Juiste ligging'),
      modelantwoord: `K = e^(−ΔG°/RT) = e^(${dec((-dG * 1000) / (R * T), 2)}) = ${kGetal(K, 2)}. ${rijen[i].ligging}.`,
      bron: LIGGING.bron,
      controle: { soort: 'ligging', dG, index: i },
    }
  }
  const fouten: Fout[] = [
    { waarde: 1 / K, misvatting: 'teken-dg-vergeten', waarom: 'Minteken vergeten: K = e^(−ΔG°/RT). Een negatieve ΔG° geeft K > 1.' },
    { waarde: Math.exp((-dG) / (R * T)), misvatting: 'kj-j-verward', waarom: 'ΔG° in kJ/mol gebruikt met R in J/(mol·K): zet ΔG° eerst om naar J/mol.' },
    { waarde: Math.exp((-dG * 1000) / (R * (T - 273))), misvatting: 'kelvin-vergeten', waarom: 'T in °C gebruikt: in K = e^(−ΔG°/RT) staat T in kelvin.' },
    { waarde: 10 ** ((-dG * 1000) / (R * T)), misvatting: 'log-ln-verward', waarom: 'K = e^(…), niet 10^(…): ΔG° = −RT ln K gebruikt de natuurlijke logaritme.' },
  ]
  const opties = getalOpties(K, fouten.filter((f) => f.waarde > 1e-200 && f.waarde < 1e200), (x) => kGetal(x), rng, (a, b) => Math.abs(Math.log10(a) - Math.log10(b)) < 0.3)
  const exp = (-dG * 1000) / (R * T)
  return {
    variant: `K|${dG}|${T}`,
    hoofdstuk: 'CH6', sectie: 'ch6-6-5-reactie-gibbs', vaardigheid: 'rekenen', moeilijkheid: 2,
    stam: `Een reactie heeft bij ${T} K een ΔG° = ${dG > 0 ? '+' : '−'}${Math.abs(dG)} kJ/mol. Bereken de evenwichtsconstante K (R = 8,3145 J mol⁻¹ K⁻¹).`,
    opties,
    stappen: ['ΔG° = −RT ln K, dus K = e^(−ΔG°/RT).', `ΔG° in J/mol: ${heel(dG * 1000)} J/mol; T in kelvin: ${T} K.`, `−ΔG°/RT = ${dec(exp, 3)}.`, `K = e^(${dec(exp, 3)}) = ${kGetal(K, 2)}.`],
    redeneringen: redeneringen(
      `K = e^(−ΔG°/RT) met ΔG° in J/mol en T in K: e^(${dec(exp, 3)}) = ${kGetal(K, 2)}.`,
      { tekst: `K = ${kGetal(K, 2)}, want ${dG < 0 ? 'een negatieve' : 'een positieve'} ΔG° geeft altijd ongeveer ${dG < 0 ? 'duizend' : 'een duizendste'}.`, waarom: 'Ruwe vuistregel in plaats van de berekening: K hangt exponentieel af van ΔG°/RT.' },
      { tekst: `−ΔG°/RT = ${dec(exp, 3)}, dus K = 1/e^(${dec(exp, 3)}) = ${kGetal(1 / K, 2)}.`, waarom: 'De exponent klopt, maar daarna is het minteken een tweede keer toegepast.' },
      { tekst: `K = e^(ΔG°/RT) = ${kGetal(1 / K, 2)}: hoe groter ΔG°, hoe meer product.`, waarom: 'Verwisseld principe: een negatieve ΔG° (spontaan) geeft net een grote K.' },
    ),
    rubriek: rubriek('K = e^(−ΔG°/RT)', 'Eenheden: J/mol en kelvin', 'Juiste uitkomst'),
    modelantwoord: `K = e^(−ΔG°/RT) = e^(−(${heel(dG * 1000)})/(8,3145 × ${T})) = e^(${dec(exp, 3)}) = ${kGetal(K, 2)}.`,
    bron: 'H6 › 6.5 De reactie Gibbs vrije energie ΔG° (K = e^(−ΔG°/RT)); formularium p. 7 (R)',
    controle: { soort: 'K', dG, T, juist: K },
  }
}

// ---------- omzettingsgraad A ⇌ B ----------
function omzettingOpgave(rng: Rng): Opgave {
  const T = 298
  const dG = kies([-8, -6, -5, -4, -3.5, -3, -2, -1, 1, 2, 3, 3.5, 4, 5, 6, 8], rng)
  const K = kUitDG(dG, T)
  const a = K / (1 + K)
  const pct = (x: number) => `${fmt(100 * x, 3)} %`
  const fouten: Fout[] = [
    { waarde: 1 / (1 + K), misvatting: 'teken-dg-vergeten', waarom: 'Dat is de fractie A die overblijft (of het teken van ΔG° is omgedraaid).' },
    { waarde: Math.min(K, 0.999), misvatting: 'omzetting-is-k', waarom: `K = [B]/[A] = ${fmt(K, 3)} is geen fractie: α = K/(1 + K).` },
    { waarde: dG < 0 ? 1 : 0, misvatting: 'deltag-alles-of-niets', waarom: 'Door de mengentropie is er altijd een evenwicht: een kleine |ΔG°| geeft een mengsel, geen volledige (of geen) omzetting.' },
  ]
  const opties = getalOpties(a, fouten, pct, rng, (x, y) => Math.abs(x - y) < 0.04)
  return {
    variant: `alfa|${dG}`,
    hoofdstuk: 'CH6', sectie: 'ch6-6-5-reactie-gibbs', vaardigheid: 'rekenen', moeilijkheid: 2,
    stam: `Voor de isomerisatie A ⇌ B is ΔG° = ${dG > 0 ? '+' : '−'}${dec(Math.abs(dG), Number.isInteger(dG) ? 0 : 1)} kJ/mol bij 25 °C. Je start met zuiver A. Welke fractie van A is bij evenwicht omgezet in B?`,
    opties,
    stappen: [`K = e^(−ΔG°/RT) = ${fmt(K, 3)}.`, 'K = [B]/[A] = α/(1 − α).', `α = K/(1 + K) = ${fmt(a, 3)}.`, `Dus ${pct(a)} is omgezet: er is altijd een mengsel (mengentropie).`],
    redeneringen: redeneringen(
      `K = e^(−ΔG°/RT) = ${fmt(K, 3)} en K = α/(1 − α), dus α = K/(1 + K) = ${pct(a)}.`,
      { tekst: `${pct(a)}, want ${dG < 0 ? 'een negatieve ΔG° zet altijd ongeveer 80 % om' : 'een positieve ΔG° zet altijd ongeveer 20 % om'}.`, waarom: 'Geen algemene regel: α hangt via K af van de grootte van ΔG°.' },
      { tekst: `K = e^(−ΔG°/RT) = ${fmt(K, 3)} en dus is de fractie omgezet ${pct(Math.min(K, 0.999))}.`, waarom: 'K is juist, maar K is een verhouding [B]/[A], geen fractie: α = K/(1 + K).' },
      { tekst: `ΔG° ${dG < 0 ? '< 0, dus de reactie loopt volledig af: 100 %' : '> 0, dus er wordt niets omgezet: 0 %'}.`, waarom: 'Verwisseld principe: door de mengentropie is er altijd een evenwichtsmengsel.' },
    ),
    rubriek: rubriek('K = e^(−ΔG°/RT)', 'K = α/(1 − α) opgesteld', 'α = K/(1 + K) als fractie'),
    modelantwoord: `K = e^(−ΔG°/RT) = ${fmt(K, 3)}. Voor A ⇌ B is K = α/(1 − α), dus α = K/(1 + K) = ${pct(a)}.`,
    bron: (OVERIG['th-mengentropie'] as { bron: string }).bron,
    controle: { soort: 'alfa', dG, juist: a },
  }
}

// ---------- K bij een andere temperatuur ----------
export const kBijT = (K1: number, T1: number, T2: number, dHkJ: number) => K1 * Math.exp(((-dHkJ * 1000) / R) * (1 / T2 - 1 / T1))
const HABER = PROCESSEN.find((p) => p.id === 'th-haber-bosch')!
const KW = REACTIES_THERMO.find((r) => r.id === 'th-kw-dh')!

function kAndereTOpgave(rng: Rng): Opgave {
  const water = rng() < 0.4
  const T1 = water ? 298.15 : 725
  const K1 = water ? (KW.K25 as number) : 4.29e-5
  const dH = water ? (KW.dH_kJ_mol as number) : (HABER.dH_kJ_mol as number)
  const T2C = water ? kies([0, 10, 37, 50, 60, 70, 80, 90], rng) : kies([300, 350, 400, 500, 550, 600], rng)
  const T2 = T2C + 273.15
  const K2 = kBijT(K1, T1, T2, dH)
  const fouten: Fout[] = [
    { waarde: kBijT(K1, T1, T2, -dH), misvatting: 'lechatelier-richting-omgekeerd', waarom: `Teken van ΔH° omgedraaid: de reactie is ${dH < 0 ? 'exotherm, K daalt bij opwarmen' : 'endotherm, K stijgt bij opwarmen'}.` },
    { waarde: K1 * Math.exp((-dH / R) * (1 / T2 - 1 / T1)), misvatting: 'kj-j-verward', waarom: 'ΔH° in kJ met R in J: dan verandert K bijna niet. Zet ΔH° om naar J/mol.' },
    { waarde: K1, misvatting: 't-verandert-k-niet', waarom: 'De temperatuur is net wat K verandert.' },
  ]
  const opties = getalOpties(K2, fouten, (x) => kGetal(x), rng, (a, b) => Math.abs(Math.log10(a) - Math.log10(b)) < 0.15)
  const wat = water ? 'de autoprotolyse van water (2 H₂O ⇌ H₃O⁺ + OH⁻), K_w = 1,0·10⁻¹⁴ bij 25 °C, ΔH° = +51 kJ/mol' : 'de ammoniaksynthese N₂ + 3 H₂ ⇌ 2 NH₃, K = 4,29·10⁻⁵ bij 725 K, ΔH° = −106,7 kJ/mol'
  return {
    variant: `KT|${water ? 'w' : 'h'}|${T2C}`,
    hoofdstuk: 'CH6', sectie: water ? 'ch6-6-6-chemische-evenwichten' : 'ch6-6-7-synthese-ammoniak', vaardigheid: 'rekenen', moeilijkheid: 3, klassieker: water,
    stam: `Voor ${wat}. Bereken K bij ${T2C} °C (neem aan dat ΔH° niet van T afhangt; R = 8,3145 J mol⁻¹ K⁻¹).`,
    opties,
    stappen: [
      'K(T₂) = K(T₁) · e^(−ΔH°/R · (1/T₂ − 1/T₁)), T in kelvin.',
      `T₁ = ${dec(T1, 2)} K, T₂ = ${dec(T2, 2)} K; ΔH° = ${heel(dH * 1000)} J/mol.`,
      `Exponent: −ΔH°/R · (1/T₂ − 1/T₁) = ${dec(Math.log(K2 / K1), 3)}.`,
      `K(T₂) = ${kGetal(K1, 3)} × e^(${dec(Math.log(K2 / K1), 3)}) = ${kGetal(K2, 2)}.`,
      `Controle met Le Châtelier: ${dH < 0 ? 'exotherm' : 'endotherm'}, dus K ${(T2 > T1) === dH > 0 ? 'stijgt' : 'daalt'} bij ${T2 > T1 ? 'opwarmen' : 'afkoelen'}.`,
    ],
    redeneringen: redeneringen(
      `K(T₂) = K(T₁)·e^(−ΔH°/R·(1/T₂ − 1/T₁)) met T in K en ΔH° in J/mol geeft ${kGetal(K2, 2)}; dat klopt met Le Châtelier (${dH < 0 ? 'exotherm' : 'endotherm'}).`,
      { tekst: `K = ${kGetal(K2, 2)}, want K verandert evenredig met de temperatuur.`, waarom: 'K hangt exponentieel van 1/T af, niet evenredig met T.' },
      { tekst: `De exponent is ${dec(Math.log(K2 / K1), 3)}, dus K(T₂) = K(T₁) · e^(${dec(-Math.log(K2 / K1), 3)}) = ${kGetal(K1 * (K1 / K2), 2)}.`, waarom: 'Exponent juist, maar met het verkeerde teken ingevuld.' },
      { tekst: 'Een temperatuurverandering verschuift alleen de ligging; K blijft gelijk.', waarom: 'Verwisseld principe: de temperatuur is net het enige dat K verandert.' },
    ),
    rubriek: rubriek('Formule K bij een andere temperatuur', 'T in kelvin, ΔH° in J/mol', 'Richting gecontroleerd met Le Châtelier'),
    modelantwoord: `K(T₂) = K(T₁) · e^(−ΔH°/R·(1/T₂ − 1/T₁)) = ${kGetal(K1, 3)} × e^(${dec(Math.log(K2 / K1), 3)}) = ${kGetal(K2, 2)}. ${dH < 0 ? 'Exotherm' : 'Endotherm'}: K ${(T2 > T1) === dH > 0 ? 'stijgt' : 'daalt'}, zoals Le Châtelier voorspelt.`,
    bron: water ? `${KW.bron}; H6 › 6.6 Chemische evenwichten beïnvloeden (K bij een andere temperatuur)` : `${HABER.bron}; H6 › 6.6 (K bij een andere temperatuur)`,
    controle: { soort: 'KT', K1, T1, T2, dH, juist: K2 },
  }
}

export const THERMO_GENERATOREN: Generator[] = [
  { id: 'ch:gen:dh-bindingen', titel: 'ΔH° uit bindingsenergieën', hoofdstuk: 'CH6', vaardigheid: 'rekenen', sectie: 'ch6-6-3-reactie-enthalpie', maak: (rng) => metHerkansing(() => dhBindingenOpgave(rng)) },
  { id: 'ch:gen:dh-hess', titel: 'ΔH° uit vormingsenthalpieën (Hess)', hoofdstuk: 'CH6', vaardigheid: 'rekenen', sectie: 'ch6-6-3-reactie-enthalpie', maak: (rng) => metHerkansing(() => dhHessOpgave(rng)) },
  { id: 'ch:gen:k-uit-dg', titel: 'K uit ΔG° en de ligging van het evenwicht', hoofdstuk: 'CH6', vaardigheid: 'rekenen', sectie: 'ch6-6-5-reactie-gibbs', maak: (rng) => metHerkansing(() => kOpgave(rng)) },
  { id: 'ch:gen:omzettingsgraad', titel: 'Omzettingsgraad van A ⇌ B uit ΔG°', hoofdstuk: 'CH6', vaardigheid: 'rekenen', sectie: 'ch6-6-5-reactie-gibbs', maak: (rng) => metHerkansing(() => omzettingOpgave(rng)) },
  { id: 'ch:gen:k-andere-t', titel: 'K bij een andere temperatuur', hoofdstuk: 'CH6', vaardigheid: 'rekenen', sectie: 'ch6-6-6-chemische-evenwichten', maak: (rng) => metHerkansing(() => kAndereTOpgave(rng)) },
]
