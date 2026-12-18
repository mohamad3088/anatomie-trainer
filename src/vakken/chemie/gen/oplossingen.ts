// Oplossingen (H8): K_S → oplosbaarheid (1:1 en 1:2), neerslag na mengen (met verdunning), gemeenschappelijk ion,
// de- en remineralisatie (eigen SVG), colligatieve eigenschappen (kookpunt vergelijken, spaghettiwater), toniciteit
// (isotoon/hyper/hypo), Henry en Raoult. Getallen uit data/oplosbaarheid.ts; de waarheid wordt hier berekend.
import type { Rng } from '../../../lib/questions'
import { AR } from '../data/massa'
import { CONSTANTEN_OPL, HENRY, KS, MOLAIRE_MASSA, OSMOSE, OVERIG } from '../data/oplosbaarheid'
import type { Opgave, Optie } from '../types'
import { dec, fmt, geheel, getalOpties, kans, kies, metHerkansing, neem, redeneringen, rubriek, tekstOpties, wet, type Fout, type Generator } from './basis'

const ks = (id: string) => KS.find((k) => k.id === id)!
const M = (stof: string) => MOLAIRE_MASSA.find((m) => m.stof === stof)!.M_gmol
const KE = CONSTANTEN_OPL.find((c) => c.id === 'op-ke-water')!.Ke as number
const RBC = OSMOSE.find((o) => o.id === 'op-osmose-rbc')!
const C_ISO = RBC.C_isotoon_molL as number
const molL = (x: number) => `${wet(x, 3)} mol/L`

// ---------- K_S → S ----------
type Zout = { naam: string; ks: number; type: '11' | '12'; M?: number; bron: string; evenwicht: string }
const ZOUTEN_KS: Zout[] = [
  { naam: 'AgCl', ks: ks('op-ks-agcl').Ks, type: '11', M: AR.Ag + AR.Cl, bron: ks('op-ks-agcl').bron, evenwicht: 'AgCl(s) ⇌ Ag⁺ + Cl⁻' },
  { naam: 'CaF₂', ks: ks('op-ks-caf2').Ks, type: '12', M: AR.Ca + 2 * AR.F, bron: ks('op-ks-caf2').bron, evenwicht: 'CaF₂(s) ⇌ Ca²⁺ + 2 F⁻' },
  { naam: 'Ba(IO₃)₂', ks: ks('op-ks-baio3').Ks, type: '12', bron: ks('op-ks-baio3').bron, evenwicht: 'Ba(IO₃)₂(s) ⇌ Ba²⁺ + 2 IO₃⁻' },
]
export const sUitKs = (Ks: number, type: '11' | '12') => (type === '11' ? Math.sqrt(Ks) : Math.cbrt(Ks / 4))

function ksOpgave(rng: Rng): Opgave {
  const basis = { hoofdstuk: 'CH8' as const, sectie: 'ch8-8-4-neerslagvorming', vaardigheid: 'oplossingen' as const }
  if (kans(0.2, rng)) {
    // vergelijken: AgCl tegen CaF₂ (K_S niet rechtstreeks vergelijken)
    const a = ZOUTEN_KS[0], b = ZOUTEN_KS[1]
    const Sa = sUitKs(a.ks, a.type), Sb = sUitKs(b.ks, b.type)
    const best = Sa > Sb ? a : b
    const opties: Optie[] = [
      { tekst: `${best.naam}: S = ${molL(Math.max(Sa, Sb))} tegenover ${molL(Math.min(Sa, Sb))}`, juist: true, waarom: 'De oplosbaarheid volgt uit K_S met de stoichiometrie: √K_S voor AgCl, (K_S/4)^(1/3) voor CaF₂.' },
      { tekst: `${a.naam}, want zijn K_S is groter`, juist: false, waarom: 'K_S\'s van zouten met een andere stoichiometrie mag je niet rechtstreeks vergelijken.', misvatting: 'ks-direct-vergelijken' },
      { tekst: 'Even goed: beide zijn slecht oplosbare zouten met een K_S van dezelfde grootteorde', juist: false, waarom: `S verschilt een factor ${fmt(Sb / Sa, 2)}.`, misvatting: 'ks-is-oplosbaarheid' },
      { tekst: `${b.naam}, want S = √K_S = ${molL(Math.sqrt(b.ks))} is groter`, juist: false, waarom: 'Voor CaF₂ is K_S = 4S³, niet S²: juiste keuze toevallig, maar met de verkeerde S.', misvatting: 'stoichiometrie-ks-vergeten' },
    ]
    return {
      ...basis, moeilijkheid: 2, klassieker: true,
      variant: 'ks|vergelijk',
      stam: `K_S(AgCl) = 1,6·10⁻¹⁰ en K_S(CaF₂) = 4,0·10⁻¹¹. Welk zout is het best oplosbaar in zuiver water (in mol/L)?`,
      opties,
      stappen: ['AgCl: K_S = S², S = √K_S = ' + molL(Sa) + '.', 'CaF₂: K_S = S(2S)² = 4S³, S = (K_S/4)^(1/3) = ' + molL(Sb) + '.', `${best.naam} is beter oplosbaar, ook al is zijn K_S ${best === b ? 'kleiner' : 'groter'}.`],
      redeneringen: redeneringen(
        `S uit K_S met de stoichiometrie: AgCl ${molL(Sa)}, CaF₂ ${molL(Sb)}: ${best.naam} lost beter op.`,
        { tekst: `${best.naam}, want fluoriden lossen altijd beter op dan chloriden.`, waarom: 'Geen algemene regel: reken S uit K_S.' },
        { tekst: `S(AgCl) = ${molL(Sa)} en S(CaF₂) = ${molL(Sb)}, dus AgCl lost beter op.`, waarom: 'De S-waarden kloppen, het besluit niet.' },
        { tekst: 'Een grotere K_S betekent altijd een grotere oplosbaarheid, dus AgCl.', waarom: 'Verwisseld: dat geldt alleen voor zouten met dezelfde stoichiometrie.' },
      ),
      rubriek: rubriek('K_S-uitdrukking per zout met stoichiometrie', 'S berekend voor beide', 'Juiste vergelijking'),
      modelantwoord: `AgCl: S = √K_S = ${molL(Sa)}. CaF₂: K_S = 4S³ ⇒ S = ${molL(Sb)}. CaF₂ is beter oplosbaar, hoewel K_S kleiner is: K_S's van zouten met een andere stoichiometrie vergelijk je niet rechtstreeks.`,
      bron: ks('op-ks-caf2').bron,
      controle: { soort: 'ks', verwacht: `${best.naam}: S = ${molL(Math.max(Sa, Sb))} tegenover ${molL(Math.min(Sa, Sb))}` },
    }
  }
  const hypothetisch = kans(0.45, rng)
  const z: Zout = hypothetisch
    ? (() => {
      const type = kies(['11', '12'] as const, rng)
      const Ks = kies([1, 2, 3, 5, 8], rng) * 10 ** -geheel(8, 18, rng)
      return { naam: type === '11' ? 'MX' : 'MX₂', ks: Ks, type, bron: 'H8 › 8.4 Neerslagvorming › Maximale oplosbaarheid (K_S = S² en K_S = 4S³)', evenwicht: type === '11' ? 'MX(s) ⇌ M⁺ + X⁻' : 'MX₂(s) ⇌ M²⁺ + 2 X⁻' }
    })()
    : kies(ZOUTEN_KS, rng)
  const S = sUitKs(z.ks, z.type)
  const inMg = !!z.M && kans(0.4, rng)
  const waarde = inMg ? S * z.M! * 1000 : S
  const toon = (x: number) => (inMg ? `${fmt(x, 3)} mg/L` : molL(x))
  const f = inMg ? z.M! * 1000 : 1
  const fouten: Fout[] = z.type === '11'
    ? [
      { waarde: z.ks * f, misvatting: 'ks-is-oplosbaarheid', waarom: 'K_S is niet de oplosbaarheid: K_S = S², dus S = √K_S.' },
      { waarde: Math.sqrt(z.ks / 2) * f, misvatting: 'ks-factor-2', waarom: 'Voor een 1:1-zout is K_S = S·S, zonder factor 2.' },
      { waarde: (z.ks / 2) * f, misvatting: 'ks-is-oplosbaarheid', waarom: 'K_S = S², geen K_S = 2S.' },
    ]
    : [
      { waarde: Math.sqrt(z.ks) * f, misvatting: 'stoichiometrie-ks-vergeten', waarom: 'Met S = √K_S negeer je de stoichiometrie: K_S = S(2S)² = 4S³.' },
      { waarde: Math.cbrt(z.ks) * f, misvatting: 'ks-factor-2', waarom: 'De factor 2 voor de anionconcentratie is vergeten: [X⁻] = 2S, dus K_S = 4S³.' },
      { waarde: Math.cbrt(z.ks / 2) * f, misvatting: 'ks-factor-2', waarom: 'De 2 komt twee keer terug (2S en het kwadraat): K_S = 4S³, niet 2S³.' },
      { waarde: z.ks * f, misvatting: 'ks-is-oplosbaarheid', waarom: 'K_S is niet de oplosbaarheid.' },
    ]
  return {
    ...basis, moeilijkheid: z.type === '11' ? 1 : 2, klassieker: !hypothetisch || undefined,
    variant: `ks|${z.naam}|${z.ks}|${inMg ? 'mg' : 'mol'}`,
    stam: `${z.naam} heeft K_S = ${wet(z.ks, 2)} (${z.evenwicht}). Wat is de oplosbaarheid in zuiver water${inMg ? ` in mg/L (M = ${dec(z.M!, 2)} g/mol)` : ' in mol/L'}?`,
    opties: getalOpties(waarde, fouten, toon, rng),
    stappen: [
      `Per mol opgelost ${z.naam}: ${z.type === '11' ? '1 kation en 1 anion' : '1 kation en 2 anionen'}, dus ${z.type === '11' ? '[M⁺] = [X⁻] = S' : '[M²⁺] = S en [X⁻] = 2S'}.`,
      z.type === '11' ? 'K_S = S · S = S².' : 'K_S = S · (2S)² = 4S³.',
      `S = ${z.type === '11' ? '√K_S' : '(K_S/4)^(1/3)'} = ${molL(S)}${inMg ? `; × ${dec(z.M!, 2)} g/mol = ${fmt(waarde, 3)} mg/L` : ''}.`,
    ],
    redeneringen: redeneringen(
      `Stoichiometrie: ${z.type === '11' ? 'K_S = S²' : 'K_S = S(2S)² = 4S³'}, dus S = ${molL(S)}${inMg ? ` = ${fmt(waarde, 3)} mg/L` : ''}.`,
      { tekst: `S = ${toon(waarde)}, want slecht oplosbare zouten lossen altijd ongeveer zoveel op.`, waarom: 'Foute reden: S volgt uit K_S en de stoichiometrie.' },
      { tekst: `${z.type === '11' ? 'K_S = S²' : 'K_S = 4S³'}, dus S = ${toon(fouten[0].waarde)}.`, waarom: 'De uitdrukking klopt, maar ze is fout opgelost.' },
      { tekst: 'K_S is de oplosbaarheid zelf (in mol/L).', waarom: 'Verwisseld: K_S is een product van concentraties.' },
    ),
    rubriek: rubriek('Concentraties in functie van S (stoichiometrie)', 'K_S-uitdrukking', 'S berekend (met eenheid)'),
    modelantwoord: `${z.type === '11' ? '[M⁺] = [X⁻] = S, K_S = S²' : '[M²⁺] = S, [X⁻] = 2S, K_S = 4S³'}: S = ${molL(S)}${inMg ? ` = ${fmt(waarde, 3)} mg/L` : ''}.`,
    bron: z.bron,
    controle: { soort: 'S', Ks: z.ks, type: z.type, f, verwacht: toon(waarde) },
  }
}

// ---------- neerslag na mengen ----------
type Menging = { naam: string; kation: string; anion: string; stofK: string; stofA: string; Ks: number; nA: 1 | 2; bron: string }
const MENGINGEN: Menging[] = [
  { naam: 'Ba(IO₃)₂', kation: 'Ba²⁺', anion: 'IO₃⁻', stofK: 'Ba(NO₃)₂', stofA: 'NaIO₃', Ks: ks('op-ks-baio3').Ks, nA: 2, bron: ks('op-ks-baio3').bron },
  { naam: 'AgCl', kation: 'Ag⁺', anion: 'Cl⁻', stofK: 'AgNO₃', stofA: 'NaCl', Ks: ks('op-ks-agcl').Ks, nA: 1, bron: ks('op-ks-agcl').bron },
  { naam: 'CaF₂', kation: 'Ca²⁺', anion: 'F⁻', stofK: 'CaCl₂', stofA: 'NaF', Ks: ks('op-ks-caf2').Ks, nA: 2, bron: ks('op-ks-caf2').bron },
]
function neerslagOpgave(rng: Rng): Opgave {
  const m = kies(MENGINGEN, rng)
  const V1 = kies([50, 100, 200, 250], rng), V2 = kies([50, 100, 200, 250], rng)
  const C1 = kies([1, 2, 5], rng) * 10 ** -geheel(2, 6, rng)
  const C2 = kies([1, 2, 5], rng) * 10 ** -geheel(1, 6, rng)
  const Vt = V1 + V2
  const k = (C1 * V1) / Vt, a = (C2 * V2) / Vt
  const Q = k * a ** m.nA
  if (Math.abs(Math.log10(Q / m.Ks)) < 0.3) throw new Error('te dicht bij K_S')
  const Qzonder = C1 * C2 ** m.nA
  const neer = Q > m.Ks
  const zin = (q: number, ja: boolean) => `${ja ? 'Ja' : 'Nee'}: Q = ${wet(q, 2)} ${ja ? '>' : '<'} K_S`
  const kandidaten: { tekst: string; mis?: string; waarom: string }[] = [
    { tekst: zin(Q, neer), waarom: `Na verdunning: [${m.kation}] = ${wet(k, 3)} M, [${m.anion}] = ${wet(a, 3)} M; Q = ${wet(Q, 2)} ${neer ? '>' : '<'} K_S.` },
    { tekst: zin(Qzonder, Qzonder > m.Ks), mis: 'verdunning-vergeten-ks', waarom: 'De verdunning bij het mengen is vergeten: deel door het totale volume.' },
    { tekst: zin(Q, !neer), mis: 'ks-zonder-evenwicht', waarom: `Q ${neer ? '>' : '<'} K_S betekent ${neer ? 'oververzadigd: er vormt een neerslag' : 'onverzadigd: geen neerslag'}.` },
    ...(m.nA === 2 ? [{ tekst: zin(k * a, k * a > m.Ks), mis: 'stoichiometrie-ks-vergeten', waarom: `Het anion staat in het kwadraat: Q = [${m.kation}][${m.anion}]².` }] : [{ tekst: zin(k * a * 2, k * a * 2 > m.Ks), mis: 'ks-factor-2', waarom: 'Voor een 1:1-zout is Q gewoon het product van de twee concentraties.' }]),
    { tekst: zin(Qzonder, !(Qzonder > m.Ks)), mis: 'verdunning-vergeten-ks', waarom: 'Verdunning vergeten én Q verkeerd tegen K_S afgewogen.' },
  ]
  const opties = tekstOpties({ tekst: kandidaten[0].tekst, waarom: kandidaten[0].waarom }, kandidaten.slice(1).map((c) => ({ tekst: c.tekst, misvatting: c.mis!, waarom: c.waarom })))
  if (opties.length < 4) throw new Error('te weinig')
  return {
    hoofdstuk: 'CH8', sectie: 'ch8-8-4-neerslagvorming', vaardigheid: 'oplossingen', moeilijkheid: 2,
    variant: `neer|${m.naam}|${V1}|${C1}|${V2}|${C2}`,
    stam: `Je mengt ${V1} mL ${wet(C1, 1)} M ${m.stofK} met ${V2} mL ${wet(C2, 1)} M ${m.stofA} (beide goed oplosbaar). K_S van ${m.naam} = ${wet(m.Ks, 2)}. Vormt er zich een neerslag?`,
    opties,
    stappen: [
      `Totaal volume: ${Vt} mL.`,
      `[${m.kation}] = ${wet(C1, 1)} × ${V1}/${Vt} = ${wet(k, 3)} M; [${m.anion}] = ${wet(C2, 1)} × ${V2}/${Vt} = ${wet(a, 3)} M.`,
      `Ionenproduct Q = [${m.kation}][${m.anion}]${m.nA === 2 ? '²' : ''} = ${wet(Q, 2)}.`,
      `Q ${neer ? '>' : '<'} K_S = ${wet(m.Ks, 2)}: ${neer ? 'oververzadigd, er vormt een neerslag' : 'onverzadigd, geen neerslag'}.`,
    ],
    redeneringen: redeneringen(
      `Na verdunning ${wet(k, 3)} M en ${wet(a, 3)} M; Q = ${wet(Q, 2)} ${neer ? '>' : '<'} K_S, dus ${neer ? 'neerslag' : 'geen neerslag'}.`,
      { tekst: `${neer ? 'Ja' : 'Nee'}, want ${m.naam} is ${neer ? 'altijd' : 'nooit'} een neerslag bij deze concentraties van millimolair.`, waarom: 'Foute reden: vergelijk het ionenproduct met K_S.' },
      { tekst: `Q = ${wet(Q, 2)}, ${neer ? 'groter' : 'kleiner'} dan K_S, dus ${neer ? 'geen neerslag' : 'neerslag'}.`, waarom: 'Q is juist, maar de vergelijking verkeerd gelezen: Q > K_S = neerslag.' },
      { tekst: `Je vergelijkt de beginconcentraties ${wet(C1, 1)} en ${wet(C2, 1)} M rechtstreeks met K_S.`, waarom: 'Verwisseld: eerst verdunnen, dan het ionenproduct (met de juiste machten) berekenen.' },
    ),
    rubriek: rubriek('Verdunning bij het mengen', `Ionenproduct met de juiste macht${m.nA === 2 ? ' (²)' : ''}`, 'Vergelijking met K_S en besluit'),
    modelantwoord: `[${m.kation}] = ${wet(k, 3)} M, [${m.anion}] = ${wet(a, 3)} M; Q = ${wet(Q, 2)} ${neer ? '>' : '<'} K_S = ${wet(m.Ks, 2)}: ${neer ? 'neerslag' : 'geen neerslag'}.`,
    bron: `${m.bron}; H8 › 8.4 › Maximale oplosbaarheid (opgave Ba(IO₃)₂)`,
    controle: { soort: 'neer', C1, V1, C2, V2, Ks: m.Ks, nA: m.nA, verwacht: kandidaten[0].tekst },
  }
}

// ---------- gemeenschappelijk ion ----------
export function sMetIon(Ks: number, C: number, nA: 1 | 2): number {
  if (nA === 1) return (-C + Math.sqrt(C * C + 4 * Ks)) / 2
  // CaF₂ in NaF: S(C + 2S)² = K_S, bisectie
  let lo = 0, hi = Math.cbrt(Ks / 4)
  for (let i = 0; i < 100; i++) {
    const s = (lo + hi) / 2
    if (s * (C + 2 * s) ** 2 > Ks) hi = s
    else lo = s
  }
  return (lo + hi) / 2
}
function ionOpgave(rng: Rng): Opgave {
  const caf2 = kans(0.35, rng)
  const Ks = caf2 ? ks('op-ks-caf2').Ks : ks('op-ks-agcl').Ks
  const C = kies([1, 2, 5], rng) * 10 ** -geheel(1, 4, rng)
  const S = sMetIon(Ks, C, caf2 ? 2 : 1)
  const S0 = sUitKs(Ks, caf2 ? '12' : '11')
  const fouten: Fout[] = [
    { waarde: S0, misvatting: 'gemeenschappelijk-ion-gemist', waarom: 'Dat is de oplosbaarheid in zuiver water: het gemeenschappelijke ion drukt het evenwicht terug.' },
    { waarde: C, misvatting: 'input-gelijk-aan-opgelost', waarom: 'De input van het toegevoegde zout is niet de oplosbaarheid van het neerslag.' },
    { waarde: caf2 ? Ks / C : Ks * C, misvatting: 'rekenfout-factor', waarom: caf2 ? 'Het fluoride staat in het kwadraat: S ≈ K_S/C².' : 'S = K_S/[Cl⁻], niet K_S × [Cl⁻].' },
    { waarde: S0 * 10, misvatting: 'zuur-verhoogt-altijd-oplosbaarheid', waarom: 'Een gemeenschappelijk ion verlaagt de oplosbaarheid (Le Châtelier).' },
  ]
  const zout = caf2 ? 'NaF' : 'NaCl'
  return {
    hoofdstuk: 'CH8', sectie: 'ch8-8-4-neerslagvorming', vaardigheid: 'oplossingen', moeilijkheid: 3, klassieker: true,
    variant: `ion|${caf2 ? 'caf2' : 'agcl'}|${C}`,
    stam: `Wat is de oplosbaarheid van ${caf2 ? 'CaF₂ (K_S = 4,0·10⁻¹¹)' : 'AgCl (K_S = 1,6·10⁻¹⁰)'} in een oplossing van ${wet(C, 1)} mol/L ${zout}?`,
    opties: getalOpties(S, fouten, molL, rng, (p, q) => Math.abs(Math.log10(p / q)) < 0.15),
    stappen: [
      `${zout} levert ${caf2 ? 'F⁻' : 'Cl⁻'}: een gemeenschappelijk ion; het oplosevenwicht wordt teruggedrongen (Le Châtelier).`,
      caf2 ? `S = [Ca²⁺]; [F⁻] = C + 2S; K_S = S(C + 2S)².` : `S = [Ag⁺]; [Cl⁻] = C + S (input voor Na⁺, niet voor Cl⁻); K_S = S(C + S).`,
      caf2 ? `Opgelost: S = ${molL(S)} (≈ K_S/C² als C ≫ S).` : `S = (−C + √(C² + 4K_S))/2 = ${molL(S)}.`,
      `In zuiver water was S = ${molL(S0)}: de oplosbaarheid is gedaald.`,
    ],
    redeneringen: redeneringen(
      `Gemeenschappelijk ion: ${caf2 ? 'K_S = S(C + 2S)²' : 'K_S = S(C + S)'} geeft S = ${molL(S)}, veel kleiner dan ${molL(S0)} in zuiver water.`,
      { tekst: `S = ${molL(S)}, want een extra zout verdunt de oplossing.`, waarom: 'Foute reden: het gaat om het gemeenschappelijke ion dat het evenwicht terugdringt.' },
      { tekst: `${caf2 ? 'K_S = S(C + 2S)²' : 'K_S = S(C + S)'} opgesteld, dus S = ${molL(S0)}.`, waarom: 'De vergelijking klopt, maar het antwoord is dat van zuiver water.' },
      { tekst: 'Een opgelost zout verhoogt de ionsterkte, dus de oplosbaarheid stijgt.', waarom: 'Verwisseld: een gemeenschappelijk ion verlaagt de oplosbaarheid.' },
    ),
    rubriek: rubriek('Gemeenschappelijk ion herkend', 'Input niet gelijk aan wat opgelost is', 'S berekend en vergeleken met zuiver water'),
    modelantwoord: `${caf2 ? 'K_S = S(C + 2S)²' : 'K_S = S(C + S)'} ⇒ S = ${molL(S)} (in zuiver water ${molL(S0)}): de oplosbaarheid daalt.`,
    bron: 'H8 › 8.4 Neerslagvorming › Effect van een gemeenschappelijk ion',
    controle: { soort: 'ion', Ks, C, nA: caf2 ? 2 : 1, verwacht: molL(S) },
  }
}

// ---------- de- en remineralisatie ----------
const PROCESSEN = [
  'zuur (bv. uit voeding) doet de pH dalen; de oplossing wordt onverzadigd',
  'glazuur lost op (demineralisatie) tot de oplossing net verzadigd is',
  'het zuur wordt afgevoerd (koolzuur → CO₂), de pH stijgt; de oplossing is oververzadigd',
  'er slaat glazuur neer (remineralisatie); met F⁻ wordt FAP gevormd',
]
function erosieOpgave(rng: Rng): Opgave {
  const vorm = kies(['proces', 'proces', 'fluoride', 'kritisch'] as const, rng)
  const basis = { hoofdstuk: 'CH8' as const, sectie: 'ch8-8-6-dentale-erosie', vaardigheid: 'oplossingen' as const, klassieker: true }
  if (vorm === 'proces') {
    const n = geheel(1, 4, rng)
    return {
      ...basis, moeilijkheid: 2,
      variant: `eros|proces|${n}`,
      stam: `De figuur toont schematisch de cyclus van demineralisatie en remineralisatie (−log van het ionenproduct tegen de pH; punt A = normale omstandigheden). Wat gebeurt er in proces ${n}?`,
      opties: PROCESSEN.map((p, i) => ({ tekst: p.charAt(0).toUpperCase() + p.slice(1), juist: i === n - 1, waarom: i === n - 1 ? `Proces ${n}: ${p}.` : `Dat is proces ${i + 1}.`, misvatting: i === n - 1 ? undefined : i === 3 || n === 4 ? 'lechatelier-richting-omgekeerd' : 'zuur-en-temperatuur-verward' })),
      stappen: ['A: pH ≈ 7, ionenproduct ≈ 10⁻⁷ (verzadigd).', 'Een horizontale pijl = de pH verandert bij gelijke ionen; een verticale = ionen lossen op of slaan neer.', 'Boven de lijn onderverzadigd (oplossen), eronder oververzadigd (neerslaan).', `Proces ${n}: ${PROCESSEN[n - 1]}.`],
      redeneringen: redeneringen(
        `Proces ${n} is een ${n % 2 ? 'horizontale (pH verandert)' : 'verticale (ionen veranderen)'} pijl: ${PROCESSEN[n - 1]}.`,
        { tekst: `${PROCESSEN[n - 1]}, want elke pijl in de cyclus betekent dat glazuur oplost.`, waarom: 'Foute reden: horizontale pijlen zijn pH-veranderingen, verticale oplossen of neerslaan.' },
        { tekst: `Proces ${n} is een ${n % 2 ? 'horizontale' : 'verticale'} pijl, dus ${PROCESSEN[n % 4]}.`, waarom: 'Juiste lezing van de pijl, maar het verkeerde proces gekozen.' },
        { tekst: 'Bij een hogere pH lost glazuur beter op, dus in proces 3 lost het glazuur op.', waarom: 'Verwisseld: de oplosbaarheid stijgt bij dalende pH.' },
      ),
      rubriek: rubriek('Assen en verzadiging (boven/onder de lijn) gelezen', 'Soort pijl (pH of ionen)', 'Juiste beschrijving'),
      modelantwoord: `Proces ${n}: ${PROCESSEN[n - 1]}.`,
      bron: (OVERIG['op-glazuur-volgorde'] as { bron: string }).bron,
      figuur: { soort: 'cyclus', data: { nummers: true, fap: true }, alt: 'Schematische cyclus van de- en remineralisatie' },
      controle: { soort: 'eros', verwacht: PROCESSEN[n - 1].charAt(0).toUpperCase() + PROCESSEN[n - 1].slice(1) },
    }
  }
  if (vorm === 'kritisch') {
    const d = kies(['Coca-Cola 2,7', 'Diet Coke 3,14', 'Pepsi Cola 2,53', 'Diet Pepsi 2,78', 'Diet Cola selection 3,4'], rng)
    const juist = 'Ja: de pH ligt onder de kritische pH van 5,5, waar ook FAP kan oplossen'
    return {
      ...basis, moeilijkheid: 1,
      variant: `eros|kritisch|${d}`,
      stam: `${d.replace(/ ([\d,]+)$/, '')} heeft een pH van ${d.match(/[\d,]+$/)![0]}. Kan die drank ook het beschermende FAP-laagje aantasten?`,
      opties: tekstOpties({ tekst: juist, waarom: 'Onder pH 5,5 (kritische pH) kan ook FAP oplossen.' }, [
        { tekst: 'Nee: FAP is volledig onoplosbaar', misvatting: 'fap-onoplosbaar', waarom: 'FAP is minder oplosbaar dan HAP, maar lost onder pH 5,5 ook op.' },
        { tekst: 'Nee: alleen dranken met citroenzuur tasten glazuur aan', misvatting: 'citroenzuur-alleen-zuur', waarom: 'Elke drank onder de kritische pH demineraliseert; citroenzuur werkt daarbovenop nog als complexvormer.' },
        { tekst: 'Ja, maar alleen bij een pH onder 2', misvatting: 'zuur-verhoogt-altijd-oplosbaarheid', waarom: 'De drempel is pH 5,5.' },
      ]),
      stappen: ['De oplosbaarheid van glazuur, HAP en FAP stijgt bij dalende pH.', 'Kritische pH: 5,5; daaronder kan ook FAP oplossen.', `De drank zit ver onder 5,5: onmiddellijke demineralisatie, ook van FAP.`],
      redeneringen: redeneringen(
        'pH van de drank < 5,5 (kritische pH): ook FAP lost op, het beschermende laagje wordt aangetast.',
        { tekst: 'Ja, want cola bevat suiker.', waarom: 'Foute reden: het gaat om de zuurtegraad (fosforzuur), niet om suiker.' },
        { tekst: 'De pH ligt onder 5,5, dus FAP blijft intact.', waarom: 'Juiste vergelijking, verkeerd besluit.' },
        { tekst: 'FAP is het minst oplosbaar, dus het lost bij geen enkele pH op.', waarom: 'Verwisseld: minder oplosbaar betekent niet onoplosbaar.' },
      ),
      rubriek: rubriek('Kritische pH 5,5 genoemd', 'FAP lost daaronder ook op', 'Besluit'),
      modelantwoord: 'De pH van de drank ligt ver onder de kritische pH 5,5: daar lost ook FAP op. Het beschermende FAP-laagje wordt aangetast.',
      bron: 'H8 › 8.6 Dentale erosie › De complexatie van Ca²⁺ · dia H8_s27 (kritische pH 5,5)',
      controle: { soort: 'eros', verwacht: juist },
    }
  }
  const juist = 'F⁻ vervangt OH⁻: FAP is minder oplosbaar en F⁻ (zwakke base) reageert veel minder met H₃O⁺ dan OH⁻'
  return {
    ...basis, moeilijkheid: 2,
    variant: `eros|fluoride|${geheel(1, 3, rng)}`,
    stam: 'Waarom beschermt fluoride (uit tandpasta) het tandglazuur tegen zuur?',
    opties: tekstOpties({ tekst: juist, waarom: `K_S(FAP) = 10⁻⁶⁰·⁵ < K_S(HAP) = 10⁻⁵⁸·⁴; K(F⁻ + H₃O⁺) = 1,5·10³ tegenover 10¹⁴ voor OH⁻.` }, [
      { tekst: 'F⁻ is een sterke base die alle zuur neutraliseert', misvatting: 'fluoride-sterke-base', waarom: 'F⁻ is een zwakke base; net daarom wordt FAP minder door zuur aangetast.' },
      { tekst: 'F⁻ is een neutraal ion dat het glazuur afdekt', misvatting: 'fluoride-neutraal', waarom: 'F⁻ is de base van het zwakke HF, niet neutraal; het wordt ingebouwd (FAP).' },
      { tekst: 'Fluoride maakt glazuur zuiver HAP zonder carbonaat, en zuiver HAP lost niet op', misvatting: 'glazuur-is-zuiver-hap', waarom: 'Ook zuiver HAP lost op bij lage pH; FAP is minder oplosbaar.' },
    ]),
    stappen: ['In HAP (Ca₅(PO₄)₃OH) wordt OH⁻ door F⁻ vervangen: FAP.', 'K_S(FAP) = 10⁻⁶⁰·⁵ < K_S(HAP) = 10⁻⁵⁸·⁴: minder oplosbaar.', 'OH⁻ + H₃O⁺: K = 10¹⁴; F⁻ + H₃O⁺: K = 1,5·10³: zuur trekt het evenwicht veel minder naar oplossen.'],
    redeneringen: redeneringen(
      'F⁻ vervangt OH⁻ in het rooster: FAP heeft een kleinere K_S en F⁻ is een veel zwakkere base dan OH⁻, dus zuur lost FAP minder op.',
      { tekst: 'Fluoride is antibacterieel, en dat is de enige reden waarom het werkt.', waarom: 'Dat speelt mee, maar de chemische reden is de minder oplosbare FAP.' },
      { tekst: 'FAP heeft een kleinere K_S dan HAP, dus FAP lost beter op in zuur.', waarom: 'Juiste gegevens, verkeerd besluit.' },
      { tekst: 'F⁻ is een sterke base, sterker dan OH⁻, en vangt zo het zuur op.', waarom: 'Verwisseld: F⁻ is een zwakke base; OH⁻ reageert veel sterker met H₃O⁺.' },
    ),
    rubriek: rubriek('FAP gevormd (F⁻ vervangt OH⁻)', 'Kleinere K_S', 'F⁻ zwakkere base dan OH⁻'),
    modelantwoord: 'F⁻ vervangt OH⁻: fluorapatiet. FAP is minder oplosbaar (K_S 10⁻⁶⁰·⁵ tegenover 10⁻⁵⁸·⁴) en F⁻ is een veel zwakkere base dan OH⁻ (K = 1,5·10³ tegenover 10¹⁴ met H₃O⁺): zuur doet FAP veel minder oplossen.',
    bron: (OVERIG['op-f-oh'] as { bron: string }).bron,
    controle: { soort: 'eros', verwacht: juist },
  }
}

// ---------- colligatieve eigenschappen ----------
type Opgeloste = { naam: string; M: number; i: number }
const OPGELOSTEN: Opgeloste[] = [
  { naam: 'NaCl', M: M('NaCl'), i: 2 },
  { naam: 'KCl', M: AR.K + AR.Cl, i: 2 },
  { naam: 'CaCl₂', M: AR.Ca + 2 * AR.Cl, i: 3 },
  { naam: 'sucrose', M: M('sucrose'), i: 1 },
  { naam: 'sucralose', M: M('sucralose'), i: 1 },
  { naam: 'glucose', M: 6 * AR.C + 12 * AR.H + 6 * AR.O, i: 1 },
]
export const dTe = (g: number, o: Opgeloste) => (g / o.M) * o.i * KE
function colligatiefOpgave(rng: Rng): Opgave {
  const basis = { hoofdstuk: 'CH8' as const, sectie: 'ch8-8-8-kookpuntsverhoging', vaardigheid: 'oplossingen' as const }
  if (kans(0.45, rng)) {
    const g = kies([1, 2, 5, 10, 20, 30, 58], rng)
    const o = OPGELOSTEN[0]
    const d = dTe(g, o)
    return {
      ...basis, moeilijkheid: 2, klassieker: true,
      variant: `coll|spaghetti|${g}`,
      stam: `Je lost ${g} g keukenzout (NaCl, M = 58,5 g/mol) op in 1 kg pastawater. Met hoeveel stijgt het kookpunt? (K_e water = 0,512 °C kg/mol; de formule ΔT_e = (m_d)_t K_e krijg je op het examen.)`,
      opties: getalOpties(d, [
        { waarde: d / 2, misvatting: 'nacl-1-deeltje', waarom: 'NaCl splitst in Na⁺ en Cl⁻: 1 mol NaCl = 2 mol deeltjes.' },
        { waarde: g * KE, misvatting: 'massa-ipv-mol', waarom: 'Je moet met mol deeltjes per kg rekenen, niet met gram.' },
        { waarde: 1, misvatting: 'spaghetti-kookpunt', waarom: `Een snuifje zout verhoogt het kookpunt nauwelijks: pas met ± 58 g per liter krijg je ongeveer +1 °C.` },
      ], (x) => `${fmt(x, 3)} °C`, rng),
      stappen: [`n(NaCl) = ${g}/58,5 = ${fmt(g / 58.5, 3)} mol.`, `Reële molaliteit: × 2 deeltjes = ${fmt((2 * g) / 58.5, 3)} mol/kg.`, `ΔT_e = ${fmt((2 * g) / 58.5, 3)} × 0,512 = ${fmt(d, 3)} °C.`, 'Zout in pastawater is dus voor de smaak, niet om sneller te koken.'],
      redeneringen: redeneringen(
        `Reële molaliteit = 2 × ${fmt(g / 58.5, 3)} mol/kg (Na⁺ en Cl⁻); ΔT_e = (m_d)_t K_e = ${fmt(d, 3)} °C.`,
        { tekst: `${fmt(d, 3)} °C, want zout maakt het water zwaarder.`, waarom: 'Foute reden: het aantal opgeloste deeltjes telt, niet de massa.' },
        { tekst: `n = ${fmt(g / 58.5, 3)} mol NaCl, dus ΔT_e = ${fmt(g / 58.5, 3)} × 0,512 = ${fmt(d / 2, 3)} °C.`, waarom: 'De dissociatie (2 deeltjes) is vergeten.' },
        { tekst: 'Zout verlaagt de dampspanning niet; het water kookt sneller.', waarom: 'Verwisseld: opgeloste deeltjes verlagen de dampspanning en verhogen het kookpunt (een beetje).' },
      ),
      rubriek: rubriek('Mol NaCl berekend', 'Dissociatie: × 2 deeltjes', 'ΔT_e = (m_d)_t K_e'),
      modelantwoord: `${g} g / 58,5 = ${fmt(g / 58.5, 3)} mol NaCl = ${fmt((2 * g) / 58.5, 3)} mol deeltjes per kg; ΔT_e = ${fmt(d, 3)} °C.`,
      bron: (OVERIG['op-spaghetti'] as { bron: string }).bron,
      controle: { soort: 'coll', g, verwacht: `${fmt(d, 3)} °C` },
    }
  }
  // vergelijken: welke oplossing kookt het hoogst (of het laagst)?
  const hoog = kans(0.7, rng)
  const keuze = neem(OPGELOSTEN, 4, rng).map((o) => ({ o, g: kies([5, 10, 20], rng) }))
  const waarden = keuze.map((k) => dTe(k.g, k.o))
  const doel = hoog ? Math.max(...waarden) : Math.min(...waarden)
  const sorted = [...waarden].sort((a, b) => b - a)
  if ((hoog && sorted[0] / sorted[1] < 1.08) || (!hoog && sorted[2] / sorted[3] < 1.08)) throw new Error('te dicht')
  const ji = waarden.indexOf(doel)
  const opties: Optie[] = keuze.map((k, i) => ({
    tekst: `${k.g} g ${k.o.naam} per kg water`, juist: i === ji,
    waarom: `${fmt(k.g / k.o.M, 3)} mol × ${k.o.i} deeltje${k.o.i > 1 ? 's' : ''} = ${fmt((k.g / k.o.M) * k.o.i, 3)} mol/kg: ΔT_e = ${fmt(waarden[i], 3)} °C.`,
    misvatting: i === ji ? undefined : k.o.i > 1 ? 'dissociatie-vergeten' : k.o.M > keuze[ji].o.M ? 'zwaarder-meer-effect' : 'massa-ipv-mol',
  }))
  return {
    ...basis, moeilijkheid: 2, klassieker: true,
    variant: `coll|vgl|${hoog ? 'h' : 'l'}|${keuze.map((k) => `${k.g}${k.o.naam}`).sort().join(',')}`,
    stam: `Welke oplossing heeft het ${hoog ? 'hoogste' : 'laagste'} kookpunt? (M: ${keuze.map((k) => `${k.o.naam} ${fmt(k.o.M, 4)}`).join('; ')} g/mol)`,
    opties,
    stappen: ['Kookpuntsverhoging hangt alleen af van het aantal opgeloste deeltjes per kg (colligatief), niet van hun aard.', 'Per oplossing: mol = g/M, × aantal deeltjes (dissociatie van zouten).', ...keuze.map((k, i) => `${k.o.naam}: ${fmt((k.g / k.o.M) * k.o.i, 3)} mol deeltjes/kg (ΔT_e ${fmt(waarden[i], 3)} °C).`), `Het ${hoog ? 'meeste' : 'minste'} deeltjes: ${keuze[ji].g} g ${keuze[ji].o.naam}.`],
    redeneringen: redeneringen(
      `Tel mol deeltjes per kg (g/M × aantal ionen): ${keuze[ji].o.naam} heeft er het ${hoog ? 'meest' : 'minst'} (${fmt((keuze[ji].g / keuze[ji].o.M) * keuze[ji].o.i, 3)} mol/kg).`,
      { tekst: `${keuze[ji].g} g ${keuze[ji].o.naam}, want het molecule is ${hoog ? 'het zwaarst' : 'het lichtst'}.`, waarom: 'Foute reden: een zwaarder molecule geeft bij dezelfde massa net minder deeltjes.' },
      { tekst: `Het ${hoog ? 'meeste' : 'minste'} deeltjes: ${keuze[ji].o.naam}; dus kookt die oplossing het ${hoog ? 'laagst' : 'hoogst'}.`, waarom: 'Meer deeltjes = hoger kookpunt: het besluit is omgedraaid.' },
      { tekst: 'Het kookpunt hangt af van de aard van de stof: zouten verhogen het, suikers niet.', waarom: 'Verwisseld: colligatieve eigenschappen hangen alleen van het aantal deeltjes af.' },
    ),
    rubriek: rubriek('Mol per stof (g/M)', 'Dissociatie van zouten', 'Meeste/minste deeltjes = hoogste/laagste kookpunt'),
    modelantwoord: `Kookpuntsverhoging = (m_d)_t K_e: tel de mol deeltjes. ${keuze.map((k, i) => `${k.o.naam}: ${fmt((k.g / k.o.M) * k.o.i, 3)} mol/kg (${fmt(waarden[i], 3)} °C)`).join('; ')}.`,
    bron: 'H8 › 8.8 Kookpuntsverhoging (examenvraag 2024-2025: sucrose tegenover sucralose)',
    controle: { soort: 'collvgl', verwacht: opties[ji].tekst },
  }
}

// ---------- toniciteit ----------
function toniciteitOpgave(rng: Rng): Opgave {
  const nacl = kans(0.65, rng)
  const g = nacl ? kies([2, 3, 4.5, 9, 9, 13, 17.2, 25], rng) : kies([20, 30, 50, 54, 80, 120], rng)
  const Mm = nacl ? AR.Na + AR.Cl : 6 * AR.C + 12 * AR.H + 6 * AR.O
  const Mt = (g / Mm) * (nacl ? 2 : 1)
  const r = Mt / C_ISO
  if (Math.abs(r - 1) > 0.06 && Math.abs(r - 1) < 0.15) throw new Error('grensgeval')
  const klasse = Math.abs(r - 1) <= 0.06 ? 'iso' : r > 1 ? 'hyper' : 'hypo'
  const T = { iso: 'Isotoon: de cel blijft gelijk', hyper: 'Hypertoon: water stroomt uit de cel, ze krimpt', hypo: 'Hypotoon: water stroomt de cel in, ze zwelt (en kan barsten)' }
  const opties: Optie[] = (['iso', 'hyper', 'hypo'] as const).map((k) => ({ tekst: T[k], juist: k === klasse, waarom: `Reële molariteit ${fmt(Mt, 3)} M tegenover ${fmt(C_ISO, 3)} M isotoon.`, misvatting: k === klasse ? undefined : nacl && (k === 'iso' || (k === 'hypo' && klasse !== 'iso')) ? 'dissociatie-vergeten' : 'osmose-richting-omgekeerd' }))
  opties.push({ tekst: 'Hypertoon: water stroomt de cel in, ze zwelt', juist: false, waarom: 'Bij een hypertone oplossing stroomt water naar de geconcentreerde kant, dus uit de cel.', misvatting: 'osmose-richting-omgekeerd' })
  return {
    hoofdstuk: 'CH8', sectie: 'ch8-8-10-osmotische-druk', vaardigheid: 'oplossingen', moeilijkheid: 2,
    variant: `ton|${nacl ? 'nacl' : 'glucose'}|${g}`,
    stam: `Rode bloedcellen zijn isotoon met een oplossing van ${dec(C_ISO, 3)} mol/L opgeloste deeltjes (π = 6,6 atm bij 273 K). Je brengt ze in een oplossing van ${dec(g, 1)} g/L ${nacl ? 'NaCl' : 'glucose'} (M = ${dec(Mm, 2)} g/mol). Wat gebeurt er?`,
    opties,
    stappen: [`Formele molariteit: ${dec(g, 1)}/${dec(Mm, 2)} = ${fmt(g / Mm, 3)} M.`, nacl ? `NaCl → Na⁺ + Cl⁻: reële molariteit × 2 = ${fmt(Mt, 3)} M.` : `Glucose dissocieert niet: reële molariteit ${fmt(Mt, 3)} M.`, `Vergelijk met ${dec(C_ISO, 3)} M: ${klasse === 'iso' ? 'gelijk' : r > 1 ? 'groter' : 'kleiner'}.`, `${T[klasse]}.`],
    redeneringen: redeneringen(
      `Reële molariteit ${fmt(Mt, 3)} M ${klasse === 'iso' ? '≈' : r > 1 ? '>' : '<'} ${dec(C_ISO, 3)} M; water stroomt naar de geconcentreerde kant: ${T[klasse].toLowerCase()}.`,
      { tekst: `${T[klasse]}, want ${nacl ? 'zout' : 'suiker'} trekt altijd water aan.`, waarom: 'Foute reden: het hangt af van de concentratie tegenover die in de cel.' },
      { tekst: `Reële molariteit ${fmt(Mt, 3)} M tegenover ${dec(C_ISO, 3)} M, dus ${klasse === 'hyper' ? 'water stroomt de cel in' : klasse === 'hypo' ? 'water stroomt uit de cel' : 'de cel krimpt'}.`, waarom: 'Juiste vergelijking, maar de richting van de waterstroom is omgedraaid.' },
      { tekst: 'De osmotische druk hangt af van de formele molariteit; dissociatie telt niet.', waarom: 'Verwisseld: π = M_t R T met de reële (totale) molariteit.' },
    ),
    rubriek: rubriek('Reële molariteit (dissociatie)', 'Vergelijking met de isotone concentratie', 'Richting van de waterstroom'),
    modelantwoord: `${dec(g, 1)} g/L = ${fmt(g / Mm, 3)} M${nacl ? `, × 2 = ${fmt(Mt, 3)} M deeltjes` : ''}; isotoon is ${dec(C_ISO, 3)} M: ${T[klasse].toLowerCase()}.`,
    bron: RBC.bron,
    controle: { soort: 'ton', Mt, verwacht: T[klasse] },
  }
}

// ---------- Henry ----------
const HENRY_OK = HENRY.filter((h) => !(h as { twijfel?: string }).twijfel)
function henryOpgave(rng: Rng): Opgave {
  const basis = { hoofdstuk: 'CH8' as const, sectie: 'ch8-8-7-dampspanning-oplossingen', vaardigheid: 'oplossingen' as const }
  const gasNaam = (g: string) => g.replace(/(\d)/g, (c) => '₀₁₂₃₄₅₆₇₈₉'[Number(c)])
  if (kans(0.5, rng)) {
    const h = kies(HENRY_OK.filter((x) => x.solvent === 'water'), rng)
    const p = kies([100, 160, 380, 760, 1520, 3800], rng)
    const X = p / h.KH_mmHg
    return {
      ...basis, moeilijkheid: 2,
      variant: `henry|X|${h.gas}|${p}`,
      stam: `${gasNaam(h.gas)} staat boven water met een partieeldruk van ${p} mmHg (25 °C, K_H = ${wet(h.KH_mmHg, 3)} mmHg). Wat is de molfractie opgelost ${gasNaam(h.gas)}?`,
      opties: getalOpties(X, [
        { waarde: h.KH_mmHg / p, misvatting: 'kh-is-dampspanning', waarom: 'Omgekeerd: X = p/K_H.' },
        { waarde: p * h.KH_mmHg, misvatting: 'formule-verwisseld', waarom: 'p_A = X_A K_H, dus X_A = p_A/K_H.' },
        { waarde: p / 760 / h.KH_mmHg, misvatting: 'rekenfout-factor', waarom: 'K_H staat in mmHg: de druk ook in mmHg laten.' },
      ], (x) => wet(x, 3), rng),
      stappen: ['Wet van Henry: p_A = X_A K_H (gas in ondermaat).', `X_A = p_A/K_H = ${p}/${wet(h.KH_mmHg, 3)}.`, `X_A = ${wet(X, 3)}.`],
      redeneringen: redeneringen(
        `Henry: X = p/K_H = ${p}/${wet(h.KH_mmHg, 3)} = ${wet(X, 3)}.`,
        { tekst: `${wet(X, 3)}, want K_H is de dampspanning van het zuivere gas.`, waarom: 'K_H is geen dampspanning van de zuivere stof; ze hangt ook van het solvent af.' },
        { tekst: `p_A = X_A K_H, dus X_A = K_H/p_A = ${wet(h.KH_mmHg / p, 3)}.`, waarom: 'Formule juist, verkeerd omgevormd.' },
        { tekst: 'Een gas lost slechter op bij hogere druk, dus X = K_H × p.', waarom: 'Verwisseld: hoe hoger de druk, hoe beter het gas oplost (X evenredig met p).' },
      ),
      rubriek: rubriek('Wet van Henry', 'Juist omgevormd met consistente eenheden', 'Molfractie'),
      modelantwoord: `p_A = X_A K_H ⇒ X_A = ${p}/${wet(h.KH_mmHg, 3)} = ${wet(X, 3)}.`,
      bron: h.bron,
      controle: { soort: 'henry', verwacht: wet(X, 3) },
    }
  }
  const solvent = kies(['water', 'benzeen'], rng)
  const lijst = HENRY_OK.filter((h) => h.solvent === solvent)
  const best = [...lijst].sort((a, b) => a.KH_mmHg - b.KH_mmHg)[0]
  return {
    ...basis, moeilijkheid: 1,
    variant: `henry|best|${solvent}`,
    stam: `K_H bij 25 °C in ${solvent}: ${lijst.map((h) => `${gasNaam(h.gas)} ${wet(h.KH_mmHg, 3)} mmHg`).join('; ')}. Welk gas is het best oplosbaar in ${solvent}?`,
    opties: tekstOpties({ tekst: gasNaam(best.gas), waarom: 'Kleinste K_H = best oplosbaar (X = p/K_H).' }, [
      ...lijst.filter((h) => h !== best).map((h) => ({ tekst: gasNaam(h.gas), misvatting: 'kh-is-dampspanning', waarom: `Grotere K_H (${wet(h.KH_mmHg, 3)}): minder oplosbaar.` })),
      { tekst: 'Alle gassen even goed: de oplosbaarheid hangt alleen van de druk af', misvatting: 'henry-altijd-geldig', waarom: 'K_H verschilt per gas en solvent (intermoleculaire krachten).' },
    ]),
    stappen: ['X_A = p_A/K_H: bij gelijke druk lost het gas met de kleinste K_H het best op.', `Kleinste K_H in ${solvent}: ${gasNaam(best.gas)} (${wet(best.KH_mmHg, 3)} mmHg).`, 'K_H is omgekeerd evenredig met de interacties tussen gas en solvent.'],
    redeneringen: redeneringen(
      `X = p/K_H: de kleinste K_H (${gasNaam(best.gas)}) geeft de grootste molfractie.`,
      { tekst: `${gasNaam(best.gas)}, want het is het lichtste gas.`, waarom: 'Foute reden: K_H (interacties met het solvent) beslist.' },
      { tekst: `X = p/K_H, dus het gas met de grootste K_H lost het best op.`, waarom: 'Formule juist, verkeerd gelezen.' },
      { tekst: 'K_H is de dampspanning van het zuivere gas; hoe groter, hoe meer gas er oplost.', waarom: 'Verwisseld: K_H is geen dampspanning, en groter K_H = slechter oplosbaar.' },
    ),
    rubriek: rubriek('X = p/K_H', 'Kleinste K_H = best oplosbaar'),
    modelantwoord: `Met X = p/K_H lost het gas met de kleinste K_H het best op: ${gasNaam(best.gas)}.`,
    bron: best.bron,
    controle: { soort: 'henry', verwacht: gasNaam(best.gas) },
  }
}

// ---------- Raoult ----------
const RB = OVERIG['op-raoult-benzeen-tolueen'] as unknown as { p0_benzeen_torr: number; p0_tolueen_torr: number; bron: string }
const RS = OVERIG['op-raoult-sucrose'] as unknown as { p0_water_torr: number; bron: string }
function raoultOpgave(rng: Rng): Opgave {
  const basis = { hoofdstuk: 'CH8' as const, sectie: 'ch8-8-7-dampspanning-oplossingen', vaardigheid: 'oplossingen' as const }
  if (kans(0.55, rng)) {
    const X = kies([0.1, 0.2, 0.3, 0.41, 0.5, 0.6, 0.7, 0.8], rng)
    const pB = X * RB.p0_benzeen_torr, pT = (1 - X) * RB.p0_tolueen_torr
    const p = pB + pT
    const y = pB / p
    return {
      ...basis, moeilijkheid: 3,
      variant: `raoult|bt|${X}`,
      stam: `Een ideaal mengsel van benzeen en tolueen bij 95 °C (p⁰ benzeen = 1168 Torr, p⁰ tolueen = 475 Torr) bevat in de vloeistof X_benzeen = ${dec(X, 2)}. Wat is de molfractie benzeen in de damp?`,
      opties: getalOpties(y, [
        { waarde: X, misvatting: 'damp-zelfde-samenstelling', waarom: 'De damp is rijker aan de meest vluchtige component (benzeen).' },
        { waarde: (X * RB.p0_tolueen_torr) / p, misvatting: 'fracties-verwisseld', waarom: 'p⁰-waarden verwisseld.' },
        { waarde: pB / RB.p0_benzeen_torr / 2, misvatting: 'rekenfout-factor', waarom: 'Deel p_benzeen door de totale druk.' },
      ].filter((f) => f.waarde < 1), (v) => dec(v, 2), rng, (a, b) => Math.abs(a - b) < 0.05),
      stappen: [`p_benzeen = X p⁰ = ${dec(X, 2)} × 1168 = ${fmt(pB, 4)} Torr.`, `p_tolueen = ${dec(1 - X, 2)} × 475 = ${fmt(pT, 4)} Torr; p = ${fmt(p, 4)} Torr.`, `Dalton: y_benzeen = p_benzeen/p = ${dec(y, 2)}.`, 'De damp is rijker aan de meest vluchtige stof (basis van destillatie).'],
      redeneringen: redeneringen(
        `Raoult voor elke component, dan Dalton: y = ${fmt(pB, 4)}/${fmt(p, 4)} = ${dec(y, 2)}.`,
        { tekst: `${dec(y, 2)}, want benzeen is lichter dan tolueen.`, waarom: 'Foute reden: het gaat om de dampspanningen p⁰.' },
        { tekst: `p_benzeen = ${fmt(pB, 4)} Torr en p = ${fmt(p, 4)} Torr, dus y = p/p_benzeen = ${dec(p / pB, 2)}.`, waarom: 'Breuk omgedraaid.' },
        { tekst: 'Damp en vloeistof hebben dezelfde samenstelling: y = X.', waarom: 'Verwisseld: de damp is rijker aan de vluchtigste component.' },
      ),
      rubriek: rubriek('Raoult per component', 'Totale druk', 'Dalton: y = p_A/p'),
      modelantwoord: `p_B = ${fmt(pB, 4)}, p_T = ${fmt(pT, 4)}, p = ${fmt(p, 4)} Torr; y_benzeen = ${dec(y, 2)}.`,
      bron: RB.bron,
      controle: { soort: 'raoult', X, verwacht: dec(y, 2) },
    }
  }
  const m = kies([0.5, 1, 2, 3], rng)
  const zout = kans(0.4, rng)
  const nW = 1000 / 18
  const nd = m * (zout ? 2 : 1)
  const p = (nW / (nW + nd)) * RS.p0_water_torr
  return {
    ...basis, moeilijkheid: 2,
    variant: `raoult|beperkt|${m}|${zout ? 'nacl' : 'sucrose'}`,
    stam: `Je lost ${fmt(m, 2)} mol ${zout ? 'NaCl' : 'sucrose'} op in 1 kg water (55,56 mol) bij 20 °C (p⁰ water = 17,4 Torr). Wat is de dampspanning van de oplossing?`,
    opties: getalOpties(p, [
      { waarde: (nW / (nW + m)) * RS.p0_water_torr, misvatting: 'nacl-1-deeltje', waarom: zout ? 'NaCl geeft 2 mol deeltjes per mol.' : '' },
      { waarde: RS.p0_water_torr, misvatting: 'colligatief-vluchtig', waarom: 'Een opgeloste niet-vluchtige stof verlaagt de dampspanning.' },
      { waarde: (nd / (nW + nd)) * RS.p0_water_torr, misvatting: 'fracties-verwisseld', waarom: 'De molfractie van het solvent, niet van de opgeloste stof, bepaalt p.' },
    ].filter((f) => f.waarom), (v) => `${dec(v, 2)} Torr`, rng, (a, b) => Math.abs(a - b) < 0.1),
    stappen: ['Beperkte wet van Raoult: p = X_S p⁰_S (de opgeloste stof is niet vluchtig).', `Mol deeltjes: ${fmt(nd, 2)}${zout ? ' (NaCl → 2 ionen)' : ''}; X_water = 55,56/(55,56 + ${fmt(nd, 2)}) = ${dec(nW / (nW + nd), 4)}.`, `p = ${dec(nW / (nW + nd), 4)} × 17,4 = ${dec(p, 2)} Torr.`],
    redeneringen: redeneringen(
      `p = X_water p⁰ met X_water = 55,56/(55,56 + ${fmt(nd, 2)}): ${dec(p, 2)} Torr.`,
      { tekst: `${dec(p, 2)} Torr, want ${zout ? 'zout' : 'suiker'} verdampt mee.`, waarom: 'Foute reden: de opgeloste stof is niet vluchtig; ze verlaagt X_water.' },
      { tekst: `X_water = ${dec(nW / (nW + nd), 4)}, dus p = 17,4/${dec(nW / (nW + nd), 4)} = ${dec(RS.p0_water_torr / (nW / (nW + nd)), 2)} Torr.`, waarom: 'Vermenigvuldigen, niet delen.' },
      { tekst: 'De dampspanning van een oplossing hangt af van de aard van de opgeloste stof, niet van het aantal deeltjes.', waarom: 'Verwisseld: colligatief = alleen het aantal deeltjes.' },
    ),
    rubriek: rubriek('Beperkte wet van Raoult', zout ? 'Dissociatie (2 deeltjes)' : 'Molfractie solvent', 'Dampspanning berekend'),
    modelantwoord: `X_water = ${dec(nW / (nW + nd), 4)}; p = X_water × 17,4 = ${dec(p, 2)} Torr.`,
    bron: RS.bron,
    controle: { soort: 'raoult2', verwacht: `${dec(p, 2)} Torr` },
  }
}

export const OPLOSSINGEN_GENERATOREN: Generator[] = [
  { id: 'ch:gen:ks-oplosbaarheid', titel: 'Oplosbaarheid uit K_S (1:1 en 1:2)', hoofdstuk: 'CH8', vaardigheid: 'oplossingen', sectie: 'ch8-8-4-neerslagvorming', klassieker: true, maak: (rng) => metHerkansing(() => ksOpgave(rng)) },
  { id: 'ch:gen:neerslag', titel: 'Neerslag na mengen (met verdunning)', hoofdstuk: 'CH8', vaardigheid: 'oplossingen', sectie: 'ch8-8-4-neerslagvorming', maak: (rng) => metHerkansing(() => neerslagOpgave(rng)) },
  { id: 'ch:gen:gemeenschappelijk-ion', titel: 'Gemeenschappelijk ion', hoofdstuk: 'CH8', vaardigheid: 'oplossingen', sectie: 'ch8-8-4-neerslagvorming', klassieker: true, maak: (rng) => metHerkansing(() => ionOpgave(rng)) },
  { id: 'ch:gen:erosie', titel: 'Dentale erosie en remineralisatie', hoofdstuk: 'CH8', vaardigheid: 'oplossingen', sectie: 'ch8-8-6-dentale-erosie', klassieker: true, maak: (rng) => metHerkansing(() => erosieOpgave(rng)) },
  { id: 'ch:gen:colligatief', titel: 'Kookpuntsverhoging (vergelijken, pastawater)', hoofdstuk: 'CH8', vaardigheid: 'oplossingen', sectie: 'ch8-8-8-kookpuntsverhoging', klassieker: true, maak: (rng) => metHerkansing(() => colligatiefOpgave(rng)) },
  { id: 'ch:gen:toniciteit', titel: 'Osmose: isotoon, hypertoon, hypotoon', hoofdstuk: 'CH8', vaardigheid: 'oplossingen', sectie: 'ch8-8-10-osmotische-druk', maak: (rng) => metHerkansing(() => toniciteitOpgave(rng)) },
  { id: 'ch:gen:henry', titel: 'Wet van Henry', hoofdstuk: 'CH8', vaardigheid: 'oplossingen', sectie: 'ch8-8-7-dampspanning-oplossingen', maak: (rng) => metHerkansing(() => henryOpgave(rng)) },
  { id: 'ch:gen:raoult', titel: 'Wet van Raoult', hoofdstuk: 'CH8', vaardigheid: 'oplossingen', sectie: 'ch8-8-7-dampspanning-oplossingen', maak: (rng) => metHerkansing(() => raoultOpgave(rng)) },
]
