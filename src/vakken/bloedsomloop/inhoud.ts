// De samenvatting MFP bloed en bloedsomloop (uit scripts/bloed/extract_samenvatting.py) en hulpfuncties om erin te zoeken.
// Sectie-id's = de regel van vragen/_scripts/secties.py in de vakmap (de vragenbank gebruikt dezelfde id's).
import ruw from './inhoud/samenvatting.json'

type Basis = { m?: string[] }
export type Blok =
  | (Basis & { t: 'p'; tekst: string })
  | { t: 'formule'; tekst: string; tex?: boolean }
  | (Basis & { t: 'ul' | 'ol'; items: string[]; start?: number; im?: string[][] })
  | (Basis & { t: 'tabel'; rijen: string[][]; im?: string[][] })
  | { t: 'figuur'; bestand: string; bijschrift: string; bron: string }
  | (Basis & { t: 'callout'; soort: 'letop' | 'ezelsbruggetje'; tekst: string; /** "BL4-LO3" bij Let op-kaders */ lo?: string })
/**
 * Elke ### (niveau 3) en #### (niveau 4) is een sectie. Een ###-sectie zonder eigen tekst heeft `blokken: []`.
 * `ouder`/`groep` = de ###-sectie waar een ####-sectie onder valt. `kop` = de kop mét markering, `m` = die markering.
 */
export type Sectie = { id: string; titel: string; niveau: 3 | 4; ouder?: string; groep?: string; kop?: string; m?: string[]; blokken: Blok[] }
export type Hoofdstuk = { id: string; titel: string; secties: Sectie[] }

const data = ruw as unknown as { hoofdstukken: Hoofdstuk[]; grotelijn: Hoofdstuk; oefenvragen: Hoofdstuk; nietverwerkt: Hoofdstuk }
/** BL0 inleiding en examen, BL1–BL16 de leerstof; BLZ1–BLZ3 grote lijn, oude examenvragen, niet verwerkt (alleen lezen) */
export const HOOFDSTUKKEN = data.hoofdstukken
export const GROTE_LIJN = data.grotelijn
export const OEFENVRAGEN = data.oefenvragen
export const NIET_VERWERKT = data.nietverwerkt
export const ALLE_DELEN = [...HOOFDSTUKKEN, GROTE_LIJN, OEFENVRAGEN, NIET_VERWERKT]
export const nummer = (code: string) => (/^BL\d+$/.test(code) ? Number(code.slice(2)) : -1)
/** De hoofdstukken met leerstof (H1–H16). */
export const LEERSTOF = HOOFDSTUKKEN.filter((h) => nummer(h.id) >= 1)
export const SECTIES = new Map<string, Sectie>(ALLE_DELEN.flatMap((h) => h.secties.map((s) => [s.id, s] as [string, Sectie])))
export const HOOFDSTUK_VAN_SECTIE = new Map<string, string>(ALLE_DELEN.flatMap((h) => h.secties.map((s) => [s.id, h.id] as [string, string])))

/** Secties met eigen tekst: die tellen voor de leesvoortgang (een lege ###-kop is alleen een groep). */
export const heeftTekst = (s: Sectie) => s.blokken.length > 0
export const leesbaar = (h: Hoofdstuk) => h.secties.filter(heeftTekst)
/** De ####-secties onder een ###-sectie. */
export const kinderen = (id: string) => [...SECTIES.values()].filter((s) => s.ouder === id)

/** Docent en deel per hoofdstuk (H0.md). */
export function deelVan(code: string): { deel: string; docent: string } | null {
  const n = nummer(code)
  if (n >= 1 && n <= 9) return { deel: 'Fysiologie', docent: 'prof. Haemers' }
  if (n === 10 || n === 11) return { deel: 'Biofysica', docent: 'prof. Claus' }
  if (n >= 12 && n <= 14) return { deel: 'Morfologie', docent: 'prof. Verbrugghe' }
  if (n === 15 || n === 16) return { deel: 'Bloed en hemostase', docent: 'prof. Verhamme' }
  return null
}

/** Het tabblad bloedsomloop van de oud-examenanalyse. */
export const ANALYSE = '/analyse?vak=bloed'

export const kort = (code: string) => (nummer(code) >= 0 ? `H${nummer(code)}` : '')
export const sectieTitel = (id: string) => SECTIES.get(id)?.titel ?? id
export const plat = (t: string) => t.replace(/\*/g, '')

export const fragmenten = (b: Blok): string[] =>
  'items' in b ? b.items : 'rijen' in b ? b.rijen.map((r) => r.join(' · ')) : 'bijschrift' in b ? [b.bijschrift, b.bron] : b.t === 'formule' ? [] : [b.tekst]
export const zinnen = (t: string) => t.split(/(?<=[.!?])\s+(?=[*(]*[A-Z0-9ΔαβÀ-Þ])/).filter(Boolean)

/** Alle "Let op"-kaders: BL<n>-LO<k> → sectie en tekst (later: stellingen en klassieke fouten verwijzen ernaar). */
export const LETOPS = new Map<string, { sectie: string; tekst: string }>(
  HOOFDSTUKKEN.flatMap((h) => h.secties.flatMap((s) => s.blokken.flatMap((b) => (b.t === 'callout' && b.lo ? [[b.lo, { sectie: s.id, tekst: b.tekst }] as [string, { sectie: string; tekst: string }]] : [])))),
)

/** Alle formules (KaTeX-bron) met hun sectie. */
export const FORMULES = ALLE_DELEN.flatMap((h) => h.secties.flatMap((s) => s.blokken.flatMap((b) => (b.t === 'formule' ? [{ sectie: s.id, tex: b.tekst }] : []))))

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
