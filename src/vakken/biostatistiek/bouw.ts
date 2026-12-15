// Van een opgave (generator, bankvraag, misvatting) naar het gedeelde `Vraag`-formaat.
import { shuffle, type Rng, type Vraag } from '../../lib/questions'
import type { Concept } from './concepten'
import { kort, sectieTitel, sectieVoor } from './inhoud'
import type { Kaart } from './schema'
import { SOORT_LABEL, type Opgave, type Tabel } from './types'

export type Kop = {
  kaartId: string
  hoofdstuk: number
  concept: Concept
  label: string
  sectie: string
  bron: string
  /** "welke techniek?": het hoofdstuk zou het antwoord verklappen */
  verberg?: boolean
}

export const ONZEKER_LABEL = 'reconstructie onzeker: studenten waren het oneens'

/** Markdown-tabellen in een stam uit de bank worden echte tabellen; de rest van de tekst blijft staan. */
export function splitsTabellen(stam: string): { tekst: string; tabellen: Tabel[] } {
  const tekst: string[] = []
  const tabellen: Tabel[] = []
  let rijen: string[][] = []
  const sluit = () => {
    if (rijen.length) tabellen.push({ titel: '', kop: rijen[0], rijen: rijen.slice(1) })
    rijen = []
  }
  for (const regel of stam.split('\n')) {
    const r = regel.trim()
    if (r.startsWith('|') && r.endsWith('|')) {
      if (!/^\|[\s:|-]+\|$/.test(r)) rijen.push(r.slice(1, -1).split('|').map((c) => c.trim()))
    } else {
      sluit()
      tekst.push(regel)
    }
  }
  sluit()
  return { tekst: tekst.join('\n').replace(/\n{2,}/g, '\n').trim(), tabellen }
}

const lesBron = (hoofdstuk: number, sectie: string) => `Samenvatting H${hoofdstuk}, “${sectieTitel(sectie)}”`

export function naarVraag(o: Opgave, kop: Kop, rng: Rng): Vraag {
  const [hoofdstuk, sectie] = o.les ? [o.les[0], sectieVoor(o.les[0], o.les[1])] : [kop.hoofdstuk, kop.sectie]
  const lijst = (o.vast ? o.opties : shuffle(o.opties, rng)).map((x, i) => ({ ...x, id: `o${i}` }))
  const juist = lijst.filter((x) => x.juist)
  return {
    kaartId: kop.kaartId,
    type: 'biostat',
    vorm: 'mc',
    hoofdstuk: `BS${hoofdstuk}`,
    prof: 'Molenberghs',
    soort: kop.concept,
    typeLabel: kop.label,
    hoofdstukLabel: kop.verberg ? 'Gemengd' : kort(`BS${hoofdstuk}`),
    prompt: o.vraag,
    sub: o.sub,
    bsVisual: o.visual,
    bsFormule: o.formule,
    opties: lijst.map(({ id, tekst }) => ({ id, tekst })),
    juisteIds: juist.map((x) => x.id),
    antwoordTekst: juist.map((x) => x.tekst).join(' / '),
    uitleg: o.uitleg.join('\n'),
    hints: Object.fromEntries(lijst.filter((x) => !x.juist && x.waarom).map((x) => [x.id, x.waarom!])),
    misvattingen: Object.fromEntries(lijst.filter((x) => !x.juist && x.mis).map((x) => [x.id, x.mis!])),
    toonAlleHints: true,
    lees: { sectie, basis: '/biostat' },
    bron: `${kop.bron ? `${kop.bron} · ` : ''}${lesBron(hoofdstuk, sectie)}`,
  }
}

/** Dezelfde opgave als beslisboomtabel: drie assen en de techniek, elk apart nagekeken. */
export function naarBoomVraag(o: Opgave, kop: Kop, rng: Rng): Vraag {
  const basis = naarVraag(o, kop, rng)
  return {
    ...basis,
    vorm: 'matrix',
    opties: undefined,
    juisteIds: undefined,
    hints: undefined,
    misvattingen: undefined,
    toonAlleHints: false,
    matrix: o.assen!.map((a) => ({ label: a.label, opties: a.opties, juist: a.juist, uitleg: a.uitleg })),
    antwoordTekst: o.assen!.map((a) => `${a.label}: ${a.juist}`).join('\n'),
  }
}

/** Opties als "alle bovenstaande" verwijzen naar de andere opties: die horen onderaan. */
const ONDERAAN = /^(alle|geen)\b.*\b(bovenstaande|hierboven|voorgaande|van deze|van de drie|antwoorden|uitspraken)\b|^beide (bovenstaande|antwoorden|uitspraken)/i

export function bankVraag(v: Kaart, rng: Rng, casus?: { titel: string; tekst: string }): Vraag {
  const rij = v.opties.map((tekst, i) => ({ tekst, waarom: v.waaromFout[i], juist: i === v.antwoord }))
  const geschud = shuffle(rij, rng)
  const geordend = [...geschud.filter((x) => !ONDERAAN.test(x.tekst)), ...rij.filter((x) => ONDERAAN.test(x.tekst))]
  const sectie = sectieVoor(v.hoofdstuk, v.sectie)
  const { tekst, tabellen } = splitsTabellen(v.stam)
  const q = naarVraag(
    {
      vraag: tekst,
      visual: tabellen.length ? { tabellen } : undefined,
      sub: casus ? `${casus.titel}\n${casus.tekst}` : undefined,
      opties: geordend,
      vast: true,
      uitleg: [v.uitleg, ...(v.onzeker ? [`Waarom onzeker: ${v.bijOnzeker}`] : [])],
    },
    {
      kaartId: bankKaartId(v.id),
      hoofdstuk: v.hoofdstuk,
      concept: v.concept[0],
      // geen conceptnaam: die zou het antwoord kunnen verklappen
      label: v.onzeker ? ONZEKER_LABEL : v.negatief ? 'Welke is NIET juist?' : casus ? 'Casus' : SOORT_LABEL[v.type],
      verberg: v.type === 'beslis',
      sectie,
      bron: `${v.bron} · antwoord beredeneerd, geen officiële oplossing`,
    },
    rng,
  )
  return { ...q, teControleren: v.teControleren ? 'Dit antwoord volgt niet volledig uit de samenvatting: kijk het na.' : undefined }
}

export const bankKaartId = (id: string) => `bs:${id.replace(/^bs-/, '')}`
