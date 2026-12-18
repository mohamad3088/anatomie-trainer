// Tandheelkunde – Biostatistiek: neemt de vragenbank over zonder de inhoud te wijzigen. Leest alleen de bronmap.
//   node scripts/thk-biostat/import.mjs              → schrijft src/vakken/thk-biostatistiek/data/{bank,stellingen,scenarios,pico,oud,concepten}.json
//   node scripts/thk-biostat/import.mjs --droog      → alleen controleren, niets schrijven
//   node scripts/thk-biostat/import.mjs --bron <map> → andere bronmap (bv. om te testen)
// Bron: bronnen/thk-biostat/vragen/ (formaat: FORMAAT.md daar, bindend). Ontbrekende bestanden worden overgeslagen
// (lege lijst + melding). Controleert: schema (Zod, src/vakken/thk-biostatistiek/schema.ts), unieke id's over alles,
// 4 unieke opties met precies 1 juist (ook per variant), een `waarom` bij elke foute optie, `bron` "H<n> › kop" = een
// bestaande kop in de samenvatting, concepten bestaan in CONCEPTEN. Eén fout = niets schrijven.
import fs from 'node:fs'
import path from 'node:path'
import { createServer } from 'vite'

const root = path.resolve(import.meta.dirname, '../..')
const arg = (naam) => {
  const i = process.argv.indexOf(naam)
  return i >= 0 ? process.argv[i + 1] : undefined
}
const bron = path.resolve(arg('--bron') ?? path.join(root, 'bronnen/thk-biostat/vragen'))
const uitMap = path.join(root, 'src/vakken/thk-biostatistiek/data')
const droog = process.argv.includes('--droog')
const stil = process.argv.includes('--stil')

const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } })
const laad = (p) => server.ssrLoadModule(`/src/${p}`)
const [S, I] = await Promise.all([laad('vakken/thk-biostatistiek/schema.ts'), laad('vakken/thk-biostatistiek/inhoud.ts')])
await server.close()

const fouten = []
const meldingen = []
const fout = (f, id, t) => fouten.push(`${f}${id ? ` ${id}` : ''}: ${t}`)
const meld = (f, id, t) => meldingen.push(`${f}${id ? ` ${id}` : ''}: ${t}`)
const lees = (f) => JSON.parse(fs.readFileSync(path.join(bron, f), 'utf8').replace(/^﻿/, ''))

if (!fs.existsSync(bron)) {
  console.error(`thk-biostat import: bronmap ontbreekt (${bron})`)
  process.exit(droog ? 0 : 1)
}
const namen = fs.readdirSync(bron).filter((f) => f.endsWith('.json'))
const data = { bank: [], stellingen: [], scenarios: [], pico: [], oud: [], concepten: [] }
const ids = new Map()

// ---------- inlezen en schema ----------
for (const [soort, { patroon, schema }] of Object.entries(S.BESTANDEN)) {
  const lijst = namen.filter((f) => patroon.test(f)).sort((a, b) => (Number(patroon.exec(a)?.[1]) || 0) - (Number(patroon.exec(b)?.[1]) || 0))
  if (!lijst.length) meld(soort, '', 'geen bestand gevonden (overgeslagen)')
  for (const f of lijst) {
    let ruw
    try {
      ruw = lees(f)
    } catch (e) {
      fout(f, '', `geen geldige JSON (${e.message})`)
      continue
    }
    if (!Array.isArray(ruw)) {
      fout(f, '', 'moet een lijst zijn')
      continue
    }
    const hNaam = Number(patroon.exec(f)?.[1])
    for (const item of ruw) {
      if (soort === 'pico' && item && !item.soort) item.soort = 'pico'
      const r = schema.safeParse(item)
      if (!r.success) {
        for (const i of r.error.issues.slice(0, 5)) fout(f, item?.id ?? item?.tag, `${i.path.join('.')}: ${i.message}`)
        continue
      }
      const v = r.data
      const extra = Object.keys(item).filter((k) => !(k in v))
      if (extra.length) meld(f, v.id ?? v.tag, `onbekende velden weggelaten: ${extra.join(', ')}`)
      if (soort !== 'concepten') {
        if (ids.has(v.id)) fout(f, v.id, `dubbele id (ook in ${ids.get(v.id)})`)
        ids.set(v.id, f)
      }
      if (Number.isFinite(hNaam) && v.hoofdstuk !== hNaam) meld(f, v.id, `hoofdstuk ${v.hoofdstuk} in een bestand van H${hNaam}`)
      data[soort].push({ ...v, _bestand: f })
    }
  }
}

// ---------- kop → sectie ----------
function metSectie(x) {
  const m = /^H(\d+) › (.+)$/.exec(x.bron)
  const s = m ? I.sectieBijKop(Number(m[1]), m[2]) : null
  if (!s) {
    fout(x._bestand, x.id ?? x.tag, `onbekende kop in bron: "${x.bron}"`)
    return null
  }
  const { bron: _b, _bestand: _f, ...rest } = x
  return { ...rest, sectie: s.sectie, kop: s.kop }
}

// ---------- concepten ----------
const tags = new Set()
for (const c of data.concepten) {
  if (tags.has(c.tag)) fout(c._bestand, c.tag, 'dubbele concepttag')
  tags.add(c.tag)
}
if (!data.concepten.length) fout('CONCEPTEN.json', '', 'geen concepten: FSRS plant per concept')
for (const c of data.concepten) for (const v of c.verwar) if (!tags.has(v)) meld(c._bestand, c.tag, `verwar "${v}" is geen concept`)
const conceptenOk = (x) => {
  for (const t of x.concepten) if (!tags.has(t)) fout(x._bestand, x.id, `onbekend concept "${t}"`)
  if (x.concepten.length > 2) meld(x._bestand, x.id, `${x.concepten.length} concepten (FORMAAT: 1 of 2)`)
  if (x.verwar && !tags.has(x.verwar)) meld(x._bestand, x.id, `verwar "${x.verwar}" is geen concept`)
}

// ---------- inhoudelijke controles ----------
const oudIds = new Set(data.oud.map((o) => o.id))
const oudOnzeker = new Set(data.oud.filter((o) => o.antwoordOnzeker).map((o) => o.id))
for (const v of data.bank) {
  // Een nabootsing van een oude vraag met onzeker antwoord mag niet als zeker in proefexamen of rapport komen.
  if (v.oudId && oudOnzeker.has(v.oudId) && !v.teControleren) fout(v._bestand, v.id, `oudId "${v.oudId}" heeft een onzeker antwoord: zet teControleren + twijfel`)
  conceptenOk(v)
  for (const [i, variant] of [{ opties: v.opties }, ...v.varianten].entries()) for (const t of S.optieFouten(variant.opties)) fout(v._bestand, v.id, `${i ? `variant ${i}: ` : ''}${t}`)
  const stammen = [v.stam, ...v.varianten.map((x) => x.stam)]
  if (new Set(stammen).size !== stammen.length) meld(v._bestand, v.id, 'twee varianten met dezelfde stam (andere opties)')
  if (v.oudId && !oudIds.has(v.oudId)) meld(v._bestand, v.id, `oudId "${v.oudId}" staat niet in OUD.json`)
}
// Raadbaarheid: de juiste optie mag niet te vaak de langste zijn (gelijke lengte telt mee). Melding boven 40 % per hoofdstuk.
{
  const per = new Map()
  for (const v of data.bank)
    for (const x of [{ opties: v.opties }, ...v.varianten]) {
      const L = x.opties.map((o) => o.tekst.length)
      const j = x.opties.findIndex((o) => o.juist)
      const t = per.get(v.hoofdstuk) ?? [0, 0]
      t[0]++
      if (j >= 0 && L[j] === Math.max(...L)) t[1]++
      per.set(v.hoofdstuk, t)
    }
  for (const [h, [n, l]] of per) if (l / n > 0.4) meld(`BANK_H${h}.json`, '', `juiste optie is in ${Math.round((100 * l) / n)} % van de varianten de langste (max. 40 %)`)
}
for (const p of data.stellingen) {
  conceptenOk(p)
  if (p.juist.length < 5 || p.fout.length < 5) meld(p._bestand, p.id, `${p.juist.length} juist / ${p.fout.length} fout (FORMAAT: minstens 5 van elk)`)
  const alle = [...p.juist, ...p.fout.map((x) => x.tekst)].map((t) => t.toLowerCase())
  if (new Set(alle).size !== alle.length) fout(p._bestand, p.id, 'dezelfde stelling staat er twee keer in')
}
for (const s of data.scenarios) {
  conceptenOk(s)
  const laag = s.tekst.toLowerCase()
  for (const w of s.verklapt) if (!laag.includes(w.toLowerCase())) meld(s._bestand, s.id, `verklappend woord "${w}" staat niet in de tekst`)
}
for (const p of data.pico) {
  conceptenOk(p)
  const velden = p.soort === 'pirt' ? ['P', 'I', 'R', 'T'] : ['P', 'I', 'C', 'O']
  const sleutel = (x) => velden.map((k) => x[k].trim().toLowerCase()).join('|')
  const combis = [sleutel(p), ...p.fout.map(sleutel)]
  if (new Set(combis).size !== combis.length) fout(p._bestand, p.id, 'een foute PICO/PIRT is gelijk aan de juiste of aan een andere')
}
for (const o of data.oud) {
  conceptenOk(o)
  if (o.opties.length) for (const t of S.optieFouten(o.opties)) fout(o._bestand, o.id, t)
}

const uit = Object.fromEntries(Object.entries(data).map(([k, lijst]) => [k, lijst.map(metSectie).filter(Boolean)]))
uit.bank.sort((a, b) => a.hoofdstuk - b.hoofdstuk)
uit.stellingen.sort((a, b) => a.hoofdstuk - b.hoofdstuk)

// ---------- uitslag ----------
if (!stil) for (const m of meldingen) console.log(`  melding: ${m}`)
if (fouten.length) {
  console.error(`thk-biostat import: ${fouten.length} fout(en), niets geschreven`)
  for (const f of fouten.slice(0, 60)) console.error('  ' + f)
  process.exit(1)
}
const varianten = uit.bank.reduce((n, v) => n + 1 + v.varianten.length, 0)
const samenvatting = `${uit.bank.length} bankvragen (${varianten} varianten), ${uit.stellingen.length} stellingenpools, ${uit.scenarios.length} scenario's, ${uit.pico.length} PICO/PIRT, ${uit.oud.length} oude vragen, ${uit.concepten.length} concepten`
if (droog) {
  console.log(`thk-biostat import (droog): ${samenvatting}: in orde.${meldingen.length ? ` ${meldingen.length} melding(en).` : ''}`)
} else {
  fs.mkdirSync(uitMap, { recursive: true })
  for (const [k, lijst] of Object.entries(uit)) fs.writeFileSync(path.join(uitMap, `${k}.json`), JSON.stringify(lijst, null, 1) + '\n')
  console.log(`thk-biostat import: ${samenvatting} → src/vakken/thk-biostatistiek/data/`)
}
