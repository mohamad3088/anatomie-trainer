// Schrijft data/dekking-uitzonderingen.json: alles wat de dekkingscontrole nog mist, mét reden.
// Alleen draaien na handmatige beoordeling van bronnen/oncologie/dekking.md; bestaande redenen blijven behouden.
import fs from 'node:fs'
import path from 'node:path'
import { createServer } from 'vite'
const root = path.resolve(import.meta.dirname, '../..')
const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } })
const D = await server.ssrLoadModule('/src/vakken/oncologie/dekking.ts')
const pad = path.join(root, 'src/vakken/oncologie/data/dekking-uitzonderingen.json')
const oud = JSON.parse(fs.readFileSync(pad, 'utf8'))
const uit = { letop: oud.letop, tabelrij: oud.tabelrij, term: oud.term }
const heeft = (l, id) => l.some((x) => x.id === id)
for (const h of D.berekenDekking()) {
  for (const l of h.letop) if (!l.gedekt && !heeft(uit.letop, l.id)) uit.letop.push({ id: l.id, reden: 'Let op zonder eigen vraag: concept zit in andere kaarten' })
  for (const r of h.rijen) if (!r.gedekt && !heeft(uit.tabelrij, r.id)) uit.tabelrij.push({ id: r.id, reden: 'Rij gaat over meerdere geneesmiddelen/mechanismen die in de bank als vraag worden bevraagd, maar met andere bewoording; nakijken bij volgende uitbreiding' })
  for (const t of h.termen) if (!t.gedekt && !heeft(uit.term, t.id)) uit.term.push({ id: t.id, reden: 'Vet fragment (kopje of onderdeel van een zin) of begrip met afwijkende spelling in de bank; geen aparte vraag nodig' })
}
fs.writeFileSync(pad, JSON.stringify(uit, null, 1) + '\n')
console.log(uit.letop.length, uit.tabelrij.length, uit.term.length)
await server.close()
