// Metalen (H3) en secundaire interacties/aggregatietoestanden (H5). Bron per record: bronnen/chemie/vragen/DATA_metalen.json.

export type Effect = { id: string; ingreep: string; kort: string; sterkte: 'stijgt' | 'daalt'; vervormbaarheid: 'stijgt' | 'daalt'; waarom: string; bron: string }
export const EFFECTEN: Effect[] = [
  { id: 'snel', ingreep: 'snel afkoelen uit de smelt', kort: 'snel afkoelen', sterkte: 'stijgt', vervormbaarheid: 'daalt', waarom: 'veel kiemen → kleine korrels → veel korrelgrenzen die dislocaties blokkeren', bron: 'H3 › 3.3 › Bestaande defecten maken een metaal sterker' },
  { id: 'traag', ingreep: 'traag afkoelen uit de smelt', kort: 'traag afkoelen', sterkte: 'daalt', vervormbaarheid: 'stijgt', waarom: 'weinig kiemen → grote korrels → weinig korrelgrenzen', bron: 'H3 › 3.3 › De rol van de korrelgrootte' },
  { id: 'koud', ingreep: 'koud bewerken (walsen, kloppen, draadtrekken)', kort: 'koud bewerken', sterkte: 'stijgt', vervormbaarheid: 'daalt', waarom: 'er komen extra dislocaties bij die elkaar afstoten en vastzetten (pinning)', bron: 'H3 › 3.3 › De rol van planaire defecten' },
  { id: 'gloei', ingreep: 'uitgloeien (annealing: herstel, herkristallisatie, korrelgroei)', kort: 'uitgloeien', sterkte: 'daalt', vervormbaarheid: 'stijgt', waarom: 'defecten worden uitgestookt en grote korrels groeien: minder korrelgrenzen', bron: 'H3 › 3.3 › Defecten verwijderen: thermische nabehandeling (annealing)' },
  { id: 'legeren', ingreep: 'legeren met een ander metaal (substitutioneel)', kort: 'legeren', sterkte: 'stijgt', vervormbaarheid: 'daalt', waarom: 'atomen met een andere grootte maken het slipvlak oneffen', bron: 'H3 › 3.4 Het chemisch inbrengen van puntdefecten · dia H3_s33' },
  { id: 'koolstof', ingreep: 'koolstof interstitieel in ijzer brengen (staal)', kort: 'koolstof in ijzer', sterkte: 'stijgt', vervormbaarheid: 'daalt', waarom: 'C zit in de holtes van bcc-Fe en bindt covalent: defecten propageren niet meer', bron: 'H3 › 3.4 › Staal: koolstof als interstitiële onzuiverheid' },
  { id: 'eutectisch', ingreep: 'een eutectisch streepjespatroon laten ontstaan', kort: 'eutectische microstructuur', sterkte: 'stijgt', vervormbaarheid: 'daalt', waarom: 'de vele α/β-grensvlakken zetten dislocaties vast', bron: 'H3 › 3.5 › Fasescheiding: het eutectisch fasediagram' },
]

export type Stapeling = { afk: string; naam: string; lagen: string; f: number; dichtste: boolean; voorbeeld: string }
export const STAPELINGEN: Stapeling[] = [
  { afk: 'sc', naam: 'primitief (simpel) kubisch', lagen: 'vierkante lagen recht op elkaar', f: 0.52, dichtste: false, voorbeeld: 'alleen polonium' },
  { afk: 'bcc', naam: 'ruimtelijk gecentreerd kubisch', lagen: 'kubus met een bol in het centrum', f: 0.68, dichtste: false, voorbeeld: 'ijzer' },
  { afk: 'hcp', naam: 'hexagonaal dichtste stapeling', lagen: 'ABAB…', f: 0.74, dichtste: true, voorbeeld: 'vele metalen' },
  { afk: 'fcc', naam: 'kubisch dichtste stapeling (vlakgecentreerd kubisch)', lagen: 'ABCABC…', f: 0.74, dichtste: true, voorbeeld: 'koper, goud, nikkel' },
]
export const BRON_STAPELING = 'Samenvatting H3, 3.1 De structuur van zuivere metalen, "Dichtste bolstapelingen" (dia H3_s04–s07)'

/** Karaat: massa-% goud = karaat/24 · 100 (24 = 100 %, 18 = 75 %, 14 = 58 %). */
export const KARAAT = [
  { k: 24, pct: 100 },
  { k: 18, pct: 75 },
  { k: 14, pct: 58 },
]
export const BRON_KARAAT = 'Samenvatting H3, 3.4 "Substitutionele onzuiverheden en legeringen"'

export const AMALGAAM_FASEN = [
  { fase: 'γ', formule: 'Ag₃Sn', aandeel: 0.3, sterkte: 'sterkst', wat: 'onveranderd poeder (overmaat)' },
  { fase: 'γ₁', formule: 'Ag₄Hg₅', aandeel: 0.6, sterkte: 'middel', wat: 'intermetallische verbinding van zilver en kwik' },
  { fase: 'γ₂', formule: 'Sn₇₋₆Hg', aandeel: 0.1, sterkte: 'zwakst', wat: 'tin-kwikfase, geen echte intermetallische verbinding (te breed)' },
]
export const AMALGAAM_REACTIES = [
  { van: 'γ (Ag₃Sn) + Hg', naar: 'γ₁ (Ag₄Hg₅) + γ₂ (Sn₇₋₆Hg)', snel: true, wat: 'de gewone uitharding' },
  { van: 'β (overmaat Ag in het poeder) + Hg', naar: 'γ₁ + γ₂', snel: true, wat: 'zilver uit het poeder reageert mee' },
  { van: 'Sn (overschot tin in het poeder) + Hg', naar: 'γ₂', snel: true, wat: 'tin uit het poeder vormt de zwakke fase' },
  { van: 'γ + γ₁', naar: 'β₁ (Ag₅Hg₄, met wat Sn) + Sn', snel: false, wat: 'zeer traag, over jaren: veroudering van de vulling' },
]
export const BRON_AMALGAAM = 'Samenvatting H3, 3.6 De chemie van dentaal amalgaam (dia H3_s43–s47)'

export const BRON_NITI = 'Samenvatting H3, 3.7 Metalen in orthodontische toepassingen (dia H3_s51–s52)'

// ---------------- H5 ----------------

export type Kookpunt = { stof: string; T: number; interactie: 'London' | 'H-brug' | 'dipool'; M?: number; vorm?: string; bron: string }
const KP = 'H5 › 5.3 Vloeistoffen › Londondispersiekrachten / Waterstofbruggen (dia H5_s24, H5_s27)'
/** Kookpunten (°C). M = molaire massa (g/mol), uit het periodiek systeem afgerond (alleen voor de valkuil "grootste molecule kookt het hoogst"). */
export const KOOKPUNTEN: Kookpunt[] = [
  { stof: 'F₂', T: -188, interactie: 'London', M: 38, bron: KP },
  { stof: 'Cl₂', T: -35, interactie: 'London', M: 71, bron: KP },
  { stof: 'Br₂', T: 59, interactie: 'London', M: 160, bron: KP },
  { stof: 'I₂', T: 184, interactie: 'London', M: 254, bron: KP },
  { stof: 'He', T: -269, interactie: 'London', M: 4, bron: KP },
  { stof: 'Rn', T: -62, interactie: 'London', M: 222, bron: KP },
  { stof: 'propaan', T: -42, interactie: 'London', M: 44, bron: KP },
  { stof: 'hexaan', T: 69, interactie: 'London', M: 86, bron: KP },
  { stof: 'n-pentaan', T: 36.1, interactie: 'London', M: 72, vorm: 'lang', bron: KP },
  { stof: 'neopentaan', T: 9.5, interactie: 'London', M: 72, vorm: 'bolvormig', bron: KP },
  { stof: 'water', T: 100, interactie: 'H-brug', M: 18, bron: KP },
  { stof: 'ethanol', T: 78, interactie: 'H-brug', M: 46, bron: KP },
  { stof: 'diethylether', T: 34, interactie: 'dipool', M: 74, bron: KP },
]

/** Oplosbaarheid van alcoholen (mol per 1000 g solvent, 20 °C; ∞ = volledig mengbaar), H5 › Oplosbaarheid (dia H5_s34). */
export const ALCOHOLEN = [
  { naam: 'methanol', C: 1, water: Infinity, hexaan: 1.2 },
  { naam: 'ethanol', C: 2, water: Infinity, hexaan: Infinity },
  { naam: 'propanol', C: 3, water: Infinity, hexaan: Infinity },
  { naam: 'butanol', C: 4, water: 1.1, hexaan: Infinity },
  { naam: 'pentanol', C: 5, water: 0.3, hexaan: Infinity },
  { naam: 'hexanol', C: 6, water: 0.058, hexaan: Infinity },
]

/** Gaswet (H5 › 5.2): R in beide eenheden, molair volume. */
export const GAS = { R: 0.08206, RSI: 8.31451, Vm: 22.4, atmTorr: 760, atmPa: 101300, nul: 273.15 }
export const BRON_GAS = 'Samenvatting H5, 5.2 Gassen, "De algemene (ideale) gaswet" en "Gasmengsels: de wet van Dalton"'
