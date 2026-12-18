// Pure logica van vier trainers (Foramenkaart, Innervatie sorteren, Spierlogica, Wervel- en botdetective).
// Alle waarheid komt uit de databank (DB/IX); afleiders worden gecontroleerd met kanWaarZijn (waarheid.ts),
// zodat een "foute" optie nooit toevallig ook waar kan zijn.
import { shuffle, type Rng } from '../../../lib/questions'
import { DB, isEntiteitId, type Entiteit, type Regio, type Relatie } from '../databank'
import { FLASHCARDS, IX, type Flashcard } from '../kaarten'
import { feitenNaar, feitenVan, kanWaarZijn, normTekst } from '../waarheid'

const naam = (id: string) => DB.entiteiten.get(id)?.naam ?? id
const ent = (id: string) => DB.entiteiten.get(id)
const boven = (id: string) => IX.boven.get(id) ?? new Set<string>()
const onder = (id: string) => IX.onder.get(id) ?? new Set<string>()
/** id + voorouders + afstammelingen */
const familie = (id: string) => new Set([id, ...boven(id), ...onder(id)])

/** Wat de trainers loggen: een kaartspec zonder FSRS (ok:tr:<trainer>:<sleutel>). */
export type TrainerSpec = { id: string; type: 'thk'; hoofdstuk: string; prof: Regio; soort: Relatie | string }
export const trainerSpec = (trainer: string, sleutel: string, hoofdstuk: string, regio: Regio, soort: string): TrainerSpec =>
  ({ id: `ok:tr:${trainer}:${sleutel}`, type: 'thk', hoofdstuk, prof: regio, soort })

// =====================================================================================================
// 1. Foramenkaart
// Er is geen gelabelde foto van de schedelbasis met coördinaten (de dia's tonen telkens 1–2 openingen), dus is de kaart
// een eigen schematische tekening (ui in paginas/Foramina.tsx). Hier staan alleen de openingen per aanzicht, met hun
// plaats in de tekening (viewBox 400 × 460; links en rechts), en de inhoud uit de databank (loopt_door).
// =====================================================================================================
export type Aanzicht = 'binnen' | 'onder'
export type Vlek = { x: number; y: number; rx: number; ry: number; rot?: number }
export type Gat = { id: string; vlekken: Vlek[] }

const paar = (x: number, y: number, rx: number, ry = rx, rot = 0): Vlek[] => [{ x: 200 - x, y, rx, ry, rot: -rot }, { x: 200 + x, y, rx, ry, rot }]
const midden = (y: number, rx: number, ry = rx): Vlek[] => [{ x: 200, y, rx, ry }]

export const GATEN: Record<Aanzicht, Gat[]> = {
  binnen: [
    { id: 'op-lamina-cribrosa', vlekken: [{ x: 188, y: 85, rx: 6, ry: 24 }, { x: 212, y: 85, rx: 6, ry: 24 }] },
    { id: 'op-canalis-opticus', vlekken: paar(26, 150, 6) },
    { id: 'op-fissura-orbitalis-superior', vlekken: paar(58, 165, 20, 5, 25) },
    { id: 'op-foramen-rotundum', vlekken: paar(52, 190, 5) },
    { id: 'op-foramen-ovale', vlekken: paar(58, 212, 9, 5, 30) },
    { id: 'op-foramen-venosum', vlekken: paar(44, 207, 3) },
    { id: 'op-foramen-spinosum', vlekken: paar(76, 226, 4) },
    { id: 'op-foramen-lacerum', vlekken: paar(26, 228, 7, 5) },
    { id: 'op-canalis-caroticus', vlekken: paar(38, 240, 6) },
    { id: 'op-meatus-acusticus-internus', vlekken: paar(78, 278, 7, 5, -20) },
    { id: 'op-foramen-jugulare', vlekken: paar(60, 312, 11, 7, -35) },
    { id: 'op-canalis-hypoglossi', vlekken: paar(36, 332, 5) },
    { id: 'op-foramen-magnum', vlekken: midden(360, 30, 36) },
    { id: 'op-canalis-condylaris', vlekken: paar(52, 350, 4) },
    { id: 'op-foramen-mastoideum', vlekken: paar(118, 340, 4) },
  ],
  onder: [
    { id: 'op-foramen-incisivum', vlekken: midden(52, 6) },
    { id: 'op-foramen-palatinum-majus', vlekken: paar(36, 120, 6, 5) },
    { id: 'op-foramina-palatina-minora', vlekken: paar(34, 138, 3) },
    { id: 'op-foramen-ovale', vlekken: paar(56, 205, 9, 5, 30) },
    { id: 'op-foramen-spinosum', vlekken: paar(72, 222, 4) },
    { id: 'op-foramen-lacerum', vlekken: paar(26, 222, 7, 5) },
    { id: 'op-canalis-caroticus', vlekken: paar(52, 250, 7) },
    { id: 'op-fissura-petrotympanica', vlekken: paar(98, 232, 12, 3, 20) },
    { id: 'op-foramen-jugulare', vlekken: paar(66, 272, 10, 7, -20) },
    { id: 'op-foramen-stylomastoideum', vlekken: paar(102, 282, 5) },
    { id: 'op-canalis-hypoglossi', vlekken: paar(40, 300, 5) },
    { id: 'op-foramen-magnum', vlekken: midden(332, 28, 34) },
    { id: 'op-canalis-condylaris', vlekken: paar(56, 334, 4) },
    { id: 'op-foramen-mastoideum', vlekken: paar(126, 312, 4) },
  ],
}
export const AANZICHT_LABEL: Record<Aanzicht, string> = { binnen: 'Binnenaanzicht (schedelgroeven)', onder: 'Onderaanzicht (buitenkant schedelbasis)' }

/** Wat loopt er letterlijk door deze opening (of door een onderdeel ervan, bv. pars nervosa van het foramen jugulare)? */
export function inhoudVan(opening: string): string[] {
  const uit = new Set<string>()
  for (const o of [opening, ...onder(opening)]) for (const f of feitenNaar(IX, o, 'loopt_door')) if (isEntiteitId(f.subject)) uit.add(f.subject)
  return [...uit]
}
/** Door welke openingen van dit aanzicht loopt deze structuur letterlijk? */
export function openingenVan(subject: string, aanzicht: Aanzicht): string[] {
  return GATEN[aanzicht].map((g) => g.id).filter((g) => inhoudVan(g).includes(subject))
}
/** De openingen van een aanzicht die in de databank bestaan en inhoud hebben. */
export const gatenMetInhoud = (a: Aanzicht) => GATEN[a].filter((g) => DB.entiteiten.has(g.id) && inhoudVan(g.id).length > 0)

export type InhoudOpgave = { opening: string; juist: string; opties: string[]; alleJuiste: string[] }
/** "Wat loopt hierdoor?": één juiste inhoud + 3 afleiders die door een andere opening van de kaart lopen en hier zeker niet. */
export function inhoudOpgave(aanzicht: Aanzicht, rng: Rng, opening?: string): InhoudOpgave | null {
  const gaten = gatenMetInhoud(aanzicht)
  const g = opening ? gaten.find((x) => x.id === opening) : shuffle(gaten, rng)[0]
  if (!g) return null
  const alleJuiste = inhoudVan(g.id)
  const juist = shuffle(alleJuiste, rng)[0]
  const kand = shuffle([...new Set(gaten.flatMap((x) => inhoudVan(x.id)))], rng)
    .filter((s) => !alleJuiste.includes(s) && !kanWaarZijn(IX, s, 'loopt_door', g.id) && normTekst(naam(s)) !== normTekst(naam(juist)))
  const fout: string[] = []
  for (const s of kand) if (fout.length < 3 && !fout.some((x) => normTekst(naam(x)) === normTekst(naam(s)))) fout.push(s)
  if (fout.length < 3) return null
  return { opening: g.id, juist, opties: shuffle([juist, ...fout], rng), alleJuiste }
}

export type KlikOpgave = { subject: string; juiste: string[] }
/** "Waar loopt dit door?": een zenuw of vat; elke opening van de kaart waar het letterlijk door loopt is juist. */
export function klikOpgave(aanzicht: Aanzicht, rng: Rng): KlikOpgave | null {
  const subjects = [...new Set(gatenMetInhoud(aanzicht).flatMap((g) => inhoudVan(g.id)))]
  const s = shuffle(subjects, rng)[0]
  return s ? { subject: s, juiste: openingenVan(s, aanzicht) } : null
}

// =====================================================================================================
// 2. Innervatie sorteren
// =====================================================================================================
export type Bakje = { id: string; label: string; zenuwen: string[] }
export const BAKJES: Bakje[] = [
  { id: 'v3', label: 'n. mandibularis (V3)', zenuwen: ['n-mandibularis'] },
  { id: 'vii', label: 'n. facialis (VII)', zenuwen: ['n-facialis'] },
  { id: 'xi', label: 'n. accessorius (XI)', zenuwen: ['n-accessorius'] },
  { id: 'xii', label: 'n. hypoglossus (XII)', zenuwen: ['n-hypoglossus'] },
  { id: 'c1', label: 'C1 / ansa cervicalis', zenuwen: ['n-c1', 'n-ansa-cervicalis'] },
  { id: 'pc', label: 'plexus cervicalis', zenuwen: ['n-plexus-cervicalis'] },
  { id: 'pb', label: 'plexus brachialis', zenuwen: ['n-plexus-brachialis'] },
  { id: 'pl', label: 'plexus lumbosacralis', zenuwen: ['n-plexus-lumbosacralis', 'n-plexus-lumbalis', 'n-plexus-sacralis'] },
]

/** In welke bakjes valt deze zenuw (zichzelf of een voorouder)? C1/ansa gaat voor op plexus cervicalis (de ansa is er een tak van). */
export function bakjesVanZenuw(zenuw: string): string[] {
  const lijn = new Set([zenuw, ...boven(zenuw)])
  const uit = BAKJES.filter((b) => b.zenuwen.some((z) => lijn.has(z))).map((b) => b.id)
  return uit.includes('c1') ? uit.filter((b) => b !== 'pc') : uit
}

export type SorteerKaartje = { spier: string; bakje: string; zenuwen: string[]; hoofdstuk: string; regio: Regio }
/** Alle spieren die in precies één bakje vallen (over al hun innervatiefeiten). */
export const SORTEER: SorteerKaartje[] = (() => {
  const perSpier = new Map<string, { zenuwen: Set<string>; bakjes: Set<string>; hoofdstuk: string }>()
  for (const f of DB.feiten) {
    if (f.relatie !== 'innerveert' || !isEntiteitId(f.object) || ent(f.object)?.soort !== 'spier' || ent(f.object)?.buitenExamen) continue
    const r = perSpier.get(f.object) ?? { zenuwen: new Set(), bakjes: new Set(), hoofdstuk: f.id.slice(0, 2) }
    r.zenuwen.add(f.subject)
    const b = bakjesVanZenuw(f.subject)
    if (!b.length) r.bakjes.add('?') // een zenuw buiten de bakjes (bv. n. oculomotorius): spier doet niet mee
    for (const x of b) r.bakjes.add(x)
    perSpier.set(f.object, r)
  }
  return [...perSpier.entries()]
    .filter(([, r]) => r.bakjes.size === 1 && !r.bakjes.has('?'))
    .map(([spier, r]) => ({ spier, bakje: [...r.bakjes][0], zenuwen: [...r.zenuwen], hoofdstuk: r.hoofdstuk, regio: ent(spier)!.regio }))
    .sort((a, b) => naam(a.spier).localeCompare(naam(b.spier)))
})()

/** Een ronde: n kaartjes, zo veel mogelijk verschillende bakjes. */
export function sorteerRonde(n: number, rng: Rng, regio?: Regio): SorteerKaartje[] {
  const pool = shuffle(SORTEER.filter((k) => !regio || k.regio === regio), rng)
  const uit: SorteerKaartje[] = []
  for (const streng of [true, false])
    for (const k of pool) if (uit.length < n && !uit.includes(k) && (!streng || !uit.some((x) => x.bakje === k.bakje))) uit.push(k)
  return shuffle(uit, rng)
}

// =====================================================================================================
// 3. Spierlogica
// =====================================================================================================
const teksten = (s: string, r: Relatie) => feitenVan(IX, s, r).map((f) => (isEntiteitId(f.object) ? naam(f.object) : f.object))

export type FunctieOpgave = { spier: string; origo: string[]; insertie: string[]; juist: string; fout: string[]; alleFuncties: string[]; hoofdstuk: string; regio: Regio }
/** Spieren met origo, insertie en functie (rechtstreeks). */
export const LOGICA_SPIEREN = [...DB.entiteiten.values()].filter(
  (e) => e.soort === 'spier' && !e.buitenExamen && feitenVan(IX, e.id, 'origo').length && feitenVan(IX, e.id, 'insertie').length && feitenVan(IX, e.id, 'functie').length,
)

/** Origo + insertie gegeven: welke functie? Afleiders = functies van andere spieren die voor deze spier niet waar kunnen zijn. */
export function functieOpgave(rng: Rng, spier?: string): FunctieOpgave | null {
  const e: Entiteit | undefined = spier ? ent(spier) : shuffle(LOGICA_SPIEREN, rng)[0]
  if (!e) return null
  const alle = feitenVan(IX, e.id, 'functie').map((f) => f.object)
  const juist = shuffle(alle, rng)[0]
  const kand = shuffle(DB.feiten.filter((f) => f.relatie === 'functie' && f.subject !== e.id && !isEntiteitId(f.object)), rng)
  // eerst functies van spieren uit dezelfde regio, dan de rest
  const h0 = feitenVan(IX, e.id, 'functie')[0].id.slice(0, 2)
  const score = (f: { id: string; subject: string }) => 2 * Number(f.id.startsWith(h0)) + Number(ent(f.subject)?.regio === e.regio)
  kand.sort((a, b) => score(b) - score(a))
  // uitdrukkingen en gevoelens van mimische spieren zijn te vaag om "zeker fout" te zijn
  const mimisch = feitenVan(IX, e.id, 'functie').some((f) => /uitdrukk|gevoel|emotie/i.test(f.object)) || feitenNaar(IX, e.id, 'innerveert').some((f) => f.subject === 'n-facialis')
  const fout: string[] = []
  for (const f of kand) {
    if (fout.length >= 3) break
    const t = f.object
    if (alle.includes(t) || fout.includes(t) || normTekst(t) === normTekst(juist)) continue
    if (kanWaarZijn(IX, e.id, 'functie', t)) continue
    if (mimisch && /uitdrukk|gevoel|emotie|verbaz|verdriet|ontevred|lach|droef|trots|twijfel|bedroef/i.test(t)) continue
    fout.push(t)
  }
  if (fout.length < 3) return null
  return { spier: e.id, origo: teksten(e.id, 'origo'), insertie: teksten(e.id, 'insertie'), juist, fout, alleFuncties: alle, hoofdstuk: h0, regio: e.regio }
}

export const BEWEGINGEN = [
  { id: 'opening', label: 'opening van de mond', rx: /\bopen|mondopening/i },
  { id: 'sluiting', label: 'sluiting van de mond', rx: /sluit/i },
  { id: 'protrusie', label: 'protrusie (onderkaak naar voor)', rx: /protrusie/i },
  { id: 'retrusie', label: 'retrusie (onderkaak naar achter)', rx: /retrusie/i },
  { id: 'lateraal', label: 'laterale beweging (laterotrusie, malen)', rx: /laterotrusie|laterale beweging|zijdelings|maalbeweging/i },
] as const
export type Beweging = (typeof BEWEGINGEN)[number]['id']

/** De kauwspieren: spieren met functiefeiten uit H3. */
export const KAUWSPIEREN = [...new Set(DB.feiten.filter((f) => f.relatie === 'functie' && f.id.startsWith('H3')).map((f) => f.subject))].filter((s) => ent(s)?.soort === 'spier')

/** Doet deze spier (letterlijk) mee aan de beweging? true = ja, false = zeker niet (ook geen deel of stam), null = onduidelijk. */
export function doetMee(spier: string, b: Beweging): boolean | null {
  const rx = BEWEGINGEN.find((x) => x.id === b)!.rx
  const zelf = feitenVan(IX, spier, 'functie').filter((f) => rx.test(f.object))
  if (zelf.length) return true
  for (const s of familie(spier)) if (s !== spier && feitenVan(IX, s, 'functie').some((f) => rx.test(f.object))) return null
  return false
}
export const bewijs = (spier: string, b: Beweging) => feitenVan(IX, spier, 'functie').filter((f) => BEWEGINGEN.find((x) => x.id === b)!.rx.test(f.object))

export type BewegingOpgave = { beweging: Beweging; rijen: { spier: string; juist: boolean }[] }
/** "Welke spieren zorgen voor …?": 4–5 spieren, elk juist of fout (geen onduidelijke). */
export function bewegingOpgave(rng: Rng, beweging?: Beweging): BewegingOpgave | null {
  const b = beweging ?? shuffle(BEWEGINGEN.map((x) => x.id), rng)[0]
  const ja = shuffle(KAUWSPIEREN.filter((s) => doetMee(s, b) === true), rng)
  const nee = shuffle(KAUWSPIEREN.filter((s) => doetMee(s, b) === false), rng)
  if (!ja.length || !nee.length) return null
  const nJa = Math.min(ja.length, 1 + Math.floor(rng() * 3))
  const nNee = Math.min(nee.length, 5 - nJa)
  // geen twee rijen met dezelfde naam
  const rijen: { spier: string; juist: boolean }[] = []
  for (const [lijst, j, n] of [[ja, true, nJa], [nee, false, nNee]] as const)
    for (const s of lijst) if (rijen.filter((r) => r.juist === j).length < n && !rijen.some((r) => naam(r.spier) === naam(s))) rijen.push({ spier: s, juist: j })
  return { beweging: b, rijen: shuffle(rijen, rng) }
}

// =====================================================================================================
// 4. Wervel- en botdetective
// =====================================================================================================
/** Verklapt dit kenmerk de naam van het doel (bv. "dens axis", "caput humeri")? */
export function verklapt(kenmerk: string, doel: string): boolean {
  const k = normTekst(naam(kenmerk)).split(' ')
  const woorden = normTekst(naam(doel)).split(' ').filter((w) => w.length >= 4 && w !== 'ossis' && w !== 'wervel')
  return woorden.some((w) => k.some((x) => x.startsWith(w.slice(0, 3))))
}

/** Kenmerken (botonderdelen en openingen met deel_van) per doel (wervelsoort of bot), zonder verklappers. */
export const KENMERKEN: Map<string, string[]> = (() => {
  const m = new Map<string, string[]>()
  for (const f of DB.feiten) {
    if (f.relatie !== 'deel_van' || !isEntiteitId(f.object)) continue
    const doel = ent(f.object)
    const k = ent(f.subject)
    if (!doel || !k || (doel.soort !== 'wervel' && doel.soort !== 'bot') || doel.buitenExamen || k.buitenExamen) continue
    if (k.soort !== 'botonderdeel' && k.soort !== 'opening') continue
    if (verklapt(k.id, doel.id)) continue
    m.set(doel.id, [...new Set([...(m.get(doel.id) ?? []), k.id])])
  }
  for (const [d, l] of m) if (l.length < 2) m.delete(d)
  return m
})()

export type DetectiveOpgave = { doel: string; kenmerken: string[]; opties: string[]; hoofdstuk: string; regio: Regio }
/** Wervelgroepen: een atlas, axis of C7 is ook een halswervel, L4 ook een lendenwervel … */
const WERVEL_GROEP: Record<string, string> = {
  'w-cervicale-wervel': 'c', 'w-atlas': 'c', 'w-axis': 'c', 'w-c4': 'c', 'w-c6': 'c', 'w-c7': 'c',
  'w-thoracale-wervel': 't', 'w-t4': 't',
  'w-lumbale-wervel': 'l', 'w-l1': 'l', 'w-l2': 'l', 'w-l3': 'l', 'w-l4': 'l', 'w-l5': 'l',
  'w-sacrum': 's', 'w-s1': 's', 'w-coccyx': 'co',
}
const GROEPSWERVEL = new Set(['w-cervicale-wervel', 'w-thoracale-wervel', 'w-lumbale-wervel', 'w-sacrum'])
/** Sluiten deze twee elkaar niet uit (de ene is een soort van de andere)? */
export function overlapt(a: string, b: string): boolean {
  const ga = WERVEL_GROEP[a]
  return !!ga && ga === WERVEL_GROEP[b] && (GROEPSWERVEL.has(a) || GROEPSWERVEL.has(b))
}

/** Heeft dit doel volgens de databank (mogelijk) al deze kenmerken? */
const heeftAlle = (doel: string, kenmerken: string[]) => kenmerken.every((k) => kanWaarZijn(IX, k, 'deel_van', doel))

/** 2–3 kenmerken → welke wervel / welk bot? Afleiders: dezelfde soort, niet uit de familie, en niet met alle kenmerken. */
export function detectiveOpgave(rng: Rng, soort?: 'wervel' | 'bot', doel?: string): DetectiveOpgave | null {
  const doelen = [...KENMERKEN.keys()].filter((d) => !soort || ent(d)?.soort === soort)
  const d = doel ?? shuffle(doelen, rng)[0]
  if (!d) return null
  const s = ent(d)!.soort
  // kenmerken die bij weinig doelen horen eerst (die zeggen het meest)
  const zeldzaam = (k: string) => [...KENMERKEN.values()].filter((l) => l.includes(k)).length
  const ks = shuffle(KENMERKEN.get(d)!, rng).sort((a, b) => zeldzaam(a) - zeldzaam(b)).slice(0, 2 + Math.floor(rng() * 2))
  const fam = familie(d)
  const kand = shuffle([...KENMERKEN.keys()].filter((x) => ent(x)?.soort === s && x !== d && !fam.has(x) && !overlapt(d, x) && !heeftAlle(x, ks)), rng)
  // liefst uit dezelfde regio
  kand.sort((a, b) => Number(ent(b)!.regio === ent(d)!.regio) - Number(ent(a)!.regio === ent(d)!.regio))
  // wervels sluiten elkaar zelden uit (een atlas is ook een halswervel): daar volstaan 3 opties
  const fout = kand.slice(0, 3)
  if (fout.length < 2) return null
  const f0 = DB.feiten.find((f) => f.relatie === 'deel_van' && f.object === d)!
  return { doel: d, kenmerken: shuffle(ks, rng), opties: shuffle([d, ...fout], rng), hoofdstuk: f0.id.slice(0, 2), regio: ent(d)!.regio }
}

/** "Welk bot is dit?" uit de Visible Body-flashcards (osteologie). Geen tanden of schedel als geheel. */
const ZONDER = new Set(['Dentes', 'Schedel'])
/** Groep die elkaar niet mag uitsluiten: een atlas is ook een halswervel, costa 1 ook een rib … */
export function botSleutel(onder: string): string {
  const t = normTekst(onder)
  if (/hals|atlas|axis|\bc\d/.test(t)) return 'halswervel'
  if (/borst|\bt\d/.test(t)) return 'borstwervel'
  if (/lenden|\bl\d/.test(t)) return 'lendenwervel'
  for (const w of ['costa', 'metacarp', 'metatars', 'phalanx', 'coxae', 'cuneiforme']) if (t.includes(w)) return w
  return t.replace(/^os /, '').split(' ')[0]
}
export const BOT_KAARTEN: Flashcard[] = FLASHCARDS.filter((f) => f.deck === 'osteologie' && f.inCursus && f.beeldVraag && !ZONDER.has(f.onder))

export type BotOpgave = { kaart: Flashcard; juist: string; opties: string[] }
export function botOpgave(rng: Rng, kaart?: Flashcard): BotOpgave | null {
  const k = kaart ?? shuffle(BOT_KAARTEN, rng)[0]
  if (!k) return null
  const sleutel = botSleutel(k.onder)
  const andere = [...new Set(BOT_KAARTEN.map((x) => x.onder))].filter((o) => botSleutel(o) !== sleutel)
  const zelfdeGroep = shuffle(andere.filter((o) => BOT_KAARTEN.find((x) => x.onder === o)!.groep === k.groep), rng)
  const rest = shuffle(andere.filter((o) => !zelfdeGroep.includes(o)), rng)
  const fout: string[] = []
  for (const o of [...zelfdeGroep, ...rest]) if (fout.length < 3 && !fout.some((x) => botSleutel(x) === botSleutel(o))) fout.push(o)
  if (fout.length < 3) return null
  return { kaart: k, juist: k.onder, opties: shuffle([k.onder, ...fout], rng) }
}

export { naam as naamVanId }
