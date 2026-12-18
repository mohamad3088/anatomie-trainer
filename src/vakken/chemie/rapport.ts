// Rapport (puur): antwoord en verantwoording apart, "goed gegokt, fout geredeneerd", per hoofdstuk, per vaardigheid
// en per verantwoordingsvorm, de terugkerende misvattingen en hoeveel van de bank je al zag.
import type { LogRec } from '../../lib/db'
import { goedGegokt, leesGegeven } from './score'
import type { Herkomst, VerantwoordingsVorm } from './types'

export type Telling = { aantal: number; antwoord: number; verantwoording: number; gegokt: number }
export type ChemRapport = Telling & {
  perHoofdstuk: Record<string, Telling>
  perVaardigheid: Record<string, Telling>
  perVorm: Record<VerantwoordingsVorm, Telling>
  /** misvatting-id → hoe vaak je een optie met die misvatting koos (meest eerst) */
  misvattingen: { id: string; aantal: number }[]
}

const leeg = (): Telling => ({ aantal: 0, antwoord: 0, verantwoording: 0, gegokt: 0 })

/** Gemiddelden (0–1) over de chemielogs; logs zonder chemie-uitkomst tellen niet mee. */
export function maakRapport(logs: readonly (Pick<LogRec, 'kaartId' | 'hoofdstuk' | 'gegeven'> & { soort?: string })[]): ChemRapport {
  const alles = leeg()
  const perHoofdstuk: Record<string, Telling> = {}
  const perVaardigheid: Record<string, Telling> = {}
  const perVorm = { kies: leeg(), volgorde: leeg(), typ: leeg() }
  const mis = new Map<string, number>()
  for (const l of logs) {
    if (!l.kaartId.startsWith('ch:')) continue
    const u = leesGegeven(l.gegeven)
    if (!u) continue
    const groepen = [alles, (perHoofdstuk[l.hoofdstuk] ??= leeg()), perVorm[u.vorm]]
    if (l.soort) groepen.push((perVaardigheid[l.soort] ??= leeg()))
    for (const t of groepen) {
      t.aantal++
      t.antwoord += u.antwoord
      t.verantwoording += u.verantwoording
      if (goedGegokt(u)) t.gegokt++
    }
    for (const m of u.mis ?? []) mis.set(m, (mis.get(m) ?? 0) + 1)
  }
  const gem = (t: Telling): Telling => (t.aantal ? { ...t, antwoord: t.antwoord / t.aantal, verantwoording: t.verantwoording / t.aantal } : t)
  const gemAlle = (r: Record<string, Telling>) => Object.fromEntries(Object.entries(r).map(([h, t]) => [h, gem(t)]))
  return {
    ...gem(alles),
    perHoofdstuk: gemAlle(perHoofdstuk),
    perVaardigheid: gemAlle(perVaardigheid),
    perVorm: { kies: gem(perVorm.kies), volgorde: gem(perVorm.volgorde), typ: gem(perVorm.typ) },
    misvattingen: [...mis.entries()].map(([id, aantal]) => ({ id, aantal })).sort((a, b) => b.aantal - a.aantal || a.id.localeCompare(b.id)),
  }
}

export type BankDeel = { gezien: number; totaal: number | null }

/**
 * Hoeveel van de bank je al zag, per herkomst: vaste vragen (handgeschreven, oud examen) en stellingvarianten
 * tegen hun totaal; generatoren alleen het aantal geziene varianten (hun pool is praktisch onbeperkt).
 */
export function bankGezien(kaarten: readonly { id: string; herkomst: Herkomst; varianten?: readonly string[] }[], gezien: ReadonlyMap<string, readonly string[]>): Record<Herkomst, BankDeel> {
  const uit: Record<Herkomst, BankDeel> = { hand: { gezien: 0, totaal: 0 }, ex: { gezien: 0, totaal: 0 }, stel: { gezien: 0, totaal: 0 }, gen: { gezien: 0, totaal: null } }
  for (const k of kaarten) {
    const g = gezien.get(k.id) ?? []
    const d = uit[k.herkomst]
    if (k.varianten) {
      d.totaal = (d.totaal ?? 0) + k.varianten.length
      d.gezien += g.filter((x) => k.varianten!.includes(x)).length
    } else d.gezien += g.length
  }
  return uit
}
