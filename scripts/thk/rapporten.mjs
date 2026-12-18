// Controle en rapporten van Ontleedkunde THK.
//   node scripts/thk/rapporten.mjs --valideer        → databank (verwijzingen, bronnen, id's) en alle figuren bestaan
//   node scripts/thk/rapporten.mjs --te-controleren  → deel voor TE_CONTROLEREN.md (via python scripts/te_controleren.py)
/* global process */
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '../..')
const vak = path.join(root, 'src/vakken/ontleedkunde-thk')
const lees = (p) => JSON.parse(fs.readFileSync(path.join(vak, p), 'utf8'))
const bestanden = fs.readdirSync(path.join(vak, 'databank')).filter((f) => /^H\d\.json$/.test(f)).sort().map((f) => ({ f, d: lees(`databank/${f}`) }))
const ID = /^(bot|bd|op|m|n|a|v|l|k|g|r|w)-[a-z0-9]+(-[a-z0-9]+)*$/
const ent = new Map()
for (const { d } of bestanden) for (const e of d.entiteiten) if (!ent.has(e.id)) ent.set(e.id, e)
const feiten = bestanden.flatMap(({ d }) => d.feiten)
const routes = bestanden.flatMap(({ d }) => d.routes ?? [])

function valideer() {
  const fouten = []
  const ids = new Set()
  for (const f of feiten) {
    if (ids.has(f.id)) fouten.push(`dubbel feit-id ${f.id}`)
    ids.add(f.id)
    if (!ent.has(f.subject)) fouten.push(`${f.id}: subject ${f.subject} bestaat niet`)
    if (ID.test(f.object) && !ent.has(f.object)) fouten.push(`${f.id}: object ${f.object} bestaat niet`)
    if (!/^H[1-7] › /.test(f.bron)) fouten.push(`${f.id}: bron "${f.bron}" heeft niet de vorm "H<n> › kop"`)
  }
  for (const { d } of bestanden) for (const v of d.verwarringen ?? []) for (const x of [v.a, v.b]) if (!ent.has(x)) fouten.push(`verwarring: ${x} bestaat niet`)
  const sam = lees('inhoud/samenvatting.json')
  const delen = [...sam.hoofdstukken, sam.grotelijn, sam.oefenvragen, sam.nietverwerkt]
  const figs = delen.flatMap((h) => h.secties.flatMap((s) => s.blokken.filter((b) => b.t === 'figuur').map((b) => `figs-thk/${b.bestand}`)))
  const fc = lees('inhoud/flashcards.json').kaarten.flatMap((k) => [k.beeldVraag, ...k.beeldAntwoord].filter(Boolean))
  const dia = lees('inhoud/beelden.json').beelden.map((b) => `figs-thk-dia/${b.bestand}`)
  for (const p of new Set([...figs, ...fc, ...dia])) if (!fs.existsSync(path.join(root, 'public', p))) fouten.push(`figuur ontbreekt: public/${p}`)
  const oud = lees('inhoud/oud.json').vragen
  if (oud.length < 60) fouten.push(`slechts ${oud.length} oude examenvragen (verwacht 60)`)
  console.log(`ontleedkunde-thk: ${ent.size} structuren, ${feiten.length} feiten, ${routes.length} routes, ${new Set([...figs, ...fc, ...dia]).size} figuren, ${oud.length} oude vragen, ${feiten.filter((f) => f.teControleren).length} te controleren`)
  if (fouten.length) { console.error(fouten.slice(0, 40).join('\n')); process.exitCode = 1 }
}

function teControleren() {
  const r = ['## Ontleedkunde THK (`src/vakken/ontleedkunde-thk/databank/`)', '', 'Feiten met `teControleren`: na te kijken in de dia\'s of bij de prof. Ze worden geoefend (gele label), maar niet in het proefexamen gezet.', '']
  for (const { f, d } of bestanden) {
    const tc = d.feiten.filter((x) => x.teControleren)
    const rt = (d.routes ?? []).filter((x) => x.teControleren)
    if (!tc.length && !rt.length) continue
    r.push(`### ${f.replace('.json', '')}`, '')
    const naam = (x) => (ent.has(x) ? ent.get(x).naam : x)
    for (const x of tc) r.push(`- [ ] ${x.id}: ${naam(x.subject)} — ${x.relatie} — ${naam(x.object)}. ${x.twijfel ?? ''} (${x.bron})`)
    for (const x of rt) r.push(`- [ ] route ${x.id}: ${x.titel}. ${x.twijfel ?? ''} (${x.bron})`)
    r.push('')
  }
  r.push('### Site', '', '- [ ] Foramenkaart (`paginas/Foramina.tsx`): de plaatsen van de openingen op de schematische schedelbasis zijn bij benadering getekend.',
    '- [ ] Benoem op beeld: nummers waarvan de legende een zin is ("… (3) …") zijn aan een naam uit de databank gekoppeld; dia\'s waar dat niet lukte, missen dat nummer.',
    '- [ ] Proefexamen: duur en puntenverdeling zijn schattingen uit de oude examens (Apollonia).')
  console.log(r.join('\n'))
}

if (process.argv.includes('--valideer') || process.argv.length <= 2) valideer()
if (process.argv.includes('--te-controleren')) teControleren()
