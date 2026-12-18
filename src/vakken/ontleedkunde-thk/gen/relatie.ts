// Relatievragen, automatisch uit de drietallen, in beide richtingen:
//   v (vooruit)  : subject gegeven, vraag naar het object  ("Door welke opening loopt de n. maxillaris?")
//   a (achteruit): object gegeven, vraag naar het subject  ("Wat loopt door het foramen rotundum?")
// Vormen: open (typen, synoniemen, "bijna juist"), meerkeuze (afleiders van dezelfde soort), juist/fout (echt of vervalst
// drietal, liefst met een verwarringspaar) en meervoudig juist/fout (elke optie apart). Een vervalst drietal of een
// afleider is altijd gecontroleerd met kanWaarZijn (waarheid.ts): nooit toevallig waar.
import { shuffle, type Optie, type Rng, type Vraag } from '../../../lib/questions'
import { isEntiteitId, namenVan, type Databank, type Entiteit, type Feit, type Regio, type Relatie, type SoortEntiteit } from '../databank'
import { sectieVanBron } from '../inhoud'
import { feitenNaar, feitenVan, heeftKennis, kanWaarZijn, normTekst, objSleutel, type Index } from '../waarheid'

export const BASIS = '/thk-ontleed'
export type Richting = 'v' | 'a'
export type RelVorm = 'open' | 'mc' | 'jf' | 'multi'
export const VORM_LABEL: Record<RelVorm, string> = { open: 'Open', mc: 'Meerkeuze', jf: 'Juist/fout', multi: 'Meervoudig juist/fout' }

/** Een kaart = één ding om te onthouden: alle antwoorden op één vraag (subject+relatie of object+relatie). */
export type RelKaart = {
  id: string
  richting: Richting
  relatie: Relatie
  /** het gegeven: subject-id (v) of object (id of tekst, a) */
  gegeven: string
  /** de juiste antwoorden: object-id's/teksten (v) of subject-id's (a) */
  antwoorden: string[]
  feiten: Feit[]
  hoofdstuk: string
  regio: Regio
  teControleren: boolean
}

const SOORT_ZENUW = ['motorisch', 'sensorisch', 'gemengd'] as const
const HET = new Set(['foramen', 'os', 'ganglion', 'ligamentum', 'septum', 'tuberculum', 'cavum', 'corpus', 'caput', 'sacrum', 'sternum', 'cranium', 'neurocranium', 'viscerocranium', 'pericard', 'pericardium', 'hart', 'diafragma', 'dorsum', 'acromion', 'olecranon', 'ilium', 'ischium', 'palatum', 'centrum', 'tegmen', 'manubrium', 'calvarium', 'velum', 'labrum', 'cavum', 'ostium', 'infundibulum', 'cribrum', 'segment', 'ruggenmerg', 'oog', 'oor', 'aangezicht', 'gelaat', 'tandvlees', 'gehemelte', 'verhemelte', 'hyoïd', 'hyoid'])

/** "de m. masseter", "het foramen ovale"; tekst zonder lidwoord als het geen naam is. */
export function de(naam: string, metHoofdletter = false): string {
  const eerste = normTekst(naam).split(' ')[0] ?? ''
  const lw = HET.has(eerste) ? 'het' : 'de'
  const t = `${lw} ${naam}`
  return metHoofdletter ? t[0].toUpperCase() + t.slice(1) : t
}
const hoofd = (t: string) => t[0].toUpperCase() + t.slice(1)

const MV_WOORD = /^(aa|vv|nn|mm|rr|ligg|foramina|ossa|cellulae|spinae|incisurae|foveae|lineae|processus transversi|vertebrae|costae|tubercula|condyli|cornua|alae|conchae|sinus paranasales|dentes|plicae|fissurae|canales|sulci|cristae|rami|venae|arteriae|nervi|musculi|ductuli|glandulae|radices|lamellae|partes|ventres|takken|spieren|zenuwen|botten|wervels|ribben|tanden|kiezen|halswervels|borstwervels|lendenwervels)\b/
/** Is deze naam een meervoud (aa., nn., foramina, incisurae …)? */
export function isMeervoud(naam: string): boolean {
  const n = normTekst(naam)
  return MV_WOORD.test(n) || /^[a-z]+ae\b/.test(n.split(' ')[0] ?? '')
}
/** werkwoord in enkelvoud of meervoud */
const ww = (mv: boolean, ev: string, meer: string) => (mv ? meer : ev)
const isTekst = (x: string) => !isEntiteitId(x)

export function tekstVan(db: Databank, x: string) {
  return isEntiteitId(x) ? db.entiteiten.get(x)?.naam ?? x : x
}
/** Naam met lidwoord voor een entiteit; tekst blijft tekst. */
const lid = (db: Databank, x: string, hoofdletter = false) => (isEntiteitId(x) ? de(tekstVan(db, x), hoofdletter) : hoofdletter ? hoofd(x) : x)

const soortWoord = (s?: SoortEntiteit) =>
  s === 'arterie' ? 'arterie' : s === 'vene' ? 'vene' : s === 'zenuw' ? 'zenuw' : s === 'spier' ? 'spier' : s === 'bot' ? 'bot' : s === 'opening' ? 'opening' : 'structuur'

/** De vraagzin per relatie en richting. */
export function vraagZin(ix: Index, k: Pick<RelKaart, 'richting' | 'relatie' | 'gegeven' | 'antwoorden'>): string {
  const db = ix.db
  const g = lid(db, k.gegeven)
  const soortAntw = isEntiteitId(k.antwoorden[0] ?? '') ? db.entiteiten.get(k.antwoorden[0])?.soort : undefined
  const meer = k.antwoorden.length > 1
  if (k.richting === 'v')
    switch (k.relatie) {
      case 'loopt_door': return `Door welke opening ${isMeervoud(tekstVan(db, k.gegeven)) ? 'lopen' : 'loopt'} ${g}?`
      case 'innerveert': return `Wat ${isMeervoud(tekstVan(db, k.gegeven)) ? 'innerveren' : 'innerveert'} ${g}?`
      case 'gevoel_van': return `Waarvoor ${isMeervoud(tekstVan(db, k.gegeven)) ? 'geven' : 'geeft'} ${g} gevoel (sensibele innervatie)?`
      case 'tak_van': return `Van welke ${soortWoord(db.entiteiten.get(k.gegeven)?.soort)} ${isMeervoud(tekstVan(db, k.gegeven)) ? 'zijn' : 'is'} ${g} een tak?`
      case 'origo': return `Wat is de origo van ${g}?`
      case 'insertie': return `Wat is de insertie van ${g}?`
      case 'functie': return `Wat is ${meer ? 'een' : 'de'} functie van ${g}?`
      case 'soort_zenuw': return `Is ${g} motorisch, sensorisch of gemengd?`
      case 'mondt_uit_in': return `Waarin mondt ${g} uit?`
      case 'ligt_op_niveau': return soortAntw === 'wervel' ? `Ter hoogte van welke wervel ${ww(isMeervoud(tekstVan(db, k.gegeven)), 'ligt', 'liggen')} ${g}?` : `Wat is de ligging van ${g}?`
      case 'deel_van': return isMeervoud(tekstVan(db, k.gegeven)) ? `Waarvan zijn ${g} een onderdeel?` : `Waarvan is ${g} een onderdeel?`
      case 'articuleert_met': return `Met welk bot articuleert ${g}?`
    }
  if (isTekst(k.gegeven))
    switch (k.relatie) {
      case 'origo': return `Welke spier heeft als origo: ${k.gegeven}?`
      case 'insertie': return `Welke spier heeft als insertie: ${k.gegeven}?`
      case 'gevoel_van': return `Welke zenuw geeft gevoel van: ${k.gegeven}?`
      case 'innerveert': return `Welke zenuw innerveert: ${k.gegeven}?`
      case 'ligt_op_niveau': return `Wat heeft als ligging: ${k.gegeven}?`
      case 'mondt_uit_in': return `Wat mondt uit in: ${k.gegeven}?`
      default: break
    }
  switch (k.relatie) {
    case 'loopt_door': return `Wat loopt door ${g}?`
    case 'innerveert': return `Welke zenuw innerveert ${g}?`
    case 'gevoel_van': return `Welke zenuw geeft gevoel van ${g}?`
    case 'tak_van': return `Noem een tak van ${g}.`
    case 'origo': return `Welke spier ontspringt aan ${g}?`
    case 'insertie': return `Welke spier hecht aan op ${g}?`
    case 'functie': return `Welke spier zorgt voor: ${k.gegeven}?`
    case 'soort_zenuw': return `Welke zenuw is ${k.gegeven}?`
    case 'mondt_uit_in': return `Wat mondt uit in ${g}?`
    case 'ligt_op_niveau': return `Wat ligt ter hoogte van ${g}?`
    case 'deel_van': return `Noem een onderdeel van ${g}${soortAntw === 'opening' ? ' (een opening)' : ''}.`
    case 'articuleert_met': return `Welk bot articuleert met ${g}?`
  }
}

/** Een stelling "subject relatie object" in gewone taal. */
export function stellingZin(ix: Index, s: string, r: Relatie, o: string): string {
  const db = ix.db
  const S = lid(db, s, true)
  const O = lid(db, o)
  const mv = isMeervoud(tekstVan(db, s))
  const t = isTekst(o)
  switch (r) {
    case 'loopt_door': return `${S} ${ww(mv, 'loopt', 'lopen')} door ${O}.`
    case 'innerveert': return t ? `${S} ${ww(mv, 'innerveert', 'innerveren')}: ${o}.` : `${S} ${ww(mv, 'innerveert', 'innerveren')} ${O}.`
    case 'gevoel_van': return `${S} ${ww(mv, 'geeft', 'geven')} gevoel van ${t ? o : O}.`
    case 'tak_van': return `${S} ${ww(mv, 'is een tak', 'zijn takken')} van ${O}.`
    case 'origo': return t ? `Origo van ${lid(db, s)}: ${o}.` : `${S} ${ww(mv, 'ontspringt', 'ontspringen')} aan ${O}.`
    case 'insertie': return t ? `Insertie van ${lid(db, s)}: ${o}.` : `${S} ${ww(mv, 'hecht', 'hechten')} aan op ${O}.`
    case 'functie': return `Een functie van ${lid(db, s)} is: ${o}.`
    case 'soort_zenuw': return `${S} ${ww(mv, 'is', 'zijn')} ${o}.`
    case 'mondt_uit_in': return `${S} ${ww(mv, 'mondt', 'monden')} uit in ${t ? o : O}.`
    case 'ligt_op_niveau': return t ? `Ligging van ${lid(db, s)}: ${o}.` : `${S} ${ww(mv, 'ligt', 'liggen')} ter hoogte van ${O}.`
    case 'deel_van': return `${S} ${ww(mv, 'is een onderdeel', 'zijn onderdelen')} van ${O}.`
    case 'articuleert_met': return `${S} ${ww(mv, 'articuleert', 'articuleren')} met ${O}.`
  }
}

const sleutelTekst = (o: string) => (isEntiteitId(o) ? o : normTekst(o).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60))

const ACHTERUIT: Set<Relatie> = new Set(['loopt_door', 'innerveert', 'tak_van', 'origo', 'insertie', 'mondt_uit_in', 'deel_van', 'gevoel_van', 'functie', 'ligt_op_niveau'])

/** Alle relatiekaarten uit de databank (stabiele id's: ok:rel:<v|a>:<gegeven>:<relatie>). */
export function bouwRelatieKaarten(ix: Index): RelKaart[] {
  const db = ix.db
  const uit: RelKaart[] = []
  const meetelt = (id: string) => !db.entiteiten.get(id)?.buitenExamen
  for (const [r, perSubject] of ix.vooruit)
    for (const [s, feiten] of perSubject) {
      if (!meetelt(s)) continue
      const f = feiten.filter((x) => !isEntiteitId(x.object) || meetelt(x.object))
      if (!f.length) continue
      const e = db.entiteiten.get(s)!
      uit.push({ id: `ok:rel:v:${s}:${r}`, richting: 'v', relatie: r, gegeven: s, antwoorden: f.map((x) => x.object), feiten: f, hoofdstuk: f[0].id.slice(0, 2), regio: e.regio, teControleren: f.some((x) => x.teControleren) })
    }
  for (const [r, perObject] of ix.achteruit) {
    if (!ACHTERUIT.has(r)) continue
    for (const [, feiten] of perObject) {
      const o = feiten[0].object
      if (isEntiteitId(o) && !meetelt(o)) continue
      const f = feiten.filter((x) => meetelt(x.subject))
      if (!f.length) continue
      // een object dat zelf tekst is: alleen als meer dan één woord (geen losse "protrusie" zonder context) en niet bij soort_zenuw
      if (!isEntiteitId(o) && normTekst(o).length < 6) continue
      const regio = isEntiteitId(o) ? db.entiteiten.get(o)!.regio : db.entiteiten.get(f[0].subject)!.regio
      uit.push({ id: `ok:rel:a:${sleutelTekst(o)}:${r}`, richting: 'a', relatie: r, gegeven: o, antwoorden: [...new Set(f.map((x) => x.subject))], feiten: f, hoofdstuk: f[0].id.slice(0, 2), regio, teControleren: f.some((x) => x.teControleren) })
    }
  }
  return uit
}

// ---------- kandidaat-afleiders ----------

const TEKST_FEIT = new WeakMap<Databank, Map<string, Feit>>()
/** tekst-object → het eerste feit met die tekst (voor regio en hoofdstuk van een tekst-afleider) */
function tekstFeiten(db: Databank) {
  let m = TEKST_FEIT.get(db)
  if (!m) {
    m = new Map()
    for (const f of db.feiten) if (!isEntiteitId(f.object) && !m.has(f.object)) m.set(f.object, f)
    TEKST_FEIT.set(db, m)
  }
  return m
}

/** Wat zou fout zijn als antwoord op deze kaart? (nooit iets dat waar kan zijn) */
function isZekerFout(ix: Index, k: RelKaart, x: string): boolean {
  if (k.antwoorden.includes(x)) return false
  if (k.richting === 'v') return heeftKennis(ix, k.gegeven, k.relatie) && !kanWaarZijn(ix, k.gegeven, k.relatie, x)
  // achteruit: x is een kandidaat-subject; over x moet de databank iets weten voor deze relatie
  return heeftKennis(ix, x, k.relatie) && !kanWaarZijn(ix, x, k.relatie, k.gegeven)
}

/** Kandidaten van dezelfde soort als de juiste antwoorden, gesorteerd: verwarringspartners, zelfde regio+hoofdstuk, zelfde regio, rest. */
export function afleiders(ix: Index, k: RelKaart, n: number, rng: Rng): string[] {
  const db = ix.db
  const eerste = k.antwoorden[0]
  let pool: string[]
  if (isEntiteitId(eerste)) {
    const soort = db.entiteiten.get(eerste)?.soort
    // alleen entiteiten die in dezelfde relatie aan dezelfde kant voorkomen (een echte opening, een echte zenuw …)
    const kant = new Set(k.richting === 'v' ? [...(ix.achteruit.get(k.relatie)?.keys() ?? [])] : [...(ix.vooruit.get(k.relatie)?.keys() ?? [])])
    pool = [...db.entiteiten.values()].filter((e) => e.soort === soort && kant.has(e.id) && !e.buitenExamen).map((e) => e.id)
  } else {
    // tekst: andere teksten van dezelfde relatie
    pool = [...new Set(db.feiten.filter((f) => f.relatie === k.relatie && !isEntiteitId(f.object)).map((f) => f.object))]
    if (k.relatie === 'soort_zenuw') pool = [...SOORT_ZENUW]
  }
  const verwar = new Set(db.verwarringen.flatMap((v) => (k.antwoorden.includes(v.a) ? [v.b] : k.antwoorden.includes(v.b) ? [v.a] : [])))
  const eersteFeit = tekstFeiten(db)
  const regioVan = (x: string) => (isEntiteitId(x) ? db.entiteiten.get(x)?.regio : db.entiteiten.get(eersteFeit.get(x)?.subject ?? '')?.regio)
  const hoofdstukVan = (x: string) => (isEntiteitId(x) ? db.entiteiten.get(x)?.hoofdstuk : eersteFeit.get(x)?.id.slice(0, 2))
  const lagen = [
    pool.filter((x) => verwar.has(x)),
    pool.filter((x) => regioVan(x) === k.regio && hoofdstukVan(x) === k.hoofdstuk),
    pool.filter((x) => regioVan(x) === k.regio),
    pool,
  ]
  const uit: string[] = []
  const getest = new Set<string>()
  const namen = new Set(k.antwoorden.map((a) => normTekst(tekstVan(db, a))))
  for (const laag of lagen)
    for (const x of shuffle(laag, rng)) {
      if (uit.length >= n) break
      if (getest.has(x)) continue
      getest.add(x)
      const naam = normTekst(tekstVan(db, x))
      if (namen.has(naam) || !isZekerFout(ix, k, x)) continue
      uit.push(x)
      namen.add(naam)
    }
  return uit
}

// ---------- de vraag zelf ----------

const optie = (db: Databank, x: string): Optie => ({ id: x, tekst: tekstVan(db, x) })
const lijst = (db: Databank, xs: string[]) => xs.map((x) => tekstVan(db, x)).join('; ')

/** Uitleg: alle feiten van de kaart, met hun Let op. */
function uitlegVan(ix: Index, k: RelKaart) {
  const zinnen = k.feiten.map((f) => stellingZin(ix, f.subject, f.relatie, f.object))
  return zinnen.join(' ')
}
const letOps = (k: RelKaart) => [...new Set(k.feiten.map((f) => f.letOp).filter((x): x is string => !!x))]
const bronVan = (k: RelKaart) => [...new Set(k.feiten.map((f) => f.bron))].join(' · ')
const twijfel = (k: RelKaart) => (k.teControleren ? k.feiten.map((f) => f.twijfel).filter(Boolean).join(' ') || 'Een van de feiten is nog niet zeker.' : undefined)

/** Welke vormen kunnen voor deze kaart? */
export function vormenVoor(ix: Index, k: RelKaart): RelVorm[] {
  const v: RelVorm[] = []
  const tekstAntwoord = !isEntiteitId(k.antwoorden[0])
  // open: een naam typen; niet als het antwoord een lange tekst is (functie, origo in woorden) of een te lange lijst
  if (!tekstAntwoord && k.antwoorden.length <= 4 && !(k.richting === 'a' && k.relatie === 'functie')) v.push('open')
  if (k.relatie === 'soort_zenuw') {
    const s = k.antwoorden.filter((a) => (SOORT_ZENUW as readonly string[]).includes(normTekst(a)))
    if (s.length === 1) v.push('mc', 'jf')
    return v
  }
  if (afleiders(ix, k, 1, () => 0.5).length >= 1) v.push('jf')
  if (afleiders(ix, k, 3, () => 0.5).length >= 3) v.push('mc')
  if (k.antwoorden.length >= 2 && afleiders(ix, k, 2, () => 0.5).length >= 2) v.push('multi')
  return v
}

const juistFout = [{ id: 'J', tekst: 'Juist' }, { id: 'F', tekst: 'Fout' }]

export function maakRelatieVraag(ix: Index, k: RelKaart, vorm: RelVorm, rng: Rng): Vraag | null {
  const db = ix.db
  const sectie = sectieVanBron(k.feiten[0].bron)
  const basis = {
    kaartId: k.id, type: 'thk' as const, hoofdstuk: k.hoofdstuk, prof: k.regio, soort: k.relatie as never,
    structuurId: isEntiteitId(k.gegeven) ? k.gegeven : undefined,
    bron: bronVan(k), letOp: letOps(k), uitleg: uitlegVan(ix, k), teControleren: twijfel(k),
    lees: sectie ? { sectie, basis: BASIS } : undefined, hoofdstukLabel: k.hoofdstuk,
  }
  const vraag = vraagZin(ix, k)
  const juisteTekst = lijst(db, k.antwoorden)
  if (vorm === 'open') {
    const geaccepteerd = k.antwoorden.flatMap((a) => (isEntiteitId(a) ? namenVan(db.entiteiten.get(a) as Entiteit) : [a]))
    return { ...basis, vorm: 'typ', typeLabel: 'Open', prompt: vraag, sub: k.antwoorden.length > 1 ? 'Eén juist antwoord volstaat.' : undefined, geaccepteerd, antwoordTekst: juisteTekst }
  }
  if (vorm === 'mc') {
    let juist: string
    let fout: string[]
    if (k.relatie === 'soort_zenuw') {
      juist = k.antwoorden.map(normTekst).find((a) => (SOORT_ZENUW as readonly string[]).includes(a))!
      fout = SOORT_ZENUW.filter((x) => x !== juist)
    } else {
      juist = shuffle(k.antwoorden, rng)[0]
      fout = afleiders(ix, k, 3, rng)
      if (fout.length < 3) return null
    }
    const opties = shuffle([optie(db, juist), ...fout.map((x) => optie(db, x))], rng)
    const ook = k.antwoorden.filter((a) => a !== juist)
    return { ...basis, vorm: 'mc', typeLabel: 'Meerkeuze', prompt: vraag, opties, juisteIds: [juist], antwoordTekst: tekstVan(db, juist) + (ook.length ? ` (ook juist, maar niet bij de opties: ${lijst(db, ook)})` : ''), mcN: opties.length }
  }
  if (vorm === 'jf') {
    const st = jfStelling(ix, k, rng)
    if (!st) return null
    const zin = stellingZin(ix, st.s, k.relatie, st.o)
    return {
      ...basis, vorm: 'mc', typeLabel: 'Juist/fout', prompt: zin, sub: 'Juist of fout?', opties: juistFout, juisteIds: [st.waar ? 'J' : 'F'], mcN: 2,
      antwoordTekst: st.waar ? 'Juist' : `Fout. ${vraag} → ${juisteTekst}`,
    }
  }
  // meervoudig juist/fout: 4 opties, 1–3 juist, elke optie apart beoordelen (zoals op het examen)
  const nJuist = Math.min(k.antwoorden.length, 1 + Math.floor(rng() * 3))
  const juiste = shuffle(k.antwoorden, rng).slice(0, nJuist)
  const fout = afleiders(ix, k, 4 - nJuist, rng)
  if (fout.length + juiste.length < 3 || !fout.length) return null
  const rijen = shuffle([...juiste.map((x) => ({ x, j: true })), ...fout.map((x) => ({ x, j: false }))], rng)
  return {
    ...basis, vorm: 'matrix', typeLabel: 'Meervoudig juist/fout', prompt: vraag, sub: 'Beoordeel elke optie apart: juist of fout?',
    matrix: rijen.map((r) => ({ label: tekstVan(db, r.x), opties: ['Juist', 'Fout'], juist: r.j ? 'Juist' : 'Fout' })),
    antwoordTekst: `Juist: ${lijst(db, k.antwoorden)}`,
  }
}

/** De stelling voor een juist/fout-vraag: een echt drietal of een vervalst (dat zeker fout is). */
export function jfStelling(ix: Index, k: RelKaart, rng: Rng): { s: string; o: string; waar: boolean } | null {
  const f = shuffle(k.feiten, rng)[0]
  if (k.relatie === 'soort_zenuw') {
    // alleen een zuiver motorische of sensorische zenuw vervalsen (motorisch ↔ sensorisch); gemengd blijft echt
    const w = normTekst(f.object)
    if (rng() < 0.5 && k.antwoorden.length === 1 && (w === 'motorisch' || w === 'sensorisch')) {
      const o = w === 'motorisch' ? 'sensorisch' : 'motorisch'
      return { s: f.subject, o, waar: isEchtWaar(ix, k, f.subject, o) }
    }
    return { s: f.subject, o: f.object, waar: true }
  }
  if (rng() < 0.5) return { s: f.subject, o: f.object, waar: true }
  const vals = afleiders(ix, k, 1, rng)[0]
  if (!vals) return { s: f.subject, o: f.object, waar: true }
  return k.richting === 'v' ? { s: k.gegeven, o: vals, waar: false } : { s: vals, o: f.object, waar: false }
}

/** Waarheid van een stelling die uit de kaart komt: letterlijk in de databank. */
function isEchtWaar(ix: Index, k: RelKaart, s: string, o: string): boolean {
  return feitenVan(ix, s, k.relatie).some((f) => objSleutel(f.object) === objSleutel(o))
}

export { feitenNaar }
