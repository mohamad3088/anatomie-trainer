// Doorbraak en leeftijd: drill per tand (mo:door:<tand>), generatoren met een SVG-tandenboog (mo:gen:leeftijd-*)
// en de vaste gevallen uit leeftijd.json (mo:gen:<geval-id>). De waarheid komt uit de doorbraaktijden van de
// tandrecords (doorbraak.ts): een tand is doorgebroken vanaf het begin van zijn doorbraaktijd. Puur.
import type { Rng } from '../../../lib/questions'
import { shuffle } from '../../../lib/questions'
import { aanwezigOp, inHetBot, redeneer, totJaren, vanJaren, type DoorbraakTand } from '../doorbraak'
import { geldig, isMelk, kaakVan, kwadrant, opvolger, plaats, spiegel, volledigeNaam, zijdePatient } from '../fdi'
import { kies, maakOpties, type Opgave, type Optie } from '../opgave'
import type { Leeftijdsgeval } from '../schema'

const BRON_TABEL = 'H6 › 6.2 doorbraaktijden'
const BRON_REDENEER = 'H6 › 6.3 leeftijdsbepaling'

const komma = (x: number) => String(Math.round(x * 10) / 10).replace('.', ',')
export const tijdTekst = (t: DoorbraakTand) => `${t.doorbraak.van === t.doorbraak.tot ? komma(t.doorbraak.van) : `${komma(t.doorbraak.van)}–${komma(t.doorbraak.tot)}`} ${t.doorbraak.eenheid === 'maand' ? 'maanden' : 'jaar'}`
/** Een leeftijdsvak in woorden: in maanden tot 2,5 jaar, daarna in jaren. */
export function vakTekst(lo: number, hi: number | null): string {
  if (hi === null) return `${komma(lo)} jaar of ouder`
  if (hi <= 2.5 + 1e-9) return `${komma(lo * 12)}–${komma(hi * 12)} maanden`
  return `${komma(lo)}–${komma(hi)} jaar`
}
export const leeftijdWoord = (a: number) => (a < 2 ? `${komma(a * 12)} maanden` : `${komma(a)} jaar`)

// ── drill per tand ─────────────────────────────────────────────────────────────────────────────────────────
export function doorbraakDrill(tanden: DoorbraakTand[], t: DoorbraakTand, rng: Rng, variant?: 'tijd' | 'volgorde' | 'opvolging'): Opgave | null {
  const zelfde = tanden.filter((x) => x.gebit === t.gebit && x.id !== t.id)
  const per = new Map(tanden.map((x) => [x.id, x]))
  const basis = { kaart: `mo:door:${t.id}`, soort: 'doorbraak' as const, hoofdstuk: 'MO6', bron: t.doorbraak.bron, tanden: [t.id] }
  const varianten = variant ? [variant] : shuffle(['tijd', 'volgorde', 'opvolging'] as const, rng)
  for (const v of varianten) {
    if (v === 'tijd') {
      // per tijd één afleider (de tanden met die tijd in de uitleg)
      const perTijd = new Map<string, DoorbraakTand[]>()
      for (const x of zelfde) if (tijdTekst(x) !== tijdTekst(t)) perTijd.set(tijdTekst(x), [...(perTijd.get(tijdTekst(x)) ?? []), x])
      const fout: Optie[] = shuffle([...perTijd], rng).map(([tijd, l]) => ({ id: tijd, tekst: tijd, juist: false, waarom: `Dat is de doorbraaktijd van de ${l.map((x) => x.naam).join(' en de ')}.` }))
      if (fout.length < 3) continue
      return { ...basis, titel: 'Doorbraaktijd', vraag: `Wanneer breekt de ${t.naam} door?`, opties: maakOpties({ id: tijdTekst(t), tekst: tijdTekst(t), juist: true }, fout, rng), uitleg: `De ${t.naam} breekt door op ${tijdTekst(t)}.` }
    }
    if (v === 'volgorde') {
      const later = zelfde.filter((x) => vanJaren(x) > vanJaren(t))
      const vroeger = zelfde.filter((x) => vanJaren(x) < vanJaren(t))
      const eerst = later.length >= 3 && (vroeger.length < 3 || rng() < 0.5)
      const pool = eerst ? later : vroeger
      if (pool.length < 3) continue
      // geen twee afleiders met dezelfde naam (beide kanten) en zo verschillend mogelijk in tijd
      const gekozen = shuffle(pool, rng).slice(0, 4)
      const fout: Optie[] = gekozen.map((x) => ({ id: x.id, tekst: x.naam, juist: false, waarom: `De ${x.naam} breekt ${eerst ? 'pas later' : 'al eerder'} door: ${tijdTekst(x)}.` }))
      return { ...basis, titel: 'Volgorde van doorbraak', vraag: `Welke van deze ${t.gebit === 'melk' ? 'melktanden' : 'definitieve tanden'} breekt het ${eerst ? 'eerst' : 'laatst'} door?`, opties: maakOpties({ id: t.id, tekst: t.naam, juist: true }, fout, rng), uitleg: `De ${t.naam} breekt door op ${tijdTekst(t)}; de andere ${eerst ? 'later' : 'eerder'}.`, tanden: [t.id, ...gekozen.map((x) => x.id)] }
    }
    // opvolging: melktand → opvolger, definitieve tand → voorganger
    const doel = t.gebit === 'melk' ? (t.opvolger ? per.get(t.opvolger) : undefined) : t.voorganger ? per.get(t.voorganger) : undefined
    if (!doel) continue
    const kand = tanden.filter((x) => x.gebit === doel.gebit && x.id !== doel.id && !x.kort)
    const rang = (x: DoorbraakTand) => (x.kaak === doel.kaak ? 0 : 1) + Math.abs(plaats(x.fdi) - plaats(doel.fdi)) / 10
    const gekozen = kand.sort((a, b) => rang(a) - rang(b)).slice(0, 6)
    const fout: Optie[] = shuffle(gekozen, rng).map((x) => ({
      id: x.id, tekst: x.naam, juist: false,
      waarom: t.gebit === 'melk'
        ? x.voorganger ? `De ${x.naam} volgt de ${per.get(x.voorganger)?.naam ?? x.voorganger} op (zelfde tweede cijfer).` : `De ${x.naam} heeft geen voorganger: hij komt achter de melktanden.`
        : `De ${x.naam} wordt opgevolgd door de ${per.get(x.opvolger ?? '')?.naam ?? 'tand met hetzelfde tweede cijfer'}.`,
    }))
    const vraag = t.gebit === 'melk' ? `Welke definitieve tand volgt de ${t.naam} op?` : `Welke melktand gaat de ${t.naam} vooraf?`
    return { ...basis, titel: 'Opvolging', vraag, opties: maakOpties({ id: doel.id, tekst: doel.naam, juist: true }, fout, rng), uitleg: `${t.gebit === 'melk' ? `De ${doel.naam} volgt de ${t.naam} op` : `De ${doel.naam} gaat de ${t.naam} vooraf`}: zelfde tweede cijfer, melk = kwadrant + 4.`, bron: 'H1 › 1.2; H6', tanden: [t.id, doel.id] }
  }
  return null
}

// ── leeftijdsvakken ────────────────────────────────────────────────────────────────────────────────────────
export type Vak = { lo: number; hi: number | null; tekst: string }
/** De leeftijdsvakken waarin het gebit gelijk blijft: tussen twee opeenvolgende doorbraaktijden (begin). */
export function vakken(tanden: DoorbraakTand[]): Vak[] {
  const b = [...new Set(tanden.map((t) => Math.round(vanJaren(t) * 1e6) / 1e6))].sort((x, y) => x - y)
  return b.map((lo, i) => ({ lo, hi: b[i + 1] ?? null, tekst: vakTekst(lo, b[i + 1] ?? null) }))
}
const midden = (v: Vak) => (v.hi === null ? v.lo + 1 : (v.lo + v.hi) / 2)

/** Het gebit op een leeftijd: in de mond, in het bot en de redenering. */
export function gebitOp(tanden: DoorbraakTand[], leeftijd: number) {
  const aanwezig = aanwezigOp(tanden, leeftijd)
  return { aanwezig, inBot: inHetBot(tanden, leeftijd), redenering: redeneer(tanden, aanwezig) }
}

const genBasis = (naamGen: string) => ({ kaart: `mo:gen:${naamGen}`, soort: 'doorbraak' as const, hoofdstuk: 'MO6' })

/** "Hoe oud is dit kind?" bij een getekend gebit. */
export function hoeOud(tanden: DoorbraakTand[], rng: Rng): Opgave {
  const vs = vakken(tanden).filter((v) => v.hi !== null)
  const i = Math.floor(rng() * vs.length)
  const v = vs[i]
  const g = gebitOp(tanden, midden(v))
  const r = g.redenering
  const buren = shuffle(vs.map((x, j) => ({ x, j })).filter(({ j }) => j !== i && Math.abs(j - i) <= 3), rng).sort((a, b) => Math.abs(a.j - i) - Math.abs(b.j - i))
  const fout: Optie[] = buren.map(({ x, j }) => ({
    id: x.tekst, tekst: x.tekst, juist: false,
    waarom: j < i
      ? `Te jong: de ${r.laatst?.naam ?? 'laatst doorgebroken tand'} (${r.laatst ? tijdTekst(r.laatst) : ''}) staat er al, dus minstens ${leeftijdWoord(r.ondergrens)}.`
      : `Te oud: de ${r.eerstOntbrekend?.naam ?? 'volgende tand'} (${r.eerstOntbrekend ? tijdTekst(r.eerstOntbrekend) : ''}) is er nog niet${r.bovengrens !== null ? `, dus jonger dan ${leeftijdWoord(r.bovengrens)}` : ''}.`,
  }))
  return {
    ...genBasis('leeftijd-hoeoud'), titel: 'Hoe oud?', vraag: 'Hoe oud is dit kind ongeveer? (gestippeld = nog in het bot)',
    opties: maakOpties({ id: v.tekst, tekst: v.tekst, juist: true }, fout, rng),
    uitleg: r.tekst, bron: `${BRON_REDENEER}; ${BRON_TABEL}`, boog: { aanwezig: g.aanwezig, inBot: g.inBot, labels: false }, tanden: [],
  }
}

const KW_NAAM: Record<number, string> = { 1: 'rechterbovenkwadrant', 2: 'linkerbovenkwadrant', 3: 'linkeronderkwadrant', 4: 'rechteronderkwadrant' }
/** De tanden van een gebit in één kwadrant (1–4), melk en definitief samen, van de middellijn naar achter. */
export function inKwadrant(aanwezig: number[], kw: number): number[] {
  return aanwezig.filter((n) => kwadrant(n) === kw || kwadrant(n) === kw + 4).sort((a, b) => plaats(a) - plaats(b) || a - b)
}
const reeks = (l: number[]) => l.join(', ')

/** "Welke tanden zijn aanwezig in dit kwadrant?" met 5 FDI-reeksen. */
export function kwadrantVraag(tanden: DoorbraakTand[], rng: Rng): Opgave | null {
  const vs = vakken(tanden).filter((v) => v.hi !== null && v.lo >= 1)
  for (let poging = 0; poging < 20; poging++) {
    const i = Math.floor(rng() * vs.length)
    const kw = 1 + Math.floor(rng() * 4)
    const g = gebitOp(tanden, midden(vs[i]))
    const juist = inKwadrant(g.aanwezig, kw)
    if (juist.length < 3) continue
    const fout: Optie[] = []
    const voeg = (l: number[], waarom: string) => { if (l.length) fout.push({ id: reeks(l), tekst: reeks(l), juist: false, waarom }) }
    voeg(juist.map(spiegel), `Dat zijn de nummers van de andere kant: kwadrant ${kw} is de ${zijdePatient(kw * 10 + 1) === 'rechts' ? 'rechter' : 'linker'}kant van de patiënt (je kijkt naar de patiënt).`)
    // één tand van melk naar definitief (of omgekeerd)
    const wissel = shuffle(juist.filter((n) => (isMelk(n) ? geldig(n - 40) : plaats(n) <= 5)), rng)[0]
    if (wissel) voeg(juist.map((n) => (n === wissel ? (isMelk(n) ? n - 40 : n + 40) : n)), `Op de plaats van ${wissel} staat een ${isMelk(wissel) ? 'melktand' : 'definitieve tand'} (kijk naar de kleur): ${wissel}.`)
    for (const j of [i + 1, i - 1, i + 2, i - 2]) {
      if (j < 0 || j >= vs.length) continue
      const l = inKwadrant(gebitOp(tanden, midden(vs[j])).aanwezig, kw)
      voeg(l, `Dat gebit hoort bij ${vs[j].tekst}, niet bij dit kind.`)
    }
    const ander = kw === 1 ? 4 : kw === 4 ? 1 : kw === 2 ? 3 : 2
    voeg(inKwadrant(g.aanwezig, ander), `Dat is de ${kaakVan(ander * 10 + 1) === 'boven' ? 'boven' : 'onder'}kaak (kwadrant ${ander}).`)
    const opties = maakOpties({ id: reeks(juist), tekst: reeks(juist), juist: true }, fout.filter((f) => f.id !== reeks(juist)), rng)
    if (opties.length < 4) continue
    return {
      ...genBasis('leeftijd-kwadrant'), titel: 'Tanden in een kwadrant',
      vraag: `Welke tanden staan er in het ${KW_NAAM[kw]} (kwadrant ${kw}/${kw + 4})? Melktanden zijn lichtblauw, definitieve tanden wit.`,
      opties, uitleg: `In het ${KW_NAAM[kw]}: ${reeks(juist)}. Definitieve tanden krijgen kwadrant ${kw}, melktanden kwadrant ${kw + 4}.`,
      bron: 'H1 › 1.2; H6 › 6.3', boog: { aanwezig: g.aanwezig, inBot: g.inBot, labels: false }, tanden: [],
    }
  }
  return null
}

/** "Welke definitieve tand zit klaar onder 74?" */
export function onderVraag(tanden: DoorbraakTand[], rng: Rng): Opgave {
  const melk = [5, 6, 7, 8].flatMap((k) => [1, 2, 3, 4, 5].map((p) => k * 10 + p))
  const m = kies(melk, rng)
  const opv = opvolger(m)!
  const k = kwadrant(opv)
  const p = plaats(opv)
  const andereKaak = (k === 1 ? 4 : k === 4 ? 1 : k === 2 ? 3 : 2) * 10 + p
  const fout: Optie[] = [
    { id: String(spiegel(opv)), tekst: String(spiegel(opv)), juist: false, waarom: `${spiegel(opv)} zit aan de andere kant, onder ${spiegel(m)}.` },
    { id: String(andereKaak), tekst: String(andereKaak), juist: false, waarom: `${andereKaak} zit in de andere kaak, onder ${andereKaak + 40}.` },
    ...[p - 1, p + 1, p + 2].filter((q) => q >= 1 && q <= 8).map((q) => {
      const n = k * 10 + q
      return { id: String(n), tekst: String(n), juist: false, waarom: q <= 5 ? `${n} zit onder ${n + 40}, niet onder ${m}.` : `${n} is een molaar: die heeft geen melkvoorganger.` }
    }),
  ]
  const tm = tanden.find((t) => t.id === `t${(kwadrant(m) === 6 ? 5 : kwadrant(m) === 7 ? 8 : kwadrant(m))}${plaats(m)}`)
  const leeftijd = tm ? Math.max(vanJaren(tm) + 0.01, 5) : 5
  const g = gebitOp(tanden, leeftijd)
  return {
    ...genBasis('leeftijd-onder'), titel: 'Wat zit eronder?', vraag: `Welke definitieve tand zit klaar onder tandnummer ${m}?`,
    opties: maakOpties({ id: String(opv), tekst: String(opv), juist: true }, shuffle(fout, rng), rng),
    uitleg: `${m} is de ${volledigeNaam(m)}. Melk = definitief + 40 (zelfde tweede cijfer): eronder zit ${opv}, de ${volledigeNaam(opv)}.`,
    bron: 'H1 › 1.2; H6 › 6.6; Z2 A2', boog: { aanwezig: g.aanwezig.includes(m) ? g.aanwezig : [...g.aanwezig, m], inBot: [...new Set([...g.inBot, opv])], labels: false, markeer: [m] }, tanden: [],
  }
}

/** "Wat breekt door distaal van 65 op 7 jaar?" */
export function distaalVraag(tanden: DoorbraakTand[], rng: Rng): Opgave {
  const kw = 1 + Math.floor(rng() * 4)
  const geval = rng() < 0.6 ? 'melk' : 'molaar'
  const ref = geval === 'melk' ? (kw + 4) * 10 + 5 : kw * 10 + 6
  const juist = geval === 'melk' ? kw * 10 + 6 : kw * 10 + 7
  const leeftijd = geval === 'melk' ? kies([6, 7], rng) : kies([12, 13], rng)
  const per = new Map(tanden.map((t) => [t.id, t]))
  const tijd = (n: number) => {
    const t = per.get(`t${[1, 2, 5, 6].includes(kwadrant(n)) ? (isMelk(n) ? 5 : 1) : isMelk(n) ? 8 : 4}${plaats(n)}`)
    return t ? tijdTekst(t) : '?'
  }
  const kand = geval === 'melk' ? [kw * 10 + 4, kw * 10 + 5, kw * 10 + 7, (kw + 4) * 10 + 4] : [kw * 10 + 5, kw * 10 + 8, (kw + 4) * 10 + 5, spiegel(juist)]
  const tekst = (n: number) => `${volledigeNaam(n)} (${n})`
  const fout: Optie[] = kand.map((n) => ({
    id: String(n), tekst: tekst(n), juist: false,
    waarom: n === spiegel(juist) ? `Dat is de andere kant van de mond.` : isMelk(n) ? `Die staat mesiaal van ${ref} en is er al lang (${tijd(n)}).` : plaats(n) <= 5 ? `Een premolaar breekt door op ${tijd(n)} en komt onder een melkmolaar, niet erachter.` : `Die breekt pas door op ${tijd(n)}.`,
  }))
  const g = gebitOp(tanden, leeftijd - 0.01)
  return {
    ...genBasis('leeftijd-distaal'), titel: 'Wat breekt er achter door?',
    vraag: `Welke tand breekt door distaal van ${ref} op ${leeftijd}-jarige leeftijd?`,
    opties: maakOpties({ id: String(juist), tekst: tekst(juist), juist: true }, fout, rng),
    uitleg: geval === 'melk' ? `De eerste definitieve molaar (${juist}) breekt door op ${tijd(juist)}, achter de tweede melkmolaar; hij heeft geen voorganger.` : `De tweede molaar (${juist}) breekt door op ${tijd(juist)}, achter de eerste molaar.`,
    bron: `Z2 A1; ${BRON_TABEL}`, boog: { aanwezig: g.aanwezig, inBot: g.inBot, labels: true, markeer: [ref] }, tanden: [],
  }
}

/** Leeftijden waarop geen enkele tand aan het doorbreken is (dan is het aantal eenduidig). */
export function veiligeLeeftijden(tanden: DoorbraakTand[]): number[] {
  const kand = [...Array.from({ length: 70 }, (_, i) => (i + 3) / 12), 13.5, 14, 14.5, 15, 15.5, 16]
  return kand.filter((a) => tanden.every((t) => a < vanJaren(t) - 1e-9 || a > totJaren(t) + 1e-9))
}
/** "Hoeveel tanden staan er in de mond van een kind van 3 jaar?" */
export function aantalVraag(tanden: DoorbraakTand[], rng: Rng): Opgave {
  const lijst = veiligeLeeftijden(tanden).map((a) => ({ a, n: aanwezigOp(tanden, a).length }))
  const { a, n } = kies(lijst, rng)
  const perAantal = new Map<number, number>()
  for (const x of shuffle(lijst, rng)) if (x.n !== n && !perAantal.has(x.n)) perAantal.set(x.n, x.a)
  const fout: Optie[] = [...perAantal].sort((x, y) => Math.abs(x[0] - n) - Math.abs(y[0] - n)).slice(0, 4).map(([m, b]) => ({ id: String(m), tekst: String(m), juist: false, waarom: `${m} tanden staan er op ${leeftijdWoord(b)}.` }))
  const g = gebitOp(tanden, a)
  return {
    ...genBasis('leeftijd-aantal'), titel: 'Hoeveel tanden?', vraag: `Hoeveel tanden zijn er zichtbaar in de mond van een kind van ${leeftijdWoord(a)}?`,
    opties: maakOpties({ id: String(n), tekst: String(n), juist: true }, fout, rng),
    uitleg: `Op ${leeftijdWoord(a)} staan er ${n} tanden in de mond. ${g.redenering.tekst}`, bron: `${BRON_TABEL}; Z2 A4`, tanden: [],
  }
}

export const LEEFTIJD_GENERATOREN = [
  { id: 'leeftijd-hoeoud', naam: 'Hoe oud?', maak: (t: DoorbraakTand[], r: Rng) => hoeOud(t, r) },
  { id: 'leeftijd-kwadrant', naam: 'Tanden in een kwadrant', maak: kwadrantVraag },
  { id: 'leeftijd-onder', naam: 'Wat zit eronder?', maak: (t: DoorbraakTand[], r: Rng) => onderVraag(t, r) },
  { id: 'leeftijd-distaal', naam: 'Wat breekt er achter door?', maak: (t: DoorbraakTand[], r: Rng) => distaalVraag(t, r) },
  { id: 'leeftijd-aantal', naam: 'Hoeveel tanden?', maak: (t: DoorbraakTand[], r: Rng) => aantalVraag(t, r) },
] as const

// ── vaste gevallen ─────────────────────────────────────────────────────────────────────────────────────────
export function geval(tanden: DoorbraakTand[], g: Leeftijdsgeval, rng: Rng): Opgave | null {
  const inBot = g.aanwezig.filter(isMelk).map((n) => n - 40).filter((n) => !g.aanwezig.includes(n))
  const basis = { ...genBasis(g.id), titel: 'Leeftijd schatten', bron: g.bron, teControleren: g.teControleren, tanden: [] as string[], uitleg: g.redenering }
  const vraag = g.vraag ?? 'Hoe oud is dit kind ongeveer?'
  const boog = g.beeld ? undefined : { aanwezig: g.aanwezig, inBot, labels: false }
  if (g.opties) {
    if (g.opties.length < 4) return null
    return { ...basis, vraag, beeld: g.beeld, boog, opties: shuffle(g.opties.map((o, i) => ({ id: `o${i}`, tekst: o.tekst, juist: o.juist, waarom: o.waarom ?? (o.juist ? undefined : 'Past niet bij de redenering hieronder.') })), rng) }
  }
  const juist = vakTekst(g.leeftijdVan, g.leeftijdTot)
  const vs = vakken(tanden).filter((v) => v.hi !== null && (v.hi <= g.leeftijdVan + 1e-9 || v.lo >= g.leeftijdTot - 1e-9))
  const afstand = (v: Vak) => Math.min(Math.abs(v.hi! - g.leeftijdVan), Math.abs(v.lo - g.leeftijdTot))
  const fout: Optie[] = vs.sort((a, b) => afstand(a) - afstand(b)).slice(0, 4).map((v) => ({
    id: v.tekst, tekst: v.tekst, juist: false,
    waarom: v.hi! <= g.leeftijdVan + 1e-9 ? `Te jong: dit gebit past pas vanaf ${leeftijdWoord(g.leeftijdVan)}.` : `Te oud: dit gebit past tot ${leeftijdWoord(g.leeftijdTot)}.`,
  }))
  return { ...basis, vraag, beeld: g.beeld, boog, opties: maakOpties({ id: juist, tekst: juist, juist: true }, fout, rng) }
}

