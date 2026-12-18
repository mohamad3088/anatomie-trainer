// De kaart van het examen (uit H0 "Het examen" van de samenvatting): 40 meerkeuzevragen in vier blokken.
// Puur gegevens; de pagina's Grote lijn en Examenkaart tonen ze. Daaronder de samenstelling en score van het proefexamen.
import type { TbsSpec } from './kaarten'
import type { Blok } from './types'

export type ExamenBlok = {
  id: 'theorie' | 'werkzitting' | 'verbakel' | 'tandheelkundig'
  naam: string
  docent: string
  vragen: number
  /** hoofdstukken van de samenvatting (nummers) */
  hoofdstukken: number[]
  hoofdstukTekst: string
  toetst: string
}

export const EXAMEN_TOTAAL = 40

export const EXAMEN_BLOKKEN: ExamenBlok[] = [
  {
    id: 'theorie', naam: 'Theorie biostatistiek', docent: 'prof. Molenberghs', vragen: 18, hoofdstukken: [5, 6, 7, 8, 9, 10], hoofdstukTekst: 'H5–H10',
    toetst: 'De grote principes: steekproef en schatting, betrouwbaarheidsinterval, p-waarde, significant tegenover relevant, kruistabellen, t-toets en lineaire regressie. ANOVA (H10) komt als theorievraag pas in de master, wel bij de oefeningen.',
  },
  {
    id: 'werkzitting', naam: 'Werkzittingen (SPSS)', docent: 'werkzittingen biostatistiek', vragen: 9, hoofdstukken: [13], hoofdstukTekst: 'H13 (met H5–H10)',
    toetst: 'Screenshots van SPSS-tabellen lezen: is iets significant, welke techniek hoort erbij, en waar staan schatting, standaardfout, vrijheidsgraden, p-waarde en BI.',
  },
  {
    id: 'verbakel', naam: 'Klinisch-epidemiologisch deel', docent: 'prof. Verbakel (lessen door dr. Bos)', vragen: 7, hoofdstukken: [11, 12], hoofdstukTekst: 'H11–H12',
    toetst: 'RCT, systematische review en meta-analyse (forest plot), diagnostische studies (sensitiviteit, specificiteit, PPV, NPV) en screening. Meestal "duid de foute stelling aan".',
  },
  {
    id: 'tandheelkundig', naam: 'Tandheelkundig deel', docent: 'prof. Vandamme + prof. Verbeke', vragen: 6, hoofdstukken: [1, 2, 3, 4], hoofdstukTekst: 'H1–H3 + H4',
    toetst: 'Evidence-based tandheelkunde, PICO en PIRT, het juiste design en de piramide van evidentie, bias, impactfactor, en de homeopathietest (wat maakt een experiment betrouwbaar).',
  },
]

export const EXAMEN_REGELS: string[] = [
  '40 meerkeuzevragen met elk 4 opties, waarvan één juist.',
  'Juist +1, blanco 0, fout −1/3 (giscorrectie): kun je één of twee opties zeker schrappen, dan loont antwoorden.',
  'Geen rekenmachine: rekenwerk is hoofdrekenen (bv. een impactfactor of vrijheidsgraden).',
  'Het examen telt voor 90 % van het eindcijfer, het werkje van de bibliotheek voor 10 %.',
  'Software-uitvoer kan deel zijn van een vraag: lezen en interpreteren, niet programmeren.',
]

export const procent = (n: number) => Math.round((1000 * n) / EXAMEN_TOTAAL) / 10

// ---------------------------------------------------------------- proefexamen (zuivere functies, examen.test.ts)
// Samenstelling volgens EXAMENANALYSE_BIOSTAT_THK.md §7: per blok vaste "plaatsen" (concepten) met hun aantal.
// Klassiekers (in ≥ 2 jaren gevraagd) en hun nagebootste bankvragen wegen zwaarder; kaarten die je minder zag ook.
// Nooit: onzekere oude vragen, vragen zonder opties, te controleren vragen, buitenScope. Hoogstens 2 per concept.

export type ExamenBlokId = ExamenBlok['id']
/** welke blokken van de vragenbank horen bij een examenblok */
export const BLOK_VAN_EXAMEN: Record<ExamenBlokId, Blok[]> = {
  theorie: ['molenberghs'],
  werkzitting: ['werkzitting'],
  verbakel: ['verbakel'],
  tandheelkundig: ['vandamme', 'verbeke'],
}
export const examenBlokVan = (b: Blok): ExamenBlokId => (b === 'molenberghs' ? 'theorie' : b === 'werkzitting' ? 'werkzitting' : b === 'verbakel' ? 'verbakel' : 'tandheelkundig')

export type Plaats = { label: string; concepten: string[]; n: number }
/** §7 van de examenanalyse: per blok de plaatsen; de aantallen tellen op tot het aantal vragen van het blok */
export const PLAATSEN: Record<ExamenBlokId, Plaats[]> = {
  theorie: [
    { label: 'H5 standaardfout en n', concepten: ['standaardfout', 'populatie-steekproef'], n: 1 },
    { label: 'H5 BI-formule', concepten: ['bi', 'bi-interpretatie'], n: 1 },
    { label: 'H5 BI en p', concepten: ['bi-toets-dualiteit', 'p-waarde'], n: 1 },
    { label: 'H5 locatie en spreiding', concepten: ['locatiematen', 'spreidingsmaten', 'standaardafwijking'], n: 1 },
    { label: 'H5 binaire variabele', concepten: ['binaire-variabele'], n: 1 },
    { label: 'H6 α-correctie', concepten: ['alfa-correctie', 'meervoudig-toetsen'], n: 1 },
    { label: 'H6 significant of relevant, type I/II', concepten: ['significantie-relevantie', 'type-fouten', 'equivalentie', 'steekproefgrootte'], n: 1 },
    { label: 'H7 McNemar tegenover χ²', concepten: ['mcnemar', 'chi2-onafhankelijkheid'], n: 2 },
    { label: 'H7 vrijheidsgraden', concepten: ['vrijheidsgraden-chi2'], n: 1 },
    { label: 'H7 Fisher, kleine aantallen, p = 1', concepten: ['fisher-exact', 'verwachte-aantallen', 'p-gelijk-1', 'continuiteitscorrectie'], n: 1 },
    { label: 'H7 kritisch punt', concepten: ['kritisch-punt'], n: 1 },
    { label: 'H7 invloedrijke observaties of odds ratio', concepten: ['invloedrijk-kruistabel', 'odds-ratio', 'cmh', 'toetskeuze-kruistabel'], n: 1 },
    { label: 'H8 gepaard of ongepaard', concepten: ['gepaarde-t', 'ongepaarde-t', 'correlatie-gepaard'], n: 1 },
    { label: 'H8 toetskeuze (mannen en vrouwen)', concepten: ['toetsfamilie', 't-voorwaarden', 't-verdeling'], n: 1 },
    { label: 'H9 aannames', concepten: ['regressie-aannames', 'residuplot'], n: 1 },
    { label: 'H9 interpretatie β₁', concepten: ['helling-interpretatie', 'r-kwadraat', 'regressie', 'invloedrijk-regressie', 'cook'], n: 1 },
    { label: 'H10 toetskeuze of F-toets', concepten: ['anova', 'f-toets', 'anova-vrijheidsgraden', 'paarsgewijs', 'anova-twee-groepen', 'toetskeuze', 'anova-aannames', 'levene'], n: 1 },
  ],
  werkzitting: [
    { label: 'Kruistabel: Pearson of Fisher, p aflezen', concepten: ['spss-chi2', 'fisher-exact', 'chi2-onafhankelijkheid'], n: 2 },
    { label: 'Odds ratio met BI', concepten: ['odds-ratio'], n: 1 },
    { label: 'McNemar', concepten: ['mcnemar'], n: 1 },
    { label: 'Ongepaarde t-toets (Levene, p, BI)', concepten: ['spss-ongepaarde-t', 'levene', 'ongepaarde-t'], n: 2 },
    { label: 'Gepaarde t-toets of Shapiro-Wilk', concepten: ['gepaarde-t', 'shapiro-wilk', 'correlatie-gepaard'], n: 1 },
    { label: 'Regressie', concepten: ['spss-regressie', 'regressie', 'r-kwadraat'], n: 1 },
    { label: 'ANOVA', concepten: ['spss-anova', 'anova', 'f-toets'], n: 1 },
  ],
  verbakel: [
    { label: 'Design van een tekst (SR/MA)', concepten: ['sr', 'ma', 'sr-bronnen'], n: 1 },
    { label: 'Foute stelling over een abstract (RCT of PIRT)', concepten: ['rct-opzet', 'design-diagnostisch', 'itt', 'uitval', 'allocation-concealment'], n: 1 },
    { label: 'Hoogste evidentie', concepten: ['evidentiepiramide', 'forest-plot', 'funnel-plot'], n: 1 },
    { label: 'Bias (case-control of diagnostisch)', concepten: ['selectiebias', 'recall-bias', 'spectrumbias', 'verificatiebias', 'observer-bias', 'screening-bias'], n: 1 },
    { label: 'Roos: bias of imprecisie', concepten: ['imprecisie', 'bias'], n: 1 },
    { label: 'Sensitiviteit, specificiteit, predictieve waarden', concepten: ['sensitiviteit', 'specificiteit', 'ppv', 'npv', 'likelihood-ratio'], n: 1 },
    { label: 'PIRT', concepten: ['pirt'], n: 1 },
  ],
  tandheelkundig: [
    { label: 'H1 PICO of EBD-stap', concepten: ['pico', 'ebd', 'ebd-stappen', 'domeinen'], n: 1 },
    { label: 'H2 design bij een vraag of van een tekst', concepten: ['design-keuze', 'domeinen', 'design-rct', 'design-cohort', 'design-case-control', 'design-cross-sectioneel', 'evidentiepiramide', 'sr', 'randomisatie', 'confounder'], n: 2 },
    { label: 'H3 impactfactor', concepten: ['impactfactor'], n: 1 },
    { label: 'H3 literatuur, bias, pseudowetenschap, bronnen', concepten: ['literatuur-beoordelen', 'interne-validiteit', 'bias', 'selectiebias', 'informatiebias', 'recall-bias', 'publicatiebias', 'pseudowetenschap', 'slechte-wetenschap', 'bronnen-literatuur', 'zoektechniek'], n: 1 },
    { label: 'H4 blindering, placebo, "je bewijst nooit iets"', concepten: ['blindering', 'placebo-controlegroep', 'eerste-p-waarde', 'geen-bewijs'], n: 1 },
  ],
}

export const MAX_PER_CONCEPT = 2
export const STRAF = 1 / 3
/** standaardduur: niet gekend (schatting), instelbaar */
export const STANDAARD_MINUTEN = 90

/** mag een kaart in een proefexamen? */
export const examenWaardig = (s: TbsSpec) => s.herkomst !== 'concept' && !s.onzeker && !s.teControleren && !s.buitenScope && s.nr >= 1

/** jaren waarin elke klassiekergroep gevraagd werd (uit de oude examens) */
export function jarenPerGroep(oud: readonly { jaar: string; klassieker?: string }[]): Map<string, number> {
  const m = new Map<string, Set<string>>()
  for (const o of oud) if (o.klassieker) m.set(o.klassieker, new Set([...(m.get(o.klassieker) ?? []), o.jaar]))
  return new Map([...m].map(([g, j]) => [g, j.size]))
}

/** trekgewicht: klassiekers (in n ≥ 2 jaren) n + 1 keer zo zwaar; een kaart die je al vaak zag, lichter */
export function gewicht(s: TbsSpec, jaren: ReadonlyMap<string, number>, keren: (id: string) => number = () => 0): number {
  const n = s.klassiekerGroep ? jaren.get(s.klassiekerGroep) ?? 1 : 0
  const klassiek = n >= 2 ? 1 + n : 1
  return klassiek / (1 + keren(s.id))
}

/** quota per blok voor een gekozen aantal (grootste rest; blokken in de volgorde van EXAMEN_BLOKKEN) */
export function quotaPerBlok(aantal: number, blokken: ExamenBlokId[] = EXAMEN_BLOKKEN.map((b) => b.id)): Map<ExamenBlokId, number> {
  const basis = EXAMEN_BLOKKEN.filter((b) => blokken.includes(b.id))
  const som = basis.reduce((t, b) => t + b.vragen, 0)
  const ruw = basis.map((b) => ({ id: b.id, x: (aantal * b.vragen) / som }))
  const uit = new Map(ruw.map((r) => [r.id, Math.floor(r.x)]))
  let rest = aantal - [...uit.values()].reduce((a, b) => a + b, 0)
  for (const r of [...ruw].sort((a, b) => (b.x % 1) - (a.x % 1))) {
    if (rest <= 0) break
    uit.set(r.id, uit.get(r.id)! + 1)
    rest--
  }
  return uit
}

/** de plaatsen van een blok herschaald naar n vragen (grootste rest) */
export function plaatsenVoor(blok: ExamenBlokId, n: number): Plaats[] {
  const p = PLAATSEN[blok]
  const som = p.reduce((t, x) => t + x.n, 0)
  const ruw = p.map((x) => ({ x, r: (n * x.n) / som }))
  const uit = ruw.map((r) => ({ ...r.x, n: Math.floor(r.r) }))
  let rest = n - uit.reduce((t, x) => t + x.n, 0)
  for (const i of ruw.map((r, i) => ({ i, f: r.r % 1 })).sort((a, b) => b.f - a.f).map((x) => x.i)) {
    if (rest <= 0) break
    uit[i].n++
    rest--
  }
  return uit
}

export type Samenstelling = {
  vragen: TbsSpec[]
  /** per vraag de plaats waarvoor ze gekozen werd */
  plaats: string[]
  perBlok: Record<ExamenBlokId, number>
  tekort: { blok: ExamenBlokId; gevraagd: number; gevonden: number }[]
}

/**
 * Stel een proefexamen samen. Per blok de plaatsen; per plaats een gewogen trekking (klassiekers zwaarder) uit de
 * kaarten van dat blok met een concept van die plaats; nooit meer dan MAX_PER_CONCEPT vragen per concept. Lukt een
 * plaats niet, dan een andere kaart uit hetzelfde blok; met `aanvullen` daarna uit andere blokken (voor presets met
 * een kleine pool). Volgorde: per blok, binnen een blok geschud.
 */
export function stelSamen(p: {
  pool: readonly TbsSpec[]
  quota: ReadonlyMap<ExamenBlokId, number>
  rng: () => number
  gewicht?: (s: TbsSpec) => number
  aanvullen?: boolean
}): Samenstelling {
  const w = p.gewicht ?? (() => 1)
  const pool = p.pool.filter(examenWaardig)
  const gekozen: TbsSpec[] = []
  const plaats: string[] = []
  const ids = new Set<string>()
  const perConcept = new Map<string, number>()
  const vrij = (s: TbsSpec) => !ids.has(s.id) && s.concepten.every((c) => (perConcept.get(c) ?? 0) < MAX_PER_CONCEPT)
  const trek = (kand: TbsSpec[]): TbsSpec | null => {
    const k = kand.filter(vrij)
    if (!k.length) return null
    const tot = k.reduce((t, s) => t + w(s), 0)
    let r = p.rng() * tot
    for (const s of k) {
      r -= w(s)
      if (r <= 0) return s
    }
    return k[k.length - 1]
  }
  const neem = (s: TbsSpec, label: string) => {
    gekozen.push(s)
    plaats.push(label)
    ids.add(s.id)
    for (const c of s.concepten) perConcept.set(c, (perConcept.get(c) ?? 0) + 1)
  }
  const tekort: Samenstelling['tekort'] = []
  const perBlok = { theorie: 0, werkzitting: 0, verbakel: 0, tandheelkundig: 0 } as Record<ExamenBlokId, number>
  const volgorde: { blok: ExamenBlokId; start: number }[] = []
  for (const b of EXAMEN_BLOKKEN) {
    const n = p.quota.get(b.id) ?? 0
    if (!n) continue
    const binnen = pool.filter((s) => BLOK_VAN_EXAMEN[b.id].includes(s.blok))
    const start = gekozen.length
    for (const pl of plaatsenVoor(b.id, n)) {
      const kand = binnen.filter((s) => s.concepten.some((c) => pl.concepten.includes(c)))
      for (let k = 0; k < pl.n; k++) {
        const s = trek(kand)
        if (s) neem(s, pl.label)
      }
    }
    while (gekozen.length - start < n) {
      const s = trek(binnen)
      if (!s) break
      neem(s, 'aangevuld (zelfde blok)')
    }
    perBlok[b.id] = gekozen.length - start
    if (gekozen.length - start < n) tekort.push({ blok: b.id, gevraagd: n, gevonden: gekozen.length - start })
    volgorde.push({ blok: b.id, start })
  }
  const doel = [...p.quota.values()].reduce((a, b) => a + b, 0)
  if (p.aanvullen)
    while (gekozen.length < doel) {
      const s = trek(pool)
      if (!s) break
      neem(s, 'aangevuld (ander blok)')
      perBlok[examenBlokVan(s.blok)]++
    }
  // per blok schudden, blokken in vaste volgorde
  const paren = gekozen.map((s, i) => ({ s, l: plaats[i], b: examenBlokVan(s.blok), r: p.rng() }))
  const rang = new Map(EXAMEN_BLOKKEN.map((b, i) => [b.id, i]))
  paren.sort((a, b) => rang.get(a.b)! - rang.get(b.b)! || a.r - b.r)
  return { vragen: paren.map((x) => x.s), plaats: paren.map((x) => x.l), perBlok, tekort }
}

export type Antwoord = { juist: boolean; blanco: boolean }
/** +1 juist, −1/3 fout, 0 blanco; op 20 (niet onder 0) */
export function score(antw: readonly Antwoord[], straf = STRAF) {
  const juist = antw.filter((a) => !a.blanco && a.juist).length
  const fout = antw.filter((a) => !a.blanco && !a.juist).length
  const blanco = antw.filter((a) => a.blanco).length
  const punten = Math.round((juist - straf * fout) * 100) / 100
  const max = antw.length
  const op20 = max ? Math.max(0, Math.round(((20 * punten) / max) * 10) / 10) : 0
  return { juist, fout, blanco, punten, max, op20, procent: max ? Math.max(0, Math.round((100 * punten) / max)) : 0 }
}

export type PresetId = 'echt' | 'blok' | 'klassiekers' | 'fouten'
export const PRESETS: { id: PresetId; naam: string; uitleg: string }[] = [
  { id: 'echt', naam: 'Echt examen', uitleg: '40 vragen: 18 theorie, 9 werkzittingen, 7 Verbakel, 6 tandheelkundig deel. Verdeling per concept zoals op de oude examens.' },
  { id: 'blok', naam: 'Per blok', uitleg: 'Eén blok, met zijn aantal vragen van het examen of een eigen aantal.' },
  { id: 'klassiekers', naam: 'Alleen klassiekers', uitleg: 'Vragen die in meerdere jaren terugkwamen, en de bankvragen die ze nabootsen.' },
  { id: 'fouten', naam: 'Mijn fouten', uitleg: 'Kaarten waarvan je laatste antwoord fout was.' },
]

export type ExamenConfig = { vak: 'thk-biostatistiek'; preset: PresetId; blok: ExamenBlokId | null; aantal: number; minuten: number }
