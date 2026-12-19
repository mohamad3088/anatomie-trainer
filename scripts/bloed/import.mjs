// Neemt de vragenbank van MFP bloedsomloop over, zonder de inhoud te wijzigen. Leest alleen de bronmap.
//   node scripts/bloed/import.mjs            → schrijft src/vakken/bloedsomloop/data/bank.json
//   node scripts/bloed/import.mjs --droog    → alleen controleren (ook in `npm run validate`)
//   node scripts/bloed/import.mjs --bron <map>
// Bron: ../2e bachelor/MFP bloedsomloop/vragen/H1.json … H16.json + UITZONDERINGEN_*.json (formaat: FORMAAT.md daar).
// Zod-schema's en de controle staan in src/vakken/bloedsomloop/schema.ts (schema, dubbele id's, bestaande secties,
// precies één juiste optie, unieke opties, gewichten = punten). Eén fout = niets geschreven.
// Het modelantwoord van een open vraag krijgt er `model` bij: dezelfde blokken als de samenvatting (KaTeX, lijsten).
import fs from 'node:fs'
import path from 'node:path'
import { createServer } from 'vite'
import { naarBlokken } from './markdown.mjs'

const root = path.resolve(import.meta.dirname, '../..')
const arg = (naam) => { const i = process.argv.indexOf(naam); return i >= 0 ? process.argv[i + 1] : undefined }
const bron = path.resolve(arg('--bron') ?? path.join(root, '../2e bachelor/MFP bloedsomloop/vragen'))
const uit = path.join(root, 'src/vakken/bloedsomloop/data/bank.json')
const droog = process.argv.includes('--droog')

const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } })
const [S, I] = await Promise.all([server.ssrLoadModule('/src/vakken/bloedsomloop/schema.ts'), server.ssrLoadModule('/src/vakken/bloedsomloop/inhoud.ts')])
await server.close()

const lees = (f) => JSON.parse(fs.readFileSync(path.join(bron, f), 'utf8').replace(/^\uFEFF/, ''))
const namen = fs.existsSync(bron) ? fs.readdirSync(bron) : []
const fouten = []
const meldingen = []
const bestanden = {}
const uitz = {}
for (const f of namen) {
  try {
    if (/^H\d+\.json$/.test(f)) bestanden[f] = lees(f)
    else if (/^UITZONDERINGEN_.*\.json$/.test(f)) uitz[f] = lees(f)
  } catch (e) {
    fouten.push(`${f}: geen geldige JSON (${e.message})`)
  }
}
for (let h = 1; h <= 16; h++) if (!bestanden[`H${h}.json`]) fouten.push(`H${h}.json ontbreekt in ${bron}`)

const r = S.controleerBank(bestanden, new Set(I.SECTIES.keys()), uitz)
fouten.push(...r.fouten)

// meldingen (geen fout): raadbaarheid en verdeling van het juiste antwoord
for (const h of r.hoofdstukken) {
  const mcs = [...h.mc, ...h.casussen.flatMap((c) => c.deelvragen)]
  const langst = mcs.filter((v) => v.opties[v.juist].length >= Math.max(...v.opties.map((o) => o.length))).length
  if (mcs.length && langst / mcs.length > 0.4) meldingen.push(`H${h.hoofdstuk}: in ${Math.round((100 * langst) / mcs.length)} % van de meerkeuzevragen is de juiste optie de langste`)
  const per = [0, 1, 2, 3].map((i) => mcs.filter((v) => v.juist === i).length)
  if (Math.max(...per) > 0.4 * mcs.length) meldingen.push(`H${h.hoofdstuk}: juiste optie ongelijk verdeeld over A–D (${per.join('/')})`)
}

const telling = (h) => ({ mc: h.mc.length, stellingen: h.stellingen.length, casussen: h.casussen.length, deelvragen: h.casussen.reduce((a, c) => a + c.deelvragen.length, 0), open: h.open.length, kernfeiten: h.kernfeiten.length })
for (const h of r.hoofdstukken) {
  const t = telling(h)
  console.log(`H${h.hoofdstuk}: ${t.mc} mc, ${t.stellingen} stellingen, ${t.casussen} casussen (${t.deelvragen} deelvragen), ${t.open} open, ${t.kernfeiten} kernfeiten`)
}
const som = r.hoofdstukken.map(telling).reduce((a, t) => Object.fromEntries(Object.keys(t).map((k) => [k, (a[k] ?? 0) + t[k]])), {})
console.log(`samen: ${som.mc + som.stellingen + som.deelvragen + som.open} vragen (${som.mc} mc, ${som.stellingen} stellingen, ${som.deelvragen} casusdeelvragen in ${som.casussen} casussen, ${som.open} open) + ${som.kernfeiten} kernfeiten; ${r.uitzonderingen.length} uitzonderingen`)
for (const m of meldingen) console.log(`let op: ${m}`)

if (fouten.length) {
  console.error(fouten.slice(0, 80).join('\n'))
  if (fouten.length > 80) console.error(`… en nog ${fouten.length - 80}`)
  console.error(`${fouten.length} fout(en): niets geschreven`)
  process.exitCode = 1
} else if (!droog) {
  const data = {
    hoofdstukken: r.hoofdstukken.map((h) => ({ ...h, open: h.open.map((o) => ({ ...o, model: naarBlokken(o.modelantwoord) })) })),
    uitzonderingen: r.uitzonderingen,
  }
  fs.mkdirSync(path.dirname(uit), { recursive: true })
  fs.writeFileSync(uit, `${JSON.stringify(data)}\n`, 'utf8')
  console.log(`geschreven: ${path.relative(root, uit)}`)
}
