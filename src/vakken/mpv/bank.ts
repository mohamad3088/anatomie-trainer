// De vragenbank van Medische praktijkvoering (data/bank.json, geschreven door scripts/mpv/import.mjs).
// Alleen laden vanuit de luie pagina's of via import(): zo blijft de bank uit de hoofdbundel.
import ruw from './data/bank.json'
import type { Bank, Bouwsteen, OpenVraag, Oud, Vignette } from './schema'
import { OPEN_HOOFDSTUK, type Opgave } from './types'

export const BANK = ruw as unknown as Bank

// kaart-id's (nooit hernoemen): mp:v:<id> gesloten vraag (bank of oud examen), mp:ov:<id> open vraag,
// mp:bs:<id> bouwsteen, mp:fc:<id> flashcard, mp:gen:<naam> generator, mp:concept:<tag>
export const vraagKaart = (id: string) => `mp:v:${id}`
export const openKaart = (id: string) => `mp:ov:${id}`
export const bouwsteenKaart = (id: string) => `mp:bs:${id}`
export const flashKaart = (id: string) => `mp:fc:${id}`
export const conceptKaart = (tag: string) => `mp:concept:${tag}`

function alsOpgave(v: Vignette | Oud): Opgave {
  const o: Opgave = {
    kaart: vraagKaart(v.id),
    hoofdstuk: v.hoofdstuk,
    kop: v.kop,
    vaardigheid: v.vaardigheid,
    tags: v.tags.length ? v.tags : [`h${v.hoofdstuk}`],
    vorm: v.vorm,
    casus: v.casus,
    vraag: v.vraag,
    opties: v.opties,
    juist: v.juist,
    volgorde: v.volgorde,
    bakken: v.bakken,
    bakVan: v.bakVan,
    waarom: v.waarom,
    uitleg: v.uitleg,
    bron: v.bron,
    teControleren: v.teControleren,
  }
  if ('deel' in v) o.oud = { deel: v.deel, thema: v.thema, jaren: v.jaren, onzeker: v.onzeker, z2: v.z2 }
  return o
}

/** Alle gesloten vragen uit de bank (eigen vignettes en oude examenvragen). */
export const VRAGEN: Opgave[] = [...BANK.vignettes, ...BANK.oud].map(alsOpgave)
export const VRAAG_BY_KAART = new Map(VRAGEN.map((v) => [v.kaart, v]))
export const OPEN: OpenVraag[] = BANK.open
export const OPEN_BY_ID = new Map(OPEN.map((o) => [o.id, o]))
export type BouwsteenMetVraag = Bouwsteen & { ov: OpenVraag }
export const BOUWSTENEN: BouwsteenMetVraag[] = OPEN.flatMap((ov) => ov.bouwstenen.map((b) => ({ ...b, ov })))
export const BOUWSTEEN_BY_ID = new Map(BOUWSTENEN.map((b) => [b.id, b]))
export const FLASHCARDS = BANK.flashcards
export const MODELKAARTEN = BANK.modelkaarten
export const hoofdstukVanOpen = (o: OpenVraag) => OPEN_HOOFDSTUK[o.type]

/** Telt een vraag mee in het proefexamen en het rapport? Onzekere oude vragen, deel C en twijfel niet. */
export const zeker = (v: Opgave) => !v.teControleren && !v.oud?.onzeker
export const isOudC = (v: Opgave) => v.oud?.deel === 'C'
