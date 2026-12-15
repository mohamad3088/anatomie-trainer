// Neemt de examenbank van Biostatistiek over, zonder de inhoud te wijzigen. Leest alleen de bronmap.
//   node scripts/biostat/import.mjs            → schrijft src/vakken/biostatistiek/data/{bank,misvattingen,casussen}.json
//   node scripts/biostat/import.mjs --droog    → alleen controleren
// Bron: ../2e bachelor/Biostatistiek/vragen/{bank,misvattingen,casussen}.json (schema's: src/vakken/biostatistiek/schema.ts)
import fs from 'node:fs'
import path from 'node:path'
import { createServer } from 'vite'

const root = path.resolve(import.meta.dirname, '../..')
const bron = path.resolve(root, '../2e bachelor/Biostatistiek/vragen')
const uit = path.join(root, 'src/vakken/biostatistiek/data')
const droog = process.argv.includes('--droog')

const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } })
const [S, I] = await Promise.all([server.ssrLoadModule('/src/vakken/biostatistiek/schema.ts'), server.ssrLoadModule('/src/vakken/biostatistiek/inhoud.ts')])
await server.close()

const fouten = []
const meldingen = []
for (const [naam, schema, sleutel] of [['bank', S.BankSchema, 'vragen'], ['misvattingen', S.MisvattingenSchema, 'groepen'], ['casussen', S.CasussenSchema, 'casussen']]) {
  const pad = path.join(bron, `${naam}.json`)
  if (!fs.existsSync(pad)) {
    meldingen.push(`${naam}.json ontbreekt in de bron: niets gewijzigd`)
    continue
  }
  const tekst = fs.readFileSync(pad, 'utf8').replace(/^﻿/, '')
  const data = JSON.parse(tekst)
  const r = schema.safeParse(data)
  if (!r.success) {
    fouten.push(...r.error.issues.slice(0, 40).map((i) => `${naam}.json ${i.path.join('.')} (${data[sleutel]?.[i.path[1]]?.id ?? '?'}): ${i.message}`))
    continue
  }
  const rijen = naam === 'casussen' ? data.casussen.flatMap((c) => c.vragen) : data[sleutel]
  for (const v of rijen) if (!I.sectieBijKop(v.hoofdstuk, v.sectie)) meldingen.push(`${v.id}: kop "${v.sectie}" niet gevonden in H${v.hoofdstuk} (de app toont de eerste sectie van het hoofdstuk)`)
  if (/\$[^$\n]+\$/.test(tekst)) meldingen.push(`${naam}.json bevat $-formules: die worden niet als formule getoond`)
  console.log(`${naam}: ${data[sleutel].length} ${sleutel}${naam === 'casussen' ? `, ${rijen.length} vragen` : ''}`)
  if (!droog) fs.writeFileSync(path.join(uit, `${naam}.json`), `${JSON.stringify(data, null, 1)}\n`, 'utf8')
}
for (const m of meldingen) console.log(`let op: ${m}`)
if (fouten.length) {
  console.error(fouten.join('\n'))
  process.exitCode = 1
}
