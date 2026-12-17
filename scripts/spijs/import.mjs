// Neemt de vragenbank van Ziekteleer spijsvertering over zonder de inhoud te wijzigen. Leest alleen de bronmap.
//   node scripts/spijs/import.mjs               -> schrijft src/vakken/spijs/inhoud/{vragen,misvattingen,oefeningen,fiches,algoritmes,beelden,oud}.json
//   node scripts/spijs/import.mjs --droog       -> alleen controleren
//   node scripts/spijs/import.mjs --bron <map>  -> andere bronmap (bv. om te testen)
// Bron: ../3e bachelor/ziekteleer spijsvertering/vragen/ (formaat: FORMAAT.md daar). Bestanden die nog niet bestaan
// worden overgeslagen met een melding (andere agents schrijven ze); er komt dan een lege lijst. Gewoon opnieuw draaien
// zodra er meer is. Een fout in een bestaand bestand stopt het script: dan wordt NIETS geschreven.
// Eerst de samenvatting: python scripts/spijs/extract_samenvatting.py (de koppen en figuren komen daaruit).
/* global process */
import fs from 'node:fs'
import path from 'node:path'
import { createServer } from 'vite'
import { z } from 'zod'

const root = path.resolve(import.meta.dirname, '../..')
const arg = (naam) => { const i = process.argv.indexOf(naam); return i >= 0 ? process.argv[i + 1] : undefined }
const vakmap = path.join(root, '../3e bachelor/ziekteleer spijsvertering')
const bron = path.resolve(arg('--bron') ?? path.join(vakmap, 'vragen'))
const figmap = path.join(root, 'public/figs-spijs')
const uit = path.join(root, 'src/vakken/spijs/inhoud')
const droog = process.argv.includes('--droog')

const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } })
const I = await server.ssrLoadModule('/src/vakken/spijs/inhoud.ts')
await server.close()

const fouten = []
const meldingen = []
const fout = (bestand, id, tekst) => fouten.push(`${bestand} ${id ?? ''}: ${tekst}`.replace(/\s+:/, ':'))

const bestanden = fs.existsSync(bron) ? fs.readdirSync(bron) : []
const natuurlijk = (a, b) => a.localeCompare(b, 'nl', { numeric: true })
const SOORTEN = {
  vragen: /^H\d+(_[A-Za-z0-9]+)?\.json$/,
  misvattingen: /^MISVATTINGEN_H\d+(_[A-Za-z0-9]+)?\.json$/,
  oefeningen: /^OEFENINGEN_H\d+(_[A-Za-z0-9]+)?\.json$/,
  fiches: /^FICHES_[A-Za-z0-9_-]+\.json$/,
  algoritmes: /^ALGORITMES(_[A-Za-z0-9]+)?\.json$/,
  beelden: /^BEELDEN(_[A-Za-z0-9]+)?\.json$/,
  oud: /^OUD(_[A-Za-z0-9]+)?\.json$/,
}

function lees(naam) {
  const lijst = []
  const gevonden = bestanden.filter((b) => SOORTEN[naam].test(b)).sort(natuurlijk)
  if (!gevonden.length) meldingen.push(`${naam}: nog geen bestand (${SOORTEN[naam].source}), overgeslagen`)
  for (const f of gevonden) {
    let data
    try {
      data = JSON.parse(fs.readFileSync(path.join(bron, f), 'utf8').replace(/^\uFEFF/, ''))
    } catch (e) {
      fout(f, '', `geen geldige JSON (${e.message})`)
      continue
    }
    const rijen = Array.isArray(data) ? data : data.vragen ?? data.items ?? data.fiches ?? data.misvattingen ?? data.oefeningen ?? data.algoritmes ?? data.beelden
    if (!Array.isArray(rijen)) {
      fout(f, '', 'geen lijst')
      continue
    }
    for (const r of rijen) lijst.push({ ...r, __bestand: f })
  }
  return { lijst, aanwezig: gevonden.length > 0 }
}

// ---------- gedeelde controles ----------
const DOCENTEN = ['Tack', 'Topal', "D'Hoore", 'Ferrante', 'De Hertogh', 'Demedts', 'Konijn', 'Laleman', 'Roskams']
const VAARDIGHEDEN = ['diagnose', 'onderzoek', 'behandeling', 'beeld', 'getal', 'niet', 'mechanisme']
const VRAAGSOORTEN = ['casus', 'niet', 'stelling', 'combi', 'begrip', 'beeld', 'getal', 'mechanisme', 'valkuil', 'tabel', 'volgorde']
const MARKERS = ['les', 'dia', 'aanvulling', 'proefexamen', 'werkzitting', '']
const MODALITEITEN = ['histologie', 'ct', 'mri', 'echo', 'rx', 'ercp', 'endoscopie', 'schema', 'macroscopie', 'nucleair', 'klinisch']
/** zitting -> [naam, deel in Z2] */
const ZITTINGEN = {
  aug26: ['Herexamen augustus 2026', 'A'], jan26a: ['Januari 2026, moment 1 (9 januari)', 'B'], jan26b: ['Januari 2026, moment 2 (14 januari)', 'C'],
  aug25: ['Herexamen augustus 2025', 'D'], jan25a: ['Januari 2025, moment 1', 'E'], jan25b: ['Januari 2025, moment 2', 'F'], jan23: ['Januari 2023', 'G'],
  jan21: ['Januari 2021', 'H'], jan26c: ['Januari 2026, andere reeks (reeks 1 en 2)', 'I'], jan24oud: ['Januari 2024 (oud curriculum)', 'J'], laleman: ['Voorbeeldvragen Laleman (les 11)', 'K'],
  roskams: ['Roskams-vragen, Drive, jaar onbekend', ''],
}

const tekst = z.string().trim().min(1)
const hoofdstuk = z.number().int().min(0).max(24)
const vlag = z.boolean().optional().default(false)
const tekstOfLeeg = z.string().optional().default('')

const uniek = new Map()
function eenId(r, voorvoegsel, groep = 'algemeen') {
  if (typeof r.id !== 'string' || !r.id) return fout(r.__bestand, '?', 'geen id'), false
  if (voorvoegsel && !r.id.startsWith(voorvoegsel)) fout(r.__bestand, r.id, `id begint niet met ${voorvoegsel}`)
  const sleutel = `${groep}:${r.id}`
  if (uniek.has(sleutel)) return fout(r.__bestand, r.id, `dubbele id (ook in ${uniek.get(sleutel)})`), false
  uniek.set(sleutel, r.__bestand)
  return true
}
const schoon = ({ __bestand, ...rest }) => rest
function zod(schema, r) {
  const p = schema.safeParse(r)
  if (!p.success) {
    for (const i of p.error.issues) fout(r.__bestand, r.id, `${i.path.join('.') || '(record)'}: ${i.message}`)
    return null
  }
  return p.data
}
const figuurBestaat = (f) => fs.existsSync(path.join(figmap, f)) || fs.existsSync(path.join(vakmap, '_bron_samenvatting/figuren', f))
function sectieVan(r, h, bestand) {
  const kop = r.kop ?? (typeof r.bron === 'string' && r.bron.includes('›') ? r.bron.split('›').pop().trim() : undefined)
  const s = kop ? I.sectieBijKop(h, kop) : null
  if (!s) fout(bestand, r.id, `kop "${kop ?? ''}" niet gevonden in H${h}`)
  return s
}
const LETOPS = I.LETOPS
function letopGeldig(r) {
  if (r.letop && !LETOPS.has(r.letop)) fout(r.__bestand, r.id, `letop ${r.letop} bestaat niet in de samenvatting`)
}
function optiesControle(r, n) {
  if (r.opties.length !== n) fout(r.__bestand, r.id, `${r.opties.length} opties (moet ${n})`)
  const norm = r.opties.map((o) => String(o).trim().toLowerCase())
  if (new Set(norm).size !== norm.length) fout(r.__bestand, r.id, 'twee opties met dezelfde tekst')
  if (!Number.isInteger(r.juist) || r.juist < 0 || r.juist >= r.opties.length) fout(r.__bestand, r.id, `juist (${r.juist}) ligt buiten de opties (precies één juist)`)
  if (r.waarom.length !== r.opties.length) fout(r.__bestand, r.id, 'waarom moet één regel per optie hebben')
}

const resultaat = {}

// ---------- fiches eerst: de andere bestanden verwijzen ernaar ----------
const sectieRef = z.object({ hoofdstuk, kop: tekst })
const FicheSchema = z.object({
  id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'kebab-case'),
  naam: tekst, synoniemen: z.array(z.string()).default([]), orgaan: tekstOfLeeg,
  docenten: z.array(z.enum(DOCENTEN)).default([]), hoofdstukken: z.array(hoofdstuk).default([]), familie: z.array(z.string()).default([]),
  profiel: z.object({ leeftijd: z.array(z.number()).refine((a) => a.length === 0 || (a.length === 2 && a[0] <= a[1]), 'leeftijd = [] of [min, max]').optional(), geslacht: z.enum(['', 'm', 'v', 'beide', 'm|v|beide']).optional() }).partial().optional(),
  risico: z.array(z.string()).default([]), kliniek: z.array(z.string()).default([]), labo: z.array(z.string()).default([]),
  beeld: z.record(z.string(), z.string()).default({}), histo: z.array(z.string()).default([]),
  eersteOnderzoek: tekstOfLeeg, diagnose: tekstOfLeeg,
  behandeling: z.array(z.object({ situatie: z.string(), keuze: z.string() })).default([]),
  nietDoen: z.array(z.string()).default([]), verwikkelingen: z.array(z.string()).default([]), valkuilen: z.array(z.string()).default([]), drempels: z.array(z.string()).default([]),
  aanwijzingen: z.array(z.object({ tekst: tekst, wijstNaar: z.string(), uitleg: z.string().default('') })).default([]),
  figuren: z.array(z.string()).default([]), secties: z.array(sectieRef).default([]),
  bron: tekstOfLeeg, teControleren: vlag,
}).passthrough()
const ficheBron = lees('fiches')
resultaat.fiches = []
for (const r of ficheBron.lijst) {
  if (!eenId(r, '', 'fiche')) continue
  const f = zod(FicheSchema, r)
  if (!f) continue
  const sectieIds = []
  for (const s of f.secties) { const id = sectieVan(s, s.hoofdstuk, r.__bestand); if (id && !sectieIds.includes(id)) sectieIds.push(id) }
  for (const fig of f.figuren) if (!figuurBestaat(fig)) fout(r.__bestand, r.id, `figuur ${fig} bestaat niet`)
  resultaat.fiches.push(schoon({ ...f, __bestand: r.__bestand, sectieIds }))
}
resultaat.fiches.sort((a, b) => natuurlijk(a.id, b.id))
const FICHES = new Set(resultaat.fiches.map((f) => f.id))
if (!ficheBron.aanwezig) meldingen.push('fiches ontbreken nog: verwijzingen naar fiches worden niet gecontroleerd')
function ficheGeldig(r, id = r.fiche) {
  if (id && ficheBron.aanwezig && !FICHES.has(id)) fout(r.__bestand, r.id, `fiche "${id}" bestaat niet`)
}

// ---------- meerkeuzevragen H{n}.json ----------
const VraagSchema = z.object({
  id: z.string().regex(/^sp-h\d+[a-z]?-\d{3}$/, 'sp-h<hoofdstuk>-<nr 3 cijfers>'), hoofdstuk: hoofdstuk.refine((h) => h >= 1, 'hoofdstuk 1–24'), kop: tekst,
  soort: z.enum(VRAAGSOORTEN), vaardigheid: z.enum(VAARDIGHEDEN), docent: z.enum(DOCENTEN), fiche: tekstOfLeeg, beeld: tekstOfLeeg, beeldLet: tekstOfLeeg,
  vraag: z.string().trim().min(10), opties: z.array(tekst), juist: z.number().int(), waarom: z.array(z.string()),
  marker: z.enum(MARKERS).optional().default(''), letop: tekstOfLeeg, ezel: vlag, oudConcept: tekstOfLeeg, bron: tekstOfLeeg, teControleren: vlag,
}).passthrough()
/** Z2-verwijzing: "Z2 A1", "Z2 I1.16", "Z2 B7-9", "Z2 E25 en 30" */
const Z2_REF = /^Z2 [A-K](\d\.)?\d+(\s*[-–]\s*\d+| en \d+)?$/
resultaat.vragen = []
for (const r of lees('vragen').lijst) {
  if (!eenId(r, 'sp-h')) continue
  const v = zod(VraagSchema, r)
  if (!v) continue
  optiesControle({ ...v, __bestand: r.__bestand }, 4)
  const sectie = sectieVan(v, v.hoofdstuk, r.__bestand)
  ficheGeldig(r)
  letopGeldig(r)
  if (v.beeld && !figuurBestaat(v.beeld)) fout(r.__bestand, r.id, `beeld ${v.beeld} bestaat niet`)
  // de nummering van Z2 zelf: "Z2 A1", "Z2 I1.16" (reeks 1, vraag 16), "Z2 B7-9" (een casus over meerdere vragen), "Z2 E25 en 30"
  if (v.oudConcept && !Z2_REF.test(v.oudConcept)) fout(r.__bestand, r.id, `oudConcept "${v.oudConcept}" moet een Z2-verwijzing zijn, bv. "Z2 A1", "Z2 I1.16" of "Z2 B7-9"`)
  if (sectie) resultaat.vragen.push(schoon({ ...v, __bestand: r.__bestand, sectie }))
}
resultaat.vragen.sort((a, b) => natuurlijk(a.id, b.id))

// ---------- misvattingen ----------
const MisSchema = z.object({
  id: z.string().regex(/^sp-mis-h\d+[a-z]?-\d+$/, 'sp-mis-h<hoofdstuk>-<nr>'), hoofdstuk: hoofdstuk.refine((h) => h >= 1), kop: tekst, fiche: tekstOfLeeg,
  misvatting: tekst, juist: tekst, waarom: tekst, letop: tekstOfLeeg, bron: tekstOfLeeg, teControleren: vlag,
}).passthrough()
resultaat.misvattingen = []
for (const r of lees('misvattingen').lijst) {
  if (!eenId(r, 'sp-mis-')) continue
  const v = zod(MisSchema, r)
  if (!v) continue
  if (v.misvatting.trim().toLowerCase() === v.juist.trim().toLowerCase()) fout(r.__bestand, r.id, 'misvatting en juiste uitspraak zijn gelijk')
  const sectie = sectieVan(v, v.hoofdstuk, r.__bestand)
  ficheGeldig(r)
  letopGeldig(r)
  if (sectie) resultaat.misvattingen.push(schoon({ ...v, __bestand: r.__bestand, sectie }))
}
resultaat.misvattingen.sort((a, b) => natuurlijk(a.id, b.id))

// ---------- oefeningen (tabel, koppel, volgorde) ----------
const OefBasis = { id: z.string().regex(/^sp-oef-h\d+[a-z]?-\d+$/), hoofdstuk: hoofdstuk.refine((h) => h >= 1), kop: tekst, titel: tekst, uitleg: tekstOfLeeg, bron: tekstOfLeeg, teControleren: vlag }
const OefSchema = z.discriminatedUnion('type', [
  z.object({ ...OefBasis, type: z.literal('tabel'), kolommen: z.tuple([z.string()], tekst).refine((k) => k.length >= 2 && k.length <= 6, 'tussen 2 en 6 kolommen'), rijen: z.array(z.array(z.string())).min(2).max(12) }).passthrough(),
  z.object({ ...OefBasis, type: z.literal('koppel'), paren: z.array(z.object({ links: tekst, rechts: tekst })).min(3) }).passthrough(),
  z.object({ ...OefBasis, type: z.literal('volgorde'), items: z.array(tekst).min(3) }).passthrough(),
])
resultaat.oefeningen = []
for (const r of lees('oefeningen').lijst) {
  if (!eenId(r, 'sp-oef-')) continue
  const v = zod(OefSchema, r)
  if (!v) continue
  if (v.type === 'tabel') v.rijen.forEach((rij, i) => { if (rij.length !== v.kolommen.length) fout(r.__bestand, r.id, `rij ${i + 1} heeft ${rij.length} cellen (moet ${v.kolommen.length})`) })
  if (v.type === 'koppel' && new Set(v.paren.map((p) => p.links)).size !== v.paren.length) fout(r.__bestand, r.id, 'twee keer hetzelfde linkerdeel')
  const sectie = sectieVan(v, v.hoofdstuk, r.__bestand)
  if (sectie) resultaat.oefeningen.push(schoon({ ...v, __bestand: r.__bestand, sectie }))
}
resultaat.oefeningen.sort((a, b) => natuurlijk(a.id, b.id))

// ---------- beslisbomen ----------
const StapSchema = z.object({
  situatie: z.string().default(''), vraag: z.string().optional(), einde: z.boolean().optional(), conclusie: z.string().optional(),
  opties: z.array(z.object({ tekst: tekst, naar: z.string().optional(), juist: z.boolean().default(false), uitleg: z.string().default('') })).optional(),
})
const AlgSchema = z.object({
  id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/), titel: tekst, hoofdstukken: z.array(hoofdstuk).min(1), fiches: z.array(z.string()).default([]),
  start: tekst, stappen: z.record(z.string(), StapSchema), secties: z.array(sectieRef).default([]), bron: tekstOfLeeg, teControleren: vlag,
}).passthrough()
resultaat.algoritmes = []
for (const r of lees('algoritmes').lijst) {
  if (!eenId(r, '', 'algoritme')) continue
  const a = zod(AlgSchema, r)
  if (!a) continue
  if (!a.stappen[a.start]) fout(r.__bestand, r.id, `startstap ${a.start} bestaat niet`)
  for (const [sid, s] of Object.entries(a.stappen)) {
    if (s.einde) { if (!s.conclusie) fout(r.__bestand, r.id, `eindstap ${sid} zonder conclusie`); continue }
    const o = s.opties ?? []
    if (o.length < 3 || o.length > 4) fout(r.__bestand, r.id, `stap ${sid}: ${o.length} opties (moet 3–4)`)
    if (o.filter((x) => x.juist).length !== 1) fout(r.__bestand, r.id, `stap ${sid}: niet precies één juiste optie`)
    for (const x of o) {
      if (x.naar && !a.stappen[x.naar]) fout(r.__bestand, r.id, `stap ${sid}: verwijst naar onbekende stap ${x.naar}`)
      if (!x.juist && !x.uitleg) fout(r.__bestand, r.id, `stap ${sid}: foute optie zonder uitleg`)
      if (x.juist && !x.naar) fout(r.__bestand, r.id, `stap ${sid}: juiste optie zonder volgende stap`)
    }
  }
  for (const f of a.fiches) ficheGeldig(r, f)
  const sectieIds = a.secties.map((s) => sectieVan(s, s.hoofdstuk, r.__bestand)).filter(Boolean)
  resultaat.algoritmes.push(schoon({ ...a, __bestand: r.__bestand, sectieIds }))
}

// ---------- beeldbank ----------
const maat = z.number().min(0).max(1)
const BeeldSchema = z.object({
  id: z.string().regex(/^img-[a-z0-9-]+$/), bestand: tekst, modaliteit: z.enum(MODALITEITEN), fiche: tekstOfLeeg, kenmerk: tekstOfLeeg, watZieJe: tekstOfLeeg,
  afleiders: z.array(z.string()).default([]), maskers: z.array(z.object({ x: maat, y: maat, b: maat, h: maat, reden: z.string().optional() })).default([]),
  bron: tekstOfLeeg, teControleren: vlag,
}).passthrough()
resultaat.beelden = []
for (const r of lees('beelden').lijst) {
  if (!eenId(r, 'img-', 'beeld')) continue
  const b = zod(BeeldSchema, r)
  if (!b) continue
  if (!figuurBestaat(b.bestand)) fout(r.__bestand, r.id, `figuur ${b.bestand} bestaat niet`)
  ficheGeldig(r)
  for (const f of b.afleiders) ficheGeldig(r, f)
  for (const m of b.maskers) if (m.x + m.b > 1.001 || m.y + m.h > 1.001) fout(r.__bestand, r.id, 'masker valt buiten de figuur')
  resultaat.beelden.push(schoon({ ...b, __bestand: r.__bestand }))
}

// ---------- oude examenvragen (Z2) ----------
const OudSchema = z.object({
  id: z.string().regex(/^sp-ex-[a-z0-9]+-\d+$/, 'sp-ex-<zitting>-<nr>'), zitting: z.enum(Object.keys(ZITTINGEN)), zittingNaam: tekstOfLeeg, nr: z.number().int().min(1),
  hoofdstuk: hoofdstuk, kop: tekstOfLeeg, docent: z.union([z.enum(DOCENTEN), z.literal('')]).default(''), vaardigheid: z.enum(VAARDIGHEDEN), fiche: tekstOfLeeg,
  vraag: tekst, opties: z.array(tekst).default([]), juist: z.number().int().nullable().default(null), waarom: z.array(z.string()).default([]), antwoord: tekst,
  beeld: tekstOfLeeg, beeldBeschrijving: tekstOfLeeg, betwist: vlag, concept: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'concept = kebab-case slug'), bron: tekstOfLeeg, z2: z.string().optional(),
}).passthrough()
resultaat.oud = []
for (const r of lees('oud').lijst) {
  if (!eenId(r, 'sp-ex-')) continue
  const v = zod(OudSchema, r)
  if (!v) continue
  // het nummer in de id is alleen een unieke volgnummer (een tweede versie van dezelfde vraag krijgt een eigen id)
  if (!v.id.startsWith(`sp-ex-${v.zitting}-`)) fout(r.__bestand, r.id, `id past niet bij zitting ${v.zitting}`)
  if (v.opties.length === 1) fout(r.__bestand, r.id, 'één optie: geef er minstens 2 of laat de lijst leeg')
  if (v.opties.length) {
    const norm = v.opties.map((o) => o.trim().toLowerCase())
    if (new Set(norm).size !== norm.length) fout(r.__bestand, r.id, 'twee opties met dezelfde tekst')
    if (v.juist !== null && (v.juist < 0 || v.juist >= v.opties.length)) fout(r.__bestand, r.id, `juist (${v.juist}) ligt buiten de opties`)
    if (v.waarom.length && v.waarom.length !== v.opties.length) fout(r.__bestand, r.id, 'waarom moet leeg zijn of één regel per optie hebben')
  } else if (v.juist !== null) fout(r.__bestand, r.id, 'juist zonder opties')
  if (v.beeld && !figuurBestaat(v.beeld)) fout(r.__bestand, r.id, `beeld ${v.beeld} bestaat niet`)
  ficheGeldig(r)
  // hoofdstuk 0 = niet aan een hoofdstuk te koppelen; anders moet de kop bestaan (zonder kop: eerste sectie van het hoofdstuk)
  let sectie = ''
  if (v.hoofdstuk >= 1) sectie = (v.kop ? sectieVan(v, v.hoofdstuk, r.__bestand) : I.HOOFDSTUKKEN.find((h) => h.id === `SP${v.hoofdstuk}`)?.secties[0]?.id) ?? ''
  resultaat.oud.push(schoon({ ...v, __bestand: r.__bestand, zittingNaam: v.zittingNaam || ZITTINGEN[v.zitting][0], sectie }))
}
const ZVOLG = Object.keys(ZITTINGEN)
resultaat.oud.sort((a, b) => ZVOLG.indexOf(a.zitting) - ZVOLG.indexOf(b.zitting) || a.nr - b.nr)
// oudConcept → oude vraag. De vragenmakers gebruiken de notatie van de examenanalyse (I1.16 = deel I, reeks 1,
// vraag 16; het getal na de punt is het doorlopende nummer van Z2), OUD.json het veld z2 ("Z2 I16", "Z2 H48–50").
// Beide worden ontleed tot deel + verzameling nummers; een gedeeld nummer is een koppeling (veld `oudId`).
function z2Nummers(ref) {
  const m = String(ref ?? '').trim().match(/^Z2 ([A-K])(?:\d\.)?(\d+)(?:\s*[-–]\s*(\d+)| en (\d+))?$/)
  if (!m) return null
  const a = Number(m[2])
  const nrs = m[3] ? Array.from({ length: Math.max(0, Number(m[3]) - a) + 1 }, (_, i) => a + i) : m[4] ? [a, Number(m[4])] : [a]
  return { deel: m[1], nrs }
}
if (resultaat.oud.length) {
  const perDeel = new Map()
  for (const o of resultaat.oud) {
    const deel = ZITTINGEN[o.zitting][1]
    const p = z2Nummers(o.z2) ?? (deel ? { deel, nrs: [o.nr] } : null)
    if (!p) continue
    if (!perDeel.has(p.deel)) perDeel.set(p.deel, [])
    perDeel.get(p.deel).push({ o, nrs: new Set(p.nrs) })
  }
  let gekoppeld = 0
  for (const v of resultaat.vragen) {
    if (!v.oudConcept) continue
    const p = z2Nummers(v.oudConcept)
    const kand = p ? (perDeel.get(p.deel) ?? []).filter((x) => p.nrs.some((n) => x.nrs.has(n))) : []
    if (kand.length) { v.oudId = kand[0].o.id; gekoppeld++ } else meldingen.push(`${v.id}: oudConcept ${v.oudConcept} staat (nog) niet in OUD.json`)
  }
  console.log(`oudConcept gekoppeld: ${gekoppeld} van ${resultaat.vragen.filter((v) => v.oudConcept).length}`)
}

// ---------- beeldLet: figuren waarin een label het antwoord verklapt ----------
// De weergave legt de maskers uit BEELDEN.json over elk figuur met dezelfde bestandsnaam. Een vraag met `beeldLet`
// waarvan het figuur geen masker heeft, komt in het rapport (scripts/spijs/BEELDLET_RAPPORT.md).
// beeldLet is een vrije beschrijving ("geen tekstlabel", "labels … verklappen de afleiders"); alleen wat "verklapt" of
// "afgedekt" moet worden telt als gevaar. Dat oordeel komt als `beeldVerklapt` in vragen.json.
const verklapt = (t) => /verklap|afdek/i.test(t) && !/niet verklap|verklap\w*( het antwoord| de diagnose)? niet/i.test(t)
const gemaskerd = new Set(resultaat.beelden.filter((b) => (b.maskers ?? []).length).map((b) => b.bestand))
const zonderMasker = [...resultaat.vragen, ...resultaat.oud].filter((v) => v.beeldLet && v.beeld && !gemaskerd.has(v.beeld))
for (const v of zonderMasker) if (verklapt(v.beeldLet)) v.beeldVerklapt = true
const gevaar = zonderMasker.filter((v) => v.beeldVerklapt)
if (gevaar.length) meldingen.push(`${gevaar.length} vragen tonen een figuur met een verklappend label zonder masker: zie scripts/spijs/BEELDLET_RAPPORT.md`)

// ---------- verslag ----------
for (const m of meldingen) console.log('melding:', m)
const tellen = Object.fromEntries(Object.entries(resultaat).map(([k, v]) => [k, v.length]))
console.log('gelezen:', JSON.stringify(tellen))
if (fouten.length) {
  console.error(`\n${fouten.length} fout(en), er is niets geschreven:`)
  for (const f of fouten.slice(0, 200)) console.error(' -', f)
  if (fouten.length > 200) console.error(` … en nog ${fouten.length - 200}`)
  process.exit(1)
}
if (droog) {
  console.log('droog: niets geschreven')
} else {
  fs.mkdirSync(uit, { recursive: true })
  for (const [k, v] of Object.entries(resultaat)) fs.writeFileSync(path.join(uit, `${k}.json`), JSON.stringify(v, null, 1) + '\n')
  console.log('geschreven naar', path.relative(root, uit))
}
if (!droog || zonderMasker.length) {
  const lijst = (gevaarlijk) => {
    const perFiguur = new Map()
    for (const v of zonderMasker.filter((x) => !!x.beeldVerklapt === gevaarlijk)) perFiguur.set(v.beeld, [...(perFiguur.get(v.beeld) ?? []), v])
    return perFiguur.size ? [...perFiguur].sort().map(([b, l]) => `- \`${b}\`: ${l.map((v) => `${v.id} (${v.beeldLet})`).join('; ')}`) : ['Geen.']
  }
  const regels = ['# Figuren met beeldLet maar zonder masker', '', 'Gemaakt door `node scripts/spijs/import.mjs`. Voeg in BEELDEN.json voor deze bestanden `maskers` toe (fracties 0–1) over het label dat het antwoord verklapt.', '',
    '## Verklapt het antwoord (de site toont een waarschuwing en zet de vraag niet in het proefexamen)', '',
    ...lijst(true), '', '## Volgens de beschrijving niet verklappend (ter controle)', '', ...lijst(false), '']
  if (!droog) fs.writeFileSync(path.join(root, 'scripts/spijs/BEELDLET_RAPPORT.md'), regels.join('\n'))
}
