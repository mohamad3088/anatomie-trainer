// Neemt de video-koppelingen van MFP bloedsomloop over (bron: ../voorstellen/videos_bloedsomloop.json, alleen lezen;
// sleutel = sectie-id, per video hoofdstuk, kop, id, start, einde, titel, kanaal, dekt, mist).
//   node scripts/bloed/videos.mjs          → schrijft src/vakken/bloedsomloop/inhoud/videos.json (sectie-id → video's)
//   node scripts/bloed/videos.mjs --droog  → alleen controleren
// Elke sectie moet bestaan, het kanaal goedgekeurd zijn (alleen Ninja Nerd en Professor Dave Explains), het id geldig en
// einde > start. `mist` (wat de video niet of anders zegt dan de cursus) blijft staan: Lezen en Video's tonen het.
// Een fout stopt het schrijven. Ontbreekt de bron, dan meldt het script dat en schrijft het niets.
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '../..')
const bron = path.resolve(root, '../voorstellen/videos_bloedsomloop.json')
const uit = path.join(root, 'src/vakken/bloedsomloop/inhoud/videos.json')
const droog = process.argv.includes('--droog')
const KANALEN = new Set(['Ninja Nerd', 'Professor Dave Explains'])

if (!fs.existsSync(bron)) {
  console.log(`bron ontbreekt (${bron}): video's niet bijgewerkt`)
  process.exit(0)
}
const sv = JSON.parse(fs.readFileSync(path.join(root, 'src/vakken/bloedsomloop/inhoud/samenvatting.json'), 'utf8'))
const secties = new Set(sv.hoofdstukken.flatMap((h) => h.secties.map((s) => s.id)))
const ruw = JSON.parse(fs.readFileSync(bron, 'utf8').replace(/^\uFEFF/, ''))
const fouten = []
const perSectie = {}
let gelezen = 0
for (const [sectie, lijst] of Object.entries(ruw)) {
  if (!secties.has(sectie)) { fouten.push(`${sectie}: sectie bestaat niet`); continue }
  for (const v of lijst) {
    gelezen++
    const waar = `${sectie} ${v.id}@${v.start ?? 0}`
    if (!KANALEN.has(v.kanaal)) { fouten.push(`${waar}: kanaal ${v.kanaal} niet goedgekeurd`); continue }
    if (!/^[A-Za-z0-9_-]{11}$/.test(v.id ?? '')) { fouten.push(`${waar}: ongeldig id`); continue }
    if (v.start != null && v.einde != null && !(v.einde > v.start)) { fouten.push(`${waar}: einde ≤ start`); continue }
    if (!v.titel) { fouten.push(`${waar}: titel ontbreekt`); continue }
    const rij = (perSectie[sectie] ??= [])
    if (rij.some((x) => x.id === v.id && (x.start ?? 0) === (v.start ?? 0))) continue
    rij.push({ id: v.id, ...(v.start != null && (v.start > 0 || v.einde) ? { start: v.start } : {}), ...(v.einde ? { einde: v.einde } : {}), titel: v.titel, kanaal: v.kanaal, ...(v.dekt ? { dekt: v.dekt } : {}), ...(v.mist ? { mist: v.mist } : {}), ...(v.bij ? { bij: v.bij } : {}) })
  }
}
for (const rij of Object.values(perSectie)) rij.sort((a, b) => (a.start ?? 0) - (b.start ?? 0))
const n = Object.values(perSectie).reduce((s, r) => s + r.length, 0)
console.log(`${gelezen} koppelingen gelezen → ${n} video's in ${Object.keys(perSectie).length} secties`)
if (fouten.length) { console.error(fouten.join('\n')); process.exit(1) }
if (!droog) { fs.writeFileSync(uit, JSON.stringify(perSectie, null, 1) + '\n'); console.log(`geschreven: ${path.relative(root, uit)}`) }
