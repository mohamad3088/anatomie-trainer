// Neemt de video-koppelingen van Biologie THK over (bron: ../voorstellen/biologie-thk/videos.json, alleen lezen).
//   node scripts/thkbio/videos.mjs          → schrijft src/vakken/biologie-thk/inhoud/videos.json (sectie-id → video's)
//   node scripts/thkbio/videos.mjs --droog  → alleen controleren
// Elke koppeling moet een bestaande kop hebben (sectieVan in bank.ts), een goedgekeurd kanaal, embedOk en een geldig id.
// Een fout stopt het schrijven. Dezelfde video bij dezelfde sectie (zelfde start) komt er één keer in.
import fs from 'node:fs'
import path from 'node:path'
import { createServer } from 'vite'

const root = path.resolve(import.meta.dirname, '../..')
const bron = path.resolve(root, '../voorstellen/biologie-thk/videos.json')
const uit = path.join(root, 'src/vakken/biologie-thk/inhoud/videos.json')
const droog = process.argv.includes('--droog')
const KANALEN = new Set(['Ninja Nerd', 'Kenhub', 'Professor Dave Explains'])

const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } })
const B = await server.ssrLoadModule('/src/vakken/biologie-thk/bank.ts')
await server.close()

const lijst = JSON.parse(fs.readFileSync(bron, 'utf8').replace(/^\uFEFF/, ''))
const fouten = []
const perSectie = {}
for (const [i, v] of lijst.entries()) {
  const waar = `#${i + 1} ${v.youtubeId} (${v.hoofdstuk} "${v.sectie}")`
  const sectie = B.sectieVan(v.hoofdstuk, v.sectie)
  if (!sectie) { fouten.push(`${waar}: kop niet gevonden`); continue }
  if (!KANALEN.has(v.kanaal)) { fouten.push(`${waar}: kanaal ${v.kanaal} niet goedgekeurd`); continue }
  if (v.embedOk !== true) { fouten.push(`${waar}: inbedden niet bevestigd`); continue }
  if (!/^[A-Za-z0-9_-]{11}$/.test(v.youtubeId)) { fouten.push(`${waar}: ongeldig id`); continue }
  if (v.start != null && v.eind != null && !(v.eind > v.start)) { fouten.push(`${waar}: eind ≤ start`); continue }
  const rij = (perSectie[sectie] ??= [])
  if (rij.some((x) => x.id === v.youtubeId && (x.start ?? 0) === (v.start ?? 0))) continue
  rij.push({ id: v.youtubeId, ...(v.start ? { start: v.start } : {}), ...(v.eind ? { einde: v.eind } : {}), titel: v.titel, kanaal: v.kanaal, ...(v.dekt ? { dekt: v.dekt } : {}), ...(v.mist ? { mist: v.mist } : {}) })
}
for (const rij of Object.values(perSectie)) rij.sort((a, b) => (a.start ?? 0) - (b.start ?? 0))
const n = Object.values(perSectie).reduce((s, r) => s + r.length, 0)
console.log(`${lijst.length} koppelingen gelezen → ${n} video's in ${Object.keys(perSectie).length} secties`)
if (fouten.length) { console.error(fouten.join('\n')); process.exit(1) }
if (!droog) { fs.writeFileSync(uit, JSON.stringify(perSectie, null, 1) + '\n'); console.log(`geschreven: ${path.relative(root, uit)}`) }
