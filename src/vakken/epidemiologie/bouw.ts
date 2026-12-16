// Van de vragenbank (data/bank.json, geschreven door scripts/epi/import.mjs) naar opgaven.
import type { Rng } from '../../lib/questions'
import { isSpiegel } from '../biostatistiek/misvattingen'
import { CONCEPTEN, TAGS, isTag, type Tag } from './concepten'
import { sectieBijKop } from './inhoud'
import ruw from './data/bank.json'
import { kies, neem, schud } from './gen/basis'
import type { ScenarioSet } from './gen/herken'
import type { Artikel, Bank, BankVraag, Koppel, Misvatting, OudVraag, StellingPool, Taart } from './schema'
import type { Opgave } from './types'

export const BANK = ruw as unknown as Bank
export const SCENARIO: ScenarioSet = { antwoorden: BANK.antwoorden, lijsten: BANK.lijsten, sjablonen: BANK.sjablonen }

/** De gekende concepttags; een onbekende tag valt terug op het concept van dezelfde kop (of het eerste van het hoofdstuk). */
export const tagsVan = (t: string[], hoofdstuk?: number, kop?: string): [Tag, ...Tag[]] => {
  const goed = t.filter(isTag)
  if (goed.length) return goed as [Tag, ...Tag[]]
  const sectie = hoofdstuk !== undefined && kop ? sectieBijKop(hoofdstuk, kop) : null
  const zelfde = TAGS.find((x) => sectie && sectieBijKop(CONCEPTEN[x].hoofdstuk, CONCEPTEN[x].kop) === sectie)
  return [zelfde ?? TAGS.find((x) => CONCEPTEN[x].hoofdstuk === hoofdstuk) ?? 'definitie-epi']
}

/** Een meerkeuzevraag uit de bank (ook oude examenvragen en artikelvragen). */
export function bankOpgave(v: BankVraag | OudVraag, extra: Partial<Opgave> = {}): Opgave {
  const juist = v.juist
  const hk = v as { verklappend?: string[]; verwarring?: string[] }
  return {
    vraag: v.vraag,
    opties: v.opties.map((tekst, i) => ({ tekst, juist: juist !== null && i === juist, waarom: v.waarom[i] })),
    uitleg: juist !== null ? (v.waarom[juist] ?? '') : 'Het antwoord is onzeker: lees de uitleg bij elke optie.',
    hoofdstuk: v.hoofdstuk,
    kop: v.kop,
    bron: v.bron,
    tags: tagsVan(v.tags, v.hoofdstuk, v.kop),
    vaardigheid: v.vaardigheid,
    letop: 'letop' in v ? (v.letop as string | undefined) : undefined,
    teControleren: 'teControleren' in v ? (v.teControleren as boolean | undefined) : undefined,
    herken: hk.verklappend?.length ? { sjabloon: v.id, tekst: v.vraag, verklappend: hk.verklappend, assen: {}, antwoord: '', verwarring: hk.verwarring ?? [] } : undefined,
    ...extra,
  }
}

export const oudOpgave = (v: OudVraag): Opgave => {
  const o = bankOpgave(v, { klassieker: v.klassieker, onzeker: v.onzeker || v.juist === null ? v.onzekerReden || 'antwoord onzeker' : undefined })
  const noot = (v as { noot?: string }).noot
  return noot ? { ...o, uitleg: `${o.uitleg}\n\nNoot: ${noot}` } : o
}

/** Een vaste vraag bij een eigen taartmodel (TAART_H3.json). */
export const taartOpgave = (t: Taart, q: Taart['vragen'][number]): Opgave => ({
  vraag: `${t.titel}${t.ziekte ? ` (${t.ziekte})` : ''}. De taarten tonen alle voldoende oorzaken.\n\n${q.vraag}`,
  opties: q.opties.map((tekst, i) => ({ tekst, juist: i === q.juist, waarom: q.waarom[i] })),
  uitleg: [q.antwoord, t.uitleg].filter(Boolean).join('\n\n'),
  visual: { taarten: { taarten: t.taarten.map((x) => x.componenten) } },
  hoofdstuk: t.hoofdstuk,
  kop: t.kop,
  bron: t.bron,
  tags: tagsVan(t.tags, t.hoofdstuk, t.kop),
  vaardigheid: 'hill',
  teControleren: t.teControleren,
})

export const artikelOpgave = (a: Artikel, v: BankVraag): Opgave => bankOpgave(v, { artikel: a.id, vaardigheid: 'artikel', ...(a.teControleren || v.teControleren ? { teControleren: true } : {}) })

/** "Welke klopt?" of "welke klopt NIET?" uit een stellingenpool; nooit een juiste en een foute die elkaars spiegel zijn. */
export function stellingOpgave(p: StellingPool, rng: Rng, alle: StellingPool[] = BANK.stellingen): Opgave {
  // aanvullen uit verwante pools (zelfde tag, dan zelfde hoofdstuk); dan noemt de stam geen onderwerp meer
  const anderen = alle.filter((x) => x.id !== p.id)
  const verwant = [...schud(anderen.filter((x) => x.tags.some((t) => p.tags.includes(t))), rng), ...schud(anderen.filter((x) => x.hoofdstuk === p.hoofdstuk), rng)]
  let aangevuld = false
  const vul = <T,>(eigen: T[], extra: T[], ok: (x: T) => boolean): T[] => {
    const uit = neem(eigen.filter(ok), 3, rng)
    for (const x of extra)
      if (uit.length < 3 && ok(x) && !uit.includes(x)) {
        uit.push(x)
        aangevuld = true
      }
    return uit
  }
  const niet = p.juist.length >= 1 && p.fout.length >= 1 && rng() < 0.5
  let opties: Opgave['opties']
  if (niet) {
    const fout = kies(p.fout, rng)
    const juist = vul(p.juist, verwant.flatMap((x) => x.juist), (j) => !isSpiegel(j, fout.tekst) && j !== fout.tekst)
    if (juist.length < 3) throw new Error(`${p.id}: te weinig juiste stellingen die geen spiegel zijn`)
    opties = [{ tekst: fout.tekst, juist: true, waarom: `Juist, dit klopt niet: ${fout.waarom}` }, ...juist.map((j) => ({ tekst: j, waarom: 'Deze uitspraak klopt wel.' }))]
  } else {
    const j = kies(p.juist, rng)
    const fouten = vul(p.fout, verwant.flatMap((x) => x.fout), (f) => !isSpiegel(j, f.tekst) && f.tekst !== j)
    if (fouten.length < 3) throw new Error(`${p.id}: te weinig foute stellingen die geen spiegel zijn`)
    opties = [{ tekst: j, juist: true, waarom: 'Juist: deze uitspraak klopt.' }, ...fouten.map((f) => ({ tekst: f.tekst, waarom: f.waarom }))]
  }
  const over = aangevuld ? '' : ` over ${p.concept.toLowerCase()}`
  return {
    vraag: niet ? `Welke uitspraak${over} klopt **niet**?` : `Welke uitspraak${over} klopt?`,
    opties,
    uitleg: `Lees elk woord: absolute woorden ("altijd", "nooit", "bewijst") zijn meestal fout, maar niet altijd.`,
    hoofdstuk: p.hoofdstuk,
    kop: p.kop,
    bron: p.bron,
    tags: tagsVan(p.tags, p.hoofdstuk, p.kop),
    vaardigheid: 'begrip',
    teControleren: p.teControleren,
  }
}

/** Misvatting als meerkeuze: de juiste uitspraak tegenover drie misvattingen uit hetzelfde hoofdstuk (eerst zelfde tag). */
export function misvattingOpgave(m: Misvatting, alle: Misvatting[], rng: Rng): Opgave {
  const anderen = alle.filter((x) => x.id !== m.id && x.misvatting !== m.juist && !isSpiegel(m.juist, x.misvatting))
  const lagen = [anderen.filter((x) => x.tags.some((t) => m.tags.includes(t))), anderen.filter((x) => x.hoofdstuk === m.hoofdstuk), anderen]
  // de eigen misvatting alleen als ze geen spiegelbeeld van de juiste uitspraak is
  const gekozen: Misvatting[] = isSpiegel(m.juist, m.misvatting) ? [] : [m]
  for (const l of lagen) for (const x of schud(l, rng)) if (gekozen.length < 3 && !gekozen.includes(x)) gekozen.push(x)
  if (gekozen.length < 3) throw new Error(`${m.id}: te weinig misvattingen`)
  return {
    vraag: 'Welke uitspraak klopt?',
    opties: [{ tekst: m.juist, juist: true, waarom: `Juist. ${m.waarom}` }, ...gekozen.map((x) => ({ tekst: x.misvatting, waarom: `Misvatting: ${x.waarom}` }))],
    uitleg: m.waarom,
    hoofdstuk: m.hoofdstuk,
    kop: m.kop,
    bron: m.bron,
    tags: tagsVan(m.tags, m.hoofdstuk, m.kop),
    vaardigheid: 'begrip',
    letop: m.letop,
    teControleren: m.teControleren,
  }
}

/** Eén item van een koppeloefening als meerkeuze. */
export function koppelOpgave(k: Koppel, rng: Rng): Opgave {
  const item = kies(k.items, rng)
  const andere = neem(k.doelen.filter((d) => d !== item.doel), 3, rng)
  if (andere.length < 3) throw new Error(`${k.id}: minder dan 4 doelen`)
  const [hoofdstuk, kop] = [k.hoofdstuk, k.kop]
  return {
    vraag: `${k.titel}\n\n${item.tekst}`,
    opties: [{ tekst: item.doel, juist: true, waarom: `Juist. ${item.waarom}`, sleutel: item.doel }, ...andere.map((d) => ({ tekst: d, sleutel: d, waarom: k.items.find((x) => x.doel === d)?.waarom ?? 'Past hier niet.' }))],
    uitleg: item.waarom,
    hoofdstuk,
    kop,
    bron: item.bron ?? `H${hoofdstuk} › ${kop}`,
    tags: tagsVan((k.tags as string[] | undefined) ?? [], hoofdstuk, kop),
    vaardigheid: hoofdstuk === 3 ? 'hill' : hoofdstuk === 4 ? 'design' : 'begrip',
  }
}
