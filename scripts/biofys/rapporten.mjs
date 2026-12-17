// Biofysica voor tandartsen: inhoudscontrole, rechtstreeks uit de code van de app.
//   node scripts/biofys/rapporten.mjs --valideer   → controle (ook onderdeel van `npm run validate`)
// Fase 1: samenvatting (BF0–BF6 + Z1–Z3), figuren en formularium in public/figs-biofys, elke formule met KaTeX,
// geen ruwe markdown, unieke sectie-id's, oefenvragen (Z2) te splitsen in vraag en uitwerking, register en routes.
import fs from 'node:fs'
import path from 'node:path'
import katex from 'katex'
import { createServer } from 'vite'

const root = path.resolve(import.meta.dirname, '../..')
const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } })
const laad = (p) => server.ssrLoadModule(`/src/${p}`)
const [I, F] = await Promise.all([laad('vakken/biofysica/inhoud.ts'), laad('vakken/fundamenten/regel.ts')])

function valideer() {
  const fouten = []
  const codes = I.HOOFDSTUKKEN.map((h) => h.id)
  for (let i = 0; i <= 6; i++) if (!codes.includes(`BF${i}`)) fouten.push(`hoofdstuk BF${i} ontbreekt`)
  for (const d of [I.GROTE_LIJN, I.OEFENVRAGEN, I.NIET_VERWERKT]) if (!d?.secties?.length) fouten.push(`slotdeel ${d?.id ?? '?'} is leeg`)
  const ids = I.ALLE_DELEN.flatMap((h) => h.secties.map((s) => s.id))
  if (new Set(ids).size !== ids.length) fouten.push('dubbele sectie-id’s')
  for (const h of I.ALLE_DELEN) for (const s of h.secties) if (!s.id.startsWith(`${h.id.toLowerCase()}-`)) fouten.push(`sectie-id ${s.id} past niet bij ${h.id}`)
  const blokken = I.ALLE_DELEN.flatMap((d) => d.secties.flatMap((s) => s.blokken))
  const figuren = blokken.filter((b) => b.t === 'figuur')
  const fig = (f) => fs.existsSync(path.join(root, 'public/figs-biofys', f))
  for (const b of figuren) if (!fig(b.bestand)) fouten.push(`figuur ${b.bestand} ontbreekt in public/figs-biofys (draai scripts/biofys/extract_samenvatting.py)`)
  if (!fig('formularium.pdf')) fouten.push('formularium.pdf ontbreekt in public/figs-biofys')
  const formules = blokken.filter((b) => b.t === 'formule')
  for (const f of formules) {
    try {
      katex.renderToString(f.tekst, { throwOnError: true, displayMode: true })
    } catch (e) {
      fouten.push(`formule rendert niet: ${f.tekst.slice(0, 60)} (${e.message})`)
    }
  }
  for (const t of blokken.flatMap((b) => I.fragmenten(b))) if (/\$|!\[|!!|```|^#{1,6} /.test(t)) fouten.push(`ruwe markdown in de tekst: ${t.slice(0, 80)}`)
  for (const s of I.OEFENVRAGEN.secties.filter((x) => x.groep)) {
    const { vraag, uitwerking } = I.splitsOefenvraag(s)
    if (vraag.flatMap(I.fragmenten).some((t) => /\*\*Antwoord/.test(t))) fouten.push(`${s.id}: het antwoord staat al in de vraag`)
    if (/^[ABC]\d/.test(s.titel) && !uitwerking.length) fouten.push(`${s.id}: geen uitwerking gevonden`)
  }
  // de regel van Wetenschappelijke fundamenten (wordt in fase 5 gebruikt)
  if (!F.beoordeel({ biofysica: 10, biologie: 10, chemie: 10 }).geslaagd || F.beoordeel({ biofysica: 7.9, biologie: 15, chemie: 15 }).geslaagd) fouten.push('fundamenten/regel.ts: 10/20- of 8/20-regel klopt niet')
  // register en routes
  const register = fs.readFileSync(path.join(root, 'src/vakken/register.ts'), 'utf8')
  const app = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8')
  const routes = [...register.matchAll(/"(\/biofys[^"?]*)"/g)].map((m) => m[1])
  for (const r of new Set(routes)) if (!app.includes(`path="${r}"`)) fouten.push(`register noemt ${r}, maar App.tsx heeft die route niet`)
  const callouts = blokken.filter((b) => b.t === 'callout')
  const oud = I.OEFENVRAGEN.secties.filter((s) => /^A\d/.test(s.titel)).length
  console.log(
    `Biofysica: ${I.HOOFDSTUKKEN.length} hoofdstukken, ${I.SECTIES.size} secties, figuren online ${figuren.filter((b) => fig(b.bestand)).length}/${figuren.length}, ${callouts.length} kaders (${callouts.filter((b) => b.soort === 'letop').length} Let op), ${formules.length} formules (KaTeX ok), ${oud} oude examenvragen uitgewerkt (Z2 deel A)`,
  )
  if (fouten.length) {
    console.error(fouten.join('\n'))
    process.exitCode = 1
  }
}

if (process.argv.includes('--valideer')) valideer()
await server.close()
