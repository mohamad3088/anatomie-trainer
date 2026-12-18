// Tandheelkunde – Biostatistiek: de samenvatting (uit scripts/thk-biostat/extract_samenvatting.py) en hulpfuncties.
// Staat volledig los van het geneeskundevak biostatistiek: niets importeren uit andere vakken.
import ruw from './inhoud/samenvatting.json'

type Basis = { m?: string[] }
export type Blok =
  | (Basis & { t: 'p' | 'kop4'; tekst: string })
  | { t: 'formule'; tekst: string; tex?: boolean }
  | (Basis & { t: 'ul' | 'ol'; items: string[]; start?: number; im?: string[][] })
  | (Basis & { t: 'tabel'; rijen: string[][]; im?: string[][] })
  | { t: 'figuur'; bestand: string; bijschrift: string; bron: string }
  | (Basis & { t: 'callout'; soort: 'letop' | 'ezelsbruggetje'; tekst: string; /** "TBS5-LO3" bij Let op-kaders */ lo?: string })
export type Sectie = { id: string; titel: string; groep?: string; m?: string[]; kop?: string; blokken: Blok[] }
export type Hoofdstuk = { id: string; titel: string; secties: Sectie[] }

const data = ruw as unknown as { hoofdstukken: Hoofdstuk[]; grotelijn: Hoofdstuk; oefenvragen: Hoofdstuk; nietverwerkt: Hoofdstuk }
/** TBS0 inleiding en examen, TBS1–TBS13 de leerstof; TBSZ1–TBSZ3 grote lijn, oefenvragen, niet verwerkt (alleen lezen) */
export const HOOFDSTUKKEN = data.hoofdstukken
export const GROTE_LIJN = data.grotelijn
export const OEFENVRAGEN = data.oefenvragen
export const NIET_VERWERKT = data.nietverwerkt
export const ALLE_DELEN = [...HOOFDSTUKKEN, GROTE_LIJN, OEFENVRAGEN, NIET_VERWERKT]
export const nummer = (code: string) => (/^TBS\d+$/.test(code) ? Number(code.slice(3)) : -1)
export const SECTIES = new Map<string, Sectie>(ALLE_DELEN.flatMap((h) => h.secties.map((s) => [s.id, s] as [string, Sectie])))
export const HOOFDSTUK_VAN_SECTIE = new Map<string, string>(ALLE_DELEN.flatMap((h) => h.secties.map((s) => [s.id, h.id] as [string, string])))
/** De secties die meetellen voor de leesvoortgang: H0–H13 (de slotdelen niet). */
export const LEES_SECTIES = HOOFDSTUKKEN.flatMap((h) => h.secties)

/** "H5" voor TBS5; H0 heet "Inleiding". */
export const kort = (code: string) => (nummer(code) >= 1 ? `H${nummer(code)}` : nummer(code) === 0 ? 'H0' : '')
/** Eerste sectie van hoofdstuk n (voor links). */
export const eersteSectie = (n: number) => HOOFDSTUKKEN.find((h) => h.id === `TBS${n}`)?.secties[0]?.id

export const plat = (t: string) => t.replace(/\*/g, '')
export const fragmenten = (b: Blok): string[] =>
  'items' in b ? b.items : 'rijen' in b ? b.rijen.map((r) => r.join(' · ')) : 'bijschrift' in b ? [b.bijschrift] : b.t === 'formule' ? [] : [b.tekst]
export const zinnen = (t: string) => t.split(/(?<=[.!?])\s+(?=[*(]*[A-Z0-9ΔαβÀ-Þ])/).filter(Boolean)

/** Alle figuren in de samenvatting (bestandsnamen in public/figs-thk-biostat/). */
export const FIGUREN = ALLE_DELEN.flatMap((h) => h.secties.flatMap((s) => s.blokken.flatMap((b) => (b.t === 'figuur' ? [b.bestand] : []))))

export function zoek(vraag: string, max = 60): { sectie: string; zin: string }[] {
  const q = vraag.trim().toLowerCase()
  if (q.length < 2) return []
  const uit: { sectie: string; zin: string }[] = []
  for (const h of ALLE_DELEN)
    for (const s of h.secties)
      for (const f of s.blokken.flatMap(fragmenten))
        for (const z of zinnen(f)) {
          const p = plat(z).trim()
          if (p.toLowerCase().includes(q)) uit.push({ sectie: s.id, zin: p })
          if (uit.length >= max) return uit
        }
  return uit
}

/** Titel van een sectie (of de id als ze niet bestaat). */
export const sectieTitel = (id: string) => SECTIES.get(id)?.titel ?? id

const kopSleutel = (t: string) => plat(t).replace(/\s+/g, ' ').trim().toLowerCase()
/** Kop "H<n> › tekst" uit de vragenbank → sectie: een ###-sectie, een ####-kop binnen een sectie, een groepskop
 *  of (als laatste) de hoofdstuktitel ("Hoofdstuk 10: …" mag) = de eerste sectie van dat hoofdstuk. */
export function sectieBijKop(h: number, kop: string): { sectie: string; kop: string } | null {
  const hs = HOOFDSTUKKEN.find((x) => x.id === `TBS${h}`)
  if (!hs) return null
  const k = kopSleutel(kop)
  for (const s of hs.secties) if (kopSleutel(s.titel) === k || (s.kop && kopSleutel(s.kop) === k)) return { sectie: s.id, kop: s.titel }
  for (const s of hs.secties) for (const b of s.blokken) if (b.t === 'kop4' && kopSleutel(b.tekst) === k) return { sectie: s.id, kop: plat(b.tekst) }
  for (const s of hs.secties) if (s.groep && kopSleutel(s.groep) === k) return { sectie: s.id, kop: s.groep }
  const zonder = k.replace(/^hoofdstuk \d+\s*[:.]\s*/, '')
  if (zonder === kopSleutel(hs.titel) && hs.secties[0]) return { sectie: hs.secties[0].id, kop: hs.titel }
  return null
}
