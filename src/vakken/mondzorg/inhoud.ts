// De samenvatting van Preventieve mondzorg (uit scripts/pmz/extract_samenvatting.py) en hulpfuncties om erin te zoeken.
import ruw from './inhoud/samenvatting.json'

/** Markers uit de samenvatting: (les) = de prof zei het, (dia), (cursus) = syllabustekst, (aanvulling) = eigen uitleg, (oud examen), letop, ezelsbruggetje. */
export type Marker = 'les' | 'dia' | 'cursus' | 'aanvulling' | 'oud-examen' | 'letop' | 'ezelsbruggetje'

type Basis = { /** markers in dit blok */ m?: Marker[] }
export type Blok =
  | (Basis & { t: 'p' | 'kop4'; tekst: string })
  | { t: 'formule'; tekst: string; tex?: boolean }
  | (Basis & { t: 'ul' | 'ol'; items: string[]; start?: number; /** markers per item */ im?: Marker[][] })
  | (Basis & { t: 'tabel'; rijen: string[][]; im?: Marker[][] })
  | { t: 'figuur'; bestand: string; bijschrift: string; bron: string }
  | (Basis & { t: 'callout'; soort: 'letop' | 'ezelsbruggetje'; tekst: string; /** "PM<n>-LO<k>" bij een Let op */ lo?: string })

export type Sectie = {
  id: string
  titel: string
  /** de ###-kop waar deze ####-sectie onder valt */
  groep?: string
  /** H7: "Deel 1: …" of "Deel 2: …" */
  deel?: string
  blokken: Blok[]
}
export type Hoofdstuk = { id: string; titel: string; secties: Sectie[] }

const data = ruw as unknown as { hoofdstukken: Hoofdstuk[]; grotelijn: Hoofdstuk; oefenvragen: Hoofdstuk; nietverwerkt: Hoofdstuk }
/** PM0 cursus en examen, PM1–PM13 de leerstof */
export const HOOFDSTUKKEN = data.hoofdstukken
export const GROTE_LIJN = data.grotelijn
export const OEFENVRAGEN = data.oefenvragen
export const NIET_VERWERKT = data.nietverwerkt
export const ALLE_DELEN = [...HOOFDSTUKKEN, GROTE_LIJN, OEFENVRAGEN, NIET_VERWERKT]
export const nummer = (code: string) => (/^PM\d+$/.test(code) ? Number(code.slice(2)) : 0)
export const LEERSTOF = HOOFDSTUKKEN.filter((h) => nummer(h.id) >= 1)
export const SECTIES = new Map<string, Sectie>(ALLE_DELEN.flatMap((h) => h.secties.map((s) => [s.id, s] as [string, Sectie])))
export const HOOFDSTUK_VAN_SECTIE = new Map<string, string>(ALLE_DELEN.flatMap((h) => h.secties.map((s) => [s.id, h.id] as [string, string])))

/** "PM3" → "H3"; de inleiding en de slotdelen hebben geen nummer */
export const kort = (code: string) => (nummer(code) >= 1 ? `H${nummer(code)}` : '')
export const sectieTitel = (id: string) => SECTIES.get(id)?.titel ?? id
export const hoofdstukTitel = (code: string) => HOOFDSTUKKEN.find((h) => h.id === code)?.titel ?? code
/** Hoofdstuknummer van een sectie-id ("pm5-…" → 5). */
export const hoofdstukVanSectie = (sectie: string) => nummer(HOOFDSTUK_VAN_SECTIE.get(sectie) ?? '')

export const plat = (t: string) => t.replace(/\*/g, '')
export const fragmenten = (b: Blok): string[] =>
  'items' in b ? b.items : 'rijen' in b ? b.rijen.map((r) => r.join(' · ')) : 'bijschrift' in b ? [b.bijschrift] : b.t === 'formule' ? [] : [b.tekst]
export const zinnen = (t: string) => t.split(/(?<=[.!?])\s+(?=[*(]*[A-Z0-9ΔαβÀ-Þ])/).filter(Boolean)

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

const norm = (t: string) => plat(t).replace(/\([^)]*\)/g, '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9α-ω]+/g, ' ').trim()
/** Zoek de sectie bij een kopnaam (exacte kop van een ###- of ####-kop). */
export function sectieBijKop(hoofdstuk: number, kop: string): string | undefined {
  const h = HOOFDSTUKKEN.find((x) => nummer(x.id) === hoofdstuk)
  if (!h) return undefined
  const k = norm(kop)
  const exact = h.secties.find((s) => norm(s.titel) === k)?.id ?? h.secties.find((s) => s.groep && norm(s.groep) === k)?.id
  if (exact || k.length < 5) return exact
  const begin = h.secties.filter((s) => norm(s.titel).startsWith(k))
  return begin.length === 1 ? begin[0].id : undefined
}

/** Het examen: schriftelijk, meerkeuze met giscorrectie (H0). Aantal vragen en duur zijn niet gekend. */
export const EXAMEN = { datum: '2027-01-22', uur: '08:30' } as const
