// Preventieve mondzorg: inhoudscontrole, rechtstreeks uit de code van de app.
//   node scripts/pmz/rapporten.mjs --valideer   -> controle (ook onderdeel van `npm run validate`)
// Fase 2 (skelet): samenvatting (hoofdstukken, unieke sectie-id's, figuren, formules, geen ruwe markdown) en de
// (nog lege) vragenbank. Later komen hier EXAMENANALYSE_MONDZORG.md en het deel voor TE_CONTROLEREN.md bij.
import fs, { existsSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import katex from 'katex'
import { createServer } from 'vite'

const root = path.resolve(import.meta.dirname, '../..')
const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } })
const laad = (p) => server.ssrLoadModule(`/src/${p}`)
const [I, K] = await Promise.all([laad('vakken/mondzorg/inhoud.ts'), laad('vakken/mondzorg/kaarten.ts')])

function valideer() {
  const fouten = []
  const codes = I.HOOFDSTUKKEN.map((h) => h.id)
  for (let i = 0; i <= 13; i++) if (!codes.includes(`PM${i}`)) fouten.push(`hoofdstuk PM${i} ontbreekt`)
  for (const [k, d] of [['PMZ1', I.GROTE_LIJN], ['PMZ2', I.OEFENVRAGEN], ['PMZ3', I.NIET_VERWERKT]]) if (d?.id !== k || !d.secties.length) fouten.push(`${k} ontbreekt of is leeg`)
  const ids = I.ALLE_DELEN.flatMap((d) => d.secties.map((s) => s.id))
  ids.forEach((id, i) => ids.indexOf(id) !== i && fouten.push(`dubbele sectie-id: ${id}`))
  for (const d of I.ALLE_DELEN) {
    const pre = d.id === 'PMZ1' ? 'pmz1-' : d.id === 'PMZ2' ? 'pmz2-' : d.id === 'PMZ3' ? 'pmz3-' : `pm${I.nummer(d.id)}-`
    for (const s of d.secties) if (!s.id.startsWith(pre) || !/^[a-z0-9-]+$/.test(s.id)) fouten.push(`sectie-id ${s.id} past niet bij ${d.id}`)
  }
  const blokken = I.ALLE_DELEN.flatMap((d) => d.secties.flatMap((s) => s.blokken))
  for (const b of blokken.filter((b) => b.t === 'figuur')) if (!fs.existsSync(path.join(root, 'public/figs-pmz', b.bestand))) fouten.push(`figuur ${b.bestand} ontbreekt in public/figs-pmz (draai scripts/pmz/extract_samenvatting.py)`)
  for (const f of blokken.filter((b) => b.t === 'formule' && b.tex)) {
    try {
      katex.renderToString(f.tekst, { throwOnError: true, displayMode: true })
    } catch (e) {
      fouten.push(`formule rendert niet: ${f.tekst.slice(0, 60)} (${e.message})`)
    }
  }
  for (const t of blokken.flatMap((b) => I.fragmenten(b))) {
    for (const m of t.match(/\$[^$\n]+\$/g) ?? []) {
      try {
        katex.renderToString(m.slice(1, -1), { throwOnError: true })
      } catch (e) {
        fouten.push(`formule in de tekst rendert niet: ${m.slice(0, 60)} (${e.message})`)
      }
    }
    if (/!\[|^\s*#{2,} |```|^\*!!/.test(t)) fouten.push(`ruwe markdown in de tekst: ${t.slice(0, 80)}`)
  }
  // vragenbank: elke sectie bestaat, elke bron is niet leeg, id's uniek en met `pm:`
  const kaartIds = K.PMZ_SPECS.map((s) => s.id)
  kaartIds.forEach((id, i) => kaartIds.indexOf(id) !== i && fouten.push(`dubbele kaart-id: ${id}`))
  for (const s of K.PMZ_SPECS) {
    if (!s.id.startsWith('pm:')) fouten.push(`${s.id}: kaart-id begint niet met pm:`)
    if (!I.SECTIES.has(s.sectie)) fouten.push(`${s.id}: onbekende sectie ${s.sectie}`)
    if (!s.bron?.trim()) fouten.push(`${s.id}: lege bron`)
  }
  const nSecties = I.LEERSTOF.reduce((n, h) => n + h.secties.length, 0)
  console.log(`Preventieve mondzorg: ${I.LEERSTOF.length} hoofdstukken, ${nSecties} secties (${ids.length} met PM0 en Z1–Z3), ${blokken.filter((b) => b.t === 'figuur').length} figuren, ${K.PMZ_SPECS.length} kaarten`)
  if (fouten.length) {
    console.error(fouten.slice(0, 40).join('\n'))
    process.exitCode = 1
  }
}

/** De vragenbron moet nog altijd zonder fouten in te lezen zijn (alleen als de bronmap er is). */
function bronControle() {
  const bron = new URL('../../../tandheelkunde/Preventieve mondzorg/vragen', import.meta.url)
  if (!existsSync(bron)) return console.log('Vragenbron niet gevonden: import --droog overgeslagen')
  const r = spawnSync(process.execPath, [fileURLToPath(new URL('./import.mjs', import.meta.url)), '--droog'], { encoding: 'utf8' })
  if (r.status !== 0) { console.error(r.stdout + r.stderr); process.exitCode = 1 }
}

try {
  if (process.argv.includes('--valideer')) { valideer(); bronControle() }
  else console.log('Gebruik: node scripts/pmz/rapporten.mjs --valideer')
} finally {
  await server.close()
}
