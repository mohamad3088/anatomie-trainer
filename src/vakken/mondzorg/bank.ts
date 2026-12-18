// De vragenbank van Preventieve mondzorg in het gedeelde `Vraag`-formaat (VraagRunner).
// Bron: inhoud/*.json, geschreven door `node scripts/pmz/import.mjs` uit `../tandheelkunde/Preventieve mondzorg/vragen/`.
// Kaart-id's (nooit hernoemen: voortgang):
//  pm:fam:<slug>          familie: varianten per lid ("welk begrip past bij…") en per paar ("wat onderscheidt A van B?")
//  pm:mis:<slug>          misvatting: "welke uitspraak is juist" of "welke is fout" (nooit met een spiegelpaar samen)
//  pm:stel:<slug>         combinatiestelling (I, II, III)
//  pm:ket:<slug>          keten: volgorde, "welke stap volgt direct op…", "als … wat dan?"
//  pm:oef:<slug>          sorteer/koppel/tabel (matrix) en MC-varianten
//  pm:el:<slug>           begrip als flashcard (fsrs: false); pm:el:<slug>.mc1 = definitie → begrip (MC)
//  pm:open:<slug>         open vraag uit Z2 (checklist, zelf afvinken)
//  pm:ex:<id>             oude examenvraag (checklist); pm:ex:<id>.mc<n> = MC-conceptvraag
//  pm:v:<id>, pm:<ouder>.mc<n>  losse meerkeuzevragen uit de bron
//  pm:gen:etiket-*        etiketlezer (gen/etiket.ts)
// Een kaart is een pool van varianten (`sleutels`); `gezien.ts` zorgt dat nieuwe varianten voorgaan.
import { mulberry32, shuffle, type Rng, type Vraag } from '../../lib/questions'
import { pick } from './gen/basis'
import { generatorVraag } from './bouw'
import { ETIKET_GENERATOREN } from './gen/etiket'
import { kiesOngezien, onthoud } from './gezien'
import { HOOFDSTUK_VAN_SECTIE, kort } from './inhoud'
import ruwBegrippen from './inhoud/begrippen.json'
import ruwFamilies from './inhoud/families.json'
import ruwKetens from './inhoud/ketens.json'
import ruwKlassiekers from './inhoud/klassiekers.json'
import ruwMis from './inhoud/misvattingen.json'
import ruwOud from './inhoud/oudexamen.json'
import ruwSorteer from './inhoud/sorteer.json'
import ruwZ2 from './inhoud/z2.json'

// ---------- bronformaat (zie vragen/FORMAAT.md) ----------
type Basis = { id: string; sectie: string; hoofdstuk: string; bron: string; concepten: string[]; teControleren?: boolean; twijfel?: string }
export type BronOptie = { tekst: string; juist: boolean; waarom?: string }
export type BronMC = Basis & { vraag: string; opties: BronOptie[]; uitleg?: string }
export type BronOpen = Basis & { vraag: string; model: string; checklist: { punt: string; gewicht: number }[] }
export type Lid = { naam: string; definitie: string; kenmerk: string; mechanisme?: string | null; indicatie?: string | null; voordeel?: string | null; nadeel?: string | null; bron: string; sectie: string }
export type Familie = Basis & { titel: string; leden: Lid[]; verschillen: { a: string; b: string; verschil: string }[]; mc: BronMC[] }
export type Misvatting = Basis & { fout: string; juist: string; waarom: string; groep?: string; spiegelVan?: string[] }
export type Stelling = Basis & { tekst: string; waar: boolean; waarom: string; groep?: string }
export type Keten = Basis & { titel: string; intro?: string; stappen: { tekst: string; waarom?: string }[]; oorzaakGevolg: { als: string; dan: string; waarom?: string }[]; mc: BronMC[] }
export type Sorteer = Basis & { type: 'sorteer' | 'koppel' | 'tabel'; titel: string; uitleg?: string; categorieen: string[]; items: { tekst: string; categorie: string; waarom?: string }[]; mc: BronMC[] }
export type Begrip = Basis & { term: string; definitie: string; familie: string | null; lijktOp?: string[]; z2?: boolean; merkInBron?: string; nietMeerGedoceerd?: boolean }
export type OudeVraag = BronOpen & { soort: 'open' | 'begrip'; zittingen: string[]; onderwerp: string; nietMeerGedoceerd: boolean; mc: BronMC[] }
export type Klassieker = { slug: string; naam: string; aantal: number; aantalJaren: number; laatsteJaar: string }

export const FAMILIES = ruwFamilies as Familie[]
export const MISVATTINGEN = (ruwMis as { misvattingen: Misvatting[] }).misvattingen
export const STELLINGEN = (ruwMis as { stellingen: Stelling[] }).stellingen
export const KETENS = ruwKetens as Keten[]
export const SORTEER = ruwSorteer as Sorteer[]
export const BEGRIPPEN = ruwBegrippen as Begrip[]
export const Z2 = ruwZ2 as (BronOpen | BronMC)[]
export const OUD = ruwOud as OudeVraag[]
export const KLASSIEKERS = ruwKlassiekers as Klassieker[]
export const KLASSIEKER = new Map(KLASSIEKERS.map((k) => [k.slug, k]))

// ---------- kaarten ----------
export type PmzVorm = 'familie' | 'misvatting' | 'stelling' | 'keten' | 'sorteer' | 'begrip' | 'mc' | 'open' | 'oud' | 'generator'
export const VORM_LABEL: Record<PmzVorm, string> = {
  familie: 'Verwarbare begrippen', misvatting: 'Misvatting', stelling: 'Combinatiestelling', keten: 'Mechanisme-keten', sorteer: 'Sorteren en koppelen',
  begrip: 'Begrip (flashcard)', mc: 'Meerkeuze', open: 'Open vraag (Z2)', oud: 'Oud examen (open)', generator: 'Etiketlezer',
}
export const VORMEN = Object.keys(VORM_LABEL) as PmzVorm[]

export type BankSpec = {
  id: string
  /** PM1–PM13 */
  hoofdstuk: string
  sectie: string
  bron: string
  concepten: string[]
  vorm: PmzVorm
  /** varianten van deze kaart (voor gezien.ts en de tests) */
  sleutels: string[]
  /** false = flashcard of open vraag: geen schema in de conceptplanning */
  fsrs: boolean
  /** false = niet in sessie of proefexamen (niet meer gedoceerd) */
  inSessie: boolean
  meerkeuze: boolean
  teControleren?: string
  nietMeerGedoceerd?: boolean
  /** oude examens: onderwerp (klassiekers.ts) en zittingen */
  onderwerp?: string
  zittingen?: string[]
  /** id van de oudervraag (bij .mc<n>) */
  ouder?: string
}

type Rij = { tekst: string; juist: boolean; waarom?: string }
type Maker = (sleutel: string, rng: Rng) => Vraag
const SPECS: BankSpec[] = []
const MAKERS = new Map<string, Maker>()

const onzeker = (x: { teControleren?: boolean; twijfel?: string }) => (x.teControleren ? x.twijfel || 'Nog niet zeker: kijk de uitleg en de samenvatting na.' : undefined)
const hoofdstukVan = (x: { hoofdstuk: string; sectie: string }) => (/^PM\d+$/.test(x.hoofdstuk) ? x.hoofdstuk : HOOFDSTUK_VAN_SECTIE.get(x.sectie) ?? 'PM0')

function kaart(x: Basis, vorm: PmzVorm, sleutels: string[], maak: Maker, extra: Partial<BankSpec> = {}) {
  if (MAKERS.has(x.id)) throw new Error(`dubbele kaart ${x.id}`)
  if (!sleutels.length) return
  MAKERS.set(x.id, maak)
  SPECS.push({ id: x.id, hoofdstuk: hoofdstukVan(x), sectie: x.sectie, bron: x.bron, concepten: x.concepten, vorm, sleutels, fsrs: true, inSessie: true, meerkeuze: true, teControleren: onzeker(x), ...extra })
}

function basisVan(x: Basis, label: string): Omit<Vraag, 'vorm' | 'prompt' | 'antwoordTekst'> {
  const h = hoofdstukVan(x)
  return {
    kaartId: x.id, type: 'pmz', hoofdstuk: h, prof: x.concepten[0] ?? 'overig', soort: 'overig',
    typeLabel: label, hoofdstukLabel: kort(h) || 'Algemeen', bron: x.bron, lees: { sectie: x.sectie, basis: '/pmz' }, teControleren: onzeker(x),
  }
}

/** Meerkeuze: geschud, elke foute optie met haar waarom. */
function mc(rij: Rij[], rng: Rng, schud = true) {
  const lijst = (schud ? shuffle(rij, rng) : rij).map((x, i) => ({ ...x, id: `o${i}` }))
  const juist = lijst.find((x) => x.juist)!
  return {
    vorm: 'mc' as const,
    opties: lijst.map(({ id, tekst }) => ({ id, tekst })),
    juisteIds: [juist.id],
    antwoordTekst: juist.tekst,
    hints: Object.fromEntries(lijst.filter((x) => !x.juist && x.waarom).map((x) => [x.id, x.waarom!])),
    toonAlleHints: true,
  }
}
const sleutelRng = (id: string, sleutel: string) => {
  let h = 2166136261
  const t = `${id}:${sleutel}`
  for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619)
  return mulberry32(h >>> 0)
}
const norm = (t: string) => t.trim().toLowerCase()
/** De eerste n teksten uit `kandidaten` die nog niet in `bezet` zitten (hoofdletterongevoelig). */
function neemUniek<T>(kandidaten: T[], tekst: (x: T) => string, bezet: string[], n: number): T[] {
  const g = new Set(bezet.map(norm))
  const uit: T[] = []
  for (const k of kandidaten) {
    const t = norm(tekst(k))
    if (!t || g.has(t)) continue
    g.add(t)
    uit.push(k)
    if (uit.length >= n) break
  }
  return uit
}
/** eerst `eigen`, dan dezelfde hoofdstukken, dan de rest (elk deel geschud) */
const voorkeur = <T>(rng: Rng, ...lagen: T[][]) => lagen.flatMap((l) => shuffle(l, rng))

function bronMC(m: BronMC, label: string, extra: Partial<BankSpec> = {}) {
  kaart(m, 'mc', ['mc'], (_s, rng) => {
    const rij = m.opties.map((o) => ({ tekst: o.tekst, juist: o.juist, waarom: o.waarom }))
    return { ...basisVan(m, label), prompt: m.vraag, uitleg: m.uitleg || undefined, ...mc(rij, rng) }
  }, extra)
}

/** Kleine letter vooraan, behalve bij een afkorting (CHX, ECC, pH blijft). */
export const klein = (t: string) => (/^[A-ZÀ-Þ][a-zà-ÿ\s]/.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t)
/** Titel als zin: eindigt op een leesteken, zodat titel en vraag gescheiden zijn. */
export const zin = (t: string) => (/[.?!:]$/.test(t.trim()) ? t.trim() : `${t.trim()}.`)

// ---------- families ----------
const VELD_LABEL = { definitie: 'definitie', kenmerk: 'wat het onderscheidt', mechanisme: 'mechanisme', indicatie: 'indicatie' } as const
type Veld = keyof typeof VELD_LABEL
const alleLeden = FAMILIES.flatMap((f) => f.leden.map((l) => ({ f, l })))
const verschilVan = (f: Familie, a: string, b: string) => f.verschillen.find((v) => (v.a === a && v.b === b) || (v.a === b && v.b === a))?.verschil

for (const f of FAMILIES) {
  const sleutels: string[] = []
  f.leden.forEach((l, i) => {
    for (const v of Object.keys(VELD_LABEL) as Veld[]) {
      const w = l[v]
      // bruikbaar als geen ander lid dezelfde omschrijving heeft
      if (w && f.leden.every((o, j) => j === i || norm(o[v] ?? '') !== norm(w))) sleutels.push(`lid:${i}:${v}`)
    }
  })
  f.leden.forEach((a, i) => f.leden.forEach((b, j) => { if (i !== j && norm(a.kenmerk) !== norm(b.kenmerk)) sleutels.push(`paar:${i}:${j}`) }))
  const label = `${VORM_LABEL.familie} · ${f.titel}`
  kaart(f, 'familie', sleutels, (sleutel, rng0) => {
    const rng = sleutelRng(f.id, sleutel)
    const [soort, a, b] = sleutel.split(':')
    const anderen = alleLeden.filter((x) => x.f !== f)
    if (soort === 'lid') {
      const l = f.leden[Number(a)]
      const v = b as Veld
      const namen = neemUniek(voorkeur(rng, f.leden.filter((o) => o !== l), anderen.filter((x) => x.f.hoofdstuk === f.hoofdstuk).map((x) => x.l), anderen.filter((x) => x.f.hoofdstuk !== f.hoofdstuk).map((x) => x.l)), (o) => o.naam, [l.naam], 4)
      const rij: Rij[] = [{ tekst: l.naam, juist: true }, ...namen.map((o) => ({ tekst: o.naam, juist: false, waarom: `${o.naam}: ${o.kenmerk}` }))]
      return { ...basisVan(f, label), prompt: `Welk begrip past bij deze omschrijving (${VELD_LABEL[v]})?\n“${l[v]}”`, uitleg: `${l.naam}: ${l.kenmerk}`, ...mc(rij, rng0) }
    }
    const A = f.leden[Number(a)], B = f.leden[Number(b)]
    const kenmerken = neemUniek(voorkeur(rng, f.leden.filter((o) => o !== A && o !== B), anderen.filter((x) => x.f.hoofdstuk === f.hoofdstuk).map((x) => x.l), anderen.filter((x) => x.f.hoofdstuk !== f.hoofdstuk).map((x) => x.l)), (o) => o.kenmerk, [A.kenmerk, B.kenmerk], 3)
    const rij: Rij[] = [
      { tekst: A.kenmerk, juist: true },
      { tekst: B.kenmerk, juist: false, waarom: `Dit kenmerkt ${B.naam}, niet ${A.naam}.` },
      ...kenmerken.map((o) => ({ tekst: o.kenmerk, juist: false, waarom: `Dit kenmerkt ${o.naam}.` })),
    ]
    const verschil = verschilVan(f, A.naam, B.naam)
    return { ...basisVan(f, label), prompt: `Wat kenmerkt ${A.naam}, in tegenstelling tot ${B.naam}?`, uitleg: verschil ? `Verschil: ${verschil}` : `${A.naam}: ${A.kenmerk}`, ...mc(rij, rng0) }
  })
  for (const m of f.mc) bronMC(m, label, { ouder: f.id })
}

// ---------- misvattingen ----------
const spiegels = new Map<string, Set<string>>()
for (const m of MISVATTINGEN) for (const s of m.spiegelVan ?? []) {
  if (!spiegels.has(m.id)) spiegels.set(m.id, new Set())
  if (!spiegels.has(s)) spiegels.set(s, new Set())
  spiegels.get(m.id)!.add(s)
  spiegels.get(s)!.add(m.id)
}
/** Spiegelparen (dezelfde denkfout vanuit een andere hoek) komen nooit samen in één vraag. */
export const zijnSpiegel = (a: string, b: string) => !!spiegels.get(a)?.has(b)

function misAnderen(m: Misvatting, rng: Rng): Misvatting[] {
  const ok = MISVATTINGEN.filter((o) => o.id !== m.id && !zijnSpiegel(m.id, o.id))
  return voorkeur(rng, ok.filter((o) => o.groep && o.groep === m.groep), ok.filter((o) => o.groep !== m.groep && o.hoofdstuk === m.hoofdstuk), ok.filter((o) => o.groep !== m.groep && o.hoofdstuk !== m.hoofdstuk))
}
/** Kies 3 extra misvattingen die onderling geen spiegelpaar vormen. */
function drieZonderSpiegel(m: Misvatting, rng: Rng, tekst: (o: Misvatting) => string, bezet: string[], minLengte = 0): Misvatting[] {
  const uit: Misvatting[] = []
  // raadbaarheid: eerst afleiders die minstens even lang zijn als het juiste antwoord (stabiel: de voorkeursvolgorde blijft)
  const kand = neemUniek(misAnderen(m, rng), tekst, bezet, minLengte ? 400 : 40)
  const lang = (o: Misvatting) => (tekst(o).length >= minLengte ? 0 : 1)
  for (const o of [...kand].sort((a, b) => lang(a) - lang(b))) {
    if (uit.some((u) => zijnSpiegel(u.id, o.id))) continue
    uit.push(o)
    if (uit.length === 3) break
  }
  return uit
}
for (const m of MISVATTINGEN) {
  kaart(m, 'misvatting', ['juist', 'fout'], (sleutel, rng0) => {
    const rng = sleutelRng(m.id, sleutel)
    const basis = basisVan(m, VORM_LABEL.misvatting)
    if (sleutel === 'juist') {
      const extra = drieZonderSpiegel(m, rng, (o) => o.fout, [m.fout, m.juist], m.juist.length)
      const rij: Rij[] = [{ tekst: m.juist, juist: true }, { tekst: m.fout, juist: false, waarom: m.waarom }, ...extra.map((o) => ({ tekst: o.fout, juist: false, waarom: `Fout. Juist is: ${o.juist}` }))]
      return { ...basis, prompt: 'Welke uitspraak is juist?', uitleg: m.waarom, ...mc(rij, rng0) }
    }
    const extra = drieZonderSpiegel(m, rng, (o) => o.juist, [m.fout, m.juist])
    const rij: Rij[] = [{ tekst: m.fout, juist: true }, { tekst: m.juist, juist: false, waarom: 'Deze uitspraak klopt.' }, ...extra.map((o) => ({ tekst: o.juist, juist: false, waarom: 'Deze uitspraak klopt.' }))]
    return { ...basis, prompt: 'Welke uitspraak is fout?', uitleg: `Fout, want: ${m.waarom} Juist is: ${m.juist}`, ...mc(rij, rng0) }
  })
}

// ---------- combinatiestellingen ----------
const ROMEIN = ['I', 'II', 'III']
const DEELVERZAMELINGEN = [[0], [1], [2], [0, 1], [0, 2], [1, 2], [0, 1, 2], []]
const subsetTekst = (s: number[]) => (s.length === 0 ? 'geen enkele' : s.length === 1 ? `alleen ${ROMEIN[s[0]]}` : s.length === 2 ? `${ROMEIN[s[0]]} en ${ROMEIN[s[1]]}` : 'I, II en III')
/** Uitspraken voor combinaties: de stellingen plus de juiste en foute versie van elke misvatting. */
type Uitspraak = { tekst: string; waar: boolean; waarom: string; groep?: string; hoofdstuk: string; bronId: string }
const UITSPRAKEN: Uitspraak[] = [
  ...STELLINGEN.map((x) => ({ tekst: x.tekst, waar: x.waar, waarom: x.waarom, groep: x.groep, hoofdstuk: x.hoofdstuk, bronId: x.id })),
  ...MISVATTINGEN.flatMap((m) => [
    { tekst: m.juist, waar: true, waarom: m.waarom, groep: m.groep, hoofdstuk: m.hoofdstuk, bronId: m.id },
    { tekst: m.fout, waar: false, waarom: `${m.waarom} Juist is: ${m.juist}`, groep: m.groep, hoofdstuk: m.hoofdstuk, bronId: m.id },
  ]),
]
for (const s of STELLINGEN) {
  kaart(s, 'stelling', ['s0', 's1', 's2', 's3'], (sleutel, rng0) => {
    const rng = sleutelRng(s.id, sleutel)
    // het doel (welke van de drie juist zijn) is gelijk verdeeld, zodat "I, II en III" niet vaak het antwoord is
    const doel = pick(DEELVERZAMELINGEN.filter((d) => d.includes(0) === s.waar), rng)
    const plek = shuffle([0, 1, 2], rng)
    const eigen: Uitspraak = { tekst: s.tekst, waar: s.waar, waarom: s.waarom, groep: s.groep, hoofdstuk: s.hoofdstuk, bronId: s.id }
    const gekozen: Uitspraak[] = [eigen]
    const pool = voorkeur(rng, UITSPRAKEN.filter((u) => u.groep && u.groep === s.groep), UITSPRAKEN.filter((u) => u.groep !== s.groep && u.hoofdstuk === s.hoofdstuk), UITSPRAKEN.filter((u) => u.hoofdstuk !== s.hoofdstuk))
    for (const k of [1, 2]) {
      const waar = doel.includes(k)
      const u = pool.find((x) => x.waar === waar && gekozen.every((g) => g.bronId !== x.bronId && norm(g.tekst) !== norm(x.tekst) && !zijnSpiegel(g.bronId, x.bronId)))!
      gekozen.push(u)
    }
    const drie: Uitspraak[] = []
    gekozen.forEach((u, i) => { drie[plek[i]] = u })
    const juistSet = drie.map((x, i) => (x.waar ? i : -1)).filter((i) => i >= 0)
    const sleutelJuist = juistSet.join()
    const andere = shuffle(DEELVERZAMELINGEN.filter((d) => d.join() !== sleutelJuist), rng).slice(0, 4)
    const per = drie.map((x, i) => `${ROMEIN[i]} is ${x.waar ? 'juist' : 'fout'}: ${x.waarom}`).join('\n')
    const rij: Rij[] = [juistSet, ...andere].map((d, i) => ({ tekst: subsetTekst(d), juist: i === 0, waarom: i === 0 ? undefined : `Nee: ${drie.map((x, k) => `${ROMEIN[k]} is ${x.waar ? 'juist' : 'fout'}`).join(', ')}.` }))
    rij.sort((a, b) => DEELVERZAMELINGEN.findIndex((d) => subsetTekst(d) === a.tekst) - DEELVERZAMELINGEN.findIndex((d) => subsetTekst(d) === b.tekst))
    const tekst = drie.map((x, i) => `${ROMEIN[i]}. ${x.tekst}`).join('\n')
    return { ...basisVan(s, VORM_LABEL.stelling), prompt: `Welke stellingen zijn juist?\n${tekst}`, uitleg: per, ...mc(rij, rng0, false) }
  })
}

// ---------- ketens ----------
const alleStappen = KETENS.flatMap((k) => k.stappen.map((s) => ({ k, s })))
const alleGevolgen = KETENS.flatMap((k) => k.oorzaakGevolg.map((o) => ({ k, o })))
for (const k of KETENS) {
  const sleutels = [
    ...(k.stappen.length >= 3 ? ['volgorde'] : []),
    ...k.stappen.slice(0, -1).map((_, i) => `volgt:${i}`),
    ...k.oorzaakGevolg.map((_, i) => `og:${i}`),
  ]
  const label = `${VORM_LABEL.keten} · ${k.titel}`
  const kop = zin(k.titel)
  kaart(k, 'keten', sleutels, (sleutel, rng0) => {
    const rng = sleutelRng(k.id, sleutel)
    const basis = basisVan(k, label)
    if (sleutel === 'volgorde') {
      const juist = k.stappen.map((s) => s.tekst)
      let items = shuffle(juist, rng0)
      if (items.join('|') === juist.join('|')) items = [...items.slice(1), items[0]]
      return { ...basis, vorm: 'volgorde', prompt: `${kop}\nZet de stappen in de juiste volgorde.`, items, juisteVolgorde: juist, antwoordTekst: juist.map((x, i) => `${i + 1}. ${x}`).join('\n'), uitleg: [...k.stappen.filter((s) => s.waarom).map((s) => `${s.tekst}: ${s.waarom}`), k.intro].filter(Boolean).join('\n') || undefined }
    }
    const [soort, n] = sleutel.split(':')
    const i = Number(n)
    if (soort === 'volgt') {
      const hier = k.stappen[i], volgende = k.stappen[i + 1]
      const eigen = k.stappen.filter((_, j) => j !== i && j !== i + 1)
      const elders = alleStappen.filter((x) => x.k !== k)
      const fout = neemUniek([...shuffle(eigen, rng), ...voorkeur(rng, elders.filter((x) => x.k.hoofdstuk === k.hoofdstuk).map((x) => x.s), elders.filter((x) => x.k.hoofdstuk !== k.hoofdstuk).map((x) => x.s))], (s) => s.tekst, [hier.tekst, volgende.tekst], 4)
      const plaats = (s: { tekst: string }) => k.stappen.findIndex((x) => x.tekst === s.tekst)
      const rij: Rij[] = [{ tekst: volgende.tekst, juist: true }, ...fout.map((s) => ({ tekst: s.tekst, juist: false, waarom: plaats(s) < 0 ? 'Deze stap hoort niet bij dit proces.' : plaats(s) < i ? 'Deze stap komt eerder in het proces.' : 'Deze stap komt later, niet direct hierna.' }))]
      return { ...basis, prompt: `${kop}\nWelke stap volgt direct op: “${hier.tekst}”?`, uitleg: [volgende.waarom, `Volgorde: ${k.stappen.map((s) => s.tekst).join(' → ')}`, k.intro].filter(Boolean).join('\n'), ...mc(rij, rng0) }
    }
    const og = k.oorzaakGevolg[i]
    const elders = alleGevolgen.filter((x) => x.k !== k)
    const fout = neemUniek(voorkeur(rng, k.oorzaakGevolg.filter((o) => o !== og), elders.filter((x) => x.k.hoofdstuk === k.hoofdstuk).map((x) => x.o), elders.filter((x) => x.k.hoofdstuk !== k.hoofdstuk).map((x) => x.o)), (o) => o.dan, [og.dan], 4)
    const rij: Rij[] = [{ tekst: og.dan, juist: true }, ...fout.map((o) => ({ tekst: o.dan, juist: false, waarom: `Dat volgt als: ${klein(o.als)}.` }))]
    return { ...basis, prompt: `${kop}\nAls ${klein(og.als)}, wat gebeurt er dan?`, uitleg: og.waarom, ...mc(rij, rng0) }
  })
  for (const m of k.mc) bronMC(m, label, { ouder: k.id })
}

// ---------- sorteren en koppelen ----------
for (const o of SORTEER) {
  const sleutels = ['matrix']
  o.items.forEach((it, i) => {
    if (o.categorieen.length >= 5) sleutels.push(`cat:${i}`)
    else if (o.items.filter((x) => x.categorie !== it.categorie).length >= 4) sleutels.push(`item:${i}`)
  })
  const label = `${VORM_LABEL.sorteer} · ${o.titel}`
  kaart(o, 'sorteer', sleutels, (sleutel, rng0) => {
    const rng = sleutelRng(o.id, sleutel)
    const basis = { ...basisVan(o, label), uitleg: o.uitleg || undefined }
    if (sleutel === 'matrix') {
      const items = shuffle(o.items, rng0)
      return { ...basis, vorm: 'matrix', prompt: `${o.titel}: ${o.uitleg || 'koppel elk item aan de juiste categorie.'}`, matrix: items.map((it) => ({ label: it.tekst, opties: o.categorieen, juist: it.categorie, uitleg: it.waarom })), antwoordTekst: o.items.map((it) => `${it.tekst} → ${it.categorie}`).join('\n') }
    }
    const [soort, n] = sleutel.split(':')
    const it = o.items[Number(n)]
    if (soort === 'cat') {
      const fout = shuffle(o.categorieen.filter((c) => c !== it.categorie), rng).slice(0, 4)
      const rij: Rij[] = [{ tekst: it.categorie, juist: true }, ...fout.map((c) => ({ tekst: c, juist: false, waarom: `Bij “${c}” hoort: ${o.items.filter((x) => x.categorie === c).map((x) => x.tekst).join('; ') || 'niets uit deze oefening'}.` }))]
      return { ...basis, prompt: `${zin(o.titel)}\nWaar hoort dit bij: “${it.tekst}”?`, uitleg: it.waarom || basis.uitleg, ...mc(rij, rng0) }
    }
    const fout = shuffle(o.items.filter((x) => x.categorie !== it.categorie), rng).slice(0, 4)
    const rij: Rij[] = [{ tekst: it.tekst, juist: true }, ...fout.map((x) => ({ tekst: x.tekst, juist: false, waarom: `Dit hoort bij “${x.categorie}”.${x.waarom ? ` ${x.waarom}` : ''}` }))]
    return { ...basis, prompt: `${zin(o.titel)}\nWelke hoort bij “${it.categorie}”?`, uitleg: it.waarom || basis.uitleg, ...mc(rij, rng0) }
  })
  for (const m of o.mc) bronMC(m, label, { ouder: o.id })
}

// ---------- begrippen ----------
const TERM = new Map(BEGRIPPEN.map((b) => [norm(b.term), b]))
function begripAfleiders(b: Begrip, rng: Rng): Begrip[] {
  const ok = (x: Begrip) => x.id !== b.id && norm(x.definitie) !== norm(b.definitie)
  const lijkt = (b.lijktOp ?? []).map((t) => TERM.get(norm(t))).filter((x): x is Begrip => !!x && ok(x))
  const rest = BEGRIPPEN.filter((x) => ok(x) && !lijkt.includes(x))
  return neemUniek(voorkeur(rng, lijkt, rest.filter((x) => b.familie && x.familie === b.familie), rest.filter((x) => x.sectie === b.sectie && !(b.familie && x.familie === b.familie)), rest.filter((x) => x.sectie !== b.sectie && x.hoofdstuk === b.hoofdstuk && !(b.familie && x.familie === b.familie)), rest.filter((x) => x.hoofdstuk !== b.hoofdstuk && !(b.familie && x.familie === b.familie))), (x) => x.term, [b.term], 4)
}
for (const b of BEGRIPPEN) {
  const niet = b.nietMeerGedoceerd ? ' · niet meer gedoceerd' : ''
  const extra: Partial<BankSpec> = { nietMeerGedoceerd: b.nietMeerGedoceerd, inSessie: !b.nietMeerGedoceerd }
  kaart(b, 'begrip', ['kaart'], () => ({
    ...basisVan(b, `Begrip${b.z2 ? ' · examenbegrip (Z2)' : ''}${niet}`),
    vorm: 'kaart',
    prompt: `Wat is: ${b.term}?`,
    sub: 'Zeg of schrijf het antwoord (max. 3 zinnen), toon het en beoordeel jezelf.',
    // merkInBron (echte merknaam) wordt bewust nooit getoond
    antwoordTekst: b.definitie,
  }), { ...extra, fsrs: false, meerkeuze: false })
  kaart({ ...b, id: `${b.id}.mc1` }, 'mc', ['mc'], (_s, rng0) => {
    const anderen = begripAfleiders(b, sleutelRng(b.id, 'mc'))
    const rij: Rij[] = [{ tekst: b.term, juist: true }, ...anderen.map((x) => ({ tekst: x.term, juist: false, waarom: `${x.term}: ${x.definitie}` }))]
    return { ...basisVan({ ...b, id: `${b.id}.mc1` }, `Begrip${niet}`), prompt: `Welk begrip past bij deze omschrijving?\n“${b.definitie}”`, uitleg: `${b.term}: ${b.definitie}`, ...mc(rij, rng0) }
  }, { ...extra, ouder: b.id })
}

// ---------- open vragen (Z2) en oude examens ----------
function openKaart(v: BronOpen, label: string, extra: Partial<BankSpec> = {}) {
  kaart(v, extra.vorm ?? 'open', ['open'], () => ({
    ...basisVan(v, label),
    vorm: 'bespreek',
    prompt: v.vraag,
    sub: 'Schrijf je antwoord zoals op het examen (of zeg het hardop). Toon daarna het model en vink de punten aan die je had.',
    checklist: v.checklist.map((c, i) => ({ label: String(i + 1), tekst: `${c.punt}${c.gewicht > 1 ? ` (×${c.gewicht})` : ''}`, gewicht: c.gewicht })),
    uitleg: `Modelantwoord: ${v.model}`,
    antwoordTekst: v.model,
  }), { fsrs: false, meerkeuze: false, ...extra })
}
for (const v of Z2) {
  if ('opties' in v) bronMC(v, 'Meerkeuze (Z2)')
  else openKaart(v, VORM_LABEL.open)
}
export const klassiekerTekst = (onderwerp: string) => {
  const k = KLASSIEKER.get(onderwerp)
  return k && k.aantal > 1 ? `klassieker ${k.aantal}×` : ''
}
/** Weetjes zonder examenwaarde (geen lijstjes of weetjes): oefenbaar, maar niet in sessie of proefexamen. Id's niet hernoemen. */
export const WEETJES = new Set(['pm:ex:ex105'])
for (const v of OUD) {
  const extra: Partial<BankSpec> = { onderwerp: v.onderwerp, zittingen: v.zittingen, nietMeerGedoceerd: v.nietMeerGedoceerd, inSessie: !v.nietMeerGedoceerd && !WEETJES.has(v.id) }
  const label = ['Oud examen', v.zittingen.join(', '), klassiekerTekst(v.onderwerp), v.nietMeerGedoceerd ? 'niet meer gedoceerd' : ''].filter(Boolean).join(' · ')
  openKaart(v, label, { ...extra, vorm: 'oud' })
  for (const m of v.mc) bronMC(m, `${label} · meerkeuze`, { ...extra, ouder: v.id })
}

// ---------- etiketlezer ----------
for (const g of ETIKET_GENERATOREN) {
  const sectie = g.sectie
  kaart({ id: g.id, sectie, hoofdstuk: `PM${g.hoofdstuk}`, bron: 'H6 · Tandpasta en mondspoeling; H7 · Tandpasta: chemische compatibiliteit; H10 · Zorgplan', concepten: g.concepten.slice(0, 2) }, 'generator', ['gen'], (_s, rng) => generatorVraag(g, rng, `${VORM_LABEL.generator} · ${g.titel}`))
}

export const BANK: readonly BankSpec[] = SPECS
export const BANK_BY_ID = new Map(SPECS.map((s) => [s.id, s]))

/** Bouw een vraag. Zonder `sleutel` kiest gezien.ts een variant die je nog niet zag. */
export function maakBankVraag(id: string, opt: { rng?: Rng; sleutel?: string } = {}): Vraag {
  const spec = BANK_BY_ID.get(id)
  const maak = MAKERS.get(id)
  if (!spec || !maak) throw new Error(`onbekende kaart ${id}`)
  const rng = opt.rng ?? mulberry32(Math.floor(Math.random() * 2 ** 31))
  const sleutel = opt.sleutel ?? kiesOngezien(id, spec.sleutels, rng)
  if (!opt.sleutel) onthoud(id, sleutel)
  return maak(sleutel, rng)
}

