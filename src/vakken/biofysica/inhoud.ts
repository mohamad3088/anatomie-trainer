// De samenvatting Biofysica voor tandartsen (uit scripts/biofys/extract_samenvatting.py) en hulpfuncties om erin te zoeken.
import ruw from './inhoud/samenvatting.json'

type Basis = { m?: string[] }
export type Blok =
  | (Basis & { t: 'p' | 'kop4'; tekst: string })
  | { t: 'formule'; tekst: string; tex?: boolean }
  | (Basis & { t: 'ul' | 'ol'; items: string[]; start?: number; im?: string[][] })
  | (Basis & { t: 'tabel'; rijen: string[][]; im?: string[][] })
  | { t: 'figuur'; bestand: string; bijschrift: string; bron: string }
  | (Basis & { t: 'callout'; soort: 'letop' | 'ezelsbruggetje'; tekst: string; /** "BF2-LO3" bij Let op-kaders */ lo?: string })
/** `kop` = de oorspronkelijke kop als er een markering in stond, `m` = die markering */
export type Sectie = { id: string; titel: string; groep?: string; kop?: string; m?: string[]; blokken: Blok[] }
export type Hoofdstuk = { id: string; titel: string; secties: Sectie[] }

const data = ruw as unknown as { hoofdstukken: Hoofdstuk[]; grotelijn: Hoofdstuk; oefenvragen: Hoofdstuk; nietverwerkt: Hoofdstuk }
/** BF0 inleiding (examen), BF1 voorkennis, BF2–BF6 de leerstof; BFZ1–BFZ3 grote lijn, oefenvragen, niet verwerkt (alleen lezen) */
export const HOOFDSTUKKEN = data.hoofdstukken
export const GROTE_LIJN = data.grotelijn
export const OEFENVRAGEN = data.oefenvragen
export const NIET_VERWERKT = data.nietverwerkt
export const ALLE_DELEN = [...HOOFDSTUKKEN, GROTE_LIJN, OEFENVRAGEN, NIET_VERWERKT]
export const nummer = (code: string) => (/^BF\d+$/.test(code) ? Number(code.slice(2)) : -1)
/** De hoofdstukken met leerstof (H1 voorkennis telt mee: daar komen ook vragen over). */
export const LEERSTOF = HOOFDSTUKKEN.filter((h) => nummer(h.id) >= 1)
export const SECTIES = new Map<string, Sectie>(ALLE_DELEN.flatMap((h) => h.secties.map((s) => [s.id, s] as [string, Sectie])))
export const HOOFDSTUK_VAN_SECTIE = new Map<string, string>(ALLE_DELEN.flatMap((h) => h.secties.map((s) => [s.id, h.id] as [string, string])))

export const kort = (code: string) => (nummer(code) >= 0 ? `H${nummer(code)}` : '')
export const sectieTitel = (id: string) => SECTIES.get(id)?.titel ?? id
export const plat = (t: string) => t.replace(/\*/g, '')

export const fragmenten = (b: Blok): string[] =>
  'items' in b ? b.items : 'rijen' in b ? b.rijen.map((r) => r.join(' · ')) : 'bijschrift' in b ? [b.bijschrift] : b.t === 'formule' ? [] : [b.tekst]
export const zinnen = (t: string) => t.split(/(?<=[.!?])\s+(?=[*(]*[A-Z0-9ΔαβÀ-Þ])/).filter(Boolean)

const norm = (t: string) => plat(t.replace(/\*\([^()]*\)\*/g, '')).normalize('NFC').toLowerCase().replace(/\s+/g, ' ').replace(/^[\s#]+|[\s.:]+$/g, '')

/** Sectie-id bij een kop (### of ####) van een hoofdstuk; null als de kop niet bestaat. Voor latere vragen met een `kop`. */
export function sectieBijKop(hoofdstuk: number, kop: string): string | null {
  const h = HOOFDSTUKKEN.find((x) => x.id === `BF${hoofdstuk}`)
  if (!h) return null
  const doel = norm(kop)
  const direct = h.secties.find((s) => norm(s.titel) === doel) ?? h.secties.find((s) => s.groep && norm(s.groep) === doel)
  if (direct) return direct.id
  return h.secties.find((s) => s.blokken.some((b) => b.t === 'kop4' && norm(b.tekst) === doel))?.id ?? null
}

/** Alle "Let op"-kaders: BF<n>-LO<k> → sectie en tekst (later: stellingen en klassieke fouten verwijzen ernaar). */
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

/**
 * Een uitgewerkte oefenvraag (Z2) in twee delen: wat je eerst ziet (de vraag) en de uitwerking die je openklapt.
 * - De uitwerking begint bij het eerste blok dat met "**Antwoord" of "**Werkwijze" begint, of midden in een alinea
 *   bij " **Antwoord" (in deel C staan vraag en antwoord in dezelfde alinea).
 * - Zonder antwoord, maar een "**Vraag"-alinea gevolgd door meer (stellingen met hun oplossing): alleen die alinea vooraf.
 * - Zonder antwoord maar met een tabel (juist/fout met de oplossing erin): alles verborgen, alleen de titel zichtbaar.
 * - Zonder antwoord en zonder tabel (bv. "Niet beantwoordbaar"): alles zichtbaar, geen uitwerking.
 */
export function splitsOefenvraag(s: Sectie): { vraag: Blok[]; uitwerking: Blok[] } {
  const ANTWOORD = /^\*\*(Antwoord|Werkwijze)/
  const i = s.blokken.findIndex((b) => b.t === 'p' && ANTWOORD.test(b.tekst))
  if (i > 0) return { vraag: s.blokken.slice(0, i), uitwerking: s.blokken.slice(i) }
  for (let j = 0; j < s.blokken.length; j++) {
    const b = s.blokken[j]
    const k = b.t === 'p' ? b.tekst.search(/ \*\*(Antwoord|Werkwijze)/) : -1
    if (b.t === 'p' && k > 0) {
      return {
        vraag: [...s.blokken.slice(0, j), { ...b, tekst: b.tekst.slice(0, k) }],
        uitwerking: [{ ...b, tekst: b.tekst.slice(k + 1) }, ...s.blokken.slice(j + 1)],
      }
    }
  }
  // juist/fout-reeks: de vraag in de eerste alinea, de stellingen met hun oplossing in de lijst erna
  const eerste = s.blokken[0]
  if (i < 0 && eerste?.t === 'p' && /^\*\*Vraag/.test(eerste.tekst) && s.blokken.length > 1) return { vraag: [eerste], uitwerking: s.blokken.slice(1) }
  if (i === 0 || s.blokken.some((b) => b.t === 'tabel')) return { vraag: [], uitwerking: s.blokken }
  return { vraag: s.blokken, uitwerking: [] }
}
