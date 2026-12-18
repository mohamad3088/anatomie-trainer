// Zuur-base (H7): pH van sterke en zwakke zuren (de vijf gevallen), H₂SO₄, basen en basische zouten, zouten als
// zuur/base (erosie), buffers (pH, toevoegen, bloed, capaciteit), titratiecurve (vier gebieden, eigen SVG),
// aminozuren (pI, nettolading, Asp in een eiwit), indicatoren (methylrood, keuze), ladingsbalans (SLIM) en
// zuursterkte. Getallen uit data/zuurbase.ts; de waarheid wordt hier berekend.
import type { Rng } from '../../../lib/questions'
import { AMINOZUREN, BASEN, BUFFERS, INDICATOREN, OVERIG, TITRATIES, ZUREN } from '../data/zuurbase'
import type { Opgave, Optie } from '../types'
import type { TitratieData } from '../ui/figuren/reken'
import { dec, fmt, geheel, getalOpties, kans, kGetal, kies, metHerkansing, neem, pHOpties, redeneringen, rubriek, tekstOpties, wet, type Fout, type Generator } from './basis'

export const KW = 1e-14
const log = Math.log10
const zuur = (id: string) => ZUREN.find((z) => z.id === id)!
const KA_AZIJN = zuur('zb-azijnzuur').Ka as number
const KA_HF = zuur('zb-hf').Ka as number
const PKA_MELK = zuur('zb-melkzuur').pKa as number
const K2_H2SO4 = zuur('zb-h2so4').Ka2 as number
const KB_ACETAAT = BASEN.find((b) => b.id === 'zb-acetaat')!.Kb as number

// ---------- formules (de vijf gevallen) ----------
export const geval1 = (C: number) => -log(C)
export const geval2 = (C: number) => -log((C + Math.sqrt(C * C + 4 * KW)) / 2)
export const geval3 = (Ka: number, C: number) => -log(Math.sqrt(Ka * C))
export const geval5 = (Ka: number, C: number) => -log((-Ka + Math.sqrt(Ka * Ka + 4 * Ka * C)) / 2)
export const phH2SO4 = (C: number) => -log((C - K2_H2SO4 + Math.sqrt((K2_H2SO4 - C) ** 2 + 8 * K2_H2SO4 * C)) / 2)
const conc = (C: number) => `${fmt(C, 2)} mol/L`

// ---------- pH van een zuur ----------
type ZwakZuur = { naam: string; formule: string; Ka: number; bron: string }
const ZWAKKE_ZUREN: ZwakZuur[] = [
  { naam: 'azijnzuur', formule: 'CH₃COOH', Ka: KA_AZIJN, bron: zuur('zb-azijnzuur').bron },
  { naam: 'waterstoffluoride', formule: 'HF', Ka: KA_HF, bron: zuur('zb-hf').bron },
  { naam: 'melkzuur', formule: 'melkzuur', Ka: 10 ** -PKA_MELK, bron: zuur('zb-melkzuur').bron },
]
const BRON_GEVALLEN = 'H7 › 7.5 Enkelvoudige zuren (de vijf gevallen; formules in het formularium)'

function phZuurOpgave(rng: Rng): Opgave {
  const soort = kies(['sterk', 'sterk', 'laag', 'zwak', 'zwak', 'h2so4'] as const, rng)
  let ph: number, stam: string, stappen: string[], fouten: Fout[], sluitend: string, bron = BRON_GEVALLEN, variant: string, model: string
  let afl: { fr: string; ls: string; vw: string }
  if (soort === 'sterk' || soort === 'laag') {
    const zuurNaam = kies(['HCl', 'HNO₃', 'HBr'], rng)
    const C = soort === 'sterk' ? kies([1, 2, 5], rng) * 10 ** -geheel(1, 5, rng) : kies([1e-7, 5e-8, 2e-8, 1e-8, 3e-8], rng)
    ph = soort === 'sterk' ? geval1(C) : geval2(C)
    variant = `zuur|${soort}|${zuurNaam}|${C}`
    stam = `Je lost ${zuurNaam} (een sterk zuur) op in zuiver water tot een concentratie van ${wet(C, 2)} mol/L (25 °C). Wat is de pH?`
    fouten = soort === 'sterk'
      ? [{ waarde: 14 - ph, misvatting: 'ph-poh-verward', waarom: 'Dat is de pOH; voor een zuur is pH = −log C_a.' }, { waarde: -log(Math.sqrt(C)), misvatting: 'wortel-vergeten', waarom: 'Een sterk zuur dissocieert volledig: [H₃O⁺] = C_a, geen vierkantswortel (die hoort bij een zwak zuur).' }]
      : [{ waarde: geval1(C), misvatting: 'sterk-zuur-ph8', waarom: 'Met pH = −log C_a vind je een basische pH: absurd, want een zuur toevoegen maakt een oplossing nooit basisch. Onder 10⁻⁶ M mag je de autoprotolyse niet verwaarlozen (geval 2).' }, { waarde: 7, misvatting: 'ph-neutraal-altijd-7', waarom: 'Er is wel degelijk zuur bijgekomen: de pH ligt iets onder 7 (geval 2).' }]
    const formule = soort === 'sterk' ? 'pH = −log C_a (geval 1: [HA] = 0, autoprotolyse teruggedrongen)' : '[H₃O⁺] = (C_a + √(C_a² + 4K_w))/2 (geval 2: autoprotolyse niet verwaarloosd)'
    stappen = [
      `${zuurNaam} is een sterk zuur: volledig gedissocieerd, [HA] = 0.`,
      soort === 'sterk' ? `C_a = ${wet(C, 2)} M is groot (> 10⁻⁶ M): de autoprotolyse is teruggedrongen.` : `C_a = ${wet(C, 2)} M is kleiner dan 10⁻⁶ M: de H₃O⁺ uit water (10⁻⁷ M) mag je niet verwaarlozen.`,
      `Formule: ${formule}.`,
      `pH = ${dec(ph, 2)}.`,
    ]
    sluitend = soort === 'sterk' ? `Sterk zuur bij hoge concentratie (geval 1): [H₃O⁺] = C_a, pH = −log ${wet(C, 2)} = ${dec(ph, 2)}.` : `Sterk zuur maar C_a < 10⁻⁶ M: autoprotolyse meerekenen (geval 2), [H₃O⁺] = (C_a + √(C_a² + 4K_w))/2, pH = ${dec(ph, 2)}.`
    afl = soort === 'sterk'
      ? { fr: `pH = ${dec(ph, 2)}, want een sterk zuur geeft altijd een pH tussen 0 en 7.`, ls: `[H₃O⁺] = C_a = ${wet(C, 2)} M, dus pOH = −log C_a = ${dec(ph, 2)} en pH = ${dec(14 - ph, 2)}.`, vw: `${zuurNaam} dissocieert maar gedeeltelijk, dus pH = −log √(K_a C_a).` }
      : { fr: `pH = ${dec(ph, 2)}, want de oplossing is zo verdund dat het zuur niets meer doet.`, ls: `C_a < 10⁻⁶ M, dus geval 2; maar −log C_a = ${dec(geval1(C), 2)} is de pH.`, vw: `Een sterk zuur volgt altijd pH = −log C_a, ook bij heel lage concentraties.` }
    model = `${zuurNaam} is sterk ([HA] = 0). ${soort === 'sterk' ? 'C_a ≥ 10⁻⁶ M: autoprotolyse verwaarloosd, pH = −log C_a' : 'C_a < 10⁻⁶ M: de autoprotolyse niet verwaarlozen (geval 2)'}: pH = ${dec(ph, 2)}.`
    if (soort === 'laag') bron = `${BRON_GEVALLEN} › Waarom geval 2 nodig is (10⁻⁸ M → 6,98, niet 8)`
  } else if (soort === 'zwak') {
    const z = kies(ZWAKKE_ZUREN, rng)
    const C = kies([1, 2, 5], rng) * 10 ** -geheel(1, 3, rng)
    ph = geval5(z.Ka, C)
    variant = `zuur|zwak|${z.naam}|${C}`
    stam = `Bereken de pH van een oplossing van ${z.naam} (${z.formule}, K_a = ${wet(z.Ka, 2)}) met C_a = ${conc(C)} bij 25 °C.`
    fouten = [
      { waarde: geval1(C), misvatting: 'zwak-als-sterk', waarom: `${z.naam} is een zwak zuur: [H₃O⁺] is veel kleiner dan C_a.` },
      { waarde: -log(z.Ka * C), misvatting: 'wortel-vergeten', waarom: 'De vierkantswortel is vergeten: [H₃O⁺] ≈ √(K_a C_a).' },
      { waarde: -log(z.Ka), misvatting: 'formule-verwisseld', waarom: 'pH = pK_a geldt alleen in een buffer met evenveel zuur als zout, niet voor een zuur alleen.' },
    ]
    stappen = [
      `${z.naam} is een zwak zuur (K_a = ${wet(z.Ka, 2)}): het dissocieert gedeeltelijk.`,
      'C_a is vrij hoog: de autoprotolyse is teruggedrongen ([OH⁻] = 0).',
      `Geval 5 (algemeen): [H₃O⁺] = (−K_a + √(K_a² + 4K_a C_a))/2 = ${wet(10 ** -ph, 3)} M (geval 3, √(K_a C_a), geeft hier ${dec(geval3(z.Ka, C), 2)}).`,
      `pH = ${dec(ph, 2)}.`,
    ]
    sluitend = `Zwak zuur, hoge C_a: [OH⁻] = 0; [H₃O⁺] = (−K_a + √(K_a² + 4K_a C_a))/2 = ${wet(10 ** -ph, 3)} M, pH = ${dec(ph, 2)}.`
    afl = { fr: `pH = ${dec(ph, 2)}, want een zwak zuur heeft altijd een pH tussen 2 en 4.`, ls: `[H₃O⁺] ≈ √(K_a C_a) = ${wet(10 ** -geval3(z.Ka, C), 3)} M, dus pH = ${dec(-log(z.Ka * C), 2)}.`, vw: `Het zuur dissocieert volledig: [H₃O⁺] = C_a, pH = ${dec(geval1(C), 2)}.` }
    model = `Zwak zuur bij hoge concentratie: autoprotolyse verwaarloosd. [H₃O⁺] = (−K_a + √(K_a² + 4K_a C_a))/2 = ${wet(10 ** -ph, 3)} M; pH = ${dec(ph, 2)}.`
    bron = `${BRON_GEVALLEN}; ${z.bron}`
  } else {
    const C = kies([1, 2, 5], rng) * 10 ** -geheel(1, 3, rng)
    ph = phH2SO4(C)
    variant = `zuur|h2so4|${C}`
    stam = `Bereken de pH van ${conc(C)} H₂SO₄ (eerste dissociatie volledig, K₂ = 1,2·10⁻²).`
    fouten = [
      { waarde: geval1(C), misvatting: 'dissociatie-vergeten', waarom: 'Alleen de eerste dissociatie meegerekend: HSO₄⁻ dissocieert ook nog gedeeltelijk.' },
      { waarde: geval1(2 * C), misvatting: 'zwak-als-sterk', waarom: 'De tweede dissociatie is zwak (K₂ = 1,2·10⁻²), niet volledig: [H₃O⁺] < 2C_a.' },
      { waarde: -log((C - K2_H2SO4 + Math.sqrt((K2_H2SO4 - C) ** 2 + 4 * K2_H2SO4 * C)) / 2), misvatting: 'ladingsbalans-factor-vergeten', waarom: 'In de ladingsbalans telt SO₄²⁻ twee keer: [H₃O⁺] = [HSO₄⁻] + 2[SO₄²⁻].' },
    ]
    stappen = [
      'Onbekenden: HSO₄⁻, SO₄²⁻, H₃O⁺ ([H₂SO₄] = 0, [OH⁻] = 0).',
      'S: K₂ = [SO₄²⁻][H₃O⁺]/[HSO₄⁻]; L: [H₃O⁺] = [HSO₄⁻] + 2[SO₄²⁻]; I: C_a = [HSO₄⁻] + [SO₄²⁻].',
      `Combineren: [H₃O⁺] = (C_a − K₂ + √((K₂ − C_a)² + 8K₂C_a))/2 = ${wet(10 ** -ph, 4)} M.`,
      `pH = ${dec(ph, 2)}.`,
    ]
    sluitend = `SLIM met drie onbekenden, factor 2 voor SO₄²⁻ in de ladingsbalans: [H₃O⁺] = (C_a − K₂ + √((K₂ − C_a)² + 8K₂C_a))/2, pH = ${dec(ph, 2)}.`
    afl = { fr: `pH = ${dec(ph, 2)}, want zwavelzuur is diprotisch en geeft dus twee keer zoveel H₃O⁺.`, ls: `[H₃O⁺] = ${wet(10 ** -ph, 4)} M, dus pH = −log(2 × ${wet(10 ** -ph, 4)}) = ${dec(-log(2 * 10 ** -ph), 2)}.`, vw: 'H₂SO₄ is een zwak zuur: pH = ½(pK₂ + pC_a).' }
    model = `[H₂SO₄] = 0, [OH⁻] = 0. K₂, ladingsbalans (factor 2 voor sulfaat) en input combineren: [H₃O⁺] = ${wet(10 ** -ph, 4)} M, pH = ${dec(ph, 2)}.`
    bron = zuur('zb-h2so4').bron
  }
  return {
    variant,
    hoofdstuk: 'CH7',
    sectie: soort === 'h2so4' ? 'ch7-7-10-polyprotische-zuren' : 'ch7-7-5-enkelvoudige-zuren',
    vaardigheid: 'zuurbase',
    moeilijkheid: soort === 'sterk' ? 1 : soort === 'h2so4' ? 3 : 2,
    klassieker: soort === 'laag' || undefined,
    stam,
    opties: pHOpties(ph, fouten, rng),
    stappen,
    redeneringen: redeneringen(
      sluitend,
      { tekst: afl.fr, waarom: 'Juist getal, maar de reden is geen berekening: kies het geval (en de aanname) en reken de pH uit.' },
      { tekst: afl.ls, waarom: 'Het begin klopt, de laatste stap niet.' },
      { tekst: afl.vw, waarom: 'Verwisseld principe: dit geval (deze aanname) hoort bij een ander soort zuur of concentratie.' },
    ),
    rubriek: rubriek('Sterk of zwak zuur benoemd', 'Juiste aanname/geval (autoprotolyse wel of niet)', 'Juiste pH'),
    modelantwoord: model,
    bron,
    controle: { soort: 'pH', juist: ph, dec: 2, sub: soort },
  }
}

// ---------- pH van een base of basisch zout ----------
function phBaseOpgave(rng: Rng): Opgave {
  const naoh = kans(0.4, rng)
  const C = kies([1, 2, 5, 8.3], rng) * 10 ** -geheel(1, 3, rng)
  const ph = naoh ? 14 + log(C) : 14 + log(Math.sqrt(KB_ACETAAT * C))
  const fouten: Fout[] = naoh
    ? [{ waarde: -log(C), misvatting: 'ph-poh-verward', waarom: 'Dat is de pOH: pH = 14 − pOH.' }, { waarde: 14 + log(Math.sqrt(C)), misvatting: 'wortel-vergeten', waarom: 'NaOH is een sterke base: [OH⁻] = C_b, geen vierkantswortel.' }]
    : [
      { waarde: 7, misvatting: 'zout-altijd-neutraal', waarom: 'Acetaat is de geconjugeerde base van een zwak zuur: natriumacetaat is basisch.' },
      { waarde: -log(Math.sqrt(KB_ACETAAT * C)), misvatting: 'ph-poh-verward', waarom: 'Dat is de pOH: pH = 14 − pOH.' },
      { waarde: 14 + log(KB_ACETAAT * C), misvatting: 'wortel-vergeten', waarom: '[OH⁻] = √(K_b C_s): de vierkantswortel is vergeten.' },
      { waarde: 14 + log(C), misvatting: 'zwak-als-sterk', waarom: 'Acetaat is een zwakke base: [OH⁻] is veel kleiner dan C_s.' },
    ]
  const stof = naoh ? 'NaOH' : 'natriumacetaat (CH₃COONa)'
  return {
    variant: `base|${naoh ? 'naoh' : 'acetaat'}|${C}`,
    hoofdstuk: 'CH7',
    sectie: naoh ? 'ch7-7-6-enkelvoudige-basen' : 'ch7-7-7-zouten',
    vaardigheid: 'zuurbase',
    moeilijkheid: naoh ? 1 : 2,
    stam: `Bereken de pH van een oplossing van ${conc(C)} ${stof} bij 25 °C${naoh ? '' : ` (K_b van acetaat = ${wet(KB_ACETAAT, 2)})`}.`,
    opties: pHOpties(ph, fouten, rng),
    stappen: naoh
      ? ['NaOH is een sterke base: volledig gedissocieerd, [OH⁻] = C_b.', `pOH = −log ${wet(C, 2)} = ${dec(-log(C), 2)}.`, `pH = 14 − pOH = ${dec(ph, 2)}.`]
      : [
        'Na⁺ is neutraal; acetaat is de geconjugeerde base van een zwak zuur (hydrolyse: CH₃COO⁻ + H₂O ⇌ CH₃COOH + OH⁻).',
        'Aannames: [CH₃COOH] = [OH⁻] en [CH₃COO⁻] = C_s, dus K_b = [OH⁻]²/C_s.',
        `[OH⁻] = √(K_b C_s) = ${wet(Math.sqrt(KB_ACETAAT * C), 3)} M; pOH = ${dec(14 - ph, 2)}.`,
        `pH = 14 − pOH = ${dec(ph, 2)}.`,
      ],
    redeneringen: redeneringen(
      naoh ? `Sterke base: [OH⁻] = ${wet(C, 2)} M, pOH = ${dec(-log(C), 2)}, pH = 14 − pOH = ${dec(ph, 2)}.` : `Acetaat is een zwakke base: [OH⁻] = √(K_b C_s) = ${wet(Math.sqrt(KB_ACETAAT * C), 3)} M, pOH = ${dec(14 - ph, 2)}, pH = ${dec(ph, 2)}.`,
      { tekst: `pH = ${dec(ph, 2)}, want ${naoh ? 'NaOH' : 'elk natriumzout'} maakt een oplossing basisch.`, waarom: naoh ? 'Juist besluit maar geen berekening.' : 'Foute reden: Na⁺ is neutraal; de basische pH komt van acetaat (base van een zwak zuur). NaCl is bijvoorbeeld neutraal.' },
      { tekst: `[OH⁻] = ${wet(naoh ? C : Math.sqrt(KB_ACETAAT * C), 3)} M, dus pH = −log[OH⁻] = ${dec(14 - ph, 2)}.`, waarom: 'Laatste stap fout: −log[OH⁻] is de pOH; pH = 14 − pOH.' },
      naoh ? { tekst: 'NaOH is een zwakke base: [OH⁻] = √(K_b C_b).', waarom: 'Verwisseld principe: NaOH is een sterke base.' } : { tekst: 'Een zout van een zuur en een base is altijd neutraal: pH = 7.', waarom: 'Verwisseld principe: de ionen van een zout kunnen zelf zuur of base zijn (hydrolyse).' },
    ),
    rubriek: rubriek(naoh ? 'Sterke base: [OH⁻] = C_b' : 'Acetaat als zwakke base herkend (Na⁺ neutraal)', naoh ? 'pOH berekend' : '[OH⁻] = √(K_b C_s) met de aannames', 'pH = 14 − pOH'),
    modelantwoord: naoh ? `[OH⁻] = ${wet(C, 2)} M; pOH = ${dec(-log(C), 2)}; pH = ${dec(ph, 2)}.` : `Na⁺ neutraal, acetaat basisch (hydrolyse). [OH⁻] = √(K_b C_s) = ${wet(Math.sqrt(KB_ACETAAT * C), 3)} M; pH = 14 − ${dec(14 - ph, 2)} = ${dec(ph, 2)}.`,
    bron: naoh ? 'H7 › 7.6 Enkelvoudige basen; 7.2 (pH en pOH)' : BASEN.find((b) => b.id === 'zb-acetaat')!.bron,
    controle: { soort: 'pH', juist: ph, dec: 2, sub: naoh ? 'naoh' : 'acetaat' },
  }
}

// ---------- zouten: zuur, basisch of neutraal ----------
type Ion = { f: string; lading: number; aard: 'zuur' | 'basisch' | 'neutraal'; uitleg: string }
const KATIONEN: Ion[] = [
  { f: 'NH₄', lading: 1, aard: 'zuur', uitleg: 'NH₄⁺ is het geconjugeerde zuur van de zwakke base NH₃: zuur' },
  { f: 'Al', lading: 3, aard: 'zuur', uitleg: 'Al³⁺ heeft een hoge ladingsdichtheid (watermantel geeft protonen af): zuur' },
  { f: 'Fe', lading: 3, aard: 'zuur', uitleg: 'Fe³⁺ heeft een hoge ladingsdichtheid: zuur' },
  { f: 'Na', lading: 1, aard: 'neutraal', uitleg: 'Na⁺ (alkalimetaal) heeft een te kleine ladingsdichtheid: neutraal' },
  { f: 'K', lading: 1, aard: 'neutraal', uitleg: 'K⁺ (alkalimetaal): neutraal' },
  { f: 'Mg', lading: 2, aard: 'neutraal', uitleg: 'Mg²⁺ (aardalkalimetaal): neutraal' },
  { f: 'Ca', lading: 2, aard: 'neutraal', uitleg: 'Ca²⁺ (aardalkalimetaal): neutraal' },
]
const ANIONEN: Ion[] = [
  { f: 'CH₃COO', lading: 1, aard: 'basisch', uitleg: 'acetaat is de base van het zwakke azijnzuur: basisch' },
  { f: 'F', lading: 1, aard: 'basisch', uitleg: 'F⁻ is de base van het zwakke HF: basisch' },
  { f: 'HCO₃', lading: 1, aard: 'basisch', uitleg: 'HCO₃⁻ neemt een proton op (base van koolzuur): basisch, neutraliseert maagzuur' },
  { f: 'Cl', lading: 1, aard: 'neutraal', uitleg: 'Cl⁻ is de base van het sterke HCl: neutraal' },
  { f: 'Br', lading: 1, aard: 'neutraal', uitleg: 'Br⁻ is de base van het sterke HBr: neutraal' },
  { f: 'I', lading: 1, aard: 'neutraal', uitleg: 'I⁻ is de base van het sterke HI: neutraal' },
  { f: 'NO₃', lading: 1, aard: 'neutraal', uitleg: 'NO₃⁻ is de base van het sterke HNO₃: neutraal' },
  { f: 'SO₄', lading: 2, aard: 'neutraal', uitleg: 'SO₄²⁻ is een heel zwakke base (K_a2 van H₂SO₄ = 1,2·10⁻²): nagenoeg neutraal' },
]
const SUB = '₀₁₂₃₄₅₆₇₈₉'
const sub = (n: number) => (n === 1 ? '' : String(n).split('').map((c) => SUB[Number(c)]).join(''))
const ggd = (a: number, b: number): number => (b ? ggd(b, a % b) : a)
export function zoutFormule(k: Ion, a: Ion) {
  const g = ggd(k.lading, a.lading)
  const nk = a.lading / g
  const na = k.lading / g
  const deel = (i: Ion, n: number) => (n > 1 && (i.f.length > 2 || /[a-z]?[A-Z]/.test(i.f.slice(1))) && /[A-Z].*[A-Z]|₃|₄/.test(i.f) ? `(${i.f})${sub(n)}` : `${i.f}${sub(n)}`)
  if (a.f === 'CH₃COO') return (na > 1 ? `(CH₃COO)${sub(na)}` : 'CH₃COO') + k.f + sub(nk)
  return deel(k, nk) + deel(a, na)
}
/** Combinaties die de cursus niet eenduidig maakt (zuur kation + basisch anion) of die neerslaan, vallen weg. */
const toegelaten = (k: Ion, a: Ion) =>
  !(k.aard === 'zuur' && a.aard === 'basisch') && !((k.f === 'Ca' || k.f === 'Mg') && a.f === 'F') && !(k.f === 'Ca' && a.f === 'SO₄') && !(k.f === 'Fe' && a.f === 'I')
export const zoutAard = (k: Ion, a: Ion): Ion['aard'] => (k.aard === 'zuur' ? 'zuur' : a.aard === 'basisch' ? 'basisch' : 'neutraal')
export const ZOUTEN = KATIONEN.flatMap((k) => ANIONEN.filter((a) => toegelaten(k, a)).map((a) => ({ k, a, formule: zoutFormule(k, a), aard: zoutAard(k, a) })))
const AARD_TEKST: Record<Ion['aard'], string> = { zuur: 'Zuur: het draagt bij tot erosie', basisch: 'Basisch: het kan zuur neutraliseren', neutraal: '(Nagenoeg) neutraal: de pH verandert niet' }
const BRON_ZOUT = 'H7 › 7.7 Zouten (examenvragen 2023-2024 en 2024-2025)'
const ionNaam = (i: Ion, pos: boolean) => `${i.f}${i.lading > 1 ? (pos ? `${'⁰¹²³'[i.lading]}⁺` : `${'⁰¹²³'[i.lading]}⁻`) : pos ? '⁺' : '⁻'}`

function misZout(z: (typeof ZOUTEN)[number], gekozen: Ion['aard']): string {
  if (gekozen === 'neutraal') return z.a.f === 'F' ? 'fluoride-neutraal' : 'zout-altijd-neutraal'
  if (gekozen === 'zuur') return z.k.lading === 2 ? 'tweewaardig-kation-zuur' : 'zout-altijd-neutraal'
  return z.a.aard === 'neutraal' ? 'base-van-sterk-zuur-is-base' : 'zout-altijd-neutraal'
}

function zoutOpgave(rng: Rng): Opgave {
  const vorm = kies(['een', 'welk'] as const, rng)
  if (vorm === 'een') {
    const z = kies(ZOUTEN, rng)
    const opties: Optie[] = (['zuur', 'basisch', 'neutraal'] as const).map((a) => ({
      tekst: AARD_TEKST[a], juist: a === z.aard,
      waarom: a === z.aard ? `${z.k.uitleg}; ${z.a.uitleg}.` : `${z.k.uitleg}; ${z.a.uitleg}.`,
      misvatting: a === z.aard ? undefined : misZout(z, a),
    }))
    opties.push({ tekst: 'Dat hangt alleen van de concentratie af: verdund is elk zout neutraal', juist: false, waarom: 'Of een zout zuur of basisch reageert, hangt af van de ionen (hydrolyse), niet van de verdunning.', misvatting: 'zout-altijd-neutraal' })
    return {
      variant: `zout|een|${z.formule}`,
      hoofdstuk: 'CH7', sectie: 'ch7-7-7-zouten', vaardigheid: 'zuurbase', moeilijkheid: 1, klassieker: true,
      stam: `Je lost het goed oplosbare zout ${z.formule} op in water (bijvoorbeeld in een snoepje of tandpasta). Wat doet het met de pH?`,
      opties,
      stappen: [`${z.formule} → ${ionNaam(z.k, true)} + ${ionNaam(z.a, false)} (volledig gedissocieerd).`, `Kation: ${z.k.uitleg}.`, `Anion: ${z.a.uitleg}.`, `Besluit: ${AARD_TEKST[z.aard].toLowerCase()}.`],
      redeneringen: redeneringen(
        `Bekijk elk ion apart: ${z.k.uitleg}; ${z.a.uitleg}. Dus ${z.aard}.`,
        { tekst: `${AARD_TEKST[z.aard]}, want ${z.aard === 'zuur' ? 'elk metaal- of ammoniumzout is zuur' : z.aard === 'basisch' ? 'elk natrium- of kaliumzout is basisch' : 'een zout ontstaat uit zuur + base en is dus altijd neutraal'}.`, waarom: 'Juist besluit, foute reden: kijk naar elk ion apart (zuur kation? basisch anion?).' },
        { tekst: `${z.k.uitleg}; ${z.a.uitleg}. Dus ${z.aard === 'neutraal' ? 'zuur' : 'neutraal'}.`, waarom: 'De beoordeling van de ionen klopt, het besluit niet.' },
        { tekst: 'De geconjugeerde base van een sterk zuur is een sterke base, dus Cl⁻, NO₃⁻ en Br⁻ maken een oplossing basisch.', waarom: 'Verwisseld principe: de base van een sterk zuur is net zo zwak dat ze neutraal reageert.' },
      ),
      rubriek: rubriek('Zout gedissocieerd in zijn ionen', 'Kation beoordeeld (zuur of neutraal)', 'Anion beoordeeld (basisch of neutraal)', 'Besluit voor de pH (erosie)'),
      modelantwoord: `${z.formule} dissocieert in ${ionNaam(z.k, true)} en ${ionNaam(z.a, false)}. ${z.k.uitleg}; ${z.a.uitleg}. ${AARD_TEKST[z.aard]}.`,
      bron: BRON_ZOUT,
      controle: { soort: 'zout', verwacht: AARD_TEKST[z.aard] },
    }
  }
  const doel = kies(['zuur', 'basisch'] as const, rng)
  const juist = kies(ZOUTEN.filter((z) => z.aard === doel), rng)
  const andere = neem(ZOUTEN.filter((z) => z.aard !== doel && z.formule !== juist.formule), 3, rng)
  const vraag = doel === 'zuur' ? 'draagt bij tot tanderosie (maakt speeksel zuurder)' : 'kan maagzuur helpen neutraliseren'
  return {
    variant: `zout|welk|${doel}|${juist.formule}|${andere.map((z) => z.formule).sort().join(',')}`,
    hoofdstuk: 'CH7', sectie: 'ch7-7-7-zouten', vaardigheid: 'zuurbase', moeilijkheid: 2, klassieker: true,
    stam: `Welk van deze goed oplosbare zouten ${vraag}?`,
    opties: [
      { tekst: juist.formule, juist: true, waarom: `${juist.k.uitleg}; ${juist.a.uitleg}.` },
      ...andere.map((z) => ({ tekst: z.formule, juist: false, waarom: `${z.k.uitleg}; ${z.a.uitleg}: ${z.aard}.`, misvatting: misZout(z, doel) })),
    ],
    stappen: ['Splits elk zout in kation en anion.', 'Zure kationen: NH₄⁺, Al³⁺, Fe³⁺; basische anionen: bases van zwakke zuren (acetaat, F⁻, HCO₃⁻).', ...andere.map((z) => `${z.formule}: ${z.aard}.`), `${juist.formule}: ${juist.aard} (${doel === 'zuur' ? juist.k.uitleg : juist.a.uitleg}).`],
    redeneringen: redeneringen(
      `${juist.formule}: ${doel === 'zuur' ? juist.k.uitleg : juist.a.uitleg}; de andere zouten bevatten geen ${doel === 'zuur' ? 'zuur kation' : 'basisch anion'}.`,
      { tekst: `${juist.formule}, want het heeft de ${doel === 'zuur' ? 'grootste' : 'kleinste'} molaire massa.`, waarom: 'Juiste keuze, foute reden: het gaat om de zuur-base-eigenschappen van de ionen.' },
      { tekst: `De andere zouten bevatten geen ${doel === 'zuur' ? 'zuur kation' : 'basisch anion'}, dus ${andere[0].formule}.`, waarom: 'De analyse klopt, maar het besluit wijst het verkeerde zout aan.' },
      { tekst: 'Ca²⁺ en Mg²⁺ zijn tweewaardig en hebben dus een hoge ladingsdichtheid: hun zouten zijn zuur.', waarom: 'Verwisseld principe: (aard)alkalimetaalionen zijn neutraal; alleen ionen als Al³⁺ en Fe³⁺ zijn zuur.' },
    ),
    rubriek: rubriek('Elk zout in zijn ionen gesplitst', `Het ${doel === 'zuur' ? 'zure kation' : 'basische anion'} herkend`, 'De andere zouten verantwoord'),
    modelantwoord: `${juist.formule}: ${juist.k.uitleg}; ${juist.a.uitleg}. ${andere.map((z) => `${z.formule} is ${z.aard}`).join('; ')}.`,
    bron: BRON_ZOUT,
    controle: { soort: 'zout', verwacht: juist.formule },
  }
}

// ---------- buffers ----------
type BufferPaar = { naam: string; zuur: string; base: string; pKa: number; bron: string }
const PKA_H2CO3 = zuur('zb-h2co3').pKa1 as number
const PKA2_H3PO4 = zuur('zb-h3po4').pKa2 as number
const BUFFERPAREN: BufferPaar[] = [
  { naam: 'azijnzuur/acetaat', zuur: 'CH₃COOH', base: 'CH₃COO⁻', pKa: -log(KA_AZIJN), bron: 'H7 › 7.9 Buffers › Buffermechanisme (demonstratie)' },
  { naam: 'fosfaat', zuur: 'H₂PO₄⁻', base: 'HPO₄²⁻', pKa: PKA2_H3PO4, bron: zuur('zb-h3po4').bron },
  { naam: 'koolzuur/bicarbonaat (37 °C)', zuur: 'H₂CO₃', base: 'HCO₃⁻', pKa: PKA_H2CO3, bron: BUFFERS[0].bron },
]
export const bufferPH = (pKa: number, Ca: number, Cb: number) => pKa - log(Ca / Cb)

function bufferOpgave(rng: Rng): Opgave {
  const vorm = kies(['ph', 'toevoegen', 'toevoegen', 'bloed', 'capaciteit'] as const, rng)
  const b = vorm === 'bloed' ? BUFFERPAREN[2] : kies(BUFFERPAREN, rng)
  const pKa = Math.round(b.pKa * 100) / 100
  const basis = { hoofdstuk: 'CH7' as const, sectie: 'ch7-7-9-buffers', vaardigheid: 'zuurbase' as const }
  if (vorm === 'capaciteit') {
    const C1 = kies([1, 0.5, 0.2], rng)
    const C2 = C1 / kies([5, 10], rng)
    const x = kies([0.005, 0.01, 0.02], rng)
    if (x >= C2 / 1.5) throw new Error('te veel base')
    const d1 = -log((C1 - x) / (C1 + x))
    const d2 = -log((C2 - x) / (C2 + x))
    const fouten: Fout[] = [
      { waarde: d1, misvatting: 'capaciteit-efficientie-verward', waarom: 'Dat is de stijging bij de geconcentreerde buffer: hoe meer zuur en zout, hoe groter de capaciteit en hoe kleiner de pH-verandering.' },
      { waarde: 0, misvatting: 'buffer-verdunnen-ph', waarom: 'Een buffer houdt de pH niet perfect constant: de verhouding zuur/zout verandert een beetje.' },
      { waarde: 14 + log(x) - 7, misvatting: 'sterk-zuur-buffer', waarom: 'Dat is wat er in zuiver water zou gebeuren (van 7 naar 14 + log x): zonder buffer.' },
    ]
    const opties = getalOpties(d2, fouten, (v) => `+${dec(v, 3)}`, rng, (p, q) => Math.abs(p - q) < Math.max(0.004, 0.25 * Math.max(p, q)))
    return {
      ...basis, moeilijkheid: 2,
      variant: `buf|cap|${b.naam}|${C1}|${C2}|${x}`,
      stam: `Twee buffers ${b.naam} (pK_a = ${dec(pKa, 2)}) bevatten elk evenveel zuur als zout: buffer 1 met ${fmt(C1, 2)} mol/L van elk, buffer 2 met ${fmt(C2, 2)} mol/L van elk (1 L). Je voegt aan elke buffer ${fmt(x, 2)} mol NaOH toe. Met hoeveel stijgt de pH van buffer 2?`,
      opties,
      stappen: ['Beide buffers starten bij pH = pK_a (C_a = C_s).', `OH⁻ zet zuur om in zout: C_a − ${fmt(x, 2)}, C_s + ${fmt(x, 2)}.`, `Buffer 1: ΔpH = −log((${fmt(C1, 2)} − ${fmt(x, 2)})/(${fmt(C1, 2)} + ${fmt(x, 2)})) = +${dec(d1, 3)}.`, `Buffer 2: ΔpH = −log((${fmt(C2, 2)} − ${fmt(x, 2)})/(${fmt(C2, 2)} + ${fmt(x, 2)})) = +${dec(d2, 3)}: de minder geconcentreerde buffer heeft een kleinere capaciteit.`],
      redeneringen: redeneringen(
        `Bufferformule na de neutralisatie: ΔpH = −log((C − x)/(C + x)) = +${dec(d2, 3)} voor buffer 2, groter dan +${dec(d1, 3)} bij buffer 1: kleinere capaciteit.`,
        { tekst: `+${dec(d2, 3)}, want een verdunde buffer heeft een slechtere efficiëntie.`, waarom: 'Foute reden: de efficiëntie (pH dicht bij pK_a) hangt niet af van de concentratie; de capaciteit wel.' },
        { tekst: `Buffer 2: −log((${fmt(C2, 2)} − ${fmt(x, 2)})/(${fmt(C2, 2)} + ${fmt(x, 2)})) = ${dec(d2, 3)}, dus de pH daalt met ${dec(d2, 3)}.`, waarom: 'Rekenwerk klopt, maar NaOH maakt de oplossing basischer: de pH stijgt.' },
        { tekst: 'Beide buffers hebben dezelfde verhouding zuur/zout, dus de pH-verandering is gelijk.', waarom: 'Verwisseld principe: de verhouding bepaalt de pH, maar de capaciteit hangt af van de hoeveelheden.' },
      ),
      rubriek: rubriek('Neutralisatie: zuur −x, zout +x', 'Bufferformule toegepast', 'Capaciteit: verdunde buffer verandert meer'),
      modelantwoord: `Na toevoegen van ${fmt(x, 2)} mol OH⁻: pH = pK_a − log((C − x)/(C + x)). Buffer 1: +${dec(d1, 3)}; buffer 2: +${dec(d2, 3)}. De minder geconcentreerde buffer heeft een kleinere capaciteit.`,
      bron: 'H7 › 7.9 Buffers › Buffercapaciteit',
      controle: { soort: 'bufcap', juist: d2, verwacht: `+${dec(d2, 3)}` },
    }
  }
  if (vorm === 'bloed') {
    const pH = kies([7.0, 7.1, 7.2, 7.3, 7.35, 7.4, 7.45, 7.5, 7.6], rng)
    const ratio = 10 ** (pH - pKa)
    const fouten: Fout[] = [
      { waarde: 1 / ratio, misvatting: 'fracties-verwisseld', waarom: 'Zuur en zout verwisseld: pH = pK_a − log(C_a/C_b), dus bij pH > pK_a is er meer zout dan zuur.' },
      { waarde: 1, misvatting: 'bloedbuffer-optimaal', waarom: 'Evenveel zuur als zout geeft pH = pK_a = 6,1, niet de bloed-pH.' },
      { waarde: pH - pKa, misvatting: 'log-ln-verward', waarom: 'Dat is log(C_b/C_a), niet de verhouding zelf: neem 10 tot die macht.' },
    ]
    return {
      ...basis, moeilijkheid: 2, klassieker: pH === 7.4 || undefined,
      variant: `buf|bloed|${pH}`,
      stam: `Het bloed van een patiënt heeft pH ${dec(pH, 2)}. pK_a van koolzuur bij 37 °C is 6,1. Wat is de verhouding [HCO₃⁻]/[H₂CO₃]?`,
      opties: getalOpties(ratio, fouten, (v) => fmt(v, 2), rng),
      stappen: ['Bufferformule: pH = pK_a − log(C_a/C_b), met C_a = [H₂CO₃] en C_b = [HCO₃⁻].', `log(C_b/C_a) = pH − pK_a = ${dec(pH, 2)} − 6,1 = ${dec(pH - pKa, 2)}.`, `C_b/C_a = 10^${dec(pH - pKa, 2)} = ${fmt(ratio, 2)}.`, 'Een overmaat bicarbonaat: de buffer heeft vooral capaciteit tegen zuur (en ligt boven het gebied van maximale capaciteit).'],
      redeneringen: redeneringen(
        `pH − pK_a = log(C_b/C_a) = ${dec(pH - pKa, 2)}, dus [HCO₃⁻]/[H₂CO₃] = ${fmt(ratio, 2)}.`,
        { tekst: `${fmt(ratio, 2)}, want bloed bevat altijd ongeveer 20 keer meer bicarbonaat.`, waarom: 'Alleen bij pH 7,4 is de verhouding 20; de verhouding volgt uit de bufferformule.' },
        { tekst: `log(C_b/C_a) = ${dec(pH - pKa, 2)}, dus [H₂CO₃]/[HCO₃⁻] = ${fmt(ratio, 2)}.`, waarom: 'Laatste stap fout: de verhouding is omgedraaid.' },
        { tekst: 'Een goede buffer heeft evenveel zuur als zout, dus de verhouding is 1.', waarom: 'Verwisseld principe: dat geldt voor maximale efficiëntie (pH = pK_a), maar bloed ligt bij 7,4, ver boven 6,1.' },
      ),
      rubriek: rubriek('Bufferformule met de juiste vormen (zuur/base)', 'Verhouding uit 10^(pH − pK_a)', 'Interpretatie: overmaat bicarbonaat'),
      modelantwoord: `pH = pK_a − log([H₂CO₃]/[HCO₃⁻]) ⇒ [HCO₃⁻]/[H₂CO₃] = 10^(${dec(pH, 2)} − 6,1) = ${fmt(ratio, 2)}.`,
      bron: BUFFERS[0].bron,
      controle: { soort: 'bloed', verwacht: fmt(ratio, 2) },
    }
  }
  const Ca = kies([0.05, 0.1, 0.2, 0.3, 0.5], rng)
  const Cb = kies([0.05, 0.1, 0.2, 0.3, 0.5], rng)
  const toevoegen = vorm === 'toevoegen'
  const x = toevoegen ? kies([0.01, 0.02, 0.03], rng) : 0
  const base = toevoegen && kans(0.5, rng)
  const Ca2 = base ? Ca - x : Ca + x
  const Cb2 = base ? Cb + x : Cb - x
  if (Ca2 <= 0 || Cb2 <= 0 || Ca / Cb > 10 || Cb / Ca > 10) throw new Error('buiten bufferbereik')
  const ph = bufferPH(pKa, Ca2, Cb2)
  const fouten: Fout[] = [
    { waarde: pKa + log(Ca2 / Cb2), misvatting: 'fracties-verwisseld', waarom: 'Zuur en base verwisseld in de bufferformule: pH = pK_a − log(C_a/C_b).' },
    ...(toevoegen ? [
      { waarde: bufferPH(pKa, Ca, Cb), misvatting: 'buffer-verdunnen-ph', waarom: `Dat is de pH vóór het toevoegen: ${base ? 'OH⁻ zet zuur om in zout' : 'H₃O⁺ zet zout om in zuur'}.` },
      { waarde: bufferPH(pKa, base ? Ca + x : Ca - x, base ? Cb - x : Cb + x), misvatting: 'lechatelier-richting-omgekeerd', waarom: `Verkeerde kant: ${base ? 'een base verbruikt zuur en maakt zout' : 'een zuur verbruikt zout (base) en maakt zuur'}.` },
      { waarde: base ? 14 + log(x) : -log(x), misvatting: 'sterk-zuur-buffer', waarom: `Dat zou de pH zijn in zuiver water, zonder buffer.` },
    ] : [{ waarde: pKa, misvatting: 'capaciteit-efficientie-verward', waarom: 'pH = pK_a alleen als zuur en zout even geconcentreerd zijn.' }]),
  ]
  const wat = base ? `${fmt(x, 2)} mol NaOH` : `${fmt(x, 2)} mol HCl`
  return {
    ...basis, moeilijkheid: toevoegen ? 2 : 1,
    variant: `buf|${b.naam}|${Ca}|${Cb}|${toevoegen ? (base ? 'b' : 'z') : '-'}${x}`,
    stam: `1 L buffer ${b.naam} (pK_a = ${dec(pKa, 2)}) bevat ${fmt(Ca, 2)} mol ${b.zuur} en ${fmt(Cb, 2)} mol ${b.base}.${toevoegen ? ` Je voegt ${wat} toe (volume blijft 1 L).` : ''} Wat is de pH?`,
    opties: pHOpties(ph, fouten, rng, toevoegen ? 0.04 : 0.1, toevoegen ? 3 : 2),
    stappen: [
      'Bufferformule: pH = pK_a − log(C_a/C_b) (krijg je op het examen).',
      toevoegen ? `${base ? 'OH⁻ reageert met het zuur' : 'H₃O⁺ reageert met de base'}: C_a = ${fmt(Ca2, 3)}, C_b = ${fmt(Cb2, 3)} mol/L.` : `C_a = ${fmt(Ca, 2)}, C_b = ${fmt(Cb, 2)} mol/L.`,
      `pH = ${dec(pKa, 2)} − log(${fmt(Ca2, 3)}/${fmt(Cb2, 3)}) = ${dec(ph, 3)}.`,
    ],
    redeneringen: redeneringen(
      toevoegen ? `${base ? 'OH⁻ zet zuur om in zout' : 'H₃O⁺ zet zout om in zuur'} (C_a = ${fmt(Ca2, 3)}, C_b = ${fmt(Cb2, 3)}); pH = pK_a − log(C_a/C_b) = ${dec(ph, 3)}.` : `pH = pK_a − log(C_a/C_b) = ${dec(pKa, 2)} − log(${fmt(Ca, 2)}/${fmt(Cb, 2)}) = ${dec(ph, 2)}.`,
      { tekst: `pH ≈ ${dec(ph, toevoegen ? 3 : 2)}, want een buffer houdt de pH altijd precies op pK_a.`, waarom: 'Foute reden: de pH hangt af van de verhouding zuur/base.' },
      { tekst: `C_a = ${fmt(Ca2, 3)} en C_b = ${fmt(Cb2, 3)}, dus pH = pK_a + log(C_a/C_b) = ${dec(pKa + log(Ca2 / Cb2), 3)}.`, waarom: 'Laatste stap: teken (of de verhouding) omgedraaid.' },
      { tekst: toevoegen ? `De buffer vangt alles op, dus de verhouding blijft ${fmt(Ca, 2)}/${fmt(Cb, 2)}.` : 'Een buffer bestaat uit een sterk zuur en zijn zout, dus pH = −log C_a.', waarom: toevoegen ? 'Verwisseld: de buffer vangt OH⁻/H₃O⁺ op door de verhouding te verschuiven; daardoor verandert de pH (een beetje).' : 'Verwisseld principe: een buffer is een zwak zuur met zijn zout; een sterk zuur buffert niet.' },
    ),
    rubriek: rubriek(toevoegen ? 'Neutralisatie verwerkt in C_a en C_b' : 'Zure en basische vorm juist herkend', 'Bufferformule pH = pK_a − log(C_a/C_b)', 'Juiste pH'),
    modelantwoord: `${toevoegen ? `${base ? 'CH₃COOH-achtig zuur + OH⁻ → base + H₂O' : 'base + H₃O⁺ → zuur + H₂O'}: C_a = ${fmt(Ca2, 3)}, C_b = ${fmt(Cb2, 3)}. ` : ''}pH = ${dec(pKa, 2)} − log(${fmt(Ca2, 3)}/${fmt(Cb2, 3)}) = ${dec(ph, 3)}.`,
    bron: b.bron,
    controle: { soort: 'pH', juist: ph, dec: toevoegen ? 3 : 2, sub: 'buffer' },
  }
}

// ---------- titratie ----------
/** pH tijdens de titratie van een zwak zuur met NaOH (exacte ladingsbalans, bisectie op log[H₃O⁺]). */
export function titratiePH(pKa: number, Ca: number, Va: number, Cb: number, Vb: number): number {
  const Ka = 10 ** -pKa
  const V = Va + Vb
  const Atot = (Ca * Va) / V
  const Na = (Cb * Vb) / V
  const f = (h: number) => h + Na - (Atot * Ka) / (Ka + h) - KW / h
  let lo = -15, hi = 1
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2
    if (f(10 ** mid) > 0) hi = mid
    else lo = mid
  }
  return -(lo + hi) / 2
}
export const eqPH = (pKa: number, Cs: number) => 7 + pKa / 2 + 0.5 * log(Cs)

function titratieOpgave(rng: Rng): Opgave {
  const pKa = kies([3, 4, 4.74, 5, 6, 7, 8, 9], rng)
  const Va = kies([10, 20, 25], rng)
  const vraag = kies(['start', 'half', 'eq', 'overmaat', 'gebied', 'indicator'] as const, rng)
  const f = kies([1.2, 1.5, 2, 3], rng)
  const punten: [number, number][] = []
  for (let v = 0; v <= 2 * Va; v += Va / 40) punten.push([v, titratiePH(pKa, 1, Va, 1, v)])
  const fig: TitratieData = { punten, xMax: 2 * Va }
  const gebieden = [
    { label: 'startpunt', v: 0, ph: pKa / 2, uitleg: `zwak zuur aan hoge concentratie: pH = ½pK_a = ${dec(pKa / 2, 2)}` },
    { label: 'buffergebied', v: Va / 2, ph: pKa, uitleg: `evenveel zuur als zout: pH = pK_a = ${dec(pKa, 2)}` },
    { label: 'equivalentiepunt', v: Va, ph: eqPH(pKa, 0.5), uitleg: `alleen zout (zwakke base): pH = ½pK_w + ½pK_a + ½log C_s = ${dec(eqPH(pKa, 0.5), 2)}` },
    { label: 'alkalisch gebied', v: f * Va, ph: 14 + log((f - 1) / (f + 1)), uitleg: `overmaat OH⁻: [OH⁻] = (C_bV_b − C_aV_a)/(V_a + V_b) = ${fmt((f - 1) / (f + 1), 3)} M, pH = ${dec(14 + log((f - 1) / (f + 1)), 2)}` },
  ]
  const stamBasis = `${Va} mL van een zwak zuur (1 M, pK_a = ${dec(pKa, 2)}) wordt getitreerd met 1 M NaOH.`
  const basis = { hoofdstuk: 'CH7' as const, sectie: 'ch7-7-8-titraties', vaardigheid: 'zuurbase' as const, bron: TITRATIES[0].bron }
  const stappenAlg = ['Een zwak zuur met een sterke base: vier gebieden (start, buffergebied, equivalentiepunt, alkalisch gebied).', `Het equivalentiepunt ligt bij V_b = V_a = ${Va} mL (C_a = C_b).`]
  if (vraag === 'gebied') {
    const g = kies(gebieden, rng)
    const opties: Optie[] = gebieden.map((x) => ({ tekst: x.label.charAt(0).toUpperCase() + x.label.slice(1), juist: x === g, waarom: x === g ? g.uitleg : `Punt X ligt bij V_b = ${fmt(g.v, 3)} mL: ${g.label} (${g.uitleg}).`, misvatting: x === g ? undefined : x.label === 'equivalentiepunt' || g.label === 'equivalentiepunt' ? 'equivalentiepunt-altijd-7' : 'formule-verwisseld' }))
    return {
      ...basis, moeilijkheid: 1,
      variant: `tit|gebied|${pKa}|${Va}|${g.label}|${f}`,
      stam: `${stamBasis} In welk gebied van de titratiecurve ligt het gemarkeerde punt X (bij ${fmt(g.v, 3)} mL NaOH)?`,
      opties,
      stappen: [...stappenAlg, `X ligt bij ${fmt(g.v, 3)} mL: ${g.label}.`, `Daar geldt: ${g.uitleg}.`],
      redeneringen: redeneringen(
        `V_b = ${fmt(g.v, 3)} mL tegenover het equivalentiepunt bij ${Va} mL: ${g.label}; ${g.uitleg}.`,
        { tekst: `${g.label}, want daar is de curve het steilst.`, waarom: 'Foute reden: de curve is alleen steil rond het equivalentiepunt; het volume ten opzichte van V_eq beslist.' },
        { tekst: `Het equivalentiepunt ligt bij ${Va} mL, dus X bij ${fmt(g.v, 3)} mL is het ${gebieden[(gebieden.indexOf(g) + 1) % 4].label}.`, waarom: 'Het equivalentiepunt is juist, maar het punt is verkeerd ingedeeld.' },
        { tekst: 'Het equivalentiepunt ligt altijd bij pH 7; punten met een pH boven 7 liggen dus in het alkalische gebied.', waarom: 'Verwisseld principe: bij een zwak zuur is het equivalentiepunt basisch.' },
      ),
      rubriek: rubriek('Equivalentievolume bepaald', 'Gebied benoemd', 'Wat de pH daar bepaalt'),
      modelantwoord: `V_eq = ${Va} mL. Bij ${fmt(g.v, 3)} mL: ${g.label}; ${g.uitleg}.`,
      figuur: { soort: 'titratiecurve', data: { ...fig, merk: [{ label: 'X', v: g.v, ph: titratiePH(pKa, 1, Va, 1, g.v) }] }, alt: 'Titratiecurve met punt X' },
      controle: { soort: 'tit', verwacht: g.label.charAt(0).toUpperCase() + g.label.slice(1) },
    }
  }
  if (vraag === 'indicator') {
    const ind = (n: string) => INDICATOREN.find((i) => i.naam === n)!
    const eq = eqPH(pKa, 0.5)
    const juist = INDICATOREN.filter((i) => !i.naam.includes('thymolblauw (') && i.naam !== 'litmus' && i.omslagVan <= eq && eq <= i.omslagTot).sort((a, b) => Math.abs(a.pKIn - eq) - Math.abs(b.pKIn - eq))[0]
    if (!juist) throw new Error('geen indicator')
    const kandidaten = [ind('methylrood'), ind('methyloranje'), ind('broomthymolblauw'), ind('fenolftaleïne'), ind('alizarinegeel'), ind('thymolftaleïne'), ind('neutraalrood')].filter((i) => i.naam !== juist.naam && (eq < i.omslagVan - 0.3 || eq > i.omslagTot + 0.3))
    const andere = neem(kandidaten, 3, rng)
    return {
      ...basis, moeilijkheid: 2, sectie: 'ch7-7-12-indicatoren',
      variant: `tit|ind|${pKa}|${andere.map((i) => i.naam).sort().join(',')}`,
      stam: `${stamBasis} Welke indicator is het meest geschikt om het equivalentiepunt te zien? (omslaggebieden: ${[juist, ...andere].sort((a, b) => a.pKIn - b.pKIn).map((i) => `${i.naam} ${dec(i.omslagVan, 1)}–${dec(i.omslagTot, 1)}`).join('; ')})`,
      opties: [
        { tekst: juist.naam, juist: true, waarom: `Het equivalentiepunt ligt bij pH ${dec(eq, 2)}, binnen het omslaggebied ${dec(juist.omslagVan, 1)}–${dec(juist.omslagTot, 1)}.` },
        ...andere.map((i) => ({ tekst: i.naam, juist: false, waarom: `Omslag ${dec(i.omslagVan, 1)}–${dec(i.omslagTot, 1)} valt niet samen met de pH van het equivalentiepunt (${dec(eq, 2)}).`, misvatting: i.naam === 'broomthymolblauw' ? 'indicator-omslag-bij-7' : 'indicator-keuze' })),
      ],
      stappen: [...stappenAlg, `Bij het equivalentiepunt is er alleen zout (zwakke base): pH = ½pK_w + ½pK_a + ½log C_s = ${dec(eq, 2)} (C_s = 0,5 M door verdunning).`, `Kies de indicator met de kleuromslag rond pH ${dec(eq, 2)}: ${juist.naam}.`],
      redeneringen: redeneringen(
        `Equivalentiepunt bij pH ${dec(eq, 2)} (zout van een zwak zuur is basisch); ${juist.naam} slaat om tussen ${dec(juist.omslagVan, 1)} en ${dec(juist.omslagTot, 1)}.`,
        { tekst: `${juist.naam}, want die indicator gebruik je altijd bij titraties met NaOH.`, waarom: 'Foute reden: de keuze hangt af van de pH van het equivalentiepunt.' },
        { tekst: `Het equivalentiepunt ligt bij pH ${dec(eq, 2)}, dus ${andere[0].naam}.`, waarom: 'De pH van het equivalentiepunt klopt, de gekozen indicator slaat daar niet om.' },
        { tekst: 'Bij het equivalentiepunt is alles geneutraliseerd, dus pH 7: kies een indicator met omslag rond 7.', waarom: 'Verwisseld principe: pH 7 geldt alleen voor sterk zuur + sterke base.' },
      ),
      rubriek: rubriek('pH van het equivalentiepunt (basisch, zout van zwak zuur)', 'Omslaggebied rond die pH', 'Juiste indicator'),
      modelantwoord: `Bij het equivalentiepunt is er alleen zout; acetaatachtige zouten zijn basisch: pH ≈ ${dec(eq, 2)}. ${juist.naam} slaat om tussen ${dec(juist.omslagVan, 1)} en ${dec(juist.omslagTot, 1)}.`,
      bron: `${(OVERIG['zb-ind-keuze'] as { bron: string }).bron}; ${juist.bron}`,
      controle: { soort: 'tit', verwacht: juist.naam },
    }
  }
  const g = vraag === 'start' ? gebieden[0] : vraag === 'half' ? gebieden[1] : vraag === 'eq' ? gebieden[2] : gebieden[3]
  const fouten: Fout[] = [
    { waarde: 7, misvatting: 'equivalentiepunt-altijd-7', waarom: 'pH 7 bij het equivalentiepunt geldt alleen voor sterk zuur + sterke base.' },
    { waarde: pKa, misvatting: 'formule-verwisseld', waarom: 'pH = pK_a geldt halfweg (buffergebied), waar evenveel zuur als zout is.' },
    { waarde: pKa / 2, misvatting: 'formule-verwisseld', waarom: '½pK_a is de pH van het startpunt (zwak zuur van 1 M).' },
    ...(vraag === 'eq' ? [{ waarde: eqPH(pKa, 1), misvatting: 'verdunning-vergeten', waarom: 'De verdunning is vergeten: bij het equivalentiepunt is C_s = 0,5 M (V_a = V_b).' }] : []),
    ...(vraag === 'overmaat' ? [{ waarde: 14 + log(f - 1), misvatting: 'verdunning-vergeten', waarom: 'Delen door het totale volume V_a + V_b (verdunning) is vergeten.' }, { waarde: 14, misvatting: 'formule-verwisseld', waarom: 'pH 14 bereik je pas asymptotisch bij heel veel base: eerst de OH⁻ aftrekken die met het zuur reageerde.' }] : []),
  ]
  const label = { start: 'bij het begin (0 mL NaOH)', half: `na ${fmt(Va / 2, 3)} mL NaOH`, eq: `na ${Va} mL NaOH`, overmaat: `na ${fmt(f * Va, 3)} mL NaOH` }[vraag]
  return {
    ...basis, moeilijkheid: vraag === 'overmaat' ? 3 : 2,
    variant: `tit|${vraag}|${pKa}|${Va}|${vraag === 'overmaat' ? f : ''}`,
    stam: `${stamBasis} Wat is de pH ${label}?`,
    opties: pHOpties(g.ph, fouten, rng, 0.3),
    stappen: [...stappenAlg, `${label.charAt(0).toUpperCase() + label.slice(1)}: ${g.label}.`, `${g.uitleg}.`],
    redeneringen: redeneringen(
      `Het gebied bepaalt de formule: ${g.label}; ${g.uitleg}.`,
      { tekst: `pH ${dec(g.ph, 2)}, want tijdens een titratie stijgt de pH altijd gelijkmatig met het volume base.`, waarom: 'Foute reden: de curve is niet lineair; elk gebied heeft een eigen formule.' },
      { tekst: `Dit is het ${g.label}, dus pH = ${dec(g === gebieden[2] ? 7 : g === gebieden[1] ? pKa / 2 : pKa, 2)}.`, waarom: 'Het gebied klopt, maar de bijhorende formule niet.' },
      { tekst: 'Bij het equivalentiepunt is het zuur volledig geneutraliseerd, dus de pH is daar 7 en daarna stijgt hij lineair.', waarom: 'Verwisseld principe: het zout van een zwak zuur is een base: het equivalentiepunt is basisch.' },
    ),
    rubriek: rubriek('Gebied herkend (volume t.o.v. V_eq)', 'Juiste formule voor dat gebied (met verdunning)', 'Juiste pH'),
    modelantwoord: `V_eq = ${Va} mL. ${label.charAt(0).toUpperCase() + label.slice(1)}: ${g.label}; ${g.uitleg}.`,
    figuur: { soort: 'titratiecurve', data: fig, alt: 'Titratiecurve van een zwak zuur met NaOH' },
    controle: { soort: 'pH', juist: g.ph, dec: 2, sub: `tit-${vraag}` },
  }
}

// ---------- aminozuren ----------
type AZ = (typeof AMINOZUREN)[number]
const pKas = (a: AZ) => (a.pKa as { waarde: number }[]).map((p) => p.waarde)
/** Lading van de volledig geprotoneerde vorm: +1 (Ala, Cys, Tyr, Asp). */
export function nettolading(pk: number[], pH: number): number {
  // fracties van de n+1 vormen (0 = volledig geprotoneerd, lading +1 − i)
  const h = 10 ** -pH
  const termen = [1]
  for (let i = 0; i < pk.length; i++) termen.push(termen[i] * (10 ** -pk[i] / h))
  const som = termen.reduce((s, t) => s + t, 0)
  return termen.reduce((s, t, i) => s + (t / som) * (1 - i), 0)
}
const PI_INDEX = (a: AZ) => (a.afk === 'Asp' ? [0, 1] : [0, 1])

function aminozuurOpgave(rng: Rng): Opgave {
  const vorm = kies(['pI', 'pI', 'lading', 'eiwit'] as const, rng)
  const basis = { hoofdstuk: 'CH7' as const, sectie: 'ch7-7-11-aminozuren', vaardigheid: 'zuurbase' as const, klassieker: true }
  if (vorm === 'eiwit') {
    const pH = kies([5, 5.5, 6, 6.5, 7, 7.4, 8], rng)
    const pk = 4
    const fr = 10 ** (pk - pH) / (1 + 10 ** (pk - pH))
    const pct = (x: number) => `${fmt(100 * x, 2)} %`
    return {
      ...basis, moeilijkheid: 2,
      variant: `az|eiwit|${pH}`,
      stam: `In een eiwit is van asparaginezuur alleen de zijketen-COOH (pK_a ≈ 4) nog deprotoneerbaar. Welk percentage van die zijketens is bij pH ${dec(pH, 1)} in de zure (ongeladen) vorm?`,
      opties: getalOpties(fr, [
        { waarde: 1 - fr, misvatting: 'fracties-verwisseld', waarom: 'Dat is het gedissocieerde (negatieve) deel.' },
        { waarde: 10 ** (pH - pk) / 100, misvatting: 'fracties-verwisseld', waarom: 'Verhouding omgedraaid: [zuur]/[gedissocieerd] = 10^(pK_a − pH).' },
        { waarde: 0.5, misvatting: 'formule-verwisseld', waarom: '50 % geldt alleen bij pH = pK_a.' },
      ], pct, rng, (p, q) => Math.abs(log(p) - log(q)) < 0.3),
      stappen: ['Bufferformule: pH = pK_a − log([zuur]/[gedissocieerd]).', `[zuur]/[gedissocieerd] = 10^(${pk} − ${dec(pH, 1)}) = ${kGetal(10 ** (pk - pH), 2)}.`, `Fractie zuur = verhouding/(1 + verhouding) = ${pct(fr)}.`, 'Asp is in het eiwit dus (bijna) volledig negatief geladen: belangrijk voor structuur en functie.'],
      redeneringen: redeneringen(
        `pH ligt ${dec(pH - pk, 1)} eenheden boven pK_a: [zuur]/[gedissocieerd] = 10^(${pk} − ${dec(pH, 1)}), dus ${pct(fr)} zuur.`,
        { tekst: `${pct(fr)}, want in een eiwit zijn alle zure groepen geneutraliseerd door de peptidebinding.`, waarom: 'Foute reden: de zijketen blijft deprotoneerbaar; alleen de ruggengraat-COOH verdwijnt in de peptidebinding.' },
        { tekst: `[zuur]/[gedissocieerd] = 10^(${pk} − ${dec(pH, 1)}), dus ${pct(1 - fr)} is zuur.`, waarom: 'Verhouding juist, maar de fractie van de verkeerde vorm genomen.' },
        { tekst: 'Bij neutrale pH is een aminozuur een zwitterion met netto lading 0: de zijketen is dus ook neutraal.', waarom: 'Verwisseld principe: de zijketen-COOH (pK_a 4) is bij neutrale pH gedissocieerd en negatief.' },
      ),
      rubriek: rubriek('Alleen de zijketen-pK_a telt in een eiwit', 'Bufferformule voor de verhouding', 'Fractie zuur berekend'),
      modelantwoord: `pH = pK_a − log([zuur]/[gedissocieerd]) ⇒ [zuur]/[gedissocieerd] = 10^(${pk} − ${dec(pH, 1)}); fractie zuur = ${pct(fr)}. De zijketen is bijna volledig negatief.`,
      bron: (AMINOZUREN.find((a) => a.afk === 'Asp')!).bron,
      controle: { soort: 'az', verwacht: pct(fr) },
    }
  }
  const a = kies(AMINOZUREN, rng)
  const pk = pKas(a)
  if (vorm === 'pI') {
    const [i, j] = PI_INDEX(a)
    const pI = (pk[i] + pk[j]) / 2
    const fouten: Fout[] = pk.length === 3
      ? [
        { waarde: (pk[0] + pk[2]) / 2, misvatting: 'pi-pka1-pka3', waarom: 'De pI ligt tussen de twee pK_a\'s aan weerszijden van de neutrale vorm (zwitterion), niet tussen pK_a1 en pK_a3.' },
        { waarde: (pk[1] + pk[2]) / 2, misvatting: 'pi-verkeerde-pka', waarom: `Dat is het midden tussen pK_a2 en pK_a3${a.afk === 'Asp' ? ' (het tweede equivalentiepunt)' : ''}: daar is de netto lading −1, niet 0.` },
        { waarde: (pk[0] + pk[1] + pk[2]) / 3, misvatting: 'pi-verkeerde-pka', waarom: 'De pI is geen gemiddelde van alle pK_a\'s.' },
      ]
      : [
        { waarde: 7, misvatting: 'ph-neutraal-altijd-7', waarom: 'Netto lading 0 betekent niet pH 7: de pI hangt af van de pK_a\'s.' },
        { waarde: pk[1] - pk[0], misvatting: 'formule-verwisseld', waarom: 'pI is het gemiddelde van de twee pK_a\'s, niet hun verschil.' },
      ]
    return {
      ...basis, moeilijkheid: pk.length === 3 ? 2 : 1, teControleren: a.afgeleid_pI ? true : undefined,
      variant: `az|pI|${a.afk}`,
      stam: `${String(a.naam).charAt(0).toUpperCase() + String(a.naam).slice(1)} (${a.afk}) heeft pK_a-waarden ${pk.map((p) => dec(p, 2)).join('; ')}. Wat is de iso-elektrische pH (pI)?`,
      opties: pHOpties(pI, fouten, rng, 0.2),
      stappen: [
        `De vormen van ${a.afk}: +1 → 0 (zwitterion) → −1${pk.length === 3 ? ' → −2' : ''}.`,
        `Het zwitterion (netto 0) bestaat tussen pK_a${i + 1} = ${dec(pk[i], 2)} en pK_a${j + 1} = ${dec(pk[j], 2)}${a.afk === 'Asp' ? ' (beide carboxylgroepen)' : ''}.`,
        `pI = (${dec(pk[i], 2)} + ${dec(pk[j], 2)})/2 = ${dec(pI, 2)}.`,
      ],
      redeneringen: redeneringen(
        `Neem de twee pK_a's aan weerszijden van de neutrale vorm: pI = (${dec(pk[i], 2)} + ${dec(pk[j], 2)})/2 = ${dec(pI, 2)}.`,
        { tekst: `pI = ${dec(pI, 2)}, want je neemt altijd blindweg pK_a1 en pK_a2.`, waarom: 'Juist getal, foute reden: het zijn de pK_a\'s rond het zwitterion (bij een basische zijketen liggen ze hoger).' },
        { tekst: `Het zwitterion ligt tussen pK_a${i + 1} en pK_a${j + 1}, dus pI = (${dec(pk[i], 2)} + ${dec(pk[pk.length - 1], 2)})/2 = ${dec((pk[i] + pk[pk.length - 1]) / 2, 2)}.`, waarom: 'Juiste aanpak, maar de verkeerde pK_a ingevuld.' },
        { tekst: 'De pI is de pH waarbij het aminozuur neutraal is, dus 7.', waarom: 'Verwisseld principe: netto lading 0 hangt af van de pK_a\'s, niet van pH 7.' },
      ),
      rubriek: rubriek('Vormen en ladingen opgesomd', 'De twee pK_a\'s rond het zwitterion gekozen', 'pI berekend'),
      modelantwoord: `Het zwitterion (netto 0) ligt tussen pK_a${i + 1} en pK_a${j + 1}: pI = (${dec(pk[i], 2)} + ${dec(pk[j], 2)})/2 = ${dec(pI, 2)}.`,
      bron: a.bron,
      controle: { soort: 'pH', juist: pI, dec: 2, sub: 'pI' },
    }
  }
  // nettolading: alleen bij een pH waar twee vormen domineren (bufferformule toegelaten)
  if (a.afk === 'Tyr') throw new Error('Tyr: pK_a2 en pK_a3 te dicht')
  const k = kies(a.afk === 'Asp' ? [2] : [0, pk.length - 1], rng)
  const pH = Math.round((pk[k] + kies([-0.6, -0.3, 0, 0.3, 0.6, 1], rng)) * 100) / 100
  const exact = nettolading(pk, pH)
  const r = 10 ** (pk[k] - pH) // [geprotoneerd]/[gedeprotoneerd] van dit paar
  const frP = r / (1 + r)
  const ladingP = 1 - k
  const benadering = frP * ladingP + (1 - frP) * (ladingP - 1)
  if (Math.abs(benadering - exact) > 0.02) throw new Error('drie vormen tegelijk')
  const fouten: Fout[] = [
    { waarde: (1 - frP) * ladingP + frP * (ladingP - 1), misvatting: 'fracties-verwisseld', waarom: 'De fracties van de twee vormen zijn verwisseld.' },
    { waarde: ladingP - 0.5, misvatting: 'formule-verwisseld', waarom: 'Half-half (lading in het midden) geldt alleen bij pH = pK_a.' },
    { waarde: 0, misvatting: 'ph-neutraal-altijd-7', waarom: 'Netto 0 geldt alleen bij de pI.' },
    { waarde: ladingP, misvatting: 'dissociatie-vergeten', waarom: 'Dat is de lading van één vorm: de nettolading is de som van fractie × lading.' },
    { waarde: ladingP - 1, misvatting: 'dissociatie-vergeten', waarom: 'Dat is de lading van één vorm: de nettolading is de som van fractie × lading.' },
    ...[0.3, -0.3, 0.6, -0.6].map((d) => ({ waarde: exact + d, misvatting: 'rekenfout-factor', waarom: 'De verhouding 10^(pK_a − pH) is fout omgezet in fracties: één pH-eenheid is een factor 10.' })),
  ].filter((x) => x.waarde <= 1 && x.waarde >= 1 - pk.length)
  return {
    ...basis, moeilijkheid: 3, sectie: 'ch7-7-11-aminozuren',
    variant: `az|lading|${a.afk}|${pH}`,
    stam: `${String(a.naam).charAt(0).toUpperCase() + String(a.naam).slice(1)} (${a.afk}, pK_a = ${pk.map((p) => dec(p, 2)).join('; ')}; volledig geprotoneerde vorm +1). Wat is de nettolading bij pH ${dec(pH, 2)}?`,
    opties: getalOpties(exact, fouten.filter((x) => Math.abs(x.waarde - exact) > 0.05), (v) => (v > 0.0049 ? '+' : v < -0.0049 ? '−' : '') + dec(Math.abs(v), 2), rng, (p, q) => Math.abs(p - q) < 0.08),
    stappen: [
      `Bij pH ${dec(pH, 2)} komen vooral de vormen met lading ${ladingP > 0 ? '+' : ''}${ladingP} en ${ladingP - 1} voor (rond pK_a${k + 1} = ${dec(pk[k], 2)}; de andere pK_a's liggen ver genoeg weg).`,
      `Bufferformule: [vorm ${ladingP > 0 ? '+' : ''}${ladingP}]/[vorm ${ladingP - 1}] = 10^(${dec(pk[k], 2)} − ${dec(pH, 2)}) = ${kGetal(r, 3)}.`,
      `Fracties: ${dec(frP, 3)} en ${dec(1 - frP, 3)}.`,
      `Nettolading = ${dec(frP, 3)} × (${ladingP}) + ${dec(1 - frP, 3)} × (${ladingP - 1}) = ${dec(exact, 2)}.`,
    ],
    redeneringen: redeneringen(
      `Rond pK_a${k + 1} domineren twee vormen; verhouding 10^(pK_a − pH) = ${kGetal(r, 3)}, fracties ${dec(frP, 2)}/${dec(1 - frP, 2)}, lading = Σ fractie × lading = ${dec(exact, 2)}.`,
      { tekst: `${dec(exact, 2)}, want boven de pI is de lading altijd ongeveer −1 en eronder +1.`, waarom: 'Foute reden: de lading verandert geleidelijk met de pH; reken met de fracties.' },
      { tekst: `Fracties ${dec(frP, 2)} (lading ${ladingP}) en ${dec(1 - frP, 2)} (lading ${ladingP - 1}), dus de lading is ${dec(ladingP, 0)}.`, waarom: 'Fracties juist, maar niet gewogen: nettolading = Σ fractie × lading.' },
      { tekst: 'De bufferformule mag je voor elk aminozuur bij elke pH gebruiken, ook als de pK_a\'s dicht bij elkaar liggen.', waarom: 'Verwisseld: alleen als de pK_a\'s minstens 2 eenheden uiteen liggen komen er maar twee vormen tegelijk voor (niet bij Tyr).' },
    ),
    rubriek: rubriek('De twee vormen rond de juiste pK_a', 'Fracties uit de bufferformule', 'Nettolading = Σ fractie × lading'),
    modelantwoord: `Rond pK_a${k + 1} = ${dec(pk[k], 2)}: verhouding ${kGetal(r, 3)}, fracties ${dec(frP, 3)} en ${dec(1 - frP, 3)}; nettolading = ${dec(exact, 2)}.`,
    bron: a.bron,
    controle: { soort: 'lading', juist: exact, pk: pk.join(','), pH },
  }
}

// ---------- methylrood ----------
const MR = INDICATOREN.find((i) => i.naam === 'methylrood')!
function indicatorOpgave(rng: Rng): Opgave {
  const pKIn = MR.pKIn
  const basis = { hoofdstuk: 'CH7' as const, sectie: 'ch7-7-12-indicatoren', vaardigheid: 'zuurbase' as const, bron: MR.bron }
  if (kans(0.5, rng)) {
    const pH = kies([1.5, 2, 3, 3.5, 4, 5.1, 6.5, 7, 7.4, 8, 9, 11], rng)
    const kleur = pH < 4.1 ? 'rood' : pH > 6.1 ? 'geel' : 'oranje'
    const opties: Optie[] = (['rood', 'oranje', 'geel', 'kleurloos'] as const).map((k) => ({
      tekst: k.charAt(0).toUpperCase() + k.slice(1), juist: k === kleur,
      waarom: k === kleur ? `pH ${dec(pH, 1)} ${kleur === 'rood' ? '< 4,1: geprotoneerde vorm' : kleur === 'geel' ? '> 6,1: gedissocieerde vorm' : '= pK_In: beide vormen even talrijk'}.` : k === 'kleurloos' ? 'Methylrood is nooit kleurloos: rood (HIn) of geel (In⁻).' : `Bij pH ${dec(pH, 1)} is methylrood ${kleur}.`,
      misvatting: k === kleur ? undefined : k === 'kleurloos' ? 'indicator-keuze' : (k === 'rood') === pH > 5.1 ? 'lechatelier-richting-omgekeerd' : 'indicator-omslag-bij-7',
    }))
    return {
      ...basis, moeilijkheid: 1,
      variant: `ind|kleur|${pH}`,
      stam: `Methylrood (pK_In = 5,1) is rood in zuur milieu en geel in basisch milieu. Welke kleur zie je bij pH ${dec(pH, 1)}?`,
      opties,
      stappen: ['HIn (rood) + H₂O ⇌ In⁻ (geel) + H₃O⁺; omslag bij pH = pK_In = 5,1 (50/50: oranje).', 'Een duidelijke kleur vraagt een factor 10: rood onder pH 4,1, geel boven 6,1.', `pH ${dec(pH, 1)}: ${kleur}.`],
      redeneringen: redeneringen(
        `Bufferformule: bij pH ${dec(pH, 1)} is [In⁻]/[HIn] = 10^(${dec(pH, 1)} − 5,1) = ${kGetal(10 ** (pH - pKIn), 2)}, dus ${kleur}.`,
        { tekst: `${kleur}, want ${pH < 7 ? 'zure oplossingen kleuren altijd rood' : 'basische oplossingen kleuren altijd geel'}.`, waarom: 'Foute reden: de kleur hangt af van de pH tegenover pK_In (5,1), niet van 7.' },
        { tekst: `[In⁻]/[HIn] = ${kGetal(10 ** (pH - pKIn), 2)}, dus vooral ${kleur === 'geel' ? 'de rode' : 'de gele'} vorm.`, waarom: 'Verhouding juist, maar verkeerd gelezen: In⁻ is geel.' },
        { tekst: 'De indicator slaat altijd om bij pH 7 (neutraal).', waarom: 'Verwisseld principe: de omslag ligt bij pH = pK_In.' },
      ),
      rubriek: rubriek('Omslag bij pK_In = 5,1', 'Factor 10 = 1 pH-eenheid voor een duidelijke kleur', 'Juiste kleur'),
      modelantwoord: `Omslag bij pH = pK_In = 5,1; rood onder 4,1, geel boven 6,1. Bij pH ${dec(pH, 1)}: ${kleur}.`,
      controle: { soort: 'ind', verwacht: kleur.charAt(0).toUpperCase() + kleur.slice(1) },
    }
  }
  const pH = kies([3.1, 3.6, 4.1, 4.6, 5.6, 6.1, 6.6, 7.1], rng)
  const r = 10 ** (pH - pKIn)
  return {
    ...basis, moeilijkheid: 2,
    variant: `ind|ratio|${pH}`,
    stam: `Methylrood (pK_In = 5,1): de gedissocieerde vorm In⁻ is geel, HIn rood. Hoeveel keer talrijker is de gele vorm dan de rode bij pH ${dec(pH, 1)}?`,
    opties: getalOpties(r, [
      { waarde: 1 / r, misvatting: 'fracties-verwisseld', waarom: 'Verhouding omgedraaid: bij pH > pK_In is In⁻ in de meerderheid.' },
      { waarde: Math.abs(pH - pKIn) || 1, misvatting: 'log-ln-verward', waarom: 'Het verschil in pH is de logaritme van de verhouding: neem 10 tot die macht.' },
    ], (v) => kGetal(v, 2), rng, (p, q) => Math.abs(log(p) - log(q)) < 0.2),
    stappen: ['Bufferformule: pH = pK_In − log([HIn]/[In⁻]).', `log([In⁻]/[HIn]) = ${dec(pH, 1)} − 5,1 = ${dec(pH - pKIn, 1)}.`, `[In⁻]/[HIn] = ${kGetal(r, 2)}.`],
    redeneringen: redeneringen(
      `[In⁻]/[HIn] = 10^(pH − pK_In) = 10^${dec(pH - pKIn, 1)} = ${kGetal(r, 2)}.`,
      { tekst: `${kGetal(r, 2)}, want elke pH-eenheid verdubbelt de gele vorm.`, waarom: 'Eén pH-eenheid is een factor 10, niet 2.' },
      { tekst: `log([In⁻]/[HIn]) = ${dec(pH - pKIn, 1)}, dus [HIn]/[In⁻] = ${kGetal(r, 2)}.`, waarom: 'Laatste stap: de verhouding is omgedraaid.' },
      { tekst: 'De verhouding is altijd 1 bij een indicator, omdat hij in een heel kleine hoeveelheid wordt toegevoegd.', waarom: 'Verwisseld: de kleine hoeveelheid zorgt dat de indicator de pH niet beïnvloedt, niet dat de verhouding vast ligt.' },
    ),
    rubriek: rubriek('Bufferformule voor de indicator', 'Verhouding 10^(pH − pK_In)', 'Juiste richting (geel/rood)'),
    modelantwoord: `[In⁻]/[HIn] = 10^(${dec(pH, 1)} − 5,1) = ${kGetal(r, 2)}.`,
    controle: { soort: 'ind', verwacht: kGetal(r, 2) },
  }
}

// ---------- ladingsbalans (SLIM) ----------
type Deeltje = { f: string; lading: number }
const LB_ZOUTEN: { formule: string; ionen: Deeltje[] }[] = [
  { formule: 'NaCl', ionen: [{ f: 'Na⁺', lading: 1 }, { f: 'Cl⁻', lading: -1 }] },
  { formule: 'CaCl₂', ionen: [{ f: 'Ca²⁺', lading: 2 }, { f: 'Cl⁻', lading: -1 }] },
  { formule: 'MgCl₂', ionen: [{ f: 'Mg²⁺', lading: 2 }, { f: 'Cl⁻', lading: -1 }] },
  { formule: 'Na₂SO₄', ionen: [{ f: 'Na⁺', lading: 1 }, { f: 'SO₄²⁻', lading: -2 }, { f: 'HSO₄⁻', lading: -1 }] },
  { formule: 'K₂SO₄', ionen: [{ f: 'K⁺', lading: 1 }, { f: 'SO₄²⁻', lading: -2 }, { f: 'HSO₄⁻', lading: -1 }] },
  { formule: 'CH₃COONa', ionen: [{ f: 'Na⁺', lading: 1 }, { f: 'CH₃COO⁻', lading: -1 }] },
  { formule: 'NaF', ionen: [{ f: 'Na⁺', lading: 1 }, { f: 'F⁻', lading: -1 }] },
  { formule: 'Ca(NO₃)₂', ionen: [{ f: 'Ca²⁺', lading: 2 }, { f: 'NO₃⁻', lading: -1 }] },
  { formule: 'NH₄Cl', ionen: [{ f: 'NH₄⁺', lading: 1 }, { f: 'Cl⁻', lading: -1 }] },
]
const term = (d: Deeltje, metFactor: boolean) => `${metFactor && Math.abs(d.lading) > 1 ? Math.abs(d.lading) : ''}[${d.f}]`
export function ladingsbalans(ionen: Deeltje[], metFactor = true): string {
  const alle = [{ f: 'H₃O⁺', lading: 1 }, ...ionen, { f: 'OH⁻', lading: -1 }]
  const pos = alle.filter((d) => d.lading > 0).map((d) => term(d, metFactor))
  const neg = alle.filter((d) => d.lading < 0).map((d) => term(d, metFactor))
  return `${pos.join(' + ')} = ${neg.join(' + ')}`
}
function ladingsbalansOpgave(rng: Rng): Opgave {
  const z = kies(LB_ZOUTEN, rng)
  const juist = ladingsbalans(z.ionen)
  const meervoudig = z.ionen.some((d) => Math.abs(d.lading) > 1)
  const fouten = [
    ...(meervoudig ? [{ tekst: ladingsbalans(z.ionen, false), misvatting: 'ladingsbalans-factor-vergeten', waarom: 'Meervoudig geladen ionen tellen met hun lading: Ca²⁺ of SO₄²⁻ telt twee keer.' }] : []),
    { tekst: ladingsbalans(z.ionen).replace('[H₃O⁺] + ', '').replace(' + [OH⁻]', ''), misvatting: 'ladingsbalans-lading-vergeten', waarom: 'H₃O⁺ en OH⁻ uit de autoprotolyse horen ook in de ladingsbalans.' },
    { tekst: (() => { const [l, r] = juist.split(' = '); return `${l} + ${r} = 0` })(), misvatting: 'ladingsbalans-lading-vergeten', waarom: 'De ladingsbalans zegt: som van de positieve ladingen = som van de negatieve, niet dat alle concentraties samen nul zijn.' },
    { tekst: `[H₃O⁺] = [OH⁻]`, misvatting: 'zout-altijd-neutraal', waarom: 'Dat geldt in zuiver water; de ionen van het zout moeten er ook in.' },
  ]
  const opties = tekstOpties({ tekst: juist, waarom: 'Som van alle positieve ladingen = som van alle negatieve ladingen, meervoudige ladingen met hun factor.' }, fouten)
  return {
    hoofdstuk: 'CH7', sectie: 'ch7-7-4-evenwichtsberekeningen-slim', vaardigheid: 'zuurbase', moeilijkheid: 2,
    variant: `lb|${z.formule}`,
    stam: `Je lost ${z.formule} op in water. Welke vergelijking is de ladingsbalans (L van SLIM)?${z.formule.includes('SO₄') ? ' (Sulfaat kan een proton opnemen tot HSO₄⁻.)' : ''}`,
    opties,
    stappen: ['Geladen deeltjes in de oplossing: H₃O⁺ en OH⁻ (autoprotolyse) plus de ionen van het zout' + (z.formule.includes('SO₄') ? ' (ook HSO₄⁻).' : '.'), 'De oplossing is gemaakt uit neutrale stoffen en blijft neutraal: Σ positieve ladingen = Σ negatieve ladingen.', meervoudig ? 'Meervoudig geladen ionen vermenigvuldig je met hun lading.' : 'Alle ionen zijn enkelvoudig geladen: geen factoren.', `Ladingsbalans: ${juist}.`],
    redeneringen: redeneringen(
      `Alle geladen deeltjes (ook H₃O⁺ en OH⁻), elk × zijn lading: ${juist}.`,
      { tekst: `${juist}, want de ladingsbalans is hetzelfde als de massabalans.`, waarom: 'Foute reden: de ladingsbalans gaat over ladingen, de massabalans over atomen/inputhoeveelheden (soms valt het samen, niet altijd).' },
      { tekst: `De geladen deeltjes zijn H₃O⁺, OH⁻ en ${z.ionen.map((d) => d.f).join(', ')}, dus ${meervoudig ? ladingsbalans(z.ionen, false) : `[H₃O⁺] = [OH⁻]`}.`, waarom: meervoudig ? 'De deeltjes zijn juist opgesomd, maar de lading (factor 2) is vergeten.' : 'De deeltjes zijn juist opgesomd, maar niet allemaal in de balans gezet.' },
      { tekst: 'Water is het solvent en de oplossing neutraal, dus de ladingsbalans is [H₃O⁺] = [OH⁻].', waarom: 'Verwisseld: dat is zuiver water; elk ion van het zout telt mee.' },
    ),
    rubriek: rubriek('Alle geladen deeltjes (ook H₃O⁺ en OH⁻)', 'Factor voor meervoudige ladingen', 'Positief = negatief'),
    modelantwoord: `De oplossing blijft elektrisch neutraal: ${juist}.`,
    bron: 'H7 › 7.4 Evenwichtsberekeningen: de SLIM-methode (ladingsbalans; let op de factor bij meervoudige ladingen); 7.10 (H₂SO₄)',
    controle: { soort: 'lb', verwacht: juist },
  }
}

// ---------- sterkte van zuren ----------
const STERKTE = OVERIG['zb-sterkte-grenzen'] as { bron: string }
function sterkteOpgave(rng: Rng): Opgave {
  const exp = geheel(-17, 3, rng)
  const Ka = kies([1, 2, 5], rng) * 10 ** exp
  if (Math.abs(log(Ka) + 14) < 0.35 || Math.abs(log(Ka)) < 0.35) throw new Error('grensgeval')
  const klasse = Ka < 1e-14 ? 'geen' : Ka < 1 ? 'zwak' : 'sterk'
  const Kb = KW / Ka
  const TEKST = { geen: 'Geen zure eigenschap in water (K_a < K_a van water)', zwak: 'Zwak zuur: het dissocieert gedeeltelijk', sterk: 'Sterk zuur: volledig gedissocieerd (sterker dan H₃O⁺)' }
  const opties: Optie[] = (['geen', 'zwak', 'sterk'] as const).map((k) => ({ tekst: TEKST[k], juist: k === klasse, waarom: k === klasse ? `K_a = ${wet(Ka, 1)}: ${k === 'geen' ? '< 10⁻¹⁴' : k === 'zwak' ? 'tussen 10⁻¹⁴ en 1' : '> 1'}.` : `K_a = ${wet(Ka, 1)} ligt ${klasse === 'geen' ? 'onder 10⁻¹⁴' : klasse === 'zwak' ? 'tussen 10⁻¹⁴ en 1' : 'boven 1'}.`, misvatting: k === klasse ? undefined : k === 'sterk' || klasse === 'sterk' ? 'zwak-als-sterk' : 'base-van-sterk-zuur-is-base' }))
  opties.push({ tekst: `Zwak zuur, en zijn geconjugeerde base is even sterk (K_b = K_a)`, juist: false, waarom: `K_a · K_b = K_w: K_b = ${wet(Kb, 1)}; hoe sterker het zuur, hoe zwakker de base.`, misvatting: 'base-van-sterk-zuur-is-base' })
  return {
    hoofdstuk: 'CH7', sectie: 'ch7-7-3-sterkte-zuren', vaardigheid: 'zuurbase', moeilijkheid: 1,
    variant: `sterkte|${Ka}`,
    stam: `Een zuur HA heeft in water K_a = ${wet(Ka, 1)}. Hoe gedraagt het zich?`,
    opties,
    stappen: ['Indeling (dia H7 10): K_a < 10⁻¹⁴ geen zuur, 10⁻¹⁴–1 zwak, > 1 sterk (sterker dan H₃O⁺, K_a = 1).', `K_a = ${wet(Ka, 1)}: ${klasse === 'geen' ? 'geen zuur' : klasse}.`, `Geconjugeerde base: K_b = K_w/K_a = ${wet(Kb, 1)}.`],
    redeneringen: redeneringen(
      `Vergelijk met H₂O (10⁻¹⁴) en H₃O⁺ (1): K_a = ${wet(Ka, 1)} → ${TEKST[klasse].toLowerCase()}; K_b van A⁻ = ${wet(Kb, 1)}.`,
      { tekst: `${TEKST[klasse]}, want ${klasse === 'sterk' ? 'alle zuren met een H in de formule zijn sterk' : 'organische zuren zijn altijd zwak'}.`, waarom: 'Foute reden: de waarde van K_a (tegenover 10⁻¹⁴ en 1) beslist.' },
      { tekst: `K_a = ${wet(Ka, 1)} ligt ${klasse === 'geen' ? 'onder 10⁻¹⁴' : klasse === 'zwak' ? 'tussen 10⁻¹⁴ en 1' : 'boven 1'}, dus ${TEKST[klasse === 'zwak' ? 'sterk' : 'zwak'].toLowerCase()}.`, waarom: 'De vergelijking klopt, het besluit niet.' },
      { tekst: 'Een sterk zuur heeft een sterke geconjugeerde base.', waarom: 'Verwisseld: K_a · K_b = K_w, dus een sterk zuur heeft een zeer zwakke base.' },
    ),
    rubriek: rubriek('Grenzen 10⁻¹⁴ en 1', 'Juiste indeling', 'K_a · K_b = K_w'),
    modelantwoord: `K_a = ${wet(Ka, 1)}: ${TEKST[klasse].toLowerCase()}. K_b van A⁻ = K_w/K_a = ${wet(Kb, 1)}.`,
    bron: STERKTE.bron,
    controle: { soort: 'sterkte', verwacht: TEKST[klasse] },
  }
}

export const ZUURBASE_GENERATOREN: Generator[] = [
  { id: 'ch:gen:ph-zuur', titel: 'pH van een zuur (de vijf gevallen, H₂SO₄)', hoofdstuk: 'CH7', vaardigheid: 'zuurbase', sectie: 'ch7-7-5-enkelvoudige-zuren', maak: (rng) => metHerkansing(() => phZuurOpgave(rng)) },
  { id: 'ch:gen:ph-base', titel: 'pH van een base of basisch zout', hoofdstuk: 'CH7', vaardigheid: 'zuurbase', sectie: 'ch7-7-6-enkelvoudige-basen', maak: (rng) => metHerkansing(() => phBaseOpgave(rng)) },
  { id: 'ch:gen:zout', titel: 'Zouten: zuur, basisch of neutraal (erosie)', hoofdstuk: 'CH7', vaardigheid: 'zuurbase', sectie: 'ch7-7-7-zouten', klassieker: true, maak: (rng) => metHerkansing(() => zoutOpgave(rng)) },
  { id: 'ch:gen:buffer', titel: 'Buffers: pH, toevoegen, bloed, capaciteit', hoofdstuk: 'CH7', vaardigheid: 'zuurbase', sectie: 'ch7-7-9-buffers', maak: (rng) => metHerkansing(() => bufferOpgave(rng)) },
  { id: 'ch:gen:titratie', titel: 'Titratiecurve: vier gebieden en indicator', hoofdstuk: 'CH7', vaardigheid: 'zuurbase', sectie: 'ch7-7-8-titraties', maak: (rng) => metHerkansing(() => titratieOpgave(rng)) },
  { id: 'ch:gen:aminozuur', titel: 'Aminozuren: pI en nettolading', hoofdstuk: 'CH7', vaardigheid: 'zuurbase', sectie: 'ch7-7-11-aminozuren', klassieker: true, maak: (rng) => metHerkansing(() => aminozuurOpgave(rng)) },
  { id: 'ch:gen:indicator', titel: 'Indicator methylrood', hoofdstuk: 'CH7', vaardigheid: 'zuurbase', sectie: 'ch7-7-12-indicatoren', maak: (rng) => metHerkansing(() => indicatorOpgave(rng)) },
  { id: 'ch:gen:ladingsbalans', titel: 'Ladingsbalans (SLIM)', hoofdstuk: 'CH7', vaardigheid: 'zuurbase', sectie: 'ch7-7-4-evenwichtsberekeningen-slim', maak: (rng) => metHerkansing(() => ladingsbalansOpgave(rng)) },
  { id: 'ch:gen:zuursterkte', titel: 'Sterkte van zuren uit K_a', hoofdstuk: 'CH7', vaardigheid: 'zuurbase', sectie: 'ch7-7-3-sterkte-zuren', maak: (rng) => metHerkansing(() => sterkteOpgave(rng)) },
]
