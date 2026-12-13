// Nier en urinewegen: inhoudscontrole, rechtstreeks uit de code van de app.
//   node scripts/nefro/rapporten.mjs --valideer         → controle (ook onderdeel van `npm run validate`)
//   node scripts/nefro/rapporten.mjs --te-controleren   → deel voor TE_CONTROLEREN.md
import fs from 'node:fs'
import path from 'node:path'
import { createServer } from 'vite'

const root = path.resolve(import.meta.dirname, '../..')
const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } })
const laad = (p) => server.ssrLoadModule(`/src/${p}`)
const [{ VRAGEN, NEFRO_SPECS, maakNefroVraag, kaartIdVan }, { SECTIES, ALLE_DELEN, LEERSTOF }, { MASKERS }, { mulberry32 }] = await Promise.all([
  laad('vakken/nefro/kaarten.ts'),
  laad('vakken/nefro/inhoud.ts'),
  laad('vakken/nefro/data/maskers.ts'),
  laad('lib/questions.ts'),
])
const figuur = (bestand) => fs.existsSync(path.join(root, 'public/figs-nefro', bestand))

function valideer() {
  const fouten = []
  const ids = NEFRO_SPECS.map((s) => s.id)
  ids.forEach((id, i) => ids.indexOf(id) !== i && fouten.push(`dubbele kaart-id: ${id}`))
  for (const v of VRAGEN) {
    const id = kaartIdVan(v)
    if (!SECTIES.has(v.sectie)) fouten.push(`${id}: onbekende sectie ${v.sectie}`)
    if (v.figuur && !figuur(v.figuur)) fouten.push(`${id}: figuur ontbreekt ${v.figuur}`)
    if (v.type === 'open') {
      if (!v.modelantwoord?.length) fouten.push(`${id}: geen modelantwoord`)
    } else {
      // de vragenbank heeft 3 tot 6 opties bij meerkeuze en beeldvragen
      const n = v.opties.length
      const aantalOk = v.type === 'juistfout' ? n === 2 : n >= 3 && n <= 6
      if (!aantalOk || v.waarom.length !== n || new Set(v.opties).size !== n || !(v.juist >= 0 && v.juist < n)) fouten.push(`${id}: aantal opties, uitleg per optie of juiste antwoord klopt niet`)
      else if (v.waarom.some((w) => !w?.trim())) fouten.push(`${id}: uitleg ontbreekt`)
    }
    const q = maakNefroVraag(NEFRO_SPECS.find((s) => s.id === id), { rng: mulberry32(1) })
    if (!q || (q.vorm === 'mc' && q.juisteIds.length !== 1)) fouten.push(`${id}: vraag kan niet gebouwd worden`)
  }
  for (const [vraagId, vlakken] of Object.entries(MASKERS)) {
    if (!VRAGEN.some((v) => v.id === vraagId && v.figuur)) fouten.push(`masker zonder vraag met figuur: ${vraagId}`)
    for (const [x, y, b, h] of vlakken) if (x < 0 || y < 0 || x + b > 1.001 || y + h > 1.001) fouten.push(`masker buiten de figuur: ${vraagId}`)
  }
  for (const d of ALLE_DELEN)
    for (const s of d.secties)
      for (const b of s.blokken) if (b.t === 'figuur' && !figuur(b.bestand)) fouten.push(`${s.id}: figuur ontbreekt ${b.bestand}`)
  console.log(`Nier en urinewegen: ${LEERSTOF.length} hoofdstukken, ${SECTIES.size} secties, ${NEFRO_SPECS.length} kaarten`)
  if (fouten.length) {
    console.error(fouten.join('\n'))
    process.exitCode = 1
  }
}

function teControleren() {
  const lijst = VRAGEN.filter((v) => v.teControleren)
  const regels = ['## Nier en urinewegen', '', `${lijst.length} vraag/vragen met een onzeker antwoord.`, '']
  for (const v of lijst) regels.push(`- \`${kaartIdVan(v)}\` (H${v.hoofdstuk}): ${v.vraag} → ${v.juist === null ? '' : v.opties[v.juist]}. ${v.juist === null ? '' : v.waarom[v.juist]}`)
  console.log(regels.join('\n'))
}

if (process.argv.includes('--valideer')) valideer()
else if (process.argv.includes('--te-controleren')) teControleren()
await server.close()
