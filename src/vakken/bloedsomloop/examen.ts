// Proefexamen MFP bloedsomloop (puur: geen databank, geen React). De vorm volgt de examens 2022–2026
// (EXAMENANALYSE_BLOEDSOMLOOP.md): ± 30 meerkeuzevragen met 4 opties, waarvan ± 8 beeldvragen (ECG, Wiggers/PV-lus,
// functiecurve, hart en vaten), en 3 open vragen, één per docent (fysiologie, biofysica, morfologie).
// Verdeling van de meerkeuze: fysiologie 67 %, morfologie 17 %, hematologie 16 %, biofysica 0 % (biofysica = open rekenvraag).
// Puntentelling en giscorrectie van het echte examen zijn niet bekend: alles hier is een schatting.
// De bronnen (kaarten en generatoren) komen als parameter binnen, zodat de tests met testdubbels kunnen werken;
// examenbronnen.ts bouwt de echte bronnen.
import { shuffle, type Rng } from '../../lib/questions'
import type { Generator, Opgave, TrainerNaam } from './trainers/types'

export type Partim = 'fysiologie' | 'biofysica' | 'morfologie' | 'hematologie'
export const PARTIMS: Partim[] = ['fysiologie', 'biofysica', 'morfologie', 'hematologie']
export const PARTIM_LABEL: Record<Partim, string> = { fysiologie: 'Fysiologie', biofysica: 'Biofysica', morfologie: 'Morfologie', hematologie: 'Bloed en hemostase' }
export const partimVan = (nummer: number): Partim | null =>
  nummer >= 1 && nummer <= 9 ? 'fysiologie' : nummer <= 11 && nummer >= 10 ? 'biofysica' : nummer >= 12 && nummer <= 14 ? 'morfologie' : nummer >= 15 && nummer <= 16 ? 'hematologie' : null

/** Aandeel per partim in de meerkeuze van 2022–2026 (examenanalyse). */
export const MC_VERDELING: Record<Partim, number> = { fysiologie: 0.67, morfologie: 0.17, hematologie: 0.16, biofysica: 0 }
/** Beeldvragen uit de trainers bij 30 meerkeuzevragen (samen 8). */
export const BEELD_PLAN: { trainer: TrainerNaam; partim: Partim; aantal: number }[] = [
  { trainer: 'ecg', partim: 'fysiologie', aantal: 3 },
  { trainer: 'hartcyclus', partim: 'fysiologie', aantal: 2 },
  { trainer: 'functiecurves', partim: 'fysiologie', aantal: 1 },
  { trainer: 'anatomie', partim: 'morfologie', aantal: 2 },
]
export const STANDAARD_MC = 30
/** punten per open vraag (schatting: de echte weging is niet gekend) */
export const OPEN_PUNTEN = 5

export type Gis = { juist: number; fout: number; blanco: number }
export const GIS_STANDAARD: Gis = { juist: 1, fout: -1 / 3, blanco: 0 }

export type Preset = 'echt' | 'mc' | 'open' | 'deel' | 'fouten'
export const PRESET_LABEL: Record<Preset, string> = {
  echt: 'Zoals het echte examen',
  mc: 'Alleen meerkeuze',
  open: 'Alleen open',
  deel: 'Per deel',
  fouten: 'Mijn fouten',
}

export type BloedExamenConfig = { vak: 'bloedsomloop'; preset: Preset; deel: Partim; aantalMc: number; duurMin: number; gis: Gis }
export const standaardConfig = (duurMin = 180): BloedExamenConfig => ({ vak: 'bloedsomloop', preset: 'echt', deel: 'fysiologie', aantalMc: STANDAARD_MC, duurMin, gis: GIS_STANDAARD })

/** Een kaart uit de vragenbank of de oude examens, zoals het proefexamen ze ziet. */
export type ExamKaart = {
  id: string
  nummer: number
  sectie: string
  /** mc = meerkeuze met vier opties (bank, casusdeelvraag, oud examen); open = open vraag met puntenlijst */
  vorm: 'mc' | 'open'
  herkomst: 'bank' | 'oud'
  klassieker: boolean
  /** false: onvolledige of betwiste oude vraag; komt nooit in het proefexamen */
  telt: boolean
  /** vraagtekst (om open vragen te kiezen) */
  tekst: string
}
export type Bronnen = { kaarten: readonly ExamKaart[]; generatoren: readonly Generator[]; /** kaart-id's (ook bl:gen:<naam>) die je fout had */ fouten?: ReadonlySet<string> }

export type ExamItem =
  | { soort: 'mc'; partim: Partim; kaartId: string; seed: number; punten: number }
  | { soort: 'beeld'; partim: Partim; opgave: Opgave; punten: number }
  | { soort: 'open'; partim: Partim; kaartId: string; punten: number }
  | { soort: 'reken'; partim: Partim; opgave: Opgave; punten: number }

const zaad = (rng: Rng) => Math.floor(rng() * 2 ** 31)

/** Aantal per partim volgens de verdeling (grootste rest), samen precies n. */
export function verdeel(n: number, verdeling: Record<Partim, number> = MC_VERDELING): Record<Partim, number> {
  const som = PARTIMS.reduce((a, p) => a + verdeling[p], 0) || 1
  const ruw = PARTIMS.map((p) => ({ p, x: (n * verdeling[p]) / som }))
  const uit = Object.fromEntries(ruw.map(({ p, x }) => [p, Math.floor(x)])) as Record<Partim, number>
  let rest = n - PARTIMS.reduce((a, p) => a + uit[p], 0)
  for (const { p } of [...ruw].sort((a, b) => b.x - Math.floor(b.x) - (a.x - Math.floor(a.x)))) if (rest-- > 0) uit[p]++
  return uit
}

/** Trek n zonder terugleggen volgens gewicht; eerst hoogstens één per sectie, daarna mag een sectie opnieuw. */
function trek<T extends { sectie: string }>(pool: T[], n: number, gewicht: (x: T) => number, rng: Rng): T[] {
  const uit: T[] = []
  let rest = [...pool]
  for (const uniek of [true, false]) {
    while (uit.length < n) {
      const mag = uniek ? rest.filter((x) => !uit.some((u) => u.sectie === x.sectie)) : rest
      if (!mag.length) break
      let r = rng() * mag.reduce((a, x) => a + gewicht(x), 0)
      let i = 0
      while (i < mag.length - 1 && (r -= gewicht(mag[i])) > 0) i++
      uit.push(mag[i])
      rest = rest.filter((x) => x !== mag[i])
    }
  }
  return uit
}

const mcGewicht = (k: ExamKaart) => (k.klassieker ? 3 : 1) * (k.herkomst === 'oud' ? 1.5 : 1)

/** Bruikbaar als beeldvraag in het examen: meerkeuze of aanklikken, met een tekening, zonder deelstappen. */
export const isBeeldvraag = (o: Opgave) => (o.vorm === 'mc' || o.vorm === 'aanklik') && !!o.beeld && !o.stappen?.length

/** Een opgave van een trainer die aan `ok` voldoet (verschillende generatoren eerst), of null. */
function maakUit(gens: readonly Generator[], ok: (o: Opgave) => boolean, rng: Rng, gebruikt: Set<string>): Opgave | null {
  const volgorde = [...shuffle(gens.filter((g) => !gebruikt.has(g.naam)), rng), ...shuffle(gens.filter((g) => gebruikt.has(g.naam)), rng)]
  for (const g of volgorde)
    for (let poging = 0; poging < 4; poging++) {
      let o: Opgave
      try {
        o = g.maak(rng, 3)
      } catch {
        break
      }
      if (ok(o)) {
        gebruikt.add(g.naam)
        return o
      }
    }
  return null
}

const FYSIO_OPEN = /functiecurve|pv-lus|druk-volume|drukvolume|starling|longoedeem|wiggers/i
const MORFO_OPEN = /beschrijf/i

/** De open vraag van een partim: fysiologie (functiecurves, PV-lus, Starling uit de bank), biofysica (meerstappen-rekenopgave, anders een open rekenvraag uit de bank), morfologie ("beschrijf"). */
function openVraag(partim: Partim, b: Bronnen, rng: Rng, gebruikt: Set<string>, alleen?: ReadonlySet<string>): ExamItem | null {
  if (partim === 'hematologie') return null
  if (partim === 'biofysica' && !alleen) {
    const o = maakUit(b.generatoren.filter((g) => g.trainer === 'rekenen'), (x) => !!x.stappen?.length, rng, gebruikt)
    if (o) return { soort: 'reken', partim, opgave: o, punten: OPEN_PUNTEN }
  }
  const pool = b.kaarten.filter((k) => k.telt && k.vorm === 'open' && partimVan(k.nummer) === partim && (!alleen || alleen.has(k.id)))
  const voorkeur = partim === 'fysiologie' ? FYSIO_OPEN : partim === 'morfologie' ? MORFO_OPEN : null
  const [k] = trek(pool, 1, (x) => (voorkeur && voorkeur.test(x.tekst) ? 5 : 1) * (x.klassieker ? 2 : 1), rng)
  return k ? { soort: 'open', partim, kaartId: k.id, punten: OPEN_PUNTEN } : null
}

/** Meerkeuzevragen voor de partims in `aantal`, met de beeldvragen in `beeld` (per trainer) eruit gehaald. */
function meerkeuze(aantal: Record<Partim, number>, beeld: { trainer: TrainerNaam; partim: Partim; aantal: number }[], b: Bronnen, rng: Rng, alleen?: ReadonlySet<string>): ExamItem[] {
  const uit: ExamItem[] = []
  const gebruikt = new Set<string>()
  const rest = { ...aantal }
  for (const p of beeld) {
    const gens = b.generatoren.filter((g) => g.trainer === p.trainer && (!alleen || alleen.has(`bl:gen:${g.naam}`)))
    for (let i = 0; i < p.aantal && rest[p.partim] > 0; i++) {
      const o = maakUit(gens, isBeeldvraag, rng, gebruikt)
      if (!o) break
      uit.push({ soort: 'beeld', partim: p.partim, opgave: o, punten: 1 })
      rest[p.partim]--
    }
  }
  for (const partim of PARTIMS) {
    if (rest[partim] <= 0) continue
    const pool = b.kaarten.filter((k) => k.telt && k.vorm === 'mc' && partimVan(k.nummer) === partim && (!alleen || alleen.has(k.id)))
    for (const k of trek(pool, rest[partim], mcGewicht, rng)) uit.push({ soort: 'mc', partim, kaartId: k.id, seed: zaad(rng), punten: 1 })
  }
  return uit
}

/** Stelt een proefexamen samen. Oude vragen met `telt: false` komen er nooit in. */
export function bouwExamen(cfg: BloedExamenConfig, b: Bronnen, rng: Rng): ExamItem[] {
  const n = Math.max(1, Math.round(cfg.aantalMc))
  const schaal = (x: number) => Math.round((x * n) / STANDAARD_MC)
  const gebruikt = new Set<string>()
  const open = (lijst: Partim[], alleen?: ReadonlySet<string>) => lijst.flatMap((p) => openVraag(p, b, rng, gebruikt, alleen) ?? [])
  const beeldPlan = BEELD_PLAN.map((p) => ({ ...p, aantal: schaal(p.aantal) }))

  switch (cfg.preset) {
    case 'echt':
      return [...shuffle(meerkeuze(verdeel(n), beeldPlan, b, rng), rng), ...open(['fysiologie', 'biofysica', 'morfologie'])]
    case 'mc':
      return shuffle(meerkeuze(verdeel(n), beeldPlan, b, rng), rng)
    case 'open':
      return open(['fysiologie', 'biofysica', 'morfologie'])
    case 'deel': {
      const p = cfg.deel
      const aantal = Object.fromEntries(PARTIMS.map((x) => [x, x === p ? n : 0])) as Record<Partim, number>
      // per deel: dezelfde soorten beeldvragen als op het examen, in verhouding tot het aantal vragen van dat deel
      const totaalDeel = Math.max(1, Math.round(STANDAARD_MC * MC_VERDELING[p]))
      const beeld = BEELD_PLAN.filter((x) => x.partim === p).map((x) => ({ ...x, aantal: Math.round((x.aantal * n) / totaalDeel) }))
      return [...shuffle(meerkeuze(aantal, beeld, b, rng), rng), ...open([p])]
    }
    case 'fouten': {
      const f = b.fouten ?? new Set<string>()
      // alles wat je fout had, tot n meerkeuzevragen (beeldvragen: één nieuwe variant per generator die je fout had)
      const aantal = Object.fromEntries(PARTIMS.map((x) => [x, n])) as Record<Partim, number>
      const beeld = BEELD_PLAN.map((x) => ({ ...x, aantal: b.generatoren.filter((g) => g.trainer === x.trainer && f.has(`bl:gen:${g.naam}`)).length }))
      const mc = shuffle(meerkeuze(aantal, beeld, b, rng, f), rng).slice(0, n)
      return [...mc, ...open(['fysiologie', 'biofysica', 'morfologie'], f)]
    }
  }
}

// ---------- score ----------

export type ExamAntwoord = {
  soort: ExamItem['soort']
  partim: Partim
  /** maximum van de vraag */
  punten: number
  /** meerkeuze en beeldvraag */
  juist?: boolean
  blanco?: boolean
  /** open vraag en rekenopgave: behaald deel 0–1 */
  aandeel?: number
}
export type Score = {
  mc: { juist: number; fout: number; blanco: number; punten: number; max: number }
  open: { punten: number; max: number }
  perPartim: Partial<Record<Partim, { punten: number; max: number }>>
  /** geschat totaal op 20 */
  op20: number
}

const rond = (x: number, d = 2) => Math.round(x * 10 ** d) / 10 ** d
export const isMc = (s: ExamItem['soort']) => s === 'mc' || s === 'beeld'

/**
 * Meerkeuze: per vraag gis.juist, gis.fout of gis.blanco (standaard +1 / −1/3 / 0), het meerkeuzedeel niet onder nul.
 * Open vragen: het afgevinkte deel van de punten. Op 20: alle punten samen tegenover het maximum. Een schatting.
 */
export function score(antw: ExamAntwoord[], gis: Gis = GIS_STANDAARD): Score {
  const mcl = antw.filter((a) => isMc(a.soort))
  const juist = mcl.filter((a) => !a.blanco && a.juist).length
  const blanco = mcl.filter((a) => a.blanco).length
  const fout = mcl.length - juist - blanco
  const mcPunten = Math.max(0, juist * gis.juist + fout * gis.fout + blanco * gis.blanco)
  const mcMax = mcl.length * gis.juist
  const openl = antw.filter((a) => !isMc(a.soort))
  const openPunten = openl.reduce((s, a) => s + Math.min(1, Math.max(0, a.aandeel ?? 0)) * a.punten, 0)
  const openMax = openl.reduce((s, a) => s + a.punten, 0)
  const perPartim: Score['perPartim'] = {}
  for (const a of antw) {
    const e = (perPartim[a.partim] ??= { punten: 0, max: 0 })
    e.punten += isMc(a.soort) ? (a.blanco ? 0 : a.juist ? a.punten : 0) : Math.min(1, Math.max(0, a.aandeel ?? 0)) * a.punten
    e.max += a.punten
  }
  for (const e of Object.values(perPartim)) e.punten = rond(e.punten)
  const max = mcMax + openMax
  return {
    mc: { juist, fout, blanco, punten: rond(mcPunten), max: mcMax },
    open: { punten: rond(openPunten), max: openMax },
    perPartim,
    op20: max > 0 ? rond(((mcPunten + openPunten) / max) * 20, 1) : 0,
  }
}
