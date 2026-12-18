// Tandheelkunde – Biostatistiek: alle kaarten. Id's beginnen met "tbs:" en zijn stabiel (nooit hernoemen: voortgang):
//   tbs:v:<id>        bankvraag (hoofdvraag + varianten = één pool)
//   tbs:st:<pool>     stellingenpool ("duid de foute stelling aan" 1 fout + 3 juist, "welke is juist" 1 juist + 3 fout)
//   tbs:sc:<id>       designscenario (welk design, welk vraagtype, welk evidentieniveau, welke typische bias)
//   tbs:pico:<id>     PICO/PIRT-casus (kies de juiste PICO/PIRT, of welk deel is de I, C, …)
//   tbs:ex:<id>       oude examenvraag
//   tbs:gen:<id>      generator (fase 3b, gen/index.ts)
//   tbs:concept:<tag> het enige met FSRS (zoals epidemiologie/spijs): de sessie kiest per concept een vraag
// De bouw is een zuivere functie van de data (`bouwKaarten`), zodat de tests met eigen data kunnen werken.
import type { KaartSpec } from '../../lib/questions'
import { kiesOpgave, maakGezien, schud, schudOpties, type GezienOpslag } from './gezien'
import { HOOFDSTUK_VAN_SECTIE, nummer, sectieTitel } from './inhoud'
import { maakRng } from './logica/basis'
import { DESIGNS, VRAAGTYPES, type BankVraag, type Concept, type Design, type OudeVraag, type PicoCasus, type Scenario, type StellingPool, type Vraagtype } from './schema'
import { blokVan, type Blok, type Generator, type Opgave, type OpgaveOptie, type Taal, type Vaardigheid } from './types'

export const TBS_TYPE = 'thkbs' as const

export type Herkomst = 'v' | 'st' | 'sc' | 'pico' | 'ex' | 'gen' | 'concept'
export const HERKOMST_LABEL: Record<Exclude<Herkomst, 'concept'>, string> = {
  v: 'Vragenbank',
  st: 'Stellingen',
  sc: "Designscenario's",
  pico: 'PICO en PIRT',
  ex: 'Oud examen',
  gen: 'Gegenereerd (nieuwe getallen)',
}

export type TbsSpec = KaartSpec & {
  type: typeof TBS_TYPE
  herkomst: Herkomst
  nr: number
  /** alle hoofdstukken waar de kaart bij hoort: eigen hoofdstuk + hoofdstuk van de sectie (bij generatoren: van elke variant) */
  nrs: number[]
  blok: Blok
  vaardigheid: Vaardigheid
  sectie: string
  concepten: string[]
  taal: Taal
  klassieker: boolean
  teControleren: boolean
  /** oude vraag met onzeker antwoord of zonder opties: wel oefenen, niet in de sessie */
  onzeker: boolean
  /** oude vraag die geen leerstof meer is (Z3): nooit in het proefexamen */
  buitenScope: boolean
  /** klassiekergroep (oude vraag, of bankvraag die er via `oudId` een nabootst) */
  klassiekerGroep?: string
  /** aantal varianten (bij stellingen, scenario's: het aantal mogelijke combinaties, afgerond) */
  varianten: number
}

export type Data = { bank: BankVraag[]; stellingen: StellingPool[]; scenarios: Scenario[]; pico: PicoCasus[]; oud: OudeVraag[]; concepten: Concept[] }

export const conceptKaartId = (tag: string) => `tbs:concept:${tag}`

// ---------------------------------------------------------------- vaste begrippen (uit de samenvatting, H2, H3, H11, H12)
export const DESIGN_LABEL: Record<Design, string> = {
  'sr-ma': 'Systematische review met meta-analyse',
  sr: 'Systematische review (zonder meta-analyse)',
  ma: 'Meta-analyse',
  rct: 'Gerandomiseerde gecontroleerde studie (RCT)',
  cohort: 'Cohortonderzoek',
  'case-control': 'Patiënt-controleonderzoek (case-control)',
  'cross-sectioneel': 'Cross-sectioneel onderzoek',
  diagnostisch: 'Diagnostische accuraatheidsstudie',
  'case-report': 'Casusbeschrijving (case report)',
  expert: 'Expertopinie',
}
const DESIGN_KENMERK: Record<Design, string> = {
  'sr-ma': 'een systematische zoektocht naar alle studies, waarvan de resultaten ook statistisch gepoold worden',
  sr: 'een systematische zoektocht en beoordeling van alle studies, zonder de resultaten statistisch te poolen',
  ma: 'de resultaten van meerdere studies worden statistisch samengevoegd (gepoold) tot één schatting',
  rct: 'de onderzoeker wijst de interventie willekeurig (gerandomiseerd) toe en vergelijkt met een controlegroep',
  cohort: 'je vertrekt van de blootstelling en volgt de groepen in de tijd tot de uitkomst',
  'case-control': 'je vertrekt van mensen met en zonder de aandoening en kijkt terug naar de blootstelling',
  'cross-sectioneel': 'blootstelling en uitkomst worden op één moment gemeten',
  diagnostisch: 'een indextest en een referentiestandaard worden bij dezelfde patiënten op hetzelfde moment vergeleken',
  'case-report': 'één of enkele patiënten worden beschreven, zonder vergelijkingsgroep',
  expert: 'een mening of advies zonder systematisch onderzoek',
}
/** designs die te dicht bij elkaar liggen om elkaars afleider te zijn */
const DESIGN_FAMILIE: Design[][] = [['sr-ma', 'sr', 'ma'], ['cross-sectioneel', 'diagnostisch']]
/** trede in de piramide van evidentie (H2, "De piramide van evidentie"); designs zonder trede krijgen geen niveauvraag */
const TREDE: Partial<Record<Design, number>> = { 'sr-ma': 1, sr: 1, ma: 1, rct: 2, cohort: 3, 'case-control': 4, 'cross-sectioneel': 5, expert: 6 }
const TREDE_LABEL = ['', 'Trede 1 (hoogst): systematische reviews en meta-analysen', "Trede 2: gerandomiseerde gecontroleerde studies (RCT's)", 'Trede 3: cohortonderzoek', 'Trede 4: patiënt-controleonderzoek (case-control)', 'Trede 5: cross-sectioneel onderzoek', 'Trede 6 (laagst): expertopinie']

export const VRAAGTYPE_LABEL: Record<Vraagtype, string> = { therapie: 'Therapie (behandeling)', prognose: 'Prognose', diagnose: 'Diagnose', etiologie: 'Etiologie (oorzaak of schade)' }
const VRAAGTYPE_VRAAG: Record<Vraagtype, string> = { therapie: 'Is A beter dan B?', prognose: 'Hoe loopt dit af?', diagnose: 'Is de test accuraat?', etiologie: 'Wat is de oorzaak? Is het schadelijk?' }

const BIAS_LABEL: Record<string, string> = {
  attrition: 'Attrition bias (uitval)',
  informatie: 'Informatiebias',
  allocation: 'Allocation bias',
  performance: 'Performance bias',
  'healthy-worker': 'Healthy-worker-bias',
  recall: 'Recall bias',
  selectie: 'Selectiebias',
  response: 'Responsbias',
  spectrum: 'Spectrumbias',
  verificatie: 'Verificatiebias (verification bias)',
  incorporation: 'Incorporation bias',
  observer: 'Observer bias',
  publicatie: 'Publicatiebias',
}
export const biasLabel = (b: string) => BIAS_LABEL[b] ?? `${b.charAt(0).toUpperCase()}${b.slice(1)} bias`
/** biassen die (deels) hetzelfde zijn: nooit elkaars afleider */
const BIAS_FAMILIE: string[][] = [
  ['informatie', 'recall', 'observer', 'response', 'performance'],
  ['selectie', 'healthy-worker', 'spectrum', 'attrition', 'response'],
  ['verificatie', 'incorporation'],
]
const familie = <T extends string>(groepen: T[][], x: T) => new Set(groepen.filter((g) => g.includes(x)).flat().concat([x]))

/** slug van een optietekst als sleutel voor de verwarringsmatrix */
export const slug = (t: string) =>
  t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'leeg'
export const sleutelVan = (o: OpgaveOptie) => o.sleutel ?? slug(o.tekst)
/** "lab:<gekozen>@<juist>" voor het logboek */
export const gegevenVan = (gekozen: OpgaveOptie, juist: OpgaveOptie | undefined) => `lab:${sleutelVan(gekozen)}@${juist ? sleutelVan(juist) : '?'}`

/** twee stellingen die bijna elkaars spiegel zijn (veel dezelfde woorden) */
export function isSpiegel(a: string, b: string, drempel = 0.6) {
  const w = (t: string) => new Set(t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[^a-z0-9]+/).filter((x) => x.length >= 3))
  const x = w(a)
  const y = w(b)
  if (!x.size || !y.size) return false
  let samen = 0
  for (const t of x) if (y.has(t)) samen++
  return samen / (x.size + y.size - samen) >= drempel
}

const binom = (n: number, k: number) => {
  if (k < 0 || k > n) return 0
  let r = 1
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i
  return Math.round(r)
}
/** aantal mogelijke vragen uit een stellingenpool (zonder rekening te houden met spiegels) */
export const stellingCombinaties = (p: Pick<StellingPool, 'juist' | 'fout'>) => p.fout.length * binom(p.juist.length, 3) + p.juist.length * binom(p.fout.length, 3)

type Opties = { rng: () => number; moeilijk?: boolean }
/** Hoofdstuknummer van een sectie-id (tbs7-… → 7), of null voor de delen zonder nummer. */
export const nrVanSectie = (sectie: string) => {
  const h = HOOFDSTUK_VAN_SECTIE.get(sectie)
  return h && nummer(h) >= 0 ? nummer(h) : null
}
/** Hoort de kaart bij een van deze hoofdstukken? (leeg = alles) */
export const inHoofdstukken = (s: Pick<TbsSpec, 'nr' | 'nrs'>, h: readonly number[]) => !h.length || s.nrs.some((n) => h.includes(n))
const kies = <T>(a: readonly T[], rng: () => number): T => a[Math.floor(rng() * a.length)]

// ---------------------------------------------------------------- opgaven per soort
function bankOpgave(v: BankVraag, id: string, rng: () => number, klassieker?: string): Opgave {
  const varianten = [{ stam: v.stam, opties: v.opties, uitleg: v.uitleg }, ...v.varianten]
  const i = Math.floor(rng() * varianten.length)
  const x = varianten[i]
  return {
    id,
    variant: `v${i}`,
    hoofdstuk: v.hoofdstuk,
    blok: v.blok,
    vaardigheid: v.vaardigheid,
    stam: x.stam,
    opties: x.opties.map((o) => ({ tekst: o.tekst, juist: o.juist === true, waarom: o.waarom })),
    vasteVolgorde: v.vasteVolgorde,
    uitleg: x.uitleg,
    sectie: v.sectie,
    kop: v.kop,
    concepten: v.concepten,
    verwar: v.verwar,
    teControleren: v.teControleren,
    twijfel: v.twijfel,
    oudId: v.oudId,
    taal: v.taal,
    klassieker,
    label: v.vorm === 'foute-stelling' ? 'Duid de foute stelling aan' : v.vorm === 'juiste-stelling' ? 'Welke stelling is juist?' : 'Vragenbank',
  }
}

function stellingOpgave(p: StellingPool, id: string, rng: () => number): Opgave {
  const basis = { id, hoofdstuk: p.hoofdstuk, blok: p.blok, vaardigheid: p.vaardigheid, sectie: p.sectie, kop: p.kop, concepten: p.concepten, teControleren: p.teControleren, twijfel: p.twijfel, taal: 'nl' as const }
  const zonderSpiegel = (teksten: string[]) => teksten.every((a, i) => teksten.every((b, j) => j <= i || !isSpiegel(a, b)))
  for (let poging = 0; ; poging++) {
    const vorm = rng() < 0.5 ? 'fout' : 'juist'
    if (vorm === 'fout' && p.juist.length >= 3) {
      const f = Math.floor(rng() * p.fout.length)
      const js = schud(p.juist.map((_, i) => i), rng).slice(0, 3).sort((a, b) => a - b)
      const teksten = [p.fout[f].tekst, ...js.map((j) => p.juist[j])]
      if (poging < 30 && !zonderSpiegel(teksten)) continue
      return {
        ...basis,
        variant: `fout:${f}/${js.join(',')}`,
        stam: `**Over ${p.onderwerp}.** Duid de **foute** stelling aan.`,
        opties: [{ tekst: p.fout[f].tekst, juist: true }, ...js.map((j) => ({ tekst: p.juist[j], juist: false, waarom: 'Deze stelling klopt, dus is ze niet het antwoord.' }))],
        uitleg: `Deze stelling is fout: ${p.fout[f].waarom}`,
        label: 'Stellingen: duid de foute aan',
      }
    }
    const j = Math.floor(rng() * p.juist.length)
    const fs = schud(p.fout.map((_, i) => i), rng).slice(0, 3).sort((a, b) => a - b)
    const teksten = [p.juist[j], ...fs.map((f) => p.fout[f].tekst)]
    if (poging < 30 && !zonderSpiegel(teksten)) continue
    return {
      ...basis,
      variant: `juist:${j}/${fs.join(',')}`,
      stam: `**Over ${p.onderwerp}.** Welke stelling is **juist**?`,
      opties: [{ tekst: p.juist[j], juist: true }, ...fs.map((f) => ({ tekst: p.fout[f].tekst, juist: false, waarom: p.fout[f].waarom }))],
      uitleg: 'De andere drie stellingen zijn fout (zie bij elke optie waarom).',
      label: 'Stellingen: welke is juist?',
    }
  }
}

export type ScenarioVraag = 'design' | 'vraagtype' | 'niveau' | 'bias'
/** Welke vragen kunnen over dit scenario gesteld worden (alleen wat in de data staat). */
export function scenarioVragen(s: Scenario, alle: Scenario[], moeilijk = false): ScenarioVraag[] {
  const uit: ScenarioVraag[] = []
  if (!(moeilijk && verklapt(s).length)) uit.push('design')
  uit.push('vraagtype')
  if (TREDE[s.design]) uit.push('niveau')
  if (s.bias.length && biasAfleiders(s, alle).length >= 3) uit.push('bias')
  return uit
}
/** de verklappende woorden die echt in de tekst staan */
export const verklapt = (s: Scenario) => s.verklapt.filter((w) => s.tekst.toLowerCase().includes(w.toLowerCase()))
/** biassen die nooit bij dit design voorkomen en niet tot de familie van een eigen bias horen */
function biasAfleiders(s: Scenario, alle: Scenario[]) {
  const bijDesign = new Set(alle.filter((x) => x.design === s.design).flatMap((x) => x.bias))
  const verboden = new Set(s.bias.flatMap((b) => [...familie(BIAS_FAMILIE, b)]))
  return [...new Set(alle.flatMap((x) => x.bias))].filter((b) => !bijDesign.has(b) && !verboden.has(b)).sort()
}

function scenarioOpgave(s: Scenario, alle: Scenario[], id: string, o: Opties): Opgave | null {
  const vragen = scenarioVragen(s, alle, o.moeilijk)
  if (!vragen.length) return null
  const vraag = kies(vragen, o.rng)
  const basis = { id, hoofdstuk: s.hoofdstuk, blok: s.blok, vaardigheid: 'herkennen' as const, concepten: s.concepten, teControleren: s.teControleren, twijfel: s.twijfel, taal: s.taal }
  const woorden = verklapt(s)
  const stam = (v: string) => `${s.tekst}\n\n**${v}**`
  if (vraag === 'design') {
    const weg = familie(DESIGN_FAMILIE, s.design)
    const afl = schud(DESIGNS.filter((d) => !weg.has(d)), o.rng).slice(0, 3).sort()
    return {
      ...basis,
      variant: `design/${afl.join(',')}`,
      stam: stam('Welk onderzoeksdesign beschrijft deze tekst?'),
      opties: [{ tekst: DESIGN_LABEL[s.design], juist: true, sleutel: s.design }, ...afl.map((d) => ({ tekst: DESIGN_LABEL[d], juist: false, sleutel: d, waarom: `Bij dit design geldt: ${DESIGN_KENMERK[d]}. Dat beschrijft deze tekst niet.` }))],
      uitleg: `${DESIGN_LABEL[s.design]}: ${DESIGN_KENMERK[s.design]}.${woorden.length ? ` Verklappende woorden: ${woorden.map((w) => `“${w}”`).join(', ')}.` : ''}`,
      sectie: s.sectie,
      kop: s.kop,
      makkelijk: woorden.length > 0,
      label: 'Designscenario: welk design?',
    }
  }
  if (vraag === 'vraagtype') {
    return {
      ...basis,
      variant: 'vraagtype',
      stam: stam('Op welk soort klinische vraag (domein) antwoordt deze studie?'),
      opties: VRAAGTYPES.map((t) => ({ tekst: VRAAGTYPE_LABEL[t], juist: t === s.vraagtype, sleutel: t, waarom: t === s.vraagtype ? undefined : `Een vraag over ${t} luidt: “${VRAAGTYPE_VRAAG[t]}” Daar antwoordt deze studie niet op.` })),
      vasteVolgorde: true,
      uitleg: `Domein ${VRAAGTYPE_LABEL[s.vraagtype].toLowerCase()}: “${VRAAGTYPE_VRAAG[s.vraagtype]}”`,
      sectie: 'tbs2-juiste-design-juiste-vraag',
      kop: sectieTitel('tbs2-juiste-design-juiste-vraag'),
      label: 'Designscenario: welk domein?',
    }
  }
  if (vraag === 'niveau') {
    const t = TREDE[s.design]!
    const afl = schud([1, 2, 3, 4, 5, 6].filter((x) => x !== t), o.rng).slice(0, 3)
    const treden = [t, ...afl].sort((a, b) => a - b)
    return {
      ...basis,
      variant: `niveau/${afl.sort().join(',')}`,
      stam: stam('Waar staat het design van deze studie in de piramide van evidentie?'),
      opties: treden.map((x) => ({ tekst: TREDE_LABEL[x], juist: x === t, sleutel: `trede-${x}`, waarom: x === t ? undefined : `Dit is een ${DESIGN_LABEL[s.design].toLowerCase()}: die staat op trede ${t}, niet op trede ${x}.` })),
      vasteVolgorde: true,
      uitleg: `${DESIGN_LABEL[s.design]} staat op trede ${t} van de piramide van evidentie (1 = hoogste niveau).`,
      sectie: 'tbs2-piramide-evidentie',
      kop: sectieTitel('tbs2-piramide-evidentie'),
      label: 'Designscenario: niveau van evidentie',
    }
  }
  const juist = kies(s.bias, o.rng)
  const afl = schud(biasAfleiders(s, alle), o.rng).slice(0, 3).sort()
  return {
    ...basis,
    variant: `bias/${juist}/${afl.join(',')}`,
    stam: stam('Welke bias is typisch voor deze studie?'),
    opties: [{ tekst: biasLabel(juist), juist: true, sleutel: juist }, ...afl.map((b) => ({ tekst: biasLabel(b), juist: false, sleutel: b, waarom: `${biasLabel(b)} hoort niet typisch bij een ${DESIGN_LABEL[s.design].toLowerCase()} zoals deze.` }))],
    uitleg: `Typisch voor deze studie: ${s.bias.map(biasLabel).join(', ')}.`,
    sectie: s.sectie,
    kop: s.kop,
    label: 'Designscenario: welke bias?',
  }
}

const PICO_NAAM: Record<string, string> = { P: 'P (patiënt of probleem)', I: 'I (interventie)', C: 'C (vergelijking)', O: 'O (uitkomst)' }
const PIRT_NAAM: Record<string, string> = { P: 'P (patiënt)', I: 'I (indextest)', R: 'R (referentiestandaard)', T: 'T (target condition)' }
export function picoVormen(p: PicoCasus): string[] {
  const letters = p.soort === 'pirt' ? ['P', 'I', 'R', 'T'] : ['P', 'I', 'C', 'O']
  const waarden = letters.map((l) => (p as unknown as Record<string, string>)[l].trim().toLowerCase())
  return ['geheel', ...(new Set(waarden).size === 4 ? letters.map((l) => `el:${l}`) : [])]
}
function picoOpgave(p: PicoCasus, id: string, rng: () => number): Opgave {
  const pirt = p.soort === 'pirt'
  const letters = pirt ? ['P', 'I', 'R', 'T'] : ['P', 'I', 'C', 'O']
  const naam = pirt ? PIRT_NAAM : PICO_NAAM
  const w = (x: object, l: string) => (x as Record<string, string>)[l]
  const basis = { id, hoofdstuk: p.hoofdstuk, blok: p.blok, vaardigheid: p.vaardigheid, sectie: p.sectie, kop: p.kop, concepten: p.concepten, teControleren: p.teControleren, twijfel: p.twijfel, oudId: p.oudId, taal: 'nl' as const }
  const vorm = kies(picoVormen(p), rng)
  const woord = pirt ? 'PIRT' : 'PICO'
  if (vorm === 'geheel') {
    const regel = (x: object) => letters.map((l) => `**${l}**: ${w(x, l)}`).join('  \n')
    return {
      ...basis,
      variant: 'geheel',
      stam: `${p.casus}\n\n**Welke ${woord} past bij deze klinische vraag?**`,
      opties: [{ tekst: regel(p), juist: true, sleutel: 'juist' }, ...p.fout.slice(0, 3).map((f, i) => ({ tekst: regel(f), juist: false, sleutel: `fout${i + 1}`, waarom: f.waarom }))],
      uitleg: `${pirt ? 'Bij een diagnostische studie: P = patiënt, I = indextest, R = referentiestandaard, T = target condition.' : 'P = patiënt of probleem, I = interventie, C = vergelijking, O = uitkomst.'}${p.design ? ` Past bij een ${DESIGN_LABEL[p.design].toLowerCase()}.` : ''}`,
      label: `${woord}: kies de juiste`,
    }
  }
  const l = vorm.slice(3)
  return {
    ...basis,
    variant: vorm,
    stam: `${p.casus}\n\n**Wat is in deze ${woord}-vraag de ${naam[l]}?**`,
    opties: letters.map((x) => ({ tekst: w(p, x), juist: x === l, sleutel: x, waarom: x === l ? undefined : `Dat is de ${naam[x]}.` })),
    uitleg: letters.map((x) => `**${x}**: ${w(p, x)}`).join('  \n'),
    label: `${woord}: welk onderdeel?`,
  }
}

function oudOpgave(o: OudeVraag, id: string): Opgave {
  return {
    id,
    variant: 'oud',
    hoofdstuk: o.hoofdstuk,
    blok: o.blok,
    vaardigheid: o.vaardigheid,
    stam: o.stam,
    opties: o.opties.map((x) => ({ tekst: x.tekst, juist: x.juist === true, waarom: x.waarom })),
    // de volgorde van een reconstructie laten staan als de uitleg naar letters verwijst
    vasteVolgorde: /\b(optie|antwoord) [A-D]\b|\b[A-D]\)/.test(o.uitleg),
    uitleg: o.uitleg,
    sectie: o.sectie,
    kop: o.kop,
    concepten: o.concepten,
    verwar: o.verwar,
    oudId: o.id,
    taal: o.taal,
    klassieker: o.klassieker,
    onzeker: o.antwoordOnzeker || !o.opties.length,
    twijfel: o.antwoordOnzeker ? 'Het antwoord van deze oude vraag is niet zeker.' : undefined,
    label: `Oud examen ${o.jaar}${o.zitting === 'herexamen' ? ' (herexamen)' : ''} · vraag ${o.nr}`,
  }
}

// ---------------------------------------------------------------- bouw
export function bouwKaarten(data: Data, generatoren: Generator[] = []) {
  const specs: TbsSpec[] = []
  const makers = new Map<string, (o: Opties) => Opgave | null>()
  const tekst = new Map<string, string>()
  const oudPerId = new Map(data.oud.map((o) => [o.id, o]))
  const conceptInfo = new Map(data.concepten.map((c) => [c.tag, c]))

  function voeg(s: Omit<TbsSpec, 'id' | 'type' | 'hoofdstuk' | 'prof' | 'soort' | 'fsrs' | 'nrs'> & { nrs?: number[] }, id: string, maak: (o: Opties) => Opgave | null, kort: string) {
    if (makers.has(id)) throw new Error(`dubbele kaart ${id}`)
    makers.set(id, maak)
    tekst.set(id, kort.replace(/\s+/g, ' ').slice(0, 160))
    const nrs = [...new Set([s.nr, ...(s.nrs ?? []), nrVanSectie(s.sectie) ?? s.nr])].sort((a, b) => a - b)
    specs.push({ ...s, nrs, id, type: TBS_TYPE, hoofdstuk: `TBS${s.nr}`, prof: s.blok, soort: s.vaardigheid as KaartSpec['soort'], fsrs: s.herkomst === 'concept' })
  }
  const gemeen = (x: { hoofdstuk: number; blok: Blok; sectie: string; concepten: string[]; teControleren?: boolean }) => ({
    nr: x.hoofdstuk,
    blok: x.blok,
    sectie: x.sectie,
    concepten: x.concepten,
    teControleren: !!x.teControleren,
    onzeker: false,
    buitenScope: false,
    klassieker: false,
  })

  for (const v of data.bank) {
    const id = `tbs:v:${v.id}`
    const klassieker = v.oudId ? oudPerId.get(v.oudId)?.klassieker : undefined
    voeg({ ...gemeen(v), herkomst: 'v', vaardigheid: v.vaardigheid, taal: v.taal, klassieker: !!klassieker, klassiekerGroep: klassieker, varianten: 1 + v.varianten.length }, id, (o) => bankOpgave(v, id, o.rng, klassieker), v.stam)
  }
  for (const p of data.stellingen) {
    const id = `tbs:st:${p.id}`
    voeg({ ...gemeen(p), herkomst: 'st', vaardigheid: p.vaardigheid, taal: 'nl', varianten: stellingCombinaties(p) }, id, (o) => stellingOpgave(p, id, o.rng), `Stellingen over ${p.onderwerp}`)
  }
  for (const s of data.scenarios) {
    const id = `tbs:sc:${s.id}`
    voeg({ ...gemeen(s), herkomst: 'sc', vaardigheid: 'herkennen', taal: s.taal, varianten: scenarioVragen(s, data.scenarios).length }, id, (o) => scenarioOpgave(s, data.scenarios, id, o), `Scenario: ${s.tekst}`)
  }
  for (const p of data.pico) {
    const id = `tbs:pico:${p.id}`
    voeg({ ...gemeen(p), herkomst: 'pico', vaardigheid: p.vaardigheid, taal: 'nl', varianten: picoVormen(p).length }, id, (o) => picoOpgave(p, id, o.rng), `${p.soort === 'pirt' ? 'PIRT' : 'PICO'}: ${p.casus}`)
  }
  for (const x of data.oud) {
    const id = `tbs:ex:${x.id}`
    voeg({ ...gemeen(x), herkomst: 'ex', vaardigheid: x.vaardigheid, taal: x.taal, klassieker: !!x.klassieker, klassiekerGroep: x.klassieker, onzeker: x.antwoordOnzeker || !x.opties.length, buitenScope: !!x.buitenScope, varianten: 1 }, id, () => oudOpgave(x, id), x.stam)
  }
  for (const g of generatoren) {
    const id = `tbs:gen:${g.id}`
    // De varianten van een generator kunnen bij een ander hoofdstuk horen (formule-df: gepaarde t → H8): proef ze.
    const nrs: number[] = []
    for (let seed = 1; seed <= 40; seed++) {
      try {
        const n = nrVanSectie(g.maak(maakRng(seed)).sectie)
        if (n !== null) nrs.push(n)
      } catch {
        /* een mislukte proef telt niet */
      }
    }
    voeg({ nr: g.hoofdstuk, nrs, blok: g.blok, sectie: g.sectie, concepten: g.concepten, teControleren: false, onzeker: false, buitenScope: false, klassieker: false, herkomst: 'gen', vaardigheid: g.vaardigheid, taal: 'nl', varianten: 1000 }, id, (o) => ({ ...g.maak(o.rng), id }), g.naam)
  }

  // ---------- concepten: het enige met een FSRS-schema ----------
  const vragen = [...specs]
  const pool = new Map<string, TbsSpec[]>()
  for (const s of vragen) if (!s.onzeker && !s.buitenScope) for (const c of s.concepten) pool.set(c, [...(pool.get(c) ?? []), s])
  for (const c of data.concepten) {
    const lijst = pool.get(c.tag)
    if (!lijst?.length) continue
    voeg({ nr: c.hoofdstuk, blok: c.blok === 'algemeen' ? blokVan(c.hoofdstuk) : c.blok, sectie: c.sectie, concepten: [c.tag], teControleren: false, onzeker: false, buitenScope: false, klassieker: lijst.some((s) => s.klassieker), herkomst: 'concept', vaardigheid: lijst[0].vaardigheid, taal: 'nl', varianten: lijst.length }, conceptKaartId(c.tag), () => null, c.naam)
  }
  const byId = new Map(specs.map((s) => [s.id, s]))

  /** Een concrete opgave voor een kaart, met geziene varianten eerst overgeslagen en de opties geschud. */
  function opgave(id: string, opt: { rng?: () => number; moeilijk?: boolean; gezien?: GezienOpslag; hoofdstukken?: readonly number[] } = {}): Opgave | null {
    const rng = opt.rng ?? Math.random
    const gezien = opt.gezien ?? GEZIEN
    const spec = byId.get(id)
    if (!spec) return null
    if (spec.herkomst === 'concept') {
      const lijst = pool.get(spec.concepten[0]) ?? []
      if (!lijst.length) return null
      const minst = Math.min(...lijst.map((s) => gezien.keren(s.id)))
      return opgave(kies(lijst.filter((s) => gezien.keren(s.id) === minst), rng).id, opt)
    }
    const h = opt.hoofdstukken ?? []
    const maak = () => makers.get(id)!({ rng, moeilijk: opt.moeilijk })
    // Generator met varianten uit meerdere hoofdstukken: bij een hoofdstukfilter eerst een variant uit die hoofdstukken.
    const binnen = () => {
      if (spec.herkomst !== 'gen' || !h.length) return maak()
      let x = maak()
      for (let i = 0; i < 40 && x && !h.includes(nrVanSectie(x.sectie) ?? spec.nr); i++) x = maak()
      return x
    }
    const o = kiesOpgave(binnen, gezien.lijst(id))
    if (!o) return null
    gezien.noteer(id, o.variant)
    return schudOpties(o, rng)
  }

  return {
    specs: specs as readonly TbsSpec[],
    vragen: vragen as readonly TbsSpec[],
    concepten: specs.filter((s) => s.herkomst === 'concept') as readonly TbsSpec[],
    pool: pool as ReadonlyMap<string, TbsSpec[]>,
    byId,
    conceptNaam: (tag: string) => conceptInfo.get(tag)?.naam ?? tag,
    tekst: (id: string) => tekst.get(id) ?? id,
    /** zonder gezien/schudden (tests): de ruwe opgave */
    ruw: (id: string, o: Opties) => makers.get(id)?.(o) ?? null,
    opgave,
  }
}

/** De geziene varianten van deze browser (localStorage "thkbs:gezien"). */
export const GEZIEN = maakGezien()
export type Kaarten = ReturnType<typeof bouwKaarten>
