// Van een gegenereerde opgave of een examenvraag naar het gedeelde `Vraag`-formaat.
import { mulberry32, shuffle, type MaakOpties, type Rng, type Vraag } from '../../lib/questions'
import { bronVan } from './inhoud'
import { MISVATTINGEN } from './misvattingen'
import type { ExamenVraag, Generator, Moeilijkheid, Opgave, Optie, Vaardigheid } from './types'

type Kop = { kaartId: string; hoofdstuk: number; vaardigheid: Vaardigheid; label: string; sectie: string; bron: string }

/** Reden bij een foute optie zonder eigen uitleg: welke stelling verkeerd beoordeeld is, of welke denkfout erachter zit. */
function waaromNiet(o: Opgave, lijst: Optie[], i: number): string {
  if (o.vorm === 'stellingen') {
    const oordeel = (k: number) => [k === 0 || k === 2, k === 1 || k === 2]
    const juist = oordeel(lijst.findIndex((x) => x.juist))
    const fout = oordeel(i).flatMap((w, n) => (w === juist[n] ? [] : [`stelling ${n + 1} is ${juist[n] ? 'wel' : 'niet'} juist`]))
    return `Hier klopt het oordeel niet: ${fout.join(' en ')}.`
  }
  const mis = lijst[i].mis
  if (mis && MISVATTINGEN[mis]) return `Waarschijnlijke denkfout: ${MISVATTINGEN[mis].toLowerCase()}.`
  return `Dit volgt niet uit de gegevens; juist is “${lijst.find((x) => x.juist)?.tekst}” (zie de uitleg).`
}

export function naarVraag(o: Opgave, kop: Kop, rng: Rng, opt: MaakOpties = {}): Vraag {
  const lijst: (Optie & { id: string })[] = (o.vast ? o.opties : shuffle([...o.opties], rng)).map((x, i) => ({ ...x, id: `o${i}` }))
  const juist = lijst.filter((x) => x.juist)
  const sectie = o.sectie ?? kop.sectie
  const basis: Vraag = {
    kaartId: kop.kaartId,
    type: 'cel',
    vorm: 'mc',
    hoofdstuk: `CB${kop.hoofdstuk}`,
    prof: 'Celbiologie',
    soort: kop.vaardigheid,
    typeLabel: kop.label,
    hoofdstukLabel: `H${kop.hoofdstuk}`,
    prompt: o.vraag,
    sub: o.sub,
    celVisual: o.visual,
    figuur: o.figuur ? { id: kop.kaartId, titel: 'Figuur', map: 'figs-cel', ...o.figuur } : undefined,
    opties: lijst.map(({ id, tekst }) => ({ id, tekst })),
    juisteIds: juist.map((x) => x.id),
    antwoordTekst: juist.map((x) => x.tekst).join(' / '),
    uitleg: [...o.uitleg, ...(o.formule ? [`Formule: ${o.formule}`] : [])].join('\n'),
    hints: Object.fromEntries(lijst.map((x, i) => [x.id, x.juist ? '' : (x.waarom ?? waaromNiet(o, lijst, i))]).filter(([, t]) => t)),
    misvattingen: Object.fromEntries(lijst.filter((x) => !x.juist && x.mis).map((x) => [x.id, x.mis!])),
    toonAlleHints: true,
    teControleren: o.teControleren,
    lees: { sectie, basis: '/cel' },
    bron: kop.bron,
  }
  if (opt.slepen && o.stappen) {
    let items = shuffle([...o.stappen], rng)
    if (items.every((s, i) => s === o.stappen![i])) items = items.reverse()
    return { ...basis, vorm: 'volgorde', sub: undefined, opties: undefined, juisteIds: undefined, items, juisteVolgorde: o.stappen, antwoordTekst: o.stappen.join(' → '), hints: undefined, misvattingen: undefined }
  }
  return basis
}

// ---------- variatie: onthoud wat al getoond is ----------
// bewaard in de browser, zodat je ook na herladen nieuwe varianten krijgt
const GEZIEN = 'cel:gezien'
function laadGezien(): Map<string, string[]> {
  try {
    return new Map(JSON.parse(globalThis.localStorage?.getItem(GEZIEN) ?? '[]') as [string, string[]][])
  } catch {
    return new Map()
  }
}
const recent = laadGezien()
function onthoud(id: string, afdrukken: string[]) {
  recent.set(id, afdrukken)
  try {
    globalThis.localStorage?.setItem(GEZIEN, JSON.stringify([...recent]))
  } catch {
    // opslag vol of geblokkeerd: dan onthouden we alleen binnen deze sessie
  }
}
// korte hash: houdt de opslag klein
const vingerafdruk = (o: Opgave) => {
  let h = 5381
  for (const c of [o.vraag, o.sub ?? '', o.opties.find((x) => x.juist)?.tekst ?? ''].join('|')) h = (h * 33) ^ c.charCodeAt(0)
  return (h >>> 0).toString(36)
}

const kiesMoeilijkheid = (rng: Rng): Moeilijkheid => {
  const x = rng()
  return x < 0.25 ? 1 : x < 0.75 ? 2 : 3
}

export function maakUitGenerator(g: Generator, opt: MaakOpties = {}): Vraag {
  const rng = opt.rng ?? mulberry32(Math.floor(Math.random() * 2 ** 31))
  const gezien = recent.get(g.id) ?? []
  let o = g.maak(rng, opt.moeilijkheid ?? kiesMoeilijkheid(rng))
  // zonder vaste seed: zoek een variant die je nog niet zag
  if (!opt.rng) {
    for (let i = 0; i < 12 && gezien.includes(vingerafdruk(o)); i++) o = g.maak(rng, opt.moeilijkheid ?? kiesMoeilijkheid(rng))
    onthoud(g.id, [vingerafdruk(o), ...gezien].slice(0, 30))
  }
  return naarVraag(o, { kaartId: g.id, hoofdstuk: g.hoofdstuk, vaardigheid: g.vaardigheid, label: `Gegenereerd in examenstijl · ${g.titel}`, sectie: g.sectie, bron: `${g.bron ? g.bron + ' · ' : ''}${bronVan(o.sectie ?? g.sectie)}` }, rng, opt)
}

const ZITTING: Record<string, string> = { jan2024: 'januari 2024', aug2024: 'augustus 2024', jan2025: 'januari 2025', aug2025: 'augustus 2025', jan2026a: '9 januari 2026', jan2026b: '14 januari 2026', aug2026: 'augustus 2026', pe1: 'proefexamen 1', pe2: 'proefexamen 2' }
export const zittingNaam = (z: string) => ZITTING[z.split('#')[0]] ?? z
const academiejaar = (z: string) => {
  const s = z.split('#')[0]
  if (s.startsWith('pe')) return zittingNaam(s)
  const jaar = Number(s.slice(3, 7))
  return s.startsWith('jan') ? `examen ${jaar - 1}-${String(jaar).slice(2)}` : `examen ${jaar - 1}-${String(jaar).slice(2)} (herkansing)`
}

export function maakUitExamen(v: ExamenVraag, opt: MaakOpties = {}): Vraag {
  const rng = opt.rng ?? mulberry32(Math.floor(Math.random() * 2 ** 31))
  const laatste = v.zittingen[v.zittingen.length - 1]
  return naarVraag(
    { vraag: v.vraag, sub: v.sub, vorm: v.vorm, opties: v.opties, uitleg: v.uitleg, visual: v.visual, vast: v.vast, teControleren: v.teControleren },
    {
      kaartId: `cb:ex:${v.id}`,
      hoofdstuk: v.hoofdstuk,
      vaardigheid: v.vaardigheid,
      label: `Uit ${academiejaar(laatste)}`,
      sectie: v.sectie,
      bron: `Reconstructie: ${v.zittingen.map((z) => zittingNaam(z) + (z.includes('#') ? ` (vraag ${z.split('#')[1]})` : '')).join(', ')}${v.aangevuld ? ' · opties of figuur aangevuld' : ''}`,
    },
    rng,
    opt,
  )
}
