// Tandheelkunde – Biostatistiek: inhoudscontrole en rapport.
//   node scripts/thk-biostat/rapporten.mjs --valideer   → controle (onderdeel van `npm run validate`): samenvatting,
//        data/*.json aanwezig en leesbaar, en `import.mjs --droog` op de bronmap (als die er is)
//   node scripts/thk-biostat/rapporten.mjs --schrijf    → bronnen/thk-biostat/vragenbank.md (aantallen per hoofdstuk en soort)
// Controleert: samenvatting bestaat, TBS0–TBS13 en TBSZ1–TBSZ3 aanwezig, sectie-id's uniek en met het
// juiste voorvoegsel, elke figuur bestaat in public/figs-thk-biostat/, geen ruwe markdown-resten.
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '../..')
const bestand = path.join(root, 'src/vakken/thk-biostatistiek/inhoud/samenvatting.json')
const figs = path.join(root, 'public/figs-thk-biostat')
const fouten = []

if (!fs.existsSync(bestand)) {
  console.error('thk-biostat: samenvatting ontbreekt (draai python scripts/thk-biostat/extract_samenvatting.py)')
  process.exit(1)
}
const d = JSON.parse(fs.readFileSync(bestand, 'utf8'))
const delen = [...(d.hoofdstukken ?? []), d.grotelijn, d.oefenvragen, d.nietverwerkt].filter(Boolean)
const codes = delen.map((h) => h.id)
const verwacht = [...Array.from({ length: 14 }, (_, i) => `TBS${i}`), 'TBSZ1', 'TBSZ2', 'TBSZ3']
for (const c of verwacht) if (!codes.includes(c)) fouten.push(`hoofdstuk ${c} ontbreekt`)
for (const c of codes) if (!verwacht.includes(c)) fouten.push(`onverwacht hoofdstuk ${c}`)

const ids = new Set()
let figuren = 0
// ruwe markdown die de extractie had moeten omzetten
const RUW = /```|!\[[^\]]*\]\(|^#{1,6}\s|^\|?\s*:?-{3,}:?\s*\||\*!!/m
for (const h of delen) {
  if (!h.secties?.length) fouten.push(`${h.id}: geen secties`)
  const pre = h.id.startsWith('TBSZ') ? `tbsz${h.id.slice(4)}-` : `tbs${h.id.slice(3)}-`
  for (const s of h.secties ?? []) {
    if (ids.has(s.id)) fouten.push(`dubbele sectie-id ${s.id}`)
    ids.add(s.id)
    if (!s.id.startsWith(pre)) fouten.push(`${s.id}: verwacht voorvoegsel ${pre}`)
    if (!s.blokken?.length) fouten.push(`${s.id}: geen blokken`)
    for (const b of s.blokken ?? []) {
      if (b.t === 'figuur') {
        figuren++
        if (!fs.existsSync(path.join(figs, b.bestand))) fouten.push(`${s.id}: figuur ontbreekt in public/figs-thk-biostat: ${b.bestand}`)
        continue
      }
      if (b.t === 'formule') continue
      const tekst = [b.tekst ?? '', ...(b.items ?? []), ...(b.rijen ?? []).flat()].join('\n')
      if (RUW.test(tekst)) fouten.push(`${s.id}: ruwe markdown in ${b.t}: ${tekst.slice(0, 80)}`)
    }
  }
}
if (figuren === 0) fouten.push('geen enkele figuur gevonden')

// ---------- vragenbank (fase 3a) ----------
const dataMap = path.join(root, 'src/vakken/thk-biostatistiek/data')
const DATA_BESTANDEN = ['bank', 'stellingen', 'scenarios', 'pico', 'oud', 'concepten']
const data = {}
for (const b of DATA_BESTANDEN) {
  const p = path.join(dataMap, `${b}.json`)
  if (!fs.existsSync(p)) {
    fouten.push(`data/${b}.json ontbreekt (draai node scripts/thk-biostat/import.mjs)`)
    continue
  }
  try {
    data[b] = JSON.parse(fs.readFileSync(p, 'utf8'))
  } catch (e) {
    fouten.push(`data/${b}.json is geen geldige JSON (${e.message})`)
  }
}
if (data.bank && !data.bank.length) fouten.push('data/bank.json is leeg')
for (const [b, lijst] of Object.entries(data)) for (const x of lijst) if (x.sectie && !ids.has(x.sectie)) fouten.push(`data/${b}.json ${x.id ?? x.tag}: onbekende sectie ${x.sectie}`)

if (process.argv.includes('--valideer')) {
  const imp = spawnSync(process.execPath, [path.join(import.meta.dirname, 'import.mjs'), '--droog', '--stil'], { encoding: 'utf8' })
  if (imp.status !== 0) fouten.push(`import --droog faalt:\n${(imp.stderr || imp.stdout).trim()}`)
  else process.stdout.write(imp.stdout)
  if (fouten.length) {
    console.error(`thk-biostat: ${fouten.length} fout(en)`)
    for (const f of fouten.slice(0, 40)) console.error('  ' + f)
    process.exit(1)
  }
  console.log(`thk-biostat: ${codes.length} delen, ${ids.size} secties, ${figuren} figuren: in orde.`)
}

if (process.argv.includes('--schrijf')) {
  const { createServer } = await import('vite')
  const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } })
  const { K } = await server.ssrLoadModule('/src/vakken/thk-biostatistiek/bank.ts')
  const { stellingCombinaties } = await server.ssrLoadModule('/src/vakken/thk-biostatistiek/kaarten.ts')
  await server.close()
  const r = []
  const H = Array.from({ length: 14 }, (_, i) => i)
  const van = (lijst, h) => lijst.filter((x) => x.hoofdstuk === h)
  r.push('# Vragenbank Biostatistiek (tandheelkunde)', '', `Gegenereerd door \`node scripts/thk-biostat/rapporten.mjs --schrijf\` op ${new Date().toLocaleDateString('sv')}. Bron: \`bronnen/thk-biostat/vragen/\`, geïmporteerd in \`src/vakken/thk-biostatistiek/data/\`.`, '')
  r.push('## Per hoofdstuk', '', '| H | vragen | varianten | stammen | stellingenpools | combinaties | scenario\'s | PICO/PIRT | oud | generatoren | te controleren |', '|---|---|---|---|---|---|---|---|---|---|---|')
  const tot = { v: 0, var: 0, st: 0, sp: 0, comb: 0, sc: 0, pico: 0, oud: 0, gen: 0, tc: 0 }
  for (const h of H) {
    const bank = van(data.bank, h)
    const varianten = bank.reduce((n, v) => n + 1 + v.varianten.length, 0)
    const stammen = new Set(bank.flatMap((v) => [v.stam, ...v.varianten.map((x) => x.stam)])).size
    const pools = van(data.stellingen, h)
    const comb = pools.reduce((n, p) => n + stellingCombinaties(p), 0)
    const sc = van(data.scenarios, h).length
    const pico = van(data.pico, h).length
    const oud = van(data.oud, h).length
    const gen = K.vragen.filter((s) => s.herkomst === 'gen' && s.nr === h).length
    const tc = [...bank, ...pools, ...van(data.scenarios, h), ...van(data.pico, h)].filter((x) => x.teControleren).length
    if (!bank.length && !pools.length && !sc && !pico && !oud && !gen) continue
    Object.entries({ v: bank.length, var: varianten, st: stammen, sp: pools.length, comb, sc, pico, oud, gen, tc }).forEach(([k, n]) => (tot[k] += n))
    r.push(`| H${h} | ${bank.length} | ${varianten} | ${stammen} | ${pools.length} | ${comb} | ${sc} | ${pico} | ${oud} | ${gen} | ${tc} |`)
  }
  r.push(`| **totaal** | ${tot.v} | ${tot.var} | ${tot.st} | ${tot.sp} | ${tot.comb} | ${tot.sc} | ${tot.pico} | ${tot.oud} | ${tot.gen} | ${tot.tc} |`, '')
  r.push('Stammen = verschillende stamteksten in de bank (hoofdvraag + varianten). Combinaties = mogelijke vragen uit de stellingenpools ("duid de foute aan" en "welke is juist", zonder rekening te houden met uitgesloten spiegelparen).', '')
  r.push('## Per soort kaart', '', '| soort | kaarten |', '|---|---|')
  const LABEL = { v: 'bankvraag (tbs:v)', st: 'stellingenpool (tbs:st)', sc: 'designscenario (tbs:sc)', pico: 'PICO/PIRT (tbs:pico)', ex: 'oude examenvraag (tbs:ex)', gen: 'generator (tbs:gen)', concept: 'concept met FSRS (tbs:concept)' }
  for (const [k, l] of Object.entries(LABEL)) r.push(`| ${l} | ${K.specs.filter((s) => s.herkomst === k).length} |`)
  r.push('', '## Per vaardigheid en blok (bankvragen)', '', '| | herkennen | aflezen | rekenen | begrijpen |', '|---|---|---|---|---|')
  for (const b of ['vandamme', 'verbeke', 'molenberghs', 'verbakel', 'werkzitting']) r.push(`| ${b} | ${['herkennen', 'aflezen', 'rekenen', 'begrijpen'].map((v) => data.bank.filter((x) => x.blok === b && x.vaardigheid === v).length).join(' | ')} |`)
  const designs = {}
  for (const s of data.scenarios) designs[s.design] = (designs[s.design] ?? 0) + 1
  r.push('', `## Scenario's`, '', `${data.scenarios.length} scenario's (${data.scenarios.filter((s) => s.taal === 'en').length} Engels). Per design: ${Object.entries(designs).map(([d, n]) => `${d} ${n}`).join(', ')}.`)
  r.push('', '## Oude examenvragen', '', `${data.oud.length} vragen, ${data.oud.filter((o) => !o.opties.length).length} zonder opties ("toon antwoord"), ${data.oud.filter((o) => o.antwoordOnzeker).length} met onzeker antwoord (niet in de sessie), ${new Set(data.oud.filter((o) => o.klassieker).map((o) => o.klassieker)).size} klassiekergroepen.`)
  r.push('', '## Te controleren', '')
  const tcLijst = [...data.bank, ...data.stellingen, ...data.scenarios, ...data.pico].filter((x) => x.teControleren)
  for (const x of tcLijst) r.push(`- \`${x.id}\` (H${x.hoofdstuk}): ${x.twijfel ?? 'geen reden opgegeven'}`)
  if (!tcLijst.length) r.push('Geen.')
  const uit = path.join(root, 'bronnen/thk-biostat/vragenbank.md')
  fs.mkdirSync(path.dirname(uit), { recursive: true })
  fs.writeFileSync(uit, r.join('\n') + '\n')
  console.log(`thk-biostat: rapport geschreven naar bronnen/thk-biostat/vragenbank.md (${tot.var} varianten, ${tcLijst.length} te controleren)`)
}
