// Het formularium biofysica (zoals op het examen, H10) met KaTeX, de formules uit de samenvatting die niet op het
// formularium staan, en een eenhedenhulp. `Werkblad` zet ze naast de opgave (breed scherm) of inklapbaar erboven (gsm).
import katex from 'katex'
import 'katex/dist/katex.min.css'
import { useState, type ReactNode } from 'react'
import Icoon from '../../../../../components/Icoon'
import { leesGetal } from '../../basis'

export function Tex({ tex, blok }: { tex: string; blok?: boolean }) {
  const html = katex.renderToString(tex, { throwOnError: false, displayMode: blok })
  return <span className={blok ? 'block overflow-x-auto' : ''} dangerouslySetInnerHTML={{ __html: html }} />
}

/** Het formularium van het examen (prof. Claus), in de volgorde van het blad. */
export const FORMULARIUM: { titel: string; tex: string[] }[] = [
  { titel: 'Conversie', tex: ['1\\ \\text{mmHg} = 133\\ \\text{Pa}', '1\\ \\text{P (poise)} = 0{,}1\\ \\text{Pa·s}'] },
  { titel: 'Normaal bloed', tex: ['\\rho = 1050\\ \\text{kg/m}^3', '\\eta = 0{,}0032\\ \\text{Pa·s}'] },
  { titel: 'Reynoldsgetal (kritisch 2200)', tex: ['Re = \\dfrac{2 r v \\rho}{\\eta}'] },
  { titel: 'Poiseuille-weerstand', tex: ['R = \\dfrac{8}{\\pi}\\dfrac{\\eta\\, l}{r^4}\\quad [\\text{Pa·s/m}^3]'] },
  { titel: 'Schuifspanning in de wand', tex: ['\\tau = \\dfrac{\\Delta P\\, r}{2\\, l} = \\dfrac{4}{\\pi}\\dfrac{\\eta\\, Q}{r^3}\\quad [\\text{Pa}]'] },
  { titel: 'Bernoulli', tex: ['P + \\tfrac12 \\rho v^2 + \\rho g z = \\text{const}', 'P_1 - P_2 = \\tfrac12\\rho\\,(v_2^2 - v_1^2) + \\rho\\!\\int_1^2 \\frac{d\\vec v}{dt}\\cdot d\\vec s + R(\\vec v)'] },
  { titel: 'Continuïteit', tex: ['v_1 A_1 = v_2 A_2'] },
  { titel: 'Laplace', tex: ['\\sigma = \\Delta P \\cdot \\dfrac{r}{2\\, w}'] },
  { titel: 'Weerstand, compliantie, inertantie', tex: ['\\Delta P = R\\, Q', '\\Delta P = \\tfrac1C \\int Q\\, dt', '\\Delta P = L\\,\\dfrac{dQ}{dt}'] },
]

/** Formules uit de samenvatting die je zelf moet kennen (niet op het formularium). */
export const OOK_NODIG: { titel: string; tex: string }[] = [
  { titel: 'Debiet en snelheid', tex: 'Q = \\bar v \\cdot A = \\bar v\\, \\pi r^2' },
  { titel: 'Poiseuille (debiet)', tex: 'Q = \\dfrac{\\pi r^4 \\Delta P}{8 \\eta l}' },
  { titel: 'Serie / parallel', tex: 'R_s = R_1 + R_2;\\ \\ \\tfrac{1}{R_p} = \\tfrac{1}{R_1} + \\tfrac{1}{R_2}' },
  { titel: 'Laplace bij een vat (Claus)', tex: 'T = P\\, r;\\ \\ \\sigma = \\dfrac{P\\, r}{w}' },
  { titel: 'Hydrostatisch', tex: '\\rho g h \\approx 0{,}77\\ \\text{mmHg per cm}' },
  { titel: 'Stenose (empirisch)', tex: '\\Delta P = A Q + B Q^2' },
  { titel: 'MAP en SVR', tex: 'MAP \\approx \\tfrac13 SBP + \\tfrac23 DBP;\\ \\ SVR = \\dfrac{MAP - CVD}{CO}' },
  { titel: 'Fick', tex: 'CO = \\dfrac{\\dot V_{O_2}}{C_aO_2 - C_vO_2}' },
  { titel: 'Ejectiefractie', tex: 'EF = \\dfrac{EDV - ESV}{EDV}' },
]

export function FormulariumInhoud() {
  return (
    <div className="space-y-3 text-sm">
      <dl className="space-y-2">
        {FORMULARIUM.map((f) => (
          <div key={f.titel}>
            <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">{f.titel}</dt>
            {f.tex.map((t) => <dd key={t}><Tex tex={t} blok /></dd>)}
          </div>
        ))}
      </dl>
      <details className="rounded-xl border border-slate-200 p-2 dark:border-slate-800">
        <summary className="cursor-pointer text-xs font-semibold">Ook nodig (niet op het formularium)</summary>
        <dl className="mt-2 space-y-2">
          {OOK_NODIG.map((f) => (
            <div key={f.titel}>
              <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">{f.titel}</dt>
              <dd><Tex tex={f.tex} blok /></dd>
            </div>
          ))}
        </dl>
      </details>
    </div>
  )
}

/** Wetenschappelijke notatie die `leesGetal` terugleest: 1,667e-6. */
const toon = (x: number) => (x === 0 ? '0' : Math.abs(x) >= 1e-3 && Math.abs(x) < 1e6 ? String(Number(x.toPrecision(4))) : x.toExponential(3)).replace('.', ',')

const PAREN: { a: string; b: string; factor: number }[] = [
  { a: 'mmHg', b: 'Pa', factor: 133 },
  { a: 'ml/min', b: 'm³/s', factor: 1 / 6e7 },
  { a: 'l/min', b: 'm³/s', factor: 1 / 6e4 },
  { a: 'cP', b: 'Pa·s', factor: 1e-3 },
]

function Paar({ a, b, factor }: { a: string; b: string; factor: number }) {
  const [tekst, setTekst] = useState<{ kant: 'a' | 'b'; t: string }>({ kant: 'a', t: '' })
  const x = leesGetal(tekst.t)
  const andere = x === null ? '' : toon(tekst.kant === 'a' ? x * factor : x / factor)
  const veld = (kant: 'a' | 'b', eenheid: string) => (
    <label className="flex min-w-0 flex-1 items-center gap-1">
      <input className="input !min-h-9 min-w-0 !px-2 !py-1 text-sm" inputMode="decimal" aria-label={eenheid} value={tekst.kant === kant ? tekst.t : andere} onChange={(e) => setTekst({ kant, t: e.target.value })} />
      <span className="w-12 shrink-0 text-xs text-slate-600 dark:text-slate-400">{eenheid}</span>
    </label>
  )
  return <div className="flex items-center gap-1">{veld('a', a)}<Icoon naam="ArrowLeftRight" size={14} className="text-slate-400" />{veld('b', b)}</div>
}

export function Eenhedenhulp() {
  return (
    <div className="space-y-2">
      <p className="text-xs text-slate-600 dark:text-slate-400">Typ links of rechts; de andere kant rekent mee (komma of punt, 1e-6 mag).</p>
      {PAREN.map((p) => <Paar key={`${p.a}-${p.b}`} {...p} />)}
    </div>
  )
}

function Paneel() {
  return (
    <div className="space-y-4">
      <section className="space-y-2">
        <h2 className="flex items-center gap-1.5 text-sm font-bold"><Icoon naam="FileText" size={16} />Formularium</h2>
        <FormulariumInhoud />
      </section>
      <section className="space-y-2 border-t border-slate-200 pt-3 dark:border-slate-800">
        <h2 className="flex items-center gap-1.5 text-sm font-bold"><Icoon naam="Calculator" size={16} />Eenheden</h2>
        <Eenhedenhulp />
      </section>
    </div>
  )
}

/** Opgave links, formularium en eenhedenhulp rechts (op gsm inklapbaar erboven). */
export function Werkblad({ children }: { children: ReactNode }) {
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_19rem]">
      <details className="card lg:hidden">
        <summary className="flex cursor-pointer items-center gap-1.5 text-sm font-semibold"><Icoon naam="FileText" size={16} />Formularium en eenheden</summary>
        <div className="mt-3"><Paneel /></div>
      </details>
      <div className="min-w-0 space-y-3">{children}</div>
      <aside className="hidden lg:block" aria-label="Formularium">
        <div className="card sticky top-4 max-h-[calc(100vh-2rem)] overflow-y-auto">
          <Paneel />
        </div>
      </aside>
    </div>
  )
}
