// Hulpfuncties om een generator-opgave te bouwen (toeval, getallen en schudden komen uit zorgtraject/gen/basis.ts).
import { Opnieuw, schud, type Rng } from '../../zorgtraject/gen/basis'
import type { Generator, Opgave } from '../types'

export { kies, geheel, neem, nl, rondAf, schud, metHerkansing, Opnieuw, type Rng } from '../../zorgtraject/gen/basis'

export type Fout = { tekst: string; waarom: string }

/** Eén juiste optie en foute opties: geschud, uniek (anders Opnieuw), 6 opties tenzij anders gevraagd. */
export function eenUit(g: Pick<Generator, 'id' | 'hoofdstuk' | 'kop' | 'vaardigheid' | 'tags'>, rng: Rng, o: { casus: string; vraag: string; juist: Fout; fout: Fout[]; uitleg: string; bron: string; aantal?: number; data?: Opgave['data'] }): Opgave {
  const n = o.aantal ?? 6
  const fout: Fout[] = []
  for (const f of schud(o.fout, rng)) if (fout.length < n - 1 && f.tekst !== o.juist.tekst && !fout.some((x) => x.tekst === f.tekst)) fout.push(f)
  if (fout.length < n - 1) throw new Opnieuw()
  const alle = schud([{ ...o.juist, waarom: `Juist: ${o.juist.waarom}` }, ...fout], rng)
  return {
    kaart: g.id,
    hoofdstuk: g.hoofdstuk,
    kop: g.kop,
    vaardigheid: g.vaardigheid,
    tags: g.tags,
    vorm: 'een',
    casus: o.casus,
    vraag: o.vraag,
    opties: alle.map((x) => x.tekst),
    juist: [alle.findIndex((x) => x.tekst === o.juist.tekst)],
    waarom: alle.map((x) => x.waarom),
    uitleg: o.uitleg,
    bron: o.bron,
    data: o.data,
  }
}

/** Sorteeropgave: elk item hoort in één bak. */
export function sorteer(g: Pick<Generator, 'id' | 'hoofdstuk' | 'kop' | 'vaardigheid' | 'tags'>, rng: Rng, o: { casus: string; vraag: string; bakken: string[]; items: { tekst: string; bak: number; waarom: string }[]; uitleg: string; bron: string }): Opgave {
  const items = schud(o.items, rng)
  if (new Set(items.map((x) => x.tekst)).size !== items.length) throw new Opnieuw()
  return {
    kaart: g.id,
    hoofdstuk: g.hoofdstuk,
    kop: g.kop,
    vaardigheid: g.vaardigheid,
    tags: g.tags,
    vorm: 'sorteer',
    casus: o.casus,
    vraag: o.vraag,
    opties: items.map((x) => x.tekst),
    juist: [],
    bakken: o.bakken,
    bakVan: items.map((x) => x.bak),
    waarom: items.map((x) => x.waarom),
    uitleg: o.uitleg,
    bron: o.bron,
  }
}
