// Zet de datatabellen van de vragenbank (bronnen/chemie/vragen/DATA_{zuurbase,oplosbaarheid,thermo}.json,
// alleen lezen) om naar getypeerde TS in src/vakken/chemie/data/{zuurbase,oplosbaarheid,thermo}.ts.
// Elk record behoudt zijn `bron` (en `teControleren`/`twijfel` waar gemarkeerd). Niets wordt aangevuld:
// een waarde die ontbreekt, ontbreekt ook in de code (en dan bestaat er geen generator die ze nodig heeft).
//   node scripts/chem/data.mjs
/* global process */
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '../..')
const BANK = path.join(root, 'bronnen/chemie/vragen')
const UIT = path.join(root, 'src/vakken/chemie/data')

const id = /^[A-Za-z_$][A-Za-z0-9_$]*$/
function ts(x, inspring = '') {
  if (Array.isArray(x)) return x.length ? `[${x.map((v) => ts(v, inspring)).join(', ')}]` : '[]'
  if (x && typeof x === 'object') {
    const delen = Object.entries(x).map(([k, v]) => `${id.test(k) ? k : JSON.stringify(k)}: ${ts(v, inspring)}`)
    return `{ ${delen.join(', ')} }`
  }
  return JSON.stringify(x)
}

// soort → [exportnaam, type]
const GROEPEN = {
  zuurbase: {
    zuur: ['ZUREN', 'Zuur'], base: ['BASEN', 'Base'], aminozuur: ['AMINOZUREN', 'Aminozuur'], Kw: ['KW', 'Kw'], indicator: ['INDICATOREN', 'Indicator'],
    buffer: ['BUFFERS', 'Buffer'], drank: ['DRANKEN', 'Drank'], titratie: ['TITRATIES', 'Titratie'], ionengedrag: ['IONENGEDRAG', 'Ionengedrag'],
  },
  oplosbaarheid: {
    Ks: ['KS', 'KsRecord'], molaireMassa: ['MOLAIRE_MASSA', 'MolaireMassa'], Henry: ['HENRY', 'HenryRecord'], osmose: ['OSMOSE', 'Osmose'], constante: ['CONSTANTEN_OPL', 'Constante'],
  },
  thermo: {
    bindingsenergie: ['BINDINGSENERGIE', 'Bindingsenergie'], vormingsenthalpie: ['VORMINGSENTHALPIE', 'Vormingsenthalpie'], brandstof: ['BRANDSTOFFEN', 'Brandstof'],
    reactie: ['REACTIES_THERMO', 'ReactieThermo'], proces: ['PROCESSEN', 'Proces'],
  },
}

for (const [bestand, groepen] of Object.entries(GROEPEN)) {
  const pad = path.join(BANK, `DATA_${bestand}.json`)
  if (!fs.existsSync(pad)) {
    console.error(`chem-data: ${pad} ontbreekt`)
    process.exit(1)
  }
  const rijen = JSON.parse(fs.readFileSync(pad, 'utf8'))
  for (const r of rijen) if (!r.id || !r.bron) throw new Error(`${bestand}: record zonder id of bron: ${JSON.stringify(r).slice(0, 80)}`)
  const typen = new Set()
  const regels = [
    `// GEGENEREERD door scripts/chem/data.mjs uit bronnen/chemie/vragen/DATA_${bestand}.json: niet met de hand aanpassen.`,
    '// Elk record heeft een `bron`; een gemarkeerd `teControleren` = twijfel (staat in TE_CONTROLEREN.md).',
  ]
  const blokken = []
  for (const [soort, [naam, type]] of Object.entries(groepen)) {
    const lijst = rijen.filter((r) => r.soort === soort)
    typen.add(type)
    blokken.push(`export const ${naam}: ${type}[] = [\n${lijst.map((r) => '  ' + ts(r) + ',').join('\n')}\n]`)
  }
  const overig = rijen.filter((r) => !groepen[r.soort])
  blokken.push(`/** overige records (regels, tabellen, voorbeelden), op id */\nexport const OVERIG: Record<string, DataRecord> = {\n${overig.map((r) => `  ${JSON.stringify(r.id)}: ${ts(r)},`).join('\n')}\n}`)
  regels.push(`import type { DataRecord, ${[...typen].sort().join(', ')} } from './typen'`, '', ...blokken.map((b) => b + '\n'))
  fs.writeFileSync(path.join(UIT, `${bestand}.ts`), regels.join('\n'))
  console.log(`chem-data: ${bestand}.ts (${rijen.length} records)`)
}
