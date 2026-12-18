// Proefexamen Biofysica (puur, getest in examen.test.ts). Volgt het aanbevolen proefexamen van
// EXAMENANALYSE_BIOFYSICA.md (› Aanbevolen proefexamen): elk hoofdstuk H2–H6, ongeveer 2/1/2/1/2 met één extra
// rotatievraag, bij elke vraag een argumentatiestap, geen giscorrectie, formularium open, minstens één letterlijke oude
// examenvraag. De gevraagde JSON-blok `examenprofiel` stond niet in de analyse; het profiel hieronder is de tabel
// daaruit, overgenomen. Duur en punten per vraag zijn niet gekend (schatting: elke vraag even zwaar).
// Vragen met "Te controleren" gaan er nooit in; onvolledig overgeleverde oude vragen wel, met label.
import { DEEL_NAAM, MIN_PER_DEEL, beoordeel, type Uitslag as Fundamenten } from '../fundamenten/regel'
import { mulberry32, shuffle, type Rng } from '../../lib/questions'
import { ITEMS, type Item } from './alle'
import type { BVraag, Hfd } from './types'

export type Profiel = { aantal: 8 | 10; perHoofdstuk: Record<Hfd, number>; soorten: Record<Hfd, number[]> }
/** EXAMENANALYSE_BIOFYSICA.md › Aanbevolen proefexamen (8–10 vragen). */
export const SOORTEN_PER_HOOFDSTUK: Record<Hfd, number[]> = {
  H0: [],
  H1: [],
  H2: [1, 2, 4], // symbolisch (katrol, rollen, K′), getallen (reuzenrad, centrifuge, hefboom), juist/fout (L = Iω, rollen)
  H3: [6, 2], // grafiek (compliantie, glazuur/dentine), rekenen (afschuiving met G, Laplace)
  H4: [2, 5, 4], // rekenen (Poiseuille, vertakking), concept + leg uit of juist/fout (Archimedes, Bernoulli, profielen)
  H5: [4, 3], // juist/fout over toepassingen of rangschikken (staande golven)
  H6: [3, 1, 6, 4], // rangschikken (ladingen), symbolisch (de analyse raadt 2 symboolvragen per 10 aan), grafiek (V in een uniform veld), juist/fout (actiepotentiaal, mobiliteit)
}
export const PROFIELEN: Record<8 | 10, Profiel> = {
  8: { aantal: 8, perHoofdstuk: { H0: 0, H1: 0, H2: 3, H3: 1, H4: 2, H5: 1, H6: 1 }, soorten: SOORTEN_PER_HOOFDSTUK },
  10: { aantal: 10, perHoofdstuk: { H0: 0, H1: 0, H2: 3, H3: 2, H4: 2, H5: 1, H6: 2 }, soorten: SOORTEN_PER_HOOFDSTUK },
}
/** Schatting (EXAMENANALYSE: duur niet gekend): ongeveer 15 minuten per vraag. */
export const MINUTEN_PER_VRAAG = 15

/** Mag in het proefexamen: geen twijfel, en elke meerkeuzevraag heeft een argumentatiestap. */
export function examenwaardig(it: Item, v: BVraag | null): v is BVraag {
  if (!v || it.teControleren || v.teControleren) return false
  if (v.vorm === 'mk' && v.zonderSituatie) return false
  if (it.hoofdstuk === 'H0' || it.hoofdstuk === 'H1') return false
  if (v.vorm === 'kaart') return false
  if (v.vorm === 'mk') return !!v.redeneringen?.length && v.opties.length >= 3
  return true
}

export type ExamenVraag = { item: string; vraag: BVraag }

export function stelSamen(aantal: 8 | 10, rng: Rng = Math.random, items: readonly Item[] = ITEMS): ExamenVraag[] {
  const p = PROFIELEN[aantal]
  const gekozen: ExamenVraag[] = []
  const gebruikt = new Set<string>()
  const concepten = new Set<string>()
  const neem = (it: Item) => {
    const v = it.maak(rng)
    if (!examenwaardig(it, v)) return false
    gekozen.push({ item: it.id, vraag: v })
    gebruikt.add(it.id)
    concepten.add(it.concept)
    return true
  }
  // 1. minstens één letterlijke oude examenvraag (bij voorkeur volledig overgeleverd)
  const oud = shuffle(items.filter((i) => i.soort === 'oud'), rng).sort((a, b) => Number(a.onvolledig) - Number(b.onvolledig))
  for (const it of oud) if (p.perHoofdstuk[it.hoofdstuk] > 0 && neem(it)) break
  // 2. per hoofdstuk aanvullen, telkens een andere vraagsoort uit het profiel, niet twee keer hetzelfde concept
  for (const h of Object.keys(p.perHoofdstuk) as Hfd[]) {
    const soorten = p.soorten[h]
    let ronde = 0
    while (gekozen.filter((g) => g.vraag.hoofdstuk === h).length < p.perHoofdstuk[h] && ronde < 6) {
      const al = gekozen.filter((g) => g.vraag.hoofdstuk === h).map((g) => g.vraag.vraagsoort)
      const wens = soorten.find((s) => !al.includes(s)) ?? soorten[ronde % Math.max(1, soorten.length)]
      const kand = shuffle(items.filter((i) => i.hoofdstuk === h && !gebruikt.has(i.id) && !concepten.has(i.concept) && (ronde < 3 ? i.vraagsoort === wens : soorten.includes(i.vraagsoort) || ronde > 4)), rng)
      let gelukt = false
      for (const it of kand) if (neem(it)) { gelukt = true; break }
      if (!gelukt) ronde++
    }
  }
  // volgorde zoals op het examen: per hoofdstuk
  return gekozen.sort((a, b) => a.vraag.hoofdstuk.localeCompare(b.vraag.hoofdstuk))
}

/** Score op 20 (elke vraag even zwaar, punten 0–1 per vraag; geen giscorrectie). */
export function scoreOp20(punten: number[]): number {
  if (!punten.length) return 0
  const som = punten.reduce((s, x) => s + Math.max(0, Math.min(1, x)), 0)
  return Math.round((20 * som) / punten.length * 10) / 10
}

/** De deelscore gaat naar de regel van Wetenschappelijke fundamenten. */
export function fundamenten(score20: number): { tekst: string; uitslag: Fundamenten; genoeg: boolean } {
  return {
    tekst: `Telt als deel ${DEEL_NAAM.biofysica}: ≥${MIN_PER_DEEL}/20 nodig`,
    uitslag: beoordeel({ biofysica: score20 }),
    genoeg: score20 >= MIN_PER_DEEL,
  }
}

/** Vast proefexamen voor een seed (zelfde seed = zelfde examen). */
export const examenVoorSeed = (aantal: 8 | 10, seed: number) => stelSamen(aantal, mulberry32(seed))
