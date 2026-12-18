// Neemt de vragenbank van Biofysica voor tandartsen over zonder de inhoud te wijzigen. Leest alleen de bronmap.
//   node scripts/biofys/import.mjs            -> schrijft src/vakken/biofysica/data/*.json en inhoud/videos.json
//   node scripts/biofys/import.mjs --droog    -> alleen controleren (zo draait het in npm run validate)
//   node scripts/biofys/import.mjs --bron <map>
// Bron: ../tandheelkunde/Biofysica voor tandartsen/vragen/ (formaat: FORMAAT.md daar). NAAM.json en NAAM_*.json worden
// samengevoegd. Elke fout (Zod, dubbele id, verwijzing naar een onbekende fout/wet, opties zonder precies één juiste,
// kop die niet in de samenvatting staat) stopt het script: dan wordt NIETS geschreven. De map _generatie/ wordt genegeerd.
/* global process */
import fs from 'node:fs'
import path from 'node:path'
import { createServer } from 'vite'
import { z } from 'zod'

// Indices in video-beschrijvingen ("v_max", "E_Na") als gewone tekst: Unicode-subscript als dat kan ("vₘₐₓ"), anders
// zonder liggend streepje ("ENa"). De gedeelde videoknop toont platte tekst, geen KaTeX.
const SUB = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉', a: 'ₐ', e: 'ₑ', o: 'ₒ', x: 'ₓ', h: 'ₕ', k: 'ₖ', l: 'ₗ', m: 'ₘ', n: 'ₙ', p: 'ₚ', s: 'ₛ', t: 'ₜ', i: 'ᵢ', r: 'ᵣ', u: 'ᵤ', v: 'ᵥ', j: 'ⱼ' }
const indices = (t) => (typeof t !== 'string' ? t : t.replace(/_\{?([A-Za-z0-9]+)\}?/g, (_, x) => ([...x].every((c) => SUB[c]) ? [...x].map((c) => SUB[c]).join('') : x)))

const root = path.resolve(import.meta.dirname, '../..')
const arg = (naam) => { const i = process.argv.indexOf(naam); return i >= 0 ? process.argv[i + 1] : undefined }
const bron = path.resolve(arg('--bron') ?? path.join(root, '../tandheelkunde/Biofysica voor tandartsen/vragen'))
const uit = path.join(root, 'src/vakken/biofysica/data')
const droog = process.argv.includes('--droog')

const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } })
const I = await server.ssrLoadModule('/src/vakken/biofysica/inhoud.ts')
await server.close()

const fouten = []
const fout = (bestand, id, tekst) => fouten.push(`${bestand} ${id ?? ''}: ${tekst}`)
if (!fs.existsSync(bron)) {
  console.error(`Bronmap niet gevonden: ${bron}`)
  process.exit(1)
}
const bestanden = fs.readdirSync(bron).filter((f) => f.endsWith('.json'))

function lees(naam) {
  const re = new RegExp(`^${naam}(_[A-Za-z0-9-]+)?\\.json$`)
  const gevonden = bestanden.filter((b) => re.test(b)).sort()
  if (!gevonden.length) fout(naam, '', 'bestand ontbreekt')
  const lijst = []
  let object = null
  for (const f of gevonden) {
    let data
    try {
      data = JSON.parse(fs.readFileSync(path.join(bron, f), 'utf8').replace(/^﻿/, ''))
    } catch (e) {
      fout(f, '', `geen geldige JSON (${e.message})`)
      continue
    }
    if (Array.isArray(data)) for (const r of data) lijst.push({ ...r, __bestand: f })
    else object = { ...data, __bestand: f }
  }
  return { lijst, object }
}

const tekst = z.string().trim().min(1)
const H = z.enum(['H0', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6'])
const vlag = z.boolean().optional().default(false)
const opt = z.string().optional()
const optie = z.object({ tekst, juist: z.boolean(), waarom: tekst })
const redenering = z.object({ tekst, soort: z.enum(['sluitend', 'onvolledig', 'denkfout']), waarom: tekst, fout: opt })
const twijfel = { teControleren: vlag, twijfel: opt }

const S = {
  FOUTEN: z.object({ id: tekst, naam: tekst, uitleg: tekst, hoofdstuk: H, bron: tekst, ...twijfel }),
  WETTEN: z.object({ id: tekst, naam: tekst, hoofdstuk: H, latex: z.string(), voorwaarden: z.array(tekst).min(1), valkuilen: z.array(tekst), sectie: tekst, bron: tekst }),
  STELLINGEN: z.object({ id: tekst, wet: tekst, hoofdstuk: H, sectie: tekst, tekst, juist: z.boolean(), waarom: tekst, fout: opt, bron: tekst, oudExamen: opt, eigenContext: vlag, ...twijfel }),
  ARGUMENTATIE: z.object({
    id: tekst, hoofdstuk: H, sectie: tekst, vraagsoort: z.number().int().min(1).max(6),
    vaardigheid: z.enum(['concept', 'symbolisch', 'numeriek', 'rangschikken', 'grafiek', 'formularium']),
    vraag: tekst, figuur: opt, opties: z.array(optie).min(3).max(5), redeneringen: z.array(redenering).min(3).max(4),
    blokken: z.object({ wet: tekst, toepassing: tekst, conclusie: tekst, afleiders: z.array(tekst).min(1) }).optional(),
    modelantwoord: tekst, bron: tekst, oudExamen: opt, tandContext: opt, eigenContext: vlag, ...twijfel,
  }),
  FLASHCARDS: z.object({ id: tekst, hoofdstuk: H, sectie: tekst, voor: tekst, achter: tekst, bron: tekst }),
  GRAFIEKEN: z.object({ id: tekst, hoofdstuk: H, sectie: tekst, soort: tekst, beschrijving: tekst, vraag: tekst, opties: z.array(optie).min(3).max(5), valkuil: tekst, bron: tekst, oudExamen: opt, tandContext: opt, ...twijfel }),
  OEFENINGEN: z.object({
    id: tekst, hoofdstuk: H, herkomst: z.enum(['les', 'werkzitting', 'oud examen', 'Z2', 'cursus']), bron: tekst, sectie: tekst, titel: tekst, situatie: tekst,
    gegeven: z.record(z.string(), z.object({ waarde: z.number().nullable(), eenheid: z.string(), betekenis: z.string() })),
    gevraagd: z.object({ symbool: z.string(), eenheid: z.string(), betekenis: z.string() }),
    formules: z.array(z.string()), stappen: z.array(tekst).min(1),
    oplossing: z.object({ waarde: z.number().nullable(), eenheid: z.string(), symbolisch: z.string().optional(), antwoord: z.string().optional(), letterlijkUitBron: z.boolean().optional() }),
    klassiekeFouten: z.array(z.object({ fout: tekst, foutFormule: z.string().optional().default(''), foutWaarde: z.number().nullable().optional(), waarom: tekst })).default([]),
    symboolversie: z.boolean(), tandContext: opt, eigenContext: vlag, vraagsoort: z.number().int().min(1).max(6), ...twijfel,
  }),
  OUD: z.object({
    id: tekst, zitting: tekst, nr: z.number().int(), tekst, hoofdstuk: H.nullable().optional(), vraagsoort: z.number().int().min(1).max(6).nullable().optional(), z2: opt,
    aangevuld: opt, antwoord: opt, modelantwoord: opt, opties: z.array(optie).optional(), redeneringen: z.array(redenering).optional(),
    stellingen: z.array(z.object({ tekst, juist: z.boolean(), waarom: tekst })).optional(), onvolledig: z.boolean(), bron: tekst, ...twijfel,
  }),
}
const FORMULARIUM = z.object({
  versie: opt, bron: opt,
  rubrieken: z.array(z.object({ titel: tekst, formules: z.array(z.object({ naam: tekst, latex: tekst })).min(1) })).min(1),
  traagheidsmomenten: z.array(z.object({ voorwerp: tekst, as: tekst, latex: tekst })).min(1),
  constanten: z.array(z.object({ naam: tekst, symbool: tekst, waarde: z.number(), eenheid: z.string() })).min(1),
  trainer: z.array(z.object({ id: tekst, hoofdstuk: H, soort: z.enum(['formule', 'traagheidsmoment', 'modulus', 'constante', 'niet-op-formularium']), situatie: z.string(), vraag: tekst, opties: z.array(optie).min(3).max(5), bron: tekst })),
})

const schoon = ({ __bestand, ...rest }) => rest
function valideer(naam, rijen) {
  const ids = new Map()
  const goed = []
  for (const r of rijen) {
    const p = S[naam].safeParse(r)
    if (!p.success) {
      for (const i of p.error.issues) fout(r.__bestand, r.id, `${i.path.join('.') || '(record)'}: ${i.message}`)
      continue
    }
    if (ids.has(r.id)) fout(r.__bestand, r.id, `dubbele id (ook in ${ids.get(r.id)})`)
    ids.set(r.id, r.__bestand)
    goed.push({ ...p.data, __bestand: r.__bestand })
  }
  return goed
}
const precies1 = (r, opties, veld = 'opties') => {
  if (!opties) return
  const n = opties.filter((o) => o.juist).length
  if (n !== 1) fout(r.__bestand, r.id, `${veld}: ${n} juiste (moet precies 1)`)
  const norm = opties.map((o) => o.tekst.trim().toLowerCase())
  if (new Set(norm).size !== norm.length) fout(r.__bestand, r.id, `${veld}: twee opties met dezelfde tekst`)
}
const sluitend1 = (r, red) => {
  if (!red) return
  const n = red.filter((x) => x.soort === 'sluitend').length
  if (n !== 1) fout(r.__bestand, r.id, `redeneringen: ${n} sluitend (moet precies 1)`)
}
const KOPPEN = new Map()
function sectie(r) {
  const [h, ...rest] = r.sectie.split('›').map((x) => x.trim())
  const kop = rest.join(' › ')
  const n = Number(h.replace(/^H/, ''))
  const s = I.sectieBijKop(n, kop) ?? I.sectieBijKop(n, kop.split('›').pop().trim())
  if (!s) fout(r.__bestand, r.id, `kop "${r.sectie}" niet gevonden in de samenvatting`)
  KOPPEN.set(r.sectie, s)
  return s
}

const D = {}
for (const naam of Object.keys(S)) D[naam] = valideer(naam, lees(naam).lijst)
const fRuw = lees('FORMULARIUM').object
const fp = fRuw ? FORMULARIUM.safeParse(schoon(fRuw)) : null
if (fp && !fp.success) for (const i of fp.error.issues) fout('FORMULARIUM.json', '', `${i.path.join('.')}: ${i.message}`)

const foutIds = new Set(D.FOUTEN.map((f) => f.id))
const wetIds = new Set(D.WETTEN.map((w) => w.id))
const kentFout = (r, id) => { if (id && !foutIds.has(id)) fout(r.__bestand, r.id, `onbekende fout "${id}"`) }

for (const w of D.WETTEN) w.sectieId = sectie(w)
for (const s of D.STELLINGEN) {
  if (!wetIds.has(s.wet)) fout(s.__bestand, s.id, `onbekende wet "${s.wet}"`)
  kentFout(s, s.fout)
  s.sectieId = sectie(s)
}
for (const w of D.WETTEN) {
  const st = D.STELLINGEN.filter((s) => s.wet === w.id)
  const j = st.filter((s) => s.juist).length
  if (st.length < 5 || j < 2 || st.length - j < 2) fout(w.__bestand, w.id, `te weinig stellingen voor een reeks van 5 (${st.length}, ${j} juist)`)
}
for (const a of D.ARGUMENTATIE) {
  precies1(a, a.opties)
  sluitend1(a, a.redeneringen)
  for (const r of a.redeneringen) kentFout(a, r.fout)
  a.sectieId = sectie(a)
}
for (const g of D.GRAFIEKEN) { precies1(g, g.opties); g.sectieId = sectie(g) }
for (const f of D.FLASHCARDS) f.sectieId = sectie(f)
for (const o of D.OEFENINGEN) {
  for (const k of o.klassiekeFouten) kentFout(o, k.fout)
  if (o.oplossing.waarde === null && !o.oplossing.symbolisch && !o.oplossing.antwoord) fout(o.__bestand, o.id, 'oplossing zonder waarde, symbolisch of antwoord')
  o.sectieId = sectie(o)
}
for (const o of D.OUD) {
  precies1(o, o.opties)
  sluitend1(o, o.redeneringen)
  for (const r of o.redeneringen ?? []) kentFout(o, r.fout)
}
if (fp?.success) {
  const ids = new Set()
  for (const t of fp.data.trainer) {
    if (ids.has(t.id)) fout('FORMULARIUM.json', t.id, 'dubbele id')
    ids.add(t.id)
    precies1({ ...t, __bestand: 'FORMULARIUM.json' }, t.opties)
  }
}

// ---------------------------------------------------------------- video's (../voorstellen/videos_biofysica.json)
// Sleutel per sectie-id (hoofdstuk + kop), zoals bij zorgtraject. Alleen goedgekeurde kanalen.
const KANALEN = ['Ninja Nerd', 'Kenhub', 'Professor Dave Explains']
const videoBron = path.join(root, '../voorstellen/videos_biofysica.json')
const videos = {}
if (fs.existsSync(videoBron)) {
  const ruw = JSON.parse(fs.readFileSync(videoBron, 'utf8').replace(/^\uFEFF/, ''))
  for (const lijst of Object.values(ruw))
    for (const v of lijst) {
      const s = I.sectieBijKop(Number(String(v.hoofdstuk).replace(/\D/g, '')), v.kop)
      if (!s) fout('videos_biofysica.json', v.id, `kop "${v.kop}" niet gevonden`)
      else if (!KANALEN.includes(v.kanaal)) console.log(`let op: video ${v.id}: kanaal ${v.kanaal} niet goedgekeurd (overgeslagen)`)
      else {
        // `bij` moet letterlijk in de sectie staan (vakken/videoPlaats.ts). Is het de titel van een andere sectie van
        // hetzelfde hoofdstuk (een subkop), dan hoort de video daar; anders valt `bij` weg (video onderaan).
        let sectie = s
        let bij = v.bij
        if (bij && !JSON.stringify(I.SECTIES.get(s)?.blokken ?? []).includes(bij)) {
          const sub = [...I.SECTIES.values()].find((x) => x.titel === bij && x.id.split('-')[0] === s.split('-')[0])
          if (sub) sectie = sub.id
          else console.log(`let op: video ${v.id}: "${bij}" staat niet in ${s} (video onderaan)`)
          bij = undefined
        }
        ;(videos[sectie] ??= []).push(Object.fromEntries(Object.entries({ id: v.id, start: v.start, einde: v.einde, titel: v.titel, kanaal: v.kanaal, dekt: indices(v.dekt), mist: indices(v.mist), bij }).filter(([, w]) => w !== undefined && w !== '')))
      }
    }
} else console.log("Video's: ../voorstellen/videos_biofysica.json bestaat nog niet")

const tc = [...D.OEFENINGEN, ...D.STELLINGEN, ...D.ARGUMENTATIE, ...D.GRAFIEKEN, ...D.OUD, ...D.FOUTEN].filter((x) => x.teControleren).length
const telling = Object.entries(D).map(([k, v]) => `${k.toLowerCase()} ${v.length}`).join(', ') + (fp?.success ? `, formularium ${fp.data.rubrieken.reduce((s, r) => s + r.formules.length, 0)} formules / ${fp.data.trainer.length} trainervragen` : '')

if (fouten.length) {
  console.error(`Import biofysica: ${fouten.length} fout(en), er is niets geschreven.`)
  for (const f of fouten.slice(0, 80)) console.error('  ' + f)
  process.exit(1)
}
console.log(`Import biofysica ok: ${telling}; ${tc} te controleren; video's ${Object.values(videos).flat().length} bij ${Object.keys(videos).length} secties.`)
if (!droog) {
  fs.mkdirSync(uit, { recursive: true })
  const schrijf = (naam, data) => fs.writeFileSync(path.join(uit, `${naam}.json`), JSON.stringify(data, null, 1) + '\n')
  for (const [naam, rijen] of Object.entries(D)) schrijf(naam.toLowerCase(), rijen.map(schoon))
  schrijf('formularium', fp.data)
  fs.writeFileSync(path.join(root, 'src/vakken/biofysica/inhoud/videos.json'), JSON.stringify(videos, null, 1) + '\n')
  console.log(`geschreven naar ${path.relative(root, uit)}`)
}
