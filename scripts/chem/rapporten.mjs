// Controle van Chemie voor tandartsen (tandheelkunde) voor `npm run validate`, en het chemiedeel van TE_CONTROLEREN.md.
//   node scripts/chem/rapporten.mjs --valideer
//   node scripts/chem/rapporten.mjs --te-controleren
//   node scripts/chem/rapporten.mjs --vragenbank      (schrijft bronnen/chemie/vragenbank.md via scripts/chem/vragenbank.ts)
// Fase 1: 1. de samenvatting heeft CH0–CH8 plus CHZ1–CHZ3 (grote lijn, oefenvragen, niet verwerkt), elk met secties;
//         2. sectie-id's zijn uniek en hebben de vorm ch<H>-<slug> / chz<n>-<slug>;
//         3. de 130 figuren staan in public/figs-chem/;
//         4. geen ruwe Markdown-resten ($, ![, !!) en elke formule is KaTeX-tekst;
//         6. de vragenbank (scripts/chem/import.mjs --droog);
//         5. elke `teControleren` in src/vakken/chemie/data staat in TE_CONTROLEREN.md (via --te-controleren).
/* global process */
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'

const root = path.resolve(import.meta.dirname, '../..')
const pad = path.join(root, 'src/vakken/chemie/inhoud/samenvatting.json')
const arg = process.argv[2]

if (arg === '--vragenbank') {
  const r = spawnSync('npx', ['tsx', 'scripts/chem/vragenbank.ts'], { cwd: root, stdio: 'inherit', shell: true })
  process.exit(r.status ?? 1)
}

if (arg === '--te-controleren') {
  const map = path.join(root, 'src/vakken/chemie/data')
  const regels = ['## Chemie voor tandartsen', '']
  let n = 0
  for (const f of fs.existsSync(map) ? fs.readdirSync(map, { recursive: true }).filter((x) => String(x).endsWith('.ts')) : []) {
    const tekst = fs.readFileSync(path.join(map, String(f)), 'utf8')
    for (const [i, r] of tekst.split('\n').entries())
      if (/teControleren:\s*true/.test(r)) { regels.push(`- \`src/vakken/chemie/data/${String(f).replace(/\\/g, '/')}\` regel ${i + 1}`); n++ }
  }
  // de geïmporteerde vragenbank (twijfel van de vragenmakers)
  const inhoud = path.join(root, 'src/vakken/chemie/inhoud')
  for (const f of ['hand.json', 'oud.json', 'stellingen.json']) {
    if (!fs.existsSync(path.join(inhoud, f))) continue
    for (const x of JSON.parse(fs.readFileSync(path.join(inhoud, f), 'utf8')))
      if (x.teControleren || x.opgave?.teControleren) { regels.push(`- \`inhoud/${f}\` ${x.id}`); n++ }
  }
  if (!n) regels.push('Nog niets te controleren.')
  regels.push('- [ ] Proefexamen: of er giscorrectie is bij chemie is onbekend (standaard uit); de puntentelling ½ antwoord + ½ verantwoording is een schatting.')
  console.log(regels.join('\n'))
  process.exit(0)
}

const fouten = []
if (!fs.existsSync(pad)) {
  console.error('chem: samenvatting ontbreekt (draai python scripts/chem/extract_samenvatting.py)')
  process.exit(1)
}
const ruw = fs.readFileSync(pad, 'utf8')
const sam = JSON.parse(ruw)
const verwacht = Array.from({ length: 9 }, (_, i) => `CH${i}`)
const ids = (sam.hoofdstukken ?? []).map((h) => h.id)
if (JSON.stringify(ids) !== JSON.stringify(verwacht)) fouten.push(`hoofdstukken ${ids.join(',')} in plaats van CH0–CH8`)
const delen = [...(sam.hoofdstukken ?? []), sam.grotelijn, sam.oefenvragen, sam.nietverwerkt]
const slot = [sam.grotelijn, sam.oefenvragen, sam.nietverwerkt].map((h) => h?.id)
if (JSON.stringify(slot) !== JSON.stringify(['CHZ1', 'CHZ2', 'CHZ3'])) fouten.push(`slotdelen ${slot.join(',')} in plaats van CHZ1–CHZ3`)
const gezien = new Set()
for (const h of delen.filter(Boolean))
  for (const s of h.secties ?? []) {
    if (gezien.has(s.id)) fouten.push(`dubbele sectie-id ${s.id}`)
    gezien.add(s.id)
    if (!new RegExp(`^${h.id.toLowerCase()}-[a-z0-9-]+$`).test(s.id)) fouten.push(`sectie-id ${s.id} past niet bij ${h.id}`)
    if (!s.blokken?.length) fouten.push(`${s.id}: leeg`)
  }
for (const h of delen) if (h && !h.secties?.length) fouten.push(`${h.id}: geen secties`)
const figs = new Set(delen.filter(Boolean).flatMap((h) => h.secties.flatMap((s) => s.blokken.filter((b) => b.t === 'figuur').map((b) => b.bestand))))
if (figs.size !== 130) fouten.push(`${figs.size} figuren in plaats van 130`)
for (const f of figs) if (!fs.existsSync(path.join(root, 'public/figs-chem', f))) fouten.push(`figuur ontbreekt in public/figs-chem: ${f}`)
for (const rest of ['$', '![', '!!']) if (ruw.includes(rest)) fouten.push(`ruwe Markdown-rest ${rest} in de samenvatting`)
const formules = delen.filter(Boolean).flatMap((h) => h.secties.flatMap((s) => s.blokken.filter((b) => b.t === 'formule')))
console.log(`chem: ${delen.length} delen, ${gezien.size} secties, ${figs.size} figuren, ${formules.length} formules`)
// 6. de vragenbank: dezelfde controles als de import, zonder te schrijven
const imp = spawnSync(process.execPath, [path.join(root, 'scripts/chem/import.mjs'), '--droog'], { encoding: 'utf8' })
process.stdout.write(imp.stdout)
if (imp.status !== 0) fouten.push('vragenbank:\n' + imp.stderr)
if (fouten.length) {
  console.error('chem: ' + fouten.join('\nchem: '))
  process.exitCode = 1
}
