import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { vakInfo } from '../register'

// Elke route van dit vak in register.ts moet een Route in App.tsx hebben, die lui een bestaande pagina laadt
// (met een default-export of de genoemde export).
describe('biostatistiek tandheelkunde: elke route heeft een pagina', () => {
  const app = fs.readFileSync(path.resolve('src/App.tsx'), 'utf8')
  const paginas = vakInfo('thk-biostatistiek').paginas
  it('heeft de pagina\'s van fase 3c', () => {
    const routes = paginas.map((p) => p.to)
    for (const r of ['/thk/biostat/pico', '/thk/biostat/designs', '/thk/biostat/diagnostiek', '/thk/biostat/homeopathie', '/thk/biostat/intuitie', '/thk/biostat/misvattingen', '/thk/biostat/examen', '/thk/biostat/oud', '/thk/biostat/rapport', '/thk/biostat/bronnen'])
      expect(routes, r).toContain(r)
  })
  for (const p of paginas) {
    const pad = p.to.split('?')[0]
    it(pad, () => {
      const route = new RegExp(`<Route path="${pad.replace(/\//g, '\\/')}" element=\\{epi\\(<(\\w+) />\\)\\} />`).exec(app)
      expect(route, `Route voor ${pad} in App.tsx`).toBeTruthy()
      const comp = route![1]
      const lazy = new RegExp(`const ${comp} = lazy\\(\\(\\) => import\\("\\./(vakken/thk-biostatistiek/paginas/\\w+)"\\)(?:\\.then\\(\\(m\\) => \\(\\{ default: m\\.(\\w+) \\}\\)\\))?\\);`).exec(app)
      expect(lazy, `lazy import van ${comp}`).toBeTruthy()
      const bestand = path.resolve('src', `${lazy![1]}.tsx`)
      expect(fs.existsSync(bestand), bestand).toBe(true)
      const bron = fs.readFileSync(bestand, 'utf8')
      expect(bron).toMatch(lazy![2] ? new RegExp(`export function ${lazy![2]}\\b`) : /export default function/)
    })
  }
})
