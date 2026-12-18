// Verzamelfunctie: alle oefenbare vragen van het vak als items met concepttags, voor sessie, leerpad, proefexamen en rapport.
// Zorgplan-MC, dossiers, rekengeneratoren en de vragenbank (bank.ts: families, misvattingen, ketens, begrippen, oude examens).
import { mulberry32, type Rng, type Vraag } from '../../lib/questions'
import { BANK, KLASSIEKER, maakBankVraag } from './bank'
import { DOSSIER_KAARTEN, dossierVraag, logSpec, naarVraag, type PmzLogSpec } from './bouw'
import { CONCEPT } from './concepten'
import type { Generator } from './gen/basis'
import { REKEN_GENERATOREN } from './gen/reken'
import { ZORGPLAN_GENERATOREN } from './gen/zorgplan'

export type Vorm = 'zorgplan' | 'dossier' | 'reken' | 'bank' | 'familie' | 'misvatting' | 'begrip' | 'oud'
export const VORM_LABEL: Record<Vorm, string> = { zorgplan: 'Zorgplan', dossier: 'Patiënt', reken: 'Rekenen', bank: 'Vraag', familie: 'Familie', misvatting: 'Misvatting', begrip: 'Begrip', oud: 'Oud examen' }

export type PmzItem = {
  /** kaart-id waaronder het antwoord gelogd wordt */
  id: string
  /** sleutel binnen de pool: een generator kan voor meerdere concepten een item hebben */
  sleutel: string
  vorm: Vorm
  hoofdstuk: number
  concepten: string[]
  /** maakt een nieuwe variant; `concept` = liefst een variant over dit concept */
  maak: (rng?: Rng) => Vraag
  /** mag in het proefexamen (meerkeuze, niet te controleren, nog gedoceerd) */
  examen: boolean
  /** doet mee in de dagelijkse sessie (conceptplanning) */
  sessie: boolean
  klassieker?: boolean
  teControleren?: boolean
}

const rngVan = (rng?: Rng) => rng ?? mulberry32(Math.floor(Math.random() * 2 ** 31))

/** Een generator geeft per opgave andere concepten: per concept een item dat (zo mogelijk) een opgave over dat concept maakt. */
function generatorItems(g: Generator, vorm: Vorm): PmzItem[] {
  return g.concepten.filter((c) => CONCEPT.has(c)).map((c) => ({
    id: g.id, sleutel: `${g.id}#${c}`, vorm, hoofdstuk: g.hoofdstuk, concepten: [c], examen: true, sessie: true,
    maak: (rng?: Rng) => {
      const r = rngVan(rng)
      let o = g.maak(r)
      for (let i = 0; i < 40 && !o.concepten.includes(c); i++) o = g.maak(r)
      return naarVraag(g.id, g.hoofdstuk, o, g.titel)
    },
  }))
}

/** De vorm van een bankkaart (bank.ts, fase 5–6), structureel zodat dit bestand niet van bank.ts afhangt. */
export type BankLike = {
  id: string; hoofdstuk: string; concepten: string[]; vorm: string; fsrs: boolean; inSessie: boolean; meerkeuze: boolean
  teControleren?: string; nietMeerGedoceerd?: boolean; onderwerp?: string
}
const BANK_VORM: Record<string, Vorm> = { familie: 'familie', misvatting: 'misvatting', stelling: 'misvatting', begrip: 'begrip', oud: 'oud' }

/** Zet de vragenbank om naar items. Open vragen, flashcards en niet meer gedoceerde stof gaan niet in het proefexamen. */
export function bankItems(bank: readonly BankLike[], maak: (id: string, opt: { rng?: Rng }) => Vraag, klassieker: (s: BankLike) => boolean = () => false): PmzItem[] {
  return bank.map((s) => ({
    id: s.id, sleutel: s.id, vorm: BANK_VORM[s.vorm] ?? 'bank', hoofdstuk: Number(s.hoofdstuk.replace(/\D/g, '')) || 0,
    concepten: s.concepten.filter((c) => CONCEPT.has(c)),
    examen: s.meerkeuze && s.inSessie && !s.nietMeerGedoceerd && s.vorm !== 'open' && !s.teControleren,
    sessie: s.fsrs && s.inSessie && !s.nietMeerGedoceerd,
    klassieker: klassieker(s), teControleren: !!s.teControleren,
    maak: (rng?: Rng) => maak(s.id, { rng }),
  }))
}

/** De vragenbank (bank.ts, fase 5–6). Klassieker = onderwerp of concept dat in meer dan één oud examen terugkwam. */
const isKlas = (slug?: string) => !!slug && (KLASSIEKER.get(slug)?.aantal ?? 0) > 1
export const BANK_ITEMS: PmzItem[] = bankItems(BANK, maakBankVraag, (s) => isKlas(s.onderwerp) || s.concepten.some(isKlas))

export const ITEMS: PmzItem[] = [
  ...ZORGPLAN_GENERATOREN.flatMap((g) => generatorItems(g, 'zorgplan')),
  ...REKEN_GENERATOREN.flatMap((g) => generatorItems(g, 'reken')),
  ...DOSSIER_KAARTEN.map((k): PmzItem => ({
    id: k.id, sleutel: k.id, vorm: 'dossier', hoofdstuk: k.vraag.hoofdstuk, concepten: k.vraag.concepten.filter((c) => CONCEPT.has(c)),
    examen: !k.vraag.teControleren, sessie: true, teControleren: !!k.vraag.teControleren, maak: (rng?: Rng) => dossierVraag(k, rng),
  })),
  ...BANK_ITEMS,
]

/** Per concept de items die erover gaan. */
export const POOL = new Map<string, PmzItem[]>()
for (const it of ITEMS) if (it.sessie) for (const c of it.concepten) POOL.set(c, [...(POOL.get(c) ?? []), it])
/** De concepten waarvoor er vragen zijn (alleen die komen in sessie en planning). */
export const ACTIEVE_CONCEPTEN = [...POOL.keys()].filter((c) => CONCEPT.has(c))

export const specVan = (it: PmzItem): PmzLogSpec => logSpec(it.id, it.hoofdstuk, it.concepten)
