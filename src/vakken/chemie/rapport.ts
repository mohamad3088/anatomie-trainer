// Rapport (puur): antwoord en verantwoording apart, en "goed gegokt, fout geredeneerd".
import type { LogRec } from '../../lib/db'
import { goedGegokt, leesGegeven } from './score'
import type { VerantwoordingsVorm } from './types'

export type Telling = { aantal: number; antwoord: number; verantwoording: number; gegokt: number }
export type ChemRapport = Telling & { perHoofdstuk: Record<string, Telling>; perVorm: Record<VerantwoordingsVorm, Telling> }

const leeg = (): Telling => ({ aantal: 0, antwoord: 0, verantwoording: 0, gegokt: 0 })

/** Gemiddelden (0–1) over de chemielogs; logs zonder chemie-uitkomst tellen niet mee. */
export function maakRapport(logs: readonly Pick<LogRec, 'kaartId' | 'hoofdstuk' | 'gegeven'>[]): ChemRapport {
  const alles = leeg()
  const perHoofdstuk: Record<string, Telling> = {}
  const perVorm = { kies: leeg(), volgorde: leeg(), typ: leeg() }
  for (const l of logs) {
    if (!l.kaartId.startsWith('ch:')) continue
    const u = leesGegeven(l.gegeven)
    if (!u) continue
    for (const t of [alles, (perHoofdstuk[l.hoofdstuk] ??= leeg()), perVorm[u.vorm]]) {
      t.aantal++
      t.antwoord += u.antwoord
      t.verantwoording += u.verantwoording
      if (goedGegokt(u)) t.gegokt++
    }
  }
  const gem = (t: Telling): Telling => (t.aantal ? { ...t, antwoord: t.antwoord / t.aantal, verantwoording: t.verantwoording / t.aantal } : t)
  return {
    ...gem(alles),
    perHoofdstuk: Object.fromEntries(Object.entries(perHoofdstuk).map(([h, t]) => [h, gem(t)])),
    perVorm: { kies: gem(perVorm.kies), volgorde: gem(perVorm.volgorde), typ: gem(perVorm.typ) },
  }
}
