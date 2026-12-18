// Stellingengenerator (kaart fi:gen:stelling, per hoofdstuk fi:gen:stelling-fi<n>). De waarheid komt uit de bank:
// een uitspraak uit FI<n>.json is juist zoals ze er staat; één plek vervangen door een ander lid van dezelfde familie
// (niet in `ookJuist`, niet gelijk aan de waarde) maakt ze fout. Er wordt niets verzonnen:
//
// FOUT (verwisselde versie)
//   - foutWoord = het ingevoegde lid, correct = de waarde van de plek;
//   - correctAfleiders = 3 andere leden van dezelfde familie (nooit de waarde, het ingevoegde lid of een lid uit `ookJuist`),
//     met als `waarom` hun eigen kenmerk (`kern`) uit families.json;
//   - de verwisseling wordt alleen gebruikt als het foute woord daarna precies één keer in de tekst staat en geen enkele
//     optie al ergens anders in de tekst voorkomt (anders verklapt de zin het antwoord).
//
// JUIST (de uitspraak zoals ze is)
//   - stap b vraagt "waarom klopt dit? Kies wat «waarde» kenmerkt": de juiste reden is de `kern` van het lid dat er staat,
//     de 3 redenafleiders zijn de kernen van andere leden van dezelfde familie (niet uit `ookJuist`), met als `waarom`
//     "dat kenmerkt «ander lid», niet «waarde»";
//   - een kern is alleen bruikbaar als ze geen getal is en geen naam van een lid van de familie bevat (anders zou de
//     optie zelf zeggen bij welk lid ze hoort) en als de vier kernen verschillend zijn.
import { mulberry32, type Rng } from '../../../lib/questions'
import { CONCEPTEN, FAMILIE_BY_ID, UITSPRAKEN, type UitspraakH } from '../bank'
import type { Afleider, Familie, Lid } from '../schema'
import type { Moeilijkheid, StellingOpgave } from '../types'

const n = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
const bevat = (tekst: string, woord: string) => new RegExp(`(^|[^a-z0-9])${n(woord).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^a-z0-9])`).test(n(tekst))
const telIn = (tekst: string, stuk: string) => tekst.split(stuk).length - 1
const hoofdletter = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)

/** De tekst van een uitspraak met elke plek ingevuld (`anders` overschrijft één plek). */
export function vulIn(u: UitspraakH, anders?: { sleutel: string; door: string }): string {
  return hoofdletter(u.tekst.replace(/\{([^}]+)\}/g, (_, k: string) => (anders && k === anders.sleutel ? anders.door : u.plekken[k]?.waarde ?? k)))
}

/** Namen (en lange losse woorden van een naam) die in een kern niet mogen voorkomen. */
const naamDelen = (f: Familie) => f.leden.flatMap((l) => [l.naam, ...l.naam.split(/\s+/).filter((w) => w.length >= 5)])
function bruikbareKern(l: Lid, f: Familie): string | null {
  const k = l.kern.trim()
  if (!k || /^[\d\s.,]+$/.test(k)) return null
  if (naamDelen(f).some((d) => bevat(k, d))) return null
  return k
}
const kernTekst = (l: Lid) => (/^[\d\s.,]+$/.test(l.kern) ? '' : l.kern)
const lidHoofdstuk = (l: Lid) => (l.begrip ? CONCEPTEN.get(l.begrip)?.hoofdstuk : undefined)

type FoutKeuze = { u: UitspraakH; sleutel: string; door: Lid; afleiders: Lid[]; familie: Familie }
type JuistKeuze = { u: UitspraakH; sleutel: string; lid: Lid; afleiders: Lid[]; familie: Familie }

function vrijeLeden(u: UitspraakH, sleutel: string): { familie: Familie; waarde: Lid; vrij: Lid[] } | null {
  const p = u.plekken[sleutel]
  const familie = FAMILIE_BY_ID.get(p.familie)
  const waarde = familie?.leden.find((l) => l.naam === p.waarde)
  if (!familie || !waarde) return null
  const ook = new Set(p.ookJuist.map(n))
  return { familie, waarde, vrij: familie.leden.filter((l) => n(l.naam) !== n(p.waarde) && !ook.has(n(l.naam))) }
}

/** Alle geldige verwisselingen van een uitspraak (eenmalig berekend). */
export function foutKeuzes(u: UitspraakH): FoutKeuze[] {
  const uit: FoutKeuze[] = []
  for (const sleutel of Object.keys(u.plekken)) {
    const v = vrijeLeden(u, sleutel)
    if (!v) continue
    for (const door of v.vrij) {
      const tekst = vulIn(u, { sleutel, door: door.naam })
      const fw = tekst.includes(door.naam) ? door.naam : hoofdletter(door.naam)
      if (telIn(tekst, fw) !== 1) continue
      // de rest van de zin mag geen enkele optie noemen
      const rest = tekst.replace(fw, ' ')
      const afleiders = v.vrij.filter((l) => l !== door && !bevat(rest, l.naam))
      if (bevat(rest, v.waarde.naam) || afleiders.length < 3) continue
      uit.push({ u, sleutel, door, afleiders, familie: v.familie })
    }
  }
  return uit
}

/** Alle plekken waar de juiste versie een eerlijke redenvraag krijgt. */
export function juistKeuzes(u: UitspraakH): JuistKeuze[] {
  const uit: JuistKeuze[] = []
  for (const sleutel of Object.keys(u.plekken)) {
    const v = vrijeLeden(u, sleutel)
    if (!v) continue
    const kern = bruikbareKern(v.waarde, v.familie)
    if (!kern) continue
    const gezien = new Set([n(kern)])
    const afleiders: Lid[] = []
    for (const l of v.vrij) {
      const k = bruikbareKern(l, v.familie)
      if (!k || gezien.has(n(k))) continue
      gezien.add(n(k))
      afleiders.push(l)
    }
    if (afleiders.length >= 3) uit.push({ u, sleutel, lid: v.waarde, afleiders, familie: v.familie })
  }
  return uit
}

function kies<T>(a: T[], rng: Rng): T {
  return a[Math.floor(rng() * a.length)]
}
function neem<T>(a: T[], k: number, rng: Rng, voorkeur?: (x: T) => boolean): T[] {
  const geschud = a.map((x) => [x, rng()] as const).sort((p, q) => p[1] - q[1]).map(([x]) => x)
  const eerst = voorkeur ? [...geschud.filter(voorkeur), ...geschud.filter((x) => !voorkeur(x))] : geschud
  return eerst.slice(0, k)
}

function maakFout(k: FoutKeuze, id: string, rng: Rng, moeilijkheid: Moeilijkheid): StellingOpgave {
  const tekst = vulIn(k.u, { sleutel: k.sleutel, door: k.door.naam })
  const foutWoord = tekst.includes(k.door.naam) ? k.door.naam : hoofdletter(k.door.naam)
  const waarde = k.u.plekken[k.sleutel].waarde
  const lid = k.familie.leden.find((l) => l.naam === waarde)!
  const af = neem(k.afleiders, 3, rng, moeilijkheid > 1 ? (l) => lidHoofdstuk(l) === k.u.hoofdstuk : undefined)
  const waarom = (l: Lid): Afleider => ({ tekst: l.naam, waarom: `ook met «${l.naam}» klopt de uitspraak niet${kernTekst(l) ? ` (${l.naam}: ${kernTekst(l)})` : ''}.` })
  return {
    id,
    tekst,
    juist: false,
    foutWoord,
    correct: waarde,
    correctAfleiders: af.map(waarom),
    reden: `Fout: er hoort «${waarde}» te staan, niet «${k.door.naam}». Juist is: "${vulIn(k.u)}"${kernTekst(lid) ? ` (${waarde}: ${kernTekst(lid)}).` : ''}`,
    uitleg: `${k.familie.naam}. Valkuil: ${k.familie.valkuil}`,
    concepten: k.u.concepten,
    bron: k.u.bron,
    teControleren: false,
    uitspraak: k.u.id,
  }
}

function maakJuist(k: JuistKeuze, id: string, rng: Rng, moeilijkheid: Moeilijkheid): StellingOpgave {
  const af = neem(k.afleiders, 3, rng, moeilijkheid > 1 ? (l) => lidHoofdstuk(l) === k.u.hoofdstuk : undefined)
  const kern = bruikbareKern(k.lid, k.familie)!
  return {
    id,
    tekst: vulIn(k.u),
    juist: true,
    reden: kern,
    redenAfleiders: af.map((l) => ({ tekst: bruikbareKern(l, k.familie)!, waarom: `dat kenmerkt «${l.naam}», niet «${k.lid.naam}».` })),
    redenVraag: `Waarom klopt dit? Kies wat «${k.lid.naam}» kenmerkt.`,
    uitleg: `De uitspraak staat zo in de leerstof. ${k.lid.naam}: ${kern}. ${k.familie.naam}. Valkuil: ${k.familie.valkuil}`,
    concepten: k.u.concepten,
    bron: k.u.bron,
    teControleren: false,
    uitspraak: k.u.id,
  }
}

export type StellingGenerator = {
  id: string
  titel: string
  /** null = alle hoofdstukken */
  hoofdstuk: string | null
  uitspraken: UitspraakH[]
  fout: FoutKeuze[]
  juist: JuistKeuze[]
  maak: (rng: Rng, moeilijkheid?: Moeilijkheid) => StellingOpgave
}

function generator(id: string, titel: string, hoofdstuk: string | null, uitspraken: UitspraakH[]): StellingGenerator {
  const fout = uitspraken.flatMap(foutKeuzes)
  const juist = uitspraken.flatMap(juistKeuzes)
  return {
    id,
    titel,
    hoofdstuk,
    uitspraken,
    fout,
    juist,
    maak(rng, moeilijkheid = 1) {
      // eerst een uitspraak kiezen (anders wegen uitspraken met veel plekken zwaarder), dan juist of fout
      const wilJuist = rng() < 0.5
      const lijst = (wilJuist && juist.length) || !fout.length ? juist : fout
      const ids = [...new Set(lijst.map((x) => x.u.id))]
      const uid = kies(ids, rng)
      const keuze = kies(lijst.filter((x) => x.u.id === uid), rng)
      return lijst === juist ? maakJuist(keuze as JuistKeuze, id, rng, moeilijkheid) : maakFout(keuze as FoutKeuze, id, rng, moeilijkheid)
    },
  }
}

const nr = (h: string) => Number(h.slice(2))
const HOOFDSTUKKEN = [...new Set(UITSPRAKEN.map((u) => u.hoofdstuk))].sort((a, b) => nr(a) - nr(b))

/** Kaart-id's (nooit hernoemen): fi:gen:stelling (alles) en fi:gen:stelling-fi<n> (één hoofdstuk). */
export const STELLING_GENERATOREN: StellingGenerator[] = [
  generator('fi:gen:stelling', 'Stellingengenerator', null, UITSPRAKEN),
  ...HOOFDSTUKKEN.map((h) => generator(`fi:gen:stelling-${h.toLowerCase()}`, `Stellingengenerator ${h.replace('FI', 'H')}`, h, UITSPRAKEN.filter((u) => u.hoofdstuk === h))),
].filter((g) => g.fout.length + g.juist.length > 0)
export const GENERATOR_BY_ID = new Map(STELLING_GENERATOREN.map((g) => [g.id, g]))

/** Een opgave met een vaste seed (voor tests en om een reeks te kunnen herhalen). */
export const maakGenStelling = (id: string, seed: number, moeilijkheid: Moeilijkheid = 1) => GENERATOR_BY_ID.get(id)?.maak(mulberry32(seed), moeilijkheid) ?? null
