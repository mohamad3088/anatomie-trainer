// Controle van Biologie THK (voor `npm run validate`):  node scripts/thkbio/rapporten.mjs --valideer
// Samenvatting-deel (fase 1):
// 1. alle hoofdstukken BT0–BT11 en de delen Z1–Z3 zijn er, met minstens één sectie; sectie-id's zijn uniek;
// 2. elke kop (### en ####) van de bron staat als sectie of kop4 in de JSON (als de bron leesbaar is);
// 3. geen ruwe markdown: geen ![...](...), geen # aan het begin, geen tabelregel in tekst, ** en * in evenwicht;
// 4. alle 93 figuren uit de bronmap worden gebruikt en staan in public/figs-thkbio/;
// 5. elke ```latex```-formule rendert zonder KaTeX-fout.
// Vragenbank (src/vakken/biologie-thk/bank/, schema in ../voorstellen/biologie-thk/bank/FORMAAT.md):
// 6. velden en types per item, id's uniek en in het juiste formaat, alle 83 oude vragen (nr 1–83, juiste zitting);
// 7. elk item verwijst naar een bestaande kop van zijn hoofdstuk (dus elke oude vraag is gekoppeld aan een sectie);
// 8. opties: precies één juist (nul of één bij onvolledig), elk met waarom; spiegels wederzijds en tegengesteld; dia's bestaan.
//   node scripts/thkbio/rapporten.mjs --te-controleren   → deel voor TE_CONTROLEREN.md
/* global process */
import fs from 'node:fs'
import path from 'node:path'
import katex from 'katex'

const root = path.resolve(import.meta.dirname, '../..')
const BRON = path.resolve(root, '../tandheelkunde/Biologie/_bron_samenvatting')
const sam = JSON.parse(fs.readFileSync(path.join(root, 'src/vakken/biologie-thk/inhoud/samenvatting.json'), 'utf8'))
const delen = [...sam.hoofdstukken, sam.grotelijn, sam.oefenvragen, sam.nietverwerkt]
const fouten = []
const bank = Object.fromEntries(['oud', 'stellingen', 'begrippen'].map((n) => [n, JSON.parse(fs.readFileSync(path.join(root, `src/vakken/biologie-thk/bank/${n}.json`), 'utf8'))]))

if (process.argv.includes('--te-controleren')) {
  const regels = ['## Biologie THK: vragenbank', '', 'Items met `teControleren` in `src/vakken/biologie-thk/bank/` (bron: `voorstellen/biologie-thk/bank/`; daar verbeteren en opnieuw kopiëren).', '']
  for (const [n, lijst] of Object.entries(bank)) {
    const tc = lijst.filter((x) => x.teControleren)
    regels.push(`### ${n} (${tc.length})`, '')
    for (const x of tc) regels.push(`- \`${x.id}\` (${x.hoofdstuk} › ${x.sectie}): ${x.reden ?? 'geen reden opgegeven'}`)
    regels.push('')
  }
  console.log(regels.join('\n'))
  process.exit(0)
}

// 1
const verwacht = [...Array.from({ length: 12 }, (_, i) => `BT${i}`), 'BTZ1', 'BTZ2', 'BTZ3']
const ids = delen.map((h) => h.id)
for (const v of verwacht) if (!ids.includes(v)) fouten.push(`hoofdstuk ${v} ontbreekt`)
for (const h of delen) if (!h.secties.length) fouten.push(`${h.id} heeft geen secties`)
const sids = delen.flatMap((h) => h.secties.map((s) => s.id))
const dubbel = sids.filter((s, i) => sids.indexOf(s) !== i)
if (dubbel.length) fouten.push(`dubbele sectie-id's: ${dubbel.join(', ')}`)

// 2
const MARKER = /\*\((?:dia-notitie|eigen uitwerking|oud examen|herexamen|les|dia|cursus|aanvulling|werkzitting)(?![\p{L}\d_])[^()*]*\)\*/gu
const norm = (t) => t.replace(MARKER, '').replace(/\*/g, '').replace(/\s+/g, ' ').trim()
if (fs.existsSync(BRON)) {
  const koppen = new Set(delen.flatMap((h) => h.secties.flatMap((s) => [s.titel, s.groep ?? '', ...s.blokken.filter((b) => b.t === 'kop4').map((b) => b.tekst)])).map(norm))
  const bestanden = [...Array.from({ length: 12 }, (_, i) => `H${i}.md`), 'Z1_grotelijn.md', 'Z2_oefenvragen.md', 'Z3_nietverwerkt.md']
  for (const f of bestanden) {
    let code = false
    for (const r of fs.readFileSync(path.join(BRON, f), 'utf8').split(/\r?\n/)) {
      if (r.startsWith('```')) code = !code
      const m = !code && /^#{3,4} (.*)$/.exec(r)
      if (m && !koppen.has(norm(m[1]))) fouten.push(`kop ontbreekt (${f}): ${m[1]}`)
    }
  }
} else console.log('thkbio: bronmap niet gevonden, koppencontrole overgeslagen')

// 3
const teksten = (b) => [b.tekst, ...(b.items ?? []), ...(b.rijen ?? []).flat(), b.bijschrift].filter((x) => typeof x === 'string')
for (const h of delen)
  for (const s of h.secties)
    for (const b of s.blokken) {
      if (b.t === 'formule') continue
      for (const t of teksten(b)) {
        const u = t.replace(MARKER, '')
        if (/!\[[^\]]*\]\(|^#{1,6} |^\|/.test(u) || u.split('**').length % 2 === 0 || u.replace(/\*\*/g, '').split('*').length % 2 === 0)
          fouten.push(`ruwe markdown in ${s.id}: ${t.slice(0, 80)}`)
      }
    }

// 4
const figs = new Set(delen.flatMap((h) => h.secties.flatMap((s) => s.blokken.filter((b) => b.t === 'figuur').map((b) => b.bestand))))
for (const f of figs) if (!fs.existsSync(path.join(root, 'public/figs-thkbio', f))) fouten.push(`figuur ontbreekt in public/figs-thkbio: ${f}`)
if (fs.existsSync(path.join(BRON, 'figuren'))) {
  const inBron = fs.readdirSync(path.join(BRON, 'figuren')).filter((f) => /\.(jpe?g|png)$/i.test(f))
  for (const f of inBron) if (!figs.has(f)) fouten.push(`figuur uit de bron wordt niet gebruikt: ${f}`)
}
if (figs.size !== 93) fouten.push(`verwacht 93 figuren, gevonden ${figs.size}`)

// 5
let nFormules = 0
for (const h of delen)
  for (const s of h.secties)
    for (const b of s.blokken)
      if (b.t === 'formule' && b.tex) {
        nFormules++
        try { katex.renderToString(b.tekst, { throwOnError: true, displayMode: true }) } catch (e) { fouten.push(`KaTeX-fout in ${s.id}: ${e.message}`) }
      }

// 6–8 vragenbank
const MARKER_KOP = /\*\([^()]*\)\*/g
const normKop = (t) => t.replace(MARKER_KOP, '').replace(/\*/g, '').replace(/\s+/g, ' ').trim().toLowerCase()
const koppenPerH = new Map()
for (const h of sam.hoofdstukken) koppenPerH.set(h.id, new Set(h.secties.flatMap((s) => [s.titel, s.kop ?? '', s.groep ?? '', ...s.blokken.filter((b) => b.t === 'kop4').map((b) => b.tekst)]).filter(Boolean).map(normKop)))
const typ = (x, veld, soort) => { if (soort === 'array' ? !Array.isArray(x[veld]) : typeof x[veld] !== soort) fouten.push(`bank ${x.id ?? '?'}: veld ${veld} moet ${soort} zijn`) }
const alleIds = []
for (const [n, lijst] of Object.entries(bank))
  for (const x of lijst) {
    alleIds.push(x.id)
    for (const [v, t] of [['id', 'string'], ['hoofdstuk', 'string'], ['sectie', 'string'], ['tand', 'boolean'], ['concepten', 'array'], ['teControleren', 'boolean']]) typ(x, v, t)
    if (!/^BT([1-9]|1[01])$/.test(x.hoofdstuk)) fouten.push(`bank ${x.id}: hoofdstuk ${x.hoofdstuk}`)
    else if (!koppenPerH.get(x.hoofdstuk)?.has(normKop(x.sectie))) fouten.push(`bank ${x.id}: sectie bestaat niet in ${x.hoofdstuk}: ${x.sectie}`)
    if (x.teControleren && typeof x.reden !== 'string') fouten.push(`bank ${x.id}: teControleren zonder reden`)
    const H = x.hoofdstuk.replace('BT', 'H')
    if (n === 'oud') {
      for (const [v, t] of [['nr', 'number'], ['zitting', 'string'], ['soort', 'string'], ['stam', 'string'], ['opties', 'array'], ['uitleg', 'string'], ['klassieker', 'boolean'], ['eigenUitwerking', 'boolean'], ['onvolledig', 'boolean']]) typ(x, v, t)
      if (x.id !== `bt:oud:${String(x.nr).padStart(3, '0')}`) fouten.push(`bank ${x.id}: id past niet bij nr ${x.nr}`)
      const z = x.nr <= 13 ? 'jan 2024-2025' : x.nr <= 23 ? 'herexamen 2024-2025' : x.nr <= 43 ? '2023-2024' : x.nr <= 66 ? 'werkzitting 2' : 'werkzitting 3'
      if (x.zitting !== z) fouten.push(`bank ${x.id}: zitting ${x.zitting}, verwacht ${z}`)
      if (!['gevolg', 'feit', 'beeld', 'stelling', 'volgorde', 'experiment', 'rekenen'].includes(x.soort)) fouten.push(`bank ${x.id}: soort ${x.soort}`)
      const juist = (x.opties ?? []).filter((o) => o.juist).length
      if (x.onvolledig ? juist > 1 : juist !== 1) fouten.push(`bank ${x.id}: ${juist} juiste opties`)
      for (const o of x.opties ?? []) if (typeof o.tekst !== 'string' || typeof o.waarom !== 'string' || !o.waarom.trim()) fouten.push(`bank ${x.id}: optie zonder tekst of waarom`)
      const dia = x.figuur?.diaSuggestie
      if (dia && !fs.existsSync(path.join(root, 'public/figs-thkbio', dia.replace(/^figuren\//, '')))) fouten.push(`bank ${x.id}: dia ontbreekt: ${dia}`)
    } else if (n === 'stellingen') {
      if (!new RegExp(`^bt:st:${H}:\\d{3}$`).test(x.id)) fouten.push(`bank ${x.id}: id-formaat`)
      for (const [v, t] of [['tekst', 'string'], ['juist', 'boolean'], ['waarom', 'string']]) typ(x, v, t)
      if (x.spiegel) {
        const t = lijst.find((y) => y.id === x.spiegel)
        if (!t || t.spiegel !== x.id || t.juist === x.juist) fouten.push(`bank ${x.id}: spiegel ${x.spiegel} niet wederzijds of niet tegengesteld`)
      }
    } else {
      if (!new RegExp(`^bt:bg:${H}:[a-z0-9-]+$`).test(x.id)) fouten.push(`bank ${x.id}: id-formaat`)
      for (const [v, t] of [['term', 'string'], ['definitie', 'string']]) typ(x, v, t)
    }
  }
const nrs = bank.oud.map((o) => o.nr).sort((a, b) => a - b)
if (nrs.length !== 83 || nrs.some((n, i) => n !== i + 1)) fouten.push(`bank: verwacht oude vragen 1–83, gevonden ${nrs.length}`)
const dubbelId = alleIds.filter((s, i) => alleIds.indexOf(s) !== i)
if (dubbelId.length) fouten.push(`bank: dubbele id's: ${dubbelId.join(', ')}`)

console.log(`thkbio: bank ${bank.oud.length} oude vragen, ${bank.stellingen.length} stellingen, ${bank.begrippen.length} begrippen`)
console.log(`thkbio: ${delen.length} delen, ${sids.length} secties, ${figs.size} figuren, ${nFormules} formules`)
if (fouten.length) {
  console.error('thkbio: FOUTEN\n' + fouten.slice(0, 40).join('\n'))
  process.exitCode = 1
}
