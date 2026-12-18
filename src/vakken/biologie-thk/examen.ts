// Proefexamen Biologie THK (puur, getest in examen.test.ts). Verdeling volgens EXAMENANALYSE_BIOLOGIE_THK.md §7:
// per soort 6 feit / 7 gevolg (≥ 2 NIET) / 4 beeld / 1 foute stelling / 1 experiment / 1 vrij (rekenen, experiment
// of een oude volgordevraag), per hoofdstuk H1 2, H2 2, H3 2, H4 2, H5 2, H6 2, H7 2, H8 2, H9 1, H10 1, H11 2.
// Elk van de 7 A-concepten minstens één keer. Alleen meerkeuze met 4 opties en precies één juiste; geen onvolledige of
// te controleren vragen, geen juist/fout. Vorm, duur en giscorrectie zijn niet gekend: **schatting**, instelbaar.
import { shuffle, type Rng } from '../../lib/questions'
import { metaVan, telbaar, type Meta } from './meta'
import { BRONNEN, type Bron } from './opgaven'

export type Slot = 'feit' | 'gevolgNiet' | 'gevolg' | 'beeld' | 'fout' | 'experiment' | 'vrij'
export const SLOT_LABEL: Record<Slot, string> = { feit: 'feit of begrip', gevolgNiet: 'gevolg (NIET-vorm)', gevolg: 'gevolg voorspellen', beeld: 'beeld of grafiek', fout: 'foute stelling', experiment: 'experiment', vrij: 'vrij (rekenen/experiment/volgorde)' }
export const SOORT_20: Record<Slot, number> = { feit: 6, gevolgNiet: 2, gevolg: 5, beeld: 4, fout: 1, experiment: 1, vrij: 1 }
export const HOOFDSTUK_20: Record<string, number> = { BT1: 2, BT2: 2, BT3: 2, BT4: 2, BT5: 2, BT6: 2, BT7: 2, BT8: 2, BT9: 1, BT10: 1, BT11: 2 }

/** De 7 A-concepten (in beide examenjaren gevraagd), als concepttags uit de bank. */
export const A_CONCEPTEN: { id: string; naam: string; tags: string[] }[] = [
  { id: 'splicing', naam: 'Alternatieve splicing (H1)', tags: ['alternatieve-splicing'] },
  { id: 'klieving', naam: 'Klieving en vroege embryostadia (H2)', tags: ['klieving', 'embryostadia', 'embryoscreening', 'blastocyst'] },
  { id: 'stamcel', naam: 'Stamcelpotentie en soorten stamcellen (H3)', tags: ['stamcelpotentie', 'ips', 'ips-cellen', 'embryonale-stamcellen', 'adulte-stamcellen'] },
  { id: 'receptor', naam: 'Receptortypes (H5)', tags: ['mechanoreceptor', 'thermoreceptor', 'chemoreceptoren', 'chemoreceptor', 'baroreceptor'] },
  { id: 'o2', naam: 'O₂-dissociatiecurve en Bohr (H8)', tags: ['dissociatiecurve', 'bohr-effect'] },
  { id: 'bloeddruk', naam: 'Bloeddrukregeling (H9)', tags: ['baroreflex', 'bloeddruk', 'bloeddrukformule', 'aldosteron-raas', 'raas'] },
  { id: 'vet', naam: 'Vetvertering (H11)', tags: ['vetvertering', 'gal', 'galblaas', 'pancreas-exocrien'] },
]
export const dektA = (m: Meta, a: (typeof A_CONCEPTEN)[number]) => m.tags.some((t) => a.tags.includes(t))

/** In welke vakjes past een bron (meest specifieke eerst)? */
export function slotsVan(b: Bron, m: Meta): Slot[] {
  if (b.herkomst === 'welkefout' || m.soort === 'stelling') return ['fout']
  if (m.soort === 'feit') return ['feit']
  if (m.soort === 'gevolg') return m.niet ? ['gevolgNiet', 'gevolg'] : ['gevolg']
  if (m.soort === 'beeld') return ['beeld']
  if (m.soort === 'experiment') return ['experiment', 'vrij']
  if (m.soort === 'rekenen' || m.soort === 'volgorde') return ['vrij']
  return []
}

/** Mag in het proefexamen: telbaar, meerkeuze met precies 4 opties en 1 juiste, geen juist/fout en geen sleeplijst. */
export const examenWaardig = (b: Bron) => {
  if (!telbaar(b) || b.herkomst === 'stelling' || b.herkomst === 'volgorde') return false
  const m = metaVan(b)!
  return m.opties === 4 && m.juist === 1 && slotsVan(b, m).length > 0
}
let POOL: Bron[] | null = null
export const examenPool = () => (POOL ??= BRONNEN.filter(examenWaardig))

/** Verdeel `n` over de sleutels naar rato van `basis` (grootste rest; gelijke rest → volgorde van de sleutels). */
export function naarRato<K extends string>(basis: Record<K, number>, n: number): Record<K, number> {
  const sleutels = Object.keys(basis) as K[]
  const tot = sleutels.reduce((s, k) => s + basis[k], 0)
  const ruw = sleutels.map((k) => (basis[k] * n) / tot)
  const uit = Object.fromEntries(sleutels.map((k, i) => [k, Math.floor(ruw[i])])) as Record<K, number>
  let rest = n - sleutels.reduce((s, k) => s + uit[k], 0)
  for (const i of sleutels.map((_, i) => i).sort((a, b) => ruw[b] - Math.floor(ruw[b]) - (ruw[a] - Math.floor(ruw[a])) || a - b)) {
    if (rest-- <= 0) break
    uit[sleutels[i]]++
  }
  return uit
}

export type Samenstelling = { bronnen: Bron[]; slots: Slot[]; aGedekt: string[]; aGemist: string[]; tekort: number }

/**
 * Stel een proefexamen samen. Eerst de A-concepten, dan de vakjes van de schaarste soort eerst, telkens binnen het
 * hoofdstukquotum en met hooguit 2 vragen uit dezelfde sectie en nooit twee vragen uit dezelfde groep (`groepVan`).
 * Lukt het niet, dan opnieuw met een andere volgorde; na 60 pogingen mag het hoofdstukquotum wijken (`tekort`).
 */
export function stelSamen(aantal: number, rng: Rng, pool: Bron[] = examenPool()): Samenstelling {
  const sq = naarRato(SOORT_20, aantal)
  const hq = naarRato(HOOFDSTUK_20, aantal)
  let beste: Samenstelling | null = null
  for (let poging = 0; poging < 80; poging++) {
    const soepel = poging >= 60
    const s = probeer(pool, { ...sq }, { ...hq }, aantal, rng, soepel)
    if (!beste || s.tekort + s.aGemist.length < beste.tekort + beste.aGemist.length) beste = s
    if (s.tekort === 0 && s.aGemist.length === 0 && s.bronnen.length === aantal) return s
  }
  return beste!
}

/** Bijna dezelfde vraag: wel/niet van één ingreep, alle AP-grafiekvragen, alle O₂-grafiekvragen, wat/wie van één experiment. Hooguit één per examen. */
export const groepVan = (id: string) =>
  /^bt:gr:ap-/.test(id) ? 'bt:gr:ap' : /^bt:gr:o2-/.test(id) ? 'bt:gr:o2' : id.replace(/^bt:ex:(wat|wie):/, 'bt:ex:').replace(/:(wel|niet)$/, '')

function probeer(pool: Bron[], sq: Record<Slot, number>, hq: Record<string, number>, aantal: number, rng: Rng, soepel: boolean): Samenstelling {
  const bronnen: Bron[] = []
  const slots: Slot[] = []
  const perSectie = new Map<string, number>()
  const basis = new Set<string>()
  let tekort = 0
  const past = (b: Bron, m: Meta, zonderHoofdstuk = false) =>
    !basis.has(groepVan(b.id)) && (perSectie.get(m.sectie) ?? 0) < 2 && (zonderHoofdstuk || (hq[b.hoofdstuk] ?? 0) > 0)
  const neem = (b: Bron, m: Meta, slot: Slot) => {
    bronnen.push(b); slots.push(slot); sq[slot]--
    if ((hq[b.hoofdstuk] ?? 0) > 0) hq[b.hoofdstuk]--
    else tekort++
    perSectie.set(m.sectie, (perSectie.get(m.sectie) ?? 0) + 1)
    basis.add(groepVan(b.id))
  }
  const gemeten = shuffle(pool, rng).map((b) => ({ b, m: metaVan(b)! }))
  // 1. A-concepten
  for (const a of shuffle(A_CONCEPTEN, rng)) {
    if (bronnen.some((b) => dektA(metaVan(b)!, a))) continue
    for (const { b, m } of gemeten) {
      if (!dektA(m, a) || !past(b, m)) continue
      const slot = slotsVan(b, m).find((x) => sq[x] > 0)
      if (slot) { neem(b, m, slot); break }
    }
  }
  // 2. de vakjes, schaarste eerst
  const volgorde: Slot[] = ['fout', 'experiment', 'gevolgNiet', 'vrij', 'beeld', 'gevolg', 'feit']
  for (const slot of volgorde)
    while (sq[slot] > 0 && bronnen.length < aantal) {
      const kies = gemeten.find(({ b, m }) => slotsVan(b, m).includes(slot) && past(b, m)) ?? (soepel ? gemeten.find(({ b, m }) => slotsVan(b, m).includes(slot) && past(b, m, true)) : undefined)
      if (!kies) break
      neem(kies.b, kies.m, slot)
    }
  const aGedekt = A_CONCEPTEN.filter((a) => bronnen.some((b) => dektA(metaVan(b)!, a))).map((a) => a.id)
  const ontbreekt = aantal - bronnen.length
  return { bronnen, slots, aGedekt, aGemist: A_CONCEPTEN.map((a) => a.id).filter((id) => !aGedekt.includes(id)), tekort: tekort + ontbreekt * 10 }
}

// ---------- score ----------
export type Score = { juist: number; fout: number; blanco: number; punten: number; max: number; op20: number; procent: number }
export type Puntentelling = { juist: number; fout: number; blanco: number }
export const STANDAARD_PUNTEN: Puntentelling = { juist: 1, fout: -1 / 3, blanco: 0 }
export const STRAF_KEUZES: { waarde: number; naam: string }[] = [
  { waarde: -1 / 3, naam: '−1/3 (standaard)' }, { waarde: -1 / 4, naam: '−1/4' }, { waarde: -1 / 2, naam: '−1/2' }, { waarde: 0, naam: 'geen giscorrectie' },
]

/** Score op 20; nooit onder 0. */
export function score(uit: { juist: boolean; blanco: boolean }[], p: Puntentelling = STANDAARD_PUNTEN): Score {
  const juist = uit.filter((x) => x.juist).length
  const blanco = uit.filter((x) => x.blanco).length
  const fout = uit.length - juist - blanco
  const punten = juist * p.juist + fout * p.fout + blanco * p.blanco
  const max = uit.length * p.juist
  const frac = max > 0 ? Math.max(0, punten / max) : 0
  return { juist, fout, blanco, punten: Math.round(punten * 100) / 100, max, op20: Math.round(frac * 200) / 10, procent: Math.round(frac * 100) }
}

export type Preset = { id: string; naam: string; uitleg: string; aantal: number; minuten: number }
export const PRESETS: Preset[] = [
  { id: 'examen', naam: 'Zoals het examen', uitleg: '20 meerkeuzevragen in 45 minuten, verdeling uit de oude examens.', aantal: 20, minuten: 45 },
  { id: 'kort', naam: 'Kort', uitleg: '10 vragen in 25 minuten, zelfde verhouding.', aantal: 10, minuten: 25 },
  { id: 'dubbel', naam: 'Dubbel', uitleg: '40 vragen in 90 minuten: twee examens na elkaar.', aantal: 40, minuten: 90 },
]

export type ExamenConfig = { vak: 'biologie-thk'; preset: string; aantal: number; minuten: number; punten: Puntentelling }
