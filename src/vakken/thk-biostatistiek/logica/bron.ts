// Leerstof die de trainers letterlijk uit de samenvatting halen (inhoud/samenvatting.json): zo kan de tekst nooit
// afwijken van Lezen. Elke functie geeft ook de sectie-id voor de link "Lees dit na". Getest in logica.test.ts.
import { SECTIES, plat, type Blok } from '../inhoud'

function blok<T extends Blok['t']>(sectie: string, t: T, nr = 0): Blok & { t: T } {
  const s = SECTIES.get(sectie)
  if (!s) throw new Error(`sectie ${sectie} bestaat niet`)
  const b = s.blokken.filter((x) => x.t === t)[nr]
  if (!b) throw new Error(`geen ${t}-blok ${nr} in ${sectie}`)
  return b as Blok & { t: T }
}
const letop = (sectie: string) => {
  const s = SECTIES.get(sectie)
  const b = s?.blokken.find((x) => x.t === 'callout' && x.soort === 'letop')
  return b && b.t === 'callout' ? b.tekst : ''
}
/** "**Kop**: uitleg" → { kop, rest } */
const splits = (t: string) => {
  const m = /^\*\*(.+?)\*\*[:,]?\s*(.*)$/.exec(t)
  return m ? { kop: plat(m[1]).replace(/\.$/, ''), rest: plat(m[2]) } : { kop: plat(t), rest: '' }
}

export const SECTIE = {
  ebdStappen: 'tbs1-vijf-stappen-ebd',
  beoordelen: 'tbs3-literatuur-beoordelen',
  piramide: 'tbs2-piramide-evidentie',
  designVraag: 'tbs2-juiste-design-juiste-vraag',
  pico: 'tbs1-klinisch-probleem-vertalen-pico',
  pirt: 'tbs12-pirt-pico-diagnostische-studie',
  maten: 'tbs12-maten',
  rechtbank: 'tbs12-tien-mannen-staan-terecht',
  predictief: 'tbs12-predictieve-waarden-hangen-af',
  lr: 'tbs12-voorkans-nakans-likelihood-ratios',
  valsPositief: 'tbs12-vals-positieve-resultaten',
} as const

/** H1 › De vijf stappen van EBD, in de juiste volgorde (de tekst van de genummerde lijst). */
export const ebdStappen = () => blok(SECTIE.ebdStappen, 'ol').items.map((t) => plat(t))
export const ebdLetOp = () => plat(letop(SECTIE.ebdStappen))

/** H3 › Literatuur beoordelen: de drie vlakken en de "Let op" over wat er niet bij hoort (de PICO-vraag). */
export function beoordelen() {
  const vlakken = blok(SECTIE.beoordelen, 'ol').items.map(splits)
  const lo = letop(SECTIE.beoordelen)
  const nietErbij = /\*\*(de PICO-vraag van het onderzoek)\*\*/.exec(lo)?.[1] ?? ''
  return { vlakken, nietErbij: nietErbij && nietErbij[0].toUpperCase() + nietErbij.slice(1), uitleg: plat(lo).replace(/^\(oud examen\)\s*/, '') }
}

/** H2 › De piramide van evidentie: de zes treden van hoog naar laag, letterlijk. */
export const piramide = () => blok(SECTIE.piramide, 'ol').items.map((t) => plat(t))

/** Een tabel uit de samenvatting (eerste rij = kop), met markdown in de cellen. */
export const tabelUit = (sectie: string, nr = 0) => blok(sectie, 'tabel', nr).rijen

/** H2 › Het juiste design bij de juiste vraag (domein – vraag – beste ontwerp). */
export const designTabel = () => tabelUit(SECTIE.designVraag)
/** H1 › PICO-tabel en H12 › PIRT-tabel (letter – betekenis – vraag). */
export const picoTabel = () => tabelUit(SECTIE.pico)
export const pirtTabel = () => tabelUit(SECTIE.pirt)
