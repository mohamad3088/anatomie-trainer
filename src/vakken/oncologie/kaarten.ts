// Alle kaarten van Oncologie. Id's beginnen met "on:" en zijn stabiel (nooit hernoemen: voortgang):
//  on:v:<id>      bankvraag (id zonder "on-")      on:vig:<id>  casus uit de bank       on:kr:<id>   kruisvraag
//  on:mis:<id>    misvatting (contrastkaart)       on:fam:<id>  familie van begrippen   on:el:<id>   begrippenkaart
//  on:oef:<id>    tabel/volgorde/koppel            on:open:<id> open vraag              on:ex:<id>   oude examenvraag
//  on:stel:<id>   combinatiestelling               on:gen:<naam> generator
// Een kaart is een pool van varianten; `onco:gezien` zorgt dat ongeziene varianten eerst komen.
import { mulberry32, shuffle, type KaartSpec, type MaakOpties, type Rng, type Vraag } from '../../lib/questions'
import { GENERATOREN } from './gen'
import { gezienVan, kiesOngezien, onthoud } from './gezien'
import { docentVan, kort, sectieTitel } from './inhoud'
import ruwEl from './inhoud/elementen.json'
import ruwFam from './inhoud/families.json'
import ruwKr from './inhoud/kruis.json'
import ruwMis from './inhoud/misvattingen.json'
import ruwOef from './inhoud/oefeningen.json'
import ruwOpen from './inhoud/open.json'
import ruwOud from './inhoud/oud.json'
import ruwVragen from './inhoud/vragen.json'
import type { BronVraag, Element, Familie, KaartSoort, Misvatting, Oefening, OncoSoort, OpenVraag, OudeVraag } from './types'

export const VRAGEN = ruwVragen as unknown as BronVraag[]
export const KRUIS = ruwKr as unknown as BronVraag[]
export const OPEN = ruwOpen as unknown as OpenVraag[]
export const MISVATTINGEN = ruwMis as unknown as Misvatting[]
export const OEFENINGEN = ruwOef as unknown as Oefening[]
export const FAMILIES = ruwFam as unknown as Familie[]
export const ELEMENTEN = ruwEl as unknown as Element[]
export const OUD = ruwOud as unknown as OudeVraag[]

export const SOORT_LABEL: Record<OncoSoort, string> = {
  begrip: 'Begrip', situatie: 'Situatie', 'zeker-fout': 'Wat is zeker fout', stelling: 'Stelling', combi: 'Combinatiestelling', casus: 'Casus', tabel: 'Tabel lezen', reken: 'Rekenen',
  volgorde: 'Volgorde', studie: 'Studie interpreteren', figuur: 'Figuur', valkuil: 'Valkuil', mechanisme: 'Mechanisme', getal: 'Getal',
  misvatting: 'Misvatting', familie: 'Verwarbare begrippen', begrippen: 'Begrippenkaart', oefening: 'Tabel/volgorde/koppel', open: 'Open vraag', oud: 'Oud examen', kruis: 'Kruisvraag', generator: 'Rekenen en redeneren',
}
export const SOORTEN = Object.keys(SOORT_LABEL) as OncoSoort[]
export const KAARTSOORT_LABEL: Record<KaartSoort, string> = {
  vraag: 'Bankvragen', casus: 'Casussen', misvatting: 'Misvattingen', familie: 'Families', element: 'Begrippenkaarten', oefening: 'Matrices', open: 'Open vragen', oud: 'Oude examens', kruis: 'Kruisvragen', stelling: 'Combinatiestellingen', generator: 'Generatoren',
}
export const KAARTSOORTEN = Object.keys(KAARTSOORT_LABEL) as KaartSoort[]

export type OncoSpec = KaartSpec & {
  sectie: string
  kaartSoort: KaartSoort
  nummer: number
  docent: string
  marker: string
  letop?: string
  familie?: string
  /** oude examenvraag van het vroegere vak */
  oudVak?: boolean
  /** hoe vaak een oude vraag terugkwam */
  keer?: number
  /** beeldvorming (les 6): H7-vragen met marker aanvulling */
  beeld?: boolean
  teControleren?: boolean
}

type Maker = (opt: MaakOpties) => Vraag
const SPECS: OncoSpec[] = []
const TEKST = new Map<string, string>()
const MAKERS = new Map<string, Maker>()

function kaart(id: string, hoofdstuk: number, sectie: string, kaartSoort: KaartSoort, soort: OncoSoort, maak: Maker, extra: Partial<OncoSpec> = {}) {
  if (MAKERS.has(id)) throw new Error(`dubbele kaart ${id}`)
  MAKERS.set(id, maak)
  const docent = hoofdstuk ? docentVan(hoofdstuk) : 'oud vak'
  SPECS.push({ id, type: 'onco', hoofdstuk: `ON${hoofdstuk}`, nummer: hoofdstuk, prof: docent, docent, soort, kaartSoort, sectie, marker: '', fsrs: true, ...extra })
}

type Rij = { tekst: string; juist: boolean; waarom: string }

function basisVan(id: string, hoofdstuk: number, sectie: string, soort: OncoSoort, label: string, bron: string, oudVak = false) {
  return {
    kaartId: id,
    type: 'onco' as const,
    hoofdstuk: hoofdstuk ? `ON${hoofdstuk}` : 'ON0',
    hoofdstukLabel: hoofdstuk ? `H${hoofdstuk} · ${docentVan(hoofdstuk)}` : oudVak ? 'oud vak' : 'Algemeen',
    prof: hoofdstuk ? docentVan(hoofdstuk) : 'oud vak',
    soort,
    typeLabel: label,
    lees: sectie ? { sectie, basis: '/onco' } : undefined,
    bron: bron || (sectie ? `Samenvatting ${kort(`ON${hoofdstuk}`)}, “${sectieTitel(sectie)}”` : 'Oude examenvragen'),
  }
}

const onzeker = 'Dit antwoord is nog niet zeker: kijk de uitleg en de samenvatting na.'

/** meerkeuze: opties schudden; bij elke foute optie hoort een "waarom" */
function mc(rij: Rij[], rng: Rng, schud = true) {
  const lijst = (schud ? shuffle(rij, rng) : rij).map((x, i) => ({ ...x, id: `o${i}` }))
  const juist = lijst.find((x) => x.juist)!
  return {
    vorm: 'mc' as const,
    opties: lijst.map(({ id, tekst }) => ({ id, tekst })),
    juisteIds: [juist.id],
    antwoordTekst: juist.tekst,
    uitleg: juist.waarom || undefined,
    hints: Object.fromEntries(lijst.filter((x) => !x.juist && x.waarom).map((x) => [x.id, x.waarom])),
    toonAlleHints: true,
  }
}
const bank = (v: { opties: string[]; waarom: string[]; juist: number }): Rij[] => v.opties.map((tekst, i) => ({ tekst, waarom: v.waarom[i] ?? '', juist: i === v.juist }))
const rngVoor = (opt: MaakOpties) => opt.rng ?? mulberry32(Math.floor(Math.random() * 2 ** 31))
const zaad = (tekst: string) => { let h = 2166136261; for (let i = 0; i < tekst.length; i++) h = Math.imul(h ^ tekst.charCodeAt(i), 16777619); return h >>> 0 }
const uniekeTeksten = <T extends { tekst: string }>(l: T[]) => { const g = new Set<string>(); return l.filter((x) => !g.has(x.tekst) && (g.add(x.tekst), true)) }

// ---------- bankvragen, casussen en kruisvragen ----------
function bankKaart(v: BronVraag, id: string, kaartSoort: KaartSoort) {
  TEKST.set(id, v.vraag.slice(0, 140))
  kaart(id, v.hoofdstuk, v.sectie, kaartSoort, v.soort, (opt) => {
    const rng = rngVoor(opt)
    const m = mc(bank(v), rng, v.type !== 'juistfout')
    return {
      ...basisVan(id, v.hoofdstuk, v.sectie, v.soort, SOORT_LABEL[v.soort] ?? v.soort, v.bron),
      prompt: v.vraag,
      teControleren: v.teControleren ? onzeker : undefined,
      ...m,
      ...(v.type === 'juistfout' ? { hints: undefined, toonAlleHints: false } : {}),
    }
  }, { marker: v.marker ?? '', letop: v.letop, familie: v.familie, beeld: v.hoofdstuk === 7 && v.marker === 'aanvulling', teControleren: v.teControleren })
}
const zonderVoorvoegsel = (id: string, v: string) => id.replace(new RegExp(`^on-${v}-?`), '')
for (const v of VRAGEN) bankKaart(v, v.soort === 'casus' ? `on:vig:${zonderVoorvoegsel(v.id, '')}` : `on:v:${v.id.replace(/^on-/, '')}`, v.soort === 'casus' ? 'casus' : 'vraag')
for (const v of KRUIS) bankKaart(v, `on:kr:${v.id.replace(/^on-kr-?/, '')}`, 'kruis')

// ---------- misvattingen ----------
function misDistractors(v: Misvatting, rng: Rng, n: number): Misvatting[] {
  const anderen = MISVATTINGEN.filter((m) => m.id !== v.id && m.misvatting !== v.misvatting && m.misvatting !== v.juist)
  const rang = (m: Misvatting) => (v.familie && m.familie === v.familie ? 0 : m.hoofdstuk === v.hoofdstuk ? 1 : 2)
  const gesorteerd = shuffle(anderen, rng).sort((a, b) => rang(a) - rang(b))
  const uit: Misvatting[] = []
  const g = new Set([v.misvatting, v.juist])
  for (const m of gesorteerd) if (!g.has(m.misvatting) && uit.length < n) { uit.push(m); g.add(m.misvatting) }
  return uit
}
for (const v of MISVATTINGEN) {
  const id = `on:mis:${v.id.replace(/^on-mis-/, '')}`
  TEKST.set(id, v.misvatting)
  const sleutels = ['dual', 'mc1', 'mc2', 'mc3']
  kaart(id, v.hoofdstuk, v.sectie, 'misvatting', 'misvatting', (opt) => {
    const rng0 = rngVoor(opt)
    const sleutel = opt.vorm === 'mc' ? 'mc1' : kiesOngezien(id, sleutels, rng0)
    onthoud(id, sleutel)
    const rng = mulberry32(zaad(`${id}:${sleutel}`))
    const basis = basisVan(id, v.hoofdstuk, v.sectie, 'misvatting', SOORT_LABEL.misvatting, '')
    const extra = misDistractors(v, rng, 3)
    if (sleutel === 'dual' || extra.length < 3)
      return { ...basis, prompt: 'Welke van deze twee uitspraken klopt?', ...mc([{ tekst: v.juist, juist: true, waarom: v.waarom }, { tekst: v.misvatting, juist: false, waarom: '' }], rng0), hints: undefined, toonAlleHints: false }
    const rij: Rij[] = [
      { tekst: v.juist, juist: true, waarom: v.waarom },
      { tekst: v.misvatting, juist: false, waarom: `Dit is een veelgemaakte misvatting. Juist: ${v.juist} ${v.waarom}` },
      ...extra.map((m) => ({ tekst: m.misvatting, juist: false, waarom: `Dit is een misvatting. Juist: ${m.juist}` })),
    ]
    return { ...basis, prompt: 'Welke van deze uitspraken klopt?', ...mc(uniekeTeksten(rij), rng0) }
  }, { letop: v.letop, familie: v.familie })
}

// ---------- families ----------
const alleLeden = FAMILIES.flatMap((f) => f.leden.map((l) => ({ f, l })))
function andereNamen(f: Familie, uitgesloten: string[], n: number, rng: Rng): string[] {
  const eigen = f.leden.map((l) => l.naam).filter((x) => !uitgesloten.includes(x))
  const rest = shuffle(alleLeden.filter((x) => x.f !== f).sort((a, b) => Number(b.f.hoofdstuk === f.hoofdstuk) - Number(a.f.hoofdstuk === f.hoofdstuk)).map((x) => x.l.naam), rng).filter((x) => !uitgesloten.includes(x) && !eigen.includes(x))
  return [...shuffle(eigen, rng), ...rest].filter((x, i, a) => a.indexOf(x) === i).slice(0, n)
}
function andereKenmerken(f: Familie, uitgesloten: string[], n: number, rng: Rng): string[] {
  const eigen = f.leden.map((l) => l.kenmerk).filter((x) => !uitgesloten.includes(x))
  const rest = shuffle(alleLeden.filter((x) => x.f !== f).map((x) => x.l.kenmerk), rng).filter((x) => !uitgesloten.includes(x) && !eigen.includes(x))
  return [...shuffle(eigen, rng), ...rest].filter((x, i, a) => a.indexOf(x) === i).slice(0, n)
}
function familieSleutels(f: Familie): string[] {
  const s: string[] = []
  f.leden.forEach((l, i) => {
    // een beschrijving is bruikbaar als geen ander lid ze deelt
    const w = [...l.waarden, l.kenmerk]
    w.forEach((x, k) => { if (x && f.leden.every((o, j) => j === i || ![...o.waarden, o.kenmerk].includes(x))) s.push(`lid:${i}:${k}`) })
  })
  f.leden.forEach((_a, i) => f.leden.forEach((_b, j) => { if (i !== j && f.leden[i].kenmerk !== f.leden[j].kenmerk) s.push(`paar:${i}:${j}`) }))
  if (f.leden.length * f.dimensies.length >= 5) for (let n = 0; n < 6; n++) s.push(`fout:${n}`)
  return s
}
for (const f of FAMILIES) {
  const id = `on:fam:${f.id}`
  TEKST.set(id, f.titel)
  const sleutels = familieSleutels(f)
  if (!sleutels.length) continue
  kaart(id, f.hoofdstuk, f.sectie, 'familie', 'familie', (opt) => {
    const rng0 = rngVoor(opt)
    const sleutel = kiesOngezien(id, sleutels, rng0)
    onthoud(id, sleutel)
    const rng = mulberry32(zaad(`${id}:${sleutel}`))
    const basis = basisVan(id, f.hoofdstuk, f.sectie, 'familie', `${SOORT_LABEL.familie} · ${f.titel}`, f.bron)
    const [soort, a, b] = sleutel.split(':')
    if (soort === 'lid') {
      const l = f.leden[Number(a)]
      const k = Number(b)
      const tekst = k < l.waarden.length ? l.waarden[k] : l.kenmerk
      const dim = k < l.waarden.length ? f.dimensies[k] : 'wat het onderscheidt'
      const namen = andereNamen(f, [l.naam], 4, rng)
      const rij: Rij[] = [{ tekst: l.naam, juist: true, waarom: `${l.naam}: ${l.kenmerk}` }, ...namen.map((n) => ({ tekst: n, juist: false, waarom: (alleLeden.find((x) => x.l.naam === n)?.l.kenmerk ?? '') ? `${n}: ${alleLeden.find((x) => x.l.naam === n)!.l.kenmerk}` : '' }))]
      return { ...basis, prompt: `Welk begrip past bij deze beschrijving (${dim})?\n“${tekst}”`, ...mc(rij, rng0) }
    }
    if (soort === 'paar') {
      const A = f.leden[Number(a)], B = f.leden[Number(b)]
      const anders = andereKenmerken(f, [A.kenmerk, B.kenmerk], 3, rng)
      const rij: Rij[] = [
        { tekst: A.kenmerk, juist: true, waarom: `${A.naam}: ${A.kenmerk}` },
        { tekst: B.kenmerk, juist: false, waarom: `Dit kenmerkt ${B.naam}, niet ${A.naam}.` },
        ...anders.map((k) => ({ tekst: k, juist: false, waarom: `Dit kenmerkt ${alleLeden.find((x) => x.l.kenmerk === k)?.l.naam ?? 'een ander begrip'}.` })),
      ]
      return { ...basis, prompt: `Wat onderscheidt “${A.naam}” van “${B.naam}” (${f.titel})?`, ...mc(rij, rng0) }
    }
    // zeker fout: vier juiste uitspraken en één verwisselde
    type St = { lid: number; dim: number; tekst: string }
    const waar: St[] = []
    f.leden.forEach((l, i) => f.dimensies.forEach((d, k) => waar.push({ lid: i, dim: k, tekst: `${l.naam} — ${d}: ${l.waarden[k]}` })))
    const foutKeuze = shuffle(waar, rng).find((s) => f.leden.some((o, j) => j !== s.lid && o.waarden[s.dim] !== f.leden[s.lid].waarden[s.dim]))!
    const lid2 = shuffle(f.leden.map((_, j) => j).filter((j) => j !== foutKeuze.lid && f.leden[j].waarden[foutKeuze.dim] !== f.leden[foutKeuze.lid].waarden[foutKeuze.dim]), rng)[0]
    const fout = `${f.leden[foutKeuze.lid].naam} — ${f.dimensies[foutKeuze.dim]}: ${f.leden[lid2].waarden[foutKeuze.dim]}`
    const goede = shuffle(waar.filter((s) => s !== foutKeuze && !f.leden.some((o, j) => j !== s.lid && o.waarden[s.dim] === f.leden[foutKeuze.lid].waarden[foutKeuze.dim] && s.lid === foutKeuze.lid)), rng).filter((s) => s.tekst !== fout).slice(0, 4)
    const rij: Rij[] = [
      { tekst: fout, juist: true, waarom: `Fout: bij ${f.leden[foutKeuze.lid].naam} is ${f.dimensies[foutKeuze.dim]}: ${f.leden[foutKeuze.lid].waarden[foutKeuze.dim]}. “${f.leden[lid2].waarden[foutKeuze.dim]}” hoort bij ${f.leden[lid2].naam}.` },
      ...goede.map((s) => ({ tekst: s.tekst, juist: false, waarom: 'Deze uitspraak klopt.' })),
    ]
    return { ...basis, prompt: `Welke uitspraak over “${f.titel}” is zeker fout?`, ...mc(uniekeTeksten(rij), rng0) }
  }, { familie: f.id })
}

// ---------- begrippenkaarten ----------
const termIndex = new Map(ELEMENTEN.map((e) => [e.term.toLowerCase(), e]))
function elDistractors(e: Element, rng: Rng, n: number): Element[] {
  const eerst = (e.lijktOp ?? []).map((t) => termIndex.get(t.toLowerCase())).filter((x): x is Element => !!x && x.id !== e.id)
  const rest = shuffle(ELEMENTEN.filter((x) => x.id !== e.id && !eerst.includes(x)), rng).sort((a, b) => Number(b.sectie === e.sectie) - Number(a.sectie === e.sectie) || Number(b.hoofdstuk === e.hoofdstuk) - Number(a.hoofdstuk === e.hoofdstuk))
  const g = new Set([e.term.toLowerCase(), e.definitie])
  const uit: Element[] = []
  for (const x of [...shuffle(eerst, rng), ...rest]) if (!g.has(x.term.toLowerCase()) && !g.has(x.definitie) && uit.length < n) { uit.push(x); g.add(x.term.toLowerCase()); g.add(x.definitie) }
  return uit
}
for (const e of ELEMENTEN) {
  const id = `on:el:${e.id.replace(/^on-el-/, '')}`
  TEKST.set(id, e.term)
  kaart(id, e.hoofdstuk, e.sectie, 'element', 'begrippen', (opt) => {
    const rng0 = rngVoor(opt)
    const sleutels = opt.vorm === 'kaart' ? ['k1', 'k2'] : opt.vorm === 'mc' ? ['m1', 'm2', 'm3'] : ['k1', 'k2', 'm1', 'm2', 'm3']
    const sleutel = kiesOngezien(id, sleutels, rng0)
    onthoud(id, sleutel)
    const rng = mulberry32(zaad(`${id}:${sleutel}`))
    const basis = basisVan(id, e.hoofdstuk, e.sectie, 'begrippen', SOORT_LABEL.begrippen, e.bron)
    const model = `${e.definitie}${e.onderscheidt ? `\n\nOnderscheidt zich: ${e.onderscheidt}` : ''}`
    const anderen = elDistractors(e, rng, 4)
    if (sleutel === 'k1' || anderen.length < 4) return { ...basis, vorm: 'kaart', prompt: `Wat is: ${e.term}?`, sub: 'Zeg of schrijf het antwoord, toon het en beoordeel jezelf.', antwoordTekst: model }
    if (sleutel === 'k2') return { ...basis, vorm: 'kaart', prompt: `Welk begrip hoort bij deze omschrijving?\n“${e.definitie}”`, sub: 'Zeg of schrijf het antwoord, toon het en beoordeel jezelf.', antwoordTekst: e.term + (e.onderscheidt ? `\n\nOnderscheidt zich: ${e.onderscheidt}` : '') }
    if (sleutel === 'm2')
      return { ...basis, prompt: `Wat is de juiste omschrijving van: ${e.term}?`, ...mc(uniekeTeksten([{ tekst: e.definitie, juist: true, waarom: e.onderscheidt ?? '' }, ...anderen.map((x) => ({ tekst: x.definitie, juist: false, waarom: `Dit is de omschrijving van ${x.term}.` }))]), rng0) }
    return { ...basis, prompt: `Welk begrip past bij deze omschrijving?\n“${e.definitie}”`, ...mc([{ tekst: e.term, juist: true, waarom: e.onderscheidt ?? '' }, ...anderen.map((x) => ({ tekst: x.term, juist: false, waarom: `${x.term}: ${x.definitie}` }))], rng0) }
  }, { marker: e.marker ?? '' })
}

// ---------- oefeningen: tabel, volgorde, koppel ----------
for (const v of OEFENINGEN) {
  const id = `on:oef:${v.id.replace(/^on-oef-/, '')}`
  TEKST.set(id, v.titel)
  const delen = v.type === 'tabel' ? Math.ceil(v.rijen.length / 4) : 1
  kaart(id, v.hoofdstuk, v.sectie, 'oefening', 'oefening', (opt) => {
    const rng = rngVoor(opt)
    const basis = { ...basisVan(id, v.hoofdstuk, v.sectie, 'oefening', `${SOORT_LABEL.oefening} · ${v.titel}`, ''), uitleg: v.uitleg, teControleren: v.teControleren ? onzeker : undefined }
    if (v.type === 'volgorde') {
      let items = shuffle(v.items, rng)
      if (items.join() === v.items.join()) items = [...items.slice(1), items[0]]
      return { ...basis, vorm: 'volgorde', prompt: `${v.titel}: zet in de juiste volgorde.`, items, juisteVolgorde: v.items, antwoordTekst: v.items.map((x, i) => `${i + 1}. ${x}`).join('\n') }
    }
    if (v.type === 'koppel') {
      const opties = shuffle([...new Set(v.paren.map((p) => p.rechts))], rng)
      return { ...basis, vorm: 'matrix', prompt: `${v.titel}: koppel.`, matrix: v.paren.map((p) => ({ label: p.links, opties, juist: p.rechts })), antwoordTekst: v.paren.map((p) => `${p.links} → ${p.rechts}`).join('\n') }
    }
    const sleutel = kiesOngezien(id, Array.from({ length: delen }, (_, i) => `d${i}`), rng)
    onthoud(id, sleutel)
    const deel = Number(sleutel.slice(1))
    const rijen = delen > 1 ? v.rijen.slice(deel * 4, deel * 4 + 4) : v.rijen
    const matrix = v.kolommen.slice(1).flatMap((kolom, k) => {
      const opties = shuffle([...new Set(v.rijen.map((r) => r[k + 1]))], rng)
      return rijen.map((r) => ({ label: `${r[0]} · ${kolom}`, opties, juist: r[k + 1] }))
    })
    return { ...basis, vorm: 'matrix', prompt: `${v.titel}: vul de tabel in${delen > 1 ? ` (deel ${deel + 1} van ${delen})` : ''}.`, matrix, antwoordTekst: rijen.map((r) => r.join(' · ')).join('\n') }
  })
}

// ---------- open vragen ----------
const rondPunten = (x: number) => String(x).replace('.', ',')
function openVraag(id: string, v: { hoofdstuk: number; sectie: string; vraag: string; punten: number; puntenlijst: { punt: string; gewicht: number }[]; modelantwoord: string; bron?: string; teControleren?: boolean }, label: string, sub?: string, extra: Partial<OncoSpec> = {}) {
  TEKST.set(id, v.vraag.slice(0, 140))
  kaart(id, v.hoofdstuk, v.sectie, extra.kaartSoort ?? 'open', 'open', () => ({
    ...basisVan(id, v.hoofdstuk, v.sectie, 'open', label, v.bron ?? ''),
    vorm: 'bespreek' as const,
    prompt: v.vraag,
    sub: `${sub ?? 'Typ je antwoord zoals op het examen.'} Toon daarna het model en vink de kernpunten aan die je had. (${rondPunten(v.punten)} punten)`,
    checklist: v.puntenlijst.map((p, i) => ({ label: String(i + 1), tekst: `${p.punt} (${rondPunten(p.gewicht)} pt)`, gewicht: p.gewicht })),
    uitleg: `Modelantwoord: ${v.modelantwoord}`,
    antwoordTekst: v.modelantwoord,
    teControleren: v.teControleren ? onzeker : undefined,
  }), extra)
}
for (const v of OPEN) openVraag(`on:open:${v.id.replace(/^on-open-/, '')}`, v, SOORT_LABEL.open, undefined, { marker: v.marker ?? '' })

// ---------- oude examenvragen ----------
const klassiek = (keer?: number) => (keer && keer > 1 ? ` · klassieker ${keer}×` : '')
for (const v of OUD) {
  const id = `on:ex:${v.id.replace(/^on-ex-/, '')}`
  TEKST.set(id, v.vraag.slice(0, 140))
  const oudVak = v.set === 'oud-vak'
  const extra: Partial<OncoSpec> = { oudVak, keer: v.keer, kaartSoort: 'oud', beeld: v.hoofdstuk === 7 && !v.sectie, teControleren: v.teControleren || v.onzeker }
  const label = `Oud examen · ${v.herkomst}${klassiek(v.keer)}${v.onzeker ? ' · antwoord onzeker' : ''}`
  if (v.puntenlijst?.length) {
    openVraag(id, { ...v, punten: v.punten ?? v.puntenlijst.reduce((a, p) => a + p.gewicht, 0), puntenlijst: v.puntenlijst, modelantwoord: v.modelantwoord ?? '', bron: v.bron }, label, `${v.herkomst} (${v.jaar}).`, extra)
    SPECS[SPECS.length - 1].soort = 'open'
    continue
  }
  kaart(id, v.hoofdstuk, v.sectie, 'oud', 'oud', (opt) => {
    const rng = rngVoor(opt)
    const basis = { ...basisVan(id, v.hoofdstuk, v.sectie, 'oud', label, v.bron ?? `Oud examen ${v.herkomst} (${v.jaar})`, oudVak), teControleren: v.onzeker ? 'Antwoord onzeker: de bronnen zijn het niet eens. Lees de uitleg en de samenvatting.' : undefined, sub: `${v.herkomst} (${v.jaar}), in eigen woorden herschreven.` }
    if (v.juist === null)
      return { ...basis, vorm: 'kaart' as const, prompt: `${v.vraag}\n\n${v.opties.map((o, i) => `${String.fromCharCode(65 + i)}) ${o}`).join('\n')}`, antwoordTekst: v.antwoord ?? 'Het antwoord staat niet vast.', uitleg: v.waarom.filter(Boolean).join('\n') || undefined }
    return { ...basis, prompt: v.vraag, ...mc(bank({ opties: v.opties, waarom: v.waarom, juist: v.juist }), rng) }
  }, extra)
}

// ---------- combinatiestellingen (a/b/c) uit de misvattingen ----------
const SUBSETS = [[0], [1], [2], [0, 1], [0, 2], [1, 2], [0, 1, 2]]
const letterTekst = (s: number[]) => (s.length === 1 ? `alleen ${'abc'[s[0]]}` : s.length === 2 ? `${'abc'[s[0]]} en ${'abc'[s[1]]}` : 'a, b en c')
for (const v of MISVATTINGEN) {
  const id = `on:stel:${v.id.replace(/^on-mis-/, '')}`
  TEKST.set(id, `Combinatie: ${v.misvatting}`)
  const sleutels = ['s0', 's1', 's2', 's3', 's4', 's5']
  kaart(id, v.hoofdstuk, v.sectie, 'stelling', 'combi', (opt) => {
    const rng0 = rngVoor(opt)
    const sleutel = kiesOngezien(id, sleutels, rng0)
    onthoud(id, sleutel)
    const rng = mulberry32(zaad(`${id}:${sleutel}`))
    const buren = shuffle(MISVATTINGEN.filter((m) => m.id !== v.id && m.hoofdstuk === v.hoofdstuk && m.juist !== v.juist && m.misvatting !== v.misvatting), rng).sort((a, b) => Number(!!v.familie && b.familie === v.familie) - Number(!!v.familie && a.familie === v.familie)).slice(0, 2)
    const bron = shuffle([v, ...buren, ...MISVATTINGEN.filter((m) => !buren.includes(m) && m.id !== v.id && m.hoofdstuk !== v.hoofdstuk)], rng)
    const kies = [v, ...buren]
    while (kies.length < 3) kies.push(bron.find((m) => !kies.includes(m))!)
    const waar = kies.map(() => rng() < 0.5)
    if (!waar.some(Boolean)) waar[Math.floor(rng() * 3)] = true
    const volgorde = shuffle([0, 1, 2], rng)
    const stellingen = volgorde.map((i) => ({ m: kies[i], waar: waar[i] }))
    const juistSet = stellingen.map((s, i) => (s.waar ? i : -1)).filter((i) => i >= 0)
    const sleutelJuist = juistSet.join()
    const andere = shuffle(SUBSETS.filter((s) => s.join() !== sleutelJuist), rng).slice(0, 4)
    const rij: Rij[] = [juistSet, ...andere].map((s, i) => ({ tekst: letterTekst(s), juist: i === 0, waarom: i === 0 ? stellingen.map((x, k) => `${'abc'[k]}: ${x.waar ? 'juist' : `fout. Juist is: ${x.m.juist}`}`).join(' · ') : `Dit klopt niet: ${stellingen.map((x, k) => `${'abc'[k]} is ${x.waar ? 'juist' : 'fout'}`).join(', ')}.` }))
    const tekst = stellingen.map((s, i) => `${'abc'[i]}. ${s.waar ? s.m.juist : s.m.misvatting}`).join('\n')
    return { ...basisVan(id, v.hoofdstuk, v.sectie, 'combi', SOORT_LABEL.combi, ''), prompt: `Welke van de volgende stellingen zijn juist?\n${tekst}`, ...mc(rij, rng0, false), hints: undefined, toonAlleHints: false, uitleg: rij[0].waarom }
  }, { letop: v.letop, familie: v.familie })
}

// ---------- generatoren ----------
for (const g of GENERATOREN) {
  TEKST.set(g.id, g.titel)
  kaart(g.id, g.hoofdstuk, g.sectie, 'generator', g.soort === 'figuur' ? 'figuur' : 'generator', (opt) => {
    const rng = rngVoor(opt)
    const o = g.maak(rng)
    const rij = o.opties.map((x) => ({ tekst: x.tekst, juist: !!x.juist, waarom: x.juist ? o.uitleg.join('\n') + (x.waarom ? `\n${x.waarom}` : '') : x.waarom ?? '' }))
    return { ...basisVan(g.id, g.hoofdstuk, g.sectie, 'generator', `${SOORT_LABEL.generator} · ${g.titel}`, ''), prompt: o.vraag, oncoVisual: o.visual, teControleren: o.teControleren, ...mc(rij, rng, false) }
  })
}

export const ONCO_SPECS: readonly OncoSpec[] = SPECS
export const SPEC_BY_ID = new Map(SPECS.map((s) => [s.id, s]))

export function maakOncoVraag(spec: KaartSpec, opt: MaakOpties = {}): Vraag | null {
  return MAKERS.get(spec.id)?.(opt) ?? null
}

/** Korte omschrijving van een kaart, voor lijsten in het rapport. */
export function kaartTekst(id: string): string {
  const s = SPEC_BY_ID.get(id)
  if (!s) return id
  return TEKST.get(id) ?? (s.sectie ? sectieTitel(s.sectie) : id)
}

/** Hoeveel verschillende varianten er al getoond zijn van een kaart (voor "eerst nieuwe vragen"). */
export const aantalGezien = (id: string) => gezienVan(id).length
