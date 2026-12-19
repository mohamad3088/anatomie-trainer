// Het gemeenschappelijke contract van de zeven trainers (fase 3). Waarheid in code: een generator maakt uit
// (rng, moeilijkheid) één opgave met precies één juist antwoord. Lees trainers/LEESMIJ.md voor de regels.
import type { Rng } from '../../../lib/questions'
import { SECTIES } from '../inhoud'

export type { Rng }

/** De zeven trainers; de naam is ook de map (`trainers/<naam>/`) en de route (`/bloed/<naam>`). */
export const TRAINER_NAMEN = ['ecg', 'hartcyclus', 'functiecurves', 'rekenen', 'pijltjes', 'hemostase', 'anatomie'] as const
export type TrainerNaam = (typeof TRAINER_NAMEN)[number]

/** 1 = basis, 2 = gemiddeld, 3 = examenniveau. */
export type Moeilijkheid = 1 | 2 | 3
export const MOEILIJKHEDEN: { waarde: Moeilijkheid; label: string }[] = [
  { waarde: 1, label: 'Basis' },
  { waarde: 2, label: 'Gemiddeld' },
  { waarde: 3, label: 'Examen' },
]

/** Vaardigheid voor de heatmap in het rapport (fase 4). */
export type Vaardigheid = 'feit' | 'redeneren' | 'rekenen' | 'ecg' | 'grafiek' | 'anatomie-route'

/** Serialiseerbare waarden (een opgave moet door JSON.stringify kunnen: sessie en proefexamen bewaren ze). */
export type Json = string | number | boolean | null | Json[] | { [k: string]: Json }
/**
 * Wat de trainer-UI tekent (ECG, Wiggers, PV-lus, functiecurve, cascade, vaatboom …). Alleen parameters, geen JSX:
 * `soort` zegt welke tekening, de rest is trainer-specifiek (bv. { soort: 'ecg', as: 60, snelheid: 25 }).
 */
export type Beeld = { soort: string; [k: string]: Json }

/** Een keuze bij meerkeuze. Een foute optie draagt de benoemde fout ("straal in plaats van diameter"). */
export type Optie = { tekst: string; fout?: string }

/** Meerkeuze: `juist` is de index in `opties`. */
export type MCAntwoord = { vorm: 'mc'; opties: Optie[]; juist: number }
/**
 * Getal: juist als |x − juist| ≤ max(marge·|juist|, margeAbs). `marge` is relatief (0,03 = 3 %).
 * `fouten` = typische foute uitkomsten; valt het antwoord binnen de marge van zo'n waarde, dan toont de UI die fout.
 */
export type GetalAntwoord = {
  vorm: 'getal'
  juist: number
  marge: number
  margeAbs?: number
  eenheid?: string
  /** aantal decimalen om het juiste antwoord te tonen (standaard 2, zonder overbodige nullen) */
  decimalen?: number
  fouten?: { waarde: number; fout: string }[]
}
/**
 * Aanklikken in het beeld: de trainer tekent de doelen (zones in de SVG) met hun `id`; zonder tekening toont
 * de UI de `label`s als knoppen. `juist` is de id van het juiste doel.
 */
export type AanklikAntwoord = { vorm: 'aanklik'; doelen: { id: string; label: string; fout?: string }[]; juist: string }
/** Volgorde: `items` in de getoonde (geschudde) volgorde, `juist` = de id's in de juiste volgorde. */
export type VolgordeAntwoord = { vorm: 'volgorde'; items: { id: string; tekst: string }[]; juist: string[] }

export type Antwoord = MCAntwoord | GetalAntwoord | AanklikAntwoord | VolgordeAntwoord
export type Vorm = Antwoord['vorm']

/** Een deelvraag van een meerstappenprobleem (rekenen, coronairketting …), met deelpunten. */
export type Stap = Antwoord & { vraag: string; uitleg: string; punten: number; beeld?: Beeld }

export type Opgave = Antwoord & {
  /** kaart-id `bl:gen:<naam>` van de generator (nooit hernoemen: FSRS en rapport hangen eraan) */
  id: string
  trainer: TrainerNaam
  /** concept voor FSRS per concept (fase 4), bv. 'hartas', 'poiseuille' */
  concept: string
  vraag: string
  beeld?: Beeld
  /** uitleg na het antwoorden; alinea's scheiden met een lege regel */
  uitleg: string
  /** sectie-id uit samenvatting.json (bv. 'bl4-elementaire-begrippen-hartvector-en-afleidingen') */
  sectie: string
  vaardigheid: Vaardigheid
  moeilijkheid: Moeilijkheid
  /** deelvragen die vóór de hoofdvraag komen; de hoofdvraag (vraag/juist) is de laatste stap */
  stappen?: Stap[]
  /** punten voor de hoofdvraag (standaard 1) */
  punten?: number
}

export type Generator = {
  /** korte naam, uniek over alle trainers: a–z, 0–9 en '-'; kaart-id wordt `bl:gen:<naam>` */
  naam: string
  trainer: TrainerNaam
  concept: string
  /** titel in de keuzelijst ("Hartas uit I en aVF") */
  titel: string
  /** sectie waar de uitleg staat */
  sectie: string
  maak: (rng: Rng, moeilijkheid: Moeilijkheid) => Opgave
}

export const GEN_PREFIX = 'bl:gen:'
export const kaartId = (naam: string) => `${GEN_PREFIX}${naam}`

const NAAM = /^[a-z0-9]+(-[a-z0-9]+)*$/
const VAARDIGHEDEN: Vaardigheid[] = ['feit', 'redeneren', 'rekenen', 'ecg', 'grafiek', 'anatomie-route']
const leeg = (s: unknown) => typeof s !== 'string' || !s.trim()

/** Klopt deze waarde binnen de marge van het juiste getal? */
export function binnenMarge(x: number, a: Pick<GetalAntwoord, 'juist' | 'marge' | 'margeAbs'>): boolean {
  return Math.abs(x - a.juist) <= Math.max(a.marge * Math.abs(a.juist), a.margeAbs ?? 0) + 1e-12
}

function controleerAntwoord(a: Antwoord, waar: string): string[] {
  const f: string[] = []
  if (a.vorm === 'mc') {
    if (a.opties.length < 2) f.push(`${waar}: minder dan twee opties`)
    if (!Number.isInteger(a.juist) || a.juist < 0 || a.juist >= a.opties.length) f.push(`${waar}: juist (${a.juist}) wijst naar geen optie`)
    const teksten = a.opties.map((o) => o.tekst.trim().toLowerCase())
    if (new Set(teksten).size !== teksten.length) f.push(`${waar}: dubbele opties (${a.opties.map((o) => o.tekst).join(' | ')})`)
    a.opties.forEach((o, i) => {
      if (leeg(o.tekst)) f.push(`${waar}: optie ${i} is leeg`)
      if (i === a.juist && o.fout) f.push(`${waar}: de juiste optie draagt een fout`)
      if (i !== a.juist && leeg(o.fout)) f.push(`${waar}: foute optie "${o.tekst}" heeft geen benoemde fout`)
    })
  } else if (a.vorm === 'getal') {
    if (!Number.isFinite(a.juist)) f.push(`${waar}: juist is geen getal`)
    if (!(a.marge >= 0) || (a.marge === 0 && !(a.margeAbs && a.margeAbs > 0))) f.push(`${waar}: geen marge`)
    for (const x of a.fouten ?? []) {
      if (!Number.isFinite(x.waarde)) f.push(`${waar}: fout "${x.fout}" heeft geen getal`)
      else if (binnenMarge(x.waarde, a)) f.push(`${waar}: fout "${x.fout}" (${x.waarde}) valt binnen de marge van het juiste antwoord (${a.juist})`)
      if (leeg(x.fout)) f.push(`${waar}: typische fout zonder naam`)
    }
  } else if (a.vorm === 'aanklik') {
    const ids = a.doelen.map((d) => d.id)
    if (a.doelen.length < 2) f.push(`${waar}: minder dan twee doelen`)
    if (new Set(ids).size !== ids.length) f.push(`${waar}: dubbele doel-id's`)
    const labels = a.doelen.map((d) => d.label.trim().toLowerCase())
    if (new Set(labels).size !== labels.length) f.push(`${waar}: dubbele doellabels`)
    if (ids.filter((id) => id === a.juist).length !== 1) f.push(`${waar}: juist (${a.juist}) is geen doel`)
    if (a.doelen.some((d) => d.id === a.juist && d.fout)) f.push(`${waar}: het juiste doel draagt een fout`)
  } else if (a.vorm === 'volgorde') {
    const ids = a.items.map((i) => i.id)
    if (a.items.length < 2) f.push(`${waar}: minder dan twee items`)
    if (new Set(ids).size !== ids.length) f.push(`${waar}: dubbele item-id's`)
    const teksten = a.items.map((i) => i.tekst.trim().toLowerCase())
    if (new Set(teksten).size !== teksten.length) f.push(`${waar}: dubbele itemteksten`)
    if (a.juist.length !== ids.length || [...a.juist].sort().join('|') !== [...ids].sort().join('|')) f.push(`${waar}: juist is geen volgorde van alle items`)
  } else {
    f.push(`${waar}: onbekende vorm ${(a as { vorm: string }).vorm}`)
  }
  return f
}

/**
 * Controleert één opgave tegen het contract. Lege lijst = in orde. Precies één juist antwoord (geldige index of id,
 * unieke opties, geen typische fout binnen de marge), benoemde fouten, sectie bestaat, uitleg niet leeg.
 */
export function controleerOpgave(o: Opgave): string[] {
  const f: string[] = []
  if (!o.id?.startsWith(GEN_PREFIX) || !NAAM.test(o.id.slice(GEN_PREFIX.length))) f.push(`id "${o.id}" is geen bl:gen:<naam>`)
  if (!(TRAINER_NAMEN as readonly string[]).includes(o.trainer)) f.push(`onbekende trainer ${o.trainer}`)
  if (leeg(o.concept)) f.push('concept ontbreekt')
  if (leeg(o.vraag)) f.push('vraag is leeg')
  if (leeg(o.uitleg)) f.push('uitleg is leeg')
  if (!SECTIES.has(o.sectie)) f.push(`sectie "${o.sectie}" bestaat niet in samenvatting.json`)
  if (!VAARDIGHEDEN.includes(o.vaardigheid)) f.push(`onbekende vaardigheid ${o.vaardigheid}`)
  if (![1, 2, 3].includes(o.moeilijkheid)) f.push(`moeilijkheid ${o.moeilijkheid} is geen 1, 2 of 3`)
  if (o.punten !== undefined && !(o.punten > 0)) f.push('punten moet positief zijn')
  if (o.beeld && leeg(o.beeld.soort)) f.push('beeld zonder soort')
  f.push(...controleerAntwoord(o, 'hoofdvraag'))
  o.stappen?.forEach((s, i) => {
    if (leeg(s.vraag)) f.push(`stap ${i + 1}: vraag is leeg`)
    if (leeg(s.uitleg)) f.push(`stap ${i + 1}: uitleg is leeg`)
    if (!(s.punten > 0)) f.push(`stap ${i + 1}: punten moet positief zijn`)
    f.push(...controleerAntwoord(s, `stap ${i + 1}`))
  })
  return f
}

/** Een generator zelf (los van zijn opgaven). */
export function controleerGenerator(g: Generator): string[] {
  const f: string[] = []
  if (!NAAM.test(g.naam)) f.push(`naam "${g.naam}" mag alleen a–z, 0–9 en '-' bevatten`)
  if (!(TRAINER_NAMEN as readonly string[]).includes(g.trainer)) f.push(`onbekende trainer ${g.trainer}`)
  if (leeg(g.concept)) f.push('concept ontbreekt')
  if (leeg(g.titel)) f.push('titel ontbreekt')
  if (!SECTIES.has(g.sectie)) f.push(`sectie "${g.sectie}" bestaat niet in samenvatting.json`)
  return f
}
