// Controle van Ziekteleer spijsvertering (voor `npm run validate`, zodra het vak in scripts/validate.ts staat).
//   node scripts/spijs/rapporten.mjs --valideer
// 1. elke figuur uit de samenvatting staat in public/figs-spijs/;
// 2. de vragenbank in de bronmap is geldig (scripts/spijs/import.mjs --droog: Zod, koppen, fiches, figuren, ids).
/* global process */
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '../..')
const sam = JSON.parse(fs.readFileSync(path.join(root, 'src/vakken/spijs/inhoud/samenvatting.json'), 'utf8'))
const delen = [...sam.hoofdstukken, sam.grotelijn, sam.oefenvragen, sam.nietverwerkt]
const figs = delen.flatMap((h) => h.secties.flatMap((s) => s.blokken.filter((b) => b.t === 'figuur').map((b) => b.bestand)))
const weg = figs.filter((f) => !fs.existsSync(path.join(root, 'public/figs-spijs', f)))
let fout = 0
if (weg.length) { console.error('spijs: figuren ontbreken in public/figs-spijs:', weg.join(', ')); fout = 1 }
console.log(`spijs: ${delen.length} delen, ${delen.reduce((n, h) => n + h.secties.length, 0)} secties, ${new Set(figs).size} figuren`)
if (process.argv.includes('--valideer')) {
  const r = spawnSync(process.execPath, [path.join(root, 'scripts/spijs/import.mjs'), '--droog'], { stdio: 'inherit', cwd: root })
  if (r.status) fout = 1
}
process.exitCode = fout
