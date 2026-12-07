// Van een gegenereerde opgave of een examenvraag naar het gedeelde `Vraag`-formaat.
import { mulberry32, shuffle, type MaakOpties, type Rng, type Vraag } from '../../lib/questions'
import { ZITTING_NAAM } from './data/examen'
import { PREPARAAT, maakBeeld, markerVoor } from './gen/beeld'
import { bronVan } from './inhoud'
import type { ExamenVraag, Generator, Moeilijkheid, Opgave, Optie, Vaardigheid } from './types'

type Kop = { kaartId: string; hoofdstuk: number; vaardigheid: Vaardigheid; label: string; sectie: string; bron: string }

export function naarVraag(o: Opgave, kop: Kop, rng: Rng, opt: MaakOpties = {}): Vraag {
  const lijst: (Optie & { id: string })[] = (o.vast ? o.opties : shuffle([...o.opties], rng)).map((x, i) => ({ ...x, id: `o${i}` }))
  const juist = lijst.filter((x) => x.juist)
  const basis: Vraag = {
    kaartId: kop.kaartId,
    type: 'histo',
    vorm: 'mc',
    hoofdstuk: `HS${kop.hoofdstuk}`,
    prof: 'Histologie',
    soort: kop.vaardigheid,
    typeLabel: kop.label,
    hoofdstukLabel: `H${kop.hoofdstuk}`,
    prompt: o.vraag,
    sub: o.sub,
    histoBeelden: o.beelden,
    opties: lijst.map(({ id, tekst }) => ({ id, tekst })),
    juisteIds: juist.map((x) => x.id),
    antwoordTekst: juist.map((x) => x.tekst).join(' / '),
    uitleg: o.uitleg.filter(Boolean).join('\n'),
    hints: Object.fromEntries(lijst.filter((x) => !x.juist && x.waarom).map((x) => [x.id, x.waarom!])),
    misvattingen: Object.fromEntries(lijst.filter((x) => !x.juist && x.mis).map((x) => [x.id, x.mis!])),
    toonAlleHints: true,
    teControleren: o.teControleren,
    lees: { sectie: o.sectie ?? kop.sectie, basis: '/histo' },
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
const GEZIEN = 'histo:gezien'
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
// korte hash van vraag, juiste antwoord en foto (niet de uitsnede: die verschilt altijd)
const vingerafdruk = (o: Opgave) => {
  let h = 5381
  for (const c of [o.vraag, o.sub ?? '', o.opties.find((x) => x.juist)?.tekst ?? '', ...(o.beelden ?? []).map((b) => b.prep)].join('|')) h = (h * 33) ^ c.charCodeAt(0)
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
  if (!opt.rng) {
    for (let i = 0; i < 12 && gezien.includes(vingerafdruk(o)); i++) o = g.maak(rng, opt.moeilijkheid ?? kiesMoeilijkheid(rng))
    onthoud(g.id, [vingerafdruk(o), ...gezien].slice(0, 20))
  }
  const sectie = o.sectie ?? g.sectie
  return naarVraag(o, { kaartId: g.id, hoofdstuk: g.hoofdstuk, vaardigheid: g.vaardigheid, label: `Gegenereerd in examenstijl · ${g.titel}`, sectie, bron: `${g.bron ? g.bron + ' · ' : ''}${bronVan(sectie)}` }, rng, opt)
}

export const zittingNaam = (z: string) => ZITTING_NAAM[z] ?? z

export function maakUitExamen(v: ExamenVraag, opt: MaakOpties = {}): Vraag {
  const rng = opt.rng ?? mulberry32(Math.floor(Math.random() * 2 ** 31))
  const prep = v.foto ? PREPARAAT.get(v.foto.prep) : undefined
  const beelden = prep ? [maakBeeld(prep, rng, { volledig: true, benaderd: true, markers: v.foto!.structuur ? [markerVoor(prep, v.foto!.structuur, () => 0)] : undefined })] : undefined
  return naarVraag(
    { vraag: v.vraag, sub: v.sub, vorm: 'mc', opties: v.opties, uitleg: [v.uitleg], vast: v.vast, beelden, teControleren: v.teControleren },
    {
      kaartId: `hs:ex:${v.id}`,
      hoofdstuk: v.hoofdstuk,
      vaardigheid: v.vaardigheid,
      label: v.oud ? 'Uit het oude curriculum' : `Uit het examen (${zittingNaam(v.zittingen[0])})`,
      sectie: v.sectie,
      bron: `Reconstructie: ${v.zittingen.map(zittingNaam).join(', ')}${v.aangevuld ? ' · opties aangevuld' : ''}${prep ? ' · foto benaderd met een dia' : ''}`,
    },
    rng,
    opt,
  )
}
