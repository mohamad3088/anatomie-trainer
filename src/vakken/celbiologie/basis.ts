// Hulpfuncties voor de generatoren: toeval met seed, Nederlandse getallen, opties en vraagvormen.
import { shuffle, type Rng } from '../../lib/questions'
import type { Moeilijkheid, Opgave, Optie, VraagVorm } from './types'

export const kies = <T,>(a: readonly T[], rng: Rng): T => a[Math.floor(rng() * a.length)]
export const geheel = (min: number, max: number, rng: Rng) => min + Math.floor(rng() * (max - min + 1))
export const kans = (p: number, rng: Rng) => rng() < p
export const neem = <T,>(a: readonly T[], n: number, rng: Rng): T[] => shuffle([...a], rng).slice(0, n)

// ---------- getallen ----------
const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' }
export const macht = (n: number) => String(n).split('').map((c) => SUP[c] ?? c).join('')

/** Nederlands getal: komma, echt minteken, hoogstens `cijfers` beduidende cijfers. */
export function fmt(x: number, cijfers = 3): string {
  if (!Number.isFinite(x)) return '—'
  if (x === 0) return '0'
  const a = Math.abs(x)
  if (a >= 1e5 || a < 1e-3) return wet(x, cijfers)
  const dec = Math.max(0, cijfers - 1 - Math.floor(Math.log10(a)))
  let s = a.toFixed(Math.min(6, dec))
  if (s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, '')
  return (x < 0 ? '−' : '') + s.replace('.', ',')
}

/** Wetenschappelijke notatie: 2·10⁷ */
export function wet(x: number, cijfers = 3): string {
  if (x === 0) return '0'
  const a = Math.abs(x)
  let e = Math.floor(Math.log10(a))
  let m = Number((a / 10 ** e).toPrecision(cijfers))
  if (m >= 10) {
    m /= 10
    e += 1
  }
  const mant = String(m).replace('.', ',')
  const teken = x < 0 ? '−' : ''
  return m === 1 ? `${teken}10${macht(e)}` : `${teken}${mant}·10${macht(e)}`
}

export const metTeken = (x: number, cijfers = 3) => (x > 0 ? '+' : '') + fmt(x, cijfers)

// ---------- opties ----------
export const GEEN_BEREKENING = 'Dit kan je niet berekenen met deze gegevens'

export type Fout = { waarde: number; mis?: string; waarom?: string }

/**
 * Vier numerieke opties, oplopend zoals op het examen. Afleiders die op hetzelfde getal
 * (na afronding) uitkomen vallen weg; tekorten worden aangevuld met factorfouten.
 */
export function getalOpties(juist: number, fouten: Fout[], toon: (x: number) => string, rng: Rng): Optie[] {
  const gezien = new Set([toon(juist)])
  const waarden = [juist]
  const uit: (Optie & { w: number })[] = [{ tekst: toon(juist), juist: true, w: juist }]
  const probeer = (f: Fout) => {
    if (uit.length >= 4 || !Number.isFinite(f.waarde)) return
    const t = toon(f.waarde)
    if (gezien.has(t)) return
    // duidelijk verschillend van elk al gekozen getal
    if (waarden.some((w) => Math.abs(w - f.waarde) <= 0.04 * Math.max(Math.abs(w), Math.abs(f.waarde)))) return
    gezien.add(t)
    waarden.push(f.waarde)
    uit.push({ tekst: t, w: f.waarde, mis: f.mis, waarom: f.waarom })
  }
  shuffle([...fouten], rng).forEach(probeer)
  const reserve = juist === 0 ? [10, -10, 20, -20, 5] : shuffle([2, 0.5, 10, 0.1, 3, 4, 0.25, 1.5], rng).map((f) => juist * f)
  for (const w of reserve) probeer({ waarde: w, mis: 'rekenfout-factor', waarom: 'Deze waarde verschilt een factor van de juiste uitkomst: controleer eenheden en factoren.' })
  return uit.sort((a, b) => a.w - b.w).map(({ w: _w, ...o }) => o)
}

/** Vervang soms één afleider door "kan je niet berekenen". */
export function metNietTeBerekenen(opties: Optie[], rng: Rng, p = 0.25): Optie[] {
  if (!kans(p, rng)) return opties
  const fouten = opties.filter((o) => !o.juist)
  const weg = kies(fouten, rng)
  return [...opties.filter((o) => o !== weg), { tekst: GEEN_BEREKENING, mis: 'onnodig-opgegeven', waarom: 'Alle gegevens die je nodig hebt staan in de opgave (of op het formularium).' }]
}

// ---------- uitspraken ----------
export type Uitspraak = { t: string; w: boolean; waarom?: string; mis?: string }

export const STELLING_OPTIES = ['Enkel stelling 1 is juist', 'Enkel stelling 2 is juist', 'Beide stellingen zijn juist', 'Beide stellingen zijn fout']

/** Twee stellingen I/II: vaste vier antwoordopties. */
export function tweeStellingen(a: Uitspraak, b: Uitspraak, context: string): Opgave {
  const juist = a.w ? (b.w ? 2 : 0) : b.w ? 1 : 3
  return {
    vorm: 'stellingen',
    vraag: context,
    sub: `Stelling 1: ${a.t}\nStelling 2: ${b.t}`,
    vast: true,
    opties: STELLING_OPTIES.map((t, i) => ({ tekst: t, juist: i === juist, mis: i === juist ? undefined : (!a.w ? a.mis : undefined) ?? (!b.w ? b.mis : undefined) })),
    uitleg: [a, b].map((s, i) => `Stelling ${i + 1} is ${s.w ? 'juist' : 'fout'}.${s.waarom ? ' ' + s.waarom : ''}`),
  }
}

/** Kies willekeurig tussen "welke klopt", "welke klopt NIET" en twee stellingen. */
export function uitspraakVraag(pool: Uitspraak[], onderwerp: string, rng: Rng, vorm?: 'mc' | 'niet' | 'stellingen'): Opgave {
  const waar = pool.filter((u) => u.w)
  const vals = pool.filter((u) => !u.w)
  const mogelijk: ('mc' | 'niet' | 'stellingen')[] = []
  if (waar.length >= 1 && vals.length >= 3) mogelijk.push('mc')
  if (waar.length >= 3 && vals.length >= 1) mogelijk.push('niet')
  if (pool.length >= 2) mogelijk.push('stellingen')
  const v = vorm && mogelijk.includes(vorm) ? vorm : kies(mogelijk, rng)
  if (v === 'stellingen') {
    const a = kies(kans(0.5, rng) && waar.length ? waar : vals.length ? vals : waar, rng)
    const b = kies(pool.filter((u) => u !== a && u.t !== a.t), rng)
    const [x, y] = shuffle([a, b], rng)
    return tweeStellingen(x, y, kies([`Beschouw de volgende twee stellingen over ${onderwerp}.`, `Twee stellingen over ${onderwerp}:`], rng))
  }
  const juist = v === 'mc' ? kies(waar, rng) : kies(vals, rng)
  const rest = neem(v === 'mc' ? vals : waar, 3, rng)
  const vraag =
    v === 'mc'
      ? kies([`Welke uitspraak over ${onderwerp} is juist?`, `Wat klopt over ${onderwerp}?`], rng)
      : kies([`Welke uitspraak over ${onderwerp} is NIET juist?`, `Wat klopt NIET over ${onderwerp}?`], rng)
  return {
    vorm: v,
    vraag,
    opties: [juist, ...rest].map((u) => ({
      tekst: u.t,
      juist: u === juist,
      mis: u === juist ? undefined : v === 'mc' ? u.mis : juist.mis,
      waarom: v === 'mc' ? u.waarom : u === juist ? u.waarom : u.waarom ?? 'Deze uitspraak is juist.',
    })),
    uitleg: [juist.waarom ?? (v === 'mc' ? `Juist: ${juist.t}` : `Fout is: ${juist.t}`)],
  }
}

/** Aanvulzin: vier combinaties van woorden voor de gaten {1}, {2}, … */
export function aanvulzin(zin: string, gaten: { juist: string; fout: string; mis?: string }[], rng: Rng, uitleg: string[]): Opgave {
  const combo = (masker: number) => gaten.map((g, i) => (masker & (1 << i) ? g.fout : g.juist))
  const maskers = shuffle(Array.from({ length: 2 ** gaten.length - 1 }, (_, i) => i + 1), rng).slice(0, 3)
  const opties: Optie[] = [0, ...maskers].map((m) => ({
    tekst: combo(m).join(' – '),
    juist: m === 0,
    mis: m === 0 ? undefined : gaten.find((_, i) => m & (1 << i))?.mis,
    waarom: m === 0 ? undefined : 'Fout in gat ' + gaten.map((_, i) => (m & (1 << i) ? i + 1 : 0)).filter(Boolean).join(' en ') + '.',
  }))
  return { vorm: 'aanvul', vraag: 'Vul de zin aan.', sub: zin.replace(/\{(\d)\}/g, '…($1)…'), opties, uitleg }
}

/**
 * Volgordecode: stappen genummerd in willekeurige volgorde, vier codes als opties.
 * De stappen worden in een volgorde getoond die niet de juiste is.
 */
export function volgordeVraag(stappen: string[], vraag: string, rng: Rng, uitleg: string[], mis = 'volgorde-omgedraaid'): Opgave {
  let getoond = shuffle(stappen, rng)
  if (getoond.every((s, i) => s === stappen[i])) getoond = [...getoond].reverse()
  const code = stappen.map((s) => getoond.indexOf(s) + 1)
  const toon = (c: number[]) => c.join(' → ')
  const gezien = new Set([toon(code)])
  const opties: Optie[] = [{ tekst: toon(code), juist: true }]
  let poging = 0
  while (opties.length < 4 && poging++ < 100) {
    const c = [...code]
    const i = geheel(0, c.length - 2, rng)
    if (kans(0.6, rng)) [c[i], c[i + 1]] = [c[i + 1], c[i]]
    else {
      const j = geheel(0, c.length - 1, rng)
      const [x] = c.splice(i, 1)
      c.splice(j, 0, x)
    }
    if (gezien.has(toon(c))) continue
    gezien.add(toon(c))
    const eerste = c.findIndex((n, k) => n !== code[k])
    opties.push({ tekst: toon(c), mis, waarom: `Na stap ${eerste} komt niet "${getoond[c[eerste] - 1]}", wel "${getoond[code[eerste] - 1]}".` })
  }
  return {
    vorm: 'volgorde',
    vraag,
    sub: getoond.map((s, i) => `${i + 1}. ${s}`).join('\n'),
    opties,
    uitleg: [...uitleg, 'Juiste volgorde: ' + stappen.join(' → ')],
    stappen,
  }
}

/** Ja/nee-tabel: eigenschappen met juist antwoord, vier rijen ja/nee als opties. */
export function jaNeeTabel(vraag: string, rijen: { label: string; ja: boolean; waarom?: string }[], rng: Rng, mis?: string): Opgave {
  const juist = rijen.map((r) => r.ja)
  const toon = (a: boolean[]) => a.map((x) => (x ? 'ja' : 'nee')).join(', ')
  const gezien = new Set([toon(juist)])
  const opties: Optie[] = [{ tekst: toon(juist), juist: true }]
  let poging = 0
  while (opties.length < 4 && poging++ < 100) {
    const c = [...juist]
    const i = geheel(0, c.length - 1, rng)
    c[i] = !c[i]
    if (kans(0.4, rng)) {
      const j = (i + geheel(1, c.length - 1, rng)) % c.length
      c[j] = !c[j]
    }
    if (gezien.has(toon(c))) continue
    gezien.add(toon(c))
    opties.push({ tekst: toon(c), mis, waarom: 'Fout bij: ' + rijen.filter((_, k) => c[k] !== juist[k]).map((r) => r.label).join('; ') })
  }
  return {
    vorm: 'tabel',
    vraag,
    sub: rijen.map((r, i) => `${i + 1}. ${r.label}`).join('\n') + '\n(antwoorden in volgorde 1, 2, 3, …)',
    opties,
    uitleg: rijen.map((r) => `${r.label}: ${r.ja ? 'ja' : 'nee'}.${r.waarom ? ' ' + r.waarom : ''}`),
  }
}

/** Keuze uit vaste teksten met de juiste eerst. */
export const tekstOpties = (juist: Optie | string, fouten: (Optie | string)[]): Optie[] => [
  { ...(typeof juist === 'string' ? { tekst: juist } : juist), juist: true },
  ...fouten.map((f) => (typeof f === 'string' ? { tekst: f } : f)),
]

export const reken = (o: Omit<Opgave, 'vorm'> & { vorm?: VraagVorm }): Opgave => ({ vorm: 'reken', vast: true, ...o })

export const moeilijk = <T,>(m: Moeilijkheid, makkelijk: T, middel: T, zwaar: T): T => (m === 1 ? makkelijk : m === 2 ? middel : zwaar)
