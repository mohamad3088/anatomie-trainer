// Bouwstenen van de interactieve trainers (fase 3b-2): schuifje, kader met link naar Lezen, uitlegvak, keuzeknoppen,
// openklapbare spiekkaart en een tabel uit de samenvatting. Alleen voor dit vak.
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { sectieTitel } from '../../inhoud'
import Md from '../Md'

export const leesPad = (sectie: string) => `/thk/biostat/lezen/${sectie}`

export function LeesLink({ sectie, children }: { sectie: string; children?: ReactNode }) {
  return <Link className="underline" to={leesPad(sectie)}>{children ?? sectieTitel(sectie)}</Link>
}

export function Schuif({ naam, waarde, min, max, stap = 1, zet, tekst }: { naam: string; waarde: number; min: number; max: number; stap?: number; zet: (n: number) => void; tekst: string }) {
  return (
    <label className="block min-w-0 text-sm">
      <span className="flex justify-between gap-2"><span>{naam}</span><b className="tabular-nums">{tekst}</b></span>
      <input type="range" className="w-full accent-teal-600" min={min} max={max} step={stap} value={waarde} onChange={(e) => zet(Number(e.target.value))} />
    </label>
  )
}

export function Kader({ titel, kort, secties = [], label, children }: { titel: string; kort?: ReactNode; secties?: string[]; label?: string; children: ReactNode }) {
  return (
    <section className="card min-w-0 space-y-3 !p-4 sm:!p-6">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-lg font-semibold">{titel}</h2>
          {label && <span className="chip">{label}</span>}
        </div>
        {kort && <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">{kort}</p>}
      </div>
      {children}
      {secties.length > 0 && (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Lees: {secties.map((s, i) => <span key={s}>{i > 0 && ' · '}<LeesLink sectie={s} /></span>)}
        </p>
      )}
    </section>
  )
}

export const Uitleg = ({ children }: { children: ReactNode }) => <div className="rounded-lg bg-slate-100 p-3 text-sm dark:bg-slate-800/70">{children}</div>

/** Een rij knoppen waarvan er één gekozen is (segmented control). */
export function Keuze<T extends string>({ waarde, zet, opties, label }: { waarde: T; zet: (w: T) => void; opties: [T, string][]; label?: string }) {
  return (
    <div className="min-w-0 text-sm">
      {label && <p className="mb-1">{label}</p>}
      <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={label}>
        {opties.map(([w, n]) => (
          <button key={w} type="button" role="radio" aria-checked={w === waarde} onClick={() => zet(w)} className={`rounded-full border px-3 py-1 text-sm ${w === waarde ? 'border-teal-600 bg-teal-600 text-white dark:border-teal-500 dark:bg-teal-500' : 'border-slate-300 hover:border-teal-500 dark:border-slate-600'}`}>
            {n}
          </button>
        ))}
      </div>
    </div>
  )
}

export function Spiek({ titel, children, open }: { titel: string; children: ReactNode; open?: boolean }) {
  return (
    <details className="card group !p-0" open={open}>
      <summary className="cursor-pointer list-none px-4 py-3 font-semibold sm:px-6">
        <span className="mr-2 inline-block transition-transform group-open:rotate-90">›</span>
        {titel}
      </summary>
      <div className="space-y-3 px-4 pb-4 sm:px-6">{children}</div>
    </details>
  )
}

/** Een tabel uit de samenvatting (eerste rij = kop), cellen als markdown. */
export function TabelMd({ rijen, klein }: { rijen: string[][]; klein?: boolean }) {
  const [kop, ...rest] = rijen
  return (
    <div className="overflow-x-auto">
      <table className={`w-full border-collapse ${klein ? 'text-xs sm:text-sm' : 'text-sm'}`}>
        <thead>
          <tr>{kop.map((c, i) => <th key={i} className="border-b border-slate-300 px-2 py-1 text-left font-semibold dark:border-slate-600"><Md tekst={c} /></th>)}</tr>
        </thead>
        <tbody>
          {rest.map((r, i) => (
            <tr key={i} className="align-top">{r.map((c, j) => <td key={j} className="border-b border-slate-200 px-2 py-1 dark:border-slate-700"><Md tekst={c} /></td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Juist/fout-melding na een antwoord. */
export const Uitslag = ({ goed, children }: { goed: boolean; children?: ReactNode }) => (
  <p className={`font-semibold ${goed ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>{goed ? 'Juist!' : 'Fout.'} {children}</p>
)
