// Deontisch vierkant (fi:gen:deontisch, H11 › Morele vs. niet-morele evaluatie). Alleen de relaties die de bron geeft:
//   contradictoir  verplicht ↔ niet-vereist, toelaatbaar ↔ verboden: altijd tegengestelde waarheidswaarde
//   contrair       verplicht ↔ verboden: nooit samen waar (wel samen onwaar)
//   subcontrair    toelaatbaar ↔ niet-vereist: nooit samen onwaar (wel samen waar)
//   subaltern      verplicht → toelaatbaar, verboden → niet-vereist: als het ene waar is, dan ook het andere (niet omgekeerd)
// Gevolgtrekkingen worden alleen gevraagd waar de bron ze rechtstreeks geeft (geen contrapositie bij subaltern).
import type { Rng } from '../../../../lib/questions'
import type { Moeilijkheid } from '../../types'
import { kies, opties, type TrainerGenerator, type TrainerOptie } from './basis'

export type Term = 'verplicht' | 'verboden' | 'toelaatbaar' | 'niet-vereist'
export type Relatie = 'contradictoir' | 'contrair' | 'subcontrair' | 'subaltern'
export type Uitkomst = 'waar' | 'onwaar' | 'onbepaald'
export const TERMEN: Term[] = ['verplicht', 'verboden', 'toelaatbaar', 'niet-vereist']
const LEZING: Record<Term, string> = { verplicht: 'moeten', verboden: 'niet mogen', toelaatbaar: 'mogen', 'niet-vereist': 'niet moeten' }
const BRON = 'H11 › Morele vs. niet-morele evaluatie'

/** De relatie tussen twee verschillende termen (uit de tabel van H11). */
export function relatie(a: Term, b: Term): Relatie {
  const p = [a, b].sort().join('|')
  if (p === 'niet-vereist|verplicht' || p === 'toelaatbaar|verboden') return 'contradictoir'
  if (p === 'verboden|verplicht') return 'contrair'
  if (p === 'niet-vereist|toelaatbaar') return 'subcontrair'
  return 'subaltern'
}
/** Bij subaltern: is a de bovenste (verplicht → toelaatbaar, verboden → niet-vereist)? */
const boven = (a: Term) => a === 'verplicht' || a === 'verboden'

/** Wat volgt voor b als «a» waar/onwaar is; null = de bron geeft dat niet rechtstreeks. */
export function gevolg(a: Term, waar: boolean, b: Term): Uitkomst | null {
  const r = relatie(a, b)
  if (r === 'contradictoir') return waar ? 'onwaar' : 'waar'
  if (r === 'contrair') return waar ? 'onwaar' : 'onbepaald'
  if (r === 'subcontrair') return waar ? 'onbepaald' : 'waar'
  if (!waar) return null
  return boven(a) ? 'waar' : 'onbepaald'
}

const REL_UITLEG: Record<Relatie, string> = {
  contradictoir: 'altijd tegengestelde waarheidswaarde',
  contrair: 'nooit samen waar, wel samen onwaar',
  subcontrair: 'nooit samen onwaar, wel samen waar',
  subaltern: 'als het bovenste waar is, dan ook het onderste (niet omgekeerd)',
}
const REL_OPT = (r: Relatie): TrainerOptie => ({ tekst: `${r}: ${REL_UITLEG[r]}`, sleutel: r, waarom: '' })
const RELATIES: Relatie[] = ['contradictoir', 'contrair', 'subcontrair', 'subaltern']
const paarTekst = (r: Relatie) => ({ contradictoir: 'verplicht ↔ niet-vereist en toelaatbaar ↔ verboden', contrair: 'verplicht ↔ verboden', subcontrair: 'toelaatbaar ↔ niet-vereist', subaltern: 'verplicht → toelaatbaar en verboden → niet-vereist' })[r]
const t = (x: Term) => `«X is ${x}» («${LEZING[x]}»)`

function welkeRelatie(rng: Rng) {
  const a = kies(TERMEN, rng)
  const b = kies(TERMEN.filter((x) => x !== a), rng)
  const r = relatie(a, b)
  return {
    situatie: `${t(a)} en ${t(b)}.`,
    vraag: 'Welke relatie in het deontisch vierkant is er tussen deze twee oordelen?',
    opties: opties({ ...REL_OPT(r), waarom: `${a} en ${b} zijn ${r}.` }, RELATIES.filter((x) => x !== r).map((x) => ({ ...REL_OPT(x), waarom: `${x} geldt voor ${paarTekst(x)}.` })), rng),
    controle: { vraag: 'relatie', a, b },
  }
}

const UIT_TEKST: Record<Uitkomst, string> = { waar: 'is waar', onwaar: 'is onwaar', onbepaald: 'kan waar of onwaar zijn (het volgt niet)' }
function watVolgt(rng: Rng) {
  const kandidaten: [Term, boolean, Term][] = []
  for (const a of TERMEN) for (const w of [true, false]) for (const b of TERMEN) if (a !== b && gevolg(a, w, b)) kandidaten.push([a, w, b])
  const [a, w, b] = kies(kandidaten, rng)
  const u = gevolg(a, w, b)!
  const r = relatie(a, b)
  const tekst = (x: Uitkomst, y: Relatie) => `«X is ${b}» ${UIT_TEKST[x]} (${y})`
  const juist = { tekst: tekst(u, r), sleutel: `${u}|${r}`, waarom: `${a} en ${b} zijn ${r}: ${REL_UITLEG[r]}.` }
  const fout: TrainerOptie[] = []
  for (const x of ['waar', 'onwaar', 'onbepaald'] as Uitkomst[])
    for (const y of RELATIES)
      if (x !== u || y !== r) fout.push({ tekst: tekst(x, y), sleutel: `${x}|${y}`, waarom: y !== r ? `${a} en ${b} zijn niet ${y} maar ${r}.` : `bij ${r} geldt: ${REL_UITLEG[r]}; dus ${UIT_TEKST[u]}.` })
  // eerst opties met de juiste relatie of de juiste uitkomst (moeilijker), dan de rest
  const dicht = fout.filter((f) => f.sleutel.startsWith(`${u}|`) || f.sleutel.endsWith(`|${r}`)).sort(() => rng() - 0.5)
  return {
    situatie: `Stel: «X is ${a}» («${LEZING[a]}») is ${w ? 'waar' : 'onwaar'}.`,
    vraag: `Wat volgt dan voor «X is ${b}» («${LEZING[b]}»)?`,
    opties: opties(juist, dicht.slice(0, 3), rng),
    controle: { vraag: 'volgt', a, waar: w, b },
  }
}

function maak(rng: Rng, m: Moeilijkheid = 2) {
  const o = m === 1 || rng() < 0.4 ? welkeRelatie(rng) : watVolgt(rng)
  return {
    kaartId: 'fi:gen:deontisch',
    label: 'Deontisch vierkant · H11',
    ...o,
    uitleg: 'Het deontisch vierkant: verplicht en verboden bovenaan (contrair), toelaatbaar en niet-vereist onderaan (subcontrair); de diagonalen zijn contradictoir; verplicht → toelaatbaar en verboden → niet-vereist zijn subaltern. De prof: "dat moet je niet helemaal kennen"; wat telt, is moreel verkeerd (verboden) tegenover moreel aanvaardbaar (toelaatbaar).',
    bron: BRON,
    tags: ['deontisch'],
  }
}

export const DEONTISCH: TrainerGenerator = {
  id: 'fi:gen:deontisch',
  naam: 'Deontisch vierkant',
  uitleg: 'Verplicht, verboden, toelaatbaar, niet-vereist: welke relatie (contradictoir, contrair, subcontrair, subaltern) en wat volgt er als een van de vier waar of onwaar is? Alleen wat de tabel van H11 geeft.',
  hoofdstuk: 'FI11',
  bron: BRON,
  tags: ['deontisch'],
  maak,
}
