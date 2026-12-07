// Stellingen-, aanvul- en volgordegeneratoren: elke uitspraak komt uit de samenvatting.
import { aanvulzin, kans, kies, neem, uitspraakVraag, volgordeVraag } from '../basis'
import type { Generator } from '../types'
import type { Pool } from '../data/stellingen/basis'
import { POOLS_H12 } from '../data/stellingen/h12'
import { POOLS_H3A } from '../data/stellingen/h3a'
import { POOLS_H3B } from '../data/stellingen/h3b'
import { POOLS_H4 } from '../data/stellingen/h4'
import { POOLS_H5 } from '../data/stellingen/h5'
import { POOLS_H6 } from '../data/stellingen/h6'
import { POOLS_H78 } from '../data/stellingen/h78'
import { AANVULZINNEN, VOLGORDES } from '../data/zinnen'

export const POOLS: Pool[] = [...POOLS_H12, ...POOLS_H3A, ...POOLS_H3B, ...POOLS_H4, ...POOLS_H5, ...POOLS_H6, ...POOLS_H78]

const stellingGen: Generator[] = POOLS.map((p) => ({
  id: `cb:gen:stel-${p.id}`,
  titel: p.titel,
  hoofdstuk: p.hoofdstuk,
  vaardigheid: 'feit',
  vormen: ['mc', 'niet', 'stellingen'],
  sectie: p.sectie,
  klassieker: p.klassieker,
  maak: (rng) => uitspraakVraag(p.stellingen, p.onderwerp, rng),
}))

const aanvulGen: Generator[] = AANVULZINNEN.map((a) => ({
  id: `cb:gen:aanvul-${a.id}`,
  titel: `Vul aan: ${a.titel}`,
  hoofdstuk: a.hoofdstuk,
  vaardigheid: 'feit',
  vormen: ['aanvul'],
  sectie: a.sectie,
  klassieker: a.klassieker,
  maak: (rng) => {
    // bij drie gaten soms maar twee openlaten; de vraagstelling wisselt
    const open = a.gaten.length > 2 && kans(0.5, rng) ? neem(a.gaten.map((_, i) => i), 2, rng).sort((x, y) => x - y) : a.gaten.map((_, i) => i)
    let nr = 0
    const zin = a.zin.replace(/\{(\d)\}/g, (_, n) => (open.includes(Number(n) - 1) ? `{${++nr}}` : a.gaten[Number(n) - 1].juist))
    const o = aanvulzin(zin, open.map((i) => a.gaten[i]), rng, a.uitleg)
    return { ...o, vraag: kies(['Vul de zin aan.', 'Welke woorden maken de zin juist?', 'Welke combinatie past op de open plaatsen?'], rng) }
  },
}))

const volgordeGen: Generator[] = VOLGORDES.map((v) => ({
  id: `cb:gen:volg-${v.id}`,
  titel: `Volgorde: ${v.titel}`,
  hoofdstuk: v.hoofdstuk,
  vaardigheid: 'netwerk',
  vormen: ['volgorde'],
  sectie: v.sectie,
  klassieker: v.klassieker,
  maak: (rng) => volgordeVraag(v.stappen, v.vraag, rng, v.uitleg),
}))

export const STELLING_GENERATOREN: Generator[] = [...stellingGen, ...aanvulGen, ...volgordeGen]
