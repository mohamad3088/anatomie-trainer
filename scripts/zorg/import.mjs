// Neemt de vragenbank van Heelkundig zorgtraject over zonder de inhoud te wijzigen. Leest alleen de bronmap.
//   node scripts/zorg/import.mjs                → schrijft src/vakken/zorgtraject/data/bank.json (+ inhoud/videos.json)
//   node scripts/zorg/import.mjs --droog        → alleen controleren, niets schrijven
//   node scripts/zorg/import.mjs --bron <map>   → andere bronmap (bv. om te testen)
//   node scripts/zorg/import.mjs --alleen-videos → alleen inhoud/videos.json (de bank wordt wel gecontroleerd, niet geschreven)
// Bron: ../3e bachelor/inleiding tot de anesthesiologie, heelkunde en intensieve geneeskunde/vragen/ (formaat: FORMAAT.md daar).
// Ontbrekende bestanden worden overgeslagen (lege lijst + melding). Een fout in een bestaand bestand stopt het script: dan wordt niets geschreven.
import fs from 'node:fs'
import path from 'node:path'
import { createServer } from 'vite'

const root = path.resolve(import.meta.dirname, '../..')
const VAK = '../3e bachelor/inleiding tot de anesthesiologie, heelkunde en intensieve geneeskunde'
const arg = (naam) => {
  const i = process.argv.indexOf(naam)
  return i >= 0 ? process.argv[i + 1] : undefined
}
const bron = path.resolve(arg('--bron') ?? path.join(root, VAK, 'vragen'))
const uit = path.join(root, 'src/vakken/zorgtraject/data/bank.json')
const droog = process.argv.includes('--droog')
const alleenVideos = process.argv.includes('--alleen-videos')

const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } })
const laad = (p) => server.ssrLoadModule(`/src/${p}`)
const [S, I] = await Promise.all([laad('vakken/zorgtraject/schema.ts'), laad('vakken/zorgtraject/inhoud.ts')])
await server.close()

const fouten = []
const meldingen = []
const fout = (f, id, t) => fouten.push(`${f}${id ? ` ${id}` : ''}: ${t}`)
const meld = (f, id, t) => meldingen.push(`${f}${id ? ` ${id}` : ''}: ${t}`)
const lees = (f) => JSON.parse(fs.readFileSync(path.join(bron, f), 'utf8').replace(/^﻿/, ''))

const namen = fs.existsSync(bron) ? fs.readdirSync(bron).filter((f) => f.endsWith('.json')) : []
const bank = { bestanden: [], mkv: [], stellingen: [], kernfeiten: [], hoofdvragen: [], casussen: [], herkennen: [], medicatie: [], oud: [], oudIndex: [] }
const ids = new Map()

for (const [soort, { patroon, schema }] of Object.entries(S.BESTANDEN)) {
  const lijst = namen.filter((f) => patroon.test(f)).sort()
  if (!lijst.length) meld(soort, '', 'geen bestand gevonden (lege lijst)')
  for (const f of lijst) {
    let ruw
    try {
      ruw = lees(f)
    } catch (e) {
      fout(f, '', `geen geldige JSON (${e.message})`)
      continue
    }
    if (!Array.isArray(ruw)) {
      fout(f, '', 'moet een lijst zijn')
      continue
    }
    bank.bestanden.push(f)
    for (const item of ruw) {
      const r = schema.safeParse(item)
      if (!r.success) {
        for (const i of r.error.issues.slice(0, 5)) fout(f, item?.id, `${i.path.join('.')}: ${i.message}`)
        continue
      }
      const v = r.data
      if (ids.has(v.id)) fout(f, v.id, `id dubbel (ook in ${ids.get(v.id)})`)
      ids.set(v.id, f)
      // de kop moet in de samenvatting bestaan (zo linkt de uitleg naar de juiste sectie)
      if (v.kop && v.hoofdstuk !== undefined && !I.sectieBijKop(v.hoofdstuk, v.kop)) fout(f, v.id, `kop "${v.kop}" niet gevonden in H${v.hoofdstuk}`)
      bank[soort].push(v)
    }
  }
}

// OUD_INDEX.json: elke Z2-vraag 1–130 moet ergens verwerkt zijn, en elke id moet bestaan
if (namen.includes('OUD_INDEX.json')) {
  const r = S.OudIndexSchema.safeParse(lees('OUD_INDEX.json'))
  if (!r.success) for (const i of r.error.issues.slice(0, 10)) fout('OUD_INDEX.json', '', `${i.path.join('.')}: ${i.message}`)
  else {
    bank.oudIndex = r.data
    bank.bestanden.push('OUD_INDEX.json')
    const gedekt = new Set(r.data.map((x) => x.z2))
    const mist = Array.from({ length: 130 }, (_, i) => i + 1).filter((n) => !gedekt.has(n))
    if (mist.length) fout('OUD_INDEX.json', '', `Z2-vragen niet in de index: ${mist.join(', ')}`)
    // ook vragen binnen een casus en bouwstenen mogen in de index staan
    for (const c of bank.casussen) for (const st of c.stappen) for (const v of st.vragen) ids.set(v.id, 'CASUSSEN.json')
    for (const h of bank.hoofdvragen) for (const b of h.bouwstenen) ids.set(b.id, 'HOOFDVRAGEN.json')
    for (const x of r.data) for (const id of x.ids) if (!ids.has(id)) fout('OUD_INDEX.json', `z2 ${x.z2}`, `id ${id} bestaat niet in de bank`)
  }
} else meld('OUD_INDEX.json', '', 'ontbreekt (nog niet gecontroleerd dat alle 130 Z2-vragen verwerkt zijn)')

const r = S.BankSchema.safeParse(bank)
if (!r.success) for (const i of r.error.issues.slice(0, 10)) fout('bank', '', `${i.path.join('.')}: ${i.message}`)

for (const m of meldingen) console.log(`let op: ${m}`)
console.log(`Bank: ${Object.entries(bank).filter(([k]) => k !== 'bestanden').map(([k, v]) => `${k} ${v.length}`).join(', ')} (uit ${bank.bestanden.length} bestanden)`)
if (fouten.length) {
  console.error(`\n${fouten.length} fout(en), bank.json niet geschreven:\n${fouten.slice(0, 80).join('\n')}`)
  process.exitCode = 1
} else if (!droog && !alleenVideos) {
  fs.mkdirSync(path.dirname(uit), { recursive: true })
  fs.writeFileSync(uit, `${JSON.stringify(bank, null, 1)}\n`, 'utf8')
  console.log(`Geschreven: ${path.relative(root, uit)}`)
}

// ---------------------------------------------------------------- video's (../voorstellen/videos_zorgtraject.json)
// Sleutel per sectie-id (via hoofdstuk + kop), zoals bij epidemiologie. Alleen goedgekeurde kanalen.
const KANALEN = ['Ninja Nerd', 'Kenhub', 'Professor Dave Explains']
const videoBron = path.join(root, '../voorstellen/videos_zorgtraject.json')
const videoUit = path.join(root, 'src/vakken/zorgtraject/inhoud/videos.json')
if (fs.existsSync(videoBron)) {
  const ruw = JSON.parse(fs.readFileSync(videoBron, 'utf8').replace(/^﻿/, ''))
  const videos = {}
  for (const lijst of Object.values(ruw))
    for (const v of lijst) {
      const sectie = I.sectieBijKop(Number(String(v.hoofdstuk).replace(/\D/g, '')), v.kop)
      if (!sectie) console.log(`let op: video ${v.id}: kop "${v.kop}" niet gevonden`)
      else if (!KANALEN.includes(v.kanaal)) console.log(`let op: video ${v.id}: kanaal ${v.kanaal} niet goedgekeurd (overgeslagen)`)
      else (videos[sectie] ??= []).push(Object.fromEntries(Object.entries({ id: v.id, start: v.start, einde: v.einde, titel: v.titel, kanaal: v.kanaal, dekt: v.dekt, mist: v.mist, bij: v.bij }).filter(([, w]) => w !== undefined && w !== '')))
    }
  console.log(`Video's: ${Object.values(videos).flat().length} bij ${Object.keys(videos).length} secties`)
  if (!droog) fs.writeFileSync(videoUit, `${JSON.stringify(videos, null, 1)}\n`, 'utf8')
} else console.log("Video's: ../voorstellen/videos_zorgtraject.json bestaat nog niet (inhoud/videos.json blijft leeg)")
