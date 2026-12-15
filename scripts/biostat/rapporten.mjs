// Biostatistiek: inhoudscontrole, rechtstreeks uit de code van de app.
//   node scripts/biostat/rapporten.mjs --valideer         → controle (ook onderdeel van `npm run validate`)
//   node scripts/biostat/rapporten.mjs --te-controleren   → deel voor TE_CONTROLEREN.md
import fs from 'node:fs'
import path from 'node:path'
import { createServer } from 'vite'

const root = path.resolve(import.meta.dirname, '../..')
const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } })
const laad = (p) => server.ssrLoadModule(`/src/${p}`)
const [K, I, S, { CONCEPTEN }, { mulberry32 }] = await Promise.all([
  laad('vakken/biostatistiek/kaarten.ts'),
  laad('vakken/biostatistiek/inhoud.ts'),
  laad('vakken/biostatistiek/schema.ts'),
  laad('vakken/biostatistiek/concepten.ts'),
  laad('lib/questions.ts'),
])

function valideer() {
  const fouten = []
  for (const [schema, data] of [[S.BankSchema, { vragen: K.BANK }], [S.MisvattingenSchema, { groepen: K.GROEPEN }], [S.CasussenSchema, { casussen: K.CASUSSEN }]]) {
    const r = schema.safeParse(data)
    if (!r.success) fouten.push(...r.error.issues.slice(0, 20).map((i) => `${i.path.join('.')}: ${i.message}`))
  }
  const ids = [...K.BANK, ...K.CASUSSEN.flatMap((c) => c.vragen), ...K.GROEPEN].map((v) => v.id)
  ids.forEach((id, i) => ids.indexOf(id) !== i && fouten.push(`dubbele id: ${id}`))
  for (const s of [...K.VRAAG_SPECS, ...K.CONCEPT_SPECS]) {
    if (!I.SECTIES.has(s.sectie)) fouten.push(`${s.id}: onbekende sectie ${s.sectie}`)
    const q = K.maakBiostatVraag(s, { rng: mulberry32(1) })
    if (!q || q.juisteIds.length !== 1 || new Set(q.opties.map((o) => o.tekst)).size !== 4) fouten.push(`${s.id}: vraag kan niet gebouwd worden`)
  }
  for (const [tag, c] of Object.entries(CONCEPTEN)) if (!I.sectieBijKop(c.hoofdstuk, c.sectie)) fouten.push(`concept ${tag}: kop "${c.sectie}" niet in H${c.hoofdstuk}`)
  for (const g of K.GENERATOREN) if (!I.sectieBijKop(g.hoofdstuk, g.sectie)) fouten.push(`${g.id}: kop "${g.sectie}" niet in H${g.hoofdstuk}`)
  for (const d of I.ALLE_DELEN)
    for (const s of d.secties)
      for (const b of s.blokken) if (b.t === 'figuur' && !fs.existsSync(path.join(root, 'public/figs-biostat', b.bestand))) fouten.push(`${s.id}: figuur ontbreekt ${b.bestand}`)
  console.log(`Biostatistiek: ${I.LEERSTOF.length} hoofdstukken, ${I.SECTIES.size} secties, ${K.VRAAG_SPECS.length} vragen en generatoren, ${K.CONCEPT_SPECS.length} conceptkaarten, ${K.BANK.filter((v) => v.onzeker).length} onzeker`)
  if (fouten.length) {
    console.error(fouten.join('\n'))
    process.exitCode = 1
  }
}

function teControleren() {
  const alle = [...K.BANK, ...K.CASUSSEN.flatMap((c) => c.vragen)]
  const onzeker = alle.filter((v) => v.onzeker)
  const na = alle.filter((v) => v.teControleren && !v.onzeker)
  const groepen = K.GROEPEN.filter((g) => g.teControleren)
  const regel = (v) => `- \`${v.id}\` (H${v.hoofdstuk}): ${v.stam.replace(/\s+/g, ' ')} → ${v.opties[v.antwoord]}${v.onzeker ? ` (${v.bijOnzeker})` : ''}`
  console.log(['## Biostatistiek', '', `${na.length} vragen om na te kijken, ${onzeker.length} onzekere reconstructies (tellen niet mee in examen en rapport), ${groepen.length} groepen uitspraken. Alle antwoorden zijn beredeneerd, geen officiële oplossing.`, '', '### Na te kijken', '', ...na.map(regel), ...groepen.map((g) => `- \`${g.id}\` (H${g.hoofdstuk}): groep uitspraken over ${g.concept}`), '', '### Onzekere reconstructies', '', ...onzeker.map(regel)].join('\n'))
}

if (process.argv.includes('--valideer')) valideer()
if (process.argv.includes('--te-controleren')) teControleren()
await server.close()
