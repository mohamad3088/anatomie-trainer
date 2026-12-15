// Proefexamen in de vorm van het echte examen: 40 meerkeuzevragen (27 theorie, 13 uit de werkzittingen
// met SPSS-uitvoer), 4 opties, giscorrectie −1/3, blanco 0. Onzekere reconstructies doen niet mee.
import { shuffle, type Rng } from '../../lib/questions'
import type { Concept } from './concepten'
import { BRON_BIJ_KAART, VRAAG_SPECS, type BsSpec } from './kaarten'
import type { Deel } from './types'

export const AANTAL: Record<Deel, number> = { theorie: 27, werkzitting: 13 }
export const DEEL_LABEL: Record<Deel, string> = { theorie: 'Theorie', werkzitting: 'Werkzitting (SPSS)' }
/** aantal gegenereerde vragen dat er altijd bij zit, zodat elk examen iets nieuws heeft */
const MIX = { beslis: 4, mis: 3, uitvoer: 5 }

export type BiostatExamenConfig = { vak: 'biostatistiek'; duurMin: number; deel: 'alles' | Deel }
export type ExamenItem = { deel: Deel; kaartId: string }

/** Vaker gevraagd (meer jaartallen of zittingen in de bron) = meer kans. */
export function gewicht(s: BsSpec): number {
  const b = BRON_BIJ_KAART.get(s.id)
  if (b?.k !== 'bank') return 1
  return 1 + Math.min(4, b.v.bron.match(/20\d\d/g)?.length ?? 0)
}

/** Trek `n` zonder terugleggen volgens gewicht, met hoogstens `maxPerConcept` vragen per concept. */
function trek(pool: BsSpec[], n: number, rng: Rng, perConcept: Map<Concept, number>, maxPerConcept: number): BsSpec[] {
  const uit: BsSpec[] = []
  let rest = [...pool]
  while (uit.length < n && rest.length) {
    const mag = rest.filter((s) => (perConcept.get(s.concepten[0]) ?? 0) < maxPerConcept)
    if (!mag.length) break
    let r = rng() * mag.reduce((a, s) => a + gewicht(s), 0)
    let i = 0
    while (i < mag.length - 1 && (r -= gewicht(mag[i])) > 0) i++
    const k = mag[i]
    uit.push(k)
    perConcept.set(k.concepten[0], (perConcept.get(k.concepten[0]) ?? 0) + 1)
    rest = rest.filter((s) => s !== k)
  }
  return uit
}

export function bouwExamen(cfg: BiostatExamenConfig, rng: Rng): ExamenItem[] {
  const bruikbaar = VRAAG_SPECS.filter((s) => !s.onzeker)
  const per = new Map<Concept, number>()
  const bank = (deel: Deel) => bruikbaar.filter((s) => (s.herkomst === 'bank' || s.herkomst === 'casus') && s.deel === deel)
  const gen = (soort: 'beslis' | 'uitvoer' | 'reken') => bruikbaar.filter((s) => s.herkomst === 'gen' && s.bsSoort === soort)
  const delen: Deel[] = cfg.deel === 'alles' ? ['theorie', 'werkzitting'] : [cfg.deel]

  return delen.flatMap((deel) => {
    const n = AANTAL[deel]
    const gekozen: BsSpec[] = []
    const neem = (pool: BsSpec[], k: number, max = 3) => gekozen.push(...trek(pool.filter((s) => !gekozen.includes(s)), Math.min(k, n - gekozen.length), rng, per, max))
    if (deel === 'theorie') {
      neem(gen('beslis'), MIX.beslis, 6)
      neem(bruikbaar.filter((s) => s.herkomst === 'mis'), MIX.mis, 2)
      neem(bank(deel), n, 2)
      neem(bank(deel), n, 4)
      // bank te klein: aanvullen met gegenereerde vragen
      neem(bruikbaar.filter((s) => s.herkomst === 'mis'), n - gekozen.length, 3)
      neem(gen('reken'), n - gekozen.length, 4)
      neem(gen('beslis'), n - gekozen.length, 9)
    } else {
      neem(gen('uitvoer'), MIX.uitvoer, 6)
      neem(bank(deel), n, 3)
      neem(gen('uitvoer'), n - gekozen.length, 9)
    }
    // zo nodig dezelfde generator nog eens (andere getallen)
    const reserve = gen(deel === 'theorie' ? 'beslis' : 'uitvoer')
    while (gekozen.length < n && reserve.length) gekozen.push(reserve[Math.floor(rng() * reserve.length)])
    return shuffle(gekozen, rng).map((s) => ({ deel, kaartId: s.id }))
  })
}

export type Antwoord = { juist: boolean; blanco: boolean }
export type Score = { juist: number; fout: number; blanco: number; punten: number; max: number; op20: number }

export function score(antw: Antwoord[]): Score {
  const juist = antw.filter((a) => a.juist).length
  const blanco = antw.filter((a) => a.blanco).length
  const fout = antw.length - juist - blanco
  const punten = juist - fout / 3
  return { juist, fout, blanco, punten: Math.round(punten * 100) / 100, max: antw.length, op20: antw.length ? Math.round(Math.max(0, punten / antw.length) * 200) / 10 : 0 }
}
