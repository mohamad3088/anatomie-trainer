// Neemt de vragenbank van Medische praktijkvoering over zonder de inhoud te wijzigen. Leest alleen de bronmap.
//   node scripts/mpv/import.mjs                → schrijft src/vakken/mpv/data/bank.json (+ inhoud/videos.json)
//   node scripts/mpv/import.mjs --droog        → alleen controleren, niets schrijven
//   node scripts/mpv/import.mjs --bron <map>   → andere bronmap (bv. om te testen)
// Bron: ../2e bachelor/Medische praktijkvoering/vragen/ (formaat: FORMAAT.md daar): VIGNETTES_*.json, OUD*.json, OPEN*.json,
// FLASHCARDS*.json, MODELKAARTEN*.json. Ontbrekende bestanden = melding (lege lijst). Een fout in een bestaand bestand
// (Zod, dubbele id, kop niet in de samenvatting) stopt het script: dan wordt niets geschreven.
/* global process */
import fs from 'node:fs'
import path from 'node:path'
import { createServer } from 'vite'

const root = path.resolve(import.meta.dirname, '../..')
const VAK = '../2e bachelor/Medische praktijkvoering'
const arg = (naam) => {
  const i = process.argv.indexOf(naam)
  return i >= 0 ? process.argv[i + 1] : undefined
}
const bron = path.resolve(arg('--bron') ?? path.join(root, VAK, 'vragen'))
const uit = path.join(root, 'src/vakken/mpv/data/bank.json')
const droog = process.argv.includes('--droog')

const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } })
const laad = (p) => server.ssrLoadModule(`/src/${p}`)
const [S, I] = await Promise.all([laad('vakken/mpv/schema.ts'), laad('vakken/mpv/inhoud.ts')])
await server.close()

const fouten = []
const meldingen = []
const fout = (f, id, t) => fouten.push(`${f}${id ? ` ${id}` : ''}: ${t}`)
const meld = (f, id, t) => meldingen.push(`${f}${id ? ` ${id}` : ''}: ${t}`)
const lees = (f) => JSON.parse(fs.readFileSync(path.join(bron, f), 'utf8').replace(/^\uFEFF/, ''))

const namen = fs.existsSync(bron) ? fs.readdirSync(bron).filter((f) => f.endsWith('.json')) : []
const bank = { bestanden: [], vignettes: [], oud: [], open: [], flashcards: [], modelkaarten: [] }
const ids = new Map()
// een ###/####-kop van een hoofdstuk, of (oude vragen) een thema uit Z2
const kopBestaat = (h, kop) => !!I.sectieBijKop(h, kop)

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
      if (soort === 'open') {
        for (const b of v.bouwstenen) {
          if (ids.has(b.id)) fout(f, b.id, `bouwsteen-id dubbel (ook in ${ids.get(b.id)})`)
          ids.set(b.id, f)
        }
      } else if ('kop' in v && 'hoofdstuk' in v && !kopBestaat(v.hoofdstuk, v.kop)) fout(f, v.id, `kop "${v.kop}" niet gevonden in H${v.hoofdstuk}`)
      bank[soort].push(v)
    }
  }
}

// modelkaarten: de casusvraag moet bestaan
const vraagIds = new Set([...bank.vignettes, ...bank.oud].map((v) => v.id))
for (const m of bank.modelkaarten) if (m.vraag && !vraagIds.has(m.vraag)) meld('MODELKAARTEN', m.id, `vraag ${m.vraag} bestaat (nog) niet in de bank`)
// oude vragen: elk thema van deel B/C uit Z2 telt mee in het rapport (scripts/mpv/rapporten.mjs)
const onbekendThema = bank.oud.filter((o) => !I.OEFENVRAGEN.secties.some((s) => s.titel === o.thema))
for (const o of onbekendThema.slice(0, 10)) meld('OUD', o.id, `thema "${o.thema}" is geen ####-kop van Z2`)

for (const m of meldingen) console.log(`let op: ${m}`)
console.log(`MPV-bank: ${Object.entries(bank).filter(([k]) => k !== 'bestanden').map(([k, v]) => `${k} ${v.length}`).join(', ')} (uit ${bank.bestanden.length} bestanden)`)
if (fouten.length) {
  console.error(`\n${fouten.length} fout(en), bank.json niet geschreven:\n${fouten.slice(0, 80).join('\n')}`)
  process.exitCode = 1
} else if (!droog) {
  fs.mkdirSync(path.dirname(uit), { recursive: true })
  fs.writeFileSync(uit, `${JSON.stringify(bank, null, 1)}\n`, 'utf8')
  console.log(`Geschreven: ${path.relative(root, uit)}`)
}

// ---------------------------------------------------------------- video's (voorstellen/videos_mpv.json)
// Sleutel per sectie-id (via hoofdstuk + kop), zoals bij zorgtraject. Eerst voorstellen/ in de repo, anders ../voorstellen/.
// Alleen goedgekeurde kanalen (CLAUDE.md, Video-uitleg).
const KANALEN = ['Ninja Nerd', 'Kenhub', 'Professor Dave Explains']
const videoBron = [path.join(root, 'voorstellen/videos_mpv.json'), path.join(root, '../voorstellen/videos_mpv.json')].find((f) => fs.existsSync(f)) ?? ''
const videoUit = path.join(root, 'src/vakken/mpv/inhoud/videos.json')
if (videoBron) {
  const ruw = JSON.parse(fs.readFileSync(videoBron, 'utf8').replace(/^\uFEFF/, ''))
  const videos = {}
  for (const lijst of Array.isArray(ruw) ? [ruw] : Object.values(ruw))
    for (const v of lijst) {
      const sectie = I.sectieBijKop(Number(String(v.hoofdstuk).replace(/\D/g, '')), v.kop)
      if (!sectie) console.log(`let op: video ${v.id}: kop "${v.kop}" niet gevonden`)
      else if (!KANALEN.includes(v.kanaal)) console.log(`let op: video ${v.id}: kanaal ${v.kanaal} niet goedgekeurd (overgeslagen)`)
      else (videos[sectie] ??= []).push(Object.fromEntries(Object.entries({ id: v.id, start: v.start, einde: v.einde, titel: v.titel, kanaal: v.kanaal, dekt: v.dekt, mist: v.mist, bij: v.bij }).filter(([, w]) => w !== undefined && w !== '')))
    }
  console.log(`Video's: ${Object.values(videos).flat().length} bij ${Object.keys(videos).length} secties`)
  if (!droog) fs.writeFileSync(videoUit, `${JSON.stringify(videos, null, 1)}\n`, 'utf8')
} else console.log("Video's: ../voorstellen/videos_mpv.json bestaat nog niet (inhoud/videos.json blijft zoals hij is)")
