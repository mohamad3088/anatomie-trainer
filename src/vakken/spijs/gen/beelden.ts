// Beeldherkenning. Bron 1: BEELDEN.json (met maskers en eigen afleiders). Bron 2, zolang die er niet is: de figuren
// die een ziektefiche als de hare opgeeft (alleen figuren die bij precies één fiche horen).
// Lookalike-duel: dezelfde figuur met twee opties, de juiste en een fiche uit dezelfde familie.
// Een figuur met meerdere panelen (meerdere items met hetzelfde bestand): een ziekte die zelf op de figuur staat, is
// nooit een afleider (anders zijn er twee juiste antwoorden), en de vraag zegt dat er meer dan één beeld op staat.
import type { Rng } from '../../../lib/questions'
import { shuffle } from '../../../lib/questions'
import { docentVan, sectieVoor } from '../inhoud'
import { plaatsVan, type FicheVol } from './casus'
import type { Generator, GenOptie } from './types'

export type BeeldItem = {
  id: string; bestand: string; modaliteit: string; fiche: string; kenmerk: string; watZieJe: string; afleiders: string[]
  maskers: { x: number; y: number; b: number; h: number; reden?: string }[]; bron: string; teControleren: boolean; hoofdstuk?: number; kop?: string
}

export function beeldGeneratoren(fiches: FicheVol[], beelden: BeeldItem[]): Generator[] {
  const perId = new Map(fiches.map((f) => [f.id, f]))
  const uit: Generator[] = []
  const famVan = (f: FicheVol) => fiches.filter((g) => g.id !== f.id && g.familie.some((x) => f.familie.includes(x)))

  type Bron = { id: string; bestand: string; f: FicheVol; afleiders: FicheVol[]; maskers: BeeldItem['maskers']; watZieJe: string; kenmerk: string; teControleren: boolean; panelen: number }
  const bronnen: Bron[] = []
  /** fiches die op een figuur staan (één per paneel) */
  const opFiguur = new Map<string, Set<string>>()
  for (const b of beelden) opFiguur.set(b.bestand, new Set([...(opFiguur.get(b.bestand) ?? []), b.fiche]))
  if (beelden.length) {
    for (const b of beelden) {
      const f = perId.get(b.fiche)
      if (!f) continue
      const erop = opFiguur.get(b.bestand)!
      const mag = (g: FicheVol) => g.id !== f.id && !erop.has(g.id)
      const eigen = b.afleiders.map((x) => perId.get(x)).filter((x): x is FicheVol => !!x && mag(x))
      const afl = eigen.length >= 3 ? eigen : [...eigen, ...famVan(f).filter((g) => mag(g) && !eigen.includes(g))]
      bronnen.push({ id: b.id, bestand: b.bestand, f, afleiders: afl, maskers: b.maskers, watZieJe: b.watZieJe, kenmerk: b.kenmerk, teControleren: b.teControleren, panelen: erop.size })
    }
  } else {
    const teller = new Map<string, number>()
    for (const f of fiches) for (const g of f.figuren ?? []) teller.set(g, (teller.get(g) ?? 0) + 1)
    for (const f of fiches)
      for (const g of f.figuren ?? []) if (teller.get(g) === 1) bronnen.push({ id: `fig-${g.replace(/\.[a-z]+$/i, '')}`, bestand: g, f, afleiders: famVan(f).filter((x) => !(x.figuren ?? []).includes(g)), maskers: [], watZieJe: '', kenmerk: '', teControleren: true, panelen: 1 })
  }

  for (const b of bronnen) {
    if (b.afleiders.length < 1) continue
    const { nr, docent, sectie } = plaatsVan(b.f)
    const s = sectie || sectieVoor(nr, '')
    const maak = (duel: boolean) => (rng: Rng) => {
      const afl = shuffle(b.afleiders, rng).slice(0, duel ? 1 : 3)
      const opties: GenOptie[] = [
        { id: b.f.id, tekst: b.f.naam, juist: true, waarom: b.kenmerk || b.watZieJe || `Figuur bij ${b.f.naam}.` },
        ...afl.map((g) => ({ id: g.id, tekst: g.naam, juist: false, waarom: `Lijkt erop (zelfde differentiaal), maar dit beeld hoort bij ${b.f.naam}.` })),
      ]
      return {
        gen: `${duel ? 'duel' : 'beeld'}:${b.id}`, titel: duel ? 'Lookalike-duel' : 'Beeldherkenning', elementen: [],
        figuur: { bestand: b.bestand, maskers: b.maskers },
        vraag: b.panelen > 1
          ? (duel ? 'Deze figuur toont meer dan één beeld. Welke van de twee staat erop?' : 'Deze figuur toont meer dan één beeld. Welke van deze ziekten staat erop?')
          : (duel ? 'Welke van de twee toont deze figuur?' : 'Bij welke ziekte hoort deze figuur?'),
        opties: shuffle(opties, rng), uitleg: b.watZieJe ? `Wat je ziet: ${b.watZieJe}` : '', sectie: s,
        bron: `Figuur ${b.bestand}, ziektefiche “${b.f.naam}”${b.teControleren ? ' (nog niet nagekeken: labels op de dia kunnen het antwoord verklappen)' : ''}`,
      }
    }
    const basis = { nr, docent: docent || docentVan(nr), vaardigheid: 'beeld' as const, concept: b.f.id, fiche: b.f.id, sectie: s, beeld: true, teControleren: b.teControleren }
    if (b.afleiders.length >= 3) uit.push({ ...basis, id: `beeld:${b.id}`, naam: `Beeld: ${b.f.naam}`, maak: maak(false) })
    uit.push({ ...basis, id: `duel:${b.id}`, naam: `Duel: ${b.f.naam}`, maak: maak(true) })
  }
  return uit
}
