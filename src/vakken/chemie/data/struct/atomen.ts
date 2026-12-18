// Atoomdata (H1, H2, H4-kleur): ionstralen, roosterenergieën, configuratie-uitzonderingen, kleur en fluorescentie.
// Bron per record: bronnen/chemie/vragen/DATA_atomen.json. Numerieke ionisatie-energieën en elektronenaffiniteiten staan NIET in
// de bronnen (at-ie-ea-getallen): die worden alleen kwalitatief (trends en de twee dipjes) gebruikt.
import { ELEMENTEN, type Element } from './elementen'

export { ELEMENTEN, type Element }
export const ELEMENT: Record<string, Element> = Object.fromEntries(ELEMENTEN.map((e) => [e.sym, e]))

export const NAAM: Record<string, string> = {
  H: 'waterstof', He: 'helium', Li: 'lithium', Be: 'beryllium', B: 'boor', C: 'koolstof', N: 'stikstof', O: 'zuurstof', F: 'fluor', Ne: 'neon',
  Na: 'natrium', Mg: 'magnesium', Al: 'aluminium', Si: 'silicium', P: 'fosfor', S: 'zwavel', Cl: 'chloor', Ar: 'argon',
  K: 'kalium', Ca: 'calcium', Sc: 'scandium', Ti: 'titaan', V: 'vanadium', Cr: 'chroom', Mn: 'mangaan', Fe: 'ijzer', Co: 'kobalt', Ni: 'nikkel', Cu: 'koper', Zn: 'zink',
  Ga: 'gallium', Ge: 'germanium', As: 'arseen', Se: 'seleen', Br: 'broom', Kr: 'krypton', Rb: 'rubidium', Sr: 'strontium', Ag: 'zilver', Sn: 'tin', I: 'jood',
  Xe: 'xenon', Cs: 'cesium', Ba: 'barium', Au: 'goud', Hg: 'kwik', Pb: 'lood', Pt: 'platina', Pd: 'palladium', W: 'wolfraam', Sb: 'antimoon', Te: 'telluur', In: 'indium', Cd: 'cadmium',
}

export const BRON_PSE = 'formularium p. 9 (periodiek systeem); Samenvatting H1, "Periodieke eigenschappen"'

/** Trends (H1 › Samenvatting van de trends). */
export const TRENDS = {
  straal: { periode: 'daalt', groep: 'stijgt', bron: 'H1 › Atoomstraal en effectieve kernlading' },
  ie: { periode: 'stijgt (met dipjes)', groep: 'daalt', bron: 'H1 › Eerste ionisatie-energie' },
  ea: { periode: '|EA| stijgt (halogenen het meest negatief, edelgassen ≈ 0)', groep: '|EA| daalt', bron: 'H1 › Elektronenaffiniteit' },
  chi: { periode: 'stijgt', groep: 'daalt', bron: 'H1 › Elektronegativiteit' },
} as const

/** De twee dipjes in de eerste ionisatie-energie (dia H1_s57): I₁(B) < I₁(Be) en I₁(O) < I₁(N). */
export const IE_DIPJES: [string, string, string][] = [
  ['B', 'Be', 'B verliest zijn enige 2p-elektron; de volle 2s² van Be blijft'],
  ['O', 'N', 'O⁺ krijgt een halfvolle 2p³ (extra stabiel); bij O zitten twee elektronen in hetzelfde 2p-orbitaal'],
]

export type Ion = { ion: string; r: number; bron: string }
export const IONSTRALEN: Ion[] = [
  { ion: 'OH⁻', r: 153, bron: 'H2 › Tandglazuur als ionisch kristal (tabel)' },
  { ion: 'F⁻', r: 133, bron: 'H2 › Tandglazuur als ionisch kristal (tabel)' },
  { ion: 'Cl⁻', r: 181, bron: 'H2 › Tandglazuur als ionisch kristal (tabel)' },
  { ion: 'Fe²⁺', r: 78, bron: 'H2 › De grootte van ionen (tabel)' },
  { ion: 'Fe³⁺', r: 64.5, bron: 'H2 › De grootte van ionen (tabel)' },
]

export type Rooster = { zout: string; U: number; afgelezen?: boolean; kation: string; anion: string; bron: string }
const G = 'H2 › Waarvan hangt U af? · dia H2_s19 (afgelezen op de grafiek, ± 10 kJ/mol)'
const TXT = 'H2 › Van ionpaar naar rooster: de roosterenergie / Waarvan hangt U af?'
/** Roosterenergieën (kJ/mol). Tekstwaarden gaan voor de afgelezen grafiekwaarden (NaCl 786, NaF 923). */
export const ROOSTER: Rooster[] = [
  { zout: 'NaCl', U: 786, kation: 'Na⁺', anion: 'Cl⁻', bron: TXT },
  { zout: 'NaF', U: 923, kation: 'Na⁺', anion: 'F⁻', bron: TXT },
  { zout: 'MgO', U: 3795, kation: 'Mg²⁺', anion: 'O²⁻', bron: TXT },
  { zout: 'LiF', U: 1030, afgelezen: true, kation: 'Li⁺', anion: 'F⁻', bron: G },
  { zout: 'LiCl', U: 834, afgelezen: true, kation: 'Li⁺', anion: 'Cl⁻', bron: G },
  { zout: 'LiBr', U: 788, afgelezen: true, kation: 'Li⁺', anion: 'Br⁻', bron: G },
  { zout: 'LiI', U: 730, afgelezen: true, kation: 'Li⁺', anion: 'I⁻', bron: G },
  { zout: 'NaBr', U: 732, afgelezen: true, kation: 'Na⁺', anion: 'Br⁻', bron: G },
  { zout: 'NaI', U: 682, afgelezen: true, kation: 'Na⁺', anion: 'I⁻', bron: G },
  { zout: 'KF', U: 808, afgelezen: true, kation: 'K⁺', anion: 'F⁻', bron: G },
  { zout: 'KCl', U: 701, afgelezen: true, kation: 'K⁺', anion: 'Cl⁻', bron: G },
  { zout: 'KBr', U: 671, afgelezen: true, kation: 'K⁺', anion: 'Br⁻', bron: G },
  { zout: 'KI', U: 632, afgelezen: true, kation: 'K⁺', anion: 'I⁻', bron: G },
]

export type Uitzondering = { el: string; verwacht: string; werkelijk: string }
/** H1 › Uitzonderingen: halfvol en vol is extra stabiel (niet te reproduceren; wel de reden en Ag⁺/Au⁺). */
export const UITZONDERINGEN: Uitzondering[] = [
  { el: 'Cr', verwacht: '[Ar] 3d⁴ 4s²', werkelijk: '[Ar] 3d⁵ 4s¹' },
  { el: 'Cu', verwacht: '[Ar] 3d⁹ 4s²', werkelijk: '[Ar] 3d¹⁰ 4s¹' },
  { el: 'Ag', verwacht: '[Kr] 4d⁹ 5s²', werkelijk: '[Kr] 4d¹⁰ 5s¹' },
  { el: 'Au', verwacht: '[Xe] 4f¹⁴ 5d⁹ 6s²', werkelijk: '[Xe] 4f¹⁴ 5d¹⁰ 6s¹' },
]

/** Kleurencirkel (formularium p. 8; H4 › 4.6): complementaire paren. */
export const COMPLEMENTAIR: [string, string][] = [['geel', 'paars'], ['oranje', 'blauw'], ['rood', 'groen']]
export const complement = (k: string) => COMPLEMENTAIR.flatMap(([a, b]) => (a === k ? [b] : b === k ? [a] : []))[0]

export type Absorptie = { molecule: string; E?: number; lambda?: number; geabsorbeerd: string; waargenomen: string; reeks: 'aceen' | 'polyeen' | 'kleurstof'; bron: string }
const A57 = 'H4 › 4.6 Kleur › Principe: selectieve absorptie · dia H4_s57'
const A60 = 'H4 › 4.6 › Geconjugeerde dubbele bindingen · dia H4_s60'
const A61 = 'H4 › 4.6 › Geconjugeerde dubbele bindingen · dia H4_s61'
export const ABSORPTIE: Absorptie[] = [
  { molecule: 'naftaleen', E: 4.51, lambda: 275, geabsorbeerd: 'UV', waargenomen: 'kleurloos', reeks: 'aceen', bron: A57 },
  { molecule: 'antraceen', E: 3.31, lambda: 375, geabsorbeerd: 'UV', waargenomen: 'kleurloos', reeks: 'aceen', bron: A57 },
  { molecule: 'naftaceen', E: 2.61, lambda: 475, geabsorbeerd: 'blauw', waargenomen: 'oranje', reeks: 'aceen', bron: A57 },
  { molecule: 'pentaceen', E: 2.14, lambda: 580, geabsorbeerd: 'geel', waargenomen: 'paars', reeks: 'aceen', bron: A57 },
  { molecule: 'etheen', lambda: 171, geabsorbeerd: 'UV', waargenomen: 'kleurloos', reeks: 'polyeen', bron: A60 },
  { molecule: 'butadieen', lambda: 217, geabsorbeerd: 'UV', waargenomen: 'kleurloos', reeks: 'polyeen', bron: A60 },
  { molecule: 'hexatrieen', lambda: 258, geabsorbeerd: 'UV', waargenomen: 'kleurloos', reeks: 'polyeen', bron: A60 },
  { molecule: 'lycopeen', geabsorbeerd: 'groen', waargenomen: 'rood', reeks: 'kleurstof', bron: A61 },
  { molecule: 'β-caroteen', geabsorbeerd: 'blauw', waargenomen: 'oranje', reeks: 'kleurstof', bron: A61 },
  { molecule: 'chlorofyl', geabsorbeerd: 'rood', waargenomen: 'groen', reeks: 'kleurstof', bron: A61 },
]
/** aantal ringen (acenen) of dubbele bindingen (polyenen): de lengte van het geconjugeerde systeem */
export const CONJUGATIE: Record<string, number> = { naftaleen: 2, antraceen: 3, naftaceen: 4, pentaceen: 5, etheen: 1, butadieen: 2, hexatrieen: 3 }

export const FLUORESCENTIE = {
  protoporfyrine: { excitatie: 406, emissie: 633, kleur: 'rood', waar: ['tandsteen', 'cariës', 'tandplak'], bron: 'H4 › 4.9 Diagnostiek op basis van fluorescentie · dia H4_s77, H4_s79' },
  hydroxyapatiet: { excitatie: 'UVA en blauw', emissie: 'blauwachtig groen en geel', oorsprong: 'defecten in het ionrooster', bron: 'H4 › 4.9 Diagnostiek op basis van fluorescentie · dia H4_s77' },
}

/** Jablonski-processen 1–8 (H4 › 4.8 Het Jablonski-diagram, dia H4_s68–s69). */
export const JABLONSKI: { nr: number; naam: string; van: string; naar: string; licht: boolean; uitleg: string }[] = [
  { nr: 1, naam: 'absorptie', van: 'S₀', naar: 'S₁', licht: true, uitleg: 'een foton wordt opgenomen; het molecule komt meestal in een hoger trillingsniveau van S₁' },
  { nr: 2, naam: 'vibrationele relaxatie', van: 'S₁ (hoog)', naar: 'S₁ (laagste)', licht: false, uitleg: 'trillingsenergie gaat als warmte naar de omgeving' },
  { nr: 3, naam: 'fluorescentie', van: 'S₁', naar: 'S₀', licht: true, uitleg: 'vanuit het laagste S₁-niveau in één stap terug, met uitzending van licht, nagenoeg instantaan' },
  { nr: 4, naam: 'interne conversie', van: 'S₁', naar: 'S₀', licht: false, uitleg: 'energie in kleine stapjes kwijt als warmte, zonder licht' },
  { nr: 5, naam: 'intersysteemkruising', van: 'S₁', naar: 'T₁', licht: false, uitleg: 'de spin van het aangeslagen elektron klapt om' },
  { nr: 6, naam: 'vibrationele relaxatie in T₁', van: 'T₁ (hoog)', naar: 'T₁ (laagste)', licht: false, uitleg: 'trillingsenergie gaat als warmte weg' },
  { nr: 7, naam: 'fosforescentie', van: 'T₁', naar: 'S₀', licht: true, uitleg: 'terug naar S₀ met licht; de spin moet opnieuw omklappen, dus traag' },
  { nr: 8, naam: 'intersysteemkruising terug + interne conversie', van: 'T₁', naar: 'S₀', licht: false, uitleg: 'zonder licht terug naar de grondtoestand' },
]

/** Constanten (formularium p. 7) en de omrekening λ[nm] = 1240 / E[eV] (formularium p. 8). */
export const CONST = { h: 6.626e-34, c: 3e8, e: 1.602e-19, NA: 6.022e23 }
