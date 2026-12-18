// Leest de vragenbank van Preventieve mondzorg (../tandheelkunde/Preventieve mondzorg/vragen/*.json),
// valideert alles met Zod en schrijft src/vakken/mondzorg/inhoud/*.json met `pm:` voor elke id.
// Gebruik: node scripts/pmz/import.mjs [--droog]
// Bij één fout schrijft het script niets en stopt het met exitcode 1.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { z } from 'zod'

const HIER = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(HIER, '../..')
const BRON = resolve(ROOT, '../tandheelkunde/Preventieve mondzorg/vragen')
const DOEL = join(ROOT, 'src/vakken/mondzorg/inhoud')
const ANALYSE = join(ROOT, 'EXAMENANALYSE_MONDZORG.md')
const droog = process.argv.includes('--droog')

const fouten = []
const fout = (t) => fouten.push(t)

// ---------- schema's ----------
const tekst = z.string().trim().min(1)
const basis = {
  id: tekst,
  sectie: tekst,
  hoofdstuk: z.string().regex(/^PM\d+$/),
  bron: tekst,
  concepten: z.array(tekst).min(1).max(2),
  teControleren: z.boolean().optional(),
  twijfel: z.string().optional(),
}
const optie = z.object({ tekst, juist: z.boolean(), waarom: z.string().optional() })
const mc = z.object({ ...basis, vraag: tekst, opties: z.array(optie).length(5), uitleg: z.string().optional() })
const checklist = z.array(z.object({ punt: tekst, gewicht: z.number().int().min(1).max(3) })).min(1)
const open = z.object({ ...basis, vraag: tekst, model: tekst, checklist })
const lid = z.object({
  naam: tekst, definitie: tekst, kenmerk: tekst,
  mechanisme: z.string().nullable().optional(), indicatie: z.string().nullable().optional(),
  voordeel: z.string().nullable().optional(), nadeel: z.string().nullable().optional(),
  bron: tekst, sectie: tekst,
})
const familie = z.object({ ...basis, titel: tekst, leden: z.array(lid).min(2), verschillen: z.array(z.object({ a: tekst, b: tekst, verschil: tekst })), mc: z.array(mc) })
const misvatting = z.object({ ...basis, fout: tekst, juist: tekst, waarom: tekst, groep: z.string().optional(), spiegelVan: z.array(tekst).optional() })
const stelling = z.object({ ...basis, tekst, waar: z.boolean(), waarom: tekst, groep: z.string().optional() })
const keten = z.object({
  ...basis, titel: tekst, intro: z.string().optional(),
  stappen: z.array(z.object({ tekst, waarom: z.string().optional() })).min(2),
  oorzaakGevolg: z.array(z.object({ als: tekst, dan: tekst, waarom: z.string().optional() })),
  mc: z.array(mc),
})
const sorteer = z.object({
  ...basis, type: z.enum(['sorteer', 'koppel', 'tabel']), titel: tekst, uitleg: z.string().optional(),
  categorieen: z.array(tekst).min(2),
  items: z.array(z.object({ tekst, categorie: tekst, waarom: z.string().optional(), sectie: z.string().optional(), bron: z.string().optional() })).min(2),
  mc: z.array(mc),
})
const begrip = z.object({
  ...basis, term: tekst, definitie: tekst, familie: z.string().nullable().optional(), lijktOp: z.array(z.string()).optional(),
  z2: z.boolean().optional(), merkInBron: z.string().optional(), nietMeerGedoceerd: z.boolean().optional(),
})
const ingredient = z.object({
  ...basis, naam: tekst, soort: tekst, functie: tekst, nuttigVoor: z.array(z.string()), vermijdenVoor: z.array(z.string()),
  opmerking: z.string().optional(), ppm: z.string().optional(),
})
const concept = z.object({ slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/), naam: tekst, hoofdstuk: z.string().regex(/^PM\d+$/) })
const z2item = z.union([open, mc])
const oud = open.extend({
  // "-" = niet meer in de leerstof (dan moet nietMeerGedoceerd waar zijn)
  hoofdstuk: z.string().regex(/^(PM\d+|-)$/),
  soort: z.enum(['open', 'begrip']), zittingen: z.array(tekst).min(1), onderwerp: tekst, nietMeerGedoceerd: z.boolean(), mc: z.array(mc),
})

const BESTANDEN = {
  families: z.array(familie),
  misvattingen: z.object({ misvattingen: z.array(misvatting), stellingen: z.array(stelling) }),
  ketens: z.array(keten),
  sorteer: z.array(sorteer),
  begrippen: z.array(begrip),
  ingredienten: z.array(ingredient),
  concepten: z.array(concept),
  z2: z.array(z2item),
  oudexamen: z.array(oud),
}

// ---------- inlezen en valideren ----------
const data = {}
for (const [naam, schema] of Object.entries(BESTANDEN)) {
  const pad = join(BRON, `${naam}.json`)
  if (!existsSync(pad)) { fout(`${naam}.json ontbreekt`); continue }
  let ruw
  try { ruw = JSON.parse(readFileSync(pad, 'utf8')) } catch (e) { fout(`${naam}.json is geen geldige JSON: ${e.message}`); continue }
  const r = schema.safeParse(ruw)
  if (!r.success) { for (const i of r.error.issues.slice(0, 20)) fout(`${naam}.json ${i.path.join('.')}: ${i.message}`); continue }
  data[naam] = r.data
}

const samenvatting = JSON.parse(readFileSync(join(DOEL, 'samenvatting.json'), 'utf8'))
const delen = [...samenvatting.hoofdstukken, samenvatting.grotelijn, samenvatting.oefenvragen, samenvatting.nietverwerkt]
const SECTIE_HFST = new Map(delen.flatMap((h) => h.secties.map((s) => [s.id, h.id])))

if (!fouten.length) {
  const slugs = new Set(data.concepten.map((c) => c.slug))
  if (slugs.size !== data.concepten.length) fout('concepten.json: dubbele slug')
  const ids = new Map()
  const MCS = []
  const kijk = (bestand, x, { mcLijst = true, eigenHoofdstuk = true } = {}) => {
    const waar = `${bestand} ${x.id}`
    if (ids.has(x.id)) fout(`${waar}: id ook in ${ids.get(x.id)}`)
    ids.set(x.id, bestand)
    if (!SECTIE_HFST.has(x.sectie)) fout(`${waar}: sectie "${x.sectie}" bestaat niet in samenvatting.json`)
    else if (eigenHoofdstuk && /^pm\d+-/.test(x.sectie) && SECTIE_HFST.get(x.sectie) !== x.hoofdstuk) fout(`${waar}: hoofdstuk ${x.hoofdstuk} past niet bij sectie ${x.sectie}`)
    for (const c of x.concepten ?? []) if (!slugs.has(c)) fout(`${waar}: concept "${c}" staat niet in concepten.json`)
    if (x.opties) {
      MCS.push(x)
      if (x.opties.filter((o) => o.juist).length !== 1) fout(`${waar}: niet precies 1 juiste optie`)
      if (new Set(x.opties.map((o) => o.tekst.trim())).size !== 5) fout(`${waar}: dubbele opties`)
      for (const o of x.opties) if (!o.juist && !o.waarom?.trim()) fout(`${waar}: foute optie zonder waarom ("${o.tekst}")`)
    }
    if (mcLijst && x.mc) for (const m of x.mc) {
      if (!m.id.startsWith(`${x.id}.mc`)) fout(`${waar}: MC-id ${m.id} hangt niet aan de ouder`)
      kijk(bestand, m)
    }
  }
  for (const f of data.families) {
    kijk('families', f)
    for (const l of f.leden) if (!SECTIE_HFST.has(l.sectie)) fout(`families ${f.id} lid ${l.naam}: sectie "${l.sectie}" bestaat niet`)
    const namen = new Set(f.leden.map((l) => l.naam))
    if (namen.size !== f.leden.length) fout(`families ${f.id}: dubbele ledennamen`)
  }
  for (const m of data.misvattingen.misvattingen) kijk('misvattingen', m)
  for (const s of data.misvattingen.stellingen) kijk('misvattingen', s)
  const misIds = new Set(data.misvattingen.misvattingen.map((m) => m.id))
  for (const m of data.misvattingen.misvattingen) for (const s of m.spiegelVan ?? []) if (!misIds.has(s)) fout(`misvattingen ${m.id}: spiegelVan "${s}" bestaat niet`)
  for (const k of data.ketens) kijk('ketens', k)
  for (const s of data.sorteer) {
    kijk('sorteer', s)
    for (const it of s.items) {
      if (!s.categorieen.includes(it.categorie)) fout(`sorteer ${s.id}: categorie "${it.categorie}" staat niet in categorieen`)
      if (it.sectie && !SECTIE_HFST.has(it.sectie)) fout(`sorteer ${s.id}: item-sectie "${it.sectie}" bestaat niet`)
    }
    if (new Set(s.items.map((i) => i.tekst)).size !== s.items.length) fout(`sorteer ${s.id}: dubbele items`)
  }
  const famIds = new Set(data.families.map((f) => f.id))
  for (const b of data.begrippen) {
    kijk('begrippen', b)
    if (b.familie && !famIds.has(b.familie)) fout(`begrippen ${b.id}: familie "${b.familie}" bestaat niet`)
  }
  for (const i of data.ingredienten) kijk('ingredienten', i)
  for (const v of data.z2) kijk('z2', v, { eigenHoofdstuk: false })
  for (const v of data.oudexamen) {
    kijk('oudexamen', v, { eigenHoofdstuk: false })
    if (v.hoofdstuk === '-' && !v.nietMeerGedoceerd) fout(`oudexamen ${v.id}: hoofdstuk "-" maar nietMeerGedoceerd is niet waar`)
  }
  // id-prefixen
  const PREFIX = { families: 'fam:', ketens: 'ket:', sorteer: 'oef:', begrippen: 'el:', ingredienten: 'ing:', oudexamen: 'ex:' }
  for (const [id, b] of ids) {
    const p = PREFIX[b]
    if (p && !id.startsWith(p)) fout(`${b} ${id}: id begint niet met ${p}`)
    if (b === 'misvattingen' && !/^(mis|stel):/.test(id)) fout(`misvattingen ${id}: id begint niet met mis: of stel:`)
    if (b === 'z2' && !/^(open|v):/.test(id)) fout(`z2 ${id}: id begint niet met open: of v:`)
    if (id.startsWith('pm:')) fout(`${b} ${id}: id staat al met pm: in de bron`)
  }
  console.log(`${ids.size} id's, ${MCS.length} meerkeuzevragen in de bron`)
}

// ---------- klassiekers uit de examenanalyse ----------
let klassiekers = null
{
  const t = existsSync(ANALYSE) ? readFileSync(ANALYSE, 'utf8') : ''
  const m = t.replace(/\r\n/g, "\n").match(/## Machineleesbaar blok[\s\S]*?```json\n([\s\S]*?)\n```/)
  if (!m) fout('EXAMENANALYSE_MONDZORG.md: machineleesbaar blok niet gevonden')
  else {
    try {
      const d = JSON.parse(m[1])
      const r = z.object({ onderwerpen: z.array(z.object({ slug: tekst, naam: tekst, aantal: z.number(), aantalJaren: z.number(), laatsteJaar: z.string() })) }).safeParse(d)
      if (!r.success) fout(`examenanalyse: ${r.error.issues[0].message}`)
      else klassiekers = r.data.onderwerpen
    } catch (e) { fout(`examenanalyse: geen geldige JSON (${e.message})`) }
  }
}

if (fouten.length) {
  console.error(`\n${fouten.length} fout(en), er is niets geschreven:`)
  for (const f of fouten.slice(0, 80)) console.error(`  - ${f}`)
  process.exit(1)
}

// ---------- pm: ervoor zetten ----------
const pm = (id) => `pm:${id}`
const metPm = (x) => ({ ...x, id: pm(x.id), ...(x.mc ? { mc: x.mc.map((m) => ({ ...m, id: pm(m.id) })) } : {}) })
const uit = {
  families: data.families.map(metPm),
  misvattingen: {
    misvattingen: data.misvattingen.misvattingen.map((m) => ({ ...metPm(m), ...(m.spiegelVan ? { spiegelVan: m.spiegelVan.map(pm) } : {}) })),
    stellingen: data.misvattingen.stellingen.map(metPm),
  },
  ketens: data.ketens.map(metPm),
  sorteer: data.sorteer.map(metPm),
  begrippen: data.begrippen.map((b) => ({ ...metPm(b), familie: b.familie ? pm(b.familie) : null })),
  ingredienten: data.ingredienten.map(metPm),
  concepten: data.concepten,
  z2: data.z2.map(metPm),
  oudexamen: data.oudexamen.map(metPm),
  klassiekers,
}

for (const [naam, inhoud] of Object.entries(uit)) {
  const pad = join(DOEL, `${naam}.json`)
  const json = `${JSON.stringify(inhoud, null, 1)}\n`
  if (droog) console.log(`(droog) ${naam}.json: ${json.length} tekens`)
  else writeFileSync(pad, json)
}
console.log(droog ? 'Droog: niets geschreven.' : `Geschreven naar ${DOEL}`)
