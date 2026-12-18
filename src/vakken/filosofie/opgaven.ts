// Van een oefenbaar item (kaart + vorm) naar de concrete opgave die de weergave toont. Alle waarheid komt uit de bank.
import { shuffle, type Rng } from '../../lib/questions'
import { BEGRIPPEN, BEGRIPPEN_PER_FAMILIE, BEGRIPPEN_PER_HOOFDSTUK, BEGRIP_BY_ID, EXAMEN, STELLING_BY_ID, examenItem, type BegripH } from './bank'
import { normaliseer } from './controleer'
import { GENERATOR_BY_ID } from './gen/stelling'
import type { Item } from './kaarten'
import { minstGezien } from './opslag'
import type { StellingOpgave } from './types'

export type MkOptie = { id: string; tekst: string; juist: boolean; waarom: string }
export type InvulOpgave = {
  soort: 'invul'
  kaartId: string
  label: string
  begrip: BegripH
  /** zin met precies één ___ */
  tekst: string
  bron: string
  /** welke zin (voor `filo:gezien`) */
  variant: string
  antwoord: { begrip: string; varianten: string[] }
  woorden: number
  /** extra uitleg (voorbeeldexamen) */
  uitleg?: string
}
export type OmgekeerdOpgave = { soort: 'omgekeerd'; kaartId: string; label: string; begrip: BegripH; opties: MkOptie[] }
export type StellingKaartOpgave = { soort: 'stelling'; kaartId: string; label: string; stelling: StellingOpgave }
export type Opgave = InvulOpgave | OmgekeerdOpgave | StellingKaartOpgave

/** Alle begrippen en varianten van de bank: een spelfout die op een van deze lijkt, is een ander begrip. */
export const ALLE_VORMEN: string[] = [...new Set(BEGRIPPEN.flatMap((b) => [b.begrip, ...b.varianten]))]
export const anderVoor = (b: { begrip: string; varianten: string[] }) => {
  const eigen = new Set([b.begrip, ...b.varianten].map(normaliseer))
  return ALLE_VORMEN.filter((v) => !eigen.has(normaliseer(v)))
}

const hNr = (h: string) => h.replace('FI', 'H')

/** De gat-zin van een invulkaart: de minst geziene zin eerst. */
export function invulOpgave(b: BegripH, rng: Rng, kaartId = `fi:beg:${b.id}`): InvulOpgave {
  const variant = minstGezien(kaartId, b.zinnen.map((_, i) => String(i)), rng)
  const zin = b.zinnen[Number(variant)]
  return { soort: 'invul', kaartId, label: `Invulvraag · ${hNr(b.hoofdstuk)}`, begrip: b, tekst: zin.tekst, bron: zin.bron, variant, antwoord: { begrip: b.begrip, varianten: b.varianten }, woorden: b.woorden }
}

/** Omgekeerd: begrip → kies de omschrijving uit 4. Afleiders uit dezelfde familie, anders (aangevuld) uit hetzelfde hoofdstuk. */
export function omgekeerdOpties(b: BegripH, rng: Rng): MkOptie[] {
  const gezien = new Set([normaliseer(b.omschrijving)])
  const naam = normaliseer(b.begrip)
  const kandidaten = [
    ...shuffle((b.familie ? BEGRIPPEN_PER_FAMILIE.get(b.familie) ?? [] : []).filter((x) => x.id !== b.id), rng),
    ...shuffle((BEGRIPPEN_PER_HOOFDSTUK.get(b.hoofdstuk) ?? []).filter((x) => x.id !== b.id), rng),
  ]
  const afleiders: BegripH[] = []
  for (const x of kandidaten) {
    const o = normaliseer(x.omschrijving)
    if (gezien.has(o) || o.includes(naam)) continue
    gezien.add(o)
    afleiders.push(x)
    if (afleiders.length === 3) break
  }
  const opties = [
    { tekst: b.omschrijving, juist: true, waarom: `dat is de omschrijving van «${b.begrip}».` },
    ...afleiders.map((x) => ({ tekst: x.omschrijving, juist: false, waarom: `dat is de omschrijving van «${x.begrip}».` })),
  ]
  return shuffle(opties, rng).map((o, i) => ({ ...o, id: `o${i}` }))
}

export function maakOpgave(item: Item, rng: Rng): Opgave | null {
  const [soort, rest] = [item.kaartId.split(':')[1], item.kaartId.split(':').slice(2).join(':')]
  if (soort === 'beg') {
    const b = BEGRIP_BY_ID.get(rest)
    if (!b) return null
    if (item.vorm === 'omgekeerd') return { soort: 'omgekeerd', kaartId: item.kaartId, label: `Omgekeerd · ${hNr(b.hoofdstuk)}`, begrip: b, opties: omgekeerdOpties(b, rng) }
    return invulOpgave(b, rng)
  }
  if (soort === 'stel') {
    const s = STELLING_BY_ID.get(rest)
    return s ? { soort: 'stelling', kaartId: item.kaartId, label: `Stelling · ${hNr(s.hoofdstuk)}`, stelling: s } : null
  }
  if (soort === 'gen') {
    const g = GENERATOR_BY_ID.get(item.kaartId)
    return g ? { soort: 'stelling', kaartId: item.kaartId, label: g.titel, stelling: g.maak(rng, 2) } : null
  }
  if (soort === 'ex') {
    const v = EXAMEN.vragen.find((x) => `${x.zitting}-${x.nr}` === rest)
    const x = v ? examenItem(v) : null
    if (!v || !x) return null
    const label = `Voorbeeldexamen · ${v.z2 ?? `vraag ${v.nr}`}`
    if (x.vorm === 'invul') {
      // "… …" = twee stippellijnen op het examen: samen één gat (het aantal woorden komt uit `woorden`)
      const puntjes = /(?:…|\.\.\.)(?:\s*(?:…|\.\.\.))*/
      const tekst = v.tekst.includes('___') ? v.tekst : puntjes.test(v.tekst) ? v.tekst.replace(new RegExp(`\\s*${puntjes.source}\\s*$`), ' ___.').replace(puntjes, '___') : `${v.tekst} ___`
      return {
        soort: 'invul',
        kaartId: item.kaartId,
        label,
        begrip: x.begrip,
        tekst,
        bron: v.bron,
        variant: 'examen',
        antwoord: { begrip: v.antwoord ?? x.begrip.begrip, varianten: v.varianten ?? x.begrip.varianten },
        woorden: v.woorden ?? x.begrip.woorden,
        uitleg: v.uitleg,
      }
    }
    if (x.vorm === 'stelling') return { soort: 'stelling', kaartId: item.kaartId, label, stelling: { ...x.stelling, id: item.kaartId } }
  }
  return null
}
