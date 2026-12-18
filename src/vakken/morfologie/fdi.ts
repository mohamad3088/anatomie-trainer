// FDI-tandnummering (samenvatting H1 › 1.2): eerste cijfer = kwadrant, tweede = plaats vanaf de middellijn.
// Kwadrant 1 rechtsboven, 2 linksboven, 3 linksonder, 4 rechtsonder (van de patiënt); melkgebit = kwadrant + 4 (dus +40).
// "Je kijkt naar de patiënt": de rechterkant van de patiënt (kwadrant 1, 4, 5, 8) staat LINKS op het schema.
// Puur, zonder inhoud uit JSON.

export type Gebit = 'definitief' | 'melk'
export type Kaak = 'boven' | 'onder'
export type Zijde = 'links' | 'rechts'

export const kwadrant = (n: number) => Math.floor(n / 10)
export const plaats = (n: number) => n % 10

/** Bestaat dit FDI-nummer? Definitief 11–18 … 41–48, melk 51–55 … 81–85. */
export function geldig(n: number): boolean {
  if (!Number.isInteger(n)) return false
  const k = kwadrant(n)
  const p = plaats(n)
  if (k >= 1 && k <= 4) return p >= 1 && p <= 8
  if (k >= 5 && k <= 8) return p >= 1 && p <= 5
  return false
}

const moetGeldig = (n: number) => {
  if (!geldig(n)) throw new Error(`geen geldig FDI-nummer: ${n}`)
}

export const gebitVan = (n: number): Gebit => (kwadrant(n) >= 5 ? 'melk' : 'definitief')
export const isMelk = (n: number) => gebitVan(n) === 'melk'
export const kaakVan = (n: number): Kaak => ([1, 2, 5, 6].includes(kwadrant(n)) ? 'boven' : 'onder')
/** De kant van de PATIËNT: kwadrant 1, 4, 5, 8 = rechts. */
export const zijdePatient = (n: number): Zijde => ([1, 4, 5, 8].includes(kwadrant(n)) ? 'rechts' : 'links')
/** De kant op het schema (je kijkt naar de patiënt): kwadrant 1, 4, 5, 8 staan links. */
export const zijdeSchema = (n: number): Zijde => (zijdePatient(n) === 'rechts' ? 'links' : 'rechts')

const SPIEGEL_KWADRANT: Record<number, number> = { 1: 2, 2: 1, 3: 4, 4: 3, 5: 6, 6: 5, 7: 8, 8: 7 }
/** Dezelfde tand aan de andere kant van de middellijn: 11↔21, 46↔36, 54↔64, 84↔74. */
export function spiegel(n: number): number {
  moetGeldig(n)
  return SPIEGEL_KWADRANT[kwadrant(n)] * 10 + plaats(n)
}

/** Melk → definitief op dezelfde plaats (−40): 74 → 34. */
export function naarDefinitief(n: number): number {
  moetGeldig(n)
  return isMelk(n) ? n - 40 : n
}
/** Definitief → melk op dezelfde plaats (+40), alleen voor plaats 1–5 (molaren hebben geen melkvoorganger). */
export function naarMelk(n: number): number | null {
  moetGeldig(n)
  if (isMelk(n)) return n
  return plaats(n) <= 5 ? n + 40 : null
}

/** De definitieve tand die een melktand opvolgt (zelfde tweede cijfer): 53 → 13, 74 → 34. Definitieve tanden: null. */
export function opvolger(n: number): number | null {
  moetGeldig(n)
  return isMelk(n) ? n - 40 : null
}
/** De melktand die een definitieve tand voorafgaat: 14 → 54, 45 → 85. Molaren (x6–x8) en melktanden: null. */
export function voorganger(n: number): number | null {
  moetGeldig(n)
  return !isMelk(n) && plaats(n) <= 5 ? n + 40 : null
}

/** Het tandtype (id in tanden.json): het nummer in kwadrant 1, 4, 5 of 8. 21 → t11, 36 → t46, 64 → t54, 74 → t84. */
export function typeId(n: number): string {
  moetGeldig(n)
  const k = kwadrant(n)
  const typeK = k === 2 ? 1 : k === 3 ? 4 : k === 6 ? 5 : k === 7 ? 8 : k
  return `t${typeK}${plaats(n)}`
}
/** Omgekeerd: FDI-nummer van een type-id ("t46" → 46). */
export const fdiVanType = (id: string) => Number(id.slice(1))

/** Beide FDI-nummers van een type (rechts en links van de patiënt): t11 → [11, 21]. */
export function nummersVanType(id: string): [number, number] {
  const n = fdiVanType(id)
  return [n, spiegel(n)]
}

// Groepnamen per plaats (H1 › 1.2)
const DEFINITIEF = ['centrale snijtand', 'laterale snijtand', 'hoektand', 'eerste premolaar', 'tweede premolaar', 'eerste molaar', 'tweede molaar', 'derde molaar']
const MELK = ['centrale melksnijtand', 'laterale melksnijtand', 'melkhoektand', 'eerste melkmolaar', 'tweede melkmolaar']

/** Groepnaam zonder kaak: "eerste premolaar", "melkhoektand". */
export function groepNaam(n: number): string {
  moetGeldig(n)
  return (isMelk(n) ? MELK : DEFINITIEF)[plaats(n) - 1]
}

/** Naam met de kaak erin, zoals de cursus: "centrale bovensnijtand", "eerste ondermelkmolaar", "bovenhoektand". */
export function naam(n: number): string {
  const g = groepNaam(n)
  const kaak = kaakVan(n)
  // het eerste woord dat met "melk", "snij", "hoek", "premolaar" of "molaar" begint krijgt "boven"/"onder" ervoor
  return g.replace(/\b(melk\w*|snijtand|hoektand|premolaar|molaar)\b/, (w) => kaak + w)
}

/** Naam met de kant van de patiënt: "linker centrale bovensnijtand" voor 21. */
export const volledigeNaam = (n: number) => `${zijdePatient(n) === 'rechts' ? 'rechter' : 'linker'} ${naam(n)}`

/** Alle geldige nummers van een gebit, kwadrant per kwadrant (11–18, 21–28, …). */
export function alleNummers(gebit: Gebit | 'alle' = 'alle'): number[] {
  const uit: number[] = []
  if (gebit !== 'melk') for (const k of [1, 2, 3, 4]) for (let p = 1; p <= 8; p++) uit.push(k * 10 + p)
  if (gebit !== 'definitief') for (const k of [5, 6, 7, 8]) for (let p = 1; p <= 5; p++) uit.push(k * 10 + p)
  return uit
}
