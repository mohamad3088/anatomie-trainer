// Dekkingsrapport van de vragenbank MFP bloedsomloop: elke sectie van H1–H16 met het aantal items of de reden uit de
// uitzonderingen. Logica in src/vakken/bloedsomloop/dekking.ts (ook nagekeken in `npm run validate`).
//   node scripts/bloed/dekking.mjs   → schrijft bronnen/bloedsomloop/dekking.md (gitignored) en faalt bij een gat
import fs from 'node:fs'
import path from 'node:path'
import { createServer } from 'vite'

const root = path.resolve(import.meta.dirname, '../..')
const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } })
const D = await server.ssrLoadModule('/src/vakken/bloedsomloop/dekking.ts')
await server.close()

const d = D.berekenDekking()
const uit = path.join(root, 'bronnen/bloedsomloop/dekking.md')
fs.mkdirSync(path.dirname(uit), { recursive: true })
fs.writeFileSync(uit, `${D.dekkingRapport(d)}\n`, 'utf8')
const fouten = D.dekkingsFouten(d)
console.log(`dekking: ${d.length} secties, ${d.filter((s) => s.totaal).length} met items, ${d.filter((s) => !s.totaal && s.reden).length} met een reden, ${fouten.length} fout(en) → ${path.relative(root, uit)}`)
if (fouten.length) {
  console.error(fouten.join('\n'))
  process.exitCode = 1
}
