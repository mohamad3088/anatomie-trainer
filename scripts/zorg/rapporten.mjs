// Heelkundig zorgtraject: inhoudscontrole, rechtstreeks uit de code van de app.
//   node scripts/zorg/rapporten.mjs --valideer         → controle (ook onderdeel van `npm run validate`)
//   node scripts/zorg/rapporten.mjs --te-controleren   → deel voor TE_CONTROLEREN.md
import fs from 'node:fs'
import path from 'node:path'
import katex from 'katex'
import { createServer } from 'vite'

const root = path.resolve(import.meta.dirname, '../..')
const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } })
const laad = (p) => server.ssrLoadModule(`/src/${p}`)
const [I, G, S, { mulberry32 }, B, K] = await Promise.all([laad('vakken/zorgtraject/inhoud.ts'), laad('vakken/zorgtraject/gen/index.ts'), laad('vakken/zorgtraject/schema.ts'), laad('lib/questions.ts'), laad('vakken/zorgtraject/bank.ts'), laad('vakken/zorgtraject/kaarten.ts')])

function valideer() {
  const fouten = []
  // samenvatting
  const codes = I.HOOFDSTUKKEN.map((h) => h.id)
  for (let i = 0; i <= 14; i++) if (!codes.includes(`ZT${i}`)) fouten.push(`hoofdstuk ZT${i} ontbreekt`)
  const blokken = I.ALLE_DELEN.flatMap((d) => d.secties.flatMap((s) => s.blokken))
  const figuren = blokken.filter((b) => b.t === 'figuur')
  for (const b of figuren) if (!fs.existsSync(path.join(root, 'public/figs-zorg', b.bestand))) fouten.push(`figuur ${b.bestand} ontbreekt in public/figs-zorg (draai scripts/zorg/extract_samenvatting.py)`)
  const formules = blokken.filter((b) => b.t === 'formule')
  for (const f of formules) {
    try {
      katex.renderToString(f.tekst, { throwOnError: true, displayMode: true })
    } catch (e) {
      fouten.push(`formule rendert niet: ${f.tekst.slice(0, 60)} (${e.message})`)
    }
  }
  const teksten = blokken.flatMap((b) => I.fragmenten(b))
  for (const t of teksten) if (/\$|!\[|!!|```/.test(t)) fouten.push(`ruwe markdown in de tekst: ${t.slice(0, 80)}`)
  // trainers
  for (const g of G.GENERATOREN) {
    if (!I.sectieBijKop(g.hoofdstuk, g.kop)) fouten.push(`${g.id}: kop "${g.kop}" niet in H${g.hoofdstuk}`)
    for (let seed = 1; seed <= 50; seed++) {
      let o
      try {
        o = g.maak(mulberry32(seed))
      } catch (e) {
        fouten.push(`${g.id} seed ${seed}: ${e.message}`)
        break
      }
      for (const s of o.stappen) {
        if (s.opties.filter((k) => k.juist).length !== 1) fouten.push(`${g.id} seed ${seed}: niet precies één juist bij "${s.vraag.slice(0, 50)}"`)
        if (!I.sectieBijKop(s.kop.h, s.kop.kop)) fouten.push(`${g.id}: stapkop "${s.kop.kop}" niet in H${s.kop.h}`)
      }
    }
  }
  // video's
  const videos = JSON.parse(fs.readFileSync(path.join(root, 'src/vakken/zorgtraject/inhoud/videos.json'), 'utf8'))
  for (const id of Object.keys(videos)) if (!I.SECTIES.has(id)) fouten.push(`video bij onbekende sectie ${id}`)
  // vragenbank (pas na de import)
  const bank = path.join(root, 'src/vakken/zorgtraject/data/bank.json')
  let bankTekst = 'nog niet geïmporteerd'
  if (fs.existsSync(bank)) {
    const r = S.BankSchema.safeParse(JSON.parse(fs.readFileSync(bank, 'utf8')))
    if (!r.success) fouten.push(...r.error.issues.slice(0, 20).map((i) => `bank ${i.path.join('.')}: ${i.message}`))
    const z2 = new Set(B.BANK.oudIndex.map((x) => x.z2))
    for (let i = 1; i <= 130; i++) if (!z2.has(i)) fouten.push(`Z2-vraag ${i} ontbreekt in de oud-index`)
    for (const x of B.ITEMS) if (!I.sectieBijKop(x.hoofdstuk, x.kop)) fouten.push(`${x.id}: kop "${x.kop}" niet in H${x.hoofdstuk}`)
    for (let h = 1; h <= 14; h++) if (!B.ITEMS.some((x) => x.hoofdstuk === h)) fouten.push(`H${h} heeft geen vragen`)
    for (const id of K.FSRS_IDS) if (!K.specVan(id)) fouten.push(`kaart ${id} niet terug te vinden`)
    const tel = (f) => B.ITEMS.filter(f).length
    bankTekst = `${tel((x) => x.vorm === 'mkv')} meerkeuze, ${tel((x) => x.vorm === 'stelling')} stellingen, ${tel((x) => x.vorm === 'kernfeit')} kernfeiten, ${tel((x) => x.vorm === 'kortopen')} korte open, ${B.HOOFDVRAGEN.length} hoofdvragen, ${B.CASUSSEN.length} casussen (${B.CASUSVRAGEN.length} vragen), ${tel((x) => x.teControleren)} te controleren`
  }
  const callouts = blokken.filter((b) => b.t === 'callout')
  console.log(
    `Heelkundig zorgtraject: ${I.HOOFDSTUKKEN.length} hoofdstukken, ${I.SECTIES.size} secties, figuren online ${figuren.filter((b) => fs.existsSync(path.join(root, 'public/figs-zorg', b.bestand))).length}/${figuren.length}, ${callouts.length} kaders (${callouts.filter((b) => b.soort === 'letop').length} Let op), ${formules.length} formules, ${G.GENERATOREN.length} trainers, vragenbank ${bankTekst}`,
  )
  if (fouten.length) {
    console.error(fouten.join('\n'))
    process.exitCode = 1
  }
}

function teControleren() {
  const items = B.ITEMS.filter((x) => x.teControleren)
  const hv = B.HOOFDVRAGEN.filter((h) => h.teControleren)
  const cs = B.CASUSSEN.filter((c) => c.teControleren)
  const med = B.BANK.medicatie.filter((m) => m.teControleren)
  const tekst = (t) => String(t).replace(/\s+/g, ' ').slice(0, 160)
  const regels = [
    '## Heelkundig zorgtraject',
    '',
    `Gemarkeerd "te controleren" (in de app met een gele chip; wel oefenen; in de examensimulatie alleen als er te weinig andere zijn): ${items.length} vragen, ${hv.length} hoofdvragen, ${cs.length} casussen, ${med.length} medicatie-items.`,
    '',
    '### Vragen',
    '',
    ...items.map((x) => `- \`${x.id}\` (${x.onderdeel}, H${x.hoofdstuk}): ${tekst(K.kaartTekst(`zt:v:${x.id}`))}`),
    '',
    '### Hoofdvragen',
    '',
    ...hv.map((h) => `- \`${h.id}\` (${h.onderdeel}): ${tekst(h.vraag)}`),
    '',
    '### Casussen',
    '',
    ...cs.map((c) => `- \`${c.id}\` (${c.herkomst}): ${tekst(c.titel)}`),
    '',
    '### Medicatie',
    '',
    ...med.map((m) => `- \`${m.id}\`: ${tekst(m.middel)}`),
  ]
  console.log(regels.join('\n'))
}

if (process.argv.includes('--valideer')) valideer()
if (process.argv.includes('--te-controleren')) teControleren()
await server.close()
