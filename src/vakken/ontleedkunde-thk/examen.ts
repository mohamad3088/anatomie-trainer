// Proefexamen Ontleedkunde THK: samenstelling en score (zuivere functies, getest in examen.test.ts).
// Blauwdruk = het echte examen 2024–2025 (Apollonia): hoofd-hals 30 open + 30 meerkeuze + 24 juist/fout, lichaam
// 20 open + 20 meerkeuze + 13 juist/fout, osteologie 25 structuren benoemen (15 hoofd-hals, 10 lichaam).
// Score: meerkeuze en juist/fout met giscorrectie (+1 / −1/(n−1) / blanco 0, dus J/F −1); open en benoemen 1 / ½ (bijna) / 0.
// Kaarten met teControleren doen nooit mee. De duur is een SCHATTING.
import { puntenMC } from '../../lib/exam'
import { beoordeel, shuffle, type Rng, type Vraag } from '../../lib/questions'
import type { Regio } from './databank'
import { BEELDEN, FLASHCARDS, IX, maakOkVraag, relKaart, SPECS, type OkSpec } from './kaarten'
import { vormenVoor, type RelVorm } from './gen/relatie'

export type Deel = 'hoofdhals' | 'lichaam' | 'osteo'
export const DEEL_LABEL: Record<Deel, string> = { hoofdhals: 'Hoofd-hals', lichaam: 'Lichaam', osteo: 'Osteologie (benoemen)' }
export type Soort = 'open' | 'mc' | 'jf' | 'benoem'
export const SOORT_LABEL: Record<Soort, string> = { open: 'Open', mc: 'Meerkeuze', jf: 'Juist/fout', benoem: 'Benoemen' }

/** aantallen per deel; osteologie: benoem per regio */
export type Blauwdruk = { hoofdhals: { open: number; mc: number; jf: number }; lichaam: { open: number; mc: number; jf: number }; osteo: { hoofdhals: number; lichaam: number } }
export const ECHT: Blauwdruk = { hoofdhals: { open: 30, mc: 30, jf: 24 }, lichaam: { open: 20, mc: 20, jf: 13 }, osteo: { hoofdhals: 15, lichaam: 10 } }
const NUL = { open: 0, mc: 0, jf: 0 }

export type Preset = { id: string; naam: string; uitleg: string; blauwdruk: Blauwdruk; minuten: number }
export const PRESETS: Preset[] = [
  { id: 'echt', naam: 'Zoals het echte examen', uitleg: '172 vragen: hoofd-hals 30 open, 30 meerkeuze, 24 J/F; lichaam 20, 20, 13; 25 structuren benoemen.', blauwdruk: ECHT, minuten: 180 },
  { id: 'kort', naam: 'Korte versie (een derde)', uitleg: 'Dezelfde verhouding: 57 vragen.', blauwdruk: { hoofdhals: { open: 10, mc: 10, jf: 8 }, lichaam: { open: 7, mc: 7, jf: 4 }, osteo: { hoofdhals: 5, lichaam: 3 } }, minuten: 60 },
  { id: 'osteo', naam: 'Alleen osteologie', uitleg: '25 structuren benoemen op genummerde beelden: 15 hoofd-hals, 10 lichaam.', blauwdruk: { hoofdhals: NUL, lichaam: NUL, osteo: ECHT.osteo }, minuten: 30 },
  { id: 'hoofdhals', naam: 'Alleen hoofd-hals', uitleg: '30 open, 30 meerkeuze, 24 J/F en 15 benoemen.', blauwdruk: { hoofdhals: ECHT.hoofdhals, lichaam: NUL, osteo: { hoofdhals: 15, lichaam: 0 } }, minuten: 105 },
]

export type Item = { spec: OkSpec; vraag: Vraag; deel: Deel; soort: Soort }
export type Samenstelling = { items: Item[]; tekort: { deel: Deel; soort: Soort; gevraagd: number; gevonden: number }[] }

// ---------- pools ----------

const VORM_CACHE = new Map<string, RelVorm[]>()
const vormen = (s: OkSpec) => {
  let v = VORM_CACHE.get(s.id)
  if (!v) {
    const k = relKaart(s.id)
    v = k ? vormenVoor(IX, k) : []
    VORM_CACHE.set(s.id, v)
  }
  return v
}

/** examenwaardig: geen twijfel, geen onderdeel buiten de examenstof */
export const examenWaardig = (s: OkSpec) => !s.teControleren && s.fsrs

/** relaties die op het examen het vaakst terugkomen krijgen meer plaats (deel_van en articuleert_met vooral bij osteologie) */
const GEWICHT: Record<string, number> = { loopt_door: 3, innerveert: 3, tak_van: 3, origo: 2, insertie: 2, functie: 2, soort_zenuw: 1, gevoel_van: 2, mondt_uit_in: 1, ligt_op_niveau: 1, deel_van: 1, articuleert_met: 1, strik: 3 }

/**
 * Spreiding: groepeer per soort (relatie), schud elke groep, en neem om beurt uit de groepen volgens hun gewicht
 * (een groep met gewicht 3 mag drie keer per ronde). Nooit twee kaarten over dezelfde gegeven structuur na elkaar.
 */
export function spreid(pool: readonly OkSpec[], n: number, rng: Rng, gebruikt: Set<string>): OkSpec[] {
  const groepen = new Map<string, OkSpec[]>()
  for (const s of shuffle([...pool], rng)) {
    if (gebruikt.has(s.id)) continue
    const g = groepen.get(s.soort) ?? []
    g.push(s)
    groepen.set(s.soort, g)
  }
  const uit: OkSpec[] = []
  const structuren = new Set<string>()
  const volgorde = shuffle([...groepen.keys()], rng)
  while (uit.length < n && [...groepen.values()].some((g) => g.length)) {
    for (const soort of volgorde) {
      const g = groepen.get(soort)!
      for (let k = 0; k < (GEWICHT[soort] ?? 1) && g.length && uit.length < n; k++) {
        // liefst een structuur die nog niet voorkwam
        const i = Math.max(0, g.findIndex((s) => !s.structuurId || !structuren.has(s.structuurId)))
        const s = g.splice(i, 1)[0]
        uit.push(s)
        gebruikt.add(s.id)
        if (s.structuurId) structuren.add(s.structuurId)
      }
    }
  }
  return uit
}

/** een flashcard osteologie (Visible Body) als benoemvraag met figuur */
function flashBenoem(spec: OkSpec): Vraag | null {
  const f = FLASHCARDS.find((x) => `ok:fc:${x.id}` === spec.id)
  if (!f || !f.beeldVraag) return null
  const kaal = f.antwoord.replace(/\s*\(.*?\)\s*/g, ' ').trim()
  return {
    kaartId: spec.id, type: 'thk', vorm: 'typ', hoofdstuk: spec.hoofdstuk, prof: spec.prof, soort: spec.soort, typeLabel: 'Benoem op beeld', hoofdstukLabel: spec.hoofdstuk,
    prompt: 'Welke structuur is aangeduid?', sub: f.onder,
    figuur: { id: f.id, bestand: f.beeldVraag.split('/')[1], titel: f.onder, map: 'figs-thk-vb' },
    geaccepteerd: [...new Set([f.antwoord, kaal])], antwoordTekst: f.antwoord, bron: f.bron,
  }
}

/** Stel een examen samen volgens de blauwdruk. Een tekort wordt gemeld (en niet aangevuld met iets anders). */
export function stelSamen(b: Blauwdruk, rng: Rng, specs: readonly OkSpec[] = SPECS): Samenstelling {
  const gebruikt = new Set<string>()
  const items: Item[] = []
  const tekort: Samenstelling['tekort'] = []
  const goed = specs.filter(examenWaardig)
  const rel = goed.filter((s) => s.herkomst === 'rel')
  const strik = goed.filter((s) => s.herkomst === 'st')
  const voeg = (deel: Deel, soort: Soort, gevraagd: number, kandidaten: OkSpec[], maak: (s: OkSpec) => Vraag | null) => {
    let gevonden = 0
    for (const s of kandidaten) {
      if (gevonden >= gevraagd) break
      const v = maak(s)
      if (!v) continue
      items.push({ spec: s, vraag: v, deel, soort })
      gevonden++
    }
    if (gevonden < gevraagd) tekort.push({ deel, soort, gevraagd, gevonden })
  }
  const vorm = (s: OkSpec, v: RelVorm) => maakOkVraag(s, rng, v)

  for (const deel of ['hoofdhals', 'lichaam'] as Regio[]) {
    const a = b[deel]
    const hier = rel.filter((s) => s.regio === deel)
    // open: een naam typen
    voeg(deel, 'open', a.open, spreid(hier.filter((s) => vormen(s).includes('open')), a.open + 10, rng, gebruikt), (s) => vorm(s, 'open'))
    voeg(deel, 'mc', a.mc, spreid(hier.filter((s) => vormen(s).includes('mc')), a.mc + 10, rng, gebruikt), (s) => {
      const v = vorm(s, 'mc')
      return v && v.opties?.length === 4 ? v : null
    })
    // juist/fout: een derde strikvragen (Let op, ezelsbruggetjes, cursusfouten), de rest relaties
    const nStrik = Math.round(a.jf / 3)
    const jfStrik = spreid(strik.filter((s) => s.regio === deel), nStrik, rng, gebruikt)
    const jfRel = spreid(hier.filter((s) => vormen(s).includes('jf')), a.jf - jfStrik.length + 10, rng, gebruikt)
    voeg(deel, 'jf', a.jf, [...jfStrik, ...jfRel], (s) => (s.herkomst === 'st' ? maakOkVraag(s, rng) : vorm(s, 'jf')))
  }

  // osteologie: genummerde dia's (max. 3 nummers per dia), aangevuld met Visible Body-flashcards osteologie
  for (const regio of ['hoofdhals', 'lichaam'] as Regio[]) {
    const n = b.osteo[regio]
    if (!n) continue
    const beelden = new Map(BEELDEN.map((x) => [x.id, x]))
    const perBeeld = new Map<string, number>()
    const bb = shuffle(goed.filter((s) => s.herkomst === 'bb' && s.regio === regio), rng).filter((s) => {
      const beeld = s.id.split(':')[2]
      const t = perBeeld.get(beeld) ?? 0
      if (t >= 3 || !beelden.has(beeld)) return false
      perBeeld.set(beeld, t + 1)
      return true
    })
    const fc = shuffle(goed.filter((s) => s.herkomst === 'fc' && s.regio === regio && FLASHCARDS.find((f) => `ok:fc:${f.id}` === s.id)?.deck === 'osteologie'), rng)
    // ongeveer de helft van de dia's, de rest Visible Body (zoals de oefenbeelden van Jacobs)
    const half = Math.min(bb.length, Math.ceil(n * 0.6))
    const kandidaten = [...bb.slice(0, half), ...fc, ...bb.slice(half)].filter((s) => !gebruikt.has(s.id))
    voeg('osteo', 'benoem', n, kandidaten, (s) => {
      gebruikt.add(s.id)
      return s.herkomst === 'fc' ? flashBenoem(s) : maakOkVraag(s, rng)
    })
  }
  return { items, tekort }
}

// ---------- score ----------

export type Antwoord = { tekst?: string; keuze?: string | null }
export type Uitkomst = { punten: number; max: 1; oordeel: 'juist' | 'bijna' | 'fout' | 'blanco' }

/** Score van één vraag: meerkeuze en J/F met giscorrectie, open en benoemen zonder straf (bijna = ½). */
export function scoreItem(v: Vraag, a: Antwoord | null): Uitkomst {
  if (v.vorm === 'mc') {
    const keuze = a?.keuze ?? null
    if (keuze === null) return { punten: 0, max: 1, oordeel: 'blanco' }
    const juist = v.juisteIds?.includes(keuze) ?? false
    return { punten: puntenMC(juist ? 'juist' : 'fout', v.opties?.length ?? 2), max: 1, oordeel: juist ? 'juist' : 'fout' }
  }
  const tekst = a?.tekst ?? ''
  if (!tekst.trim()) return { punten: 0, max: 1, oordeel: 'blanco' }
  const b = beoordeel(v, { soort: 'tekst', tekst })
  return { punten: b.punten, max: 1, oordeel: b.oordeel === 'juist' ? 'juist' : b.oordeel === 'bijna' ? 'bijna' : 'fout' }
}

export type Score = { punten: number; max: number; op20: number; procent: number; juist: number; bijna: number; fout: number; blanco: number }
export function totaal(uit: readonly Uitkomst[]): Score {
  const punten = uit.reduce((a, u) => a + u.punten, 0)
  const max = uit.length
  const op20 = max ? Math.max(0, Math.round((20 * punten * 10) / max) / 10) : 0
  return {
    punten: Math.round(punten * 100) / 100, max, op20, procent: max ? Math.max(0, Math.round((100 * punten) / max)) : 0,
    juist: uit.filter((u) => u.oordeel === 'juist').length, bijna: uit.filter((u) => u.oordeel === 'bijna').length,
    fout: uit.filter((u) => u.oordeel === 'fout').length, blanco: uit.filter((u) => u.oordeel === 'blanco').length,
  }
}

/** score per deel */
export function perDeel(items: readonly Item[], uit: readonly Uitkomst[]): Partial<Record<Deel, Score>> {
  const m: Partial<Record<Deel, Uitkomst[]>> = {}
  items.forEach((it, k) => (m[it.deel] ??= []).push(uit[k]))
  return Object.fromEntries(Object.entries(m).map(([d, l]) => [d, totaal(l!)])) as Partial<Record<Deel, Score>>
}

export const aantalVragen = (b: Blauwdruk) =>
  b.hoofdhals.open + b.hoofdhals.mc + b.hoofdhals.jf + b.lichaam.open + b.lichaam.mc + b.lichaam.jf + b.osteo.hoofdhals + b.osteo.lichaam

export type ExamenConfig = { vak: 'ontleedkunde-thk'; preset: string; minuten: number; blauwdruk: Blauwdruk }
