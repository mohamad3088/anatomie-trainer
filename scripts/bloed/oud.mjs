// Zet de oude examenvragen (2011–2026) om naar de site. Leest alleen de bronmap.
//   node scripts/bloed/oud.mjs            → schrijft src/vakken/bloedsomloop/data/oud.json
//   node scripts/bloed/oud.mjs --droog    → alleen controleren (ook in `npm run validate`)
// Bron: ../2e bachelor/MFP bloedsomloop/vragen/OUD_KOPPELING.json (572 vragen, gekoppeld aan hun uitwerking in Z2;
// twijfels van die koppeling: OUD_KOPPELING_TWIJFELS.md). Zod-schema in src/vakken/bloedsomloop/schema.ts.
// Afgeleide velden:
//   vorm   'mc'      → oefenbaar als meerkeuze (opties geschud: in de reconstructies is A te vaak juist)
//          'toon'    → "toon antwoord"-kaart (open vraag, rekenvraag, opties onzeker of geen juist antwoord)
//          'beeld'   → afbeelding niet bewaard: geen kale vraag, wel "maak een vergelijkbare vraag" (trainer) of alleen de uitwerking
//   telt   false bij onvolledig of betwist: wel oefenen, niet in proefexamen of rapport (fase 4)
//   uitwerking → blokken (zelfde weergave als Lezen), uitwerkingTekst = platte tekst
import fs from 'node:fs'
import path from 'node:path'
import { createServer } from 'vite'
import { naarBlokken, platteTekst } from './markdown.mjs'

const root = path.resolve(import.meta.dirname, '../..')
const arg = (naam) => { const i = process.argv.indexOf(naam); return i >= 0 ? process.argv[i + 1] : undefined }
const bron = path.resolve(arg('--bron') ?? path.join(root, '../2e bachelor/MFP bloedsomloop/vragen'), 'OUD_KOPPELING.json')
const uit = path.join(root, 'src/vakken/bloedsomloop/data/oud.json')
const droog = process.argv.includes('--droog')

const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } })
const [S, I, T] = await Promise.all(['schema.ts', 'inhoud.ts', 'trainers/types.ts'].map((p) => server.ssrLoadModule(`/src/vakken/bloedsomloop/${p}`)))
await server.close()

const fouten = []
const data = JSON.parse(fs.readFileSync(bron, 'utf8').replace(/^\uFEFF/, ''))
if (!Array.isArray(data)) fouten.push('OUD_KOPPELING.json is geen lijst')
const vragen = []
const ids = new Set()
for (const [i, ruw] of (Array.isArray(data) ? data : []).entries()) {
  const r = S.OudBronSchema.safeParse(ruw)
  if (!r.success) {
    for (const f of r.error.issues.slice(0, 5)) fouten.push(`${ruw?.id ?? `#${i}`} ${f.path.join('.')}: ${f.message}`)
    continue
  }
  const v = r.data
  if (ids.has(v.id)) fouten.push(`dubbele id ${v.id}`)
  ids.add(v.id)
  if (v.sectie && !I.SECTIES.has(v.sectie)) fouten.push(`${v.id}: sectie ${v.sectie} bestaat niet`)
  if (v.trainer && !T.TRAINER_NAMEN.includes(v.trainer.naam)) fouten.push(`${v.id}: onbekende trainer ${v.trainer.naam}`)
  const hoofdstuk = v.hoofdstukken.length ? Number(v.hoofdstukken[0].slice(1)) : v.sectie ? I.nummer(I.HOOFDSTUK_VAN_SECTIE.get(v.sectie) ?? '') : null
  const vorm = v.beeldZonderAfbeelding ? 'beeld' : v.juist !== null && !v.optiesOnzeker && v.opties.length >= 2 ? 'mc' : 'toon'
  const { z2Anker, uitwerking, ...rest } = v
  vragen.push({
    ...rest,
    hoofdstuk: hoofdstuk !== null && hoofdstuk >= 0 ? hoofdstuk : null,
    vorm,
    telt: !v.onvolledig && !v.betwist,
    uitwerking: naarBlokken(uitwerking),
    uitwerkingTekst: platteTekst(uitwerking),
    ...(z2Anker ? { z2: z2Anker } : {}),
  })
}

const tel = (f) => vragen.reduce((m, v) => m.set(f(v), (m.get(f(v)) ?? 0) + 1), new Map())
const lijst = (m) => [...m].sort((a, b) => String(a[0]).localeCompare(String(b[0]), 'nl', { numeric: true })).map(([k, n]) => `${k} ${n}`).join(', ')
console.log(`oud: ${vragen.length} vragen; vorm: ${lijst(tel((v) => v.vorm))}; telt niet (onvolledig/betwist): ${vragen.filter((v) => !v.telt).length}`)
console.log(`per jaar: ${lijst(tel((v) => `${v.jaar}/${v.zit}`))}`)
console.log(`partim: ${lijst(tel((v) => v.partim))}; type: ${lijst(tel((v) => v.type))}`)
console.log(`beeld zonder afbeelding: ${vragen.filter((v) => v.vorm === 'beeld').length} (met trainer ${vragen.filter((v) => v.vorm === 'beeld' && v.trainer).length}); zonder sectie: ${vragen.filter((v) => !v.sectie).length}`)
if (vragen.length !== 572) fouten.push(`verwacht 572 oude vragen, gevonden ${vragen.length}`)

if (fouten.length) {
  console.error(fouten.slice(0, 60).join('\n'))
  console.error(`${fouten.length} fout(en): niets geschreven`)
  process.exitCode = 1
} else if (!droog) {
  fs.mkdirSync(path.dirname(uit), { recursive: true })
  fs.writeFileSync(uit, `${JSON.stringify({ vragen })}\n`, 'utf8')
  console.log(`geschreven: ${path.relative(root, uit)}`)
}
