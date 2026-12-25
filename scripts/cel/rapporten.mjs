// Celbiologie: inhoudscontrole en rapporten, rechtstreeks uit de code van de app.
//   node scripts/cel/rapporten.mjs                    → EXAMENANALYSE_CELBIOLOGIE.md + bronnen/celbiologie/steekproef.md
//   node scripts/cel/rapporten.mjs --valideer         → controle (ook onderdeel van `npm run validate`)
//   node scripts/cel/rapporten.mjs --te-controleren   → deel voor TE_CONTROLEREN.md
import fs from 'node:fs'
import path from 'node:path'
import { createServer } from 'vite'

const root = path.resolve(import.meta.dirname, '../..')
const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } })
const laad = (p) => server.ssrLoadModule(`/src/${p}`)
const [{ EXAMENVRAGEN }, { GENERATOREN }, { CASUSSEN }, { KLASSIEKERS }, { SECTIES, HOOFDSTUKKEN }, { MISVATTINGEN }, types, { mulberry32 }, { zittingNaam }, { CEL_SPECS, maakCelVraag }, { STIJLVRAGEN }] = await Promise.all([
  laad('vakken/celbiologie/data/examen.ts'),
  laad('vakken/celbiologie/gen/index.ts'),
  laad('vakken/celbiologie/data/casussen.ts'),
  laad('vakken/celbiologie/data/klassiekers.ts'),
  laad('vakken/celbiologie/inhoud.ts'),
  laad('vakken/celbiologie/misvattingen.ts'),
  laad('vakken/celbiologie/types.ts'),
  laad('lib/questions.ts'),
  laad('vakken/celbiologie/bouw.ts'),
  laad('vakken/celbiologie/kaarten.ts'),
  laad('vakken/celbiologie/stijl.ts'),
])
const { VAARDIGHEID_LABEL, VORM_LABEL, VAARDIGHEDEN } = types
const schrijf = (naam, regels) => {
  const doel = path.join(root, naam)
  fs.mkdirSync(path.dirname(doel), { recursive: true })
  fs.writeFileSync(doel, regels.join('\n') + '\n', 'utf8')
}

function valideer() {
  const fouten = []
  const uniek = (ids, wat) => ids.forEach((id, i) => ids.indexOf(id) !== i && fouten.push(`dubbel ${wat}: ${id}`))
  uniek(CEL_SPECS.map((s) => s.id), 'kaart-id')
  for (const s of CEL_SPECS) if (!s.id.startsWith('cb:')) fouten.push(`id zonder cb: ${s.id}`)
  const klassiek = new Set(KLASSIEKERS.map((k) => k.id))
  for (const x of [...EXAMENVRAGEN, ...GENERATOREN, ...STIJLVRAGEN]) {
    if (!SECTIES.has(x.sectie)) fouten.push(`${x.id}: onbekende sectie ${x.sectie}`)
    if (x.klassieker && !klassiek.has(x.klassieker)) fouten.push(`${x.id}: onbekende klassieker ${x.klassieker}`)
  }
  for (const c of CASUSSEN) for (const s of c.stappen) if (!SECTIES.has(s.sectie)) fouten.push(`casus ${c.id}: onbekende sectie ${s.sectie}`)
  for (const spec of CEL_SPECS)
    for (let seed = 1; seed <= 25; seed++) {
      const v = maakCelVraag(spec, { rng: mulberry32(seed) })
      if (!v || v.opties?.length !== 4 || v.juisteIds?.length !== 1 || new Set(v.opties.map((o) => o.tekst)).size !== 4) fouten.push(`${spec.id} (seed ${seed}): niet precies 4 verschillende opties met 1 juiste`)
      for (const m of Object.values(v?.misvattingen ?? {})) if (!MISVATTINGEN[m]) fouten.push(`${spec.id}: onbekende denkfout ${m}`)
      if (v?.figuur && !fs.existsSync(path.join(root, 'public', v.figuur.map ?? 'figs', v.figuur.bestand))) fouten.push(`${spec.id}: figuur ontbreekt ${v.figuur.bestand}`)
    }
  for (const h of HOOFDSTUKKEN)
    for (const s of h.secties)
      for (const b of s.blokken) if (b.type === 'figuur' && b.bestand && !fs.existsSync(path.join(root, 'public/figs-cel', b.bestand))) fouten.push(`${s.id}: figuur ontbreekt ${b.bestand}`)
  const n = (soort) => CEL_SPECS.filter((s) => s.kaartSoort === soort).length
  console.log(`Celbiologie: ${HOOFDSTUKKEN.length} hoofdstukken, ${SECTIES.size} secties, ${n('generator')} generatoren, ${n('examen')} oude examenvragen, ${n('feit')} casuskaarten, ${n('stijl')} vragen in examenstijl`)
  const unieke = [...new Set(fouten)]
  if (unieke.length) {
    console.error(unieke.slice(0, 40).join('\n'))
    process.exitCode = 1
  } else console.log('Celbiologie: validatie geslaagd.')
}

function teControleren() {
  const algemeen = [
    'Er is geen officiële antwoordsleutel voor de reconstructies: de antwoorden zijn nagerekend of aan de samenvatting getoetst, niet door een docent nagekeken.',
    'Oude examenvragen zijn in eigen woorden herschreven; waar opties of figuren ontbraken zijn ze aangevuld (vermeld bij de vraag).',
    'De figuren bij vragen zijn eigen schematische tekeningen, geen examenfoto’s.',
    'De standaard examenduur en het aandeel oude vragen (25 %) zijn gokken; pas ze aan op de examenpagina.',
    'De stellingenpools, netwerken en vergelijkingstabellen zijn door Claude uit de samenvatting afgeleid.',
    'Pregnenolonsulfaat en Duvanal komen in oude examens voor maar niet in de samenvatting.',
  ]
  const twijfel = EXAMENVRAGEN.filter((v) => v.teControleren)
  console.log(['# Celbiologie', '', '## Algemeen', '', ...algemeen.map((a) => `- ${a}`), '', `## Examenvragen met twijfel (${twijfel.length})`, '', ...twijfel.map((v) => `- **${v.vraag}** (\`cb:ex:${v.id}\`, ${v.zittingen.map(zittingNaam).join(', ')}) — ${v.teControleren}`), ''].join('\n'))
}

function analyse() {
  const zittingen = ['jan2024', 'aug2024', 'jan2025', 'aug2025', 'jan2026a', 'jan2026b', 'aug2026', 'pe1', 'pe2']
  const voor = zittingen.flatMap((z) => EXAMENVRAGEN.filter((v) => v.zittingen.includes(z)).map((v) => ({ z, v })))
  const tabel = (titel, rijen, test, label) => {
    const uit = [`## ${titel}`, '', `| | ${zittingen.map(zittingNaam).join(' | ')} | totaal | aandeel |`, `|---|${'---:|'.repeat(zittingen.length + 2)}`]
    for (const r of rijen) {
      const tel = zittingen.map((z) => voor.filter((x) => x.z === z && test(x.v, r)).length)
      const som = tel.reduce((a, b) => a + b, 0)
      if (som) uit.push(`| ${label(r)} | ${tel.join(' | ')} | ${som} | ${Math.round((100 * som) / voor.length)} % |`)
    }
    uit.push(`| **totaal** | ${zittingen.map((z) => voor.filter((x) => x.z === z).length).join(' | ')} | ${voor.length} | 100 % |`, '')
    return uit
  }
  const klass = KLASSIEKERS.map((k) => {
    const vragen = EXAMENVRAGEN.filter((v) => v.klassieker === k.id)
    const zit = new Set(vragen.flatMap((v) => v.zittingen))
    return { ...k, keer: vragen.reduce((n, v) => n + v.zittingen.length, 0), zit: zit.size, gen: GENERATOREN.filter((g) => g.klassieker === k.id).length }
  }).sort((a, b) => b.zit - a.zit || b.keer - a.keer)
  const vaak = EXAMENVRAGEN.filter((v) => v.zittingen.length >= 3).sort((a, b) => b.zittingen.length - a.zittingen.length)
  schrijf('EXAMENANALYSE_CELBIOLOGIE.md', [
    '# Examenanalyse Celbiologie',
    '',
    'Automatisch gemaakt door `node scripts/cel/rapporten.mjs` uit de vragenbank van de app.',
    '',
    `**Let op bij het lezen:** dit telt de ${EXAMENVRAGEN.length} vragen die uit studentenreconstructies en de proefexamens in bruikbare vorm overbleven, niet de volledige examens van 50 vragen. Verhoudingen zijn dus een schatting. Een vraag die in meerdere zittingen terugkwam telt per zitting.`,
    '',
    ...tabel('Per zitting en hoofdstuk', HOOFDSTUKKEN.map((h) => h.id), (v, h) => `CB${v.hoofdstuk}` === h, (h) => `H${h.slice(2)} ${HOOFDSTUKKEN.find((x) => x.id === h).titel}`),
    ...tabel('Per vaardigheid', VAARDIGHEDEN, (v, s) => v.vaardigheid === s, (s) => VAARDIGHEID_LABEL[s]),
    ...tabel('Per vraagvorm', Object.keys(VORM_LABEL), (v, f) => v.vorm === f, (f) => VORM_LABEL[f]),
    '## Klassiekers',
    '',
    'Vraagtypes die terugkomen, gesorteerd op het aantal zittingen. De laatste kolom zegt hoeveel generatoren er nieuwe varianten van maken.',
    '',
    '| Klassieker | zittingen | keer | generatoren |',
    '|---|---:|---:|---:|',
    ...klass.map((k) => `| ${k.naam} | ${k.zit} | ${k.keer} | ${k.gen} |`),
    '',
    `## Letterlijk (of bijna) herhaalde vragen (3 keer of meer)`,
    '',
    ...vaak.map((v) => `- ${v.vraag} — ${v.zittingen.map(zittingNaam).join(', ')}`),
    '',
    '## Wat dit betekent voor het studeren',
    '',
    '- Hoofdstuk 3 (transport en elektrofysiologie) weegt het zwaarst; begin daar.',
    '- Rekenvragen komen elke zitting terug met andere getallen: oefen de trainers tot je ze zonder formularium herkent.',
    '- Daarna komen netwerkvragen (geneesmiddel → gevolg) en vergelijkingen; oefen die in de netwerkbouwer en de vergelijkingsmatrix.',
  ])

  const uit = ['# Steekproef Celbiologie', '', '20 varianten per generator (seed 1–20). ✓ = juiste optie.', '']
  for (const g of GENERATOREN) {
    uit.push(`## ${g.id} — ${g.titel} (H${g.hoofdstuk}, ${VAARDIGHEID_LABEL[g.vaardigheid]})`, '')
    for (let seed = 1; seed <= 20; seed++) {
      const o = g.maak(mulberry32(seed), ((seed % 3) + 1))
      uit.push(`**${seed}.** ${o.vraag}${o.visual ? ` _[tekening: ${o.visual.soort}]_` : ''}`)
      if (o.sub) uit.push('', ...o.sub.split('\n').map((r) => `> ${r}`), '')
      uit.push(...o.opties.map((x) => `- ${x.juist ? '✓ ' : ''}${x.tekst}`), '')
    }
  }
  schrijf('bronnen/celbiologie/steekproef.md', uit)
  console.log(`EXAMENANALYSE_CELBIOLOGIE.md (${EXAMENVRAGEN.length} vragen) en steekproef (${GENERATOREN.length} generatoren) geschreven.`)
}

if (process.argv.includes('--valideer')) valideer()
else if (process.argv.includes('--te-controleren')) teControleren()
else analyse()
await server.close()
