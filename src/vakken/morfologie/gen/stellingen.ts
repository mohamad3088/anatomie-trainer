// Uitzonderingen en stellingen, gegenereerd uit de kenmerkentabel (kenmerken.json) en de regels (regels.json).
// De waarheid komt uit de cellen: een uitspraak is waar als ze de waarde van de tand zelf gebruikt, fout als ze de
// (andere) waarde van een verwarringspartner of een tand uit dezelfde groep gebruikt. Een tand zonder cel in een kolom
// is "niet gekend" en wordt nooit als afleider of als foute uitspraak gebruikt. Puur.
//
// Varianten (per tand, kaart mo:stel:<tand>):
//   welke    "Bij welke tand …?"            de tand heeft een waarde die geen enkele afleider heeft
//   niet     "Wat klopt niet over 44?"        3–4 ware cellen + 1 waarde van een partner
//   cuspide  "Welke cuspide is de hoogste/grootste bij …?"
//   twee     twee stellingen I/II              beide juist / alleen I / alleen II / geen van beide
//   pm       "Bij welke premolaar …?"         de waarde is uniek onder de vier premolaren
//   regel    "Op welke tand geldt de regel … niet?"   uitzondering uit regels.json, afleiders volgen de regel
import type { Rng } from '../../../lib/questions'
import { shuffle } from '../../../lib/questions'
import type { Kenmerkentabel, Regel, Tand } from '../schema'
import { hoofdstukVanTand, kies, maakOpties, type Opgave, type Optie } from '../opgave'

export type StelData = { tanden: Tand[]; kenmerken: Kenmerkentabel; regels: Regel[] }
type Kolom = Kenmerkentabel['kolommen'][number]
type Cel = Kenmerkentabel['cellen'][number]

export const STEL_VARIANTEN = ['welke', 'niet', 'cuspide', 'twee', 'pm', 'regel'] as const
export type StelVariant = (typeof STEL_VARIANTEN)[number]
export const STEL_LABEL: Record<StelVariant, string> = {
  welke: 'Bij welke tand…?',
  niet: 'Wat klopt niet?',
  cuspide: 'Hoogste of grootste cuspide',
  twee: 'Twee stellingen',
  pm: 'Welke premolaar…?',
  regel: 'Regel en uitzondering',
}

/** Kolommen waarvan de waarden elkaar niet uitsluiten: niet bruikbaar voor een foute uitspraak. */
const NIET_EXCLUSIEF = new Set(['superlatief'])
/** Kolommen waarvoor een tand met een variant (bv. 45: soms 2 cuspides) geen afleider mag zijn. */
const VARIANT_KOLOM: Record<string, (t: Tand) => boolean> = {
  aantalCuspides: (t) => !!t.cuspidesVariant,
  aantalWortels: (t) => !!t.wortelsVariant,
}
const PM = ['t14', 't15', 't44', 't45']
const CUSPIDES_BOVEN = ['MV', 'MP', 'DV', 'DP', 'knobbel van Carabelli']
const CUSPIDES_ONDER = ['MV', 'ML', 'DV', 'DL', 'D']

export const tandLabel = (t: Pick<Tand, 'naam' | 'fdi'>) => `${t.naam} (${t.fdi})`
const zin = (k: Kolom, w: string) => k.zin.replace('{w}', w)
const vraag = (k: Kolom, w: string) => k.vraag.replace('{w}', w)

/** Index op de tabel: cel per tand en kolom, tand per id. */
export class Tabel {
  readonly tand: Map<string, Tand>
  readonly kolom: Map<string, Kolom>
  private cel = new Map<string, Cel>()
  readonly perKolom = new Map<string, Cel[]>()
  constructor(readonly d: StelData) {
    this.tand = new Map(d.tanden.map((t) => [t.id, t]))
    this.kolom = new Map(d.kenmerken.kolommen.map((k) => [k.id, k]))
    for (const c of d.kenmerken.cellen) {
      if (!this.tand.has(c.tand) || !this.kolom.has(c.kolom)) continue
      this.cel.set(`${c.tand}/${c.kolom}`, c)
      if (!this.perKolom.has(c.kolom)) this.perKolom.set(c.kolom, [])
      this.perKolom.get(c.kolom)!.push(c)
    }
  }
  get(tand: string, kolom: string) {
    return this.cel.get(`${tand}/${kolom}`)
  }
  cellenVan(tand: string) {
    return this.d.kenmerken.kolommen.map((k) => this.get(tand, k.id)).filter((c): c is Cel => !!c)
  }
  /** Afleiders voor een kolom: tanden met een ANDERE (gekende) waarde, eerst verwarringspartners, dan dezelfde groep. */
  afleiders(t: Tand, kolom: string): Cel[] {
    const w = this.get(t.id, kolom)?.waarde
    const variant = VARIANT_KOLOM[kolom]
    const kand = (this.perKolom.get(kolom) ?? []).filter((c) => c.tand !== t.id && c.waarde !== w && !(variant && variant(this.tand.get(c.tand)!)))
    const rang = (c: Cel) => {
      const a = this.tand.get(c.tand)!
      if (t.verwar.includes(a.id) || a.verwar.includes(t.id)) return 0
      if (a.groep === t.groep && a.gebit === t.gebit) return 1
      if (a.groep === t.groep || a.kaak === t.kaak) return 2
      return 3
    }
    return kand.map((c) => ({ c, r: rang(c) })).sort((a, b) => a.r - b.r).map((x) => x.c)
  }
}

const tc = (...x: { teControleren?: boolean }[]) => x.some((y) => y?.teControleren)

// ── welke ──────────────────────────────────────────────────────────────────────────────────────────────────
function welke(T: Tabel, t: Tand, kolom: string, rng: Rng): Opgave | null {
  const c = T.get(t.id, kolom)
  const k = T.kolom.get(kolom)
  if (!c || !k) return null
  // de beste afleider (verwarringspartner) altijd, de rest willekeurig uit de volgende kandidaten
  const al = T.afleiders(t, kolom)
  const lijst = al.length ? [al[0], ...shuffle(al.slice(1, 8), rng)] : []
  if (lijst.length < 3) return null
  const fout: Optie[] = lijst.slice(0, 4).map((x) => {
    const a = T.tand.get(x.tand)!
    return { id: a.id, tekst: tandLabel(a), juist: false, waarom: `Bij de ${tandLabel(a)}: ${lc(zin(k, x.waarde))} (${x.bron})` }
  })
  return {
    kaart: `mo:stel:${t.id}`, soort: 'regels', hoofdstuk: hoofdstukVanTand(t), titel: STEL_LABEL.welke,
    vraag: vraag(k, c.waarde),
    opties: maakOpties({ id: t.id, tekst: tandLabel(t), juist: true }, fout, rng),
    uitleg: `Bij de ${tandLabel(t)}: ${lc(zin(k, c.waarde))}${c.uitzondering ? ' Dit is een uitzondering op de algemene regel.' : ''}`,
    bron: c.bron, tanden: [t.id, ...fout.map((f) => f.id)], teControleren: tc(c, t, ...lijst.slice(0, 4)),
  }
}
const lc = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)

// ── niet ───────────────────────────────────────────────────────────────────────────────────────────────────
function niet(T: Tabel, t: Tand, rng: Rng): Opgave | null {
  const eigen = T.cellenVan(t.id).filter((c) => !NIET_EXCLUSIEF.has(c.kolom))
  const metFout = shuffle(eigen, rng).flatMap((c) => {
    const a = T.afleiders(t, c.kolom)[0]
    return a ? [{ c, a }] : []
  })
  if (!metFout.length) return null
  const { c: fc, a: fa } = metFout[0]
  const waar = shuffle(eigen.filter((c) => c.kolom !== fc.kolom), rng).slice(0, 4)
  if (waar.length < 3) return null
  const k = T.kolom.get(fc.kolom)!
  const partner = T.tand.get(fa.tand)!
  const juist: Optie = { id: `${fc.kolom}:fout`, tekst: zin(k, fa.waarde), juist: true }
  const fout: Optie[] = waar.map((c) => ({ id: c.kolom, tekst: zin(T.kolom.get(c.kolom)!, c.waarde), juist: false, waarom: `Dit klopt wel voor de ${tandLabel(t)} (${c.bron}).` }))
  return {
    kaart: `mo:stel:${t.id}`, soort: 'regels', hoofdstuk: hoofdstukVanTand(t), titel: STEL_LABEL.niet,
    vraag: `Wat klopt NIET over de ${tandLabel(t)}?`,
    opties: maakOpties(juist, fout, rng),
    uitleg: `Bij de ${tandLabel(t)} geldt: ${lc(zin(k, fc.waarde))} De uitspraak "${zin(k, fa.waarde)}" hoort bij de ${tandLabel(partner)} (${fa.bron}).`,
    bron: fc.bron, tanden: [t.id, partner.id], teControleren: tc(fc, fa, t, ...waar),
  }
}

// ── cuspide ────────────────────────────────────────────────────────────────────────────────────────────────
function cuspide(T: Tabel, t: Tand, rng: Rng): Opgave | null {
  if (t.groep !== 'molaar' && t.groep !== 'melkmolaar') return null
  const h = T.get(t.id, 'hoogsteCuspide')
  const g = T.get(t.id, 'grootsteCuspide')
  const keuzes = [h && { c: h, wat: 'de hoogste' }, g && { c: g, wat: 'de grootste' }].filter(Boolean) as { c: Cel; wat: string }[]
  if (!keuzes.length) return null
  const gekozen = kies(keuzes, rng)
  const c = gekozen.c
  let wat = gekozen.wat
  if (h && g && h.waarde === g.waarde && rng() < 0.5) wat = 'de hoogste en de grootste'
  const lijst = t.kaak === 'boven' ? CUSPIDES_BOVEN : CUSPIDES_ONDER
  if (!lijst.includes(c.waarde)) return null
  const carabelli = T.get(t.id, 'carabelli')
  const fout: Optie[] = lijst.filter((x) => x !== c.waarde).map((x) => ({
    id: x, tekst: x, juist: false,
    waarom: x === 'knobbel van Carabelli'
      ? `De knobbel van Carabelli is een extra knobbeltje, niet ${wat} cuspide${carabelli ? `; bij de ${tandLabel(t)} is hij ${carabelli.waarde} aanwezig (${carabelli.bron})` : ''}.`
      : x === 'D' ? `Bij de ${tandLabel(t)} is de ${c.waarde}-cuspide ${wat.replace('de ', '')}${t.cuspides ? `; de tand heeft gewoonlijk ${t.cuspides} cuspides` : ''} (${c.bron}).`
        : `Bij de ${tandLabel(t)} is de ${c.waarde}-cuspide ${wat.replace('de ', '')}, niet de ${x}-cuspide (${c.bron}).`,
  }))
  return {
    kaart: `mo:stel:${t.id}`, soort: 'regels', hoofdstuk: hoofdstukVanTand(t), titel: STEL_LABEL.cuspide,
    vraag: `Welke cuspide is ${wat} bij de ${tandLabel(t)}?`,
    opties: maakOpties({ id: c.waarde, tekst: c.waarde, juist: true }, fout, rng),
    uitleg: `Bij de ${tandLabel(t)} is de ${c.waarde}-cuspide ${wat.replace('de ', '')}.`,
    bron: c.bron, tanden: [t.id], teControleren: tc(c, t),
  }
}

// ── twee stellingen ────────────────────────────────────────────────────────────────────────────────────────
export const TWEE_OPTIES = ['Beide stellingen zijn juist.', 'Alleen stelling I is juist.', 'Alleen stelling II is juist.', 'Geen van beide stellingen is juist.'] as const
function twee(T: Tabel, t: Tand, rng: Rng): Opgave | null {
  const eigen = shuffle(T.cellenVan(t.id).filter((c) => !NIET_EXCLUSIEF.has(c.kolom)), rng)
  if (eigen.length < 2) return null
  const st = eigen.slice(0, 2).map((c) => {
    const a = T.afleiders(t, c.kolom)[0]
    const waar = !a || rng() < 0.5
    const k = T.kolom.get(c.kolom)!
    return { c, a: waar ? undefined : a, waar, tekst: zin(k, waar ? c.waarde : a!.waarde), echt: zin(k, c.waarde) }
  })
  const [I, II] = st
  const juistIdx = I.waar && II.waar ? 0 : I.waar ? 1 : II.waar ? 2 : 3
  const besch = (s: (typeof st)[number], n: string) => s.waar ? `${n} is juist (${s.c.bron}).` : `${n} is fout: ${lc(s.echt)} De uitspraak hoort bij de ${tandLabel(T.tand.get(s.a!.tand)!)} (${s.a!.bron}).`
  const uitleg = `${besch(I, 'Stelling I')} ${besch(II, 'Stelling II')}`
  const opties: Optie[] = TWEE_OPTIES.map((tekst, i) => ({ id: `twee${i}`, tekst, juist: i === juistIdx, ...(i === juistIdx ? {} : { waarom: uitleg }) }))
  return {
    kaart: `mo:stel:${t.id}`, soort: 'regels', hoofdstuk: hoofdstukVanTand(t), titel: STEL_LABEL.twee,
    vraag: `Over de ${tandLabel(t)}: welke stellingen zijn juist?`,
    stellingen: [I.tekst, II.tekst],
    opties, uitleg, bron: [I.c.bron, II.c.bron].join('; '), tanden: [t.id], teControleren: tc(I.c, II.c, t, ...(I.a ? [I.a] : []), ...(II.a ? [II.a] : [])),
  }
}

// ── welke premolaar ────────────────────────────────────────────────────────────────────────────────────────
function pmKolommen(T: Tabel, t: Tand): string[] {
  if (!PM.includes(t.id)) return []
  return T.d.kenmerken.kolommen.map((k) => k.id).filter((k) => {
    if (NIET_EXCLUSIEF.has(k)) return false
    const cellen = PM.map((p) => T.get(p, k))
    if (cellen.some((c) => !c)) return false
    const w = T.get(t.id, k)!.waarde
    if (cellen.filter((c) => c!.waarde === w).length !== 1) return false
    const variant = VARIANT_KOLOM[k]
    return !(variant && PM.some((p) => p !== t.id && variant(T.tand.get(p)!)))
  })
}
function pm(T: Tabel, t: Tand, rng: Rng, kolom?: string): Opgave | null {
  const ks = pmKolommen(T, t)
  if (!ks.length) return null
  const kId = kolom && ks.includes(kolom) ? kolom : kies(ks, rng)
  const k = T.kolom.get(kId)!
  const c = T.get(t.id, kId)!
  const label = (a: Tand) => `${a.afk} (${a.fdi})`
  const fout: Optie[] = PM.filter((p) => p !== t.id).map((p) => {
    const a = T.tand.get(p)!
    const x = T.get(p, kId)!
    return { id: a.id, tekst: label(a), juist: false, waarom: `Bij de ${tandLabel(a)}: ${lc(zin(k, x.waarde))} (${x.bron})` }
  })
  return {
    kaart: `mo:stel:${t.id}`, soort: 'regels', hoofdstuk: 'MO4', titel: STEL_LABEL.pm,
    vraag: vraag(k, c.waarde).replace(/^Bij welke (tand|premolaar|snijtand)/, 'Bij welke premolaar'),
    opties: maakOpties({ id: t.id, tekst: label(t), juist: true }, fout, rng),
    uitleg: `Bij de ${tandLabel(t)}: ${lc(zin(k, c.waarde))}`,
    bron: c.bron, tanden: [...PM], teControleren: tc(c, t, ...PM.map((p) => T.get(p, kId)!)),
  }
}

// ── regel ──────────────────────────────────────────────────────────────────────────────────────────────────
/** De tanden die de regel volgen: gekende cellen met de "gewone" waarde (de meest voorkomende binnen de groepen van de uitzonderingen). */
export function volgers(T: Tabel, r: Regel): { gewoon: string; cellen: Cel[] } | null {
  if (!r.kolom || !r.uitzonderingen.length || !T.kolom.has(r.kolom)) return null
  const uitz = new Set(r.uitzonderingen.flatMap((u) => u.tanden))
  const groepen = new Set([...uitz].map((u) => T.tand.get(u)?.groep))
  const cellen = (T.perKolom.get(r.kolom) ?? []).filter((c) => !uitz.has(c.tand) && !c.uitzondering)
  const tel = new Map<string, number>()
  for (const c of cellen) if (groepen.has(T.tand.get(c.tand)!.groep)) tel.set(c.waarde, (tel.get(c.waarde) ?? 0) + 1)
  const gewoon = [...tel].sort((a, b) => b[1] - a[1])[0]?.[0]
  if (!gewoon) return null
  const variant = VARIANT_KOLOM[r.kolom]
  return { gewoon, cellen: cellen.filter((c) => c.waarde === gewoon && !(variant && variant(T.tand.get(c.tand)!))) }
}
function regelVoor(T: Tabel, t: Tand): Regel[] {
  return T.d.regels.filter((r) => r.uitzonderingen.some((u) => u.tanden.includes(t.id)) && (volgers(T, r)?.cellen.length ?? 0) >= 3)
}
function regel(T: Tabel, t: Tand, rng: Rng): Opgave | null {
  const rs = regelVoor(T, t)
  if (!rs.length) return null
  const r = kies(rs, rng)
  const v = volgers(T, r)!
  const u = r.uitzonderingen.find((x) => x.tanden.includes(t.id))!
  const k = T.kolom.get(r.kolom!)!
  // verwarringspartners en dezelfde groep eerst
  const rang = (c: Cel) => (t.verwar.includes(c.tand) ? 0 : T.tand.get(c.tand)!.groep === t.groep ? 1 : 2)
  const lijst = shuffle(v.cellen, rng).sort((a, b) => rang(a) - rang(b)).slice(0, 4)
  const fout: Optie[] = lijst.map((c) => {
    const a = T.tand.get(c.tand)!
    return { id: a.id, tekst: tandLabel(a), juist: false, waarom: `De ${tandLabel(a)} volgt de regel: ${lc(zin(k, c.waarde))} (${c.bron})` }
  })
  return {
    kaart: `mo:stel:${t.id}`, soort: 'regels', hoofdstuk: hoofdstukVanTand(t), titel: STEL_LABEL.regel,
    vraag: `Algemene regel: "${r.regel}". Bij welke tand geldt deze regel NIET?`,
    opties: maakOpties({ id: t.id, tekst: tandLabel(t), juist: true }, fout, rng),
    uitleg: `Uitzondering: ${u.tekst}.`,
    bron: r.bron, tanden: [t.id, ...fout.map((f) => f.id)], teControleren: tc(t, ...lijst),
  }
}

/** Welke varianten kunnen voor deze tand een geldige vraag geven (deterministisch, voor filters en kaarten). */
export function variantenVoor(T: Tabel, t: Tand): StelVariant[] {
  const uit: StelVariant[] = []
  const eigen = T.cellenVan(t.id)
  if (eigen.some((c) => T.afleiders(t, c.kolom).length >= 3)) uit.push('welke')
  const metFout = eigen.filter((c) => !NIET_EXCLUSIEF.has(c.kolom) && T.afleiders(t, c.kolom).length)
  if (metFout.length && eigen.filter((c) => !NIET_EXCLUSIEF.has(c.kolom)).length >= 4) uit.push('niet')
  const lijst = t.kaak === 'boven' ? CUSPIDES_BOVEN : CUSPIDES_ONDER
  if ((t.groep === 'molaar' || t.groep === 'melkmolaar') && ['hoogsteCuspide', 'grootsteCuspide'].some((k) => lijst.includes(T.get(t.id, k)?.waarde ?? ''))) uit.push('cuspide')
  if (eigen.filter((c) => !NIET_EXCLUSIEF.has(c.kolom)).length >= 2) uit.push('twee')
  if (pmKolommen(T, t).length) uit.push('pm')
  if (regelVoor(T, t).length) uit.push('regel')
  return uit
}

/** Een stelling-/uitzonderingsvraag over tand `t` (variant willekeurig of opgegeven). */
export function maakStelling(T: Tabel, t: Tand, rng: Rng, varianten?: readonly StelVariant[]): Opgave | null {
  const kan = variantenVoor(T, t).filter((v) => !varianten || varianten.includes(v))
  for (const v of shuffle(kan, rng)) {
    let o: Opgave | null
    if (v === 'welke') {
      const ks = shuffle(T.cellenVan(t.id).filter((c) => T.afleiders(t, c.kolom).length >= 3), rng)
      // uitzonderingen eerst kiezen in de helft van de gevallen (die vraagt de prof graag)
      const u = ks.find((c) => c.uitzondering)
      o = welke(T, t, (u && rng() < 0.5 ? u : ks[0]).kolom, rng)
    } else if (v === 'niet') o = niet(T, t, rng)
    else if (v === 'cuspide') o = cuspide(T, t, rng)
    else if (v === 'twee') o = twee(T, t, rng)
    else if (v === 'pm') o = pm(T, t, rng)
    else o = regel(T, t, rng)
    if (o) return o
  }
  return null
}

