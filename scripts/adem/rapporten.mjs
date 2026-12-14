// MFP ademhalingsstelsel: inhoudscontrole, rechtstreeks uit de code van de app.
//   node scripts/adem/rapporten.mjs --valideer         → controle (ook onderdeel van `npm run validate`)
//   node scripts/adem/rapporten.mjs --te-controleren   → deel voor TE_CONTROLEREN.md
import fs from 'node:fs'
import path from 'node:path'
import { createServer } from 'vite'

const root = path.resolve(import.meta.dirname, '../..')
const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } })
const laad = (p) => server.ssrLoadModule(`/src/${p}`)
const [K, { SECTIES, ALLE_DELEN, LEERSTOF }, { FIGUREN, VRAAGMASKERS }, { mulberry32 }] = await Promise.all([
  laad('vakken/adem/kaarten.ts'),
  laad('vakken/adem/inhoud.ts'),
  laad('vakken/adem/data/figuren.ts'),
  laad('lib/questions.ts'),
])
const figuur = (bestand) => fs.existsSync(path.join(root, 'public/figs-adem', bestand))

function valideer() {
  const fouten = []
  const ids = K.ADEM_SPECS.map((s) => s.id)
  ids.forEach((id, i) => ids.indexOf(id) !== i && fouten.push(`dubbele kaart-id: ${id}`))
  for (const s of K.ADEM_SPECS) {
    if (s.sectie && !SECTIES.has(s.sectie)) fouten.push(`${s.id}: onbekende sectie ${s.sectie}`)
    const q = K.maakAdemVraag(s, { rng: mulberry32(1) })
    if (!q || (q.vorm === 'mc' && q.juisteIds.length !== 1)) fouten.push(`${s.id}: vraag kan niet gebouwd worden`)
    else {
      if (q.ademBeeld && !figuur(q.ademBeeld.bestand)) fouten.push(`${s.id}: figuur ontbreekt ${q.ademBeeld.bestand}`)
      for (const b of q.ademModel?.figuren ?? []) if (!figuur(b)) fouten.push(`${s.id}: figuur ontbreekt ${b}`)
    }
  }
  for (const v of K.VRAGEN) {
    const n = v.opties.length
    if (v.waarom.length !== n || new Set(v.opties).size !== n || !(v.juist >= 0 && v.juist < n)) fouten.push(`${v.id}: opties, uitleg of juiste antwoord klopt niet`)
  }
  for (const [naam, vlakken] of [...FIGUREN.map((f) => [f.naam, f.maskers]), ...Object.entries(VRAAGMASKERS)])
    for (const [x, y, b, h] of vlakken) if (x < 0 || y < 0 || x + b > 1.001 || y + h > 1.001) fouten.push(`masker buiten de figuur: ${naam}`)
  for (const d of ALLE_DELEN)
    for (const s of d.secties)
      for (const b of s.blokken) if (b.t === 'figuur' && !figuur(b.bestand)) fouten.push(`${s.id}: figuur ontbreekt ${b.bestand}`)
  console.log(`Ademhalingsstelsel: ${LEERSTOF.length} hoofdstukken, ${SECTIES.size} secties, ${K.ADEM_SPECS.length} kaarten`)
  if (fouten.length) {
    console.error(fouten.join('\n'))
    process.exitCode = 1
  }
}

function teControleren() {
  const vragen = K.VRAGEN.filter((v) => v.teControleren)
  const oef = K.OEFENINGEN.filter((v) => v.teControleren)
  const oud = K.OUDE_MC.filter((v) => v.onzeker)
  const open = K.OPEN.filter((v) => v.teControleren)
  const regels = ['## MFP ademhalingsstelsel', '', `${vragen.length} vragen, ${oef.length} oefeningen, ${open.length} open vragen en ${oud.length} oude meerkeuzevragen met een onzeker antwoord.`, '']
  for (const v of vragen) regels.push(`- \`${K.kaartIdVan(v.id)}\` (H${v.hoofdstuk}): ${v.vraag} → ${v.opties[v.juist]}. ${v.waarom[v.juist]}`)
  for (const v of oef) regels.push(`- \`${K.kaartIdVan(v.id)}\` (H${v.hoofdstuk}): ${v.titel}`)
  for (const v of open) regels.push(`- \`${K.kaartIdVan(v.id)}\` (H${v.hoofdstuk}): ${v.vraag}`)
  for (const v of oud) regels.push(`- \`${K.oudKaartId(v.id)}\` (H${v.hoofdstuk}): ${v.titel} → ${v.juistTekst}`)
  console.log(regels.join('\n'))
}

if (process.argv.includes('--valideer')) valideer()
else if (process.argv.includes('--te-controleren')) teControleren()
await server.close()
