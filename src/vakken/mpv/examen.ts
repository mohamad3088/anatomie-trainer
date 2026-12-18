// Proefexamen zoals het echte (H0, vragen/EXAMENANALYSE_MPV.md): 50 gesloten vragen zonder giscorrectie (¾, ± 120 min)
// en 4 open vragen, één per type (¼, ± 60 min). Puur (rng als parameter), getest in examen.test.ts.
import { schud, type Rng } from '../zorgtraject/gen/basis'
import { OPEN_TYPES, type OpenType, type Vaardigheid } from './types'

/**
 * Verdeling van de 50 gesloten vragen per hoofdstuk: de 120 vraagrijen van Z2 deel B per hoofdstuk (EXAMENANALYSE_MPV.md §3.1)
 * herschaald naar 50. H6 komt alleen open, H14 zit bij H7, H0 niet. Een schatting: het echte examen kan afwijken.
 */
export const VERDELING: Record<number, number> = { 1: 3, 2: 6, 3: 2, 4: 5, 5: 4, 7: 7, 8: 1, 9: 3, 10: 5, 11: 4, 12: 5, 13: 5 }
export const AANTAL_GESLOTEN = 50
/** Minimum per terugkerende vaardigheid (niveau A in §3.3), voor zover de bank ze heeft. */
export const MINIMA: Partial<Record<Vaardigheid, number>> = { communicatie: 6, aandachtspunt: 2, cirkels: 1, rekenen: 3, emd: 3, indicatoren: 3, veiligheid: 2, palliatief: 3, gezondheidsmodel: 4, sdm: 1 }
/** Gewicht van een vaardigheid bij nieuwe concepten in de sessie: aantal vraagrijen in Z2 (§3.3, afgerond). */
export const OEFEN_GEWICHT: Partial<Record<Vaardigheid, number>> = { communicatie: 20, gezondheidsmodel: 17, emd: 13, palliatief: 13, rekenen: 12, veiligheid: 10, diversiteit: 9, indicatoren: 7, aandachtspunt: 5, modelherkenning: 5, cirkels: 3, sdm: 3, begrip: 2, ethiek: 1 }
export const MINUTEN = { gesloten: 120, open: 60 }
export const GEWICHT = { gesloten: 0.75, open: 0.25 }

export type Preset = 'examen' | 'gesloten' | 'open'
export const PRESET_LABEL: Record<Preset, string> = { examen: 'Zoals het examen (50 + 4, 3 uur)', gesloten: 'Alleen gesloten (50 vragen, 2 uur)', open: 'Alleen open (4 vragen, 1 uur)' }

export type Kandidaat = { id: string; hoofdstuk: number; vaardigheid: Vaardigheid }
export type OpenKandidaat = { id: string; type: OpenType; herkomst: 'examen' | 'eigen'; buitenModel?: boolean }

/**
 * Kies de gesloten vragen: per hoofdstuk het quotum, binnen een hoofdstuk eerst vaardigheden die hun minimum nog niet halen,
 * dan de minst geziene. Is een hoofdstuk te klein, dan vult de rest aan uit de grootste hoofdstukken.
 */
export function kiesGesloten(pool: Kandidaat[], rng: Rng, gezien: (id: string) => number = () => 0, aantal = AANTAL_GESLOTEN): string[] {
  const tekort = new Map(Object.entries(MINIMA) as [Vaardigheid, number][])
  const gekozen: Kandidaat[] = []
  const neem = (k: Kandidaat) => {
    gekozen.push(k)
    tekort.set(k.vaardigheid, (tekort.get(k.vaardigheid) ?? 0) - 1)
  }
  const rang = (k: Kandidaat) => ((tekort.get(k.vaardigheid) ?? 0) > 0 ? 0 : 1) * 1000 + gezien(k.id)
  const schaal = aantal / AANTAL_GESLOTEN
  for (const [h, n] of Object.entries(VERDELING)) {
    const lijst = schud(pool.filter((k) => k.hoofdstuk === Number(h)), rng)
    for (let i = 0; i < Math.round(n * schaal) && lijst.length; i++) {
      lijst.sort((a, b) => rang(a) - rang(b))
      neem(lijst.shift()!)
    }
  }
  const rest = schud(pool.filter((k) => !gekozen.includes(k)), rng)
  while (gekozen.length < aantal && rest.length) {
    rest.sort((a, b) => rang(a) - rang(b))
    neem(rest.shift()!)
  }
  return schud(gekozen.slice(0, aantal), rng).map((k) => k.id)
}

/**
 * Eén open vraag per type. Casussen buiten het model (`buitenModel`) komen nooit in het proefexamen. Binnen een type
 * eerst de examencasussen, en daarbinnen de minst geziene (gelijke stand: toeval). Geen examencasus: een eigen casus.
 */
export function kiesOpen(pool: OpenKandidaat[], rng: Rng, gezien: (id: string) => number = () => 0): string[] {
  return OPEN_TYPES.flatMap((t) => {
    const lijst = schud(pool.filter((o) => o.type === t && !o.buitenModel), rng)
    lijst.sort((a, b) => Number(b.herkomst === 'examen') - Number(a.herkomst === 'examen') || gezien(a.id) - gezien(b.id))
    return lijst.length ? [lijst[0].id] : []
  })
}

/** Eindscore op 20: gesloten ¾, open ¼ (bij een preset met één deel telt dat deel voor alles). */
export function eindScore(gesloten: number[] | null, open: number[] | null): { op20: number; gesloten: number | null; open: number | null } {
  const gem = (a: number[] | null) => (a && a.length ? a.reduce((s, x) => s + x, 0) / a.length : null)
  const g = gem(gesloten)
  const o = gem(open)
  const f = g !== null && o !== null ? GEWICHT.gesloten * g + GEWICHT.open * o : (g ?? o ?? 0)
  return { op20: Math.round(f * 200) / 10, gesloten: g, open: o }
}
