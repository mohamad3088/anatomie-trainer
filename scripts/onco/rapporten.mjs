// Oncologie: inhoudscontrole en rapporten, rechtstreeks uit de code van de app.
//   node scripts/onco/rapporten.mjs --valideer   -> controle (ook onderdeel van `npm run validate`)
//   node scripts/onco/rapporten.mjs --schrijf    -> schrijft bronnen/oncologie/dekking.md en vragenbank.md
//   node scripts/onco/rapporten.mjs --te-controleren -> deel voor TE_CONTROLEREN.md
// EXAMENANALYSE_ONCOLOGIE.md wordt NIET overschreven.
import fs from 'node:fs'
import path from 'node:path'
import { createServer } from 'vite'

const root = path.resolve(import.meta.dirname, '../..')
const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } })
const laad = (p) => server.ssrLoadModule(`/src/${p}`)
const [K, I, D, G, { mulberry32 }] = await Promise.all([laad('vakken/oncologie/kaarten.ts'), laad('vakken/oncologie/inhoud.ts'), laad('vakken/oncologie/dekking.ts'), laad('vakken/oncologie/gen/index.ts'), laad('lib/questions.ts')])

function valideer() {
  const fouten = []
  for (const s of K.ONCO_SPECS) {
    if (s.sectie && !I.SECTIES.has(s.sectie)) fouten.push(`${s.id}: onbekende sectie ${s.sectie}`)
    const q = K.maakOncoVraag(s, { rng: mulberry32(1) })
    if (!q) fouten.push(`${s.id}: vraag kan niet gebouwd worden`)
    else if (q.vorm === 'mc' && (q.juisteIds.length !== 1 || new Set(q.opties.map((o) => o.tekst)).size !== q.opties.length)) fouten.push(`${s.id}: opties niet uniek of geen enkele juiste`)
  }
  for (const d of I.ALLE_DELEN)
    for (const s of d.secties)
      for (const b of s.blokken) if (b.t === 'figuur' && !fs.existsSync(path.join(root, 'public/figs-onco', b.bestand))) fouten.push(`${s.id}: figuur ontbreekt ${b.bestand}`)
  const ids = K.ONCO_SPECS.map((s) => s.id)
  ids.forEach((id, i) => ids.indexOf(id) !== i && fouten.push(`dubbele kaart-id: ${id}`))
  console.log(`Oncologie: ${I.LEERSTOF.length} hoofdstukken, ${I.SECTIES.size} secties, ${K.ONCO_SPECS.length} kaarten, ${G.GENERATOREN.length} generatoren, ${K.ONCO_SPECS.filter((s) => s.teControleren).length} te controleren`)
  if (fouten.length) { console.error(fouten.slice(0, 40).join('\n')); process.exitCode = 1 }
}

function schrijf() {
  const dek = D.berekenDekking()
  const uit = ['# Dekking Oncologie (gegenereerd door scripts/onco/rapporten.mjs)', '', 'Per hoofdstuk: Let op\'s, tabelrijen en vette termen uit de samenvatting en of ze in de vragenbank terugkomen (stam, optie of uitleg, begrippenkaart, oefening of open vraag). Een uitzondering staat in `src/vakken/oncologie/data/dekking-uitzonderingen.json` met reden.', '', '| Hoofdstuk | Let op (gedekt/totaal) | Tabelrijen | Vette termen | Termen gedekt % |', '|---|---|---|---|---|']
  const ok = (lijst) => new Set(lijst.map((x) => x.id))
  const uL = ok(D.UITZONDERINGEN.letop), uR = ok(D.UITZONDERINGEN.tabelrij), uT = ok(D.UITZONDERINGEN.term)
  for (const h of dek) {
    const tg = h.termen.filter((t) => t.gedekt || uT.has(t.id)).length
    uit.push(`| ON${h.hoofdstuk} | ${h.letop.filter((x) => x.gedekt || uL.has(x.id)).length}/${h.letop.length} | ${h.rijen.filter((x) => x.gedekt || uR.has(x.id)).length}/${h.rijen.length} | ${tg}/${h.termen.length} | ${Math.round((100 * tg) / Math.max(1, h.termen.length))} % |`)
  }
  for (const h of dek) {
    uit.push('', `## ON${h.hoofdstuk}`, '', '### Let op')
    for (const x of h.letop) uit.push(`- ${x.id}: ${x.gedekt ? `${x.gedekt} vraag/vragen` : uL.has(x.id) ? '**uitzondering**' : '**GEEN DEKKING**'} — ${x.tekst}`)
    const ontbr = h.rijen.filter((x) => !x.gedekt)
    uit.push('', `### Tabelrijen: ${h.rijen.length - ontbr.length}/${h.rijen.length} gedekt`, ...ontbr.map((x) => `- ontbreekt${uR.has(x.id) ? ' (uitzondering)' : ''}: ${x.id} ${x.tekst}`))
    const tont = h.termen.filter((x) => !x.gedekt)
    uit.push('', `### Vette termen zonder dekking (${tont.length} van ${h.termen.length})`, ...tont.map((x) => `- ${uT.has(x.id) ? '(uitzondering) ' : ''}${x.tekst}`))
  }
  fs.writeFileSync(path.join(root, 'bronnen/oncologie/dekking.md'), uit.join('\n') + '\n')

  const specs = K.ONCO_SPECS
  const rij = ['# Vragenbank Oncologie (gegenereerd door scripts/onco/rapporten.mjs)', '', 'Handgeschreven = bankvragen, casussen en kruisvragen. Varianten = geschat aantal verschillende te tonen vormen (misvattingen 4, begrippen 5, stellingen 6 per kaart, tabelkaarten per deel van 4 rijen); generatoren geven elke keer nieuwe getallen.', '', '| Hoofdstuk | Handgeschreven | Generatoren | Open vragen | Misvattingen | Begrippen | Families | Matrices | Combinatiestellingen | Oud (huidig) | Varianten totaal |', '|---|---|---|---|---|---|---|---|---|---|---|']
  const tel = (h, f) => specs.filter((s) => s.nummer === h && f(s)).length
  for (let h = 1; h <= 10; h++) {
    const varianten = specs.filter((s) => s.nummer === h && !s.oudVak).reduce((a, s) => a + ({ misvatting: 4, element: 5, stelling: 6, generator: 0 }[s.kaartSoort] ?? 1), 0)
    rij.push(`| ON${h} | ${tel(h, (s) => ['vraag', 'casus', 'kruis'].includes(s.kaartSoort))} | ${tel(h, (s) => s.kaartSoort === 'generator')} | ${tel(h, (s) => s.soort === 'open' && s.kaartSoort === 'open')} | ${tel(h, (s) => s.kaartSoort === 'misvatting')} | ${tel(h, (s) => s.kaartSoort === 'element')} | ${tel(h, (s) => s.kaartSoort === 'familie')} | ${tel(h, (s) => s.kaartSoort === 'oefening')} | ${tel(h, (s) => s.kaartSoort === 'stelling')} | ${tel(h, (s) => s.kaartSoort === 'oud' && !s.oudVak)} | ${varianten} |`)
  }
  rij.push('', '## Verdeling over soorten vraag (alle bankvragen)', '', '| Hoofdstuk | ' + Object.keys(K.SOORT_LABEL).slice(0, 14).join(' | ') + ' |', '|---|' + '---|'.repeat(14))
  for (let h = 1; h <= 10; h++) rij.push(`| ON${h} | ` + Object.keys(K.SOORT_LABEL).slice(0, 14).map((so) => tel(h, (s) => s.soort === so && ['vraag', 'casus', 'kruis'].includes(s.kaartSoort))).join(' | ') + ' |')
  fs.writeFileSync(path.join(root, 'bronnen/oncologie/vragenbank.md'), rij.join('\n') + '\n')
  console.log('bronnen/oncologie/dekking.md en vragenbank.md geschreven')
}

function teControleren() {
  const lijst = K.ONCO_SPECS.filter((s) => s.teControleren)
  console.log(['## Oncologie', '', `${lijst.length} kaarten staan als "te controleren" gemarkeerd in de bron.`, '', ...lijst.map((s) => `- \`${s.id}\` (H${s.nummer}): ${K.kaartTekst(s.id).replace(/\s+/g, ' ')}`)].join('\n'))
}

if (process.argv.includes('--valideer')) valideer()
if (process.argv.includes('--schrijf')) schrijf()
if (process.argv.includes('--te-controleren')) teControleren()
await server.close()
