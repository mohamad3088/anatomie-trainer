// Oefenvragen (uitgewerkt): Z2 van de samenvatting als leesbare pagina. Per vraag eerst de vraag, de uitwerking klap je open
// (zo kan je eerst zelf nadenken). Deel A = oude examenvragen (Apollonia), B = door de prof aangeduid, C = bijkomend.
// Alleen lezen: de interactieve versie (argumentatietrainer, proefexamen) komt in latere fasen.
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import { PaginaTitel } from '../../../components/Pagina'
import { OEFENVRAGEN, splitsOefenvraag, type Sectie } from '../inhoud'
import Blokken from '../ui/Blokken'
import Tekst from '../ui/Tekst'
import { FORMULARIUM } from './Start'

/** De secties van Z2 per deel (de ###-kop); de inleiding van Z2 staat los bovenaan. */
const INLEIDING = OEFENVRAGEN.secties.filter((s) => !s.groep && !/^Deel /.test(s.titel))
const DELEN = (() => {
  const m = new Map<string, Sectie[]>()
  for (const s of OEFENVRAGEN.secties) {
    const deel = s.groep ?? (/^Deel /.test(s.titel) ? s.titel : null)
    if (!deel) continue
    if (!m.has(deel)) m.set(deel, [])
    // een "Deel …"-sectie zonder eigen vraag (alleen een inleidende zin) komt bovenaan het deel
    m.get(deel)!.push(s)
  }
  return [...m.entries()].map(([naam, secties]) => ({ naam, secties }))
})()

function Vraag({ s, open, wissel }: { s: Sectie; open: boolean; wissel: () => void }) {
  const { vraag, uitwerking } = splitsOefenvraag(s)
  return (
    <article id={s.id} className="card scroll-mt-20 space-y-3 !p-4 sm:!p-5">
      <h3 className="font-display text-base font-bold leading-snug"><Tekst tekst={s.titel} /></h3>
      {vraag.length > 0 && <div className="break-words leading-relaxed"><Blokken sectie={s.id} blokken={vraag} /></div>}
      {uitwerking.length > 0 && <button type="button" className={`btn ${open ? '' : 'btn-primary'}`} aria-expanded={open} onClick={wissel}>
        <Icoon naam={open ? 'ChevronUp' : 'ChevronDown'} size={16} />{open ? 'Uitwerking verbergen' : vraag.length ? 'Toon antwoord en redenering' : 'Toon vraag en uitwerking'}
      </button>}
      {open && <div className="break-words border-t border-slate-200 pt-3 leading-relaxed dark:border-slate-800"><Blokken sectie={s.id} blokken={uitwerking} /></div>}
      <p className="text-xs"><Link className="text-slate-500 underline dark:text-slate-400" to={`/biofys/lezen/${s.id}`}>Open in Lezen (notities en markeringen)</Link></p>
    </article>
  )
}

export default function Oefenvragen() {
  const [params, setParams] = useSearchParams()
  const [open, setOpen] = useState<Set<string>>(() => new Set(params.get('open')?.split(',').filter(Boolean) ?? []))
  const wissel = (id: string) =>
    setOpen((o) => {
      const n = new Set(o)
      if (n.has(id)) n.delete(id)
      else n.add(id)
      return n
    })
  const alles = DELEN.flatMap((d) => d.secties.map((s) => s.id))
  return (
    <div className="space-y-5">
      <PaginaTitel>Oefenvragen (uitgewerkt)</PaginaTitel>
      {INLEIDING.map((s) => <div key={s.id} className="break-words leading-relaxed text-slate-700 dark:text-slate-300"><Blokken sectie={s.id} blokken={s.blokken} /></div>)}
      <div className="flex flex-wrap gap-2 text-sm">
        <a className="btn" href={FORMULARIUM} target="_blank" rel="noreferrer"><Icoon naam="FileText" size={16} />Formularium (PDF)</a>
        <button type="button" className="btn" onClick={() => setOpen(new Set(open.size ? [] : alles))}>{open.size ? 'Alles dichtklappen' : 'Alle uitwerkingen tonen'}</button>
        {params.get('open') && <button type="button" className="btn" onClick={() => setParams({})}>Link wissen</button>}
      </div>
      <nav aria-label="Delen" className="card !p-4">
        <ul className="space-y-1 text-sm">
          {DELEN.map((d) => (
            <li key={d.naam}><a className="font-semibold text-teal-700 hover:underline dark:text-teal-300" href={`#deel-${d.secties[0].id}`} onClick={(e) => { e.preventDefault(); document.getElementById(`deel-${d.secties[0].id}`)?.scrollIntoView({ behavior: 'smooth' }) }}>{d.naam}</a> <span className="text-slate-500">· {d.secties.filter((s) => s.groep).length} vragen</span></li>
          ))}
        </ul>
      </nav>
      {DELEN.map((d) => (
        <section key={d.naam} id={`deel-${d.secties[0].id}`} className="scroll-mt-20 space-y-3" aria-label={d.naam}>
          <div className="flex items-center gap-3 pt-2">
            <h2 className="text-lg font-bold">{d.naam}</h2>
            <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" aria-hidden />
          </div>
          {d.secties.map((s) =>
            s.groep ? <Vraag key={s.id} s={s} open={open.has(s.id)} wissel={() => wissel(s.id)} /> : <div key={s.id} className="break-words text-sm leading-relaxed text-slate-600 dark:text-slate-400"><Blokken sectie={s.id} blokken={s.blokken} /></div>,
          )}
        </section>
      ))}
    </div>
  )
}
