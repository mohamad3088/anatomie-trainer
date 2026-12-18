// Wat is waar volgens de databank? De generator gebruikt dit om afleiders en vervalste juist/fout-stellingen te kiezen:
// een vervalst drietal mag NOOIT toevallig ook waar zijn. Daarom is "kanWaarZijn" ruim: een feit over een tak of een
// stam (tak_van, deel_van, in beide richtingen) telt ook mee, net als dezelfde tekst in andere woorden (functie).
import { isEntiteitId, type Databank, type Feit, type Relatie } from './databank'

export type Index = {
  db: Databank
  /** relatie → subject → feiten */
  vooruit: Map<Relatie, Map<string, Feit[]>>
  /** relatie → object (id of genormaliseerde tekst) → feiten */
  achteruit: Map<Relatie, Map<string, Feit[]>>
  /** id → alle voorouders (tak_van en deel_van, transitief) */
  boven: Map<string, Set<string>>
  /** id → alle afstammelingen */
  onder: Map<string, Set<string>>
}

export const normTekst = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[()*,.;:]/g, ' ').replace(/\s+/g, ' ').trim()
/** sleutel van een object: id blijft id, tekst wordt genormaliseerd */
export const objSleutel = (o: string) => (isEntiteitId(o) ? o : normTekst(o))

const STOP = new Set(['van', 'de', 'het', 'een', 'en', 'of', 'naar', 'met', 'bij', 'door', 'voor', 'aan', 'als', 'die', 'dat', 'zijn', 'wordt', 'ook', 'niet', 'kant', 'zijde', 'andere', 'zelfde', 'beide', 'beetje'])
/** De betekenisvolle woordstammen van een tekst (eerste 5 letters van elk woord ≥ 4 letters). */
const STAM_CACHE = new Map<string, Set<string>>()
export function stammen(s: string): Set<string> {
  const c = STAM_CACHE.get(s)
  if (c) return c
  const uit = new Set(normTekst(s).split(/[\s/–-]+/).filter((w) => w.length >= 4 && !STOP.has(w)).map((w) => w.slice(0, 5)))
  STAM_CACHE.set(s, uit)
  return uit
}

export function maakIndex(db: Databank): Index {
  const vooruit = new Map<Relatie, Map<string, Feit[]>>()
  const achteruit = new Map<Relatie, Map<string, Feit[]>>()
  const zet = (m: Map<Relatie, Map<string, Feit[]>>, r: Relatie, k: string, f: Feit) => {
    if (!m.has(r)) m.set(r, new Map())
    const mm = m.get(r)!
    if (!mm.has(k)) mm.set(k, [])
    mm.get(k)!.push(f)
  }
  for (const f of db.feiten) {
    zet(vooruit, f.relatie, f.subject, f)
    zet(achteruit, f.relatie, objSleutel(f.object), f)
  }
  // ouders via tak_van en deel_van
  const ouders = new Map<string, Set<string>>()
  for (const f of db.feiten)
    if ((f.relatie === 'tak_van' || f.relatie === 'deel_van') && isEntiteitId(f.object)) {
      if (!ouders.has(f.subject)) ouders.set(f.subject, new Set())
      ouders.get(f.subject)!.add(f.object)
    }
  const boven = new Map<string, Set<string>>()
  const sluit = (id: string, pad: Set<string>): Set<string> => {
    if (boven.has(id)) return boven.get(id)!
    const uit = new Set<string>()
    for (const o of ouders.get(id) ?? []) {
      if (pad.has(o)) continue // kring: negeren
      uit.add(o)
      for (const x of sluit(o, new Set([...pad, o]))) uit.add(x)
    }
    boven.set(id, uit)
    return uit
  }
  for (const id of db.entiteiten.keys()) sluit(id, new Set([id]))
  const onder = new Map<string, Set<string>>()
  for (const [id, b] of boven)
    for (const o of b) {
      if (!onder.has(o)) onder.set(o, new Set())
      onder.get(o)!.add(id)
    }
  return { db, vooruit, achteruit, boven, onder }
}

/** De feiten met dit subject en deze relatie. */
export const feitenVan = (ix: Index, subject: string, r: Relatie) => ix.vooruit.get(r)?.get(subject) ?? []
/** De feiten met dit object en deze relatie. */
export const feitenNaar = (ix: Index, object: string, r: Relatie) => ix.achteruit.get(r)?.get(objSleutel(object)) ?? []

/** Staat dit drietal letterlijk in de databank? */
export function isWaar(ix: Index, s: string, r: Relatie, o: string): boolean {
  const k = objSleutel(o)
  return feitenVan(ix, s, r).some((f) => objSleutel(f.object) === k)
}

/** id zelf + voorouders + afstammelingen (voor teksten: alleen zichzelf). */
const FAM = new WeakMap<Index, Map<string, Set<string>>>()
function familie(ix: Index, id: string): Set<string> {
  let m = FAM.get(ix)
  if (!m) FAM.set(ix, (m = new Map()))
  let f = m.get(id)
  if (!f) {
    f = isEntiteitId(id) ? new Set([id, ...(ix.boven.get(id) ?? []), ...(ix.onder.get(id) ?? [])]) : new Set([objSleutel(id)])
    m.set(id, f)
  }
  return f
}

/**
 * Kan dit drietal waar zijn? Ja als het letterlijk in de databank staat, maar ook als het waar is voor een tak, een stam
 * of een onderdeel van subject of object (bv. "n. mandibularis innerveert m. masseter" via de n. massetericus), of als het
 * object tekst is die woorden deelt met een echte tekst (functies in andere woorden). Bij twijfel: true.
 */
export function kanWaarZijn(ix: Index, s: string, r: Relatie, o: string): boolean {
  if (s === o) return true
  const fs = familie(ix, s)
  const fo = familie(ix, o)
  const isOId = isEntiteitId(o)
  for (const s2 of fs)
    for (const f of feitenVan(ix, s2, r)) {
      const k = objSleutel(f.object)
      if (fo.has(k)) return true
      if (!isOId && !isEntiteitId(f.object)) {
        const a = stammen(o)
        const b = stammen(f.object)
        if ([...a].some((x) => b.has(x))) return true
      }
    }
  // symmetrische relatie
  if (r === 'articuleert_met') for (const o2 of fo) for (const f of feitenVan(ix, o2, r)) if (fs.has(objSleutel(f.object))) return true
  return false
}

/** Hebben we over dit subject (of zijn familie) wel iets gezegd voor deze relatie? Zonder kennis geen "fout". */
export function heeftKennis(ix: Index, s: string, r: Relatie): boolean {
  for (const s2 of familie(ix, s)) if (feitenVan(ix, s2, r).length) return true
  return false
}
