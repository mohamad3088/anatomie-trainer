// Psychologie: inhoudscontrole en rapporten, rechtstreeks uit de code van de app.
//   node scripts/psy/rapporten.mjs                    → EXAMENANALYSE_PSYCHOLOGIE.md + bronnen/psychologie/{vragenbank,steekproef}.md
//   node scripts/psy/rapporten.mjs --valideer         → controle (ook onderdeel van `npm run validate`)
//   node scripts/psy/rapporten.mjs --te-controleren   → deel voor TE_CONTROLEREN.md
import fs from 'node:fs'
import path from 'node:path'
import { createServer } from 'vite'

const root = path.resolve(import.meta.dirname, '../..')
const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } })
const laad = (p) => server.ssrLoadModule(`/src/${p}`)
const [{ EXAMENVRAGEN }, { GENERATOREN }, { FAMILIES, VRAGEN }, { KLASSIEKERS }, { SECTIES, HOOFDSTUKKEN, ALLE_DELEN }, { PSY_SPECS, maakPsyVraag }, types, { mulberry32 }, { telBank }, { VROUWEN, MANNEN }] = await Promise.all([
  laad('vakken/psychologie/data/examen.ts'),
  laad('vakken/psychologie/gen/index.ts'),
  laad('vakken/psychologie/data/index.ts'),
  laad('vakken/psychologie/klassiekers.ts'),
  laad('vakken/psychologie/inhoud.ts'),
  laad('vakken/psychologie/kaarten.ts'),
  laad('vakken/psychologie/types.ts'),
  laad('lib/questions.ts'),
  laad('vakken/psychologie/tellen.ts'),
  laad('vakken/psychologie/basis.ts'),
])
const { TYPE_LABEL, PSY_TYPES } = types
const schrijf = (naam, regels) => {
  const doel = path.join(root, naam)
  fs.mkdirSync(path.dirname(doel), { recursive: true })
  fs.writeFileSync(doel, regels.join('\n') + '\n', 'utf8')
}

const ZITTINGEN = { jan24: '31 jan 2024', aug24: 'aug 2024', jan25: '29 jan 2025', aug25: 'aug 2025', jan26a: '20 jan 2026', jan26b: '27 jan 2026', toledo: 'Toledo', oud: '2014–2023' }
const zittingenVan = (v) => (v.vraag[11]?.z ?? '').split(' ').filter(Boolean)
const titel = (h) => HOOFDSTUKKEN.find((x) => x.id === `PS${h}`).titel

function valideer() {
  const fouten = []
  const ids = PSY_SPECS.map((s) => s.id)
  ids.forEach((id, i) => ids.indexOf(id) !== i && fouten.push(`dubbele kaart-id: ${id}`))
  for (const s of PSY_SPECS) {
    if (!s.id.startsWith('ps:')) fouten.push(`id zonder ps: ${s.id}`)
    if (!SECTIES.has(s.sectie)) fouten.push(`${s.id}: onbekende sectie ${s.sectie}`)
    if (s.klassieker && !KLASSIEKERS[s.klassieker]) fouten.push(`${s.id}: onbekende klassieker ${s.klassieker}`)
    for (let seed = 1; seed <= 25; seed++) {
      const v = maakPsyVraag(s, { rng: mulberry32(seed) })
      if (!v || v.opties?.length !== 4 || v.juisteIds?.length !== 1 || new Set(v.opties.map((o) => o.tekst)).size !== 4) fouten.push(`${s.id} (seed ${seed}): niet precies 4 verschillende opties met 1 juiste`)
      else if (!v.uitleg || !v.bron || v.opties.some((o) => !v.juisteIds.includes(o.id) && !v.hints?.[o.id])) fouten.push(`${s.id} (seed ${seed}): uitleg, bron of waarom bij een foute optie ontbreekt`)
    }
  }
  const zittingen = new Set(Object.keys(ZITTINGEN))
  for (const v of EXAMENVRAGEN) for (const z of zittingenVan(v)) if (!zittingen.has(z)) fouten.push(`${v.vraag[0]}: onbekende zitting ${z}`)
  // Dia-uitsneden (H*_d*.png) blijven lokaal en staan niet in git: alleen de andere figuren zijn verplicht.
  let lokaal = 0
  for (const h of ALLE_DELEN)
    for (const s of h.secties)
      for (const b of s.blokken)
        if (b.t === 'figuur' && !fs.existsSync(path.join(root, 'public/figs-psy', b.bestand))) {
          if (/_d\d+\.png$/.test(b.bestand)) lokaal++
          else fouten.push(`${s.id}: figuur ontbreekt ${b.bestand}`)
        }
  console.log(`Psychologie: ${HOOFDSTUKKEN.length} hoofdstukken, ${SECTIES.size} secties, ${PSY_SPECS.length} kaarten, ${GENERATOREN.length} generatoren, ${EXAMENVRAGEN.length} oude examenvragen${lokaal ? ` (${lokaal} lokale dia-uitsneden niet aanwezig)` : ''}`)
  const unieke = [...new Set(fouten)]
  if (unieke.length) {
    console.error(unieke.slice(0, 40).join('\n'))
    process.exitCode = 1
  } else console.log('Psychologie: validatie geslaagd.')
}

function teControleren() {
  const algemeen = [
    'Er is geen officiële antwoordsleutel voor de reconstructies: de antwoorden zijn aan de samenvatting getoetst, niet door een docent nagekeken.',
    'Oude examenvragen zijn in eigen woorden herschreven; waar opties ontbraken zijn ze aangevuld.',
    'De examendatum (18 januari 2027) en de duur van het proefexamen (60 minuten) zijn schattingen; pas ze aan in de instellingen en op de examenpagina.',
    'De situaties, vragen en stellingen zijn door Claude geschreven op basis van de samenvatting en niet door een docent nagekeken.',
    'H6 en H7 steunen alleen op de dia’s (zo ook de samenvatting).',
    'H10 deel 5 (denkfouten, psychologie van de arts) volgt na de les van 8 december en ontbreekt nog.',
  ]
  const vragen = [...EXAMENVRAGEN.map((v) => ({ ...v, id: `ps:ex:${v.vraag[0]}` })), ...VRAGEN.map((v) => ({ ...v, id: `ps:vig:q:${v.vraag[0]}` }))].filter((v) => v.vraag[11]?.teControleren)
  const begrippen = FAMILIES.flatMap((f) => f.begrippen.filter((b) => b.teControleren).map((b) => ({ id: `ps:vig:${f.id}.${b.id}`, naam: b.naam, reden: b.teControleren })))
  console.log([
    '# Psychologie', '', '## Algemeen', '', ...algemeen.map((a) => `- ${a}`), '',
    `## Vragen met twijfel (${vragen.length})`, '',
    ...vragen.map((v) => `- **${v.vraag[2].replaceAll('\n', ' ')}** (\`${v.id}\`) — ${v.vraag[11].teControleren}`),
    ...(begrippen.length ? ['', `## Begrippen met twijfel (${begrippen.length})`, '', ...begrippen.map((b) => `- **${b.naam}** (\`${b.id}\`) — ${b.reden}`)] : []),
    '',
  ].join('\n'))
}

function analyse() {
  const nu = EXAMENVRAGEN.filter((v) => !v.vraag[11]?.oud)
  const kolommen = Object.keys(ZITTINGEN)
  const voor = kolommen.flatMap((z) => EXAMENVRAGEN.filter((v) => zittingenVan(v).includes(z)).map((v) => ({ z, v })))
  const tabel = (kop, rijen, test, label) => {
    const uit = [`## ${kop}`, '', `| | ${kolommen.map((z) => ZITTINGEN[z]).join(' | ')} | totaal |`, `|---|${'---:|'.repeat(kolommen.length + 1)}`]
    for (const r of rijen) {
      const tel = kolommen.map((z) => voor.filter((x) => x.z === z && test(x.v, r)).length)
      const som = tel.reduce((a, b) => a + b, 0)
      if (som) uit.push(`| ${label(r)} | ${tel.join(' | ')} | ${som} |`)
    }
    uit.push(`| **totaal** | ${kolommen.map((z) => voor.filter((x) => x.z === z).length).join(' | ')} | ${voor.length} |`, '')
    return uit
  }
  const klass = Object.entries(KLASSIEKERS)
    .map(([id, naam]) => {
      const specs = PSY_SPECS.filter((s) => s.klassieker === id)
      const vragen = specs.filter((s) => s.kaartSoort === 'examen').map((s) => EXAMENVRAGEN.find((v) => s.id === `ps:ex:${v.vraag[0]}`))
      const zit = new Set(vragen.flatMap(zittingenVan).filter((z) => z !== 'oud' && z !== 'toledo'))
      return { naam, zit: zit.size, oud: vragen.length, nieuw: specs.length - vragen.length }
    })
    .filter((k) => k.oud)
    .sort((a, b) => b.zit - a.zit || b.oud - a.oud)
  const vaak = EXAMENVRAGEN.map((v) => ({ v, zit: zittingenVan(v).filter((z) => z !== 'oud' && z !== 'toledo') }))
    .filter((x) => x.zit.length >= 3)
    .sort((a, b) => b.zit.length - a.zit.length)

  schrijf('EXAMENANALYSE_PSYCHOLOGIE.md', [
    '# Examenanalyse Psychologie voor artsen',
    '',
    'Automatisch gemaakt door `node scripts/psy/rapporten.mjs` uit de vragenbank van de app.',
    '',
    '## Hoe het examen eruitziet',
    '',
    '- Meerkeuze met 4 antwoorden, 1 juist. Giscorrectie: juist +1, fout −1/3, blanco 0.',
    '- Tot 2024 werden er ongeveer 50 vragen gereconstrueerd; vanaf 2025–2026 zijn het er 30 (20 Van Diest H1–H9, 10 Vandenberghe H10). Dat is een afleiding uit de reconstructies, geen officiële mededeling.',
    '- Typische vorm: een korte situatie waarin je het juiste begrip moet kiezen tussen begrippen die erop lijken. Daarnaast combinaties (2×2, zoals de pijnpoort), “wat klopt niet?”, kleine rekenvragen en onderzoekstabellen (odds ratio, betrouwbaarheidsinterval).',
    '- De duur en de datum van het examen staan in geen enkele bron.',
    '',
    `**Let op bij het lezen:** dit telt de ${EXAMENVRAGEN.length} vragen die uit studentenreconstructies, Toledo-voorbeelden en een oude verzameling in bruikbare vorm overbleven (${nu.length} daarvan passen bij het huidige curriculum), niet de volledige examens. Verhoudingen zijn een schatting. Een vraag die in meerdere zittingen terugkwam telt per zitting.`,
    '',
    ...tabel('Per zitting en hoofdstuk', HOOFDSTUKKEN.map((_h, i) => i + 1), (v, h) => v.hoofdstuk === h, (h) => `H${h} ${titel(h)}`),
    ...tabel('Per vraagtype', PSY_TYPES, (v, t) => (v.vraag[11]?.type ?? 'kennis') === t, (t) => TYPE_LABEL[t]),
    '## Klassiekers',
    '',
    'Onderwerpen die terugkomen, gesorteerd op het aantal examenzittingen (zonder Toledo en de oude verzameling). De laatste kolom telt alleen de zelfgemaakte kaarten die uitdrukkelijk aan het onderwerp gekoppeld zijn; er kunnen er meer over gaan.',
    '',
    '| Klassieker | zittingen | oude vragen | gekoppelde nieuwe kaarten |',
    '|---|---:|---:|---:|',
    ...klass.map((k) => `| ${k.naam} | ${k.zit} | ${k.oud} | ${k.nieuw} |`),
    '',
    '## Vragen die in 3 of meer zittingen terugkwamen',
    '',
    ...vaak.map((x) => `- ${x.v.vraag[2].replaceAll('\n', ' ')} — ${x.zit.map((z) => ZITTINGEN[z]).join(', ')}`),
    '',
    '## Wat dit betekent voor het studeren',
    '',
    '- H10 is een derde van het examen: begin er op tijd aan, vooral pijn, placebo, therapietrouw en gespreksvoering.',
    '- Leren (H5) en stress (H8) komen elke zitting terug met nieuwe situaties: oefen het onderscheid tussen buurbegrippen.',
    '- Reken- en tabelvragen (placebogroepen, therapietrouw, betrouwbaarheidsintervallen) zijn gemakkelijke punten als je de methode kent.',
    '- Wat vóór 2023 gevraagd werd en niet meer in de leerstof zit, staat apart en is standaard uit.',
  ])

  const telling = telBank([...VROUWEN, ...MANNEN])
  const som = (f) => telling.reduce((n, t) => n + f(t), 0)
  schrijf('bronnen/psychologie/vragenbank.md', [
    '# Vragenbank Psychologie',
    '',
    'Automatisch gemaakt door `node scripts/psy/rapporten.mjs`.',
    '',
    'Hoe er geteld is:',
    '- **handgeschreven** = situaties bij begrippen + losse vragen (oude examenvragen apart).',
    '- **varianten** = verschillende vraagteksten (met tekening en juist antwoord) die de kaarten bij herhaald trekken opleveren. Alleen een andere naam of andere afleiders telt niet mee.',
    '- De aantallen liggen hoger dan het aantal ideeën: stellingparen, combinatievragen en rekengeneratoren maken veel varianten van dezelfde kennis. Kijk voor de echte omvang vooral naar “handgeschreven”.',
    '',
    '| Hoofdstuk | handgeschreven | waarvan situaties | stellinggroepen | oude examenvragen | generatoren | kaarten | varianten |',
    '|---|---:|---:|---:|---:|---:|---:|---:|',
    ...telling.map((t) => `| H${t.hoofdstuk} ${titel(t.hoofdstuk)} | ${t.handgeschreven} | ${t.situaties} | ${t.stelgroepen} | ${t.examen} | ${t.generatoren} | ${t.kaarten} | ${t.varianten} |`),
    `| **totaal** | ${som((t) => t.handgeschreven)} | ${som((t) => t.situaties)} | ${som((t) => t.stelgroepen)} | ${som((t) => t.examen)} | ${som((t) => t.generatoren)} | ${som((t) => t.kaarten)} | ${som((t) => t.varianten)} |`,
    '',
    '## Varianten per vraagtype',
    '',
    `| Hoofdstuk | ${PSY_TYPES.map((t) => TYPE_LABEL[t]).join(' | ')} |`,
    `|---|${'---:|'.repeat(PSY_TYPES.length)}`,
    ...telling.map((t) => `| H${t.hoofdstuk} | ${PSY_TYPES.map((x) => t.perType[x] ?? 0).join(' | ')} |`),
    `| **totaal** | ${PSY_TYPES.map((x) => som((t) => t.perType[x] ?? 0)).join(' | ')} |`,
  ])
  const steek = ['# Steekproef Psychologie', '', '5 varianten per generator (seed 1–5). ✓ = juiste optie.', '']
  for (const g of GENERATOREN) {
    steek.push(`## ${g.id} — ${g.titel} (H${g.hoofdstuk})`, '')
    for (let seed = 1; seed <= 5; seed++) {
      const o = g.maak(mulberry32(seed * 31), (seed % 3) + 1)
      steek.push(`**${seed}.** ${o.vraag.split(String.fromCharCode(10)).join(' ')}${o.visual ? ` _[${o.visual.soort}: ${JSON.stringify(o.visual.rijen ?? o.visual.groepen ?? o.visual.venster)}]_` : ''}`)
      steek.push(...o.opties.map((x) => `- ${x.juist ? '✓ ' : ''}${x.tekst}`), '')
    }
  }
  schrijf('bronnen/psychologie/steekproef.md', steek)
  console.log(`EXAMENANALYSE_PSYCHOLOGIE.md (${EXAMENVRAGEN.length} vragen) en bronnen/psychologie/vragenbank.md geschreven.`)
}

if (process.argv.includes('--valideer')) valideer()
else if (process.argv.includes('--te-controleren')) teControleren()
else analyse()
await server.close()
