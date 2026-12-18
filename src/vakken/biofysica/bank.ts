// De vragenbank (data/*.json, uit scripts/biofys/import.mjs) als BVraag. Niets met de hand: alleen omzetten.
// Kaart-id's (nooit hernoemen): bf:arg:<id> argumentatie, bf:gr:<id> grafiek, bf:oud:<id> oud examen,
// bf:form:<id> formulariumtrainer, bf:fc:<id> flashcard, bf:oef:<id> oefening met de getallen van de bron,
// bf:jf:<wet> juist/fout-reeks (5 stellingen uit de pool van die wet).
import ARG from './data/argumentatie.json'
import FC from './data/flashcards.json'
import FORM from './data/formularium.json'
import FOUTEN_JSON from './data/fouten.json'
import GRAF from './data/grafieken.json'
import { GRAFIEK_TEKENING } from './data/grafiekTekening'
import OEF from './data/oefeningen.json'
import OUD_JSON from './data/oud.json'
import STEL from './data/stellingen.json'
import WET from './data/wetten.json'
import { shuffle, type Rng } from '../../lib/questions'
import type { BVraag, Hfd, JfVraag, KaartVraag, MkVraag, Optie, Redenering, Vaardigheid } from './types'

export type Oefening = (typeof OEF)[number] & { sectieId: string | null }
export type Fout = (typeof FOUTEN_JSON)[number]
export const OEFENINGEN = OEF as Oefening[]
export const FOUTEN = new Map<string, Fout>((FOUTEN_JSON as Fout[]).map((f) => [f.id, f]))
export const WETTEN = WET as ((typeof WET)[number] & { sectieId: string | null })[]
export const STELLINGEN = STEL as ((typeof STEL)[number] & { sectieId: string | null; fout?: string; oudExamen?: string; teControleren?: boolean })[]
export const FORMULARIUM = FORM
export const OUD = OUD_JSON as ((typeof OUD_JSON)[number] & { hoofdstuk: Hfd | null })[]

/** De naam van een benoemde fout zoals de student ze leest ("Factor ½ vergeten in mgh"); '<id>#2' telt als <id>. */
export const foutNaam = (id?: string) => (id ? (FOUTEN.get(id.split('#')[0])?.naam ?? id) : '')
export const concept = (sectie: string | null, hoofdstuk: string) => `bf:concept:${sectie ?? `algemeen-${hoofdstuk}`}`

const letters = 'abcdef'
const opties = (lijst: { tekst: string; juist: boolean; waarom: string }[], fouten?: (string | undefined)[]): Optie[] =>
  lijst.map((o, i) => ({ id: letters[i], tekst: o.tekst, juist: o.juist, waarom: o.waarom, fout: fouten?.[i] }))

const VAARDIG: Record<string, Vaardigheid> = { concept: 'concept', numeriek: 'numeriek', symbolisch: 'symbolisch', rangschikken: 'rangschikken', grafiek: 'grafiek', formularium: 'formularium' }

/** Argumentatievragen (ARGUMENTATIE.json): meerkeuze + redenering (+ blokken voor "Bouw je redenering"). */
export const ARGUMENTATIE: MkVraag[] = (ARG as (typeof ARG)[number][]).map((a) => {
  const x = a as typeof a & { sectieId: string | null; figuur?: string; oudExamen?: string; tandContext?: string; eigenContext?: boolean; twijfel?: string; blokken?: MkVraag['blokken'] }
  return {
    vorm: 'mk',
    id: `bf:arg:${x.id}`,
    hoofdstuk: x.hoofdstuk as Hfd,
    sectie: x.sectieId,
    concept: concept(x.sectieId, x.hoofdstuk),
    vaardigheid: VAARDIG[x.vaardigheid] ?? 'concept',
    vraagsoort: x.vraagsoort,
    bron: x.bron,
    teControleren: x.teControleren,
    twijfel: x.twijfel,
    oudExamen: x.oudExamen,
    tandContext: x.tandContext,
    eigenContext: x.eigenContext,
    vraag: x.vraag,
    titel: x.figuur ? `Figuur: ${x.figuur}` : undefined,
    opties: opties(x.opties),
    redeneringen: x.redeneringen as Redenering[],
    blokken: x.blokken,
    modelantwoord: x.modelantwoord,
  }
})

/** Grafiekvragen (GRAFIEKEN.json), getekend als eigen SVG (data/grafiekTekening.ts). */
export const GRAFIEKVRAGEN: MkVraag[] = (GRAF as (typeof GRAF)[number][]).map((g) => {
  const x = g as typeof g & { sectieId: string | null; oudExamen?: string; tandContext?: string; twijfel?: string }
  return {
    vorm: 'mk',
    id: `bf:gr:${x.id}`,
    hoofdstuk: x.hoofdstuk as Hfd,
    sectie: x.sectieId,
    concept: concept(x.sectieId, x.hoofdstuk),
    vaardigheid: 'grafiek',
    vraagsoort: 6,
    bron: x.bron,
    teControleren: x.teControleren,
    twijfel: x.twijfel,
    oudExamen: x.oudExamen,
    tandContext: x.tandContext,
    vraag: x.vraag,
    titel: GRAFIEK_TEKENING[x.id] ? undefined : x.beschrijving,
    figuur: GRAFIEK_TEKENING[x.id],
    opties: opties(x.opties),
    valkuil: x.valkuil,
  }
})

/** Formulariumtrainer (FORMULARIUM.trainer). Opties mogen $…$ bevatten. */
export const FORMULARIUMVRAGEN: MkVraag[] = FORM.trainer.map((t) => ({
  vorm: 'mk',
  id: `bf:form:${t.id}`,
  hoofdstuk: t.hoofdstuk as Hfd,
  sectie: null,
  concept: `bf:concept:formularium-${t.hoofdstuk}`,
  vaardigheid: 'formularium',
  vraagsoort: 1,
  bron: t.bron,
  vraag: t.situatie ? `${t.situatie} ${t.vraag}` : t.vraag,
  titel: t.soort === 'niet-op-formularium' ? 'Staat niet op het formularium' : undefined,
  opties: opties(t.opties),
}))

/** Flashcards (FLASHCARDS.json): eigen FSRS-schema per kaart op de pagina Flashcards. */
export const FLASHCARDS: KaartVraag[] = (FC as ((typeof FC)[number] & { sectieId: string | null })[]).map((f) => ({
  vorm: 'kaart',
  id: `bf:fc:${f.id}`,
  hoofdstuk: f.hoofdstuk as Hfd,
  sectie: f.sectieId,
  concept: concept(f.sectieId, f.hoofdstuk),
  vaardigheid: 'concept',
  vraagsoort: 5,
  bron: f.bron,
  voor: f.voor,
  achter: f.achter,
}))

/** Sectie van een oude examenvraag: die van de Z2-oefening met dezelfde code. */
const oudSectie = (z2?: string, h?: string | null) => (z2 && h ? (OEFENINGEN.find((o) => o.id === `${h}-z2-${z2}` || o.id.startsWith(`${h}-z2-${z2}`))?.sectieId ?? null) : null)

/** Oude examenvragen letterlijk (OUD.json). Zonder opties: toon-antwoordkaart; met stellingen: juist/fout-reeks. */
export const OUDE_VRAGEN: BVraag[] = OUD.flatMap((o): BVraag[] => {
  const h = (o.hoofdstuk ?? 'H1') as Hfd
  const sectie = oudSectie(o.z2, o.hoofdstuk)
  const meta = {
    id: `bf:oud:${o.id}`,
    hoofdstuk: h,
    sectie,
    concept: concept(sectie, h),
    vraagsoort: o.vraagsoort ?? 5,
    bron: `${o.zitting}, vraag ${o.nr} (${o.bron})`,
    oudExamen: `${o.zitting} vraag ${o.nr}`,
    onvolledig: o.onvolledig,
    teControleren: (o as { teControleren?: boolean }).teControleren,
    twijfel: (o as { twijfel?: string }).twijfel,
  }
  const aangevuld = o.aangevuld ? `\n\nAangevuld (Z2): ${o.aangevuld}` : ''
  if (o.opties?.length)
    return [{ ...meta, vorm: 'mk', vaardigheid: vaardigheidVanSoort(o.vraagsoort), vraag: o.tekst + aangevuld, opties: opties(o.opties), redeneringen: o.redeneringen as Redenering[] | undefined, modelantwoord: o.modelantwoord }]
  if (o.stellingen?.length)
    return [{ ...meta, vorm: 'jf', vaardigheid: 'concept', vraag: o.tekst + aangevuld, wet: { id: o.id, naam: o.tekst.split(':')[0], latex: '', voorwaarden: [], valkuilen: [] }, stellingen: o.stellingen.map((s, i) => ({ id: `${o.id}-${i + 1}`, ...s })), modelantwoord: o.modelantwoord }]
  return [{ ...meta, vorm: 'kaart', vaardigheid: vaardigheidVanSoort(o.vraagsoort), voor: o.tekst + aangevuld, achter: [o.antwoord, o.modelantwoord].filter(Boolean).join('\n\n') }]
})

export function vaardigheidVanSoort(s?: number | null): Vaardigheid {
  return s === 1 ? 'symbolisch' : s === 2 ? 'numeriek' : s === 3 ? 'rangschikken' : s === 6 ? 'grafiek' : 'concept'
}

// ---------------------------------------------------------------- juist/fout-reeksen
/** Een reeks van 5 stellingen over één wet, met minstens 1 juiste en 1 foute. */
export function jfReeks(wetId: string, rng: Rng = Math.random, n = 5): JfVraag | null {
  const w = WETTEN.find((x) => x.id === wetId)
  if (!w) return null
  const pool = STELLINGEN.filter((s) => s.wet === wetId)
  const juist = shuffle(pool.filter((s) => s.juist), rng)
  const fout = shuffle(pool.filter((s) => !s.juist), rng)
  if (!juist.length || !fout.length || pool.length < n) return null
  const aantalJuist = Math.max(1, Math.min(n - 1, juist.length, 1 + Math.floor(rng() * (n - 1))))
  const gekozen = shuffle([...juist.slice(0, aantalJuist), ...fout.slice(0, n - aantalJuist)], rng)
  while (gekozen.length < n) gekozen.push(...shuffle(pool.filter((s) => !gekozen.includes(s)), rng).slice(0, n - gekozen.length))
  return {
    vorm: 'jf',
    id: `bf:jf:${w.id}`,
    hoofdstuk: w.hoofdstuk as Hfd,
    sectie: w.sectieId,
    concept: concept(w.sectieId, w.hoofdstuk),
    vaardigheid: 'concept',
    vraagsoort: 4,
    bron: w.bron,
    teControleren: gekozen.some((s) => s.teControleren),
    oudExamen: gekozen.find((s) => s.oudExamen)?.oudExamen,
    vraag: `Juist of fout? Vijf stellingen over ${w.naam.charAt(0).toLowerCase()}${w.naam.slice(1)}.`,
    wet: { id: w.id, naam: w.naam, latex: w.latex, voorwaarden: w.voorwaarden, valkuilen: w.valkuilen },
    stellingen: gekozen.map((s) => ({ id: s.id, tekst: s.tekst, juist: s.juist, waarom: s.waarom, fout: s.fout })),
  }
}
export const WETTEN_MET_REEKS = WETTEN.filter((w) => jfReeks(w.id, () => 0.5) !== null).map((w) => w.id)
