// Het formularium (PDF zoals op het examen) naast de vragen: een paneel rechts op een breed scherm, schermvullend op
// gsm (de vraag blijft ernaast bruikbaar), met een knop om het in een nieuw tabblad te openen en een link naar de overgetypte versie (KaTeX).
import { useState } from 'react'
import { Link } from 'react-router-dom'
import Icoon from '../../../components/Icoon'

export const FORMULARIUM_PDF = `${import.meta.env.BASE_URL}figs-biofys/formularium.pdf`

export default function FormulariumKnop() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" className="btn" onClick={() => setOpen(true)} aria-expanded={open}>
        <Icoon naam="FileText" size={16} /> Formularium
      </button>
      {open && (
        // geen achtergrond die klikken opvangt: op een breed scherm blijft de vraag links bruikbaar
        <div className="pointer-events-none fixed inset-0 z-50 flex justify-end" role="dialog" aria-label="Formularium">
          <div className="pointer-events-auto flex h-full w-full flex-col border-l border-slate-200 bg-white shadow-2xl sm:w-[min(46rem,50vw)] dark:border-slate-800 dark:bg-slate-950">
            <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 p-3 dark:border-slate-800">
              <h2 className="mr-auto font-bold">Formularium</h2>
              <Link className="btn" to="/biofys/formularium" onClick={() => setOpen(false)}>Overgetypt</Link>
              <a className="btn" href={FORMULARIUM_PDF} target="_blank" rel="noreferrer">Nieuw tabblad</a>
              <button type="button" className="btn" onClick={() => setOpen(false)} aria-label="Sluiten"><Icoon naam="X" size={16} /></button>
            </div>
            <iframe title="Formularium Biofysica" src={FORMULARIUM_PDF} className="min-h-0 w-full flex-1" />
          </div>
        </div>
      )}
    </>
  )
}
