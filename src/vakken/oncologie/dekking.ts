// Dekking: komt elke Let op, tabelrij en vette term uit de samenvatting terug in de vragenbank?
// Gebruikt door de test (oncologie.test.ts) en door scripts/onco/rapporten.mjs (schrijft bronnen/oncologie/dekking.md).
import uitzonderingen from './data/dekking-uitzonderingen.json'
import { ELEMENTEN, FAMILIES, KRUIS, MISVATTINGEN, OEFENINGEN, OPEN, OUD, VRAGEN } from './kaarten'
import { LEERSTOF, nummer, plat, type Blok } from './inhoud'

export type Uitzonderingen = { letop: { id: string; reden: string }[]; tabelrij: { id: string; reden: string }[]; term: { id: string; reden: string }[] }
export const UITZONDERINGEN = uitzonderingen as Uitzonderingen

export const normaal = (t: string) => plat(t).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9α-ωβ%]+/g, ' ').trim()

/** Alle tekst van de bank per hoofdstuk (stam, opties, uitleg, termen, cellen, kernpunten). */
export function corpusPerHoofdstuk(): Map<number, string> {
  const m = new Map<number, string[]>()
  const voeg = (h: number, ...t: (string | undefined | string[])[]) => { const l = m.get(h) ?? []; for (const x of t) if (x) l.push(Array.isArray(x) ? x.join(' ') : x); m.set(h, l) }
  for (const v of [...VRAGEN, ...KRUIS]) { voeg(v.hoofdstuk, v.vraag, v.opties, v.waarom); for (const o of v.ook ?? []) voeg(o, v.vraag, v.opties, v.waarom) }
  for (const v of MISVATTINGEN) voeg(v.hoofdstuk, v.misvatting, v.juist, v.waarom)
  for (const v of OEFENINGEN) voeg(v.hoofdstuk, v.titel, v.uitleg, v.type === 'tabel' ? [...v.kolommen, ...v.rijen.flat()] : v.type === 'koppel' ? v.paren.flatMap((p) => [p.links, p.rechts]) : v.items)
  for (const v of ELEMENTEN) voeg(v.hoofdstuk, v.term, v.definitie, v.onderscheidt)
  for (const v of OPEN) voeg(v.hoofdstuk, v.vraag, v.modelantwoord, v.puntenlijst.map((p) => p.punt))
  for (const v of FAMILIES) voeg(v.hoofdstuk, v.titel, v.dimensies, v.leden.flatMap((l) => [l.naam, l.kenmerk, ...l.waarden]))
  for (const v of OUD) if (v.hoofdstuk) voeg(v.hoofdstuk, v.vraag, v.opties, v.waarom, v.modelantwoord, v.puntenlijst?.map((p) => p.punt))
  return new Map([...m].map(([h, l]) => [h, normaal(l.join(' '))]))
}

const cellen = (b: Blok): string[] => ('items' in b ? b.items : 'rijen' in b ? b.rijen.flat() : 'tekst' in b ? [b.tekst] : [])
const vet = (t: string) => [...t.matchAll(/\*\*([^*]{2,80})\*\*/g)].map((x) => x[1].replace(/^[\s:.!(]+|[\s:.,;!)]+$/g, '')).filter((x) => x.length >= 2 && !/^!!/.test(x))

export type DekkingHoofdstuk = {
  hoofdstuk: number
  letop: { id: string; tekst: string; gedekt: number }[]
  rijen: { id: string; tekst: string; gedekt: boolean }[]
  termen: { id: string; tekst: string; gedekt: boolean }[]
}

export function berekenDekking(): DekkingHoofdstuk[] {
  const corpus = corpusPerHoofdstuk()
  const letopDekking = new Map<string, number>()
  for (const s of [...VRAGEN, ...KRUIS, ...MISVATTINGEN]) if (s.letop) letopDekking.set(s.letop, (letopDekking.get(s.letop) ?? 0) + 1)
  return LEERSTOF.map((h) => {
    const n = nummer(h.id)
    const tekst = corpus.get(n) ?? ''
    const letop: DekkingHoofdstuk['letop'] = []
    const rijen: DekkingHoofdstuk['rijen'] = []
    const termen = new Map<string, DekkingHoofdstuk['termen'][number]>()
    for (const s of h.secties)
      for (const b of s.blokken) {
        if (b.t === 'callout' && b.soort === 'letop') { const id = `ON${n}-LO${letop.length + 1}`; letop.push({ id, tekst: plat(b.tekst).slice(0, 160), gedekt: letopDekking.get(id) ?? 0 }) }
        if (b.t === 'tabel') b.rijen.slice(1).forEach((r, k) => { const eerste = normaal(r[0] || r[1] || ''); if (eerste) rijen.push({ id: `ON${n}-${s.id}-r${k + 1}`, tekst: plat(r.join(' | ')).slice(0, 120), gedekt: tekst.includes(eerste) }) })
        for (const c of cellen(b)) for (const t of vet(c)) { const nt = normaal(t); if (nt.length >= 2 && !termen.has(nt)) termen.set(nt, { id: `ON${n}-t:${nt}`, tekst: t, gedekt: tekst.includes(nt) }) }
      }
    return { hoofdstuk: n, letop, rijen, termen: [...termen.values()] }
  })
}
