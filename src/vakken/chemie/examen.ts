// Proefexamen chemie (puur, getest in examen.test.ts). Het chemiedeel van Wetenschappelijke fundamenten:
// 8 meerkeuzevragen, bij elke vraag een verplichte verantwoording, standaard 60 minuten.
// Verdeling per hoofdstuk = het JSON-blok van EXAMENANALYSE_CHEMIE.md (CH1 1, CH3 1, CH4 2, CH6 1, CH7 2, CH8 1).
// Punten per vraag (aanname, zie TE_CONTROLEREN.md): de helft voor het antwoord, de helft voor de verantwoording;
// giscorrectie instelbaar, standaard uit (de bronnen zeggen niet of ze bij chemie met verantwoording geldt).
import { shuffle, type Rng } from '../../lib/questions'
import type { ChemKaart } from './kaarten'
import type { ChemHoofdstuk, Herkomst, Opgave } from './types'

export const VERDELING: Record<ChemHoofdstuk, number> = { CH1: 1, CH2: 0, CH3: 1, CH4: 2, CH5: 0, CH6: 1, CH7: 2, CH8: 1 }
export const AANTAL = Object.values(VERDELING).reduce((a, b) => a + b, 0)

export type ExamenConfig = {
  vak: 'chemie'
  minuten: number
  giscorrectie: boolean
  /** verantwoording typen (zoals op het examen, daarna zelf afvinken met de rubriek) of de juiste redenering kiezen */
  verantwoording: 'typ' | 'kies'
  verdeling: Record<string, number>
}
export const standaardConfig = (minuten = 60, giscorrectie = false, verantwoording: 'typ' | 'kies' = 'typ'): ExamenConfig => ({ vak: 'chemie', minuten, giscorrectie, verantwoording, verdeling: { ...VERDELING } })

export type ExamenVraag = { kaartId: string; opgave: Opgave }

/** Hoe vaak een herkomst gekozen wordt: oude examens en handgeschreven examenstijl gaan voor, stellingen minder. */
const GEWICHT: Record<Herkomst, number> = { ex: 3, hand: 3, gen: 2, stel: 1 }

/** Mag de kaart in het proefexamen? Geen demo; een vaste vraag met `teControleren` niet (generatoren: per opgave). */
export function examenWaardig(k: ChemKaart): boolean {
  if (k.demo) return false
  if (k.varianten && k.maakVariant && k.herkomst !== 'stel') return !k.maak(() => 0.5, k.moeilijkheid).teControleren
  return true
}

const standaardMaak = (k: ChemKaart, rng: Rng): Opgave => {
  const o = k.maak(rng, k.moeilijkheid)
  return { ...o, opties: o.vasteVolgorde ? o.opties : shuffle([...o.opties], rng), redeneringen: shuffle([...o.redeneringen], rng) }
}

/** Gewogen trekking zonder terugleggen. */
function trek<T>(lijst: T[], gewicht: (x: T) => number, rng: Rng): T | undefined {
  const tot = lijst.reduce((s, x) => s + gewicht(x), 0)
  let r = rng() * tot
  for (const x of lijst) if ((r -= gewicht(x)) < 0) return x
  return lijst[lijst.length - 1]
}

/**
 * Stel een proefexamen samen: per hoofdstuk het aantal uit de verdeling, binnen een hoofdstuk liefst verschillende
 * vaardigheden, nooit twee keer dezelfde kaart, nooit een opgave met `teControleren`.
 */
export function stelSamen(kaarten: readonly ChemKaart[], cfg: ExamenConfig, rng: Rng, maak: (k: ChemKaart, rng: Rng) => Opgave = standaardMaak): ExamenVraag[] {
  const uit: ExamenVraag[] = []
  for (const [h, n] of Object.entries(cfg.verdeling)) {
    const pool = kaarten.filter((k) => k.hoofdstuk === h && examenWaardig(k))
    const vaardig = new Set<string>()
    for (let i = 0; i < n; i++) {
      const vrij = pool.filter((k) => !uit.some((x) => x.kaartId === k.id))
      const nieuw = vrij.filter((k) => !vaardig.has(k.vaardigheid))
      let gelukt = false
      for (let poging = 0; poging < 40 && !gelukt; poging++) {
        const k = trek(nieuw.length ? nieuw : vrij, (x) => GEWICHT[x.herkomst] * (x.klassieker ? 1.5 : 1), rng)
        if (!k) break
        const o = maak(k, rng)
        if (o.teControleren) continue
        uit.push({ kaartId: k.id, opgave: o })
        vaardig.add(k.vaardigheid)
        gelukt = true
      }
    }
  }
  return shuffle(uit, rng)
}

export type VraagUitslag = { antwoord: number; verantwoording: number; blanco: boolean; opties: number }

/** Punten van één vraag als fractie van het maximum (kan negatief zijn met giscorrectie). */
export function puntenVraag(u: VraagUitslag, cfg: Pick<ExamenConfig, 'giscorrectie'>): number {
  if (u.blanco) return 0
  const antwoord = u.antwoord >= 1 ? 1 : cfg.giscorrectie ? -1 / Math.max(1, u.opties - 1) : 0
  return 0.5 * antwoord + 0.5 * u.verantwoording
}

/** Score op 20 (afgerond op 0,1; nooit onder 0) en de punten per vraag op 20/n. */
export function score(uitslagen: readonly VraagUitslag[], cfg: Pick<ExamenConfig, 'giscorrectie'>) {
  const per = 20 / Math.max(1, uitslagen.length)
  const perVraag = uitslagen.map((u) => puntenVraag(u, cfg) * per)
  const som = perVraag.reduce((a, b) => a + b, 0)
  return { op20: Math.max(0, Math.round(som * 10) / 10), perVraag, perVraagMax: per }
}

/**
 * Voorspelling van de volgende score op 20 uit de vorige proefexamens: gewogen gemiddelde (recentste telt het
 * zwaarst, gewichten 1, 2, 3 …) van hoogstens de laatste 5. Null zonder examens.
 */
export function voorspel(scores: readonly number[]): number | null {
  const laatste = scores.slice(-5)
  if (!laatste.length) return null
  const g = laatste.map((_, i) => i + 1)
  return Math.round((laatste.reduce((s, x, i) => s + x * g[i], 0) / g.reduce((a, b) => a + b, 0)) * 10) / 10
}
