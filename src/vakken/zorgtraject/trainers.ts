// Trainers als "kaarten": één kaart-id per generator (zt:gen:<naam>), alleen logs (geen FSRS-schema), zoals de keuzeboom van biostatistiek.
import { db } from '../../lib/db'
import { logVan } from '../../lib/srs'
import { GENERATOREN } from './gen'
import { onderdeelVan, type Generator, type TrainerOpgave } from './types'

export const specVan = (g: Generator) => ({ id: g.id, hoofdstuk: `ZT${g.hoofdstuk}`, soort: g.vaardigheid, type: 'zorg', prof: onderdeelVan(g.hoofdstuk) })

/** Eén opgave afgewerkt: punten = fractie juiste stappen (bij de eerste poging). */
export async function logOpgave(o: TrainerOpgave, juist: number, ms: number, bron: 'sessie' | 'oefenen' | 'leren') {
  const g = GENERATOREN.find((x) => x.id === o.generator)
  if (!g) return
  const punten = juist / o.stappen.length
  await db.logs.add(logVan(specVan(g), punten === 1 ? 3 : punten >= 0.5 ? 2 : 1, punten, ms, bron, new Date()))
}

export type TrainerStand = { aantal: number; laatst: number; gemiddeld: number }

/** Per generator: hoe vaak, wanneer laatst, gemiddelde score van de laatste 5. */
export async function laadStand(): Promise<Map<string, TrainerStand>> {
  const logs = await db.logs.where('kaartId').startsWith('zt:gen:').toArray()
  const per = new Map<string, typeof logs>()
  for (const l of logs) per.set(l.kaartId, [...(per.get(l.kaartId) ?? []), l])
  const uit = new Map<string, TrainerStand>()
  for (const [id, ls] of per) {
    ls.sort((a, b) => a.ts - b.ts)
    const laatste = ls.slice(-5)
    uit.set(id, { aantal: ls.length, laatst: ls.at(-1)!.ts, gemiddeld: laatste.reduce((s, l) => s + l.punten, 0) / laatste.length })
  }
  return uit
}

/** Dagelijkse mix: nooit geoefende trainers eerst, dan zwakke (gemiddeld < 0,8), dan de langst niet geziene. */
export function kiesVoorSessie(stand: Map<string, TrainerStand>, n: number): { ids: string[]; nieuw: number; zwak: number; herhalen: number } {
  const nieuw = GENERATOREN.filter((g) => !stand.has(g.id))
  const oud = GENERATOREN.filter((g) => stand.has(g.id))
  const zwak = oud.filter((g) => stand.get(g.id)!.gemiddeld < 0.8).sort((a, b) => stand.get(a.id)!.gemiddeld - stand.get(b.id)!.gemiddeld)
  const rest = oud.filter((g) => !zwak.includes(g)).sort((a, b) => stand.get(a.id)!.laatst - stand.get(b.id)!.laatst)
  // nieuw en zwak afwisselen, zodat een sessie niet alleen uit nieuwe trainers bestaat
  const gekozen: Generator[] = []
  let i = 0
  while (gekozen.length < n && (nieuw.length || zwak.length || rest.length)) {
    const bron = i++ % 2 === 0 ? (nieuw.length ? nieuw : zwak.length ? zwak : rest) : zwak.length ? zwak : nieuw.length ? nieuw : rest
    gekozen.push(bron.shift()!)
  }
  return {
    ids: gekozen.map((g) => g.id),
    nieuw: gekozen.filter((g) => !stand.has(g.id)).length,
    zwak: gekozen.filter((g) => stand.has(g.id) && stand.get(g.id)!.gemiddeld < 0.8).length,
    herhalen: gekozen.filter((g) => stand.has(g.id) && stand.get(g.id)!.gemiddeld >= 0.8).length,
  }
}
