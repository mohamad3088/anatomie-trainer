// Controle van Medische praktijkvoering (in `npm run validate`).
//   node scripts/mpv/rapporten.mjs --valideer
// 1. elke figuur uit de samenvatting staat in public/figs-mpv/, sectie-id's zijn uniek;
// 2. de vragenbank in de bronmap is geldig (scripts/mpv/import.mjs --droog: Zod, koppen, dubbele id's);
// 3. data/bank.json bestaat en telt evenveel items als de bron (anders: import opnieuw draaien).
/* global process */
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '../..')
const sam = JSON.parse(fs.readFileSync(path.join(root, 'src/vakken/mpv/inhoud/samenvatting.json'), 'utf8'))
const delen = [...sam.hoofdstukken, sam.grotelijn, sam.oefenvragen, sam.nietverwerkt]
const figs = delen.flatMap((h) => h.secties.flatMap((s) => s.blokken.filter((b) => b.t === 'figuur').map((b) => b.bestand)))
const weg = figs.filter((f) => !fs.existsSync(path.join(root, 'public/figs-mpv', f)))
const ids = delen.flatMap((h) => h.secties.map((s) => s.id))
const dubbel = ids.filter((x, i) => ids.indexOf(x) !== i)
let fout = 0
if (weg.length) { console.error('mpv: figuren ontbreken in public/figs-mpv:', weg.join(', ')); fout = 1 }
if (dubbel.length) { console.error('mpv: dubbele sectie-id\'s:', dubbel.join(', ')); fout = 1 }
const bankPad = path.join(root, 'src/vakken/mpv/data/bank.json')
const bank = fs.existsSync(bankPad) ? JSON.parse(fs.readFileSync(bankPad, 'utf8')) : null
if (!bank) { console.error('mpv: data/bank.json ontbreekt (node scripts/mpv/import.mjs)'); fout = 1 }
console.log(`mpv: ${delen.length} delen, ${ids.length} secties, ${new Set(figs).size} figuren${bank ? `; bank: ${['vignettes', 'oud', 'open', 'flashcards', 'modelkaarten'].map((k) => `${k} ${bank[k].length}`).join(', ')}` : ''}`)
if (process.argv.includes('--valideer')) {
  const r = spawnSync(process.execPath, [path.join(root, 'scripts/mpv/import.mjs'), '--droog'], { cwd: root, encoding: 'utf8' })
  process.stdout.write(r.stdout ?? '')
  process.stderr.write(r.stderr ?? '')
  if (r.status) fout = 1
  const m = /MPV-bank: vignettes (\d+), oud (\d+), open (\d+), flashcards (\d+), modelkaarten (\d+)/.exec(r.stdout ?? '')
  if (bank && m && ['vignettes', 'oud', 'open', 'flashcards', 'modelkaarten'].some((k, i) => bank[k].length !== Number(m[i + 1]))) {
    console.error('mpv: data/bank.json is niet bijgewerkt met de bron: draai node scripts/mpv/import.mjs')
    fout = 1
  }
}
process.exitCode = fout
