// Celbiologie: vaste oefenvragen in de stijl van de oude examens.
//   npx tsx scripts/cel/stijl.ts --bron             → lesstof en oude vragen per hoofdstuk naar bronnen/celbiologie/stijl/
//   npx tsx scripts/cel/stijl.ts --droog [bestand]  → alleen controleren (één bestand of alles)
//   npx tsx scripts/cel/stijl.ts                    → controleren en src/vakken/celbiologie/data/stijl.json schrijven
// Formaat: bronnen/celbiologie/stijl/FORMAAT.md. Eén fout = niets geschreven.
import fs from 'node:fs'
import path from 'node:path'
import { z } from 'zod'
import { zittingNaam } from '../../src/vakken/celbiologie/bouw'
import { EXAMENVRAGEN } from '../../src/vakken/celbiologie/data/examen'
import { KLASSIEKERS } from '../../src/vakken/celbiologie/data/klassiekers'
import { HOOFDSTUKKEN, SECTIES, nummerVanSectie, type Blok } from '../../src/vakken/celbiologie/inhoud'
import { MISVATTINGEN } from '../../src/vakken/celbiologie/misvattingen'
import { VAARDIGHEDEN } from '../../src/vakken/celbiologie/types'

const root = path.resolve(import.meta.dirname, '../..')
const map = path.join(root, 'bronnen/celbiologie/stijl')
const doel = path.join(root, 'src/vakken/celbiologie/data/stijl.json')
type ArchiefVraag = { id: string; partim: string; type: string; keer: number; conceptKeer: number; niveau: string; concept: string; versies: { bron: string; vraag: string; opties: string[] }[]; juist: string; onzeker?: boolean; waarom: string }
const archief = (JSON.parse(fs.readFileSync(path.join(root, 'src/vakken/archief/data/celbiologie.json'), 'utf8')) as { vragen: ArchiefVraag[] }).vragen

const tekstVan = (b: Blok): string =>
  b.t === 'ul' || b.t === 'ol' ? b.items.map((x) => `- ${x}`).join('\n') : b.t === 'tabel' ? b.rijen.map((r) => `| ${r.join(' | ')} |`).join('\n') : b.t === 'figuur' ? `[figuur: ${b.bijschrift}]` : b.t === 'callout' ? `[${b.soort}] ${b.tekst}` : b.tekst

function schrijfBron() {
  for (const h of HOOFDSTUKKEN) {
    const n = h.id.slice(2)
    const les = h.secties.flatMap((s) => [`## ${s.titel}`, `sectie: ${s.id}`, '', ...s.blokken.map(tekstVan), ''])
    fs.writeFileSync(path.join(map, 'lesstof', `h${n}.md`), [`# H${n} ${h.titel}`, '', ...les].join('\n'), 'utf8')
    const oud = EXAMENVRAGEN.filter((v) => String(v.hoofdstuk) === n)
    fs.writeFileSync(
      path.join(map, 'oud', `h${n}.md`),
      [`# Oude examenvragen bij H${n} (uitgewerkt)`, '', ...oud.flatMap((v) => [`## ${v.id}  [${v.vaardigheid}, ${v.vorm}${v.klassieker ? ', klassieker ' + v.klassieker : ''}; ${v.zittingen.length}× gevraagd; ${v.sectie}]`, v.vraag, ...(v.sub ? [v.sub] : []), ...v.opties.map((o) => `- ${o.juist ? '(juist) ' : ''}${o.tekst}${o.waarom ? ` — ${o.waarom}` : ''}`), `Uitleg: ${v.uitleg.join(' ')}`, ''])].join('\n'),
      'utf8',
    )
  }
  fs.writeFileSync(
    path.join(map, 'oud', 'letterlijk.md'),
    ['# De oude examenvragen zoals studenten ze reconstrueerden (alle hoofdstukken): dit is de echte stijl', '', ...archief.flatMap((v) => [`## ${v.id}  [${v.partim}; ${v.type}; onderwerp ${v.conceptKeer}× gevraagd]`, ...v.versies.flatMap((x) => [`(${x.bron}) ${x.vraag}`, ...x.opties.map((o) => `- ${o}`)]), `Juist: ${v.juist}${v.onzeker ? ' (onzeker)' : ''}`, ''])].join('\n'),
    'utf8',
  )
  console.log('lesstof en oude vragen geschreven')
}

const zin = z.string().trim().min(3)
const Punt = z.tuple([z.number(), z.number()])
const Visual = z.union([
  z.strictObject({ soort: z.literal('tabel'), rijen: z.array(z.array(z.string())).min(2) }),
  z.strictObject({ soort: z.literal('grafiek'), xLabel: zin, yLabel: zin, reeksen: z.array(z.strictObject({ naam: z.string(), punten: z.array(Punt).min(2), streep: z.boolean().optional() })).min(1), markeringen: z.array(z.strictObject({ x: z.number(), y: z.number(), tekst: z.string() })).optional(), zonderLegende: z.boolean().optional() }),
  z.strictObject({ soort: z.literal('staven'), yLabel: zin, reeksen: z.array(z.string()).min(1), groepen: z.array(z.strictObject({ naam: z.string(), waarden: z.array(z.number()) })).min(2) }),
])
const Vraag = z.strictObject({
  id: z.string().regex(/^h[1-8][ab]?-\d{3}$/),
  sectie: z.string(),
  vaardigheid: z.enum(VAARDIGHEDEN as [string, ...string[]]),
  vorm: z.enum(['mc', 'niet', 'stellingen', 'aanvul', 'volgorde', 'gemeen', 'experiment', 'reken', 'tabel', 'grafiekkeuze']),
  /** id's van oude examenvragen waar vorm of onderwerp van komt */
  naar: z.array(z.string()).min(1),
  klassieker: z.string().optional(),
  vraag: zin,
  sub: z.string().optional(),
  visual: Visual.optional(),
  opties: z.array(z.strictObject({ tekst: z.string().trim().min(1), juist: z.literal(true).optional(), waarom: z.string().optional(), mis: z.string().optional() })).length(4).optional(),
  stellingen: z.array(z.strictObject({ tekst: zin, waar: z.boolean(), waarom: zin })).length(2).optional(),
  stappen: z.array(zin).min(4).max(5).optional(),
  uitleg: z.array(zin).min(1),
  /** letterlijk fragment uit de sectie dat het antwoord draagt */
  steun: z.array(z.string().min(12)).min(1),
  /** rekenvragen: uitdrukking die de uitkomst narekent */
  reken: z.strictObject({ som: z.string(), uitkomst: z.number() }).optional(),
  vast: z.boolean().optional(),
  teControleren: z.string().optional(),
})
type V = z.infer<typeof Vraag>

const kaal = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[*_`“”"'’‘]/g, '').replace(/\s+/g, ' ').trim()
const woorden = (s: string) => new Set(kaal(s).split(/[^\p{L}\p{N}+−-]+/u).filter((w) => w.length > 3))
const gelijkenis = (a: Set<string>, b: Set<string>) => {
  let n = 0
  for (const w of a) if (b.has(w)) n++
  return n / Math.max(1, a.size + b.size - n)
}
const stof = new Map([...SECTIES].map(([id, s]) => [id, kaal(s.blokken.map(tekstVan).join(' '))]))
const klassiek = new Set(KLASSIEKERS.map((k) => k.id))
const oudeIds = new Set([...EXAMENVRAGEN.map((v) => v.id), ...archief.map((v) => v.id)])
const VERBODEN = /alle bovenstaande|geen van (deze|de) |bovenstaande opties|volgens de (samenvatting|cursus|les|dia)|in de (samenvatting|cursus|les)\b|zie figuur|undefined|\bTODO\b/i
const juistTekst = (v: V) => (v.stellingen ? v.stellingen.map((s) => s.tekst).join(' ') : v.stappen ? v.stappen.join(' ') : (v.opties?.find((o) => o.juist)?.tekst ?? ''))

function controleer(bestanden: string[]) {
  const fouten: string[] = []
  const let_: string[] = []
  const alles: V[] = []
  for (const b of bestanden) {
    let ruw: unknown
    try {
      ruw = JSON.parse(fs.readFileSync(b, 'utf8'))
    } catch (e) {
      fouten.push(`${path.basename(b)}: geen geldige JSON (${(e as Error).message})`)
      continue
    }
    const lijst: V[] = []
    for (const [i, r] of (Array.isArray(ruw) ? ruw : []).entries()) {
      const p = Vraag.safeParse(r)
      if (p.success) lijst.push(p.data)
      else fouten.push(`${path.basename(b)}[${i}] ${(r as { id?: string })?.id ?? ''}: ${p.error.issues.map((x) => `${x.path.join('.')} ${x.message}`).join('; ')}`)
    }
    const mc = lijst.filter((v) => v.opties)
    const langst = mc.filter((v) => {
      const j = v.opties!.find((o) => o.juist)?.tekst.length ?? 0
      return v.opties!.every((o) => o.juist || o.tekst.length < j)
    }).length
    const deel = mc.length ? Math.round((100 * langst) / mc.length) : 0
    console.log(`${path.basename(b)}: ${lijst.length} vragen; juiste optie de langste in ${deel} %; vormen ${JSON.stringify(tel(lijst.map((v) => v.vorm)))}; vaardigheden ${JSON.stringify(tel(lijst.map((v) => v.vaardigheid)))}`)
    if (mc.length >= 20 && deel > 35) fouten.push(`${path.basename(b)}: de juiste optie is in ${deel} % de langste (hoogstens 35 %)`)
    const st = lijst.filter((v) => v.stellingen).map((v) => v.stellingen!.map((s) => (s.waar ? 1 : 0)).join(''))
    if (st.length >= 8) for (const [k, n] of Object.entries(tel(st))) if (n > st.length * 0.4) fouten.push(`${path.basename(b)}: stellingen te vaak ${k} (${n} van ${st.length})`)
    alles.push(...lijst)
  }
  const ids = new Set<string>()
  for (const v of alles) {
    const f = (t: string) => fouten.push(`${v.id}: ${t}`)
    if (ids.has(v.id)) f('dubbele id')
    ids.add(v.id)
    const tekst = stof.get(v.sectie)
    if (!tekst || !/^cb[1-8]-/.test(v.sectie)) f(`onbekende sectie ${v.sectie}`)
    else {
      if (String(nummerVanSectie(v.sectie)) !== v.id[1]) f('sectie hoort bij een ander hoofdstuk')
      for (const s of v.steun) if (!tekst.includes(kaal(s))) f(`steun staat niet letterlijk in de sectie: “${s}”`)
    }
    for (const n of v.naar) if (!oudeIds.has(n)) f(`onbekende oude vraag ${n}`)
    if (v.klassieker && !klassiek.has(v.klassieker)) f(`onbekende klassieker ${v.klassieker}`)
    const vormen = [v.opties, v.stellingen, v.stappen].filter(Boolean).length
    if (vormen !== 1) f('precies één van opties, stellingen of stappen')
    if ((v.vorm === 'stellingen') !== !!v.stellingen) f('vorm stellingen hoort bij het veld stellingen')
    if ((v.vorm === 'volgorde') !== !!v.stappen) f('vorm volgorde hoort bij het veld stappen')
    if (v.vorm === 'niet' && !/\bNIET\b/.test(v.vraag)) f('bij vorm niet staat NIET in hoofdletters in de vraag')
    if (v.opties) {
      if (v.opties.filter((o) => o.juist).length !== 1) f('niet precies één juiste optie')
      if (new Set(v.opties.map((o) => kaal(o.tekst))).size !== 4) f('dubbele opties')
      for (const o of v.opties) {
        if (!o.juist && (o.waarom ?? '').trim().length < 12) f(`geen reden bij “${o.tekst}”`)
        if (o.mis && !MISVATTINGEN[o.mis]) f(`onbekende denkfout ${o.mis}`)
      }
      const j = v.opties.find((o) => o.juist)?.tekst.length ?? 0
      const l = Math.max(...v.opties.filter((o) => !o.juist).map((o) => o.tekst.length))
      if (j > 25 && j > 1.45 * l) f(`juiste optie veel langer dan de rest (${j} tegenover ${l} tekens)`)
    }
    if (v.stappen && new Set(v.stappen).size !== v.stappen.length) f('dubbele stap')
    if (v.vorm === 'reken' && !v.reken) f('rekenvraag zonder veld reken')
    if (v.reken) {
      const som = v.reken.som
      if (!/^[\d\s.+\-*/()eE,]*$/.test(som.replace(/Math\.(log10|log|exp|sqrt|pow|abs|PI)/g, ''))) f(`som bevat iets anders dan getallen: ${som}`)
      else {
        const w = Number(new Function(`return (${som})`)())
        if (!(Math.abs(w - v.reken.uitkomst) <= 0.03 * Math.abs(w) + 1e-30)) f(`som geeft ${w}, niet ${v.reken.uitkomst}`)
      }
    }
    if (v.visual?.soort === 'staven') for (const g of v.visual.groepen) if (g.waarden.length !== v.visual.reeksen.length) f('staven: aantal waarden past niet bij reeksen')
    const taal = [v.vraag, v.sub ?? '', ...v.uitleg, ...(v.opties ?? []).flatMap((o) => [o.tekst, o.waarom ?? '']), ...(v.stellingen ?? []).flatMap((s) => [s.tekst, s.waarom]), ...(v.stappen ?? [])].join(' \n ')
    const mis = VERBODEN.exec(taal)
    if (mis) f(`verboden woorden: “${mis[0]}”`)
    if (/\$|\\[a-z]+|\*\*/.test(taal)) f('geen LaTeX of markdown: gewone tekst met ⁺ ₂ → enz.')
  }
  // dubbels: tegenover oude vragen en onderling
  const oud = EXAMENVRAGEN.map((v) => ({ id: v.id, w: woorden(`${v.vraag} ${v.sub ?? ''} ${v.opties.find((o) => o.juist)?.tekst}`) }))
  const eigen = alles.map((v) => ({ id: v.id, w: woorden(`${v.vraag} ${v.sub ?? ''} ${juistTekst(v)}`) }))
  eigen.forEach((a, i) => {
    for (const b of [...oud, ...eigen.slice(0, i)]) {
      const g = gelijkenis(a.w, b.w)
      if (g > 0.75) fouten.push(`${a.id}: bijna hetzelfde als ${b.id} (${Math.round(g * 100)} %)`)
      else if (g > 0.6) let_.push(`${a.id} lijkt op ${b.id} (${Math.round(g * 100)} %)`)
    }
  })
  return { alles, fouten, let_ }
}
/** In welke zitting stond de oude vraag die als voorbeeld diende (recentste eerst)? */
function vanWelkExamen(naar: string[]): string {
  const id = naar[0]
  const v = EXAMENVRAGEN.find((x) => x.id === id)
  if (v) return zittingNaam(v.zittingen[v.zittingen.length - 1])
  const bron = archief.find((x) => x.id === id)?.versies[0]?.bron ?? ''
  return bron.split(',')[0].replace('1e zit', '(1e zit)').replace('2e zit', '(2e zit)')
}
const tel = (a: string[]) => a.reduce<Record<string, number>>((m, x) => ({ ...m, [x]: (m[x] ?? 0) + 1 }), {})

const arg = process.argv.slice(2)
if (arg.includes('--bron')) schrijfBron()
else {
  const een = arg.find((a) => !a.startsWith('--'))
  const bestanden = een ? [path.resolve(een)] : fs.readdirSync(path.join(map, 'vragen')).filter((n) => /^h[1-8][ab]?\.json$/.test(n)).sort().map((n) => path.join(map, 'vragen', n))
  const { alles, fouten, let_ } = controleer(bestanden)
  if (!een) {
    const per = new Map<string, number>()
    for (const v of alles) per.set(v.sectie, (per.get(v.sectie) ?? 0) + 1)
    const leeg = HOOFDSTUKKEN.flatMap((h) => h.secties).filter((s) => !per.has(s.id)).map((s) => s.id)
    console.log(`Totaal ${alles.length} vragen; per hoofdstuk ${JSON.stringify(tel(alles.map((v) => `H${v.id[1]}`)))}; secties zonder vraag (${leeg.length}): ${leeg.join(', ')}`)
  }
  if (let_.length) console.log(`Let op (${let_.length}):\n${let_.slice(0, 40).join('\n')}`)
  if (fouten.length) {
    console.error(`FOUTEN (${fouten.length}):\n${fouten.slice(0, 80).join('\n')}`)
    process.exitCode = 1
  } else if (arg.includes('--droog') || een) console.log('In orde.')
  else {
    const rijen = (a: unknown[]) => `[\n${a.map((x) => JSON.stringify(x)).join(',\n')}\n]\n`
    fs.writeFileSync(doel, rijen(alles.map(({ steun: _s, reken: _r, naar, ...v }) => ({ ...v, ...(v.visual?.soort === 'tabel' ? { visual: { ...v.visual, rijen: v.visual.rijen.map((r) => r.map((c) => c.replace(/(\d) (?=\S{1,7}$)/, '$1\u00a0'))) } } : {}), van: vanWelkExamen(naar) }))), 'utf8')
    fs.writeFileSync(doel.replace('stijl.json', 'stijl-index.json'), rijen(alles.map((v) => [v.id, v.sectie, v.vaardigheid, v.vorm, ...(v.klassieker ? [v.klassieker] : [])])), 'utf8')
    console.log(`Geschreven: ${path.relative(root, doel)} en stijl-index.json`)
  }
}
