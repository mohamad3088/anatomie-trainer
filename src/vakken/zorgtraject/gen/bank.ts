// Trainers uit de vragenbank: medicatiebeleid-drill (MEDICATIE.json) en herkennen (HERKENNEN.json, ook beeldvragen).
// De waarheid komt uit de bank (met bron); hier wordt alleen gekozen en geschud.
import { BANK } from '../bank'
import { sectieBijKop } from '../inhoud'
import { BELEID_LABEL, type Beleid } from '../score'
import type { Herken, Medicatie } from '../schema'
import type { Generator, Kop, TrainerOpgave, TrainerStap } from '../types'
import { kies, keuzes, metHerkansing, neem, schud, vasteKeuzes, type Rng } from './basis'

/** Eerste "H<n> › kop" uit een bron die in de samenvatting bestaat. */
export function kopUitBron(bron: string | undefined): Kop | null {
  for (const m of (bron ?? '').matchAll(/H(\d+) › ([^;]+)/g)) {
    const k = { h: Number(m[1]), kop: m[2].trim() }
    if (sectieBijKop(k.h, k.kop)) return k
  }
  return null
}
const bronTekst = (k: Kop) => `H${k.h} › ${k.kop}`

// ---------------------------------------------------------------- medicatiebeleid
const MED: Medicatie[] = BANK.medicatie
const BELEIDEN = Object.keys(BELEID_LABEL) as Beleid[]
const standaardKop = kopUitBron(MED.map((m) => m.bron).find((b) => kopUitBron(b)))!

/** Werkverwijzingen (Z2, H1 …) uit een tekst halen: die horen in de bron, niet in de vraag. */
export const zonderWerknota = (t: string) =>
  t
    .replace(/\s*\([^)]*\b(Z2|H\d+)\b[^)]*\)/g, '')
    .split(/(?<=[.;])\s+/)
    .filter((z) => !/\b(Z2|H\d+)\b/.test(z))
    .join(' ')
    .replace(/[;.]\s*$/, '')
    .trim()
const metHoofdletter = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)
/** Kleine letter midden in een zin, behalve bij afkortingen (NOAC, ACE-…). */
const inZin = (t: string) => (/^[A-Z][a-zà-ÿ]/.test(t) ? t[0].toLowerCase() + t.slice(1) : t)

function medicatie(rng: Rng): TrainerOpgave {
  const m = kies(MED, rng)
  const k = kopUitBron(m.bron) ?? standaardKop
  const voorbeelden = (m as { voorbeelden?: string[] }).voorbeelden ?? []
  const naam = inZin(m.middel)
  const bv = voorbeelden.length ? (m.middel.includes('(') ? `, bv. ${voorbeelden.slice(0, 3).join(', ')}` : ` (bv. ${voorbeelden.slice(0, 3).join(', ')})`) : ''
  const label = BELEID_LABEL[m.standaard as Beleid]
  const dagen = m.dagen ? zonderWerknota(m.dagen) : ''
  const reden = zonderWerknota(m.reden) || m.reden
  const stappen: TrainerStap[] = [
    {
      vraag: `Wat doe je preoperatief met **${naam}**${bv}?`,
      opties: vasteKeuzes(BELEIDEN.map((b) => BELEID_LABEL[b]), label),
      uitleg: `**${label}**${dagen ? `: ${dagen}` : ''}. ${reden}`,
      bron: m.bron,
      kop: k,
      rodeDraad: 'Verantwoord je keuze met de voor- en nadelen bij deze patiënt (bloedingsrisico tegenover trombose- of ontregelingsrisico).',
    },
  ]
  // hoeveel dagen vooraf (examenvraag)
  if (dagen) {
    const andere = [...new Set(MED.filter((x) => x.id !== m.id && x.dagen).map((x) => zonderWerknota(x.dagen!)))].filter((d) => d && d !== dagen)
    stappen.push({ vraag: `Wanneer (hoeveel dagen vooraf)?`, opties: keuzes(dagen, schud(andere, rng), rng, 4, 2), uitleg: `${dagen}.`, bron: m.bron, kop: k })
  }
  // waarom
  const redenen = schud(MED.filter((x) => x.id !== m.id && x.standaard !== m.standaard).map((x) => zonderWerknota(x.reden) || x.reden), rng)
  stappen.push({ vraag: 'Waarom?', opties: keuzes(reden, redenen, rng, 4, 2), uitleg: reden, bron: m.bron, kop: k })
  if (m.uitzonderingen.length) {
    const u = kies(m.uitzonderingen, rng)
    // afleiders uit dezelfde klasse (bv. andere anticoagulantia), niet van een ander soort middel
    const zelfdeKlasse = MED.filter((x) => x.id !== m.id && x.klasse === m.klasse).flatMap((x) => x.uitzonderingen.map((y) => y.beleid))
    const eigen = m.uitzonderingen.filter((x) => x !== u).map((x) => x.beleid)
    stappen.push({
      vraag: `En bij deze uitzondering: **${u.situatie}**?`,
      opties: keuzes(u.beleid, [`Gewoon het standaardbeleid: ${label.toLowerCase()}`, ...schud([...eigen, ...zelfdeKlasse], rng)].filter((t) => t !== u.beleid), rng, 4, 2),
      uitleg: (u.reden && zonderWerknota(u.reden)) || u.beleid,
      bron: m.bron,
      kop: k,
    })
  }
  return { generator: 'zt:gen:medicatie', titel: 'Medicatiebeleid', casus: `Preoperatieve raadpleging: de patiënt neemt **${naam}**${m.klasse ? (naam.includes('(') ? `, groep ${m.klasse}` : ` (${m.klasse})`) : ''}.`, stappen, data: { middel: m.id } }
}

// ---------------------------------------------------------------- herkennen
const SETS: Herken[] = BANK.herkennen
/**
 * Figuren die het antwoord verklappen of tegenspreken (controle 17/12): de tekst op de figuur noemt de zones (foregut, midgut,
 * hindgut) of zegt "fistel" waar het antwoord "cutane sinus" is. Bij die items tonen we de figuur niet.
 */
const ZONDER_FIGUUR = new Set(['zt-hk-semio-pijnprojectie|HK5_p042.jpg', 'zt-hk-beeld-diagnose|HK3_p034.jpg'])
function herken(set: Herken, rng: Rng): TrainerOpgave {
  const standaard = set.items.map((i) => kopUitBron(i.bron)).find(Boolean)!
  const items = neem(set.items, Math.min(3, set.items.length), rng)
  return {
    generator: `zt:gen:herken:${set.id}`,
    titel: set.titel,
    casus: '',
    stappen: items.map((it) => {
      const k = kopUitBron(it.bron) ?? standaard
      return {
        vraag: ZONDER_FIGUUR.has(`${set.id}|${it.figuur}`) ? metHoofdletter(it.tekst.replace(/^Op deze figuur:\s*/i, '')) : it.tekst,
        figuur: it.figuur && !ZONDER_FIGUUR.has(`${set.id}|${it.figuur}`) ? it.figuur : undefined,
        opties: keuzes(it.doel, schud(set.doelen.filter((d) => d !== it.doel), rng), rng, 4, 2),
        uitleg: `**${it.doel}**. ${it.waarom ?? ''}`,
        bron: it.bron ?? bronTekst(k),
        kop: k,
      }
    }),
    data: { set: set.id },
  }
}

export const BANKTRAINERS: Generator[] = [
  { id: 'zt:gen:medicatie', naam: 'Medicatiebeleid-drill', groep: 'medicatie', hoofdstuk: standaardKop.h, kop: standaardKop.kop, vaardigheid: 'medicatiebeleid', maak: (r) => metHerkansing(() => medicatie(r)) },
  ...SETS.map((s): Generator => {
    const k = s.items.map((i) => kopUitBron(i.bron)).find(Boolean)!
    return { id: `zt:gen:herken:${s.id}`, naam: s.titel, groep: 'herkennen', hoofdstuk: k.h, kop: k.kop, vaardigheid: 'herkennen', maak: (r) => metHerkansing(() => herken(s, r)) }
  }),
]
