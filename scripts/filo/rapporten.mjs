// Controle van Filosofie (ATHF, tandheelkunde) voor `npm run validate`.
//   node scripts/filo/rapporten.mjs --valideer
// Fase 1: 1. de samenvatting bestaat en heeft FI0–FI11 plus FIZ1–FIZ3, elk met secties;
//         2. sectie-id's zijn uniek en hebben de vorm fi<H>-<slug> / fiz<n>-<slug>;
//         3. er zijn precies 4 figuren en elk staat in public/figs-filo/.
/* global process */
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '../..')
const pad = path.join(root, 'src/vakken/filosofie/inhoud/samenvatting.json')
const fouten = []
if (!fs.existsSync(pad)) {
  console.error('filo: samenvatting ontbreekt (draai python scripts/filo/extract_samenvatting.py)')
  process.exit(1)
}
const sam = JSON.parse(fs.readFileSync(pad, 'utf8'))
const verwacht = Array.from({ length: 12 }, (_, i) => `FI${i}`)
const ids = (sam.hoofdstukken ?? []).map((h) => h.id)
if (JSON.stringify(ids) !== JSON.stringify(verwacht)) fouten.push(`hoofdstukken ${ids.join(',')} in plaats van FI0–FI11`)
const delen = [...(sam.hoofdstukken ?? []), sam.grotelijn, sam.oefenvragen, sam.nietverwerkt]
for (const [i, h] of delen.entries()) {
  if (!h) { fouten.push(`deel ${i} ontbreekt (grote lijn, oefenvragen of niet verwerkt)`); continue }
  if (!h.secties?.length) fouten.push(`${h.id}: geen secties`)
}
const gezien = new Set()
for (const h of delen.filter(Boolean))
  for (const s of h.secties ?? []) {
    if (gezien.has(s.id)) fouten.push(`dubbele sectie-id ${s.id}`)
    gezien.add(s.id)
    const pre = h.id.toLowerCase()
    if (!new RegExp(`^${pre}-[a-z0-9-]+$`).test(s.id)) fouten.push(`sectie-id ${s.id} past niet bij ${h.id}`)
    if (!s.blokken?.length) fouten.push(`${s.id}: leeg`)
  }
const figs = delen.filter(Boolean).flatMap((h) => h.secties.flatMap((s) => s.blokken.filter((b) => b.t === 'figuur').map((b) => b.bestand)))
if (new Set(figs).size !== 4) fouten.push(`${new Set(figs).size} figuren in plaats van 4`)
for (const f of figs) if (!fs.existsSync(path.join(root, 'public/figs-filo', f))) fouten.push(`figuur ontbreekt in public/figs-filo: ${f}`)
console.log(`filo: ${delen.length} delen, ${gezien.size} secties, ${new Set(figs).size} figuren`)
if (fouten.length) {
  console.error('filo: ' + fouten.join('\nfilo: '))
  process.exitCode = 1
}
