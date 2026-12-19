// MFP bloedsomloop: inhoudscontrole, rechtstreeks uit de code van de app.
//   node scripts/bloed/rapporten.mjs --valideer   → controle (ook onderdeel van `npm run validate`)
//   node scripts/bloed/rapporten.mjs --te-controleren → deel voor TE_CONTROLEREN.md (python scripts/te_controleren.py)
// Fase 1: samenvatting (BL0–BL16 + BLZ1–BLZ3), elke sectie-id uit vragen/SECTIES.json bestaat, 33 figuren in public/figs-bloed,
// elke formule met KaTeX, geen ruwe markdown in de getoonde tekst, unieke sectie-id's, register en routes.
// Fase 2: vragenbank (data/bank.json) en oude examens (data/oud.json): import.mjs/oud.mjs --droog (als de bronmap er is),
// elke kaart bouwt een vraag (precies één juiste optie, unieke opties, bestaande sectie), 572 oude vragen met unieke id's,
// formules in modelantwoorden met KaTeX, dekking per sectie (dekking.ts).
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import katex from 'katex'
import { createServer } from 'vite'

const root = path.resolve(import.meta.dirname, '../..')
const SECTIES_JSON = path.resolve(root, '../2e bachelor/MFP bloedsomloop/vragen/SECTIES.json')
const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } })
const laad = (p) => server.ssrLoadModule(`/src/${p}`)
const [I, T, K, D, Q] = await Promise.all([laad('vakken/bloedsomloop/inhoud.ts'), laad('vakken/bloedsomloop/tekst.ts'), laad('vakken/bloedsomloop/kaarten.ts'), laad('vakken/bloedsomloop/dekking.ts'), laad('lib/questions.ts')])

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
  fouten.push(...valideerBank())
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

function valideerBank() {
  const fouten = []
  // de bron (alleen als de vakmap er is): zelfde controle als de import, zonder te schrijven
  if (fs.existsSync(SECTIES_JSON)) {
    for (const script of ['import.mjs', 'oud.mjs']) {
      const r = spawnSync(process.execPath, [path.join(root, 'scripts/bloed', script), '--droog'], { encoding: 'utf8' })
      if (r.status) fouten.push(`scripts/bloed/${script} --droog faalt:\n${(r.stderr || r.stdout).trim().split('\n').slice(0, 10).join('\n')}`)
    }
  }
  const ids = new Set()
  for (const s of K.BLOED_SPECS) {
    if (ids.has(s.id)) fouten.push(`dubbele kaart ${s.id}`)
    ids.add(s.id)
    if (!s.id.startsWith('bl:')) fouten.push(`${s.id}: kaart-id begint niet met bl:`)
    if (s.sectie && !I.SECTIES.has(s.sectie)) fouten.push(`${s.id}: onbekende sectie ${s.sectie}`)
    if (s.herkomst === 'bank' && !s.sectie) fouten.push(`${s.id}: geen sectie`)
    const q = K.maakBloedKaart(s, { rng: Q.mulberry32(1) })
    if (!q) { fouten.push(`${s.id}: bouwt geen vraag`); continue }
    if (q.vorm === 'mc') {
      const teksten = q.opties.map((o) => o.tekst.trim().toLowerCase())
      if (q.juisteIds?.length !== 1 || !q.opties.some((o) => o.id === q.juisteIds[0])) fouten.push(`${s.id}: niet precies één juiste optie`)
      if (new Set(teksten).size !== teksten.length) fouten.push(`${s.id}: opties niet verschillend`)
    }
    if (q.vorm === 'bespreek' && !q.checklist?.length) fouten.push(`${s.id}: open vraag zonder puntenlijst`)
    for (const b of q.bloedBlokken?.blokken ?? []) {
      if (b.t !== 'formule') continue
      try { katex.renderToString(b.tekst, { throwOnError: true, displayMode: true }) } catch (e) { fouten.push(`${s.id}: formule rendert niet (${e.message})`) }
    }
  }
  if (K.OUD.length !== 572) fouten.push(`verwacht 572 oude examenvragen, gevonden ${K.OUD.length}`)
  if (new Set(K.OUD.map((v) => v.id)).size !== K.OUD.length) fouten.push('dubbele id’s in oud.json')
  for (const v of K.OUD) {
    if (v.vorm === 'beeld' && v.trainer && !fs.existsSync(path.join(root, `src/vakken/bloedsomloop/trainers/${v.trainer.naam}`))) fouten.push(`${v.id}: trainer ${v.trainer.naam} bestaat niet`)
    if (v.vorm !== 'beeld' && !ids.has(`bl:${v.id}`)) fouten.push(`${v.id}: geen kaart`)
  }
  fouten.push(...D.dekkingsFouten())
  const per = (f) => K.BLOED_SPECS.filter(f).length
  console.log(`MFP bloedsomloop vragenbank: ${per((s) => s.herkomst === 'bank')} kaarten (${per((s) => s.vorm === 'mc')} mc, ${per((s) => s.vorm === 'stelling')} stellingen, ${per((s) => s.vorm === 'casus')} casusdeelvragen, ${per((s) => s.vorm === 'open')} open, ${per((s) => s.vorm === 'kernfeit')} kernfeiten), ${K.OUD.length} oude vragen (${per((s) => s.vorm === 'oud')} kaarten, ${K.OUD.filter((v) => v.vorm === 'beeld').length} zonder afbeelding, waarvan ${K.OUD.filter((v) => v.vorm === 'beeld' && v.trainer).length} met trainerlink), ${K.UITZONDERINGEN.length} uitzonderingen`)
  return fouten
}

function teControleren() {
  const r = ['## MFP bloedsomloop', '']
  const lijst = K.BLOED_SPECS.filter((s) => s.teControleren)
  r.push(`Vragenbank: ${lijst.length} items met \`teControleren\` (gele chip "te controleren", wel oefenen). De reden staat in TE_CONTROLEREN_*.md van de vragenmakers (hieronder).`, '')
  for (const s of lijst) r.push(`- \`${s.id}\` (${I.kort(s.hoofdstuk)}, ${I.sectieTitel(s.sectie)}): ${s.tekst}`)
  const oud = K.OUD.filter((v) => !v.telt)
  r.push('', `Oude examens: ${oud.filter((v) => v.onvolledig).length} onvolledig en ${oud.filter((v) => v.betwist).length} betwist gereconstrueerd (wel oefenen, niet in proefexamen of rapport); twijfels bij de koppeling: \`vragen/OUD_KOPPELING_TWIJFELS.md\`.`)
  for (const v of K.OUD.filter((x) => x.betwist)) r.push(`- \`${v.id}\` betwist: ${v.onderwerp || v.vraag.slice(0, 100)}`)
  console.log(r.join('\n'))
}

if (process.argv.includes('--valideer')) valideer()
if (process.argv.includes('--te-controleren')) teControleren()
await server.close()
