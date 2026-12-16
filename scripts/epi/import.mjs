// Neemt de epidemiologie-vragenbank over zonder de inhoud te wijzigen. Leest alleen de bronmap.
//   node scripts/epi/import.mjs                → schrijft src/vakken/epidemiologie/data/bank.json
//   node scripts/epi/import.mjs --droog        → alleen controleren
//   node scripts/epi/import.mjs --bron <map>   → andere bronmap (bv. om te testen)
// Bron: ../3e bachelor/Epidemiologie/vragen/ (formaat: FORMAAT.md daar). Bestanden die nog niet bestaan worden overgeslagen
// (andere agents schrijven ze); er komt dan een lege lijst. Een fout in een bestaand bestand stopt het script (er wordt niets geschreven).
import fs from 'node:fs'
import path from 'node:path'
import { createServer } from 'vite'

const root = path.resolve(import.meta.dirname, '../..')
const arg = (naam) => {
  const i = process.argv.indexOf(naam)
  return i >= 0 ? process.argv[i + 1] : undefined
}
const bron = path.resolve(arg('--bron') ?? path.join(root, '../3e bachelor/Epidemiologie/vragen'))
const uit = path.join(root, 'src/vakken/epidemiologie/data/bank.json')
const droog = process.argv.includes('--droog')

const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } })
const laad = (p) => server.ssrLoadModule(`/src/${p}`)
const [S, I, H, C, Q] = await Promise.all([laad('vakken/epidemiologie/schema.ts'), laad('vakken/epidemiologie/inhoud.ts'), laad('vakken/epidemiologie/gen/herken.ts'), laad('vakken/epidemiologie/concepten.ts'), laad('lib/questions.ts')])
await server.close()

const fouten = []
const meldingen = []
const fout = (f, id, t) => fouten.push(`${f}${id ? ` ${id}` : ''}: ${t}`)
const meld = (f, id, t) => meldingen.push(`${f}${id ? ` ${id}` : ''}: ${t}`)

const bestanden = fs.existsSync(bron) ? fs.readdirSync(bron) : []
const natuurlijk = (a, b) => a.localeCompare(b, 'nl', { numeric: true })
const SOORTEN = {
  vragen: /^BANK_[A-Za-z0-9_]+\.json$/,
  stellingen: /^STELLINGEN_[A-Za-z0-9_]+\.json$/,
  scenario: /^SCENARIO_[A-Za-z0-9_]+\.json$/,
  misvattingen: /^MISVATTINGEN_[A-Za-z0-9_]+\.json$/,
  flashcards: /^FLASHCARDS_[A-Za-z0-9_]+\.json$/,
  koppel: /^KOPPEL_[A-Za-z0-9_]+\.json$/,
  taart: /^TAART_H3[A-Za-z0-9_]*\.json$/,
  artikels: /^ARTIKELS\.json$/,
  oud: /^OUD\.json$/,
  artikel2026: /^ARTIKEL_2026\.json$/,
  reken: /^REKEN_H[258]\.md$/,
}
const gelezen = []

function json(f) {
  try {
    return JSON.parse(fs.readFileSync(path.join(bron, f), 'utf8').replace(/^﻿/, ''))
  } catch (e) {
    fout(f, '', `geen geldige JSON (${e.message})`)
    return undefined
  }
}
/** Alle rijen van een soort, met het bronbestand erbij (voor de meldingen). */
function rijen(soort) {
  const lijst = []
  for (const f of bestanden.filter((b) => SOORTEN[soort].test(b)).sort(natuurlijk)) {
    const d = json(f)
    if (d === undefined) continue
    gelezen.push(f)
    const r = Array.isArray(d) ? d : (d.vragen ?? d.items ?? d.sjablonen ?? d.stellingen ?? d.misvattingen ?? d.flashcards ?? d.koppel ?? d.artikels)
    if (!Array.isArray(r)) {
      fout(f, '', 'geen lijst')
      continue
    }
    for (const x of r) lijst.push([f, x])
  }
  return lijst
}
function valideer(soort, schema, lijst) {
  const ok = []
  for (const [f, x] of lijst) {
    const r = schema.safeParse(x)
    if (!r.success) for (const i of r.error.issues.slice(0, 5)) fout(f, x?.id, `${i.path.join('.')}: ${i.message}`)
    else ok.push([f, r.data])
  }
  return ok
}
const kopCheck = (f, x) => {
  if (!I.sectieBijKop(x.hoofdstuk, x.kop)) meld(f, x.id, `kop "${x.kop}" niet gevonden in H${x.hoofdstuk} (de app toont de eerste sectie van het hoofdstuk)`)
}
const onbekendeTags = new Map()
const tagCheck = (f, x) => {
  for (const t of x.tags ?? []) if (!C.isTag(t)) onbekendeTags.set(t, [...(onbekendeTags.get(t) ?? []), x.id])
}
const letopCheck = (f, x) => {
  if (x.letop && !I.LETOPS.has(x.letop)) fout(f, x.id, `letop ${x.letop} bestaat niet`)
}

// ---------------------------------------------------------------- per soort
const vragen = valideer('vragen', S.BankVraagSchema, rijen('vragen'))
for (const [f, v] of vragen) {
  kopCheck(f, v)
  tagCheck(f, v)
  letopCheck(f, v)
  for (const w of v.verklappend ?? []) if (!v.vraag.includes(w)) fout(f, v.id, `verklappend "${w}" staat niet letterlijk in de vraag`)
}
const stellingen = valideer('stellingen', S.StellingPoolSchema, rijen('stellingen'))
for (const [f, p] of stellingen) {
  kopCheck(f, p)
  tagCheck(f, p)
  if (p.juist.length < 3) meld(f, p.id, `${p.juist.length} juiste stellingen (alleen "welke klopt" mogelijk)`)
  if (p.fout.length < 3) fout(f, p.id, `minder dan 3 foute stellingen`)
}

// scenario's: @antwoorden en @lijsten zijn aparte objecten in de lijst
const bestandSleutel = (f) => f.replace(/^SCENARIO_|\.json$/g, '')
/** "@paar.veld" → "@H4:paar.veld", in slots en in de tekst/verklappende fragmenten ("{@paar.veld}") */
const metBestandLijsten = (x, b) => {
  const vervang = (t) => (typeof t === 'string' ? t.replace(/@([\w-]+)\./g, (_, l) => `@${b}:${l}.`) : t)
  if (!x || typeof x !== 'object') return x
  return {
    ...x,
    tekst: vervang(x.tekst),
    verklappend: Array.isArray(x.verklappend) ? x.verklappend.map(vervang) : x.verklappend,
    slots: x.slots && typeof x.slots === 'object' ? Object.fromEntries(Object.entries(x.slots).map(([k, v]) => [k, Array.isArray(v) ? v.map(vervang) : v])) : x.slots,
  }
}
const antwoorden = {}
const lijsten = {}
const sjabloonRijen = []
for (const [f, x] of rijen('scenario')) {
  if (x?.id === '@antwoorden') {
    for (const [k, v] of Object.entries(x)) if (k !== 'id' && !k.startsWith('_') && v && typeof v === 'object' && !Array.isArray(v)) antwoorden[k] = { ...(antwoorden[k] ?? {}), ...v }
  } else if (x?.id === '@lijsten') {
    // sleutels met _ (uitleg voor de vragenmakers) en alles wat geen lijst van objecten is, horen niet bij de lijsten
    // lijstnamen gelden per bestand: "@paar" in SCENARIO_H4 wordt "@H4:paar"
    for (const [k, v] of Object.entries(x)) if (k !== 'id' && !k.startsWith('_') && Array.isArray(v) && v.every((e) => e && typeof e === 'object')) lijsten[`${bestandSleutel(f)}:${k}`] = [...(lijsten[`${bestandSleutel(f)}:${k}`] ?? []), ...v]
  } else sjabloonRijen.push([f, metBestandLijsten(x, bestandSleutel(f))])
}
const sjablonen = valideer('scenario', S.SjabloonSchema, sjabloonRijen)
const set = { antwoorden, lijsten, sjablonen: sjablonen.map(([, s]) => s) }
for (const [f, s] of sjablonen) {
  tagCheck(f, s)
  const [h, kop] = H.kopUitBron(s.bron)
  if (!I.sectieBijKop(h, kop)) meld(f, s.id, `bron "${s.bron}" verwijst niet naar een bestaande kop`)
  for (const e of H.controleerSjabloon(s, set, Q.mulberry32(1), 60)) fout(f, s.id, e)
  for (const v of s.verwarring) if (s.nietAlsAfleider.includes(v)) meld(f, s.id, `"${v}" staat in verwarring én nietAlsAfleider: wordt niet als afleider getoond`)
}
// per antwoordlabel minstens 3 sjablonen (FORMAAT §3): alleen een melding
for (const [v, labels] of Object.entries(antwoorden))
  for (const k of Object.keys(labels)) {
    const n = set.sjablonen.filter((s) => s.antwoord === k).length
    if (n && n < 3) meld('SCENARIO', '', `${v}/${k}: ${n} sjabloon(en), verwacht ≥ 3`)
  }

const misvattingen = valideer('misvattingen', S.MisvattingSchema, rijen('misvattingen'))
for (const [f, m] of misvattingen) {
  kopCheck(f, m)
  tagCheck(f, m)
  letopCheck(f, m)
}
const flashcards = valideer('flashcards', S.FlashcardSchema, rijen('flashcards'))
for (const [f, x] of flashcards) kopCheck(f, x)
const koppel = valideer('koppel', S.KoppelSchema, rijen('koppel'))
for (const [f, k] of koppel) {
  kopCheck(f, k)
  if (k.doelen.length < 4) meld(f, k.id, `${k.doelen.length} doelen: alleen als koppeloefening, geen meerkeuzekaart`)
}
const taart = valideer('taart', S.TaartSchema, rijen('taart'))
for (const [f, t] of taart) {
  kopCheck(f, t)
  for (const q of t.vragen) if (new Set(q.opties).size !== 4) fout(f, q.id, 'opties niet verschillend')
}
const artikels = valideer('artikels', S.ArtikelSchema, rijen('artikels'))
for (const [f, a] of artikels) for (const q of a.vragen) {
  kopCheck(f, q)
  tagCheck(f, q)
}
const oud = valideer('oud', S.OudSchema, rijen('oud'))
for (const [f, v] of oud) {
  kopCheck(f, v)
  tagCheck(f, v)
}
let artikel2026 = null
for (const f of bestanden.filter((b) => SOORTEN.artikel2026.test(b))) {
  const d = json(f)
  if (d === undefined) continue
  gelezen.push(f)
  const r = S.Artikel2026Schema.safeParse(d)
  if (!r.success) for (const i of r.error.issues.slice(0, 5)) fout(f, d.id, `${i.path.join('.')}: ${i.message}`)
  else {
    artikel2026 = r.data
    for (const id of r.data.vragen) if (!oud.some(([, v]) => v.id === id)) fout(f, '', `vraag ${id} staat niet in OUD.json`)
  }
}
for (const f of bestanden.filter((b) => SOORTEN.reken.test(b))) gelezen.push(f)

// unieke id's over alles heen
const ids = [...vragen, ...stellingen, ...sjablonen, ...misvattingen, ...flashcards, ...koppel, ...artikels, ...oud, ...taart].map(([f, x]) => [f, x.id])
for (const t of taart.flatMap(([f, x]) => x.vragen.map((q) => [f, q.id]))) ids.push(t)
for (const a of artikels.flatMap(([f, x]) => x.vragen.map((q) => [f, q.id]))) ids.push(a)
const gezien = new Map()
for (const [f, id] of ids) {
  if (gezien.has(id)) fout(f, id, `dubbele id (ook in ${gezien.get(id)})`)
  gezien.set(id, f)
}

const zonderBestand = (l) => l.map(([, x]) => x)
const bank = {
  vragen: zonderBestand(vragen),
  stellingen: zonderBestand(stellingen),
  antwoorden,
  lijsten,
  sjablonen: set.sjablonen,
  misvattingen: zonderBestand(misvattingen),
  flashcards: zonderBestand(flashcards),
  koppel: zonderBestand(koppel),
  taart: zonderBestand(taart),
  artikels: zonderBestand(artikels),
  oud: zonderBestand(oud),
  artikel2026,
  bestanden: [...new Set(gelezen)].sort(natuurlijk),
}
const r = S.BankSchema.safeParse(bank)
if (!r.success) for (const i of r.error.issues.slice(0, 10)) fout('bank', '', `${i.path.join('.')}: ${i.message}`)

console.log(`Bron: ${bron}`)
console.log(`Ingelezen: ${bank.bestanden.join(', ') || '(niets)'}`)
const ontbreekt = Object.entries(SOORTEN).filter(([, re]) => !bestanden.some((b) => re.test(b))).map(([k]) => k)
if (ontbreekt.length) console.log(`Nog niet aanwezig (overgeslagen): ${ontbreekt.join(', ')}`)
console.log(
  `vragen ${bank.vragen.length} · stellingenpools ${bank.stellingen.length} · sjablonen ${bank.sjablonen.length} · misvattingen ${bank.misvattingen.length} · flashcards ${bank.flashcards.length} · koppel ${bank.koppel.length} · taart ${bank.taart.length} · artikels ${bank.artikels.length} · oud ${bank.oud.length} (${bank.oud.filter((v) => v.onzeker).length} onzeker) · artikel 2026 ${bank.artikel2026 ? 'ja' : 'nee'}`,
)
for (const [t, l] of onbekendeTags) meld('tags', '', `onbekende tag "${t}" bij ${l.length} item(s) (${l.slice(0, 3).join(', ')}${l.length > 3 ? ', …' : ''}): de app neemt het concept van de kop`)
for (const m of meldingen.slice(0, 80)) console.log(`let op: ${m}`)
if (meldingen.length > 80) console.log(`… en nog ${meldingen.length - 80} meldingen`)
if (fouten.length) {
  console.error(`\n${fouten.length} fout(en), niets geschreven:\n${fouten.slice(0, 80).join('\n')}`)
  process.exitCode = 1
} else if (!droog) {
  fs.writeFileSync(uit, `${JSON.stringify(bank, null, 1)}\n`, 'utf8')
  console.log(`Geschreven: ${path.relative(root, uit)}`)
}

// ---------------------------------------------------------------- video's (../voorstellen/videos_epidemiologie.json)
// Sleutel per sectie-id (via hoofdstuk + kop), zoals bij nier en ademhaling. Alleen goedgekeurde kanalen.
const KANALEN = ['Ninja Nerd', 'Kenhub', 'Professor Dave Explains']
const videoBron = path.join(root, '../voorstellen/videos_epidemiologie.json')
const videoUit = path.join(root, 'src/vakken/epidemiologie/inhoud/videos.json')
if (fs.existsSync(videoBron)) {
  const ruw = JSON.parse(fs.readFileSync(videoBron, 'utf8').replace(/^\uFEFF/, ''))
  const videos = {}
  const vfout = []
  for (const lijst of Object.values(ruw))
    for (const v of lijst) {
      const sectie = I.sectieBijKop(Number(String(v.hoofdstuk).replace(/\D/g, '')), v.kop)
      if (!sectie) vfout.push(`video ${v.id}: kop "${v.kop}" niet gevonden`)
      else if (!KANALEN.includes(v.kanaal)) vfout.push(`video ${v.id}: kanaal ${v.kanaal} niet goedgekeurd (overgeslagen)`)
      else (videos[sectie] ??= []).push(Object.fromEntries(Object.entries({ id: v.id, start: v.start, einde: v.einde, titel: v.titel, kanaal: v.kanaal, dekt: v.dekt, mist: v.mist, bij: v.bij }).filter(([, w]) => w !== undefined && w !== '')))
    }
  for (const m of vfout) console.log(`let op: ${m}`)
  console.log(`Video's: ${Object.values(videos).flat().length} bij ${Object.keys(videos).length} secties`)
  if (!droog) fs.writeFileSync(videoUit, `${JSON.stringify(videos, null, 1)}\n`, 'utf8')
}
