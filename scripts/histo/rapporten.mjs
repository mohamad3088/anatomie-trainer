// Histologie: inhoudscontrole en rapporten, rechtstreeks uit de code van de app.
//   node scripts/histo/rapporten.mjs                    → EXAMENANALYSE_HISTOLOGIE.md
//   node scripts/histo/rapporten.mjs --valideer         → controle (ook onderdeel van `npm run validate`)
//   node scripts/histo/rapporten.mjs --te-controleren   → deel voor TE_CONTROLEREN.md
import fs from 'node:fs'
import path from 'node:path'
import { createServer } from 'vite'

const root = path.resolve(import.meta.dirname, '../..')
const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } })
const laad = (p) => server.ssrLoadModule(`/src/${p}`)
const H = 'vakken/histologie'
const [{ EXAMENVRAGEN, ZITTING_NAAM }, { GENERATOREN }, { PREPARATEN, PREPARAAT }, { WEEFSEL }, { STRUCTUUR }, { WERKZITTING }, { SECTIES, HOOFDSTUKKEN }, { HISTO_SPECS, maakHistoVraag }, { DUELS }, { PreparaatSchema }, { mulberry32 }] = await Promise.all([
  laad(`${H}/data/examen.ts`),
  laad(`${H}/gen/index.ts`),
  laad(`${H}/gen/beeld.ts`),
  laad(`${H}/data/weefsels.ts`),
  laad(`${H}/data/structuren.ts`),
  laad(`${H}/data/werkzitting.ts`),
  laad(`${H}/inhoud.ts`),
  laad(`${H}/kaarten.ts`),
  laad(`${H}/gen/foto.ts`),
  laad(`${H}/types.ts`),
  laad('lib/questions.ts'),
])

function valideer() {
  const fouten = []
  const uniek = (ids, wat) => ids.forEach((id, i) => ids.indexOf(id) !== i && fouten.push(`dubbel ${wat}: ${id}`))
  uniek(HISTO_SPECS.map((s) => s.id), 'kaart-id')
  uniek(PREPARATEN.map((p) => p.id), 'preparaat')
  for (const s of HISTO_SPECS) if (!s.id.startsWith('hs:')) fouten.push(`id zonder hs: ${s.id}`)
  for (const p of PREPARATEN) {
    const r = PreparaatSchema.safeParse(p)
    if (!r.success) fouten.push(`${p.id}: ${r.error.issues[0].path.join('.')} ${r.error.issues[0].message}`)
    if (!WEEFSEL.has(p.weefsel)) fouten.push(`${p.id}: onbekend weefsel ${p.weefsel}`)
    if (!fs.existsSync(path.join(root, 'public/figs-histo', p.bestand))) fouten.push(`${p.id}: foto ontbreekt ${p.bestand}`)
    for (const s of p.structuren) if (!STRUCTUUR.has(s.id)) fouten.push(`${p.id}: onbekende structuur ${s.id}`)
  }
  for (const x of [...EXAMENVRAGEN, ...GENERATOREN]) if (!SECTIES.has(x.sectie)) fouten.push(`${x.id}: onbekende sectie ${x.sectie}`)
  for (const q of EXAMENVRAGEN) {
    if (q.foto && !PREPARAAT.has(q.foto.prep)) fouten.push(`${q.id}: onbekend preparaat ${q.foto.prep}`)
    for (const z of q.zittingen) if (!ZITTING_NAAM[z]) fouten.push(`${q.id}: onbekende zitting ${z}`)
  }
  for (const w of WERKZITTING) for (const f of w.fotos) if (!PREPARAAT.has(f)) fouten.push(`werkzitting ${w.nr}: onbekende foto ${f}`)
  for (const spec of HISTO_SPECS)
    for (let seed = 1; seed <= 25; seed++) {
      const v = maakHistoVraag(spec, { rng: mulberry32(seed) })
      if (!v || v.opties?.length !== 4 || v.juisteIds?.length !== 1 || new Set(v.opties.map((o) => o.tekst)).size !== 4) fouten.push(`${spec.id} (seed ${seed}): niet precies 4 verschillende opties met 1 juiste`)
    }
  for (const h of HOOFDSTUKKEN)
    for (const s of h.secties)
      for (const b of s.blokken) if (b.type === 'figuur' && b.bestand && !fs.existsSync(path.join(root, 'public/figs-histo', b.bestand))) fouten.push(`${s.id}: figuur ontbreekt ${b.bestand}`)
  console.log(`Histologie: ${HOOFDSTUKKEN.length} hoofdstukken, ${PREPARATEN.length} preparaten, ${GENERATOREN.length} generatoren, ${EXAMENVRAGEN.length} oude examenvragen`)
  const unieke = [...new Set(fouten)]
  if (unieke.length) {
    console.error(unieke.slice(0, 40).join('\n'))
    process.exitCode = 1
  } else console.log('Histologie: validatie geslaagd.')
}

function teControleren() {
  const vragen = EXAMENVRAGEN.filter((q) => q.teControleren)
  const aangevuld = EXAMENVRAGEN.filter((q) => q.aangevuld)
  const preps = PREPARATEN.filter((p) => p.teControleren)
  const geschat = PREPARATEN.filter((p) => p.labelsGeschat && p.structuren.length)
  const taken = WERKZITTING.flatMap((w) => w.taken.map((t, i) => ({ w, t, i })).filter((x) => x.t.teControleren))
  console.log(
    [
      '# Histologie',
      '',
      `## Examenvragen met twijfel (${vragen.length})`,
      '',
      ...vragen.map((q) => `- \`hs:ex:${q.id}\` ${q.vraag} — ${q.teControleren}`),
      '',
      `## Examenvragen waarvan opties zelf zijn aangevuld (${aangevuld.length})`,
      '',
      'De reconstructie gaf niet alle opties; de ontbrekende afleiders komen uit de samenvatting.',
      '',
      ...aangevuld.map((q) => `- \`hs:ex:${q.id}\` ${q.vraag}`),
      '',
      `## Werkzitting (${taken.length})`,
      '',
      ...taken.map(({ w, t, i }) => `- Preparaat ${w.nr} (${w.titel}), opdracht ${i + 1}: ${t.teControleren}`),
      '',
      `## Preparaten met een opmerking (${preps.length})`,
      '',
      ...preps.map((p) => `- ${p.id} (${p.bron}): ${p.teControleren}`),
      '',
      `## Preparaten met aangeduide punten die jij nog niet hebt nagekeken (${geschat.length})`,
      '',
      'De punten zijn op zicht geplaatst. Kijk ze na in de labeleditor (`/histo/editor` in `npm run dev`) en vink ‘Posities nagekeken’ aan.',
      '',
      geschat.map((p) => p.id).join(', '),
    ].join('\n'),
  )
}

function analyse() {
  const zittingen = Object.keys(ZITTING_NAAM)
  const kop = (eerste) => [`| ${eerste} | ${zittingen.join(' | ')} | totaal |`, `|---|${zittingen.map(() => '---:').join('|')}|---:|`]
  const tabel = (titel, rijen, hoort, naam) => [
    `## ${titel}`,
    '',
    ...kop(titel.replace('Per ', '')),
    ...rijen.map((r) => {
      const v = EXAMENVRAGEN.filter((q) => hoort(q, r))
      return `| ${naam(r)} | ${zittingen.map((z) => v.filter((q) => q.zittingen.includes(z)).length || '·').join(' | ')} | ${v.length} |`
    }),
    '',
  ]
  const vaardig = { herkennen: 'Herkennen op foto', structuur: 'Structuur aanduiden', stellingen: 'Stellingen en tabellen', techniek: 'Techniek', volgorde: 'Volgorde' }
  const vaak = EXAMENVRAGEN.filter((q) => q.zittingen.length >= 2).sort((a, b) => b.zittingen.length - a.zittingen.length)
  const klassiek = EXAMENVRAGEN.filter((q) => q.klassieker)
  const metFoto = EXAMENVRAGEN.filter((q) => q.foto).length
  const uit = [
    '# Examenanalyse Histologie',
    '',
    'Automatisch gemaakt door `node scripts/histo/rapporten.mjs` uit de vragenbank van de app.',
    '',
    `**Let op bij het lezen:** de tabellen tellen de ${EXAMENVRAGEN.length} vragen uit de studentenreconstructies die binnen H1 en H3–H9 vallen en bruikbaar waren. Het zijn dus niet de volledige examens. Een vraag die in meerdere zittingen terugkwam telt per zitting.`,
    '',
    '## Hoe het examen eruitziet',
    '',
    '- Samen met Anatomie I; histologie telt voor 1/3.',
    '- Ongeveer 20 meerkeuzevragen met giscorrectie (januari 2024 vermeldt letterlijk “Histologie: 20 MKV”).',
    '- Januari 2026: in de vier versies stonden 16 tot 20 genummerde histologievragen, waarvan ruwweg 4 op de 10 tot de helft met een foto (7/16, 8/19, 9/20, 11/20, automatisch geteld op woorden als “foto” en “aangeduid”, dus benaderend).',
    `- In de bank van de app hebben ${metFoto} van de ${EXAMENVRAGEN.length} oude vragen een (benaderde) foto. De echte examenfoto’s staan nergens in de app.`,
    '',
    ...tabel('Per hoofdstuk', HOOFDSTUKKEN.map((h) => Number(String(h.id).replace(/\D/g, ''))), (q, h) => q.hoofdstuk === h, (h) => `H${h} ${HOOFDSTUKKEN.find((x) => Number(String(x.id).replace(/\D/g, '')) === h).titel}`),
    ...tabel('Per vraagsoort', Object.keys(vaardig), (q, s) => q.vaardigheid === s, (s) => vaardig[s]),
    'Zittingen:',
    '',
    ...zittingen.map((z) => `- \`${z}\`: ${ZITTING_NAAM[z]}`),
    '',
    `## Vragen die in meerdere zittingen terugkwamen (${vaak.length})`,
    '',
    ...vaak.map((q) => `- ${q.vraag} (H${q.hoofdstuk}) — ${q.zittingen.length}×`),
    '',
    `## Klassiekers (${klassiek.length} vragen)`,
    '',
    'Onderwerpen die over de jaren terugkomen; in de app te oefenen met “⭐ Klassiekers”.',
    '',
    ...klassiek.map((q) => `- H${q.hoofdstuk}: ${q.vraag}`),
    '',
    '## Valkuilen: lijken op elkaar',
    '',
    'Hiervoor heeft de app duels met twee foto’s (“Lookalikes”):',
    '',
    ...DUELS.map((d) => `- ${d.titel}`),
    '',
    '## Buiten de leerstof',
    '',
    'Niet opgenomen: huid, haar, melanocyten, lumbaalpunctie en organellen uit het oude curriculum, en wat de prof uitsloot (o.a. H2, de kleine lettertjes, de meeste afmetingen, monoklonaal versus polyklonaal, de lagen van de cerebrale cortex).',
  ]
  fs.writeFileSync(path.join(root, 'EXAMENANALYSE_HISTOLOGIE.md'), uit.join('\n') + '\n', 'utf8')
  console.log(`EXAMENANALYSE_HISTOLOGIE.md (${EXAMENVRAGEN.length} vragen) geschreven.`)
}

if (process.argv.includes('--valideer')) valideer()
else if (process.argv.includes('--te-controleren')) teControleren()
else analyse()
await server.close()
