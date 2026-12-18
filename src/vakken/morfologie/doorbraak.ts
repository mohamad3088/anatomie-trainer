// Doorbraaktijden en leeftijdsbepaling (samenvatting H6 › 6.2 en 6.3). Puur: werkt op een lijst Tand-records
// (uit tanden.json of uit fixtures in de test). De waarheid komt uit de `doorbraak` van de records, niet uit code.
//
// Afspraken:
// - Een tand "is doorgebroken" vanaf de ondergrens (`van`) van zijn doorbraaktijd (H6 › 6.3: "laatst doorgebroken →
//   ondergrens"). Met `drempel: "tot"` kan je ook de bovengrens nemen.
// - Een melktand verdwijnt zodra zijn opvolger doorbreekt (zelfde tweede cijfer, H1 › 1.2). Definitieve molaren
//   hebben geen voorganger en komen er gewoon bij.
// - Leeftijden in jaren (mag decimaal: 7,5 maanden = 0,625 jaar).
import type { Tand } from './schema'
import { kwadrant, nummersVanType, typeId } from './fdi'

export type DoorbraakTand = Pick<Tand, 'id' | 'fdi' | 'gebit' | 'kaak' | 'naam' | 'doorbraak'> & Partial<Pick<Tand, 'opvolger' | 'voorganger' | 'afk' | 'kort'>>

/** Doorbraak in jaren (melktanden staan in maanden). */
export const inJaren = (waarde: number, eenheid: 'maand' | 'jaar') => (eenheid === 'maand' ? waarde / 12 : waarde)
export const vanJaren = (t: DoorbraakTand) => inJaren(t.doorbraak.van, t.doorbraak.eenheid)
export const totJaren = (t: DoorbraakTand) => inJaren(t.doorbraak.tot, t.doorbraak.eenheid)

export type DoorbraakRij = { id: string; fdi: number; naam: string; gebit: Tand['gebit']; kaak: Tand['kaak']; van: number; tot: number; eenheid: 'maand' | 'jaar'; vanJaren: number; totJaren: number; bron: string }

/** De doorbraaktabel: per gebit, in volgorde van doorbraak (bij gelijke tijd de onderkaak eerst, zoals H6 › 6.2). */
export function doorbraakTabel(tanden: DoorbraakTand[]): { melk: DoorbraakRij[]; definitief: DoorbraakRij[] } {
  const rij = (t: DoorbraakTand): DoorbraakRij => ({ id: t.id, fdi: t.fdi, naam: t.naam, gebit: t.gebit, kaak: t.kaak, van: t.doorbraak.van, tot: t.doorbraak.tot, eenheid: t.doorbraak.eenheid, vanJaren: vanJaren(t), totJaren: totJaren(t), bron: t.doorbraak.bron })
  const orde = (a: DoorbraakRij, b: DoorbraakRij) => a.vanJaren - b.vanJaren || a.totJaren - b.totJaren || (a.kaak === b.kaak ? a.fdi - b.fdi : a.kaak === 'onder' ? -1 : 1)
  return {
    melk: tanden.filter((t) => t.gebit === 'melk').map(rij).sort(orde),
    definitief: tanden.filter((t) => t.gebit === 'definitief').map(rij).sort(orde),
  }
}

type Opties = { drempel?: 'van' | 'tot' }
const doorgebroken = (t: DoorbraakTand, leeftijd: number, o: Opties) => leeftijd >= (o.drempel === 'tot' ? totJaren(t) : vanJaren(t))

/** Het type-record van de definitieve opvolger van een melktype (veld `opvolger`, anders het zelfde tweede cijfer). */
function opvolgerVan(t: DoorbraakTand, perId: Map<string, DoorbraakTand>): DoorbraakTand | undefined {
  return perId.get(t.opvolger ?? `t${kwadrant(t.fdi) - 4}${t.fdi % 10}`)
}

/** De FDI-nummers in de mond op een leeftijd (beide kanten, gesorteerd). */
export function aanwezigOp(tanden: DoorbraakTand[], leeftijdJaren: number, o: Opties = {}): number[] {
  const perId = new Map(tanden.map((t) => [t.id, t]))
  const uit: number[] = []
  for (const t of tanden) {
    if (!doorgebroken(t, leeftijdJaren, o)) continue
    if (t.gebit === 'melk') {
      const opv = opvolgerVan(t, perId)
      if (opv && doorgebroken(opv, leeftijdJaren, o)) continue
    }
    uit.push(...nummersVanType(t.id))
  }
  return uit.sort((a, b) => a - b)
}

/** Nog in het bot (niet doorgebroken) maar al aangelegd: de definitieve opvolgers van de melktanden in de mond. */
export function inHetBot(tanden: DoorbraakTand[], leeftijdJaren: number, o: Opties = {}): number[] {
  const mond = new Set(aanwezigOp(tanden, leeftijdJaren, o))
  return [...mond].filter((n) => n >= 50).map((n) => n - 40).filter((n) => !mond.has(n)).sort((a, b) => a - b)
}

export type Redenering = {
  /** leeftijd in jaren; null = niet te bepalen (bovengrens open) */
  ondergrens: number
  bovengrens: number | null
  /** de laatst doorgebroken tand (type-id) die de ondergrens geeft */
  laatst: DoorbraakTand | null
  /** de eerstvolgende tand die er nog niet is (type-id) en de bovengrens geeft */
  eerstOntbrekend: DoorbraakTand | null
  /** in woorden, voor de uitleg */
  tekst: string
}

const jaarTekst = (j: number) => (j < 2 && Math.abs(j * 12 - Math.round(j * 12)) < 1e-9 ? `${Math.round(j * 12)} maanden` : `${String(Math.round(j * 10) / 10).replace('.', ',')} jaar`)
const tijdTekst = (t: DoorbraakTand) => `${t.doorbraak.van === t.doorbraak.tot ? t.doorbraak.van : `${t.doorbraak.van}–${t.doorbraak.tot}`} ${t.doorbraak.eenheid === 'maand' ? 'maanden' : 'jaar'}`

/**
 * De redenering van H6 › 6.3: kijk eerst naar de definitieve tanden. De laatst doorgebroken tand geeft de ondergrens,
 * de eerstvolgende die nog niet doorgebroken is de bovengrens. Zonder definitieve tanden doe je hetzelfde met de
 * melktanden (en is de eerste definitieve tand de bovengrens zodra alle melktanden er zijn).
 * Een type telt als aanwezig zodra één van zijn twee nummers in de mond staat.
 */
export function redeneer(tanden: DoorbraakTand[], aanwezig: number[]): Redenering {
  const types = new Set(aanwezig.map(typeId))
  const def = tanden.filter((t) => t.gebit === 'definitief')
  const melk = tanden.filter((t) => t.gebit === 'melk')
  const metDef = def.some((t) => types.has(t.id))
  const groep = metDef ? def : melk
  const op = (a: DoorbraakTand, b: DoorbraakTand) => vanJaren(a) - vanJaren(b) || totJaren(a) - totJaren(b)
  const er = groep.filter((t) => types.has(t.id)).sort(op)
  const niet = groep.filter((t) => !types.has(t.id)).sort(op)
  const laatst = er.at(-1) ?? null
  // de eerste ontbrekende die NA de laatst doorgebroken komt (een vroegere die ontbreekt, is een uitzondering of al gewisseld)
  let eerst = niet.find((t) => !laatst || vanJaren(t) >= vanJaren(laatst)) ?? null
  if (!metDef && !eerst) eerst = [...def].sort(op)[0] ?? null // alle melktanden zijn er: de eerste definitieve tand is de grens
  const ondergrens = laatst ? vanJaren(laatst) : 0
  const bovengrens = eerst ? vanJaren(eerst) : null
  const delen: string[] = []
  if (laatst) delen.push(`De laatst doorgebroken tand is de ${laatst.naam} (${tijdTekst(laatst)}): ondergrens ${jaarTekst(ondergrens)}.`)
  else delen.push('Er zijn nog geen tanden doorgebroken.')
  if (eerst) delen.push(`De ${eerst.naam} (${tijdTekst(eerst)}) is er nog niet: bovengrens ${jaarTekst(bovengrens!)}.`)
  else delen.push('Alle tanden zijn er: geen bovengrens uit de doorbraaktijden.')
  return { ondergrens, bovengrens, laatst, eerstOntbrekend: eerst, tekst: delen.join(' ') }
}
