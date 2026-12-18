// Hulpfuncties voor de structuurgeneratoren (H1–H5): toeval met seed, Nederlandse getallen, opties, redeneringen
// en het samenstellen van een volledige Opgave. Alleen `rng` gebruiken voor toeval.
import { shuffle, type Rng } from '../../../../lib/questions'
import type { ChemHoofdstuk, Moeilijkheid, Opgave, Optie, Redenering, RubriekPunt, Vaardigheid, Figuur } from '../../types'

export type { Rng }

export type StructGenerator = {
  /** begint met "ch:gen:" en wordt nooit hernoemd */
  id: string
  titel: string
  hoofdstuk: ChemHoofdstuk
  vaardigheid: Vaardigheid
  /** sectie-id uit inhoud/samenvatting.json */
  sectie: string
  klassieker?: boolean
  maak: (rng: Rng, moeilijkheid: Moeilijkheid) => Opgave
}

export const kies = <T,>(a: readonly T[], rng: Rng): T => a[Math.floor(rng() * a.length)]
export const geheel = (min: number, max: number, rng: Rng) => min + Math.floor(rng() * (max - min + 1))
export const kans = (p: number, rng: Rng) => rng() < p
export const neem = <T,>(a: readonly T[], n: number, rng: Rng): T[] => shuffle([...a], rng).slice(0, n)
export { shuffle }

/** Nederlands getal met `dec` decimalen (komma, echt minteken), zonder overbodige nullen als `kaal`. */
export function fmt(x: number, dec = 0, kaal = true): string {
  let s = Math.abs(x).toFixed(dec)
  if (kaal && s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, '')
  return (x < 0 && Number(s) !== 0 ? '−' : '') + s.replace('.', ',')
}
export const pct = (w: number) => `${Math.round(w * 100)} %`
export const graden = (T: number) => `${fmt(T, 1)} °C`

const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' }
/** 4,2·10⁻¹⁹ */
export function wet(x: number, cijfers = 2): string {
  if (x === 0) return '0'
  let e = Math.floor(Math.log10(Math.abs(x)))
  let m = Number((Math.abs(x) / 10 ** e).toPrecision(cijfers))
  if (m >= 10) {
    m /= 10
    e += 1
  }
  const exp = String(e).split('').map((c) => SUP[c] ?? c).join('')
  return `${x < 0 ? '−' : ''}${String(m).replace('.', ',')}·10${exp}`
}

// ---------------- opties ----------------

export type OptieIn = { tekst: string; waarom: string; mis?: string }

/**
 * Eén juiste optie en afleiders in volgorde van voorkeur (de echte valkuilen eerst). Dubbele teksten vallen weg;
 * er zijn altijd `n` opties (standaard 4). Gooit een fout als er te weinig verschillende afleiders zijn (de test vangt dat).
 */
export function opties(juist: OptieIn, fouten: OptieIn[], rng: Rng, n = 4, schud = true): Optie[] {
  const gezien = new Set([juist.tekst])
  const uit: Optie[] = [{ tekst: juist.tekst, juist: true, waarom: juist.waarom }]
  for (const f of fouten) {
    if (uit.length >= n) break
    if (gezien.has(f.tekst)) continue
    gezien.add(f.tekst)
    uit.push({ tekst: f.tekst, juist: false, waarom: f.waarom, ...(f.mis ? { misvatting: f.mis } : {}) })
  }
  if (uit.length < n) throw new Error(`te weinig afleiders voor: ${juist.tekst}`)
  return schud ? shuffle(uit, rng) : uit
}

export type GetalFout = { waarde: number; waarom: string; mis?: string }

/**
 * Numerieke opties, oplopend gesorteerd, met een minimale onderlinge afstand (aflezen heeft een tolerantie:
 * opties liggen ver uit elkaar). Te dicht bij elkaar liggende afleiders vallen weg; daarna `reserve`.
 */
export function getalOpties(juist: number, fouten: GetalFout[], toon: (x: number) => string, afstand: number, reserve: GetalFout[], n = 4, grenzen?: [number, number]): Optie[] {
  const gekozen: { w: number; o: Optie }[] = [{ w: juist, o: { tekst: toon(juist), juist: true } }]
  const probeer = (f: GetalFout) => {
    if (gekozen.length >= n || !Number.isFinite(f.waarde)) return
    if (grenzen && (f.waarde < grenzen[0] || f.waarde > grenzen[1])) return
    if (gekozen.some((g) => Math.abs(g.w - f.waarde) < afstand)) return
    const t = toon(f.waarde)
    if (gekozen.some((g) => g.o.tekst === t)) return
    gekozen.push({ w: f.waarde, o: { tekst: t, juist: false, waarom: f.waarom, ...(f.mis ? { misvatting: f.mis } : {}) } })
  }
  fouten.forEach(probeer)
  reserve.forEach(probeer)
  if (gekozen.length < n) throw new Error(`te weinig getalopties rond ${juist}`)
  return gekozen.sort((a, b) => a.w - b.w).map((g) => g.o)
}

/** Opties voor een rangschikking: juiste volgorde, omgekeerd, en verwisselingen van buren. */
export function volgordeOpties(juist: string[], sep: string, rng: Rng, waarom: { omgekeerd: string; wissel: (a: string, b: string) => string; misOmgekeerd?: string; misWissel?: string }, extra: OptieIn[] = []): Optie[] {
  const t = (a: string[]) => a.join(sep)
  const fouten: OptieIn[] = [...extra, { tekst: t([...juist].reverse()), waarom: waarom.omgekeerd, mis: waarom.misOmgekeerd }]
  const paren = shuffle(juist.slice(0, -1).map((_, i) => i), rng)
  for (const i of paren) {
    const w = [...juist]
    ;[w[i], w[i + 1]] = [w[i + 1], w[i]]
    fouten.push({ tekst: t(w), waarom: waarom.wissel(juist[i], juist[i + 1]), mis: waarom.misWissel })
  }
  // reserve: een draaiing
  fouten.push({ tekst: t([...juist.slice(1), juist[0]]), waarom: waarom.omgekeerd })
  fouten.push({ tekst: t([juist[juist.length - 1], ...juist.slice(0, -1)]), waarom: waarom.omgekeerd })
  return opties({ tekst: t(juist), waarom: 'Juiste volgorde.' }, fouten, rng)
}

// ---------------- redeneringen ----------------

/** Vier redeneringen: één juist, het juiste antwoord om de foute reden, een fout in de laatste stap, een verwisseld principe. */
export function redeneringen(juist: string, fouteReden: [string, string], laatsteStap: [string, string], verwisseld: [string, string]): Redenering[] {
  const r: Redenering[] = [
    { tekst: juist, juist: true },
    { tekst: fouteReden[0], juist: false, soort: 'fouteReden', waarom: fouteReden[1] },
    { tekst: laatsteStap[0], juist: false, soort: 'laatsteStap', waarom: laatsteStap[1] },
    { tekst: verwisseld[0], juist: false, soort: 'verwisseld', waarom: verwisseld[1] },
  ]
  // nooit twee gelijke teksten
  return r.filter((x, i) => r.findIndex((y) => y.tekst === x.tekst) === i)
}

// ---------------- opgave ----------------

export type OpgaveIn = {
  variant: string
  hoofdstuk: ChemHoofdstuk
  sectie: string
  vaardigheid: Vaardigheid
  moeilijkheid: Moeilijkheid
  klassieker?: boolean
  stam: string
  opties: Optie[]
  meerdereJuist?: boolean
  stappen: string[]
  redeneringen: Redenering[]
  rubriek?: (string | RubriekPunt)[]
  modelantwoord?: string
  bron: string
  teControleren?: boolean
  figuur?: Figuur
  bronId?: string
}

export function opgave(o: OpgaveIn): Opgave {
  const { rubriek, modelantwoord, ...rest } = o
  return {
    ...rest,
    rubriek: (rubriek ?? o.stappen).map((p) => (typeof p === 'string' ? { tekst: p } : p)),
    modelantwoord: modelantwoord ?? o.stappen.join(' '),
  }
}

/** Zet `bronId` (het generator-id) op elke opgave van een lijst generatoren. */
export function metBronId(lijst: StructGenerator[]): StructGenerator[] {
  return lijst.map((g) => ({ ...g, maak: (rng, m) => ({ ...g.maak(rng, m), bronId: g.id }) }))
}

// ---------------- begripsvragen uit een vaste lijst ----------------

/** Een begripsvraag: één juist antwoord, een pool foute opties (tekst, waarom, misvatting), stappen en vier redeneringen. */
export type Begrip = {
  id: string
  sectie: string
  stammen: string[]
  juist: string
  jw: string
  fouten: [string, string, string?][]
  stappen: string[]
  red: [string, [string, string], [string, string], [string, string]]
  bron: string
  klassieker?: boolean
  figuur?: Figuur
  vaardigheid?: Vaardigheid
}

/** Maakt een opgave uit een begrip: willekeurige stam en drie foute opties uit de pool. */
export function begripOpgave(b: Begrip, hoofdstuk: ChemHoofdstuk, rng: Rng, m: Moeilijkheid, prefix = 'begrip'): Opgave {
  const stam = kies(b.stammen, rng)
  const fouten = neem(b.fouten, 3, rng).map(([t, w, mis]) => ({ tekst: t, waarom: w, mis }))
  return opgave({
    variant: `${prefix}:${b.id}:${b.stammen.indexOf(stam)}:${fouten.map((f) => f.tekst).sort().join('|')}`,
    hoofdstuk,
    sectie: b.sectie,
    vaardigheid: b.vaardigheid ?? 'stellingen',
    moeilijkheid: m,
    klassieker: b.klassieker,
    stam,
    opties: opties({ tekst: b.juist, waarom: b.jw }, fouten, rng),
    stappen: b.stappen,
    redeneringen: redeneringen(b.red[0], b.red[1], b.red[2], b.red[3]),
    bron: b.bron,
    figuur: b.figuur,
  })
}
