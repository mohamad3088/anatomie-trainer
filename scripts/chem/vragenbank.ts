// Schrijft bronnen/chemie/vragenbank.md: per hoofdstuk het aantal handgeschreven vragen, oude examenvragen,
// stellingvarianten, generatoren, unieke varianten en de verdeling over de vraagtypes (vaardigheden en vormen).
//   npx tsx scripts/chem/vragenbank.ts      (of: node scripts/chem/rapporten.mjs --vragenbank)
import fs from 'node:fs'
import path from 'node:path'
import { mulberry32 } from '../../src/lib/questions'
import { KAARTEN, aantalVarianten } from '../../src/vakken/chemie/kaarten'
import { MISVATTINGEN } from '../../src/vakken/chemie/misvattingen'
import { CHEM_HOOFDSTUKKEN, VAARDIGHEID_LABEL, type Vaardigheid } from '../../src/vakken/chemie/types'

const SEEDS = 1500
const rng = mulberry32(2026)
const regels: string[] = ['# Vragenbank Chemie voor tandartsen', '', `Gegenereerd door \`scripts/chem/vragenbank.ts\` op ${new Date().toISOString().slice(0, 10)}. Generatorvarianten geteld over ${SEEDS} trekkingen per generator (ondergrens: de echte pool is groter).`, '']
regels.push('| Hoofdstuk | Handgeschreven | Oud examen | Stellinggroepen (varianten) | Generatoren | Generatorvarianten | Hand + generatoren |', '|---|---|---|---|---|---|---|')
let tot = { hand: 0, ex: 0, stel: 0, stelVar: 0, gen: 0, genVar: 0 }
const vaard = new Map<string, Map<Vaardigheid, number>>()
const vorm = new Map<string, number>()
for (const h of CHEM_HOOFDSTUKKEN) {
  const ks = KAARTEN.filter((k) => k.hoofdstuk === h)
  const hand = ks.filter((k) => k.herkomst === 'hand').length
  const ex = ks.filter((k) => k.herkomst === 'ex').length
  const stel = ks.filter((k) => k.herkomst === 'stel')
  const stelVar = stel.reduce((s, k) => s + (k.varianten?.length ?? 0), 0)
  const gen = ks.filter((k) => k.herkomst === 'gen')
  const genVar = gen.reduce((s, k) => s + aantalVarianten(k, SEEDS, rng), 0)
  regels.push(`| ${h.replace('CH', 'H')} | ${hand} | ${ex} | ${stel.length} (${stelVar}) | ${gen.length} | ${genVar} | ${hand + genVar} |`)
  tot = { hand: tot.hand + hand, ex: tot.ex + ex, stel: tot.stel + stel.length, stelVar: tot.stelVar + stelVar, gen: tot.gen + gen.length, genVar: tot.genVar + genVar }
  const m = new Map<Vaardigheid, number>()
  for (const k of ks) m.set(k.vaardigheid, (m.get(k.vaardigheid) ?? 0) + 1)
  vaard.set(h, m)
  for (const k of ks.filter((x) => x.herkomst === 'hand' || x.herkomst === 'ex')) { const v = k.maak(rng, 2).vorm ?? 'mc'; vorm.set(v, (vorm.get(v) ?? 0) + 1) }
}
regels.push(`| **Totaal** | ${tot.hand} | ${tot.ex} | ${tot.stel} (${tot.stelVar}) | ${tot.gen} | ${tot.genVar} | ${tot.hand + tot.genVar} |`, '')
regels.push(`Benoemde misvattingen: ${MISVATTINGEN.length}. Totaal aantal kaarten: ${KAARTEN.length}.`, '')
regels.push('## Kaarten per vaardigheid', '', `| Hoofdstuk | ${Object.values(VAARDIGHEID_LABEL).join(' | ')} |`, `|---|${Object.keys(VAARDIGHEID_LABEL).map(() => '---').join('|')}|`)
for (const [h, m] of vaard) regels.push(`| ${h.replace('CH', 'H')} | ${(Object.keys(VAARDIGHEID_LABEL) as Vaardigheid[]).map((v) => m.get(v) ?? 0).join(' | ')} |`)
regels.push('', '## Vorm van de vaste vragen (handgeschreven en oud examen)', '', ...[...vorm.entries()].sort((a, b) => b[1] - a[1]).map(([v, n]) => `- ${v}: ${n}`), '')
regels.push('Elke vraag heeft daarnaast drie verantwoordingsvormen (redenering kiezen, stappen ordenen, typen met rubriek).', '')
const uit = path.resolve(import.meta.dirname, '../../bronnen/chemie/vragenbank.md')
fs.mkdirSync(path.dirname(uit), { recursive: true })
fs.writeFileSync(uit, regels.join('\n'))
console.log(`geschreven: ${uit}`)
