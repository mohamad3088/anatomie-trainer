// Alle biochemiekaarten: stabiele id's ("bc:…") en een functie die er een concrete vraag van maakt.

import { shuffle, type KaartSpec, type MaakOpties, type Rng, type Vraag } from '../../lib/questions'
import examenJson from './inhoud/examenvragen.json'
import { PADEN, type Pad, type Stap } from './data/paden'
import { NETWERKEN } from './data/regeling'
import { bereken, pijlTeken } from './netwerk'
import { REKEN_GENERATOREN } from './reken'
import { SEQUENTIE_GENERATOREN } from './sequenties'
import { GRAFIEK_GENERATOREN } from './grafieken'
import { EXPERIMENT_GENERATOREN } from './experimenten'
import { STELLINGEN, hash, onwaar, waar, type Stelling } from './stellingen'
import { BEGRIPPEN, LEERHOOFDSTUKKEN, bcCode, besteZin, bronVan, hoofdstukVanSectie, plat, SECTIES } from './inhoud'
import type { Generator, GenOptie, Vaardigheid } from './types'

export type KaartSoort = 'examen' | 'stelling' | 'begrip' | 'callout' | 'pad' | 'netwerk' | 'generator'

export type ExamenVraag = {
  id: string
  sessie: string
  nr: number
  sectie: string
  vaardigheid: Vaardigheid
  tekst: string
  opties: string[]
  juist: number[]
  uitleg: string
  teControleren?: string
  onbruikbaar?: boolean
}

export const EXAMENVRAGEN = examenJson as unknown as ExamenVraag[]
export const BRUIKBARE_EXAMENVRAGEN = EXAMENVRAGEN.filter((v) => !v.onbruikbaar)
export const GENERATOREN: Generator[] = [...REKEN_GENERATOREN, ...SEQUENTIE_GENERATOREN, ...GRAFIEK_GENERATOREN, ...EXPERIMENT_GENERATOREN]

export type BioSpec = KaartSpec & { sectie: string; kaartSoort: KaartSoort }

type Basis = Pick<Vraag, 'vorm' | 'prompt' | 'antwoordTekst'> & Partial<Vraag> & { zoek?: string }
type Maker = (rng: Rng, opt: MaakOpties) => Basis

const SPECS: BioSpec[] = []
const MAKERS = new Map<string, Maker>()

function kaart(id: string, sectie: string, kaartSoort: KaartSoort, soort: Vaardigheid, maak: Maker, fsrs = true) {
  if (MAKERS.has(id)) return
  MAKERS.set(id, maak)
  SPECS.push({ id, type: 'bio', hoofdstuk: bcCode(hoofdstukVanSectie(sectie)), prof: 'Biochemie', soort, fsrs, sectie, kaartSoort })
}

// ---------- hulp ----------
const mc = (opties: GenOptie[], rng: Rng, volgorde = true) => {
  const lijst = (volgorde ? shuffle(opties, rng) : opties).map((o, i) => ({ ...o, id: `o${i}` }))
  const juist = lijst.filter((o) => o.juist)
  const hints = Object.fromEntries(lijst.filter((o) => o.hint).map((o) => [o.id, o.hint!]))
  return {
    opties: lijst.map(({ id, tekst }) => ({ id, tekst })),
    juisteIds: juist.map((o) => o.id),
    antwoordTekst: juist.map((o) => o.tekst).join(' / '),
    hints,
  }
}

const trek = <T,>(rng: Rng, lijst: T[], n: number) => shuffle(lijst, rng).slice(0, n)

// ---------- echte examenvragen ----------
for (const v of BRUIKBARE_EXAMENVRAGEN) {
  kaart(`bc:ex:${v.id}`, v.sectie, 'examen', v.vaardigheid, () => {
    const gemeen = {
      typeLabel: `Examen ${v.sessie}`,
      uitleg: v.uitleg,
      teControleren: v.teControleren,
      zoek: `${v.tekst} ${v.juist.map((i) => v.opties[i]).join(' ')} ${v.uitleg}`,
      bron: `Examenreconstructie ${v.sessie}, vraag ${v.nr} · uitgewerkt met ${bronVan(v.sectie)}`,
    }
    if (!v.opties.length || !v.juist.length) return { ...gemeen, vorm: 'kaart', prompt: v.tekst, antwoordTekst: v.uitleg, uitleg: undefined }
    // de volgorde blijft die van het examen (opties verwijzen soms naar elkaar)
    const m = mc(v.opties.map((tekst, i) => ({ tekst, juist: v.juist.includes(i) })), Math.random, false)
    return { ...gemeen, vorm: 'mc', prompt: v.tekst, ...m }
  })
}

// ---------- stellingen ----------
const perHoofdstuk = new Map<string, Stelling[]>()
for (const s of STELLINGEN) {
  const h = hoofdstukVanSectie(s.sectie)
  perHoofdstuk.set(h, [...(perHoofdstuk.get(h) ?? []), s])
}

/** Andere stellingen uit dezelfde sectie eerst, dan uit hetzelfde hoofdstuk. */
function buren(s: Stelling, n: number, rng: Rng): Stelling[] {
  const h = perHoofdstuk.get(hoofdstukVanSectie(s.sectie))!.filter((x) => x.sleutel !== s.sleutel && waar(x) !== waar(s))
  const zelfde = shuffle(h.filter((x) => x.sectie === s.sectie), rng)
  const ander = shuffle(h.filter((x) => x.sectie !== s.sectie), rng)
  return [...zelfde, ...ander].slice(0, n)
}

for (const s of STELLINGEN) {
  const soort: Vaardigheid = s.tag === 'regeling' ? 'regulatie' : 'feiten'
  kaart(`bc:st:${s.sectie}:${s.sleutel}`, s.sectie, 'stelling', soort, (rng, opt) => {
    const kanInvul = s.vakken.some((v) => v.length >= 3)
    const vormen = ['niet', 'niet', 'klopt', 'stellingen', ...(kanInvul ? ['invul'] : [])] as const
    const vorm = opt.bioVorm && (opt.bioVorm !== 'invul' || kanInvul) ? opt.bioVorm : vormen[Math.floor(rng() * vormen.length)]
    const gemeen = { zoek: waar(s), bron: bronVan(s.sectie) }
    const tag = (ids: Record<string, string>) => (Object.keys(ids).length ? ids : undefined)

    if (vorm === 'invul') {
      const vak = s.vakken.findIndex((v) => v.length >= 3)
      const gat = s.delen.reduce((t, deel, i) => t + deel + (i < s.vakken.length ? (i === vak ? '_____' : s.vakken[i][0]) : ''), '')
      const m = mc(s.vakken[vak].map((tekst, i) => ({ tekst, juist: i === 0 })), rng)
      const mis = Object.fromEntries(m.opties.filter((o) => s.tag && !m.juisteIds.includes(o.id)).map((o) => [o.id, s.tag!]))
      return { ...gemeen, ...m, vorm: 'mc', typeLabel: 'Vul aan', prompt: gat.charAt(0).toUpperCase() + gat.slice(1), uitleg: waar(s), misvattingen: tag(mis) }
    }

    if (vorm === 'stellingen') {
      const t = buren(s, 1, rng)[0] ?? s
      const paar = shuffle([s, t], rng)
      const juist = paar.map(() => rng() < 0.5)
      const teksten = paar.map((x, i) => (juist[i] ? waar(x) : onwaar(x, rng).tekst))
      const keuzes = [
        [true, true],
        [true, false],
        [false, true],
        [false, false],
      ]
      const label = (k: boolean[]) => (k[0] && k[1] ? 'I en II zijn juist' : !k[0] && !k[1] ? 'I en II zijn fout' : k[0] ? 'I is juist, II is fout' : 'I is fout, II is juist')
      const m = mc(keuzes.map((k) => ({ tekst: label(k), juist: k[0] === juist[0] && k[1] === juist[1] })), rng, false)
      return {
        ...gemeen,
        ...m,
        vorm: 'mc',
        typeLabel: 'Twee stellingen',
        prompt: 'Beoordeel de twee stellingen.',
        sub: `I. ${teksten[0]}\nII. ${teksten[1]}`,
        uitleg: paar.map((x, i) => `${i ? 'II' : 'I'} is ${juist[i] ? 'juist' : `fout. Juist is: ${waar(x)}`}`).join('\n'),
      }
    }

    if (vorm === 'klopt') {
      const fout = buren(s, 3, rng).map((x) => ({ tekst: onwaar(x, rng).tekst, hint: `Juist is: ${waar(x)}`, tag: x.tag }))
      const m = mc([{ tekst: waar(s), juist: true }, ...fout], rng)
      const mis = Object.fromEntries(m.opties.flatMap((o) => fout.filter((f) => f.tag && f.tekst === o.tekst).map((f) => [o.id, f.tag!])))
      return { ...gemeen, ...m, vorm: 'mc', typeLabel: 'Welke klopt?', prompt: 'Welke uitspraak is juist?', misvattingen: tag(mis) }
    }

    const doel = onwaar(s, rng)
    const goed = buren(s, 3, rng).map((x) => ({ tekst: waar(x), hint: 'Deze uitspraak klopt wel.' }))
    const m = mc([{ tekst: doel.tekst, juist: true }, ...goed], rng)
    const mis = Object.fromEntries(m.opties.filter((o) => s.tag && !m.juisteIds.includes(o.id)).map((o) => [o.id, s.tag!]))
    return { ...gemeen, ...m, vorm: 'mc', typeLabel: 'Welke klopt NIET?', prompt: 'Welke uitspraak is NIET juist?', uitleg: `Juist is: ${waar(s)}`, misvattingen: tag(mis) }
  })
}

// ---------- begrippen ----------
for (const b of BEGRIPPEN) {
  kaart(`bc:begrip:${b.sectie}:${hash(b.term)}`, b.sectie, 'begrip', 'feiten', (rng) => {
    const h = hoofdstukVanSectie(b.sectie)
    const laag = b.zin.toLowerCase()
    const kandidaten = BEGRIPPEN.filter((x) => x !== b && hoofdstukVanSectie(x.sectie) === h && !laag.includes(x.term.toLowerCase()))
    const dicht = shuffle(kandidaten.filter((x) => x.sectie === b.sectie), rng)
    const ver = shuffle(kandidaten.filter((x) => x.sectie !== b.sectie), rng)
    const fout = [...dicht, ...ver].slice(0, 3).map((x) => ({ tekst: x.term }))
    const m = mc([{ tekst: b.term, juist: true }, ...fout], rng)
    const i = laag.indexOf(b.term.toLowerCase())
    const gat = i < 0 ? b.zin : b.zin.slice(0, i) + '_____' + b.zin.slice(i + b.term.length)
    return { ...m, vorm: 'mc', typeLabel: 'Begrip', prompt: 'Welk begrip ontbreekt?', sub: gat, uitleg: b.zin, zoek: b.zin, bron: bronVan(b.sectie) }
  }, false)
}

// ---------- concept checks en ezelsbruggetjes ----------
for (const h of LEERHOOFDSTUKKEN)
  for (const s of h.secties)
    for (const b of s.blokken) {
      if (b.t !== 'callout') continue
      const tekst = plat(b.tekst).trim()
      const gemeen = { vorm: 'kaart' as const, bron: bronVan(s.id), zoek: tekst }
      if (b.soort === 'conceptcheck' || b.soort === 'proefexamen') {
        const schoon = tekst.replace(/^\((concept check|proefexamen)\)\s*/i, '')
        const i = schoon.indexOf('?')
        if (i < 15 || i > schoon.length - 10) continue
        kaart(`bc:check:${s.id}:${hash(schoon)}`, s.id, 'callout', 'experimenten', () => ({
          ...gemeen,
          typeLabel: b.soort === 'proefexamen' ? 'Proefexamen' : 'Concept check',
          prompt: schoon.slice(0, i + 1),
          antwoordTekst: schoon.slice(i + 1).trim(),
        }))
      } else if (b.soort === 'ezelsbruggetje') {
        const schoon = tekst.replace(/^!!\s*Ezelsbruggetje[^:]*:\s*/i, '')
        kaart(`bc:ezel:${s.id}:${hash(schoon)}`, s.id, 'callout', 'feiten', () => ({
          ...gemeen,
          typeLabel: 'Ezelsbruggetje',
          prompt: `Welk ezelsbruggetje hoort bij “${s.titel}” (${h.id}), en wat betekent het?`,
          antwoordTekst: schoon,
        }))
      }
    }

// ---------- metabole paden ----------
const ALLE_STAPPEN = PADEN.flatMap((p) => p.stappen)
const uniek = (l: string[]) => [...new Set(l)]

const afleiders = (rng: Rng, pad: Pad, juist: string, veld: (s: Stap) => string[], n = 3) => {
  const dicht = shuffle(uniek(pad.stappen.flatMap(veld)).filter((x) => x !== juist), rng)
  const ver = shuffle(uniek(ALLE_STAPPEN.flatMap(veld)).filter((x) => x !== juist && !dicht.includes(x)), rng)
  return [...dicht, ...ver].slice(0, n).map((tekst) => ({ tekst }))
}

const beschrijf = (s: Stap) => `${s.van} → ${s.naar} (${s.enzym}: ${s.type})${s.info ? `. ${s.info}` : ''}`

for (const p of PADEN) {
  const bron = bronVan(p.sectie)
  const naam = p.naam.toLowerCase()
  if (p.id !== 'etc' && p.id !== 'beta') {
    p.stappen.forEach((s, i) => {
      kaart(`bc:pad:${p.id}:enzym:${i}`, p.sectie, 'pad', 'paden', (rng) => ({
        ...mc([{ tekst: s.enzym, juist: true }, ...afleiders(rng, p, s.enzym, (x) => [x.enzym])], rng),
        vorm: 'mc',
        typeLabel: p.naam,
        prompt: `Welk enzym katalyseert in de ${naam}: ${s.van} → ${s.naar}?`,
        uitleg: beschrijf(s),
        zoek: beschrijf(s),
        bron,
      }))
      kaart(`bc:pad:${p.id}:product:${i}`, p.sectie, 'pad', 'paden', (rng) => ({
        ...mc([{ tekst: s.naar, juist: true }, ...afleiders(rng, p, s.naar, (x) => [x.naar, x.van].filter((m) => m !== s.van))], rng),
        vorm: 'mc',
        typeLabel: p.naam,
        prompt: `${naam.charAt(0).toUpperCase() + naam.slice(1)}: wat ontstaat uit ${s.van} door ${s.enzym}?`,
        uitleg: beschrijf(s),
        zoek: beschrijf(s),
        bron,
      }))
    })
  }

  if (p.volgorde) {
    kaart(`bc:pad:${p.id}:volgorde`, p.sectie, 'pad', 'paden', (rng) => {
      const keten = uniek([p.stappen[0].van, ...p.stappen.map((s) => s.naar)])
      const lengte = Math.min(5, keten.length)
      const start = Math.floor(rng() * (keten.length - lengte + 1))
      const juist = keten.slice(start, start + lengte)
      let items = shuffle(juist, rng)
      if (items.join() === juist.join()) items = [...items].reverse()
      return { vorm: 'volgorde', typeLabel: p.naam, prompt: `Zet deze stoffen uit de ${naam} in de juiste volgorde.`, items, juisteVolgorde: juist, antwoordTekst: juist.join(' → '), bron, zoek: juist.join(' ') }
    })
    kaart(`bc:pad:${p.id}:invul`, p.sectie, 'pad', 'paden', (rng) => {
      const enzymen = uniek(p.stappen.map((s) => s.enzym))
      const stoffen = uniek(p.stappen.map((s) => s.naar))
      const rijen = trek(rng, p.stappen.map((_, i) => i), Math.min(5, p.stappen.length))
        .sort((a, b) => a - b)
        .map((i) => {
          const s = p.stappen[i]
          const vraagEnzym = rng() < 0.55
          const juist = vraagEnzym ? s.enzym : s.naar
          const pool = vraagEnzym ? enzymen : stoffen
          return {
            label: vraagEnzym ? `Stap ${i + 1}: ${s.van} → ${s.naar}, enzym?` : `Stap ${i + 1}: ${s.van} → ? (${s.enzym})`,
            opties: shuffle([juist, ...trek(rng, pool.filter((x) => x !== juist), 3)], rng),
            juist,
            uitleg: beschrijf(s),
          }
        })
      return { vorm: 'matrix', typeLabel: 'Padkaart invullen', prompt: `Vul de ontbrekende plaatsen in de ${naam} in.`, matrix: rijen, antwoordTekst: rijen.map((r) => r.juist).join(' · '), bron }
    })
  }

  const multi = (sleutel: string, vraag: string, test: (s: Stap) => boolean) => {
    const juist = uniek(p.stappen.filter(test).map((s) => s.enzym))
    const fout = uniek(p.stappen.map((s) => s.enzym)).filter((e) => !juist.includes(e))
    if (!juist.length || fout.length < 2) return
    kaart(`bc:pad:${p.id}:${sleutel}`, p.sectie, 'pad', 'paden', (rng) => {
      const m = mc([...juist.map((tekst) => ({ tekst, juist: true })), ...trek(rng, fout, Math.max(3, 6 - juist.length)).map((tekst) => ({ tekst }))], rng)
      return { ...m, vorm: 'multi', typeLabel: p.naam, prompt: vraag, antwoordTekst: juist.join(', '), bron, zoek: juist.join(' ') }
    })
  }
  if (p.stappen.length > 3 && p.id !== 'etc' && p.id !== 'beta') {
    if (p.id === 'glycolyse' || p.id === 'gluconeogenese') multi('onomkeerbaar', `Duid alle onomkeerbare stappen van de ${naam} aan.`, (s) => !!s.onomkeerbaar)
    if (p.id !== 'gluconeogenese') {
      multi('nadh', `In welke stappen van de ${naam} ontstaat NADH?`, (s) => (s.nadh ?? 0) > 0)
      multi('sfn', `Welke enzymen van de ${naam} doen substraatniveaufosforylering?`, (s) => !!s.sfn)
      multi('co2', `In welke stappen van de ${naam} komt CO₂ vrij?`, (s) => (s.co2 ?? 0) > 0)
    }
  }
}

const KLASSEN = ['oxidoreductase', 'transferase', 'hydrolase', 'lyase', 'isomerase', 'ligase', 'translocase']
for (const [enzym, s] of new Map(ALLE_STAPPEN.filter((s) => s.klasse).map((s) => [s.enzym, s]))) {
  const p = PADEN.find((x) => x.stappen.includes(s))!
  kaart(`bc:klasse:${hash(enzym)}`, p.sectie, 'pad', 'paden', (rng) => ({
    ...mc([{ tekst: s.klasse!, juist: true }, ...trek(rng, KLASSEN.filter((k) => k !== s.klasse), 3).map((tekst) => ({ tekst }))], rng),
    vorm: 'mc',
    typeLabel: 'Enzymklasse',
    prompt: `Tot welke enzymklasse behoort ${enzym}?`,
    uitleg: beschrijf(s),
    zoek: `${enzym} ${s.klasse}`,
    bron: bronVan('h6-s7'),
  }))
}

PADEN.find((p) => p.id === 'etc')!.stappen.forEach((s, i) => {
  kaart(`bc:pad:etc:protonen:${i}`, 'h10-s8', 'pad', 'paden', (rng) => ({
    ...mc([0, 2, 4, 6].map((n) => ({ tekst: `${n} H⁺`, juist: n === s.protonen })), rng, false),
    vorm: 'mc',
    typeLabel: 'Elektronentransport',
    prompt: `Hoeveel protonen pompt ${s.enzym} per elektronenpaar?`,
    uitleg: `4-0-4-2 voor complex I, II, III en IV.`,
    zoek: s.enzym,
    bron: bronVan('h10-s8'),
  }))
})

// ---------- oorzaak-gevolg ----------
const KEUZES = ['stijgt ↑', 'daalt ↓', 'blijft gelijk =']
for (const net of NETWERKEN) {
  kaart(`bc:net:${net.id}`, net.sectie, 'netwerk', 'regulatie', (rng) => {
    const omgekeerd = !!net.omkeerbaar && rng() < 0.5
    const gevolgen = bereken(net, omgekeerd).slice(0, 8)
    const rijen = gevolgen.map((g) => ({
      label: g.knoop,
      opties: KEUZES,
      juist: g.richting > 0 ? KEUZES[0] : KEUZES[1],
      uitleg: `${g.van} → ${g.knoop} ${pijlTeken(g.richting)}: ${g.waarom}`,
    }))
    return {
      vorm: 'matrix',
      typeLabel: net.titel,
      prompt: omgekeerd ? net.omgekeerdeSituatie! : net.situatie,
      sub: 'Geef voor elke schakel de richting.',
      matrix: rijen,
      antwoordTekst: gevolgen.map((g) => `${g.knoop} ${pijlTeken(g.richting)}`).join(' → '),
      zoek: rijen.map((r) => r.uitleg).join(' '),
      bron: bronVan(net.sectie),
    }
  })
}

// ---------- rekenen, sequenties, grafieken, experimenten ----------
for (const g of GENERATOREN) {
  kaart(`bc:gen:${g.id}`, g.sectie, 'generator', g.vaardigheid, (rng) => {
    const v = g.maak(rng)
    const m = mc(v.opties, rng)
    return { ...m, vorm: 'mc', typeLabel: g.titel, prompt: v.vraag, sub: v.sub, uitleg: v.uitleg, visual: v.visual, zoek: `${v.vraag} ${v.uitleg}`, bron: bronVan(g.sectie) }
  })
}

// ---------- publiek ----------
export const BIO_SPECS: readonly BioSpec[] = SPECS
export const SPEC_BY_ID = new Map(SPECS.map((s) => [s.id, s]))

export function maakBioVraag(spec: KaartSpec, opt: MaakOpties = {}): Vraag | null {
  const maak = MAKERS.get(spec.id)
  const info = SPEC_BY_ID.get(spec.id)
  if (!maak || !info) return null
  const { zoek, ...v } = maak(opt.rng ?? Math.random, opt)
  const sectie = SECTIES.has(info.sectie) ? info.sectie : undefined
  return {
    kaartId: spec.id,
    type: 'bio',
    hoofdstuk: spec.hoofdstuk,
    hoofdstukLabel: hoofdstukVanSectie(info.sectie),
    prof: spec.prof,
    soort: spec.soort,
    bron: bronVan(info.sectie),
    lees: sectie ? { sectie, zin: zoek ? besteZin(sectie, zoek) : undefined } : undefined,
    ...v,
  }
}
