// PICO-bouwer (H1) en PIRT (H12): de juiste stukjes uit data/pico.json plus afleidende stukjes uit de foute
// varianten van dezelfde casus. Nakijken per vak, met de `waarom` van de foute variant waar het stukje vandaan komt.
import type { PicoCasus } from '../schema'
import { schudMet } from './basis'

export type Letter = 'P' | 'I' | 'C' | 'O' | 'R' | 'T'
export const lettersVan = (p: Pick<PicoCasus, 'soort'>): Letter[] => (p.soort === 'pirt' ? ['P', 'I', 'R', 'T'] : ['P', 'I', 'C', 'O'])
export const LETTER_NAAM: Record<Letter, string> = {
  P: 'Patiënt / probleem / populatie',
  I: 'Interventie (of exposure) / indextest',
  C: 'Comparison: vergelijking',
  O: 'Outcome: uitkomst',
  R: 'Reference standard: referentiestandaard',
  T: 'Target condition',
}
export const letterNaam = (l: Letter, pirt: boolean) => (l === 'I' ? (pirt ? 'Index test: indextest' : 'Intervention (of exposure)') : l === 'P' ? (pirt ? 'Patient / population' : 'Patient / problem / population') : LETTER_NAAM[l])

export type Stukje = { id: string; tekst: string; letter: Letter | null; /** bij een afleider: waarom de foute variant fout was */ waarom?: string }
const waarde = (x: object, l: Letter) => (x as Record<string, string>)[l]
const sleutel = (t: string) => t.trim().toLowerCase()

/** De vier juiste stukjes plus hoogstens `afleiders` afleiders (waarden uit de foute varianten die nergens juist zijn). */
export function stukjes(p: PicoCasus, rng: () => number, afleiders = 2): Stukje[] {
  const ls = lettersVan(p)
  const juist = ls.map((l, i) => ({ id: `j${i}`, tekst: waarde(p, l), letter: l }) as Stukje)
  const bezet = new Set(juist.map((s) => sleutel(s.tekst)))
  const extra: Stukje[] = []
  p.fout.forEach((f, fi) =>
    ls.forEach((l) => {
      const t = waarde(f, l)
      if (bezet.has(sleutel(t))) return
      bezet.add(sleutel(t))
      extra.push({ id: `a${fi}${l}`, tekst: t, letter: null, waarom: f.waarom })
    }),
  )
  return schudMet([...juist, ...schudMet(extra, rng).slice(0, afleiders)], rng)
}

export type Nakijk = { letter: Letter; goed: boolean; gelegd: Stukje | null; juist: string; uitleg: string }
/** Nakijken: per vak het gelegde stukje tegen de juiste waarde. */
export function nakijken(p: PicoCasus, alle: Stukje[], toewijzing: Partial<Record<Letter, string>>): Nakijk[] {
  return lettersVan(p).map((l) => {
    const gelegd = alle.find((s) => s.id === toewijzing[l]) ?? null
    const juist = waarde(p, l)
    const goed = !!gelegd && sleutel(gelegd.tekst) === sleutel(juist)
    let uitleg = ''
    if (!gelegd) uitleg = 'Dit vak is leeg.'
    else if (!goed && gelegd.letter) uitleg = `Dit stukje is de ${gelegd.letter}, niet de ${l}.`
    else if (!goed) uitleg = gelegd.waarom ?? 'Dit stukje hoort niet in deze vraag.'
    return { letter: l, goed, gelegd, juist, uitleg }
  })
}
