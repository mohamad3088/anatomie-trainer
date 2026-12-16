// Sjabloonmotor van de herkentrainer (SCENARIO_*.json, zie vragen/FORMAAT.md §3).
// Een sjabloon heeft slots ({bron}, {populatie} …) met keuzes; "@lijst.veld" verwijst naar een gedeelde lijst, en alle
// verwijzingen naar dezelfde lijst gebruiken binnen één scenario hetzelfde element (zodat blootstelling en uitkomst passen).
// De verklappende fragmenten staan na het invullen letterlijk in de tekst; de vier opties komen uit dezelfde vaardigheid,
// met de verwarring als eerste afleiders.
import type { Rng } from '../../../lib/questions'
import { isTag, type Tag } from '../concepten'
import type { Sjabloon } from '../schema'
import type { Opgave, Optie } from '../types'
import { kies, schud } from './basis'

export type ScenarioSet = {
  antwoorden: Record<string, Record<string, string>>
  lijsten: Record<string, Record<string, string>[]>
  sjablonen: Sjabloon[]
}

export const VRAAGZIN: Record<string, string> = {
  design: 'Welk studiedesign is dit?',
  bias: 'Welk begrip verklaart dit het best?',
  hill: 'Welk criterium van Hill illustreert dit?',
  'screening-bias': 'Welke vorm van bias speelt hier?',
  rothman: 'Wat voor oorzaak is dit volgens het taartmodel van Rothman?',
}

const PLAATS = /\{([^{}]+)\}/g

/** Vult de slots in. Geeft de tekst, de ingevulde verklappende fragmenten en de gekozen waarden. */
export function vulIn(s: Sjabloon, set: Pick<ScenarioSet, 'lijsten'>, rng: Rng) {
  const gekozenElement = new Map<string, Record<string, string>>()
  const element = (lijst: string) => {
    if (!gekozenElement.has(lijst)) {
      const l = set.lijsten[lijst]
      if (!l?.length) throw new Error(`${s.id}: lijst @${lijst} bestaat niet`)
      gekozenElement.set(lijst, kies(l, rng))
    }
    return gekozenElement.get(lijst)!
  }
  const los = (w: string): string => {
    const m = /^@([\w:-]+)\.([\w-]+)$/.exec(w)
    if (!m) return w
    const v = element(m[1])[m[2]]
    if (v === undefined) throw new Error(`${s.id}: veld ${m[2]} ontbreekt in lijst @${m[1]}`)
    return v
  }
  const waarden: Record<string, string> = {}
  for (const [slot, keuzes] of Object.entries(s.slots)) waarden[slot] = los(kies(keuzes, rng))
  const vul = (t: string) =>
    t.replace(PLAATS, (heel, naam: string) => {
      if (naam in waarden) return waarden[naam]
      if (naam.startsWith('@')) return los(naam)
      return heel
    })
  return { tekst: vul(s.tekst), verklappend: s.verklappend.map(vul), waarden }
}

/** Antwoordlabels van een vaardigheid; screening-bias valt terug op bias als het geen eigen lijst heeft. */
export const labelsVan = (set: Pick<ScenarioSet, 'antwoorden'>, vaardigheid: string) => set.antwoorden[vaardigheid] ?? (vaardigheid === 'screening-bias' ? set.antwoorden.bias : undefined) ?? {}

/** Assen van een antwoordlabel: die van het eerste sjabloon met dat antwoord (voor "welke as heb je gemist?"). */
export function assenVanLabel(set: ScenarioSet, sleutel: string): Record<string, string> | undefined {
  return set.sjablonen.find((s) => s.antwoord === sleutel && Object.keys(s.assen).length)?.assen
}

/** De assen waarop het juiste antwoord en het gekozen foute antwoord verschillen. */
export function gemisteAssen(set: ScenarioSet, juist: Sjabloon, gekozen: string): string[] {
  const ander = assenVanLabel(set, gekozen)
  if (!ander) return []
  return Object.keys(juist.assen).filter((k) => k in ander && ander[k] !== juist.assen[k])
}

export function sjabloonOpgave(s: Sjabloon, set: ScenarioSet, rng: Rng): Opgave {
  const { tekst, verklappend } = vulIn(s, set, rng)
  const labels = labelsVan(set, s.vaardigheid)
  if (!labels[s.antwoord]) throw new Error(`${s.id}: antwoord ${s.antwoord} staat niet in @antwoorden.${s.vaardigheid}`)
  const mag = (k: string) => k !== s.antwoord && !!labels[k] && !s.nietAlsAfleider.includes(k)
  const verwar = schud(s.verwarring.filter(mag), rng)
  const rest = schud(Object.keys(labels).filter((k) => mag(k) && !verwar.includes(k)), rng)
  const afleiders = [...verwar, ...rest].slice(0, 3)
  if (afleiders.length < 3) throw new Error(`${s.id}: minder dan 4 antwoordlabels voor ${s.vaardigheid}`)
  const uitlegVan = (k: string) => {
    const t = set.sjablonen.find((x) => x.antwoord === k)?.uitleg
    return t ? `Typisch voor ${labels[k].toLowerCase()}: ${t.split(/(?<=\.)\s/)[0]}` : `Dit is ${labels[k].toLowerCase()}, maar de aanwijzingen passen daar niet bij.`
  }
  const opties: Optie[] = [{ tekst: labels[s.antwoord], juist: true, sleutel: s.antwoord, waarom: `Juist. ${s.uitleg}` }, ...afleiders.map((k) => ({ tekst: labels[k], sleutel: k, waarom: uitlegVan(k) }))]
  const tags = s.tags.filter(isTag) as Tag[]
  const vaardigheid = s.vaardigheid === 'screening-bias' ? 'bias' : s.vaardigheid === 'rothman' ? 'hill' : s.vaardigheid
  const [hoofdstuk, kop] = kopUitBron(s.bron)
  return {
    vraag: `${tekst}\n\n${(s.vraag as string | undefined) ?? VRAAGZIN[s.vaardigheid]}`,
    opties,
    uitleg: s.uitleg + (s.valkuil ? `\nValkuil: ${s.valkuil}.` : ''),
    herken: { sjabloon: s.id, tekst, verklappend, assen: s.assen, antwoord: s.antwoord, verwarring: s.verwarring, valkuil: s.valkuil, contrast: s.contrast },
    hoofdstuk,
    kop,
    bron: s.bron,
    tags: tags.length ? (tags as [Tag, ...Tag[]]) : (['design-keuze'] as Tag[]),
    vaardigheid,
    teControleren: s.teControleren,
  }
}

/** "H4 › De retrospectieve cohort; …" → [4, "De retrospectieve cohort"] */
export function kopUitBron(bron: string): [number, string] {
  const m = /H(\d)\s*›\s*([^;]+)/.exec(bron)
  return m ? [Number(m[1]), m[2].trim()] : [0, '']
}

/** Controle per sjabloon (test en validatie): over veel invullingen zijn alle slots gevuld, staan de verklappende
 *  fragmenten letterlijk in de tekst en zijn er 4 verschillende opties met precies één juiste. */
export function controleerSjabloon(s: Sjabloon, set: ScenarioSet, rng: Rng, n = 40): string[] {
  const fouten: string[] = []
  const labels = labelsVan(set, s.vaardigheid)
  if (!labels[s.antwoord]) fouten.push(`${s.id}: antwoord "${s.antwoord}" staat niet in @antwoorden`)
  for (const v of s.verwarring) if (!labels[v]) fouten.push(`${s.id}: verwarring "${v}" staat niet in @antwoorden`)
  if (s.contrast && !set.sjablonen.some((x) => x.id === s.contrast)) fouten.push(`${s.id}: contrast ${s.contrast} bestaat niet`)
  if (fouten.length) return fouten
  for (let i = 0; i < n; i++) {
    let o: Opgave
    try {
      o = sjabloonOpgave(s, set, rng)
    } catch (e) {
      return [(e as Error).message]
    }
    const t = o.herken!.tekst
    const rest = /\{[^{}]+\}/.exec(t)
    if (rest) return [`${s.id}: niet ingevuld: ${rest[0]}`]
    for (const f of o.herken!.verklappend) if (!t.includes(f)) return [`${s.id}: verklappend "${f}" staat niet letterlijk in de tekst`]
    if (new Set(o.opties.map((x) => x.tekst)).size !== 4) return [`${s.id}: opties niet verschillend`]
    if (o.opties.filter((x) => x.juist).length !== 1) return [`${s.id}: niet precies één juist antwoord`]
  }
  return []
}

// ---------------------------------------------------------------- moeilijke modus: zelf de doorslaggevende woorden aanklikken
export type Woord = { tekst: string; van: number; tot: number }
/** Woorden om aan te klikken; getallen als "2.000", "1,5" of "30%" blijven heel. */
export const woorden = (t: string): Woord[] => [...t.matchAll(/[\p{L}\p{N}'’-]+(?:[.,]\p{N}+)*%?/gu)].map((m) => ({ tekst: m[0], van: m.index!, tot: m.index! + m[0].length }))

/** Tekenbereiken van de verklappende fragmenten in de tekst. */
export const bereiken = (t: string, fragmenten: string[]): [number, number][] =>
  fragmenten.flatMap((f) => {
    const i = t.indexOf(f)
    return i < 0 || !f ? [] : [[i, i + f.length] as [number, number]]
  })

/** Hoeveel fragmenten raak je met de aangeklikte woorden, en hoeveel aangeklikte woorden liggen ernaast? */
export function beoordeelKliks(t: string, fragmenten: string[], gekozen: Woord[]) {
  const b = bereiken(t, fragmenten)
  const raak = (w: Woord) => b.some(([v, e]) => w.van < e && w.tot > v)
  const geraakt = b.filter(([v, e]) => gekozen.some((w) => w.van < e && w.tot > v)).length
  return { geraakt, totaal: b.length, ernaast: gekozen.filter((w) => !raak(w)).length }
}
