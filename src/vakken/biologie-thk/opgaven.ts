// Alle oefenvormen van Biologie THK als één `Opgave`: oude vragen, stellingen (juist/fout en "welke is fout?"),
// begrippen (meerkeuze), wat-als-vragen uit de netwerken en labowaarden → oorzaak. De waarheid komt uit de bank
// (bank/*.json) en uit netwerk.ts. Generatoren zijn `(rng, moeilijkheid) => Opgave | null` zonder eigen toeval.
import { mulberry32, shuffle, type Rng } from '../../lib/questions'
import { BEGRIPPEN, OUD, STELLINGEN, isJuistFout, sectieId, type Begrip, type OudSoort, type OudVraag, type Stelling } from './bank'
import { GENERATOREN, OUD_VISUEEL } from './gen'
import type { Visueel } from './gen/visueel'
import { INGREPEN, NETWERKEN, PATRONEN, PIJL, WERKWOORD, bronSectie, gevolgTekst, hoofdletter, pastOok, verschillen, type Gevolg, type Ingreep, type Netwerk, type Patroon, type Richting } from './netwerk'

export type Optie = { id: string; tekst: string; juist: boolean; waarom: string; betekenis?: string }
export type Herkomst = 'oud' | 'stelling' | 'welkefout' | 'begrip' | 'watals' | 'labo' | 'grafiek' | 'reken' | 'herken' | 'experiment' | 'volgorde'
export type Opgave = {
  /** log-id (= kaart-id als er een schema is); nooit hernoemen */
  id: string
  herkomst: Herkomst
  hoofdstuk: string
  sectie: string
  /** soort voor de heatmap (feit, gevolg, beeld, stelling, volgorde, experiment, rekenen) */
  soort: OudSoort
  label: string
  stam: string
  /** waarden (labo) of andere vaste lijst boven de vraag */
  waarden?: { naam: string; pijl: string }[]
  figuur?: { dia: string | null; beschrijving: string }
  /** eigen SVG (gen/visueel.ts, getekend door ui/Visueel.tsx); gaat voor `figuur` */
  visueel?: Visueel
  /** na het antwoord: schuifjes om zelf te verkennen */
  verkenner?: 'o2'
  /** sleeplijst: de juiste volgorde en de geschudde begintoestand (dan zijn `opties` leeg) */
  volgorde?: string[]
  items?: string[]
  opties: Optie[]
  uitleg: string
  tand: boolean
  teControleren?: string
  chips: string[]
}

export const HERKOMST_NAAM: Record<Herkomst, string> = {
  oud: 'Oude examenvragen', stelling: 'Stellingen: juist of fout', welkefout: 'Welke stelling is fout?', begrip: 'Begrippen', watals: 'Wat als?', labo: 'Labowaarden → oorzaak',
  grafiek: 'Grafieken', reken: 'Rekenen', herken: 'Herkennen (embryo, structuur)', experiment: 'Experimenten', volgorde: 'Volgorde (sleeplijst)',
}

const letters = 'abcdefgh'

// ---------- oude vragen ----------
export function oudOpgave(o: OudVraag, rng: Rng): Opgave {
  const opties = o.opties.map((x, i) => ({ id: letters[i], tekst: x.tekst, juist: x.juist, waarom: x.waarom }))
  const chips = [o.zitting]
  if (o.klassieker) chips.push('klassieker')
  if (o.eigenUitwerking) chips.push('eigen uitwerking')
  if (o.onvolledig) chips.push('onvolledig overgeleverd')
  return {
    id: o.id, herkomst: 'oud', hoofdstuk: o.hoofdstuk, sectie: sectieId(o), soort: o.soort, label: `Oude vraag ${o.nr}`, stam: o.stam,
    figuur: o.figuur ? { dia: o.figuur.diaSuggestie, beschrijving: o.figuur.beschrijving } : undefined, visueel: OUD_VISUEEL[o.nr],
    opties: isJuistFout(o) ? opties : shuffle(opties, rng), uitleg: o.uitleg, tand: o.tand, teControleren: o.teControleren ? o.reden ?? 'te controleren' : undefined, chips,
  }
}

// ---------- stellingen ----------
const ST_PER_H = new Map<string, Stelling[]>()
for (const s of STELLINGEN) ST_PER_H.set(s.hoofdstuk, [...(ST_PER_H.get(s.hoofdstuk) ?? []), s])

export function stellingOpgave(s: Stelling): Opgave {
  return {
    id: s.id, herkomst: 'stelling', hoofdstuk: s.hoofdstuk, sectie: sectieId(s), soort: 'stelling', label: 'Juist of fout?', stam: s.tekst,
    opties: [
      { id: 'j', tekst: 'Juist', juist: s.juist, waarom: s.waarom },
      { id: 'f', tekst: 'Fout', juist: !s.juist, waarom: s.waarom },
    ],
    uitleg: s.waarom, tand: s.tand, teControleren: s.teControleren ? s.reden ?? 'te controleren' : undefined, chips: [],
  }
}

/** Mogen deze stellingen samen in één vraag? Nooit een stelling met haar spiegel. */
export const zonderSpiegels = (lijst: Stelling[]) => lijst.every((a) => lijst.every((b) => a === b || (a.spiegel !== b.id && b.spiegel !== a.id)))

/** "Welke stelling is fout?": de foute stelling + 3 juiste uit hetzelfde hoofdstuk, nooit een spiegelpaar samen. */
export function welkeFoutOpgave(fout: Stelling, rng: Rng): Opgave | null {
  if (fout.juist || fout.teControleren) return null
  const gekozen: Stelling[] = [fout]
  for (const s of shuffle((ST_PER_H.get(fout.hoofdstuk) ?? []).filter((x) => x.juist && !x.teControleren), rng)) {
    if (gekozen.length === 4) break
    if (zonderSpiegels([...gekozen, s])) gekozen.push(s)
  }
  if (gekozen.length < 4) return null
  const opties = shuffle(gekozen, rng).map((s, i) => ({ id: letters[i], tekst: s.tekst, juist: s === fout, waarom: s === fout ? `Fout: ${s.waarom}` : `Deze stelling klopt. ${s.waarom}` }))
  return {
    id: `bt:wf:${fout.id.slice(3)}`, herkomst: 'welkefout', hoofdstuk: fout.hoofdstuk, sectie: sectieId(fout), soort: 'stelling', label: 'Welke stelling is fout?',
    stam: 'Welke stelling is fout?', opties, uitleg: fout.waarom, tand: gekozen.some((s) => s.tand), chips: [],
  }
}

// ---------- begrippen: welke definitie hoort bij de term? ----------
const BG_PER_H = new Map<string, Begrip[]>()
for (const b of BEGRIPPEN) BG_PER_H.set(b.hoofdstuk, [...(BG_PER_H.get(b.hoofdstuk) ?? []), b])

export function begripOpgave(b: Begrip, rng: Rng): Opgave | null {
  const termKort = b.term.toLowerCase().replace(/\s*\(.*\)$/, '')
  const andere = shuffle((BG_PER_H.get(b.hoofdstuk) ?? []).filter((x) => x.id !== b.id && x.definitie !== b.definitie && !x.definitie.toLowerCase().includes(termKort) && !x.term.toLowerCase().includes(termKort)), rng).slice(0, 3)
  if (andere.length < 3) return null
  const opties = shuffle([b, ...andere], rng).map((x, i) => ({ id: letters[i], tekst: x.definitie, juist: x === b, waarom: x === b ? `${b.term}: ${b.definitie}` : `Dat is de definitie van ${x.term}.` }))
  return {
    id: `bt:bgm:${b.id.slice(6)}`, herkomst: 'begrip', hoofdstuk: b.hoofdstuk, sectie: sectieId(b), soort: 'feit', label: 'Begrip', stam: `Wat betekent "${b.term}"?`,
    opties, uitleg: `${b.term}: ${b.definitie}`, tand: b.tand, teControleren: b.teControleren ? b.reden ?? 'te controleren' : undefined, chips: [],
  }
}

// ---------- wat als? ----------
const omgekeerd = (g: Gevolg, rng: Rng): Richting => (g.r === 0 ? (rng() < 0.5 ? 1 : -1) : (-g.r as Richting))
const foutWaarom = (n: Netwerk, g: Gevolg) => `Nee: ${n.knopen[g.k].naam} ${WERKWOORD[g.r]}. ${g.waarom}`

/** "Wat gebeurt er?" (moeilijkheid 1: welk gevolg klopt) of "Welke verandering verwacht je NIET?" (moeilijkheid 2). */
export function watAlsOpgave(n: Netwerk, i: Ingreep, rng: Rng, niet: boolean): Opgave | null {
  if (i.gevolgen.length < 4) return null
  const [doel, ...rest] = shuffle(i.gevolgen, rng)
  const andere = rest.slice(0, 3)
  const opties: Optie[] = niet
    ? [
        { id: 'x', tekst: gevolgTekst(n, { k: doel.k, r: omgekeerd(doel, rng) }), juist: true, waarom: `Dit verwacht je niet: ${n.knopen[doel.k].naam} ${WERKWOORD[doel.r]}. ${doel.waarom}` },
        ...andere.map((g) => ({ id: g.k, tekst: gevolgTekst(n, g), juist: false, waarom: `Dit verwacht je wel. ${g.waarom}` })),
      ]
    : [
        { id: 'x', tekst: gevolgTekst(n, doel), juist: true, waarom: doel.waarom },
        ...andere.map((g) => ({ id: g.k, tekst: gevolgTekst(n, { k: g.k, r: omgekeerd(g, rng) }), juist: false, waarom: foutWaarom(n, g) })),
      ]
  return {
    id: `bt:wa:${n.id}:${i.id}:${niet ? 'niet' : 'wel'}`, herkomst: 'watals', hoofdstuk: n.hoofdstuk, sectie: bronSectie(i.bron), soort: 'gevolg', label: `Wat als? · ${n.titel}`,
    stam: `${i.situatie} ${niet ? 'Welke verandering verwacht je NIET?' : 'Wat verwacht je?'}`,
    opties: shuffle(opties, rng), uitleg: i.gevolgen.map((g) => `${hoofdletter(n.knopen[g.k].naam)} ${PIJL[g.r]}: ${g.waarom}`).join('\n'), tand: !!i.tand, chips: [],
  }
}

// ---------- labowaarden → oorzaak ----------
export function laboOpgave(p: Patroon, rng: Rng): Opgave | null {
  if (p.alleenAfleider) return null
  const zelfde = shuffle(PATRONEN.filter((q) => q !== p && q.familie === p.familie && verschillen(p, q)), rng)
  const gekozen: Patroon[] = []
  for (const q of zelfde) if (gekozen.length < 3 && gekozen.every((x) => x.oorzaak !== q.oorzaak)) gekozen.push(q)
  // tekort in de familie: een oorzaak uit een andere familie (een stoornis van een andere as of een ander orgaan)
  // Eerst oorzaken die op een getoonde waarde aantoonbaar verschillen (zelfde naam, andere pijl), dan pas de rest.
  const ander = shuffle(PATRONEN.filter((q) => q.familie !== p.familie && !q.alleenAfleider && !pastOok(p, q)), rng).sort((a, b) => Number(verschillen(p, b)) - Number(verschillen(p, a)))
  for (const q of ander) if (gekozen.length < 3 && gekozen.every((x) => x.familie !== q.familie)) gekozen.push(q)
  if (gekozen.length < 3) return null
  const opties = shuffle([p, ...gekozen], rng).map((q, i) => ({
    id: letters[i], tekst: q.oorzaak, juist: q === p,
    waarom: q === p ? p.waarom : `${q.waarom} Verwacht: ${q.waarden.map((w) => `${w.naam} ${PIJL[w.r]}`).join(', ')}.`,
  }))
  return {
    id: `bt:lab:${p.id}`, herkomst: 'labo', hoofdstuk: p.bron[0], sectie: bronSectie(p.bron), soort: 'gevolg', label: 'Labowaarden → oorzaak',
    stam: 'Welke oorzaak past het best bij deze waarden?', waarden: shuffle(p.waarden, rng).map((w) => ({ naam: w.naam, pijl: PIJL[w.r] })),
    opties, uitleg: p.waarom, tand: false, chips: [],
  }
}

// ---------- alle vormen als lijst "maak"-functies ----------
export type Bron = { id: string; herkomst: Herkomst; hoofdstuk: string; tand: boolean; klassieker: boolean; teControleren: boolean; telMee: boolean; maak: (rng: Rng) => Opgave | null }

const watals = INGREPEN.filter(({ ingreep }) => ingreep.gevolgen.length >= 4).flatMap(({ netwerk, ingreep }) =>
  [false, true].map((niet) => ({ id: `bt:wa:${netwerk.id}:${ingreep.id}:${niet ? 'niet' : 'wel'}`, herkomst: 'watals' as const, hoofdstuk: netwerk.hoofdstuk, tand: !!ingreep.tand, klassieker: false, teControleren: false, telMee: true, maak: (rng: Rng) => watAlsOpgave(netwerk, ingreep, rng, niet) })),
)

export const BRONNEN: Bron[] = [
  ...OUD.map((o) => ({ id: o.id, herkomst: 'oud' as const, hoofdstuk: o.hoofdstuk, tand: o.tand, klassieker: o.klassieker, teControleren: o.teControleren, telMee: !o.onvolledig, maak: (rng: Rng) => oudOpgave(o, rng) })),
  ...STELLINGEN.map((s) => ({ id: s.id, herkomst: 'stelling' as const, hoofdstuk: s.hoofdstuk, tand: s.tand, klassieker: false, teControleren: s.teControleren, telMee: true, maak: () => stellingOpgave(s) })),
  ...STELLINGEN.filter((s) => !s.juist && !s.teControleren).map((s) => ({ id: `bt:wf:${s.id.slice(3)}`, herkomst: 'welkefout' as const, hoofdstuk: s.hoofdstuk, tand: s.tand, klassieker: false, teControleren: false, telMee: true, maak: (rng: Rng) => welkeFoutOpgave(s, rng) })),
  ...BEGRIPPEN.map((b) => ({ id: `bt:bgm:${b.id.slice(6)}`, herkomst: 'begrip' as const, hoofdstuk: b.hoofdstuk, tand: b.tand, klassieker: false, teControleren: b.teControleren, telMee: true, maak: (rng: Rng) => begripOpgave(b, rng) })),
  ...watals,
  ...PATRONEN.filter((p) => !p.alleenAfleider).map((p) => ({ id: `bt:lab:${p.id}`, herkomst: 'labo' as const, hoofdstuk: p.bron[0], tand: false, klassieker: false, teControleren: false, telMee: true, maak: (rng: Rng) => laboOpgave(p, rng) })),
  ...GENERATOREN.map((g) => ({ id: g.id, herkomst: g.herkomst, hoofdstuk: g.hoofdstuk, tand: !!g.tand, klassieker: !!g.klassieker, teControleren: false, telMee: true, maak: g.maak })),
]
export const BRON_VAN = new Map(BRONNEN.map((b) => [b.id, b]))

/** Maak de opgave van een bron met een nieuwe toevalsreeks. */
export const maak = (b: Bron, seed = Math.floor(Math.random() * 2 ** 31)) => b.maak(mulberry32(seed))

export { NETWERKEN }
