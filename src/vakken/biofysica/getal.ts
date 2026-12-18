// Getallen tonen zoals op het examen: decimale komma, 3 beduidende cijfers, wetenschappelijke notatie voor heel grote
// of kleine waarden ("1,45·10⁻⁸").
const SUP: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' }

export function rondBeduidend(x: number, cijfers = 3): number {
  if (!Number.isFinite(x) || x === 0) return x
  return Number(x.toPrecision(cijfers))
}

export function getal(x: number, cijfers = 3): string {
  if (!Number.isFinite(x)) return String(x)
  if (x === 0) return '0'
  const a = Math.abs(x)
  if (a >= 1e5 || a < 1e-3) {
    const [m, e] = x.toExponential(cijfers - 1).split('e')
    const mant = String(Number(m)).replace('.', ',')
    const exp = String(Number(e)).split('').map((c) => SUP[c] ?? c).join('')
    return `${mant}·10${exp}`
  }
  return String(rondBeduidend(x, cijfers)).replace('.', ',')
}

/** Eenheid zoals in de bron ("m/s^2") leesbaar maken ("m/s²"). */
export function eenheid(e: string): string {
  return e
    .replace(/\^\{?(-?\d+)\}?/g, (_, n: string) => n.split('').map((c) => SUP[c] ?? c).join(''))
    .replace(/\\mu|µ/g, 'µ')
    .replace(/\\Omega/g, 'Ω')
    .replace(/\\,|\\ /g, ' ')
}

/** Met eenheid. */
export const metEenheid = (x: number, e: string, cijfers = 3) => (e ? `${getal(x, cijfers)} ${eenheid(e)}` : getal(x, cijfers))
