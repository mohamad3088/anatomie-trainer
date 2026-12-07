// Van begrip, handgeschreven vraag, stellinggroep, generator of examenvraag naar het gedeelde `Vraag`-formaat.
import { mulberry32, shuffle, type MaakOpties, type Rng, type Vraag } from '../../lib/questions'
import { husselen, kies, metNamen } from './basis'
import { gezienVan, hash, kiesOngezien, onthoud, verwarGewicht } from './gezien'
import { bronVan } from './inhoud'
import { TYPE_LABEL, type Begrip, type Familie, type Generator, type Kort, type Moeilijkheid, type Opgave, type Optie, type PsyType, type Stelgroep } from './types'

type Kop = { kaartId: string; hoofdstuk: number; type: PsyType; label?: string; sectie: string; bron?: string }

const nieuweRng = (opt: MaakOpties) => opt.rng ?? mulberry32(Math.floor(Math.random() * 2 ** 31))

export function naarVraag(o: Opgave, kop: Kop, rng: Rng): Vraag {
  const geschud = o.vast ? o.opties : shuffle([...o.opties], rng)
  const volgorde = o.vast ? geschud : [...geschud.filter((x) => !x.laatst), ...geschud.filter((x) => x.laatst)]
  const lijst = volgorde.map((x, i) => ({ ...x, id: `o${i}` }))
  const juist = lijst.filter((x) => x.juist)
  const sectie = o.sectie ?? kop.sectie
  return {
    kaartId: kop.kaartId,
    type: 'psy',
    vorm: 'mc',
    hoofdstuk: `PS${kop.hoofdstuk}`,
    prof: kop.hoofdstuk === 10 ? 'Vandenberghe' : 'Van Diest',
    soort: o.type,
    typeLabel: kop.label ?? TYPE_LABEL[o.type],
    hoofdstukLabel: `H${kop.hoofdstuk}`,
    prompt: o.vraag,
    sub: o.sub,
    psyVisual: o.visual,
    opties: lijst.map(({ id, tekst }) => ({ id, tekst })),
    juisteIds: juist.map((x) => x.id),
    antwoordTekst: juist.map((x) => x.tekst).join(' / '),
    uitleg: o.uitleg.join('\n'),
    hints: Object.fromEntries(lijst.filter((x) => !x.juist && x.waarom).map((x) => [x.id, x.waarom!])),
    misvattingen: Object.fromEntries(lijst.filter((x) => !x.juist && x.mis).map((x) => [x.id, x.mis!])),
    toonAlleHints: true,
    teControleren: o.teControleren,
    lees: { sectie, basis: '/psy' },
    bron: kop.bron ?? bronVan(sectie),
  }
}

// ---------- situatie → begrip ----------

/** Drie andere begrippen: eerst wat je zelf verwart, dan de familie, dan de buurfamilies. */
function kiesBuren(f: Familie, doel: Begrip, alle: ReadonlyMap<string, Familie>, rng: Rng): { b: Begrip; f: Familie }[] {
  const eigen = husselen(rng, f.begrippen.filter((b) => b.id !== doel.id))
    .sort((a, b) => verwarGewicht(f.id, doel.id, b.id) - verwarGewicht(f.id, doel.id, a.id))
    .map((b) => ({ b, f }))
  const buiten = (f.buren ?? []).flatMap((id) => husselen(rng, alle.get(id)?.begrippen ?? []).map((b) => ({ b, f: alle.get(id)! })))
  const uit: { b: Begrip; f: Familie }[] = []
  for (const x of [...eigen, ...buiten]) {
    if (uit.length === 3) break
    if (x.b.naam !== doel.naam && !uit.some((u) => u.b.naam === x.b.naam)) uit.push(x)
  }
  return uit
}

const waaromNietBegrip = (x: Begrip) => `${x.naam}: ${x.def} Daarvoor zou je dit moeten zien: ${x.kenmerk}`
const uitlegBegrip = (x: Begrip) => [`${x.naam}: ${x.def}`, `Herkenningspunt: ${x.kenmerk}`]

export function maakUitBegrip(f: Familie, b: Begrip, alle: ReadonlyMap<string, Familie>, opt: MaakOpties = {}): Vraag {
  const kaartId = `ps:vig:${f.id}.${b.id}`
  const rng = nieuweRng(opt)
  const sleutels = b.situaties.map((_s, i) => String(i))
  const s = opt.rng ? kies(rng, sleutels) : kiesOngezien(kaartId, sleutels, rng)
  if (!opt.rng) onthoud(kaartId, s)
  const opties: Optie[] = [
    { tekst: b.naam, juist: true },
    ...kiesBuren(f, b, alle, rng).map((x) => ({ tekst: x.b.naam, waarom: waaromNietBegrip(x.b), mis: `${f.id}:${b.id}>${x.b.id}` })),
  ]
  opties.push(...husselen(rng, f.lokazen ?? []).slice(0, 4 - opties.length).map(([tekst, waarom]) => ({ tekst, waarom })))
  return naarVraag(
    { type: 'herkennen', vraag: `${metNamen(rng, b.situaties[Number(s)])}\n\n${kies(rng, f.stam)}`, opties, uitleg: uitlegBegrip(b), teControleren: b.teControleren },
    { kaartId, hoofdstuk: f.hoofdstuk, type: 'herkennen', label: `Herkennen · ${f.titel}`, sectie: f.sectie },
    rng,
  )
}

export function maakOmgekeerd(f: Familie, alle: ReadonlyMap<string, Familie>, opt: MaakOpties = {}): Vraag {
  const kaartId = `ps:gen:omgekeerd:${f.id}`
  const rng = nieuweRng(opt)
  const sleutels = f.begrippen.flatMap((b) => b.situaties.map((_s, i) => `${b.id}#${i}`))
  const s = opt.rng ? kies(rng, sleutels) : kiesOngezien(kaartId, sleutels, rng)
  if (!opt.rng) onthoud(kaartId, s)
  const [bid, i] = s.split('#')
  const doel = f.begrippen.find((b) => b.id === bid)!
  const opties: Optie[] = [
    { tekst: metNamen(rng, doel.situaties[Number(i)]), juist: true },
    ...kiesBuren(f, doel, alle, rng).map((x) => ({
      tekst: metNamen(rng, kies(rng, x.b.situaties)),
      waarom: `Dit is een voorbeeld van “${x.b.naam}”. ${x.b.kenmerk}`,
      mis: `${f.id}:${doel.id}>${x.b.id}`,
    })),
  ]
  return naarVraag(
    { type: 'omgekeerd', vraag: `Welke situatie past het best bij “${doel.naam}”?`, opties, uitleg: uitlegBegrip(doel), teControleren: doel.teControleren },
    { kaartId, hoofdstuk: f.hoofdstuk, type: 'omgekeerd', label: `Omgekeerd · ${f.titel}`, sectie: f.sectie },
    rng,
  )
}

// ---------- handgeschreven vragen en oude examens ----------

export function opgaveUitKort(k: Kort): Opgave {
  const [, sectie, vraag, juist, uitleg, f1, w1, f2, w2, f3, w3, x = {}] = k
  const laatst = (t: string) => /^(geen van|alle(maal)? bovenstaande|geen enkel)/i.test(t)
  return {
    type: x.type ?? 'kennis',
    vraag,
    sectie,
    vast: x.vast,
    teControleren: x.teControleren,
    visual: x.tabel ? { soort: 'tabel', rijen: x.tabel } : undefined,
    uitleg: [uitleg],
    opties: [
      { tekst: juist, juist: true, laatst: laatst(juist) },
      ...([[f1, w1], [f2, w2], [f3, w3]] as const).map(([tekst, waarom]) => ({ tekst, waarom, laatst: laatst(tekst) })),
    ],
  }
}

export function maakUitKort(k: Kort, hoofdstuk: number, opt: MaakOpties = {}): Vraag {
  const kaartId = `ps:vig:q:${k[0]}`
  const rng = nieuweRng(opt)
  if (!opt.rng) onthoud(kaartId, '0')
  const o = opgaveUitKort(k)
  return naarVraag(o, { kaartId, hoofdstuk, type: o.type, sectie: k[1] }, rng)
}

const ZITTING: Record<string, string> = {
  jan24: 'januari 2024',
  aug24: 'augustus 2024',
  jan25: 'januari 2025',
  aug25: 'augustus 2025',
  jan26a: '20 januari 2026',
  jan26b: '27 januari 2026',
  toledo: 'voorbeeldvragen op Toledo',
  oud: 'examens 2014–2023 (oud curriculum)',
}
export const zittingNaam = (z: string) => ZITTING[z] ?? z

export function maakUitExamen(k: Kort, hoofdstuk: number, opt: MaakOpties = {}): Vraag {
  const kaartId = `ps:ex:${k[0]}`
  const rng = nieuweRng(opt)
  if (!opt.rng) onthoud(kaartId, '0')
  const o = opgaveUitKort(k)
  const x = k[11] ?? {}
  const z = (x.z ?? '').split(' ').filter(Boolean)
  return naarVraag(
    o,
    {
      kaartId,
      hoofdstuk,
      type: o.type,
      label: x.oud ? 'Oud curriculum' : z[0] === 'toledo' ? 'Voorbeeldvraag prof' : 'Uit een oud examen',
      sectie: k[1],
      bron: `Reconstructie: ${z.map(zittingNaam).join(', ')}${x.aangevuld ? ' · opties aangevuld' : ''} · ${bronVan(k[1])}`,
    },
    rng,
  )
}

// ---------- stellingen ----------

const ROMEINS = ['Alleen stelling I is juist', 'Alleen stelling II is juist', 'Stellingen I en II zijn juist', 'Geen van beide stellingen is juist']

export type StelVorm = 'niet' | 'klopt' | 'stellingen'
export const stelVormen = (g: Stelgroep): StelVorm[] => [
  ...(g.waar.length >= 3 && g.fout.length >= 1 ? (['niet'] as const) : []),
  ...(g.waar.length >= 1 && g.fout.length >= 3 ? (['klopt'] as const) : []),
  ...(g.waar.length >= 1 && g.fout.length >= 1 ? (['stellingen'] as const) : []),
]

/** Aantal duidelijk verschillende vragen uit een groep. */
export function aantalStelVarianten(g: Stelgroep): number {
  const n = g.waar.length + g.fout.length
  const perVorm: Record<StelVorm, number> = { niet: g.fout.length, klopt: g.waar.length, stellingen: (n * (n - 1)) / 2 }
  return stelVormen(g).reduce((som, v) => som + perVorm[v], 0)
}

export function opgaveUitGroep(g: Stelgroep, vorm: StelVorm, rng: Rng): Opgave {
  const fouten = husselen(rng, g.fout)
  const waar = husselen(rng, g.waar)
  if (vorm === 'niet') {
    const [tekst, correctie] = fouten[0]
    return {
      type: 'niet',
      vraag: `Wat klopt NIET over ${g.over}?`,
      opties: [{ tekst, juist: true }, ...waar.slice(0, 3).map((t) => ({ tekst: t, waarom: 'Deze uitspraak klopt, ze is dus niet het gevraagde antwoord.' }))],
      uitleg: [`Fout is: “${tekst}”`, correctie],
    }
  }
  if (vorm === 'klopt') {
    return {
      type: 'niet',
      vraag: `Welke uitspraak over ${g.over} klopt?`,
      opties: [{ tekst: waar[0], juist: true }, ...fouten.slice(0, 3).map(([tekst, correctie]) => ({ tekst, waarom: correctie }))],
      uitleg: [waar[0]],
    }
  }
  const een = () => (rng() < 0.5 && waar.length ? { t: waar.pop()!, w: true, c: '' } : fouten.length ? (([t, c]) => ({ t, w: false, c }))(fouten.pop()!) : { t: waar.pop()!, w: true, c: '' })
  const a = een()
  const b = een()
  const juist = a.w && b.w ? 2 : a.w ? 0 : b.w ? 1 : 3
  const oordeel = (k: number) => [k === 0 || k === 2, k === 1 || k === 2]
  return {
    type: 'stellingen',
    vraag: `Twee stellingen over ${g.over}.\n\nI. ${a.t}\nII. ${b.t}`,
    vast: true,
    opties: ROMEINS.map((tekst, k) => {
      if (k === juist) return { tekst, juist: true }
      const mis = oordeel(k).flatMap((w, n) => (w === oordeel(juist)[n] ? [] : [`stelling ${n ? 'II' : 'I'} is ${oordeel(juist)[n] ? 'wel' : 'niet'} juist`]))
      return { tekst, waarom: `Het oordeel klopt niet: ${mis.join(' en ')}.` }
    }),
    uitleg: [`I is ${a.w ? 'juist' : `fout. ${a.c}`}`, `II is ${b.w ? 'juist' : `fout. ${b.c}`}`],
  }
}

export function maakUitGroep(g: Stelgroep, opt: MaakOpties = {}): Vraag {
  const kaartId = `ps:stel:${g.id}`
  const rng = nieuweRng(opt)
  const kan = stelVormen(g)
  const vorm = () => (opt.bioVorm && (kan as string[]).includes(opt.bioVorm) ? (opt.bioVorm as StelVorm) : kies(rng, kan))
  // nieuw = een andere vraagzin of een ander juist antwoord; andere afleiders alleen tellen niet
  const afdruk = (o: Opgave) => hash(o.vraag + (o.opties.find((x) => x.juist)?.tekst ?? ''))
  let o = opgaveUitGroep(g, vorm(), rng)
  if (!opt.rng) {
    for (let i = 0; i < 20 && gezienVan(kaartId).includes(afdruk(o)); i++) o = opgaveUitGroep(g, vorm(), rng)
    onthoud(kaartId, afdruk(o))
  }
  return naarVraag(o, { kaartId, hoofdstuk: g.hoofdstuk, type: o.type, sectie: g.sectie }, rng)
}

// ---------- generatoren ----------

const kiesMoeilijkheid = (rng: Rng): Moeilijkheid => {
  const x = rng()
  return x < 0.25 ? 1 : x < 0.75 ? 2 : 3
}

export const afdrukVan = (o: Opgave) => hash([o.vraag, o.sub ?? '', o.visual ? JSON.stringify(o.visual) : '', o.opties.find((x) => x.juist)?.tekst ?? ''].join('|'))

export function maakUitGenerator(g: Generator, opt: MaakOpties = {}): Vraag {
  const rng = nieuweRng(opt)
  const m = () => opt.moeilijkheid ?? kiesMoeilijkheid(rng)
  let o = g.maak(rng, m())
  if (!opt.rng) {
    for (let i = 0; i < 20 && gezienVan(g.id).includes(afdrukVan(o)); i++) o = g.maak(rng, m())
    onthoud(g.id, afdrukVan(o))
  }
  return naarVraag(o, { kaartId: g.id, hoofdstuk: g.hoofdstuk, type: g.type, label: `Gegenereerd · ${g.titel}`, sectie: g.sectie }, rng)
}
