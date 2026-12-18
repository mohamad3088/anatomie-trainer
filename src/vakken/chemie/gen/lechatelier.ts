// Le Châtelier-simulator (H6, H7, H8). Een reactie heeft een aantal mol gas of opgeloste deeltjes links en rechts,
// een teken van ΔH (of geen gekend) en fasen (vaste stof en solvent tellen niet mee). Een verstoring geeft in code
// de richting (rechts/links/geen) en of K verandert (alleen de temperatuur). Vragen: "verandert K?", "welke
// richting?" (samen met K) en "welke ingreep verhoogt de opbrengst NIET?".
// Bron van de regels: H6 › 6.6 (Le Châtelier; alleen T verandert K; druk en verdunnen: kant met de meeste/minste
// deeltjes; katalysator verandert het evenwicht niet), H6 › 6.5 (vaste stof en solvent niet in K).
import type { Rng } from '../../../lib/questions'
import type { ChemHoofdstuk, Opgave, Optie } from '../types'
import { geheel, kies, neem, redeneringen, rubriek, wet, type Generator } from './basis'

type Richting = 'rechts' | 'links' | 'geen'
type KEffect = 'stijgt' | 'daalt' | 'nee'
export type Verstoring = {
  sleutel: string
  /** "Je verhoogt de temperatuur." */
  tekst: string
  richting: Richting
  k: KEffect
  /** waarom (één zin, het principe toegepast) */
  waarom: string
  /** soort: t (temperatuur), p (druk), c (concentratie/verdunnen), kat, vast */
  soort: 't' | 'p' | 'c' | 'kat' | 'vast'
}
export type Reactie = {
  sleutel: string
  hoofdstuk: ChemHoofdstuk
  sectie: string
  bron: string
  /** situatie in de stam */
  context: string
  vergelijking: string
  /** wat "naar rechts" concreet betekent */
  rechtsBetekent: string
  linksBetekent: string
  gasL?: number
  gasR?: number
  dH?: 'exo' | 'endo'
  dHtekst?: string
  verstoringen: Verstoring[]
  /** product waarvan de opbrengst telt (voor "welke ingreep NIET") */
  opbrengst?: string
}

// ---------- algemene verstoringen ----------
function temperatuur(r: Omit<Reactie, 'verstoringen'>, omhoog: boolean): Verstoring | null {
  if (!r.dH) return null
  const endoRechts = r.dH === 'endo'
  const rechts = omhoog === endoRechts
  return {
    sleutel: omhoog ? 'T+' : 'T-',
    tekst: omhoog ? 'Je verhoogt de temperatuur.' : 'Je verlaagt de temperatuur.',
    richting: rechts ? 'rechts' : 'links',
    k: rechts ? 'stijgt' : 'daalt',
    waarom: `De heenreactie is ${r.dH === 'endo' ? 'endotherm' : 'exotherm'}; ${omhoog ? 'opwarmen' : 'afkoelen'} bevordert de ${omhoog ? 'endotherme' : 'exotherme'} richting, dus naar ${rechts ? 'rechts' : 'links'}. De temperatuur is het enige dat K zelf verandert: K ${rechts ? 'stijgt' : 'daalt'}.`,
    soort: 't',
  }
}
function druk(r: Omit<Reactie, 'verstoringen'>, omhoog: boolean): Verstoring | null {
  if (r.gasL === undefined || r.gasR === undefined) return null
  const richting: Richting = r.gasL === r.gasR ? 'geen' : (r.gasR < r.gasL) === omhoog ? 'rechts' : 'links'
  return {
    sleutel: omhoog ? 'p+' : 'p-',
    tekst: omhoog ? 'Je verhoogt de totale druk door het vat samen te drukken.' : 'Je verlaagt de totale druk door het volume te vergroten.',
    richting,
    k: 'nee',
    waarom: r.gasL === r.gasR
      ? `Links en rechts staan evenveel mol gas (${r.gasL}): de druk heeft geen invloed op de ligging. K verandert niet (alleen T verandert K).`
      : `${omhoog ? 'Drukverhoging bevordert de kant met het minste' : 'Drukverlaging bevordert de kant met het meeste'} aantal mol gas (links ${r.gasL}, rechts ${r.gasR}; vaste stoffen tellen niet), dus naar ${richting}. K blijft gelijk: alleen de ligging verandert.`,
    soort: 'p',
  }
}
const katalysator: Verstoring = {
  sleutel: 'kat',
  tekst: 'Je voegt een katalysator toe.',
  richting: 'geen',
  k: 'nee',
  waarom: 'Een katalysator biedt een ander reactiepad met een lagere activeringsenergie: het evenwicht wordt sneller bereikt, maar de ligging en K veranderen niet.',
  soort: 'kat',
}
const conc = (sleutel: string, tekst: string, richting: Richting, waarom: string): Verstoring => ({ sleutel, tekst, richting, k: 'nee', waarom: `${waarom} K verandert niet: alleen de temperatuur verandert K.`, soort: 'c' })
const vast = (sleutel: string, tekst: string, waarom: string): Verstoring => ({ sleutel, tekst, richting: 'geen', k: 'nee', waarom, soort: 'vast' })

function maakReactie(r: Omit<Reactie, 'verstoringen'>, eigen: Verstoring[], metKat = true): Reactie {
  const alg = [temperatuur(r, true), temperatuur(r, false), druk(r, true), druk(r, false)].filter((x): x is Verstoring => !!x)
  return { ...r, verstoringen: [...alg, ...eigen, ...(metKat ? [katalysator] : [])] }
}

// ---------- reacties uit de cursus ----------
const H6_66 = 'ch6-6-6-chemische-evenwichten'
const BRON_66 = 'H6 › 6.6 Chemische evenwichten beïnvloeden (Le Châtelier; alleen T verandert K) · dia H6_s40–s41'

export const HABER = maakReactie(
  {
    sleutel: 'haber', hoofdstuk: 'CH6', sectie: 'ch6-6-7-synthese-ammoniak', bron: 'H6 › 6.7 De synthese van ammoniak (Haber-Bosch) · dia H6_s48–s51',
    context: 'Bij het Haber-Bosch-proces wordt ammoniak gemaakt uit stikstof en waterstof (alles gasvormig, ΔH° = −106,7 kJ/mol).',
    vergelijking: 'N₂(g) + 3 H₂(g) ⇌ 2 NH₃(g)', rechtsBetekent: 'meer NH₃', linksBetekent: 'minder NH₃', gasL: 4, gasR: 2, dH: 'exo', dHtekst: 'ΔH° = −106,7 kJ/mol', opbrengst: 'NH₃',
  },
  [
    conc('nh3-weg', 'NH₃ wordt weggenomen door het te laten condenseren (bij −25 °C).', 'rechts', 'Product wegnemen maakt de teller van K kleiner; het systeem maakt nieuw NH₃ aan uit N₂ en H₂.'),
    conc('n2-erbij', 'Je voert extra N₂ toe.', 'rechts', 'Een reagens toevoegen maakt de noemer van K groter; er wordt meer product gevormd.'),
    conc('nh3-erbij', 'Je voegt NH₃ toe aan het evenwichtsmengsel.', 'links', 'Product toevoegen stimuleert de terugreactie.'),
  ],
)

const autoprotolyse = maakReactie(
  {
    sleutel: 'water', hoofdstuk: 'CH7', sectie: 'ch7-7-2-zuurtegraad-waterige', bron: 'H7 › 7.2 De zuurtegraad in waterige oplossingen › Invloed van de temperatuur',
    context: 'De autoprotolyse van water is endotherm (ΔH° = 51 kJ/mol). Water is het solvent en staat niet in K_w.',
    vergelijking: '2 H₂O(l) ⇌ H₃O⁺ + OH⁻', rechtsBetekent: 'meer H₃O⁺ en OH⁻', linksBetekent: 'minder H₃O⁺ en OH⁻', dH: 'endo', dHtekst: 'ΔH° = +51 kJ/mol',
  },
  [
    conc('hcl', 'Je voegt een beetje HCl toe (H₃O⁺ erbij).', 'links', 'Extra H₃O⁺ (product) duwt de autoprotolyse terug: [OH⁻] daalt, het product [H₃O⁺][OH⁻] blijft K_w.'),
    conc('naoh', 'Je voegt een beetje NaOH toe (OH⁻ erbij).', 'links', 'Extra OH⁻ (product) duwt de autoprotolyse terug: [H₃O⁺] daalt, het product blijft K_w.'),
  ],
  false,
)

const bicarbonaat = maakReactie(
  {
    sleutel: 'co2', hoofdstuk: 'CH7', sectie: 'ch7-7-9-buffers', bron: 'H7 › 7.9 Buffers › Buffers in biologische context; H8 › 8.6 Dentale erosie › De herstellende werking van speeksel',
    context: 'Bloed en speeksel bevatten bicarbonaat. Zuur wordt via koolzuur als CO₂ afgevoerd (CO₂ is het zuuranhydride van H₂CO₃).',
    vergelijking: 'H₃O⁺ + HCO₃⁻ ⇌ H₂CO₃ + H₂O ⇌ 2 H₂O + CO₂(g)', rechtsBetekent: 'zuur weggevangen, meer CO₂', linksBetekent: 'meer H₃O⁺ (zuurder)',
  },
  [
    conc('co2-uit', 'Het CO₂ wordt uitgeademd (of ontsnapt uit de mond).', 'rechts', 'CO₂ (product) verdwijnt: de hele cascade wordt naar rechts getrokken en H₃O⁺ wordt verbruikt, de pH stijgt.'),
    conc('melkzuur', 'Bij inspanning komt er melkzuur (H₃O⁺) bij.', 'rechts', 'Extra H₃O⁺ (reagens) reageert met bicarbonaat tot H₂CO₃ en verder tot CO₂ en water.'),
    conc('zure-drank', 'Na een zure frisdrank komt er H₃O⁺ in het speeksel.', 'rechts', 'Extra H₃O⁺ (reagens) wordt door bicarbonaat weggevangen en als CO₂ afgevoerd.'),
    conc('co2-vast', 'Het CO₂ kan niet weg (je houdt je adem in) en stapelt zich op.', 'links', 'Meer CO₂ (product) stimuleert de terugreactie: er ontstaat weer H₃O⁺, de pH daalt.'),
  ],
  false,
)

const fosfaat = maakReactie(
  {
    sleutel: 'fosfaat', hoofdstuk: 'CH8', sectie: 'ch8-8-6-dentale-erosie', bron: 'H8 › 8.6 Dentale erosie › De herstellende werking van speeksel; H6 › 6.6 (verdunnen)',
    context: 'Speeksel bevat ongeveer 5·10⁻³ mol/L fosfaat, dat buffert rond pK_a2 = 7,2.',
    vergelijking: 'H₂PO₄⁻ + H₂O ⇌ HPO₄²⁻ + H₃O⁺', rechtsBetekent: 'meer HPO₄²⁻ en H₃O⁺', linksBetekent: 'meer H₂PO₄⁻',
  },
  [
    conc('zuur', 'Er komt zuur (H₃O⁺) in de mond.', 'links', 'Extra H₃O⁺ (product) wordt opgevangen door HPO₄²⁻, dat H₂PO₄⁻ wordt: zo buffert fosfaat.'),
    conc('base', 'Er komt OH⁻ bij (bv. uit een basische tandpasta).', 'rechts', 'OH⁻ neemt H₃O⁺ (product) weg; H₂PO₄⁻ geeft nieuwe protonen af.'),
    conc('verdun', 'Het speeksel wordt verdund met water.', 'rechts', 'Verdunnen bevordert de kant met de meeste opgeloste deeltjes (links 1, rechts 2; water telt als solvent niet).'),
  ],
  false,
)

const azijnzuur = maakReactie(
  {
    sleutel: 'azijn', hoofdstuk: 'CH7', sectie: 'ch7-7-9-buffers', bron: 'H7 › 7.9 Buffers › Buffermechanisme; H6 › 6.6 Invloed van de concentratie (verdunnen)',
    context: 'Azijnzuur is een zwak zuur (K_a = 1,8·10⁻⁵) dat gedeeltelijk dissocieert in water.',
    vergelijking: 'CH₃COOH + H₂O ⇌ CH₃COO⁻ + H₃O⁺', rechtsBetekent: 'meer gedissocieerd', linksBetekent: 'minder gedissocieerd',
  },
  [
    conc('verdun', 'Je verdunt de oplossing tien keer met water.', 'rechts', 'Verdunnen bevordert de kant met de meeste opgeloste deeltjes (links 1, rechts 2): de dissociatiegraad stijgt.'),
    conc('acetaat', 'Je lost natriumacetaat op in de oplossing.', 'links', 'Acetaat is een product: het gemeenschappelijke ion duwt de dissociatie terug.'),
    conc('naoh', 'Je voegt een beetje NaOH toe.', 'rechts', 'OH⁻ neemt H₃O⁺ (product) weg: er dissocieert meer azijnzuur (neutralisatie).'),
    conc('hcl', 'Je voegt een beetje HCl toe.', 'links', 'Extra H₃O⁺ (product) duwt de dissociatie terug.'),
  ],
  false,
)

const methylrood = maakReactie(
  {
    sleutel: 'indicator', hoofdstuk: 'CH7', sectie: 'ch7-7-12-indicatoren', bron: 'H7 › 7.12 Indicatoren › Methylrood · dia H7_s79',
    context: 'Methylrood (pK_In = 5,1) is een zwak zuur: de geprotoneerde vorm HIn is rood, de gedissocieerde vorm In⁻ geel.',
    vergelijking: 'HIn (rood) + H₂O ⇌ In⁻ (geel) + H₃O⁺', rechtsBetekent: 'meer geel', linksBetekent: 'meer rood',
  },
  [
    conc('zuur', 'Je druppelt zuur bij de oplossing.', 'links', 'Een overmaat H₃O⁺ (product) dwingt de indicator in de geprotoneerde, rode vorm.'),
    conc('base', 'Je druppelt NaOH bij de oplossing.', 'rechts', 'OH⁻ neemt H₃O⁺ weg: de indicator gaat naar de gedissocieerde, gele vorm.'),
  ],
  false,
)

const agcl = maakReactie(
  {
    sleutel: 'agcl', hoofdstuk: 'CH8', sectie: 'ch8-8-4-neerslagvorming', bron: 'H8 › 8.4 Neerslagvorming › Effect van een gemeenschappelijk ion; 8.5 Complexatiereacties (Z2 J25)',
    context: 'Een verzadigde oplossing van zilverchloride staat in evenwicht met vast AgCl op de bodem (K_S = 1,6·10⁻¹⁰).',
    vergelijking: 'AgCl(s) ⇌ Ag⁺ + Cl⁻', rechtsBetekent: 'meer AgCl lost op', linksBetekent: 'meer AgCl slaat neer',
  },
  [
    conc('nacl', 'Je lost er NaCl in op.', 'links', 'Cl⁻ is een gemeenschappelijk ion: het ionenproduct wordt groter dan K_S en er slaat AgCl neer (de oplosbaarheid daalt).'),
    conc('hcl', 'Je voegt HCl toe tot pH 1.', 'links', 'HCl brengt Cl⁻ in (gemeenschappelijk ion); H₃O⁺ zelf doet niets met Ag⁺ of Cl⁻ (Cl⁻ is geen base). Er slaat AgCl neer.'),
    conc('kcn', 'Je voegt KCN toe (CN⁻ vormt het oplosbare complex Ag(CN)₂⁻).', 'rechts', 'De complexvormer haalt vrij Ag⁺ weg: om K_S te herstellen lost er meer AgCl op.'),
    conc('hno3', 'Je voegt HNO₃ toe tot pH 1.', 'geen', 'H₃O⁺ en NO₃⁻ reageren niet met Ag⁺ of Cl⁻ (NO₃⁻ en Cl⁻ zijn geen basen): het ionenproduct blijft gelijk.'),
    vast('agcl-erbij', 'Je strooit nog wat vast AgCl in de verzadigde oplossing.', 'Een vaste stof staat niet in K_S (zuivere fase): de concentraties en de ligging veranderen niet, het extra AgCl blijft op de bodem liggen.'),
  ],
  false,
)

const caf2 = maakReactie(
  {
    sleutel: 'caf2', hoofdstuk: 'CH8', sectie: 'ch8-8-4-neerslagvorming', bron: 'H8 › 8.4 Neerslagvorming › Maximale oplosbaarheid (CaF₂); 8.6 Dentale erosie › Het positieve effect van fluoride',
    context: 'Uit fluoride uit tandpasta kan aan het tandoppervlak calciumfluoride ontstaan (K_S = 4,0·10⁻¹¹). F⁻ is een zwakke base (HF is een zwak zuur).',
    vergelijking: 'CaF₂(s) ⇌ Ca²⁺ + 2 F⁻', rechtsBetekent: 'meer CaF₂ lost op', linksBetekent: 'meer CaF₂ slaat neer',
  },
  [
    conc('naf', 'Er komt extra NaF bij (fluoridetandpasta).', 'links', 'F⁻ is een gemeenschappelijk ion: er slaat CaF₂ neer.'),
    conc('ca', 'Er komt extra Ca²⁺ bij (calcium uit speeksel).', 'links', 'Ca²⁺ is een gemeenschappelijk ion: er slaat CaF₂ neer.'),
    conc('zuur', 'Er komt zuur (H₃O⁺) bij.', 'rechts', 'F⁻ is een zwakke base en reageert met H₃O⁺ tot HF: F⁻ verdwijnt, dus lost er meer CaF₂ op.'),
    conc('citroen', 'Er komt citroenzuur bij, dat Ca²⁺ complexeert.', 'rechts', 'Complexvorming haalt vrij Ca²⁺ weg: er lost meer CaF₂ op.'),
    vast('caf2-erbij', 'Er komt nog wat vast CaF₂ bij.', 'Een vaste stof staat niet in K_S: de ligging verandert niet.'),
  ],
  false,
)

const hap = maakReactie(
  {
    sleutel: 'hap', hoofdstuk: 'CH8', sectie: 'ch8-8-6-dentale-erosie', bron: 'H8 › 8.6 Dentale erosie › De erosie van hydroxyapatiet; De complexatie van Ca²⁺ · dia H8_s21, H8_s27',
    context: 'Tandglazuur bestaat vooral uit hydroxyapatiet (HAP, K_S = 10⁻⁵⁸·⁴).',
    vergelijking: 'Ca₅(PO₄)₃OH(s) ⇌ 5 Ca²⁺ + 3 PO₄³⁻ + OH⁻', rechtsBetekent: 'demineralisatie, erosie', linksBetekent: 'remineralisatie',
  },
  [
    conc('cola', 'Je drinkt cola (pH ≈ 2,7).', 'rechts', 'H₃O⁺ neemt OH⁻ weg (tot water) en protoneert PO₄³⁻: de ionen verdwijnen, er lost meer HAP op.'),
    conc('citroen', 'Je drinkt een dorstlesser met citroenzuur.', 'rechts', 'Citroenzuur verlaagt de pH én complexeert Ca²⁺: beide halen ionen weg, er lost meer HAP op.'),
    conc('speeksel', 'Speeksel levert Ca²⁺ en fosfaat aan bij een neutrale pH.', 'links', 'Meer Ca²⁺ en PO₄³⁻ (producten) duwen het evenwicht naar het vaste HAP: remineralisatie.'),
    vast('hap-erbij', 'Je voegt fijn HAP-poeder toe aan de oplossing.', 'Een vaste stof staat niet in K_S: de ligging verandert niet.'),
  ],
  false,
)

const REACTIES_H7 = [autoprotolyse, bicarbonaat, azijnzuur, methylrood]
const REACTIES_H8 = [agcl, caf2, hap, fosfaat]

// ---------- abstracte gasreacties (H6): het aantal mol gas en het teken van ΔH zijn opgavegegevens ----------
function abstract(rng: Rng): Reactie {
  const a = geheel(1, 3, rng)
  const b = geheel(1, 2, rng)
  const c = geheel(1, 4, rng)
  const vastLinks = rng() < 0.3
  const vastRechts = !vastLinks && rng() < 0.3
  const exo = rng() < 0.5
  const dHgetal = geheel(2, 20, rng) * 10
  const co = (n: number) => (n === 1 ? '' : `${n} `)
  const links = vastLinks ? `${co(a)}A(g) + ${co(b)}B(s)` : `${co(a)}A(g) + ${co(b)}B(g)`
  const rechts = vastRechts ? `${co(c)}C(g) + D(s)` : `${co(c)}C(g)`
  const gasL = vastLinks ? a : a + b
  const gasR = c
  return maakReactie(
    {
      sleutel: `abs-${a}${b}${c}${vastLinks ? 'sL' : vastRechts ? 'sR' : ''}${exo ? 'x' : 'n'}${dHgetal}`,
      hoofdstuk: 'CH6', sectie: H6_66, bron: BRON_66,
      context: `In een gesloten vat stelt zich een evenwicht in (ΔH° = ${exo ? '−' : '+'}${dHgetal} kJ/mol).`,
      vergelijking: `${links} ⇌ ${rechts}`, rechtsBetekent: 'meer C', linksBetekent: 'minder C', gasL, gasR, dH: exo ? 'exo' : 'endo', dHtekst: `ΔH° = ${exo ? '−' : '+'}${dHgetal} kJ/mol`, opbrengst: 'C',
    },
    [
      conc('a-erbij', 'Je voert extra gas A toe.', 'rechts', 'Een reagens toevoegen maakt de noemer van K groter: er wordt meer product gevormd.'),
      conc('c-weg', 'Je neemt continu gas C weg.', 'rechts', 'Product wegnemen maakt de teller kleiner: er wordt meer product gevormd.'),
      conc('c-erbij', 'Je voegt extra gas C toe.', 'links', 'Product toevoegen stimuleert de terugreactie.'),
      ...(vastLinks ? [vast('b-erbij', 'Je voegt extra vaste stof B toe.', 'Een vaste stof staat niet in K: zolang er vaste B is, verandert de ligging niet.')] : []),
      ...(vastRechts ? [vast('d-erbij', 'Je voegt extra vaste stof D toe.', 'Een vaste stof staat niet in K: de ligging verandert niet.')] : []),
    ],
  )
}

// ---------- opgaven ----------
const RICHTING_TEKST: Record<Richting, string> = { rechts: 'naar rechts', links: 'naar links', geen: 'niet' }
const combinatie = (r: Reactie, richting: Richting, k: KEffect) =>
  `${richting === 'geen' ? 'De ligging verandert niet' : `Het evenwicht verschuift ${RICHTING_TEKST[richting]} (${richting === 'rechts' ? r.rechtsBetekent : r.linksBetekent})`}; K ${k === 'nee' ? 'blijft gelijk' : k}`

function misRichting(v: Verstoring): string {
  if (v.soort === 'kat') return 'katalysator-verschuift'
  if (v.soort === 'vast') return 'vaste-stof-in-k'
  if (v.soort === 'c' && v.sleutel === 'verdun') return 'verdunning-geen-effect'
  return 'lechatelier-richting-omgekeerd'
}
function misK(v: Verstoring): string {
  if (v.soort === 't') return 't-verandert-k-niet'
  if (v.soort === 'p') return 'druk-verandert-k'
  if (v.soort === 'kat') return 'katalysator-verschuift'
  return 'concentratie-verandert-k'
}

const tegen = (x: Richting): Richting => (x === 'rechts' ? 'links' : x === 'links' ? 'rechts' : 'rechts')

/** Richting én K in één vraag. */
export function richtingVraag(r: Reactie, v: Verstoring, _rng: Rng): Opgave {
  const kFout: KEffect = v.k === 'nee' ? (v.richting === 'links' ? 'daalt' : 'stijgt') : 'nee'
  const combis: { richting: Richting; k: KEffect; mis?: string; waarom: string }[] = [
    { richting: v.richting, k: v.k, waarom: v.waarom },
    { richting: tegen(v.richting), k: v.k, mis: misRichting(v), waarom: `Verkeerde richting. ${v.waarom}` },
    { richting: v.richting, k: kFout, mis: misK(v), waarom: v.k === 'nee' ? 'K verandert niet: alleen de temperatuur verandert K; de verstoring verandert alleen de ligging.' : 'De temperatuur verandert K wel: dat is de enige verstoring die K zelf verandert.' },
    v.richting === 'geen'
      ? { richting: 'links', k: 'nee', mis: misRichting(v), waarom: v.waarom }
      : { richting: 'geen', k: 'nee', mis: v.soort === 't' ? 't-verandert-k-niet' : v.sleutel === 'verdun' ? 'verdunning-geen-effect' : 'verstoring-zonder-effect', waarom: `Er is wel een verschuiving: ${v.waarom}` },
  ]
  const opties: Optie[] = combis.map((c, i) => ({ tekst: combinatie(r, c.richting, c.k), juist: i === 0, waarom: c.waarom, misvatting: i === 0 ? undefined : c.mis }))
  const principe = v.soort === 't' ? 'Opwarmen bevordert de endotherme richting, afkoelen de exotherme; alleen T verandert K.'
    : v.soort === 'p' ? 'Drukverhoging bevordert de kant met het minste aantal mol gas (vaste stof en solvent tellen niet); K verandert niet.'
      : v.soort === 'kat' ? 'Een katalysator verlaagt de activeringsenergie: sneller evenwicht, zelfde ligging en K.'
        : v.soort === 'vast' ? 'Een vaste stof (zuivere fase) staat niet in K: meer of minder vaste stof verandert de ligging niet.'
          : 'Le Châtelier: het systeem werkt een concentratieverandering tegen; K verandert niet.'
  const besluit = combinatie(r, v.richting, v.k) + '.'
  return {
    variant: `${r.sleutel}|${v.sleutel}|rk`,
    hoofdstuk: r.hoofdstuk,
    sectie: r.sectie,
    vaardigheid: 'lechatelier',
    moeilijkheid: v.soort === 'vast' || v.soort === 'kat' ? 1 : 2,
    klassieker: true,
    stam: `${r.context} Evenwicht: ${r.vergelijking}. ${v.tekst} Wat gebeurt er met de ligging van het evenwicht en met K?`,
    opties,
    stappen: [
      `Evenwicht: ${r.vergelijking}${r.dHtekst ? ` (${r.dHtekst})` : ''}${r.gasL !== undefined ? `; mol gas links ${r.gasL}, rechts ${r.gasR}` : ''}.`,
      `Principe: ${principe}`,
      `Toepassing: ${v.waarom}`,
      `Besluit: ${besluit}`,
    ],
    redeneringen: redeneringen(
      `${principe} Hier: ${v.waarom}`,
      v.richting === 'geen'
        ? { tekst: `${besluit.replace(/\.$/, '')}, want de verstoring is te klein om iets te merken.`, waarom: 'Juist besluit, verkeerde reden: het gaat om het principe, niet om de grootte van de verstoring.' }
        : v.soort === 'p'
          ? { tekst: `${besluit.replace(/\.$/, '')}, want bij een hogere druk botsen de deeltjes vaker en verloopt de reactie sneller.`, waarom: 'Juist besluit, foute reden: snelheid zegt niets over de ligging; het gaat om het aantal mol gas links en rechts.' }
          : v.richting === 'rechts'
            ? { tekst: `${besluit.replace(/\.$/, '')}, want het evenwicht verschuift altijd naar de kant van de producten als je iets verandert.`, waarom: 'Juist besluit om de verkeerde reden: Le Châtelier werkt de verstoring tegen, dat kan ook naar de reagentia zijn.' }
            : { tekst: `${besluit.replace(/\.$/, '')}, want een verstoring maakt het systeem altijd minder stabiel en dan valt het terug naar de reagentia.`, waarom: 'Juist besluit om de verkeerde reden: Le Châtelier werkt de verstoring tegen; bij een andere verstoring kan het net naar de producten zijn.' },
      { tekst: `${principe} Dus: ${combinatie(r, tegen(v.richting), v.k)}.`, waarom: 'Het principe klopt, maar de richting is omgedraaid in de laatste stap.' },
      v.k === 'nee'
        ? { tekst: `Elke verstoring verandert K; het nieuwe evenwicht heeft dus een ${v.richting === 'links' ? 'kleinere' : 'grotere'} K.`, waarom: 'Verwisseld principe: alleen de temperatuur verandert K, concentratie, druk of een katalysator niet.' }
        : { tekst: `K hangt alleen af van de concentraties; een temperatuurverandering verschuift de ligging maar K blijft gelijk.`, waarom: 'Verwisseld principe: net de temperatuur is het enige dat K verandert.' },
    ),
    rubriek: rubriek(v.soort === 't' ? 'Teken van ΔH benoemd (endo/exotherm)' : v.soort === 'p' ? 'Mol gas links en rechts geteld (vaste stof telt niet)' : 'Welke stof verandert er (reagens of product)', 'Richting volgens Le Châtelier verantwoord', 'K: alleen T verandert K'),
    modelantwoord: `${principe} ${v.waarom}`,
    bron: r.bron,
    figuur: { soort: 'evenwicht', data: { vergelijking: r.vergelijking, gasL: r.gasL, gasR: r.gasR, dH: r.dH ?? null }, alt: `Evenwicht ${r.vergelijking}` },
    vasteVolgorde: false,
  }
}

/** Alleen "wat gebeurt er met K?" */
export function kVraag(r: Reactie, v: Verstoring): Opgave {
  const teksten: Record<string, string> = { stijgt: 'K stijgt', daalt: 'K daalt', nee: 'K blijft gelijk', tijdelijk: 'K verandert tijdelijk en keert terug zodra het nieuwe evenwicht bereikt is' }
  const juist = v.k
  const opties: Optie[] = (['stijgt', 'daalt', 'nee', 'tijdelijk'] as const).map((k) => ({
    tekst: teksten[k],
    juist: k === juist,
    waarom: k === juist ? v.waarom : k === 'tijdelijk' ? 'K is een constante bij een gegeven temperatuur; alleen de concentraties passen zich aan.' : juist === 'nee' ? 'Alleen de temperatuur verandert K.' : k === 'nee' ? 'De temperatuur verandert K wel.' : `Verkeerde richting: ${v.waarom}`,
    misvatting: k === juist ? undefined : k === 'tijdelijk' ? 'k-legt-concentraties-vast' : juist === 'nee' ? misK(v) : k === 'nee' ? 't-verandert-k-niet' : 'lechatelier-richting-omgekeerd',
  }))
  return {
    variant: `${r.sleutel}|${v.sleutel}|k`,
    hoofdstuk: r.hoofdstuk,
    sectie: r.sectie,
    vaardigheid: 'lechatelier',
    moeilijkheid: 1,
    klassieker: true,
    stam: `${r.context} Evenwicht: ${r.vergelijking}. ${v.tekst} Wat gebeurt er met de evenwichtsconstante K?`,
    opties,
    vasteVolgorde: true,
    stappen: [
      'K hangt alleen van de temperatuur af (K = e^(−ΔG°/RT)).',
      v.soort === 't' ? `De heenreactie is ${r.dH === 'endo' ? 'endotherm' : 'exotherm'}: opwarmen bevordert de endotherme richting.` : 'Deze verstoring verandert de temperatuur niet: alleen de ligging kan veranderen.',
      `Besluit: ${teksten[juist]}.`,
    ],
    redeneringen: redeneringen(
      v.soort === 't' ? `Alleen T verandert K; de heenreactie is ${r.dH === 'endo' ? 'endotherm' : 'exotherm'}, dus ${teksten[juist]}.` : `Alleen de temperatuur verandert K; deze verstoring verschuift hoogstens de ligging, dus K blijft gelijk.`,
      v.soort === 't'
        ? { tekst: `${teksten[juist]}, want bij een ${v.sleutel === 'T+' ? 'hogere' : 'lagere'} temperatuur gaan reacties ${v.sleutel === 'T+' ? 'sneller' : 'trager'}.`, waarom: 'Snelheid zegt niets over K: het teken van ΔH beslist.' }
        : { tekst: 'K blijft gelijk, want de verstoring is maar klein.', waarom: 'Ook een grote verstoring van druk of concentratie laat K ongemoeid: het gaat om het principe.' },
      v.soort === 't'
        ? { tekst: `De heenreactie is ${r.dH === 'endo' ? 'endotherm' : 'exotherm'} en ${v.sleutel === 'T+' ? 'opwarmen' : 'afkoelen'} bevordert de ${v.sleutel === 'T+' ? 'endotherme' : 'exotherme'} richting, dus ${teksten[juist === 'stijgt' ? 'daalt' : 'stijgt']}.`, waarom: 'De redenering klopt tot het besluit: de bevoordeelde richting is de heenreactie, dus K verandert in de andere zin.' }
        : { tekst: `Alleen de temperatuur verandert K, maar ${v.richting === 'geen' ? 'de verstoring' : `de verschuiving naar ${v.richting}`} verandert K ook een beetje.`, waarom: 'Tegenstrijdig besluit: als alleen T K verandert, blijft K hier gelijk.' },
      { tekst: v.soort === 't' ? 'K hangt alleen van de concentraties af; temperatuur verandert alleen de snelheid.' : 'Druk en concentratie veranderen K, temperatuur alleen de ligging.', waarom: 'Verwisseld principe: de temperatuur verandert K, concentratie en druk niet.' },
    ),
    rubriek: rubriek('Alleen T verandert K', v.soort === 't' ? 'Teken van ΔH gebruikt voor de zin' : 'Deze verstoring verandert T niet'),
    modelantwoord: `${v.waarom}`,
    bron: r.bron,
  }
}

/** "Welke ingreep verhoogt de opbrengst NIET?" */
export function nietVraag(r: Reactie, rng: Rng): Opgave | null {
  const goed = r.verstoringen.filter((v) => v.richting === 'rechts')
  const niet = r.verstoringen.filter((v) => v.richting !== 'rechts')
  if (goed.length < 3 || !niet.length || !r.opbrengst) return null
  const juist = kies(niet, rng)
  const andere = neem(goed, 3, rng)
  const opties: Optie[] = [juist, ...andere].map((v) => ({
    tekst: v.tekst.replace(/\.$/, ''),
    juist: v === juist,
    waarom: v === juist ? v.waarom : `Deze ingreep verhoogt de opbrengst wel: ${v.waarom}`,
    misvatting: v === juist ? undefined : v.soort === 't' ? 't-verandert-k-niet' : 'lechatelier-richting-omgekeerd',
  }))
  return {
    variant: `${r.sleutel}|niet|${juist.sleutel}|${andere.map((v) => v.sleutel).sort().join(',')}`,
    hoofdstuk: r.hoofdstuk,
    sectie: r.sectie,
    vaardigheid: 'lechatelier',
    moeilijkheid: 2,
    klassieker: true,
    stam: `${r.context} Evenwicht: ${r.vergelijking}. Welke ingreep verhoogt de evenwichtsopbrengst aan ${r.opbrengst} NIET?`,
    opties,
    stappen: [
      `Tel de mol gas (links ${r.gasL}, rechts ${r.gasR}) en kijk naar het teken van ΔH (${r.dHtekst}).`,
      'Een ingreep verhoogt de opbrengst als het evenwicht naar rechts verschuift.',
      `${juist.tekst.replace(/\.$/, '')}: ${juist.waarom}`,
      `Besluit: deze ingreep verhoogt de opbrengst niet.`,
    ],
    redeneringen: redeneringen(
      `De andere ingrepen verschuiven het evenwicht naar rechts. ${juist.waarom}`,
      { tekst: `"${juist.tekst.replace(/\.$/, '')}" helpt niet, want dat kost te veel energie.`, waarom: 'Juiste keuze, maar de reden is economisch, niet chemisch: het gaat om de ligging van het evenwicht.' },
      { tekst: `${juist.waarom} Dus verhoogt deze ingreep de opbrengst wel.`, waarom: 'De uitleg zegt dat er geen verschuiving naar rechts is, maar het besluit draait dat om.' },
      juist.soort === 'kat'
        ? { tekst: 'Een katalysator verschuift het evenwicht naar de producten, dus hij helpt; het probleem zit bij een andere ingreep.', waarom: 'Verwisseld principe: een katalysator versnelt alleen, de ligging blijft gelijk.' }
        : { tekst: 'Alle ingrepen veranderen K, dus ze helpen allemaal een beetje.', waarom: 'Verwisseld principe: alleen T verandert K, en niet elke ingreep verschuift naar rechts.' },
    ),
    rubriek: rubriek('Per ingreep de richting volgens Le Châtelier', 'De ingreep aangeduid die niet naar rechts verschuift, met reden'),
    modelantwoord: `${juist.tekst.replace(/\.$/, '')} verhoogt de opbrengst niet: ${juist.waarom} De andere ingrepen verschuiven het evenwicht naar rechts.`,
    bron: r.bron,
    figuur: { soort: 'evenwicht', data: { vergelijking: r.vergelijking, gasL: r.gasL, gasR: r.gasR, dH: r.dH ?? null }, alt: `Evenwicht ${r.vergelijking}` },
  }
}

/** Water opwarmen of afkoelen: wat doen pH en pOH? (klassieker, examen 2024-2025) */
export function waterTemperatuur(rng: Rng): Opgave {
  const T = kies([37, 40, 50, 60, 70, 80, 5, 10, 15], rng)
  const R = 8.31
  const Kw = 1e-14 * Math.exp((-51000 / R) * (1 / (T + 273.15) - 1 / 298.15))
  const pH = -Math.log10(Math.sqrt(Kw))
  const warmer = T > 25
  const n = pH.toFixed(2).replace('.', ',')
  const juist = warmer ? 'pH en pOH dalen allebei; het water blijft neutraal' : 'pH en pOH stijgen allebei; het water blijft neutraal'
  const opties: Optie[] = [
    { tekst: juist, juist: true, waarom: `K_w ${warmer ? 'stijgt' : 'daalt'} (endotherme autoprotolyse); [H₃O⁺] = [OH⁻] = √K_w ${warmer ? 'stijgen' : 'dalen'} allebei. pH = pOH = ${n}.` },
    { tekst: warmer ? 'De pH daalt en de pOH stijgt: het water wordt zuur' : 'De pH stijgt en de pOH daalt: het water wordt basisch', juist: false, waarom: `[H₃O⁺] en [OH⁻] blijven gelijk: het water blijft neutraal; ook pK_w = pH + pOH verandert.`, misvatting: warmer ? 'water-70-zuur' : 'neutraal-altijd-7' },
    { tekst: 'pH en pOH blijven 7, want zuiver water is altijd neutraal', juist: false, waarom: `Neutraal betekent [H₃O⁺] = [OH⁻], niet pH 7: bij ${T} °C ligt het neutrale punt bij pH ${n}.`, misvatting: 'neutraal-altijd-7' },
    { tekst: warmer ? 'pH en pOH stijgen allebei; het water blijft neutraal' : 'pH en pOH dalen allebei; het water blijft neutraal', juist: false, waarom: `Verkeerde richting: de autoprotolyse is endotherm, dus K_w ${warmer ? 'stijgt' : 'daalt'} bij ${warmer ? 'opwarmen' : 'afkoelen'}.`, misvatting: 'lechatelier-richting-omgekeerd' },
  ]
  return {
    variant: `water-T|${T}`,
    hoofdstuk: 'CH7',
    sectie: 'ch7-7-2-zuurtegraad-waterige',
    vaardigheid: 'lechatelier',
    moeilijkheid: 2,
    klassieker: true,
    stam: `De autoprotolyse van water (2 H₂O ⇌ H₃O⁺ + OH⁻) is endotherm, ΔH° = 51 kJ/mol. Je brengt zuiver water van 25 °C naar ${T} °C. Wat gebeurt er met de pH en de pOH?`,
    opties,
    stappen: [
      'De autoprotolyse is endotherm (ΔH° = 51 kJ/mol).',
      `Le Châtelier: ${warmer ? 'opwarmen' : 'afkoelen'} bevordert de ${warmer ? 'endotherme heenreactie' : 'exotherme terugreactie'}, dus K_w ${warmer ? 'stijgt' : 'daalt'} (bij ${T} °C ≈ ${wet(Kw, 2)}).`,
      `In zuiver water blijft [H₃O⁺] = [OH⁻] = √K_w; beide ${warmer ? 'stijgen' : 'dalen'}.`,
      `Dus ${warmer ? 'dalen' : 'stijgen'} pH én pOH (pH = pOH = ${n}); het water blijft neutraal.`,
    ],
    redeneringen: redeneringen(
      `Endotherm, dus K_w ${warmer ? 'stijgt' : 'daalt'} bij ${warmer ? 'opwarmen' : 'afkoelen'}; [H₃O⁺] en [OH⁻] blijven gelijk en ${warmer ? 'stijgen' : 'dalen'} samen, dus ${warmer ? 'dalen' : 'stijgen'} pH en pOH; neutraal blijft neutraal.`,
      { tekst: `${juist}, want bij ${warmer ? 'hogere' : 'lagere'} temperatuur verdampt er ${warmer ? 'meer' : 'minder'} water en worden de ionen ${warmer ? 'geconcentreerder' : 'meer verdund'}.`, waarom: 'Juist besluit, foute reden: het gaat om de verschuiving van het autoprotolyse-evenwicht (K_w), niet om verdamping.' },
      { tekst: `Endotherm, dus K_w ${warmer ? 'stijgt' : 'daalt'}; [H₃O⁺] ${warmer ? 'stijgt' : 'daalt'}, dus de pH ${warmer ? 'daalt' : 'stijgt'}, en omdat pH + pOH = 14 ${warmer ? 'stijgt' : 'daalt'} de pOH.`, waarom: 'Fout in de laatste stap: pK_w = pH + pOH is alleen 14 bij 25 °C; ook [OH⁻] verandert mee.' },
      { tekst: `Een temperatuurverandering verandert K_w niet, alleen de snelheid van de autoprotolyse; pH en pOH blijven 7.`, waarom: 'Verwisseld principe: de temperatuur is net het enige dat K verandert.' },
    ),
    rubriek: rubriek('Autoprotolyse endotherm → K_w verandert met T', '[H₃O⁺] = [OH⁻] blijft gelden', `pH en pOH ${warmer ? 'dalen' : 'stijgen'} allebei; water blijft neutraal`),
    modelantwoord: `De autoprotolyse is endotherm. Volgens Le Châtelier ${warmer ? 'verschuift ze bij opwarmen naar rechts: K_w stijgt' : 'verschuift ze bij afkoelen naar links: K_w daalt'}. In zuiver water blijft [H₃O⁺] = [OH⁻] = √K_w, dus ${warmer ? 'dalen' : 'stijgen'} pH en pOH allebei (pH = pOH ≈ ${n} bij ${T} °C). Het water blijft neutraal.`,
    bron: 'H7 › 7.2 De zuurtegraad in waterige oplossingen › Invloed van de temperatuur (formule K bij een andere T uit H6 › 6.6; examenvraag 2024-2025)',
  }
}

// ---------- generatoren ----------
function maakUit(rs: () => Reactie, rng: Rng): Opgave {
  for (let i = 0; i < 20; i++) {
    const r = rs()
    const type = rng()
    if (type < 0.18) {
      const o = nietVraag(r, rng)
      if (o) return o
    }
    const v = kies(r.verstoringen, rng)
    if (type < 0.4) return kVraag(r, v)
    return richtingVraag(r, v, rng)
  }
  throw new Error('geen opgave')
}

export const LECHATELIER_GENERATOREN: Generator[] = [
  { id: 'ch:gen:lechatelier-gas', titel: 'Le Châtelier: gasevenwichten en Haber-Bosch', hoofdstuk: 'CH6', vaardigheid: 'lechatelier', sectie: H6_66, klassieker: true, maak: (rng) => maakUit(() => (rng() < 0.35 ? HABER : abstract(rng)), rng) },
  { id: 'ch:gen:lechatelier-zuurbase', titel: 'Le Châtelier: water, bicarbonaat, azijnzuur, indicator', hoofdstuk: 'CH7', vaardigheid: 'lechatelier', sectie: 'ch7-7-2-zuurtegraad-waterige', klassieker: true, maak: (rng) => (rng() < 0.3 ? waterTemperatuur(rng) : maakUit(() => kies(REACTIES_H7, rng), rng)) },
  { id: 'ch:gen:lechatelier-mond', titel: 'Le Châtelier in de mond: AgCl, CaF₂, HAP, fosfaat', hoofdstuk: 'CH8', vaardigheid: 'lechatelier', sectie: 'ch8-8-4-neerslagvorming', klassieker: true, maak: (rng) => maakUit(() => kies(REACTIES_H8, rng), rng) },
]

/** voor de tests: alle vaste reacties */
export const ALLE_REACTIES = [HABER, ...REACTIES_H7, ...REACTIES_H8]
