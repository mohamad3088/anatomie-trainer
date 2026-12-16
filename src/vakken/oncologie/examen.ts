// Proefexamen Oncologie: 40 meerkeuzevragen (5 opties, +1 juist, −1/4 fout, 0 blanco) + 1 open vraag, op 20 punten
// (MC 14/20 = 70 %, open 6/20 = 30 %). Volgens de twee echte examens van januari 2026 (EXAMENANALYSE_ONCOLOGIE.md).
// Onzeker (schatting): de duur, de straf per fout, blanco = 0 en de exacte punten per vraag.
import { shuffle, type Rng } from '../../lib/questions'
import { ONCO_SPECS, OUD, VRAGEN, SPEC_BY_ID, type OncoSpec } from './kaarten'
import { DOCENTEN, DOCENT_VAN, docentVan, hoofdstukkenVan, type Docent } from './inhoud'

export const GROEPEN = ['H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'H7', 'BV', 'H8', 'H9'] as const
export type Groep = (typeof GROEPEN)[number]
export const GROEP_LABEL: Record<Groep, string> = { H1: 'H1 Epidemiologie', H2: 'H2 Etiologie en preventie', H3: 'H3 Hallmarks 1', H4: 'H4 Hallmarks 2', H5: 'H5 Pathologie', H6: 'H6 Heelkunde', H7: 'H7 Radiotherapie', BV: 'Beeldvorming (les 6)', H8: 'H8 Geneesmiddelen', H9: 'H9 Multidisciplinair' }
export const groepDocent = (g: Groep): Docent => (g === 'BV' ? 'Lambrecht' : docentVan(Number(g.slice(1))))
/** Verdeling uit de analyse van de twee examens van januari 2026 (40 MC): zie EXAMENANALYSE_ONCOLOGIE.md. */
export const STANDAARD_VERDELING: Record<Groep, number> = { H1: 4, H2: 3, H3: 3, H4: 5, H5: 5, H6: 2, H7: 6, BV: 3, H8: 7, H9: 2 }
export const groepVan = (s: OncoSpec): Groep => (s.beeld || s.nummer === 10 ? 'BV' : (`H${s.nummer}` as Groep))

export type Preset = 'echt' | 'mc' | 'open' | 'hoofdstuk' | 'docent' | 'fouten'
export const PRESET_LABEL: Record<Preset, string> = { echt: 'Echt examen', mc: 'Alleen MC', open: 'Alleen open', hoofdstuk: 'Per hoofdstuk', docent: 'Per docent', fouten: 'Moeilijke vragen (mijn fouten)' }

export type OncoExamenConfig = {
  vak: 'oncologie'
  preset: Preset
  duurMin: number
  verdeling: Record<Groep, number>
  aantalOpen: number
  /** straf per foute MC (schatting 1/4) en punt per blanco (schatting 0) */
  fout: number
  blanco: number
  /** oude examenvragen uit de huidige leerstof mogen meedoen */
  oudeVragen: boolean
  /** "fouten"-preset: kies alleen vragen die je vaak fout had */
  alleenFouten: boolean
}
export const standaardConfig = (): OncoExamenConfig => ({ vak: 'oncologie', preset: 'echt', duurMin: 150, verdeling: { ...STANDAARD_VERDELING }, aantalOpen: 1, fout: 0.25, blanco: 0, oudeVragen: false, alleenFouten: false })

export function presetConfig(p: Preset, basis: OncoExamenConfig, keuze?: { hoofdstuk?: number; docent?: Docent }): OncoExamenConfig {
  const leeg = Object.fromEntries(GROEPEN.map((g) => [g, 0])) as Record<Groep, number>
  const c: OncoExamenConfig = { ...basis, preset: p, verdeling: { ...STANDAARD_VERDELING }, aantalOpen: 1, alleenFouten: false }
  if (p === 'mc') c.aantalOpen = 0
  if (p === 'open') { c.verdeling = leeg; c.aantalOpen = 3; c.duurMin = 60 }
  if (p === 'hoofdstuk') { const g = (keuze?.hoofdstuk === 10 ? 'BV' : `H${keuze?.hoofdstuk ?? 5}`) as Groep; c.verdeling = { ...leeg, [g]: 40 } }
  if (p === 'docent') {
    const gr = GROEPEN.filter((g) => groepDocent(g) === (keuze?.docent ?? 'Clement'))
    const totaal = Object.entries(STANDAARD_VERDELING).filter(([g]) => gr.includes(g as Groep)).reduce((a, [, n]) => a + n, 0) || 1
    c.verdeling = { ...leeg }
    for (const g of gr) c.verdeling[g] = Math.max(1, Math.round((STANDAARD_VERDELING[g] * 40) / totaal))
  }
  if (p === 'fouten') c.alleenFouten = true
  return c
}
export const totaalMc = (c: OncoExamenConfig) => GROEPEN.reduce((a, g) => a + c.verdeling[g], 0)

export type ExamenItem = { deel: 'mc' | 'open'; kaartId: string; hoofdstuk: number }
export type Gebruik = { keren: ReadonlyMap<string, number>; fouten: ReadonlySet<string> }

const JUISTFOUT = new Set(VRAGEN.filter((v) => v.type === 'juistfout').map((v) => `on:v:${v.id.replace(/^on-/, '')}`))
const OUD_5 = new Set(OUD.filter((v) => v.opties?.length === 5 && v.juist !== null).map((v) => `on:ex:${v.id.replace(/^on-ex-/, '')}`))

/** Kaarten die als meerkeuzevraag met 5 opties in het examen kunnen. */
export function mcPool(cfg: OncoExamenConfig): OncoSpec[] {
  return ONCO_SPECS.filter((s) => {
    if (s.teControleren && s.kaartSoort === 'oud') return false
    if (s.kaartSoort === 'oud') return cfg.oudeVragen && !s.oudVak && OUD_5.has(s.id)
    if (s.kaartSoort === 'vraag') return !JUISTFOUT.has(s.id)
    return s.kaartSoort === 'casus' || s.kaartSoort === 'kruis' || s.kaartSoort === 'stelling' || s.kaartSoort === 'generator'
  })
}
export function openPool(cfg: OncoExamenConfig): OncoSpec[] {
  return ONCO_SPECS.filter((s) => (s.kaartSoort === 'open' || (s.kaartSoort === 'oud' && cfg.oudeVragen && !s.oudVak && !OUD_5.has(s.id) && (SPEC_BY_ID.get(s.id)?.soort === 'open'))))
}
const OPEN_GEWICHT: Record<number, number> = { 3: 2, 4: 2, 5: 3, 7: 2, 8: 2 }

/** Trek `n` kaarten: ongeziene eerst, geen dubbele stam, niet twee keer dezelfde familie als het anders kan. */
function trek(pool: OncoSpec[], n: number, rng: Rng, gebruik: Gebruik, bezet: Set<string>, families: Set<string>): OncoSpec[] {
  const rang = shuffle(pool.filter((s) => !bezet.has(s.id)), rng).sort((a, b) => (gebruik.keren.get(a.id) ?? 0) - (gebruik.keren.get(b.id) ?? 0))
  const uit: OncoSpec[] = []
  for (const pas of [true, false])
    for (const s of rang) {
      if (uit.length >= n) break
      if (bezet.has(s.id) || (pas && s.familie && families.has(s.familie))) continue
      uit.push(s)
      bezet.add(s.id)
      if (s.familie) families.add(s.familie)
    }
  return uit
}

export function bouwOncoExamen(cfg: OncoExamenConfig, rng: Rng, gebruik: Gebruik): ExamenItem[] {
  const pool = mcPool(cfg).filter((s) => !cfg.alleenFouten || gebruik.fouten.has(s.id))
  const bezet = new Set<string>()
  const fam = new Set<string>()
  const mc: OncoSpec[] = []
  for (const g of GROEPEN) mc.push(...trek(pool.filter((s) => groepVan(s) === g), cfg.verdeling[g], rng, gebruik, bezet, fam))
  // een groep met te weinig vragen: aanvullen uit de rest, binnen de gekozen hoofdstukken
  const gewenst = totaalMc(cfg)
  if (mc.length < gewenst) mc.push(...trek(pool.filter((s) => cfg.verdeling[groepVan(s)] > 0 || !cfg.alleenFouten), gewenst - mc.length, rng, gebruik, bezet, fam))
  if (mc.length < gewenst && cfg.alleenFouten) mc.push(...trek(mcPool(cfg), gewenst - mc.length, rng, gebruik, bezet, fam))
  const open: OncoSpec[] = []
  const op = openPool(cfg)
  for (let i = 0; i < cfg.aantalOpen; i++) {
    const kandidaat = op.filter((s) => !open.includes(s) && !open.some((o) => o.nummer === s.nummer))
    const lijst = (kandidaat.length ? kandidaat : op.filter((s) => !open.includes(s)))
    if (!lijst.length) break
    const w = lijst.map((s) => (OPEN_GEWICHT[s.nummer] ?? 1) / (1 + (gebruik.keren.get(s.id) ?? 0)))
    let r = rng() * w.reduce((a, b) => a + b, 0)
    let k = 0
    while (k < lijst.length - 1 && (r -= w[k]) > 0) k++
    open.push(lijst[k])
  }
  return [...shuffle(mc, rng).map((s) => ({ deel: 'mc' as const, kaartId: s.id, hoofdstuk: s.nummer })), ...open.map((s) => ({ deel: 'open' as const, kaartId: s.id, hoofdstuk: s.nummer }))]
}

export type Antwoord = { deel: 'mc' | 'open'; juist: boolean; blanco: boolean; /** open: afgevinkt aandeel 0–1 (gewogen) */ aandeel?: number }
export type Score = { mc: number; mcMax: number; open: number; openMax: number; /** schatting op 20 */ totaal: number }
const rond = (x: number) => Math.round(x * 100) / 100

/** MC: +1 juist, −`fout` per foute, `blanco` per blanco (niet onder 0). Open: afgevinkt aandeel van de kernpunten. */
export function score(antw: Antwoord[], cfg: Pick<OncoExamenConfig, 'fout' | 'blanco'> = { fout: 0.25, blanco: 0 }): Score {
  const mcl = antw.filter((a) => a.deel === 'mc')
  const opl = antw.filter((a) => a.deel === 'open')
  const mc = Math.max(0, mcl.reduce((n, a) => n + (a.blanco ? cfg.blanco : a.juist ? 1 : -cfg.fout), 0))
  const open = opl.reduce((n, a) => n + (a.aandeel ?? 0), 0)
  const mcDeel = mcl.length ? mc / mcl.length : null
  const openDeel = opl.length ? open / opl.length : null
  const totaal = mcDeel !== null && openDeel !== null ? 0.7 * mcDeel + 0.3 * openDeel : (mcDeel ?? openDeel ?? 0)
  return { mc: rond(mc), mcMax: mcl.length, open: rond(open), openMax: opl.length, totaal: Math.round(totaal * 200) / 10 }
}
export { DOCENTEN, DOCENT_VAN, hoofdstukkenVan }
