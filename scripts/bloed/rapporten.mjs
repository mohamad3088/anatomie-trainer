// MFP bloedsomloop: inhoudscontrole, rechtstreeks uit de code van de app.
//   node scripts/bloed/rapporten.mjs --valideer   → controle (ook onderdeel van `npm run validate`)
// Fase 1: samenvatting (BL0–BL16 + BLZ1–BLZ3), elke sectie-id uit vragen/SECTIES.json bestaat, 33 figuren in public/figs-bloed,
// elke formule met KaTeX, geen ruwe markdown in de getoonde tekst, unieke sectie-id's, register en routes.
import fs from 'node:fs'
import path from 'node:path'
import katex from 'katex'
import { createServer } from 'vite'

const root = path.resolve(import.meta.dirname, '../..')
const SECTIES_JSON = path.resolve(root, '../2e bachelor/MFP bloedsomloop/vragen/SECTIES.json')
const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } })
const laad = (p) => server.ssrLoadModule(`/src/${p}`)
const [I, T] = await Promise.all([laad('vakken/bloedsomloop/inhoud.ts'), laad('vakken/bloedsomloop/tekst.ts')])

function valideer() {
  const fouten = []
  const codes = I.HOOFDSTUKKEN.map((h) => h.id)
  for (let i = 0; i <= 16; i++) if (!codes.includes(`BL${i}`)) fouten.push(`hoofdstuk BL${i} ontbreekt`)
  for (const [d, id] of [[I.GROTE_LIJN, 'BLZ1'], [I.OEFENVRAGEN, 'BLZ2'], [I.NIET_VERWERKT, 'BLZ3']]) if (d?.id !== id || !d.secties.length) fouten.push(`slotdeel ${id} ontbreekt of is leeg`)
  for (const h of I.HOOFDSTUKKEN) if (!I.leesbaar(h).length) fouten.push(`${h.id} heeft geen sectie met tekst`)
  const ids = I.ALLE_DELEN.flatMap((h) => h.secties.map((s) => s.id))
  if (new Set(ids).size !== ids.length) fouten.push('dubbele sectie-id’s')
  for (const h of I.ALLE_DELEN) for (const s of h.secties) if (!s.id.startsWith(`${h.id.toLowerCase()}-`)) fouten.push(`sectie-id ${s.id} past niet bij ${h.id}`)
  for (const h of I.ALLE_DELEN) for (const s of h.secties) {
    if (s.ouder && !I.SECTIES.has(s.ouder)) fouten.push(`${s.id}: oudersectie ${s.ouder} bestaat niet`)
    if (!s.blokken.length && !I.kinderen(s.id).length) fouten.push(`${s.id}: geen tekst en geen subsecties`)
  }
  // de vragenbank gebruikt de id's van SECTIES.json: die moeten allemaal bestaan
  let nSecties = 0
  if (fs.existsSync(SECTIES_JSON)) {
    const verwacht = JSON.parse(fs.readFileSync(SECTIES_JSON, 'utf8'))
    nSecties = verwacht.length
    for (const v of verwacht) if (!I.SECTIES.has(v.sectie)) fouten.push(`sectie-id uit SECTIES.json ontbreekt in de samenvatting: ${v.sectie} (${v.kop})`)
  } else console.warn('SECTIES.json niet gevonden, controle overgeslagen:', SECTIES_JSON)

  const blokken = I.ALLE_DELEN.flatMap((d) => d.secties.flatMap((s) => s.blokken))
  const figuren = blokken.filter((b) => b.t === 'figuur')
  const fig = (f) => fs.existsSync(path.join(root, 'public/figs-bloed', f))
  for (const b of figuren) {
    if (!fig(b.bestand)) fouten.push(`figuur ${b.bestand} ontbreekt in public/figs-bloed (draai scripts/bloed/extract_samenvatting.py)`)
    if (!b.bron) fouten.push(`figuur ${b.bestand} heeft geen bron`)
  }
  if (figuren.length !== 33) fouten.push(`verwacht 33 figuren, gevonden ${figuren.length}`)
  const formules = blokken.filter((b) => b.t === 'formule')
  for (const f of formules) {
    try {
      katex.renderToString(f.tekst, { throwOnError: true, displayMode: true })
    } catch (e) {
      fouten.push(`formule rendert niet: ${f.tekst.slice(0, 60)} (${e.message})`)
    }
  }
  // wat de lezer ziet (na **vet**, *cursief* en de labels) mag geen ruwe markdown bevatten
  const titels = I.ALLE_DELEN.flatMap((h) => [h.titel, ...h.secties.map((s) => s.titel)])
  for (const t of [...titels, ...blokken.flatMap((b) => I.fragmenten(b))]) {
    const zicht = T.getoond(t)
    if (/\*\*|!\[|!!|\$|```|^#{1,6} /.test(zicht) || /\*/.test(zicht)) fouten.push(`ruwe markdown in de tekst: ${zicht.slice(0, 100)}`)
  }
  // register en routes
  const register = fs.readFileSync(path.join(root, 'src/vakken/register.ts'), 'utf8')
  const app = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8')
  const routes = [...register.matchAll(/"(\/bloed[^"?]*)"/g)].map((m) => m[1])
  for (const r of new Set(routes)) if (!app.includes(`path="${r}"`)) fouten.push(`register noemt ${r}, maar App.tsx heeft die route niet`)
  const callouts = blokken.filter((b) => b.t === 'callout')
  console.log(
    `MFP bloedsomloop: ${I.HOOFDSTUKKEN.length} hoofdstukken + 3 slotdelen, ${I.SECTIES.size} secties (${nSecties} uit SECTIES.json aanwezig), figuren online ${figuren.filter((b) => fig(b.bestand)).length}/${figuren.length}, ${callouts.length} kaders (${callouts.filter((b) => b.soort === 'letop').length} Let op), ${blokken.filter((b) => b.t === 'tabel').length} tabellen, ${formules.length} formules (KaTeX ok)`,
  )
  if (fouten.length) {
    console.error(fouten.slice(0, 60).join('\n'))
    if (fouten.length > 60) console.error(`… en nog ${fouten.length - 60}`)
    process.exitCode = 1
  }
}

if (process.argv.includes('--valideer')) valideer()
await server.close()
