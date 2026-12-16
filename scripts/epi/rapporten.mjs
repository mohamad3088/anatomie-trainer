// Epidemiologie: inhoudscontrole, rechtstreeks uit de code van de app.
//   node scripts/epi/rapporten.mjs --valideer          → controle (ook onderdeel van `npm run validate`)
//   node scripts/epi/rapporten.mjs --te-controleren    → deel voor TE_CONTROLEREN.md
import fs from 'node:fs'
import path from 'node:path'
import { createServer } from 'vite'

const root = path.resolve(import.meta.dirname, '../..')
const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } })
const laad = (p) => server.ssrLoadModule(`/src/${p}`)
const [K, I, S, B, H, { CONCEPTEN }, { mulberry32 }] = await Promise.all([
  laad('vakken/epidemiologie/kaarten.ts'),
  laad('vakken/epidemiologie/inhoud.ts'),
  laad('vakken/epidemiologie/schema.ts'),
  laad('vakken/epidemiologie/bouw.ts'),
  laad('vakken/epidemiologie/gen/herken.ts'),
  laad('vakken/epidemiologie/concepten.ts'),
  laad('lib/questions.ts'),
])

function valideer() {
  const fouten = []
  const r = S.BankSchema.safeParse(B.BANK)
  if (!r.success) fouten.push(...r.error.issues.slice(0, 20).map((i) => `bank ${i.path.join('.')}: ${i.message}`))
  for (const s of [...K.VRAAG_SPECS, ...K.CONCEPT_SPECS]) {
    if (!I.SECTIES.has(s.sectie)) fouten.push(`${s.id}: onbekende sectie ${s.sectie}`)
    let v = null
    try {
      v = K.maakEpiVraag(s.id, mulberry32(1))
    } catch (e) {
      fouten.push(`${s.id}: ${e.message}`)
      continue
    }
    if (!v || v.opties.length !== 4 || new Set(v.opties.map((o) => o.tekst)).size !== 4) fouten.push(`${s.id}: vraag kan niet gebouwd worden`)
    else if (!s.onzeker && v.opties.filter((o) => o.juist).length !== 1) fouten.push(`${s.id}: niet precies één juist antwoord`)
  }
  for (const s of B.SCENARIO.sjablonen) fouten.push(...H.controleerSjabloon(s, B.SCENARIO, mulberry32(5), 50))
  for (const [tag, c] of Object.entries(CONCEPTEN)) if (!I.sectieBijKop(c.hoofdstuk, c.kop)) fouten.push(`concept ${tag}: kop "${c.kop}" niet in H${c.hoofdstuk}`)
  for (const g of K.GENERATOREN) if (!I.sectieBijKop(g.hoofdstuk, g.kop)) fouten.push(`${g.id}: kop "${g.kop}" niet in H${g.hoofdstuk}`)
  const figuren = I.ALLE_DELEN.flatMap((d) => d.secties.flatMap((s) => s.blokken.filter((b) => b.t === 'figuur')))
  const online = figuren.filter((b) => fs.existsSync(path.join(root, 'public/figs-epi', b.bestand))).length
  for (const b of figuren) if (!fs.existsSync(path.join(root, 'public/figs-epi', b.bestand))) fouten.push(`figuur ${b.bestand} ontbreekt in public/figs-epi (draai scripts/epi/extract_samenvatting.py)`)
  const oud = B.BANK.oud
  console.log(
    `Epidemiologie: ${I.LEERSTOF.length} hoofdstukken, ${I.SECTIES.size} secties, ${K.VRAAG_SPECS.length} vragen en generatoren (${K.GENERATOREN.length} generatoren, ${B.SCENARIO.sjablonen.length} sjablonen), ${K.CONCEPT_SPECS.length} conceptkaarten, ${oud.filter((v) => v.onzeker || v.juist === null).length} onzekere oude vragen, ${K.VRAAG_SPECS.filter((s) => s.teControleren).length} te controleren, dia-figuren online ${online}/${figuren.length}`,
  )
  if (fouten.length) {
    console.error(fouten.join('\n'))
    process.exitCode = 1
  }
}

function teControleren() {
  const tc = K.VRAAG_SPECS.filter((s) => s.teControleren)
  const onzeker = B.BANK.oud.filter((v) => v.onzeker || v.juist === null)
  const per = new Map()
  for (const s of tc) per.set(s.herkomst, (per.get(s.herkomst) ?? 0) + 1)
  const regels = [
    '## Epidemiologie',
    '',
    `${tc.length} kaarten zijn gemarkeerd "te controleren" (wel oefenen, niet in het proefexamen): ${[...per].map(([h, n]) => `${K.HERKOMST_LABEL[h] ?? h} ${n}`).join(', ')}. ${onzeker.length} oude examenvragen hebben een onzeker antwoord (wel oefenen, niet meetellen).`,
    '',
    '### Te controleren kaarten',
    '',
    ...tc.map((s) => `- \`${s.id}\` (H${s.nr}): ${K.kaartTekst(s.id).replace(/\s+/g, ' ').slice(0, 160)}`),
    '',
    '### Onzekere oude examenvragen',
    '',
    ...onzeker.map((v) => `- \`${v.id}\` (${v.herkomst}): ${v.vraag.replace(/\s+/g, ' ').slice(0, 140)} → ${v.onzekerReden || 'geen reden opgegeven'}`),
  ]
  console.log(regels.join('\n'))
}

if (process.argv.includes('--valideer')) valideer()
if (process.argv.includes('--te-controleren')) teControleren()
await server.close()
