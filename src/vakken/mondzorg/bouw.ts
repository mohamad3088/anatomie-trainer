// Zet een Opgave (generator of dossiervraag) om naar het gedeelde `Vraag`-formaat (VraagRunner).
// Kaart-id's: `pm:zp:<vorm>` (zorgplan), `pm:dos:<patient>.<nr>` (dossiers), `pm:gen:<naam>` (rekenen): nooit hernoemen.
import { mulberry32, shuffle, type Rng, type Vraag } from '../../lib/questions'
import { DOSSIERS, type Dossier, type DossierVraag } from './data/dossiers'
import type { Generator, Opgave } from './gen/basis'

export type PmzLogSpec = { id: string; hoofdstuk: string; soort: string; type: 'pmz'; prof: string }

export const logSpec = (id: string, hoofdstuk: number, concepten: string[]): PmzLogSpec => ({ id, hoofdstuk: `PM${hoofdstuk}`, soort: concepten[0] ?? 'overig', type: 'pmz', prof: concepten[0] ?? 'overig' })

export function naarVraag(id: string, hoofdstuk: number, o: Opgave, typeLabel = 'Preventieve mondzorg'): Vraag {
  const opties = o.opties.map((x, i) => ({ ...x, id: `o${i}` }))
  const juist = opties.find((x) => x.juist)!
  return {
    kaartId: id,
    type: 'pmz',
    vorm: 'mc',
    hoofdstuk: `PM${hoofdstuk}`,
    prof: o.concepten[0] ?? 'overig',
    soort: 'overig',
    typeLabel,
    hoofdstukLabel: `H${hoofdstuk}`,
    prompt: o.vraag,
    opties: opties.map(({ id: oid, tekst }) => ({ id: oid, tekst })),
    juisteIds: [juist.id],
    antwoordTekst: juist.tekst,
    uitleg: o.uitleg,
    hints: Object.fromEntries(opties.filter((x) => !x.juist && x.waarom).map((x) => [x.id, x.waarom!])),
    toonAlleHints: true,
    bron: o.bron,
    lees: { sectie: o.sectie, basis: '/pmz' },
    teControleren: o.teControleren,
    pmzVisual: o.visual,
  }
}

export const dossierId = (d: Dossier, v: DossierVraag) => `pm:dos:${d.id}.${v.nr}`

export function dossierOpgave(v: DossierVraag, rng: Rng): Opgave {
  return {
    vraag: v.vraag,
    uitleg: v.uitleg,
    opties: shuffle([{ tekst: v.juist, juist: true }, ...v.fout.map((f) => ({ ...f, juist: false }))], rng),
    concepten: v.concepten,
    sectie: v.sectie,
    bron: v.bron,
    teControleren: v.teControleren,
  }
}

export type DossierKaart = { id: string; dossier: Dossier; vraag: DossierVraag }
export const DOSSIER_KAARTEN: DossierKaart[] = DOSSIERS.flatMap((d) => d.vragen.map((v) => ({ id: dossierId(d, v), dossier: d, vraag: v })))

const rngVan = (rng?: Rng) => rng ?? mulberry32(Math.floor(Math.random() * 2 ** 31))

export function dossierVraag(k: DossierKaart, rng?: Rng): Vraag {
  return naarVraag(k.id, k.vraag.hoofdstuk, dossierOpgave(k.vraag, rngVan(rng)), `Patiënt: ${k.dossier.naam}`)
}

export function generatorVraag(g: Generator, rng?: Rng, typeLabel?: string): Vraag {
  return naarVraag(g.id, g.hoofdstuk, g.maak(rngVan(rng)), typeLabel ?? g.titel)
}
