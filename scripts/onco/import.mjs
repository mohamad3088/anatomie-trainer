// Neemt de oncologie-vragenbank over zonder de inhoud te wijzigen. Leest alleen de bronmap.
//   node scripts/onco/import.mjs                  -> schrijft src/vakken/oncologie/inhoud/{vragen,open,misvattingen,oefeningen,families,elementen,kruis,oud}.json
//   node scripts/onco/import.mjs --droog          -> alleen controleren
//   node scripts/onco/import.mjs --bron <map>     -> andere bronmap (bv. om te testen)
// Bron: ../3e bachelor/Oncologie/vragen/  (formaat: FORMAAT.md in die map). Bestanden die nog niet bestaan worden overgeslagen
// (andere agents schrijven ze); er verschijnt dan een lege lijst. Een fout in de bestaande bestanden stopt het script.
import fs from 'node:fs'
import path from 'node:path'
import { createServer } from 'vite'

const root = path.resolve(import.meta.dirname, '../..')
const arg = (naam) => { const i = process.argv.indexOf(naam); return i >= 0 ? process.argv[i + 1] : undefined }
const bron = path.resolve(arg('--bron') ?? path.join(root, '../3e bachelor/Oncologie/vragen'))
const uit = path.join(root, 'src/vakken/oncologie/inhoud')
const droog = process.argv.includes('--droog')

const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } })
const I = await server.ssrLoadModule('/src/vakken/oncologie/inhoud.ts')
await server.close()

const fouten = []
const meldingen = []
const fout = (bestand, id, tekst) => fouten.push(`${bestand} ${id ?? ''}: ${tekst}`.replace(/\s+:/, ':'))

const bestanden = fs.existsSync(bron) ? fs.readdirSync(bron) : []
const natuurlijk = (a, b) => a.localeCompare(b, 'nl', { numeric: true })
const soorten = {
  vragen: /^H\d+(_[A-Za-z0-9]+)?\.json$/,
  open: /^OPEN_H\d+(_[A-Za-z0-9]+)?\.json$/,
  misvattingen: /^MISVATTINGEN_H\d+(_[A-Za-z0-9]+)?\.json$/,
  oefeningen: /^OEFENINGEN_H\d+(_[A-Za-z0-9]+)?\.json$/,
  families: /^FAMILIES_H\d+(_[A-Za-z0-9]+)?\.json$/,
  elementen: /^ELEMENTEN_H\d+(_[A-Za-z0-9]+)?\.json$/,
  kruis: /^KRUIS(_[A-Za-z0-9]+)?\.json$/,
  oud: /^OUD(_[A-Za-z0-9]+)?\.json$/,
}

function lees(naam) {
  const lijst = []
  for (const f of bestanden.filter((b) => soorten[naam].test(b)).sort(natuurlijk)) {
    let data
    try {
      data = JSON.parse(fs.readFileSync(path.join(bron, f), 'utf8').replace(/^﻿/, ''))
    } catch (e) {
      fout(f, '', `geen geldige JSON (${e.message})`)
      continue
    }
    const rijen = Array.isArray(data) ? data : data.vragen ?? data.items ?? data.open ?? data.families ?? data.elementen ?? data.misvattingen ?? data.oefeningen
    if (!Array.isArray(rijen)) {
      fout(f, '', 'geen lijst')
      continue
    }
    for (const r of rijen) lijst.push({ ...r, __bestand: f })
  }
  return lijst
}

/** kop -> sectie-id; `bron` ("H5 › Differentiatiegraad") dient als reserve */
function sectieVan(r, hoofdstuk) {
  const kop = r.kop ?? (typeof r.bron === 'string' && r.bron.includes('›') ? r.bron.split('›').pop().trim() : undefined)
  if (!kop) return undefined
  return I.sectieBijKop(hoofdstuk, kop)
}

const uniek = new Set()
function eenId(r, voorvoegsel) {
  if (typeof r.id !== 'string' || !r.id) return fout(r.__bestand, '?', 'geen id'), false
  if (voorvoegsel && !r.id.startsWith(voorvoegsel)) fout(r.__bestand, r.id, `id begint niet met ${voorvoegsel}`)
  if (uniek.has(r.id)) return fout(r.__bestand, r.id, 'dubbele id'), false
  uniek.add(r.id)
  return true
}
const hoofdstukGeldig = (r) => Number.isInteger(r.hoofdstuk) && r.hoofdstuk >= 1 && r.hoofdstuk <= 10
const schoon = ({ __bestand, ...rest }) => rest

const resultaat = {}

// ---- vragen (H{n}.json en KRUIS.json) ----
function mcControle(r, bestand) {
  if (!Array.isArray(r.opties)) return fout(bestand, r.id, 'opties ontbreken')
  const n = r.type === 'juistfout' ? 2 : 5
  if (r.type !== 'mc' && r.type !== 'juistfout') fout(bestand, r.id, `onbekend type ${r.type}`)
  if (r.opties.length !== n) fout(bestand, r.id, `${r.type} heeft ${r.opties.length} opties (moet ${n})`)
  if (new Set(r.opties.map((o) => String(o).trim())).size !== r.opties.length) fout(bestand, r.id, 'twee opties met dezelfde tekst')
  if (!Number.isInteger(r.juist) || r.juist < 0 || r.juist >= r.opties.length) fout(bestand, r.id, `juist (${r.juist}) ligt buiten de opties`)
  if (!Array.isArray(r.waarom) || r.waarom.length !== r.opties.length) fout(bestand, r.id, 'waarom moet één regel per optie hebben')
  if (typeof r.vraag !== 'string' || r.vraag.trim().length < 10) fout(bestand, r.id, 'vraag ontbreekt')
}
function vragenVerwerken(naam, voorvoegsel) {
  const rijen = lees(naam)
  const klaar = []
  for (const r of rijen) {
    if (!eenId(r, voorvoegsel)) continue
    const h = Array.isArray(r.hoofdstukken) ? r.hoofdstukken[0] : r.hoofdstuk
    const rr = { ...r, hoofdstuk: h }
    if (!hoofdstukGeldig(rr)) { fout(r.__bestand, r.id, `hoofdstuk ${h} ongeldig`); continue }
    const ook = (Array.isArray(r.hoofdstukken) ? r.hoofdstukken.slice(1) : r.ook) ?? undefined
    mcControle(rr, r.__bestand)
    const sectie = sectieVan(rr, h)
    if (!sectie) { fout(r.__bestand, r.id, `kop "${r.kop}" niet gevonden in H${h}`); continue }
    klaar.push(schoon({ ...rr, hoofdstukken: undefined, sectie, ...(ook?.length ? { ook } : {}) }))
  }
  return klaar
}
resultaat.vragen = vragenVerwerken('vragen', 'on-h').sort((a, b) => natuurlijk(a.id, b.id))
resultaat.kruis = vragenVerwerken('kruis', 'on-kr').sort((a, b) => natuurlijk(a.id, b.id))
for (const v of [...resultaat.vragen, ...resultaat.kruis]) {
  v.hoofdstukken = undefined
  delete v.hoofdstukken
}

// ---- open vragen ----
resultaat.open = []
for (const r of lees('open')) {
  if (!eenId(r, 'on-open')) continue
  if (!hoofdstukGeldig(r)) { fout(r.__bestand, r.id, 'hoofdstuk ongeldig'); continue }
  if (!Array.isArray(r.puntenlijst) || r.puntenlijst.length < 3) fout(r.__bestand, r.id, 'puntenlijst te kort')
  const som = (r.puntenlijst ?? []).reduce((a, p) => a + (p.gewicht ?? 0), 0)
  if (Math.abs(som - r.punten) > 0.001) fout(r.__bestand, r.id, `som gewichten (${som}) is niet gelijk aan punten (${r.punten})`)
  if (typeof r.modelantwoord !== 'string' || r.modelantwoord.length < 30) fout(r.__bestand, r.id, 'modelantwoord ontbreekt')
  const sectie = sectieVan(r, r.hoofdstuk)
  if (!sectie) { fout(r.__bestand, r.id, `kop "${r.kop}" niet gevonden in H${r.hoofdstuk}`); continue }
  resultaat.open.push(schoon({ ...r, sectie }))
}

// ---- misvattingen ----
resultaat.misvattingen = []
for (const r of lees('misvattingen')) {
  if (!eenId(r, 'on-mis')) continue
  if (!hoofdstukGeldig(r)) { fout(r.__bestand, r.id, 'hoofdstuk ongeldig'); continue }
  for (const v of ['misvatting', 'juist', 'waarom']) if (typeof r[v] !== 'string' || !r[v].trim()) fout(r.__bestand, r.id, `${v} ontbreekt`)
  if (r.misvatting === r.juist) fout(r.__bestand, r.id, 'misvatting en juist zijn gelijk')
  const sectie = sectieVan(r, r.hoofdstuk)
  if (!sectie) { fout(r.__bestand, r.id, `kop "${r.kop}" niet gevonden in H${r.hoofdstuk}`); continue }
  resultaat.misvattingen.push(schoon({ ...r, sectie }))
}

// ---- oefeningen ----
resultaat.oefeningen = []
for (const r of lees('oefeningen')) {
  if (!eenId(r, 'on-oef')) continue
  if (!hoofdstukGeldig(r)) { fout(r.__bestand, r.id, 'hoofdstuk ongeldig'); continue }
  if (r.type === 'volgorde') { if (!Array.isArray(r.items) || r.items.length < 2) fout(r.__bestand, r.id, 'volgorde heeft minder dan 2 items') }
  else if (r.type === 'koppel') { if (!Array.isArray(r.paren) || r.paren.length < 2) fout(r.__bestand, r.id, 'koppel heeft minder dan 2 paren') }
  else if (r.type === 'tabel') {
    if (!Array.isArray(r.kolommen) || !Array.isArray(r.rijen) || r.rijen.length < 1) fout(r.__bestand, r.id, 'tabel te klein')
    else for (const rij of r.rijen) if (rij.length !== r.kolommen.length) fout(r.__bestand, r.id, `rij "${rij[0]}" heeft ${rij.length} cellen (kolommen: ${r.kolommen.length})`)
  } else fout(r.__bestand, r.id, `onbekend type ${r.type}`)
  const sectie = sectieVan(r, r.hoofdstuk)
  if (!sectie) { fout(r.__bestand, r.id, `kop "${r.kop}" niet gevonden in H${r.hoofdstuk}`); continue }
  resultaat.oefeningen.push(schoon({ ...r, sectie }))
}

// ---- families ----
resultaat.families = []
const familieIds = new Set()
for (const r of lees('families')) {
  if (typeof r.id !== 'string' || !r.id) { fout(r.__bestand, '?', 'geen id'); continue }
  if (!hoofdstukGeldig(r)) { fout(r.__bestand, r.id, 'hoofdstuk ongeldig'); continue }
  let id = r.id
  // dezelfde naam in twee hoofdstukken: het tweede krijgt het hoofdstuknummer erbij
  if (familieIds.has(id)) { id = `${r.id}-h${r.hoofdstuk}`; meldingen.push(`familie ${r.id} komt twee keer voor: de tweede heet nu ${id}`) }
  if (familieIds.has(id)) { fout(r.__bestand, r.id, 'dubbele familie-id'); continue }
  familieIds.add(id)
  if (!Array.isArray(r.leden) || r.leden.length < 2) fout(r.__bestand, r.id, 'minder dan 2 leden')
  for (const l of r.leden ?? []) {
    if (!l.naam || !l.kenmerk || !Array.isArray(l.waarden)) fout(r.__bestand, r.id, `lid "${l.naam}" onvolledig`)
    else if (l.waarden.length !== (r.dimensies ?? []).length) fout(r.__bestand, r.id, `lid "${l.naam}" heeft ${l.waarden.length} waarden voor ${(r.dimensies ?? []).length} dimensies`)
  }
  if (new Set((r.leden ?? []).map((l) => l.naam)).size !== (r.leden ?? []).length) fout(r.__bestand, r.id, 'twee leden met dezelfde naam')
  const sectie = sectieVan(r, r.hoofdstuk)
  if (!sectie) { fout(r.__bestand, r.id, `kop/bron "${r.kop ?? r.bron}" niet gevonden in H${r.hoofdstuk}`); continue }
  resultaat.families.push(schoon({ ...r, id, sectie }))
}

// ---- elementen ----
resultaat.elementen = []
for (const r of lees('elementen')) {
  if (!eenId(r, 'on-el')) continue
  if (!hoofdstukGeldig(r)) { fout(r.__bestand, r.id, 'hoofdstuk ongeldig'); continue }
  if (!r.term || !r.definitie) fout(r.__bestand, r.id, 'term of definitie ontbreekt')
  const sectie = sectieVan(r, r.hoofdstuk)
  if (!sectie) { fout(r.__bestand, r.id, `kop "${r.kop}" niet gevonden in H${r.hoofdstuk}`); continue }
  resultaat.elementen.push(schoon({ ...r, sectie }))
}

// ---- oude examenvragen ----
resultaat.oud = []
for (const r of lees('oud')) {
  if (!eenId(r, 'on-ex')) continue
  if (!['huidig', 'oud-vak'].includes(r.set)) fout(r.__bestand, r.id, `set moet huidig of oud-vak zijn (${r.set})`)
  if (!r.herkomst || !Number.isInteger(r.jaar)) fout(r.__bestand, r.id, 'herkomst of jaar ontbreekt')
  const open = Array.isArray(r.puntenlijst)
  if (!open) {
    if (!Array.isArray(r.opties) || r.opties.length < 2) fout(r.__bestand, r.id, 'opties ontbreken')
    else {
      if (new Set(r.opties.map((o) => String(o).trim())).size !== r.opties.length) fout(r.__bestand, r.id, 'twee opties met dezelfde tekst')
      if (r.juist !== null && (!Number.isInteger(r.juist) || r.juist < 0 || r.juist >= r.opties.length)) fout(r.__bestand, r.id, 'juist ligt buiten de opties')
      if (!Array.isArray(r.waarom) || r.waarom.length !== r.opties.length) fout(r.__bestand, r.id, 'waarom moet één regel per optie hebben')
    }
  } else {
    const som = r.puntenlijst.reduce((a, p) => a + (p.gewicht ?? 0), 0)
    if (r.punten !== undefined && Math.abs(som - r.punten) > 0.001) fout(r.__bestand, r.id, `som gewichten (${som}) is niet gelijk aan punten (${r.punten})`)
  }
  let sectie = ''
  if (hoofdstukGeldig(r)) {
    sectie = r.kop ? sectieVan(r, r.hoofdstuk) ?? '' : ''
    if (r.kop && !sectie) { fout(r.__bestand, r.id, `kop "${r.kop}" niet gevonden in H${r.hoofdstuk}`); continue }
  } else if (r.set === 'huidig') { fout(r.__bestand, r.id, 'een vraag uit de huidige leerstof heeft een hoofdstuk nodig'); continue }
  resultaat.oud.push(schoon({ ...r, hoofdstuk: hoofdstukGeldig(r) ? r.hoofdstuk : 0, sectie }))
}

for (const m of meldingen) console.log(`let op: ${m}`)
if (fouten.length) {
  console.error(`${fouten.length} fouten, niets geschreven:\n${fouten.slice(0, 80).join('\n')}${fouten.length > 80 ? `\n… en ${fouten.length - 80} andere` : ''}`)
  process.exit(1)
}
for (const [naam, lijst] of Object.entries(resultaat)) {
  const per = {}
  for (const x of lijst) per[x.hoofdstuk] = (per[x.hoofdstuk] ?? 0) + 1
  console.log(`${naam.padEnd(13)} ${String(lijst.length).padStart(5)}   ${Object.entries(per).map(([h, n]) => `H${h}:${n}`).join(' ')}`)
  if (!droog) fs.writeFileSync(path.join(uit, `${naam}.json`), `${JSON.stringify(lijst, null, 1)}\n`, 'utf8')
}
if (!bestanden.length) console.log('let op: de bronmap bestaat niet of is leeg; alle lijsten zijn leeg.')
