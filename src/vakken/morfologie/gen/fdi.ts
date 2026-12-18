// FDI-drill (mo:fdi:<soort>): tand aanklikken, nummer van een tand, nummer bij een naam, opvolger/voorganger,
// kwadrant ↔ plaats op het schema ("je kijkt naar de patiënt"). De waarheid komt uit fdi.ts. Puur.
import type { Rng } from '../../../lib/questions'
import { shuffle } from '../../../lib/questions'
import { alleNummers, geldig, isMelk, kwadrant, plaats, spiegel, volledigeNaam, zijdeSchema, kaakVan, type Gebit } from '../fdi'
import { kies, maakOpties, type Opgave, type Optie } from '../opgave'

export const FDI_SOORTEN = ['klik', 'nummer', 'naam', 'opvolger', 'zijde'] as const
export type FdiSoort = (typeof FDI_SOORTEN)[number]
export const FDI_LABEL: Record<FdiSoort, string> = {
  klik: 'Klik de tand aan',
  nummer: 'Nummer van de gemarkeerde tand',
  naam: 'Nummer bij een naam',
  opvolger: 'Opvolger en voorganger',
  zijde: 'Kwadrant en zijde',
}
const BRON = 'H1 › 1.2 tandnummering (FDI)'

const andereKaak = (n: number) => {
  const k = kwadrant(n)
  const m: Record<number, number> = { 1: 4, 4: 1, 2: 3, 3: 2, 5: 8, 8: 5, 6: 7, 7: 6 }
  return m[k] * 10 + plaats(n)
}

/** Afleiders voor een FDI-nummer: andere kant, andere kaak, buren, melk/definitief. */
export function nummerAfleiders(n: number, rng: Rng): Optie[] {
  const kand = [spiegel(n), andereKaak(n), n - 1, n + 1, isMelk(n) ? n - 40 : n + 40, spiegel(andereKaak(n))].filter((x) => x !== n && geldig(x))
  return shuffle([...new Set(kand)], rng)
    .sort((a, b) => Number(b === spiegel(n)) - Number(a === spiegel(n)))
    .map((x) => ({ id: `f${x}`, tekst: String(x), juist: false, waarom: `${x} is de ${volledigeNaam(x)}.` }))
}

const PLAATS: Record<string, string> = { 'links-boven': 'linksboven', 'rechts-boven': 'rechtsboven', 'links-onder': 'linksonder', 'rechts-onder': 'rechtsonder' }
const plaatsOpSchema = (n: number) => PLAATS[`${zijdeSchema(n)}-${kaakVan(n)}`]

export function fdiVraag(soort: FdiSoort, rng: Rng): Opgave {
  const gebit: Gebit = rng() < 0.65 ? 'definitief' : 'melk'
  const nummers = alleNummers(gebit).filter((x) => gebit === 'melk' || plaats(x) <= 7)
  const n = kies(nummers, rng)
  const basis = { kaart: `mo:fdi:${soort}`, soort: 'theorie' as const, hoofdstuk: 'MO1', titel: FDI_LABEL[soort], bron: BRON, tanden: [] as string[] }
  const juist = { id: `f${n}`, tekst: String(n), juist: true }
  if (soort === 'klik')
    return { ...basis, vraag: `Klik op tand ${n}. Je kijkt naar de patiënt.`, opties: [], klikGebit: { gebit, juist: n }, uitleg: `${n} is de ${volledigeNaam(n)}: kwadrant ${kwadrant(n)} staat ${plaatsOpSchema(n)} op het schema.` }
  if (soort === 'nummer')
    return { ...basis, vraag: 'Welk nummer heeft de gemarkeerde tand? Je kijkt naar de patiënt.', opties: maakOpties(juist, nummerAfleiders(n, rng), rng), boog: { aanwezig: alleNummers(gebit), labels: false, markeer: [n] }, uitleg: `Dit is de ${volledigeNaam(n)}: ${n}. Kwadrant ${kwadrant(n)} staat ${plaatsOpSchema(n)} op het schema.` }
  if (soort === 'naam')
    return { ...basis, vraag: `Welk nummer heeft de ${volledigeNaam(n)}?`, opties: maakOpties(juist, nummerAfleiders(n, rng), rng), uitleg: `De ${volledigeNaam(n)} heeft nummer ${n}: kwadrant ${kwadrant(n)}, plaats ${plaats(n)} vanaf de middellijn.` }
  if (soort === 'opvolger') {
    const m = isMelk(n) ? n : plaats(n) <= 5 ? n + 40 : kies(alleNummers('melk'), rng)
    const vooraf = !isMelk(n) && plaats(n) <= 5 && rng() < 0.5
    const doel = m - 40
    if (vooraf) {
      const vraagN = m - 40
      return { ...basis, vraag: `Welke melktand gaat tand ${vraagN} vooraf?`, opties: maakOpties({ id: `f${m}`, tekst: String(m), juist: true }, nummerAfleiders(m, rng), rng), uitleg: `Zelfde tweede cijfer, kwadrant + 4: ${m} (${volledigeNaam(m)}) gaat ${vraagN} vooraf.` }
    }
    return { ...basis, vraag: `Welke definitieve tand volgt tand ${m} op?`, opties: maakOpties({ id: `f${doel}`, tekst: String(doel), juist: true }, nummerAfleiders(doel, rng), rng), uitleg: `Zelfde tweede cijfer, kwadrant − 4: ${doel} (${volledigeNaam(doel)}) volgt ${m} op.` }
  }
  // zijde
  const k = kwadrant(n)
  const metTand = rng() < 0.5
  const opties: Optie[] = Object.values(PLAATS).map((p) => {
    const kw = alleNummers('alle').find((x) => plaatsOpSchema(x) === p && (x >= 50) === (k >= 5))!
    return { id: p, tekst: `${p} op het schema`, juist: p === plaatsOpSchema(n), ...(p === plaatsOpSchema(n) ? {} : { waarom: `${p} staat kwadrant ${kwadrant(kw)}.` }) }
  })
  return {
    ...basis,
    vraag: metTand ? `Waar staat tand ${n} op het schema? Je kijkt naar de patiënt.` : `Waar staat kwadrant ${k} op het schema? Je kijkt naar de patiënt.`,
    opties: shuffle(opties, rng),
    uitleg: `Kwadrant ${k} is ${zijdeSchema(n) === 'links' ? 'de rechterkant' : 'de linkerkant'} van de patiënt (${kaakVan(n)}kaak). Je kijkt naar de patiënt, dus staat die kant ${plaatsOpSchema(n)} op het schema.`,
  }
}
