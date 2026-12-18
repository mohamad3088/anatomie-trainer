// Controle van Filosofie (ATHF, tandheelkunde) voor `npm run validate`.
//   node scripts/filo/rapporten.mjs --valideer
// Fase 1: 1. de samenvatting bestaat en heeft FI0–FI11 plus FIZ1–FIZ3, elk met secties;
//         2. sectie-id's zijn uniek en hebben de vorm fi<H>-<slug> / fiz<n>-<slug>;
//         3. er zijn precies 4 figuren en elk staat in public/figs-filo/.
// Fase 2: 4. de vragenbank (src/vakken/filosofie/bank): elke bron is een kop in de samenvatting, elk lijstbegrip heeft
//            een invulkaart, concepttags en families bestaan, invulzinnen hebben één gat, stellingen en essays kloppen,
//            minima per hoofdstuk. (De volledige Zod-validatie en de generatortests staan in filosofie.test.ts.)
// Fase 3b: 5. elke bron "H<n> › kop" in de logische trainers (src/vakken/filosofie/gen/trainers/*.ts) bestaat;
//         6. argumenten: valtWeg binnen de premissen, volgorde zonder dubbele stappen; experimenten: 3 afleiders,
//            verschillend van wilAantonen; toepassing: precies één juiste optie, opties verschillend.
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

// ---------------------------------------------------------------- 4. vragenbank
const bankDir = path.join(root, 'src/vakken/filosofie/bank')
const leesJson = (f) => JSON.parse(fs.readFileSync(path.join(bankDir, f), 'utf8'))
const MERK = /\*\((?:les|dia|aanvulling|oud examen)\b[^()*]*\)\*/gi
const normKop = (t) => t.replace(MERK, '').replace(/\*/g, '').normalize('NFC').toLowerCase().replace(/\s+/g, ' ').replace(/^[\s#]+|[\s.:]+$/g, '')
const koppen = new Map(sam.hoofdstukken.map((h) => [Number(h.id.slice(2)), new Set(h.secties.flatMap((x) => [normKop(x.titel), ...x.blokken.filter((b) => b.t === 'kop4').map((b) => normKop(b.tekst))]))]))
const bronOk = (b) => {
  const m = /^H(\d+) › (.+)$/.exec(b ?? '')
  return !!m && !!koppen.get(Number(m[1]))?.has(normKop(m[2]))
}
const FI = Array.from({ length: 11 }, (_, i) => leesJson(`FI${i + 1}.json`))
const denkers = leesJson('denkers.json')
const families = leesJson('families.json')
const extra = leesJson('concepten.json')
const lijst = leesJson('begrippenlijst.json')
const overig = ['argumenten.json', 'experimenten.json', 'toepassing.json'].flatMap((f) => leesJson(f))
const examen = leesJson('examen.json')
const begrippen = FI.flatMap((f) => f.begrippen.map((b) => ({ ...b, h: f.hoofdstuk })))
const tags = new Set([...begrippen.map((b) => b.id), ...denkers.map((d) => d.id), ...extra.map((c) => c.tag)])
const famM = new Map(families.map((f) => [f.id, f]))
const bfout = []
const items = [...FI.flatMap((f) => [...f.begrippen, ...f.stellingen, ...f.essays, ...f.uitspraken]), ...denkers, ...families, ...overig, ...examen.vragen]
for (const x of items) if (!bronOk(x.bron)) bfout.push(`bron bestaat niet: ${x.id ?? x.nr} «${x.bron}»`)
for (const b of begrippen) for (const z of b.zinnen) {
  if (!bronOk(z.bron)) bfout.push(`bron bestaat niet: ${b.id} (zin) «${z.bron}»`)
  if ((z.tekst.match(/___/g) ?? []).length !== 1) bfout.push(`${b.id}: zin zonder precies één ___`)
}
for (const x of [...items, ...extra].filter((y) => y.concepten)) {
  if (!x.concepten.length || x.concepten.length > 3) bfout.push(`${x.id ?? x.nr}: ${x.concepten.length} concepttags`)
  for (const t of x.concepten) if (!tags.has(t)) bfout.push(`${x.id ?? x.nr}: onbekende concepttag ${t}`)
}
for (const r of lijst) for (const b of r.begrippen) {
  const k = begrippen.find((x) => x.id === b.id)
  if (!k) bfout.push(`lijstbegrip zonder invulkaart: ${b.id}`)
  else if (k.zinnen.length < 2) bfout.push(`${b.id}: minder dan 2 zinnen`)
}
for (const u of FI.flatMap((f) => f.uitspraken))
  for (const [k, p] of Object.entries(u.plekken)) {
    const f = famM.get(p.familie)
    if (!f) { bfout.push(`${u.id}.${k}: familie ${p.familie} bestaat niet`); continue }
    const leden = f.leden.map((l) => l.naam)
    for (const w of [p.waarde, ...p.ookJuist]) if (!leden.includes(w)) bfout.push(`${u.id}.${k}: «${w}» is geen lid van ${p.familie}`)
  }
for (const f of FI) {
  const ids = [...f.stellingen, ...f.essays, ...f.uitspraken].map((x) => x.id)
  if (new Set(ids).size !== ids.length) bfout.push(`${f.hoofdstuk}: dubbele id`)
  if (f.stellingen.length < 25 || f.essays.length < 6 || new Set(f.essays.map((e) => e.soort)).size < 3) bfout.push(`${f.hoofdstuk}: te weinig stellingen of essays`)
  for (const s of f.stellingen) {
    if (s.juist && s.redenAfleiders?.length !== 3) bfout.push(`${s.id}: 3 redenAfleiders nodig`)
    if (!s.juist && (s.tekst.split(s.foutWoord).length !== 2 || s.correctAfleiders?.length !== 3)) bfout.push(`${s.id}: foutWoord niet precies één keer of geen 3 correctAfleiders`)
  }
  for (const e of f.essays) if (Math.abs(e.bouwstenen.reduce((a, b) => a + b.gewicht, 0) - e.punten) > 1e-9) bfout.push(`${e.id}: gewichten ≠ punten`)
}
const beg = new Set(begrippen.map((b) => b.id))
if (beg.size !== begrippen.length) bfout.push('dubbele begrip-id')
const nStel = FI.reduce((a, f) => a + f.stellingen.length, 0)
console.log(`filo: bank ${begrippen.length} begrippen, ${nStel} stellingen, ${FI.reduce((a, f) => a + f.essays.length, 0)} essays, ${FI.reduce((a, f) => a + f.uitspraken.length, 0)} uitspraken, ${denkers.length} denkers, ${families.length} families`)
// ---------------------------------------------------------------- 5–6. fase 3b
const trDir = path.join(root, 'src/vakken/filosofie/gen/trainers')
let nTr = 0
for (const f of fs.readdirSync(trDir).filter((x) => x.endsWith('.ts') && !x.endsWith('.test.ts'))) {
  const src = fs.readFileSync(path.join(trDir, f), 'utf8')
  for (const m of src.matchAll(/'(H\d+ › [^']+)'/g)) {
    nTr++
    if (!bronOk(m[1])) bfout.push(`trainer ${f}: bron bestaat niet «${m[1]}»`)
  }
}
const argumenten = leesJson('argumenten.json')
for (const a of argumenten) {
  for (const t of a.tegen) if (t.valtWeg !== null && t.valtWeg >= a.premissen.length) bfout.push(`${a.id}: valtWeg ${t.valtWeg} buiten de premissen`)
  if (new Set(a.volgorde).size !== a.volgorde.length) bfout.push(`${a.id}: dubbele stap in volgorde`)
}
for (const e of leesJson('experimenten.json')) {
  const n = (t) => t.toLowerCase().replace(/\s+/g, ' ').trim()
  if (e.afleidersAantonen.length < 3 || e.afleidersAantonen.some((x) => n(x.tekst) === n(e.wilAantonen))) bfout.push(`${e.id}: afleidersAantonen`)
}
for (const t of leesJson('toepassing.json')) {
  if (t.opties.filter((o) => o.juist).length !== 1) bfout.push(`${t.id}: niet precies één juiste optie`)
  if (new Set(t.opties.map((o) => o.tekst.toLowerCase())).size !== t.opties.length) bfout.push(`${t.id}: dubbele optie`)
}
console.log(`filo: fase 3b ${nTr} trainerbronnen, ${argumenten.length} argumenten (koppelen/volgorde), experimenten en toepassingen nagekeken`)
fouten.push(...bfout)
if (fouten.length) {
  console.error('filo: ' + fouten.join('\nfilo: '))
  process.exitCode = 1
}
