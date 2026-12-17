// De vragenbank (data/bank.json uit scripts/zorg/import.mjs) met afgeleide lijsten. Alleen importeren vanuit de (lui geladen)
// pagina's van dit vak of via een dynamische import: zo blijft de bank uit de hoofdbundel.
import ruw from './data/bank.json'
import { HOOFDSTUK_VAN_SECTIE, sectieVoor } from './inhoud'
import type { Bank, Casus, CasusVraag, Hoofdvraag, Kernfeit, Mkv, Oud, Stelling } from './schema'
import type { Onderdeel, ZorgVaardigheid } from './types'

export const BANK = ruw as unknown as Bank

export type Vorm = 'mkv' | 'stelling' | 'kernfeit' | 'kortopen'
export const VORM_LABEL: Record<Vorm, string> = { mkv: 'Meerkeuze', stelling: 'Juist/fout', kernfeit: 'Kernfeit', kortopen: 'Korte open vraag' }

type Gemeen = { id: string; onderdeel: Onderdeel; hoofdstuk: number; kop: string; vaardigheid?: ZorgVaardigheid; tags: string[]; jaren: string[]; z2: number[]; herhaal?: number; bron: string; teControleren: boolean }
export type KortOpen = Gemeen & { soort: 'kortopen'; vraag: string; modelantwoord: string; bouwstenen: Bouwsteen[]; punten: number; uitleg?: string }
export type Bouwsteen = { id?: string; kop?: string; tekst: string; gewicht: number; trefwoorden: string[][]; bron?: string }

/** Eén oefenbare vraag uit de bank; `oud` = komt uit een oud examen (OUD.json). */
export type Item =
  | (Mkv & { vorm: 'mkv'; oud: boolean })
  | (Stelling & { vorm: 'stelling'; oud: boolean })
  | (Kernfeit & { vorm: 'kernfeit'; oud: boolean })
  | (KortOpen & { vorm: 'kortopen'; oud: true })

const vanOud = (o: Oud): Item => {
  const x = o as Oud & { soort: Vorm }
  return { ...(x as object), vorm: x.soort, oud: true } as Item
}

export const ITEMS: Item[] = [
  ...BANK.mkv.map((x) => ({ ...x, vorm: 'mkv' as const, oud: false })),
  ...BANK.stellingen.map((x) => ({ ...x, vorm: 'stelling' as const, oud: false })),
  ...BANK.kernfeiten.map((x) => ({ ...x, vorm: 'kernfeit' as const, oud: false })),
  ...BANK.oud.map(vanOud),
]
export const ITEM_BY_ID = new Map(ITEMS.map((x) => [x.id, x]))

/** Kaart-id's (nooit hernoemen): vraag zt:v:<id>, bouwsteen zt:bs:<id>, hoofdvraag zt:hv:<id>, casusvraag zt:cs:<id>. */
export const vraagKaart = (id: string) => `zt:v:${id}`
export const bouwsteenKaart = (id: string) => `zt:bs:${id}`
export const hoofdvraagKaart = (id: string) => `zt:hv:${id}`
export const casusKaart = (id: string) => `zt:cs:${id}`

/** Sectie van een vraag (via hoofdstuk en kop; anders de eerste sectie van het hoofdstuk). */
export const sectieVan = (x: { hoofdstuk: number; kop?: string }) => sectieVoor(x.hoofdstuk, x.kop ?? '')

/** Vragen per sectie (controlevragen bij het lezen): alleen MKV en stellingen. */
export const VRAGEN_PER_SECTIE = new Map<string, string[]>()
for (const x of ITEMS) {
  if (x.vorm !== 'mkv' && x.vorm !== 'stelling') continue
  const s = sectieVan(x)
  if (HOOFDSTUK_VAN_SECTIE.get(s) !== `ZT${x.hoofdstuk}`) continue
  VRAGEN_PER_SECTIE.set(s, [...(VRAGEN_PER_SECTIE.get(s) ?? []), x.id])
}

// ---------------------------------------------------------------- hoofdvragen
export const HOOFDVRAGEN: Hoofdvraag[] = BANK.hoofdvragen
export const HOOFDVRAAG_BY_ID = new Map(HOOFDVRAGEN.map((h) => [h.id, h]))
export const isEigen = (h: Hoofdvraag) => !!(h as { eigen?: boolean }).eigen
export type BouwsteenMetVraag = Bouwsteen & { id: string; hv: Hoofdvraag }
export const BOUWSTENEN: BouwsteenMetVraag[] = HOOFDVRAGEN.flatMap((h) => h.bouwstenen.map((b) => ({ ...(b as Bouwsteen), id: b.id, hv: h })))
export const BOUWSTEEN_BY_ID = new Map(BOUWSTENEN.map((b) => [b.id, b]))

/**
 * Kans om als hoofdvraag op het examen te komen (EXAMENANALYSE_ZORGTRAJECT.md, sectie 4: momenten incl. verwant + recente momenten).
 * Eigen hoofdvragen (niet in Z2) krijgen 0: ze komen niet in de preset "Zoals juni 2026".
 */
export const HOOFDVRAAG_GEWICHT: Record<string, number> = {
  'zt-hv-last': 12, 'zt-hv-spierrelaxantia': 12, 'zt-hv-asa': 9, 'zt-hv-nuchterheid': 6, 'zt-hv-pka': 5, 'zt-hv-pdph': 5, 'zt-hv-paza': 4,
  'zt-hv-awareness': 4, 'zt-hv-neuraxiaal': 3, 'zt-hv-componenten': 2, 'zt-hv-epiduraalhematoom': 1,
  'zt-hv-shock': 14, 'zt-hv-aki': 13, 'zt-hv-ards': 10, 'zt-hv-sepsis': 8, 'zt-hv-hypoxemie': 6,
  'zt-hv-5w': 6, 'zt-hv-wondheling': 6, 'zt-hv-infecties': 5, 'zt-hv-mis': 4, 'zt-hv-who': 3, 'zt-hv-wondtypes': 3, 'zt-hv-prothese': 2, 'zt-hv-eventratie': 2,
}

// ---------------------------------------------------------------- casussen
export const CASUSSEN: Casus[] = BANK.casussen
export const CASUS_BY_ID = new Map(CASUSSEN.map((c) => [c.id, c]))
export const CASUSVRAGEN: (CasusVraag & { casus: Casus })[] = CASUSSEN.flatMap((c) => c.stappen.flatMap((s) => s.vragen.map((v) => ({ ...v, casus: c }))))
export const CASUSVRAAG_BY_ID = new Map(CASUSVRAGEN.map((v) => [v.id, v]))
export const HERKOMST_LABEL: Record<Casus['herkomst'], string> = { examen: 'Oud examen', 'klinisch-college': 'Klinisch college', les: 'Les', variant: 'Variant' }

/** Vaardigheid van een casusvraag (rapport): uit het veld of uit de vorm. */
export function casusVaardigheid(v: CasusVraag): ZorgVaardigheid {
  const eigen = (v as { vaardigheid?: ZorgVaardigheid }).vaardigheid
  if (eigen) return eigen
  return v.vorm === 'classificeer' ? 'classificeren' : v.vorm === 'medicatiebeleid' ? 'medicatiebeleid' : v.vorm === 'bloedgas' ? 'bloedgas' : v.vorm === 'getal' ? 'rekenen' : 'casus'
}

/** Hoofdstuk van een casusvraag: uit de eerste "H<n> ›" in de bron, anders 14 (klinisch college). */
export const hoofdstukUitBron = (bron: string) => Number(/H(\d+) ›/.exec(bron)?.[1] ?? 14)

/** Alle jaartallen die bij oude vragen voorkomen (filter in Oefenen). */
export const JAREN = [...new Set(ITEMS.flatMap((x) => x.jaren.map((j) => /\d{4}/.exec(j)?.[0] ?? j)))].sort()
export const jaarVan = (j: string) => /\d{4}/.exec(j)?.[0] ?? j
