// Tandheelkunde – Biostatistiek: inhoudscontrole van de samenvatting (fase 2: alleen Lezen).
//   node scripts/thk-biostat/rapporten.mjs --valideer   → controle (onderdeel van `npm run validate`)
// Controleert: samenvatting bestaat, TBS0–TBS13 en TBSZ1–TBSZ3 aanwezig, sectie-id's uniek en met het
// juiste voorvoegsel, elke figuur bestaat in public/figs-thk-biostat/, geen ruwe markdown-resten.
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '../..')
const bestand = path.join(root, 'src/vakken/thk-biostatistiek/inhoud/samenvatting.json')
const figs = path.join(root, 'public/figs-thk-biostat')
const fouten = []

if (!fs.existsSync(bestand)) {
  console.error('thk-biostat: samenvatting ontbreekt (draai python scripts/thk-biostat/extract_samenvatting.py)')
  process.exit(1)
}
const d = JSON.parse(fs.readFileSync(bestand, 'utf8'))
const delen = [...(d.hoofdstukken ?? []), d.grotelijn, d.oefenvragen, d.nietverwerkt].filter(Boolean)
const codes = delen.map((h) => h.id)
const verwacht = [...Array.from({ length: 14 }, (_, i) => `TBS${i}`), 'TBSZ1', 'TBSZ2', 'TBSZ3']
for (const c of verwacht) if (!codes.includes(c)) fouten.push(`hoofdstuk ${c} ontbreekt`)
for (const c of codes) if (!verwacht.includes(c)) fouten.push(`onverwacht hoofdstuk ${c}`)

const ids = new Set()
let figuren = 0
// ruwe markdown die de extractie had moeten omzetten
const RUW = /```|!\[[^\]]*\]\(|^#{1,6}\s|^\|?\s*:?-{3,}:?\s*\||\*!!/m
for (const h of delen) {
  if (!h.secties?.length) fouten.push(`${h.id}: geen secties`)
  const pre = h.id.startsWith('TBSZ') ? `tbsz${h.id.slice(4)}-` : `tbs${h.id.slice(3)}-`
  for (const s of h.secties ?? []) {
    if (ids.has(s.id)) fouten.push(`dubbele sectie-id ${s.id}`)
    ids.add(s.id)
    if (!s.id.startsWith(pre)) fouten.push(`${s.id}: verwacht voorvoegsel ${pre}`)
    if (!s.blokken?.length) fouten.push(`${s.id}: geen blokken`)
    for (const b of s.blokken ?? []) {
      if (b.t === 'figuur') {
        figuren++
        if (!fs.existsSync(path.join(figs, b.bestand))) fouten.push(`${s.id}: figuur ontbreekt in public/figs-thk-biostat: ${b.bestand}`)
        continue
      }
      if (b.t === 'formule') continue
      const tekst = [b.tekst ?? '', ...(b.items ?? []), ...(b.rijen ?? []).flat()].join('\n')
      if (RUW.test(tekst)) fouten.push(`${s.id}: ruwe markdown in ${b.t}: ${tekst.slice(0, 80)}`)
    }
  }
}
if (figuren === 0) fouten.push('geen enkele figuur gevonden')

if (process.argv.includes('--valideer')) {
  if (fouten.length) {
    console.error(`thk-biostat: ${fouten.length} fout(en)`)
    for (const f of fouten.slice(0, 40)) console.error('  ' + f)
    process.exit(1)
  }
  console.log(`thk-biostat: ${codes.length} delen, ${ids.size} secties, ${figuren} figuren: in orde.`)
}
