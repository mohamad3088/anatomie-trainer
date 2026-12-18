// Symbolen en indices altijd in wiskunde (KaTeX). De vragenbank schrijft symbolen op veel manieren: "m_bol", "a_{tan}",
// "\omega_2", "beta_1", "Dp", "Cl_i". `symTex` maakt daar één LaTeX-uitdrukking van (zonder $), `wiskunde` zet in een
// gewone tekst elke ruwe index of LaTeX-opdracht buiten $…$ tussen $…$. validate (rapporten.mjs) eist dat er na
// `wiskunde` geen `_` of `\` meer buiten $…$ staat in wat een vraag toont.

const GRIEKS = ['alpha', 'beta', 'gamma', 'delta', 'epsilon', 'eta', 'theta', 'kappa', 'lambda', 'mu', 'nu', 'rho', 'sigma', 'tau', 'phi', 'omega', 'Delta', 'Omega', 'Sigma', 'Phi', 'Lambda', 'Gamma', 'Theta']
const GRIEKS_RE = GRIEKS.join('|')

/** Index: één teken of getal zoals het is, een woord rechtop. */
function index(sub: string): string {
  const s = sub.replace(/^\{|\}$/g, '')
  if (/^[A-Za-z0-9]$/.test(s) || /^\d+$/.test(s)) return s.length === 1 ? s : `{${s}}`
  const g = new RegExp(`^(${GRIEKS_RE})(.*)$`).exec(s)
  if (g) return `{\\${g[1]}${g[2] ? `\\mathrm{${g[2]}}` : ''}}`
  if (/^[A-Za-z0-9,+\- ]+$/.test(s)) return `{\\mathrm{${s}}}`
  return `{${s}}`
}

/** Eén deelsymbool zonder operatoren, bv. "beta_w", "Dp_a", "m_bol", "Cl_i", "a1", "v'_A". */
function stuk(t: string): string {
  if (!t) return t
  if (/^\d+([.,]\d+)?$/.test(t)) return t
  // Delta: "Dp", "DT", "dP_art", "Delta_f", "DeltaK"
  let m = /^(?:Delta_?|D(?=[A-Za-z](?:_|'|$))|d(?=[A-Z](?:_|$))|d(?=[hyVP](?:_|$)))(.+)$/.exec(t)
  if (m) return `\\Delta ${stuk(m[1])}`
  // "d_2_over_d_1", "G_K_G_Na", "R1_R2": een verhouding
  m = /^(.+?)_over_(.+)$/.exec(t)
  if (m) return `${stuk(m[1])}/${stuk(m[2])}`
  m = /^([^_]+?)_([^_]+)_(.+)$/.exec(t)
  if (m) return `${stuk(`${m[1]}_${m[2]}`)}/${stuk(m[3])}`
  m = /^([A-Za-z]\d)_([A-Za-z]\d)$/.exec(t)
  if (m) return `${stuk(m[1])}/${stuk(m[2])}`
  m = /^([^_]+?)_(.+)$/.exec(t)
  if (m) return `${basis(m[1])}_${index(m[2])}`
  m = /^([A-Za-z])(\d+)$/.exec(t)
  if (m) return `${m[1]}_{${m[2]}}`
  return basis(t)
}
function basis(b: string): string {
  if (new RegExp(`^(${GRIEKS_RE})$`).test(b)) return `\\${b}`
  if (/^[A-Za-z]'*$/.test(b) || /^[\u0370-\u03FF]'*$/.test(b)) return b
  if (/^[A-Z][a-z]$/.test(b) || /^[A-Za-z]{2}$/.test(b)) return `\\mathrm{${b}}`
  if (/^[A-Za-z]{3,}$/.test(b)) return `\\text{${b}}`
  return b
}

/** Een symbool uit de vragenbank als LaTeX (zonder $). "-" of leeg = "". */
export function symTex(sym: string): string {
  const s = sym.trim()
  if (!s || s === '-') return ''
  // al LaTeX: alleen meerletterige indices rechtop zetten
  if (/[\\{}]/.test(s)) return s.replace(/([A-Za-z])_([A-Za-z]{2,})(?![A-Za-z{])/g, (_, a, b) => `${a}_{\\mathrm{${b}}}`)
  // operatoren en scheidingstekens laten staan, de stukken ertussen omzetten
  return s.split(/(\s*[/()|,+\-=]\s*|\s+)/).map((d, i) => (i % 2 ? d : stuk(d))).join('')
}

/**
 * In gewone tekst elke LaTeX-opdracht (\omega_2) en elke ruwe index (m_bol, a_{tan}, v_x0) buiten $…$ in $…$ zetten.
 * Tekst die al tussen $…$ staat, blijft zoals ze is.
 */
export function wiskunde(tekst: string): string {
  if (!tekst || (!tekst.includes('_') && !tekst.includes('\\'))) return tekst
  return tekst
    .split(/(\$[^$]*\$)/g)
    .map((d) => {
      if (d.startsWith('$') && d.endsWith('$') && d.length > 1) return d
      return d.replace(/(\\[A-Za-z]+(?:\{[^{}]*\})*(?:\s*[_^](?:\{[^{}]*\}|[A-Za-z0-9]))*|[A-Za-z\u0370-\u03FF'][A-Za-z0-9\u0370-\u03FF']*(?:_(?:\{[^{}]*\}|[A-Za-z0-9\u0370-\u03FF,]+))+)/g, (x) => `$${symTex(x)}$`)
    })
    .join('')
}

/** Staat er nog een ruwe index of LaTeX-opdracht buiten $…$? (voor validate en tests) */
export const ruwBuitenMath = (tekst: string): string | null => {
  for (const d of tekst.split(/\$[^$]*\$/g)) {
    const m = /\\[A-Za-z]+|[A-Za-z0-9}]_[A-Za-z0-9{]/.exec(d)
    if (m) return d.slice(Math.max(0, m.index - 20), m.index + 20)
  }
  return null
}

/** Velden die nooit getoonde lopende tekst zijn (id's, codes, LaTeX, figuren). */
const NIET_TEKST = new Set(['id', 'fout', 'soort', 'bron', 'sectie', 'concept', 'hoofdstuk', 'vaardigheid', 'oudExamen', 'naarOudExamen', 'twijfel', 'tandContext', 'latex', 'figuur', 'symbool', 'eenheid', 'waarde', 'vorm'])

/** Alle getoonde tekst van een vraag door `wiskunde` halen (opties met `tex` zijn al één formule). */
export function wiskundeVraag<T>(v: T): T {
  const loop = (x: unknown, sleutel?: string): unknown => {
    if (typeof x === 'string') return sleutel && NIET_TEKST.has(sleutel) ? x : wiskunde(x)
    if (Array.isArray(x)) return x.map((y) => loop(y, sleutel))
    if (x && typeof x === 'object') {
      const o = x as Record<string, unknown>
      return Object.fromEntries(Object.entries(o).map(([k, w]) => [k, k === 'tekst' && o.tex ? w : NIET_TEKST.has(k) && typeof w !== 'object' ? w : k === 'figuur' ? w : loop(w, k)]))
    }
    return x
  }
  return loop(v) as T
}

/** Alle getoonde lopende tekst van een vraag (zelfde velden als `wiskundeVraag`), voor validate en tests. */
export function getoondeTeksten(v: unknown): string[] {
  const uit: string[] = []
  const loop = (x: unknown, sleutel?: string) => {
    if (typeof x === 'string') { if (!sleutel || !NIET_TEKST.has(sleutel)) uit.push(x); return }
    if (Array.isArray(x)) return x.forEach((y) => loop(y, sleutel))
    if (x && typeof x === 'object') {
      const o = x as Record<string, unknown>
      for (const [k, w] of Object.entries(o)) if (!(k === 'tekst' && o.tex) && k !== 'figuur' && !(NIET_TEKST.has(k) && typeof w !== 'object')) loop(w, k)
    }
  }
  loop(v)
  return uit
}
