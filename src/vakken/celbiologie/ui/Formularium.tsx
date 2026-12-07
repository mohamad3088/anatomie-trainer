// Het formularium (versie 2024) zoals je het op het examen krijgt, overal in celbiologie op te roepen.
import { useEffect, useState } from 'react'
import { FORMULARIUM } from '../data/formularium'
import Formule from './Formule'

export function FormulariumInhoud() {
  return (
    <div className="space-y-4 text-sm">
      {FORMULARIUM.map((deel) => (
        <section key={deel.titel}>
          <h3 className="mb-1 font-bold text-teal-700 dark:text-teal-400">{deel.titel}</h3>
          <ul className="space-y-2">
            {deel.regels.map((r, i) => (
              <li key={i} className="rounded-lg bg-slate-100 px-3 py-2 dark:bg-slate-900">
                {r.naam && <p className="text-xs text-slate-500">{r.naam}</p>}
                {r.tex && <Formule tex={r.tex} blok />}
                {r.tekst && <p className="whitespace-pre-line">{r.tekst}</p>}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

/** Zwevende knop die het formularium in een zijpaneel opent. */
export default function FormulariumKnop() {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [])
  return (
    <>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="fixed bottom-20 right-3 z-20 rounded-full bg-teal-700 px-4 py-2 text-sm font-semibold text-white shadow-lg md:bottom-4 md:right-4">
        ∑ Formularium
      </button>
      {open && (
        <aside className="fixed inset-y-0 right-0 z-30 w-full max-w-md overflow-y-auto border-l border-slate-300 bg-white p-4 pb-24 shadow-2xl dark:border-slate-700 dark:bg-slate-800" aria-label="Formularium">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-bold">Formularium</h2>
            <button className="btn" onClick={() => setOpen(false)}>Sluiten</button>
          </div>
          <FormulariumInhoud />
        </aside>
      )}
    </>
  )
}
