// Hulpfuncties voor de generatoren: toeval met seed, Nederlandse getallen en opties.
import type { Rng } from '../../../lib/questions'
import type { Optie, Tabel } from '../types'

export const kies = <T,>(a: readonly T[], rng: Rng): T => a[Math.floor(rng() * a.length)]
export const geheel = (min: number, max: number, rng: Rng) => min + Math.floor(rng() * (max - min + 1))
export function schud<T>(a: readonly T[], rng: Rng): T[] {
  const r = [...a]
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[r[i], r[j]] = [r[j], r[i]]
  }
  return r
}
export const neem = <T,>(a: readonly T[], n: number, rng: Rng): T[] => schud(a, rng).slice(0, n)

/** Nederlands getal: duizendtallen met een punt, decimalen met een komma, zonder overbodige nullen. */
export function nl(x: number, dec = 2): string {
  if (!Number.isFinite(x)) return '—'
  const r = Math.round(x * 10 ** dec) / 10 ** dec
  const [ent, frac] = Math.abs(r).toFixed(dec).split('.')
  const met = ent.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  const f = (frac ?? '').replace(/0+$/, '')
  return (r < 0 ? '−' : '') + met + (f ? ',' + f : '')
}
/** percentage met hoogstens `dec` decimalen */
export const pct = (x: number, dec = 1) => `${nl(100 * x, dec)} %`
/** getal in TeX (komma als decimaalteken) */
export const tex = (x: number, dec = 2) => nl(x, dec).replace(/\./g, '{.}').replace(',', '{,}').replace('−', '-')

export const isGeheel = (x: number) => Math.abs(x - Math.round(x)) < 1e-9

/** Gooi deze fout als een trekking niet bruikbaar is; `metHerkansing` probeert dan opnieuw. */
export class Opnieuw extends Error {}
export function metHerkansing<T>(maak: () => T, pogingen = 60): T {
  for (let i = 0; i < pogingen; i++) {
    try {
      return maak()
    } catch (e) {
      if (!(e instanceof Opnieuw)) throw e
    }
  }
  throw new Error('generator vond geen bruikbare trekking')
}
export const eis = (voorwaarde: boolean) => {
  if (!voorwaarde) throw new Opnieuw()
}

/** Juist + (minstens) drie foute opties met verschillende tekst; anders opnieuw trekken. */
export function vier(juist: Optie, fouten: Optie[]): Optie[] {
  const uit: Optie[] = [{ ...juist, juist: true }]
  for (const f of fouten) if (uit.length < 4 && !uit.some((o) => o.tekst === f.tekst)) uit.push({ ...f, juist: false })
  eis(uit.length === 4)
  return uit
}

/** De standaard 2×2-tabel (blootstelling in de rijen, ziekte in de kolommen) met totalen. */
export function tabel2x2(a: number, b: number, c: number, d: number, o: { rij?: [string, string]; kol?: [string, string]; titel?: string; letters?: boolean; totalen?: boolean } = {}): Tabel {
  const [r1, r2] = o.rij ?? ['Blootgesteld', 'Niet blootgesteld']
  const [k1, k2] = o.kol ?? ['Ziek', 'Niet ziek']
  const cel = (x: number, l: string) => (o.letters ? `${l} = ${nl(x)}` : nl(x))
  const tot = o.totalen ?? true
  return {
    titel: o.titel,
    kop: ['', k1, k2, ...(tot ? ['Totaal'] : [])],
    rijen: [
      [r1, cel(a, 'a'), cel(b, 'b'), ...(tot ? [nl(a + b)] : [])],
      [r2, cel(c, 'c'), cel(d, 'd'), ...(tot ? [nl(c + d)] : [])],
      ...(tot ? [['Totaal', nl(a + c), nl(b + d), nl(a + b + c + d)]] : []),
    ],
  }
}
