// De kaarten van chemie. Een kaart is een vaardigheid met een pool van varianten: `maak(rng, moeilijkheid)` geeft
// telkens een opgave, en `gezien.ts` zorgt dat ongeziene varianten eerst komen. Kaart-id's (nooit hernoemen):
//   ch:gen:<naam>                 generator (gen/index.ts)
//   ch:hand:<id>                  handgeschreven vraag uit de bank (inhoud/hand.json)
//   ch:ex:<id>                    oude examenvraag (inhoud/oud.json; zitting zichtbaar, "aangevuld" waar nodig)
//   ch:stel:<hoofdstuk>-<onderwerp>  stellingengroep (welke klopt / klopt niet / twee stellingen)
import type { KaartSpec, Rng } from '../../lib/questions'
import { shuffle } from '../../lib/questions'
import { HAND, OUD, type BankVraag } from './bank'
import { GENERATOREN } from './gen'
import { kiesOngezien, keerGezien, maakOngezien, onthoud } from './gezien'
import { STELLING_GROEPEN, maakStellingOpgave, variantSleutels } from './stellingen'
import { KAART_PREFIX, type ChemHoofdstuk, type Herkomst, type Moeilijkheid, type Opgave, type Vaardigheid } from './types'

export const CHEM_PREFIX = 'ch:'

export type ChemKaart = {
  id: string
  herkomst: Herkomst
  hoofdstuk: ChemHoofdstuk
  sectie: string
  vaardigheid: Vaardigheid
  moeilijkheid: Moeilijkheid
  klassieker?: boolean
  /** oude examenvraag (filter "oud examen") */
  oudExamen?: boolean
  zitting?: string
  /** korte titel voor lijsten */
  titel: string
  /** tijdelijke voorbeeldvraag (niet in FSRS) */
  demo?: boolean
  /** eindige pool: de variant-sleutels (dan kiest `volgendeOpgave` een ongeziene); weglaten = generator */
  varianten?: readonly string[]
  maakVariant?: (sleutel: string, rng: Rng) => Opgave
  maak: (rng: Rng, moeilijkheid: Moeilijkheid) => Opgave
}

/** Herkomst uit het id; null als het id niet in het schema past. */
export function herkomstVan(id: string): Herkomst | null {
  for (const [h, p] of Object.entries(KAART_PREFIX) as [Herkomst, string][]) if (id.startsWith(p) && id.length > p.length) return h
  return null
}

/** Een vaste opgave als kaart: elke keer dezelfde inhoud, de opties in een andere volgorde. */
function vast(id: string, v: BankVraag, extra: Partial<ChemKaart> = {}): ChemKaart {
  const herkomst = herkomstVan(id)
  if (!herkomst) throw new Error(`kaart-id past niet in het schema: ${id}`)
  const o: Opgave = { ...v.opgave, bronId: id, ...(v.opgave.vorm === 'tweeStellingen' ? { vasteVolgorde: true } : {}) }
  return {
    id, herkomst, hoofdstuk: o.hoofdstuk, sectie: o.sectie, vaardigheid: o.vaardigheid, moeilijkheid: o.moeilijkheid, klassieker: o.klassieker,
    titel: o.stam.length > 90 ? o.stam.slice(0, 88) + ' …' : o.stam, varianten: [o.variant], maakVariant: () => o, maak: () => o, ...extra,
  }
}

const HAND_KAARTEN: ChemKaart[] = HAND.map((v) => vast(KAART_PREFIX.hand + v.id, v))
const EX_KAARTEN: ChemKaart[] = OUD.map((v) => vast(KAART_PREFIX.ex + v.id, v, { oudExamen: true, zitting: v.zitting, klassieker: v.opgave.klassieker }))
const STEL_KAARTEN: ChemKaart[] = STELLING_GROEPEN.map((g) => {
  const id = KAART_PREFIX.stel + g.id
  const sleutels = variantSleutels(g)
  const maakVariant = (s: string, rng: Rng) => ({ ...maakStellingOpgave(g, s, rng), bronId: id })
  return {
    id, herkomst: 'stel' as const, hoofdstuk: g.hoofdstuk, sectie: g.stellingen[0].sectie, vaardigheid: 'stellingen' as const, moeilijkheid: 2 as const,
    titel: `Stellingen: ${g.onderwerp}`, varianten: sleutels, maakVariant,
    maak: (rng: Rng) => maakVariant(sleutels[Math.floor(rng() * sleutels.length)], rng),
  }
})
const GEN_KAARTEN: ChemKaart[] = GENERATOREN.map((g) => ({
  id: g.id, herkomst: 'gen' as const, hoofdstuk: g.hoofdstuk, sectie: g.sectie, vaardigheid: g.vaardigheid, moeilijkheid: 2 as const, klassieker: g.klassieker, titel: g.titel,
  maak: (rng: Rng, m: Moeilijkheid) => ({ ...g.maak(rng, m), bronId: g.id }),
}))

export const KAARTEN: ChemKaart[] = [...GEN_KAARTEN, ...EX_KAARTEN, ...HAND_KAARTEN, ...STEL_KAARTEN]
export const KAART = new Map(KAARTEN.map((k) => [k.id, k]))

/** Gedeelde kaartspecificatie (Dexie `kaarten`/`logs`). `type: "chem"` = eigen weergave (maakVraagVoor geeft null). */
export const specVan = (k: ChemKaart): KaartSpec => ({ id: k.id, type: 'chem', hoofdstuk: k.hoofdstuk, prof: 'goderis', soort: k.vaardigheid, fsrs: !k.demo })
export const CHEM_SPECS: KaartSpec[] = KAARTEN.map(specVan)

/** Hoeveel varianten heeft de kaart nog niet getoond? (generator: onbeperkt) */
export const heeftOngezien = (k: ChemKaart) => !k.varianten || keerGezien(k.id) < k.varianten.length

/**
 * De opgave die je nu krijgt: een ongeziene variant, met geschudde opties en redeneringen.
 * Wordt meteen als gezien onthouden.
 */
export function volgendeOpgave(k: ChemKaart, rng: Rng, moeilijkheid: Moeilijkheid = k.moeilijkheid): Opgave {
  const o = k.varianten && k.maakVariant ? k.maakVariant(kiesOngezien(k.id, k.varianten, rng), rng) : maakOngezien(k.id, () => k.maak(rng, moeilijkheid))
  onthoud(k.id, o.variant)
  return { ...o, opties: o.vasteVolgorde ? o.opties : shuffle([...o.opties], rng), redeneringen: shuffle([...o.redeneringen], rng) }
}

/**
 * Een reeks van `n` kaarten uit een selectie, zoals een sessie trekt: telkens een willekeurige kaart die nog
 * ongeziene varianten heeft (zijn er geen meer, dan uit alle kaarten). Dezelfde kaart mag terugkomen (generatoren).
 */
export function trekKaarten(kaarten: readonly ChemKaart[], n: number, rng: Rng): ChemKaart[] {
  const uit: ChemKaart[] = []
  const extra = new Map<string, number>() // binnen deze reeks al getrokken (nog niet getoond)
  for (let i = 0; i < n && kaarten.length; i++) {
    const open = kaarten.filter((k) => !k.varianten || keerGezien(k.id) + (extra.get(k.id) ?? 0) < k.varianten.length)
    const k = (open.length ? open : kaarten)[Math.floor(rng() * (open.length ? open.length : kaarten.length))]
    extra.set(k.id, (extra.get(k.id) ?? 0) + 1)
    uit.push(k)
  }
  return uit
}

/** Aantal verschillende varianten van een kaart (generator: geteld over `seeds` trekkingen). */
export function aantalVarianten(k: ChemKaart, seeds = 2000, rng: () => number = Math.random): number {
  if (k.varianten) return k.varianten.length
  const s = new Set<string>()
  for (let i = 0; i < seeds; i++) s.add(k.maak(rng, 2).variant)
  return s.size
}
