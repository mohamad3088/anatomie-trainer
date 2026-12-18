// Herkenningstrainer "Welke tand?" (mo:herk:<tand>): een beeld uit beelden.json, soms horizontaal gespiegeld
// (alleen als `spiegelbaar`: het FDI-nummer wordt dan gespiegeld, 11 → 21, en mesiaal links ↔ rechts), en het
// antwoord in zes stappen: (1) groep, (2) boven/onder, (3) welke tand van die groep (eerste/tweede, centraal/lateraal,
// melk/definitief), (4) welke kant is mesiaal (klik op het beeld; overgeslagen als geen paneel het aangeeft),
// (5) het tandnummer (5 opties), (6) de 3 juiste argumenten uit 6 (3 foute komen van de verwarringspartner).
// Ook een gewone meerkeuzevraag (beeld + 5 nummers) voor het proefexamen. Puur.
import type { Rng } from '../../../lib/questions'
import { shuffle } from '../../../lib/questions'
import { geldig, spiegel, volledigeNaam, zijdePatient } from '../fdi'
import { hoofdstukVanTand, maakOpties, norm, type Opgave, type Optie } from '../opgave'
import type { Beeld, Tand } from '../schema'

export const GROEP_LABEL: Record<Tand['groep'], string> = { snijtand: 'snijtand', hoektand: 'hoektand', premolaar: 'premolaar', molaar: 'molaar', melkmolaar: 'melkmolaar' }
export const STAP_NAAM = ['', 'groep', 'boven of onder', 'welke tand van de groep', 'mesiale kant', 'tandnummer', 'argumenten'] as const

type Paneel = Beeld['panelen'][number]
export type MesiaalStap = { paneel: number; aanzicht: Paneel['aanzicht']; kant: NonNullable<Paneel['mesiaal']> }

export type Herkenning = {
  kaart: string
  beeld: Beeld
  gespiegeld: boolean
  /** het nummer zoals het (eventueel gespiegeld) beeld het toont */
  fdi: number
  tand: Tand
  hoofdstuk: string
  stap1: Optie[]
  stap2: Optie[]
  stap3: Optie[]
  stap4: MesiaalStap | null
  stap5: Optie[]
  /** 6 argumenten, 3 juist */
  stap6: Optie[]
  partner: Tand | null
  teControleren: boolean
}

const SPIEGEL_KANT: Record<string, NonNullable<Paneel['mesiaal']>> = { links: 'rechts', rechts: 'links', boven: 'boven', onder: 'onder' }

/** Nummer van een type aan dezelfde kant van de patiënt als `fdi`. */
const zelfdeKant = (typeFdi: number, fdi: number) => (zijdePatient(typeFdi) === zijdePatient(fdi) ? typeFdi : spiegel(typeFdi))

export function nummerOpties(t: Tand, fdi: number, partners: Tand[], rng: Rng): Optie[] {
  const kand: { n: number; waarom: string }[] = [{ n: spiegel(fdi), waarom: `${spiegel(fdi)} is dezelfde tand aan de andere kant (${volledigeNaam(spiegel(fdi))}): let op waar mesiaal ligt.` }]
  for (const p of partners) {
    const n = zelfdeKant(p.fdi, fdi)
    kand.push({ n, waarom: `${n} is de ${volledigeNaam(n)}; die lijkt erop, maar mist: ${t.argumenten[0] ?? t.kern}.` })
    kand.push({ n: spiegel(n), waarom: `${spiegel(n)} is de ${volledigeNaam(spiegel(n))}: verkeerde tand én verkeerde kant.` })
  }
  const melkDef = t.gebit === 'melk' ? fdi - 40 : fdi % 10 <= 5 ? fdi + 40 : null
  if (melkDef && geldig(melkDef)) kand.push({ n: melkDef, waarom: `${melkDef} is de ${volledigeNaam(melkDef)}: ${t.gebit === 'melk' ? 'de definitieve opvolger' : 'de melkvoorganger'}.` })
  for (const d of [-1, 1]) if (geldig(fdi + d)) kand.push({ n: fdi + d, waarom: `${fdi + d} is de ${volledigeNaam(fdi + d)}.` })
  const fout = kand.filter((k) => k.n !== fdi && geldig(k.n)).map((k) => ({ id: `f${k.n}`, tekst: String(k.n), juist: false, waarom: k.waarom }))
  return maakOpties({ id: `f${fdi}`, tekst: String(fdi), juist: true }, fout, rng)
}

/** Kies het paneel voor de mesiaal-stap: V eerst, dan O, dan L. */
function mesiaalStap(b: Beeld, gespiegeld: boolean): MesiaalStap | null {
  const orde = ['V', 'O', 'L', 'M', 'D']
  const kand = b.panelen.map((p, i) => ({ p, i })).filter(({ p }) => p.mesiaal).sort((a, c) => orde.indexOf(a.p.aanzicht) - orde.indexOf(c.p.aanzicht))
  const k = kand[0]
  if (!k) return null
  return { paneel: k.i, aanzicht: k.p.aanzicht, kant: gespiegeld ? SPIEGEL_KANT[k.p.mesiaal!] : k.p.mesiaal! }
}

/** Zes argumenten: 3 van de tand, 3 van de verwarringspartner(s) (die nooit gelijk zijn aan een eigen argument). */
export function argumentOpties(t: Tand, partners: Tand[], reserve: Tand[], rng: Rng): Optie[] {
  const eigen = new Set(t.argumenten.map(norm))
  const juist = shuffle(t.argumenten, rng).slice(0, 3).map((a, i) => ({ id: `a${i}`, tekst: a, juist: true }))
  const fout: Optie[] = []
  const gezien = new Set(eigen)
  for (const p of [...partners, ...shuffle(reserve, rng)]) {
    for (const a of shuffle(p.argumenten, rng)) {
      if (fout.length >= 3) break
      if (gezien.has(norm(a))) continue
      gezien.add(norm(a))
      fout.push({ id: `x${fout.length}`, tekst: a, juist: false, waarom: `Dit is een argument voor de ${p.naam} (${p.fdi}), niet voor deze tand.` })
    }
  }
  return shuffle([...juist, ...fout], rng)
}

export function maakHerkenning(beeld: Beeld, tanden: Map<string, Tand>, rng: Rng, spiegelen?: boolean): Herkenning | null {
  const t = tanden.get(beeld.tand)
  if (!t) return null
  const gespiegeld = spiegelen ?? (beeld.spiegelbaar && rng() < 0.5)
  const fdi = gespiegeld ? spiegel(beeld.fdi) : beeld.fdi
  const partners = t.verwar.map((v) => tanden.get(v)).filter((x): x is Tand => !!x)
  const alle = [...tanden.values()].filter((x) => !x.kort)
  const reserve = alle.filter((x) => x.id !== t.id && !t.verwar.includes(x.id) && x.groep === t.groep)

  const groepen = Object.keys(GROEP_LABEL) as Tand['groep'][]
  const stap1: Optie[] = groepen.map((g) => ({ id: g, tekst: GROEP_LABEL[g], juist: g === t.groep, ...(g === t.groep ? {} : { waarom: `Het is een ${GROEP_LABEL[t.groep]}${t.gebit === 'melk' && t.groep !== 'melkmolaar' ? ' (van het melkgebit)' : ''}.` }) }))
  const stap2: Optie[] = (['boven', 'onder'] as const).map((k) => ({ id: k, tekst: k === 'boven' ? 'bovenkaak' : 'onderkaak', juist: k === t.kaak, ...(k === t.kaak ? {} : { waarom: `Het is een ${t.kaak}tand.` }) }))
  const zelfde = alle.filter((x) => x.groep === t.groep && x.kaak === t.kaak).sort((a, b) => a.fdi - b.fdi)
  const stap3: Optie[] = zelfde.map((x) => ({ id: x.id, tekst: x.naam, juist: x.id === t.id, ...(x.id === t.id ? {} : { waarom: `Het is de ${t.naam}: ${t.argumenten[0] ?? t.kern}.` }) }))
  return {
    kaart: `mo:herk:${t.id}`, beeld, gespiegeld, fdi, tand: t, hoofdstuk: hoofdstukVanTand(t),
    stap1, stap2, stap3, stap4: mesiaalStap(beeld, gespiegeld), stap5: nummerOpties(t, fdi, partners, rng),
    stap6: argumentOpties(t, partners, reserve, rng), partner: partners[0] ?? null,
    teControleren: !!(beeld.teControleren || t.teControleren),
  }
}

/** Meerkeuzevorm (proefexamen, oefenen): "Welke tand herkent u?" met 5 nummers. */
export function herkenMc(h: Herkenning): Opgave {
  const t = h.tand
  return {
    kaart: h.kaart, soort: 'herkennen', hoofdstuk: h.hoofdstuk, titel: 'Welke tand?',
    vraag: 'Welke tand herkent u op dit beeld?',
    opties: h.stap5,
    uitleg: `Dit is ${h.fdi}, de ${volledigeNaam(h.fdi)}. Argumenten: ${t.argumenten.slice(0, 3).join('; ')}.${h.beeld.uitleg ? ` ${h.beeld.uitleg}` : ''}`,
    bron: h.beeld.bron, beeld: h.beeld.bestand, maskers: h.beeld.maskers, gespiegeld: h.gespiegeld, tanden: [t.id], teControleren: h.teControleren,
  }
}

/** Het gegeven antwoord als label voor het logboek: `lab:<gekozen type>@<juist type>;stap:<eerste foute stap>`. */
export const herkLabel = (gekozen: string, juist: string, stap: number | null) => `lab:${gekozen}@${juist}${stap ? `;stap:${stap}` : ''}`
