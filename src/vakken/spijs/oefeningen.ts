// Matrixtrainer en beslisbomen: zuivere functies op OEFENINGEN_H*.json en ALGORITMES.json.
// Een tabel wordt per kolom een matrix (elke rij: kies de juiste cel uit de waarden van die kolom);
// een koppeling wordt één matrix; een volgorde een sleepvraag.
import { shuffle, type Rng, type Vraag } from '../../lib/questions'
import { docentVan } from './inhoud'
import { SPIJS_TYPE } from './kaarten'
import type { Algoritme, Oefening } from './types'

export const oefKaartId = (id: string, kolom?: number) => `sp:oef:${id.replace(/^sp-oef-/, '')}${kolom === undefined ? '' : `:k${kolom}`}`
export const algKaartId = (id: string) => `sp:alg:${id}`

const kader = (o: Oefening, id: string) => ({
  kaartId: id, type: SPIJS_TYPE, hoofdstuk: `SP${o.hoofdstuk}`, prof: docentVan(o.hoofdstuk), soort: 'overig' as const,
  typeLabel: o.type === 'volgorde' ? 'Volgorde' : 'Matrix', hoofdstukLabel: `H${o.hoofdstuk} · ${docentVan(o.hoofdstuk)}`,
  lees: { sectie: o.sectie, basis: '/spijs' }, bron: o.bron || `Samenvatting H${o.hoofdstuk}, “${o.kop}”`, teControleren: o.teControleren ? 'Deze oefening is nog niet nagekeken.' : undefined,
})

/** de kolommen van een tabel die als vraag bruikbaar zijn: minstens 2 verschillende waarden */
export const vraagKolommen = (o: Extract<Oefening, { type: 'tabel' }>) => o.kolommen.map((_, k) => k).filter((k) => k > 0 && new Set(o.rijen.map((r) => r[k]).filter(Boolean)).size >= 2)

/** alle oefenvragen van één oefening (tabel: één per bruikbare kolom) */
export function oefVragen(o: Oefening, rng: Rng): Vraag[] {
  if (o.type === 'volgorde') {
    return [{ ...kader(o, oefKaartId(o.id)), vorm: 'volgorde', prompt: o.titel, sub: o.uitleg || 'Zet in de juiste volgorde.', items: shuffle(o.items, rng), juisteVolgorde: o.items, antwoordTekst: o.items.map((x, i) => `${i + 1}. ${x}`).join('  ') }]
  }
  if (o.type === 'koppel') {
    const rechts = [...new Set(o.paren.map((p) => p.rechts))]
    return [{ ...kader(o, oefKaartId(o.id)), vorm: 'matrix', prompt: o.titel, sub: o.uitleg || 'Koppel elk links-deel aan het juiste rechts-deel.', matrix: shuffle(o.paren, rng).map((p) => ({ label: p.links, opties: shuffle(rechts, rng), juist: p.rechts })), antwoordTekst: o.paren.map((p) => `${p.links}: ${p.rechts}`).join(' · ') }]
  }
  return vraagKolommen(o).map((k) => {
    const waarden = [...new Set(o.rijen.map((r) => r[k]).filter(Boolean))]
    const rijen = o.rijen.filter((r) => r[k])
    return {
      ...kader(o, oefKaartId(o.id, k)), vorm: 'matrix' as const, prompt: `${o.titel}: ${o.kolommen[k]}`, sub: `Kies per ${o.kolommen[0] ? o.kolommen[0].toLowerCase() : 'rij'} de juiste ${o.kolommen[k].toLowerCase()}.`,
      matrix: shuffle(rijen, rng).map((r) => ({ label: r[0], opties: shuffle(waarden, rng), juist: r[k] })),
      antwoordTekst: rijen.map((r) => `${r[0]}: ${r[k]}`).join(' · '),
      uitleg: o.uitleg || undefined,
    }
  })
}

/** controle van een beslisboom: elke stap bereikbaar, elke niet-eindstap 3–4 opties met precies één juiste die verder gaat */
export function controleerAlgoritme(a: Algoritme): string[] {
  const fouten: string[] = []
  if (!a.stappen[a.start]) return [`startstap ${a.start} ontbreekt`]
  const gezien = new Set<string>()
  const rij = [a.start]
  while (rij.length) {
    const id = rij.shift()!
    if (gezien.has(id)) continue
    gezien.add(id)
    const s = a.stappen[id]
    if (!s) { fouten.push(`stap ${id} ontbreekt`); continue }
    if (s.einde) { if (!s.conclusie) fouten.push(`eindstap ${id} zonder conclusie`); continue }
    const o = s.opties ?? []
    if (o.length < 3 || o.length > 4) fouten.push(`stap ${id}: ${o.length} opties`)
    const j = o.filter((x) => x.juist)
    if (j.length !== 1) fouten.push(`stap ${id}: ${j.length} juiste opties`)
    for (const x of o) if (x.naar) rij.push(x.naar)
    if (j[0] && !j[0].naar) fouten.push(`stap ${id}: juiste optie zonder vervolg`)
  }
  for (const id of Object.keys(a.stappen)) if (!gezien.has(id)) fouten.push(`stap ${id} is niet bereikbaar`)
  return fouten
}

/** het juiste pad van start tot einde */
export function juistPad(a: Algoritme): string[] {
  const pad: string[] = []
  let id: string | undefined = a.start
  while (id && !pad.includes(id)) {
    pad.push(id)
    const s: Algoritme['stappen'][string] | undefined = a.stappen[id]
    if (!s || s.einde) break
    id = s.opties?.find((x) => x.juist)?.naar
  }
  return pad
}
