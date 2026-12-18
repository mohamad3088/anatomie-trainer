// Preventieve mondzorg: inhoudscontrole, rechtstreeks uit de code van de app.
//   node scripts/pmz/rapporten.mjs --valideer        -> controle + werkt het gegenereerde deel van EXAMENANALYSE_MONDZORG.md bij
//                                                      (ook onderdeel van `npm run validate`)
//   node scripts/pmz/rapporten.mjs --te-controleren  -> deel voor TE_CONTROLEREN.md (python scripts/te_controleren.py)
//   node scripts/pmz/rapporten.mjs --steekproef      -> bronnen/mondzorg/steekproef.md (40 willekeurige vragen, offline)
// De rest van EXAMENANALYSE_MONDZORG.md (analyse van de oude examens, machineleesbaar blok) wordt nooit overschreven.
import fs, { existsSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import katex from 'katex'
import { createServer } from 'vite'

const root = path.resolve(import.meta.dirname, '../..')
const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } })
const laad = (p) => server.ssrLoadModule(`/src/${p}`)
const [I, K, A, B, R, Q] = await Promise.all([laad('vakken/mondzorg/inhoud.ts'), laad('vakken/mondzorg/kaarten.ts'), laad('vakken/mondzorg/alle.ts'), laad('vakken/mondzorg/bank.ts'), laad('vakken/mondzorg/data/regels.ts'), laad('lib/questions.ts')])

function valideer() {
  const fouten = []
  const codes = I.HOOFDSTUKKEN.map((h) => h.id)
  for (let i = 0; i <= 13; i++) if (!codes.includes(`PM${i}`)) fouten.push(`hoofdstuk PM${i} ontbreekt`)
  for (const [k, d] of [['PMZ1', I.GROTE_LIJN], ['PMZ2', I.OEFENVRAGEN], ['PMZ3', I.NIET_VERWERKT]]) if (d?.id !== k || !d.secties.length) fouten.push(`${k} ontbreekt of is leeg`)
  const ids = I.ALLE_DELEN.flatMap((d) => d.secties.map((s) => s.id))
  ids.forEach((id, i) => ids.indexOf(id) !== i && fouten.push(`dubbele sectie-id: ${id}`))
  for (const d of I.ALLE_DELEN) {
    const pre = d.id === 'PMZ1' ? 'pmz1-' : d.id === 'PMZ2' ? 'pmz2-' : d.id === 'PMZ3' ? 'pmz3-' : `pm${I.nummer(d.id)}-`
    for (const s of d.secties) if (!s.id.startsWith(pre) || !/^[a-z0-9-]+$/.test(s.id)) fouten.push(`sectie-id ${s.id} past niet bij ${d.id}`)
  }
  const blokken = I.ALLE_DELEN.flatMap((d) => d.secties.flatMap((s) => s.blokken))
  for (const b of blokken.filter((b) => b.t === 'figuur')) if (!fs.existsSync(path.join(root, 'public/figs-pmz', b.bestand))) fouten.push(`figuur ${b.bestand} ontbreekt in public/figs-pmz (draai scripts/pmz/extract_samenvatting.py)`)
  for (const f of blokken.filter((b) => b.t === 'formule' && b.tex)) {
    try {
      katex.renderToString(f.tekst, { throwOnError: true, displayMode: true })
    } catch (e) {
      fouten.push(`formule rendert niet: ${f.tekst.slice(0, 60)} (${e.message})`)
    }
  }
  for (const t of blokken.flatMap((b) => I.fragmenten(b))) {
    for (const m of t.match(/\$[^$\n]+\$/g) ?? []) {
      try {
        katex.renderToString(m.slice(1, -1), { throwOnError: true })
      } catch (e) {
        fouten.push(`formule in de tekst rendert niet: ${m.slice(0, 60)} (${e.message})`)
      }
    }
    if (/!\[|^\s*#{2,} |```|^\*!!/.test(t)) fouten.push(`ruwe markdown in de tekst: ${t.slice(0, 80)}`)
  }
  // vragenbank: elke sectie bestaat, elke bron is niet leeg, id's uniek en met `pm:`
  const kaartIds = K.PMZ_SPECS.map((s) => s.id)
  kaartIds.forEach((id, i) => kaartIds.indexOf(id) !== i && fouten.push(`dubbele kaart-id: ${id}`))
  for (const s of K.PMZ_SPECS) {
    if (!s.id.startsWith('pm:')) fouten.push(`${s.id}: kaart-id begint niet met pm:`)
    if (!I.SECTIES.has(s.sectie)) fouten.push(`${s.id}: onbekende sectie ${s.sectie}`)
    if (!s.bron?.trim()) fouten.push(`${s.id}: lege bron`)
  }
  const nSecties = I.LEERSTOF.reduce((n, h) => n + h.secties.length, 0)
  console.log(`Preventieve mondzorg: ${I.LEERSTOF.length} hoofdstukken, ${nSecties} secties (${ids.length} met PM0 en Z1–Z3), ${blokken.filter((b) => b.t === 'figuur').length} figuren, ${K.PMZ_SPECS.length} kaarten`)
  if (fouten.length) {
    console.error(fouten.slice(0, 40).join('\n'))
    process.exitCode = 1
  }
}

/** De vragenbron moet nog altijd zonder fouten in te lezen zijn (alleen als de bronmap er is). */
function bronControle() {
  const bron = new URL('../../../tandheelkunde/Preventieve mondzorg/vragen', import.meta.url)
  if (!existsSync(bron)) return console.log('Vragenbron niet gevonden: import --droog overgeslagen')
  const r = spawnSync(process.execPath, [fileURLToPath(new URL('./import.mjs', import.meta.url)), '--droog'], { encoding: 'utf8' })
  if (r.status !== 0) { console.error(r.stdout + r.stderr); process.exitCode = 1 }
}

// ---------- gegenereerd deel van de examenanalyse ----------
const BEGIN = '<!-- PMZ-RAPPORT:BEGIN (gegenereerd door scripts/pmz/rapporten.mjs; niet met de hand aanpassen) -->'
const EINDE = '<!-- PMZ-RAPPORT:EINDE -->'
const VORM_NAAM = { ...B.VORM_LABEL, zorgplan: 'Zorgplan', dossier: 'Patiënt', reken: 'Rekenen', bank: 'Meerkeuze', misvatting: 'Misvatting', familie: 'Verwarbare begrippen', oud: 'Oud examen' }

/** Alle kaarten met hoofdstuk, vorm, sectie(s), concepten en of ze te controleren zijn. */
function kaarten() {
  const uit = B.BANK.map((s) => ({ id: s.id, h: I.nummer(s.hoofdstuk), vorm: s.vorm, secties: [s.sectie], concepten: s.concepten, onderwerp: s.onderwerp, tc: s.teControleren || '', examen: false }))
  const gezien = new Set(uit.map((x) => x.id))
  for (const it of A.ITEMS) {
    if (gezien.has(it.id)) continue
    gezien.add(it.id)
    const secties = new Set()
    for (let i = 1; i <= 40; i++) { const v = it.maak(Q.mulberry32(i)); if (v.lees?.sectie) secties.add(v.lees.sectie) }
    uit.push({ id: it.id, h: it.hoofdstuk, vorm: it.vorm, secties: [...secties], concepten: it.concepten, tc: it.teControleren ? 'te controleren' : '', examen: it.examen })
  }
  const ex = new Set(A.ITEMS.filter((x) => x.examen).map((x) => x.id))
  for (const k of uit) k.examen = ex.has(k.id)
  return uit
}

function analyseBlok() {
  const ks = kaarten()
  const vormen = [...new Set(ks.map((k) => k.vorm))]
  const r = [BEGIN, '', '## 7. Stand van de vragenbank', '', `Gegenereerd uit de code van de site. ${ks.length} kaarten (een kaart is een pool van varianten; een generator telt één keer), waarvan ${ks.filter((k) => k.examen).length} in aanmerking voor het proefexamen.`, '']
  r.push('### 7a. Verdeling per hoofdstuk en vraagvorm', '', `| Hoofdstuk | ${vormen.map((v) => VORM_NAAM[v] ?? v).join(' | ')} | Totaal | Proefexamen |`, `|---|${vormen.map(() => '---:').join('|')}|---:|---:|`)
  for (const h of I.LEERSTOF) {
    const n = I.nummer(h.id)
    const hk = ks.filter((k) => k.h === n)
    r.push(`| ${I.kort(h.id)} ${h.titel} | ${vormen.map((v) => hk.filter((k) => k.vorm === v).length || '').join(' | ')} | ${hk.length} | ${hk.filter((k) => k.examen).length} |`)
  }
  r.push('', '### 7b. Dekking per sectie', '', 'Een sectie is gedekt als minstens één kaart ernaar verwijst. Secties zonder vraag zijn vaak inleidingen, leerdoelen of samenvattingen.', '', '| Hoofdstuk | Secties | Gedekt | Zonder vraag |', '|---|---:|---:|---|')
  const gedekt = new Set(ks.flatMap((k) => k.secties))
  for (const h of I.LEERSTOF) {
    const zonder = h.secties.filter((s) => !gedekt.has(s.id))
    r.push(`| ${I.kort(h.id)} | ${h.secties.length} | ${h.secties.length - zonder.length} | ${zonder.map((s) => s.titel).join('; ') || '–'} |`)
  }
  const tc = ks.filter((k) => k.tc)
  r.push('', '### 7c. Te controleren', '', `${tc.length} kaarten en ${R.REGELS.filter((x) => x.teControleren).length} zorgplanregels staan op "te controleren" (geoefend met label, niet in het proefexamen). De lijst staat in TE_CONTROLEREN.md (\`python scripts/te_controleren.py\`).`)
  r.push('', '### 7d. Oude examenonderwerpen: frequentie en dekking', '', 'Gedekt = aantal kaarten met dit onderwerp of concept (oude examenvragen zelf meegeteld).', '', '| Onderwerp | Zittingen | Jaren | Laatst | Kaarten | Gedekt |', '|---|---:|---:|---|---:|---|')
  for (const o of B.KLASSIEKERS.slice().sort((a, b) => b.aantal - a.aantal)) {
    const n = ks.filter((k) => k.onderwerp === o.slug || k.concepten.includes(o.slug)).length
    r.push(`| ${o.naam} (\`${o.slug}\`) | ${o.aantal} | ${o.aantalJaren} | ${o.laatsteJaar} | ${n} | ${n >= 3 ? 'ja' : n ? 'beperkt' : 'nee'} |`)
  }
  r.push('', EINDE)
  return r.join('\n')
}

function schrijfAnalyse() {
  const f = path.join(root, 'EXAMENANALYSE_MONDZORG.md')
  const t = fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n')
  const blok = analyseBlok()
  let nieuw
  if (t.includes(BEGIN.slice(0, 20))) nieuw = t.replace(new RegExp(`${BEGIN.slice(0, 20).replace(/[-[\]()]/g, '\\$&')}[\\s\\S]*?${EINDE.replace(/[-[\]()]/g, '\\$&')}`), blok)
  else nieuw = t.replace('## Te controleren', `${blok}\n\n## Te controleren`)
  if (!nieuw.includes(EINDE)) { console.error('EXAMENANALYSE_MONDZORG.md: plaats voor het gegenereerde deel niet gevonden'); process.exitCode = 1; return }
  if (nieuw !== t) { fs.writeFileSync(f, nieuw); console.log('EXAMENANALYSE_MONDZORG.md: deel 7 bijgewerkt') }
}

function teControleren() {
  const uit = ['## Preventieve mondzorg', '']
  for (const x of R.REGELS.filter((x) => x.teControleren)) uit.push(`- regel \`${x.id}\` (${x.bron}): ${x.teControleren}`)
  for (const k of kaarten().filter((k) => k.tc)) uit.push(`- \`${k.id}\` (${k.secties[0] ?? ''}): ${k.tc === true ? 'te controleren' : k.tc}`)
  uit.push('- proefexamen: aantal vragen (standaard 20) en duur zijn niet gekend; gewichten H10 ×1,5 en klassiekers ×2 zijn een keuze')
  console.log(uit.join('\n'))
}

/** 40 willekeurige meerkeuzevragen (vast zaad) voor een steekproef door een mens. Gaat niet online (bronnen/ is gitignored). */
function steekproef() {
  const rng = Q.mulberry32(20270122)
  const pool = Q.shuffle(A.ITEMS.filter((x) => x.examen), rng).slice(0, 40)
  const r = ['# Steekproef Preventieve mondzorg', '', `40 willekeurige vragen uit het proefexamen-aanbod (zaad 20270122), ${new Date().toISOString().slice(0, 10)}.`, '']
  pool.forEach((it, i) => {
    const v = it.maak(rng)
    r.push(`## ${i + 1}. \`${it.id}\` (H${it.hoofdstuk}, ${VORM_NAAM[it.vorm] ?? it.vorm})`, '', v.prompt, '')
    for (const o of v.opties ?? []) r.push(`- ${v.juisteIds?.includes(o.id) ? '**[juist]** ' : ''}${o.tekst}`)
    r.push('', `Bron: ${v.bron ?? ''}${v.lees?.sectie ? ` (\`${v.lees.sectie}\`)` : ''}`, '')
  })
  const map = path.join(root, 'bronnen/mondzorg')
  fs.mkdirSync(map, { recursive: true })
  fs.writeFileSync(path.join(map, 'steekproef.md'), r.join('\n'))
  console.log('bronnen/mondzorg/steekproef.md geschreven')
}

try {
  if (process.argv.includes('--valideer')) { valideer(); bronControle(); schrijfAnalyse() }
  else if (process.argv.includes('--te-controleren')) teControleren()
  else if (process.argv.includes('--steekproef')) steekproef()
  else console.log('Gebruik: node scripts/pmz/rapporten.mjs --valideer | --te-controleren | --steekproef')
} finally {
  await server.close()
}
