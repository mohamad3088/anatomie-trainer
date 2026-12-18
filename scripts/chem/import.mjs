// Importeert de vragenbank van Chemie voor tandartsen (bronnen/chemie/vragen/, gitignored, alleen lezen) naar
// src/vakken/chemie/inhoud/{hand,oud,stellingen,misvattingen,formules}.json.
//   node scripts/chem/import.mjs           valideren en schrijven
//   node scripts/chem/import.mjs --droog   alleen valideren (zit in `npm run validate`)
// Controles (Zod + verwijzingen): precies 1 juiste optie (tenzij meerdereJuist: minstens 2), 4–5 unieke opties,
// een `waarom` bij elke foute optie, precies 1 sluitende redenering, misvatting-id's bestaan, `sectie` "Hn › kop"
// bestaat in inhoud/samenvatting.json (wordt omgezet naar het sectie-id), id's uniek. Eén fout = niets geschreven.
// Ontbreekt de bank (bv. in CI), dan controleert --droog de al geïmporteerde JSON op dezelfde regels.
/* global process */
import fs from 'node:fs'
import path from 'node:path'
import { z } from 'zod'

const root = path.resolve(import.meta.dirname, '../..')
const BANK = path.join(root, 'bronnen/chemie/vragen')
const UIT = path.join(root, 'src/vakken/chemie/inhoud')
const droog = process.argv.includes('--droog')
const fouten = []
const fout = (m) => fouten.push(m)

// ---------- samenvatting: sectietitel → sectie-id ----------
const sam = JSON.parse(fs.readFileSync(path.join(UIT, 'samenvatting.json'), 'utf8'))
const norm = (t) => t.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
const SECTIES = new Map() // `${hoofdstuk}|${norm(titel)}` → id
const SECTIE_IDS = new Set()
const KOPPEN = new Map() // tussenkoppen
for (const h of sam.hoofdstukken)
  for (const s of h.secties) {
    SECTIES.set(`${h.id}|${norm(s.titel)}`, s.id)
    SECTIE_IDS.add(s.id)
    // een tussenkop (####) binnen de sectie verwijst naar die sectie
    for (const b of s.blokken) if (b.t === 'kop4') KOPPEN.set(`${h.id}|${norm(b.tekst.replace(/\*\*|~/g, ''))}`, s.id)
  }
/** "H7 › 7.2 De zuurtegraad …" → "ch7-7-2-…"; null als de kop niet bestaat. */
function sectieId(tekst, hoofdstuk) {
  const delen = String(tekst).split('›').map((x) => x.trim())
  const h = /^H(\d)$/.exec(delen[0])
  if (!h || `CH${h[1]}` !== hoofdstuk || delen.length < 2) return null
  const kop = norm(delen[1])
  const exact = SECTIES.get(`${hoofdstuk}|${kop}`) ?? KOPPEN.get(`${hoofdstuk}|${kop}`)
  if (exact) return exact
  // alleen het nummer ("7.2") of een titel zonder nummer
  for (const [k, id] of SECTIES) {
    if (!k.startsWith(hoofdstuk + '|')) continue
    const t = k.slice(hoofdstuk.length + 1)
    if (t.replace(/^\d+ \d+ /, '') === kop.replace(/^\d+ \d+ /, '')) return id
  }
  return null
}

// ---------- schema's ----------
const HOOFDSTUK = z.enum(['CH1', 'CH2', 'CH3', 'CH4', 'CH5', 'CH6', 'CH7', 'CH8'])
const tekst = z.string().trim().min(1)
const OptieS = z.object({ tekst, juist: z.boolean(), waarom: z.string().optional(), misvatting: z.string().optional() })
const RedeneringS = z.object({ tekst, soort: z.enum(['sluitend', 'juistAntwoordFouteReden', 'foutLaatsteStap', 'verwisseldPrincipe']), waarom: z.string().optional() })
export const HandS = z.object({
  id: z.string().regex(/^CH[1-8]-[A-Za-z0-9-]+$/),
  hoofdstuk: HOOFDSTUK,
  sectie: tekst,
  bron: tekst,
  vorm: z.enum(['mc', 'welkeFout', 'welkeJuist', 'tweeStellingen', 'meerdereJuist', 'rangschik', 'rekenen']),
  vaardigheid: z.enum(['diagram', 'lechatelier', 'rekenen', 'structuur', 'trends', 'stellingen', 'concept', 'colligatief', 'zuurbase', 'oplossingen']),
  klassieker: z.string().optional(),
  moeilijkheid: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  vraag: tekst,
  figuur: z.string().optional(),
  opties: z.array(OptieS).min(4).max(5),
  stappen: z.array(tekst).min(2).max(6),
  redeneringen: z.array(RedeneringS).min(3).max(4),
  rubriek: z.array(tekst).min(1).max(6),
  modelantwoord: tekst,
  meerdereJuist: z.boolean().optional(),
  tandContext: z.union([z.boolean(), z.string()]).optional(),
  eigenContext: z.boolean().optional(),
  teControleren: z.boolean().optional(),
  twijfel: z.string().optional(),
})
export const OudS = HandS.extend({
  id: z.string().regex(/^ex-[A-Za-z0-9-]+$/),
  zitting: z.enum(['2023-2024', '2024-2025 januari', '2024-2025 herexamen']),
  nr: z.number().int(),
  z2: tekst,
  onvolledigOvergeleverd: z.boolean(),
  aangevuld: z.string().optional(),
})
export const StellingS = z.object({
  id: z.string().regex(/^CH[1-8]-st-\d+$/),
  hoofdstuk: HOOFDSTUK,
  sectie: tekst,
  onderwerp: tekst,
  tekst,
  juist: z.boolean(),
  waarom: tekst,
  misvatting: z.string().optional(),
  bron: tekst,
  teControleren: z.boolean().optional(),
  twijfel: z.string().optional(),
})
export const MisvattingS = z.object({ id: z.string().regex(/^[a-z0-9-]+$/), naam: tekst, uitleg: tekst, hoofdstuk: z.string(), bron: tekst })
export const FormuleS = z.object({
  id: tekst,
  naam: tekst,
  latex: tekst,
  wanneer: tekst,
  grootheden: z.array(z.object({ symbool: z.string(), betekenis: z.string(), eenheid: z.string() })),
  aannames: z.array(z.string()),
  opExamen: z.boolean(),
  hoofdstuk: HOOFDSTUK,
  bron: tekst,
})

const SOORT = { sluitend: undefined, juistAntwoordFouteReden: 'fouteReden', foutLaatsteStap: 'laatsteStap', verwisseldPrincipe: 'verwisseld' }
// 'concept' blijft een eigen vaardigheid ("Begrip toepassen"); 'colligatief' hoort bij oplossingen
const VAARDIGHEID = { colligatief: 'oplossingen' }

/** Controle van één vraag (hand of oud); geeft de opgave in het formaat van src/vakken/chemie/types.ts. */
function zetOm(v, waar, misIds) {
  const juist = v.opties.filter((o) => o.juist).length
  const meer = v.meerdereJuist || v.vorm === 'meerdereJuist'
  if (meer ? juist < 2 : juist !== 1) fout(`${waar}: ${juist} juiste opties${meer ? ' (meerdereJuist: minstens 2)' : ' (moet 1 zijn)'}`)
  const teksten = v.opties.map((o) => o.tekst.toLowerCase().replace(/\s+/g, ' ').trim())
  if (new Set(teksten).size !== teksten.length) fout(`${waar}: opties niet uniek`)
  for (const o of v.opties) {
    if (!o.juist && !o.waarom?.trim()) fout(`${waar}: foute optie zonder waarom: ${o.tekst.slice(0, 40)}`)
    if (o.misvatting && !misIds.has(o.misvatting)) fout(`${waar}: onbekende misvatting ${o.misvatting}`)
  }
  const sluitend = v.redeneringen.filter((r) => r.soort === 'sluitend').length
  if (sluitend !== 1) fout(`${waar}: ${sluitend} sluitende redeneringen (moet 1 zijn)`)
  if (new Set(v.stappen).size !== v.stappen.length) fout(`${waar}: dubbele stappen`)
  const sectie = sectieId(v.sectie, v.hoofdstuk)
  if (!sectie) fout(`${waar}: sectie "${v.sectie}" bestaat niet in de samenvatting`)
  return {
    variant: v.id,
    hoofdstuk: v.hoofdstuk,
    sectie: sectie ?? '',
    vaardigheid: VAARDIGHEID[v.vaardigheid] ?? v.vaardigheid,
    moeilijkheid: v.moeilijkheid,
    ...(v.klassieker ? { klassieker: true } : {}),
    stam: v.vraag,
    ...(meer ? { meerdereJuist: true } : {}),
    opties: v.opties.map((o) => ({ tekst: o.tekst, juist: o.juist, ...(o.waarom ? { waarom: o.waarom } : {}), ...(o.misvatting ? { misvatting: o.misvatting } : {}) })),
    stappen: v.stappen,
    redeneringen: v.redeneringen.map((r) => ({ tekst: r.tekst, juist: r.soort === 'sluitend', ...(SOORT[r.soort] ? { soort: SOORT[r.soort] } : {}), ...(r.waarom && r.soort !== 'sluitend' ? { waarom: r.waarom } : {}) })),
    rubriek: v.rubriek.map((t) => ({ tekst: t })),
    modelantwoord: v.modelantwoord,
    bron: v.bron,
    ...(v.teControleren ? { teControleren: true } : {}),
    ...(v.figuur ? { figuurTekst: v.figuur } : {}),
    vorm: v.vorm,
  }
}

function lees(naam) {
  const bestanden = fs.readdirSync(BANK).filter((f) => f === `${naam}.json` || (f.startsWith(`${naam}_`) && f.endsWith('.json'))).sort()
  return bestanden.flatMap((f) => {
    try {
      const a = JSON.parse(fs.readFileSync(path.join(BANK, f), 'utf8'))
      if (!Array.isArray(a)) throw new Error('geen array')
      return a.map((x, i) => ({ x, waar: `${f}[${i}]${x?.id ? ' ' + x.id : ''}`, bestand: f }))
    } catch (e) {
      fout(`${f}: ${e.message}`)
      return []
    }
  })
}
function parse(schema, rij) {
  const r = schema.safeParse(rij.x)
  if (!r.success) {
    fout(`${rij.waar}: ${r.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')}`)
    return null
  }
  return r.data
}
function uniek(lijst, wat) {
  const gezien = new Set()
  for (const x of lijst) {
    if (gezien.has(x.id)) fout(`${wat}: dubbel id ${x.id}`)
    gezien.add(x.id)
  }
}

if (!fs.existsSync(BANK)) {
  // CI of een checkout zonder de (gitignored) bank: controleer de geïmporteerde bestanden
  if (!droog) {
    console.error('chem-import: bank ontbreekt: ' + BANK)
    process.exit(1)
  }
  const ld = (f) => JSON.parse(fs.readFileSync(path.join(UIT, f), 'utf8'))
  const mis = ld('misvattingen.json')
  const misIds = new Set(mis.map((m) => m.id))
  for (const [f, lijst] of [['hand.json', ld('hand.json')], ['oud.json', ld('oud.json')]]) {
    for (const v of lijst) {
      const o = v.opgave
      const juist = o.opties.filter((x) => x.juist).length
      if (o.meerdereJuist ? juist < 2 : juist !== 1) fout(`${f} ${v.id}: ${juist} juiste opties`)
      if (o.opties.length < 4 || o.opties.length > 5) fout(`${f} ${v.id}: ${o.opties.length} opties`)
      if (!SECTIE_IDS.has(o.sectie)) fout(`${f} ${v.id}: sectie ${o.sectie} bestaat niet`)
      if (o.redeneringen.filter((r) => r.juist).length !== 1) fout(`${f} ${v.id}: niet precies 1 sluitende redenering`)
      for (const x of o.opties) if (x.misvatting && !misIds.has(x.misvatting)) fout(`${f} ${v.id}: onbekende misvatting ${x.misvatting}`)
    }
  }
  for (const s of ld('stellingen.json')) if (!SECTIE_IDS.has(s.sectie)) fout(`stellingen.json ${s.id}: sectie ${s.sectie} bestaat niet`)
  if (fouten.length) {
    console.error('chem-import: ' + fouten.join('\nchem-import: '))
    process.exit(1)
  }
  console.log('chem-import: bank niet aanwezig; geïmporteerde inhoud gecontroleerd')
  process.exit(0)
}

// ---------- misvattingen (ontdubbelen: MISVATTINGEN.json wint) ----------
const misRijen = lees('MISVATTINGEN')
const mis = new Map()
for (const rij of [...misRijen.filter((r) => r.bestand === 'MISVATTINGEN.json'), ...misRijen.filter((r) => r.bestand !== 'MISVATTINGEN.json')]) {
  const m = parse(MisvattingS, rij)
  if (m && !mis.has(m.id)) mis.set(m.id, m)
}
const misIds = new Set(mis.keys())

// ---------- handgeschreven en oude examenvragen ----------
const hand = lees('HAND').map((r) => [r, parse(HandS, r)]).filter(([, v]) => v)
uniek(hand.map(([, v]) => v), 'HAND')
const HAND = hand.map(([r, v]) => ({ id: v.id, ...(v.klassieker ? { thema: v.klassieker } : {}), opgave: zetOm(v, r.waar, misIds) }))

const oud = lees('OUD').map((r) => [r, parse(OudS, r)]).filter(([, v]) => v)
uniek(oud.map(([, v]) => v), 'OUD')
const OUD = oud.map(([r, v]) => ({
  id: v.id,
  zitting: v.zitting,
  nr: v.nr,
  z2: v.z2,
  onvolledigOvergeleverd: v.onvolledigOvergeleverd,
  ...(v.klassieker ? { thema: v.klassieker } : {}),
  opgave: { ...zetOm(v, r.waar, misIds), zitting: v.zitting, ...(v.onvolledigOvergeleverd ? { aangevuld: v.aangevuld ?? 'onvolledig overgeleverd en aangevuld' } : {}) },
}))

// ---------- stellingen ----------
const stel = lees('STELLINGEN').map((r) => [r, parse(StellingS, r)]).filter(([, v]) => v)
uniek(stel.map(([, v]) => v), 'STELLINGEN')
const STELLINGEN = stel.map(([r, s]) => {
  const sectie = sectieId(s.sectie, s.hoofdstuk)
  if (!sectie) fout(`${r.waar}: sectie "${s.sectie}" bestaat niet in de samenvatting`)
  if (s.misvatting && !misIds.has(s.misvatting)) fout(`${r.waar}: onbekende misvatting ${s.misvatting}`)
  return { id: s.id, hoofdstuk: s.hoofdstuk, sectie: sectie ?? '', onderwerp: s.onderwerp, tekst: s.tekst, juist: s.juist, waarom: s.waarom, ...(s.misvatting ? { misvatting: s.misvatting } : {}), bron: s.bron, ...(s.teControleren ? { teControleren: true } : {}) }
})
// per onderwerp minstens 1 juiste en 1 foute stelling (anders geen "welke klopt (niet)")
const groepen = new Map()
for (const s of STELLINGEN) groepen.set(`${s.hoofdstuk}|${s.onderwerp}`, [...(groepen.get(`${s.hoofdstuk}|${s.onderwerp}`) ?? []), s])
for (const [g, l] of groepen) if (l.filter((s) => s.juist).length < 1 || l.filter((s) => !s.juist).length < 1) fout(`stellingen ${g}: geen juiste én foute stelling`)

// ---------- formules ----------
const FORMULES = lees('FORMULES').map((r) => parse(FormuleS, r)).filter(Boolean)
uniek(FORMULES, 'FORMULES')
const opExamen = FORMULES.filter((f) => f.opExamen).map((f) => f.id)
if (opExamen.length !== 2) fout(`FORMULES: ${opExamen.length} formules met opExamen (verwacht 2: bufferformule en kookpuntsverhoging)`)

const MISVATTINGEN = [...mis.values()]
if (fouten.length) {
  console.error('chem-import: ' + fouten.slice(0, 80).join('\nchem-import: ') + (fouten.length > 80 ? `\nchem-import: … en nog ${fouten.length - 80}` : ''))
  console.error(`chem-import: ${fouten.length} fouten, niets geschreven`)
  process.exit(1)
}
const samenvatting = `chem-import: ${HAND.length} handgeschreven, ${OUD.length} oude examenvragen, ${STELLINGEN.length} stellingen (${groepen.size} onderwerpen), ${MISVATTINGEN.length} misvattingen, ${FORMULES.length} formules`
if (droog) {
  // de geïmporteerde bestanden moeten bij de bank horen
  const nu = { 'hand.json': HAND, 'oud.json': OUD, 'stellingen.json': STELLINGEN, 'misvattingen.json': MISVATTINGEN, 'formules.json': FORMULES }
  const verschil = Object.entries(nu).filter(([f, d]) => !fs.existsSync(path.join(UIT, f)) || fs.readFileSync(path.join(UIT, f), 'utf8').replace(/\r\n/g, '\n') !== JSON.stringify(d, null, 1) + '\n').map(([f]) => f)
  if (verschil.length) console.warn(`chem-import: let op, de bank is gewijzigd sinds de laatste import (${verschil.join(', ')}): draai node scripts/chem/import.mjs`)
  console.log(samenvatting + ' (droog)')
  process.exit(0)
}
const schrijf = (f, d) => fs.writeFileSync(path.join(UIT, f), JSON.stringify(d, null, 1) + '\n')
schrijf('hand.json', HAND)
schrijf('oud.json', OUD)
schrijf('stellingen.json', STELLINGEN)
schrijf('misvattingen.json', MISVATTINGEN)
schrijf('formules.json', FORMULES)
console.log(samenvatting)
