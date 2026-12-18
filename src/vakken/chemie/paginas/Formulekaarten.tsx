// Formulekaarten (/chem/formules): per formule wanneer je ze gebruikt, wat elke grootheid is (met eenheid) en de
// aannames. Bovenaan wat je op het examen krijgt: het periodiek systeem, de bufferformule en de kookpuntsverhoging.
// Uit inhoud/formules.json (FORMULES.json van de vragenbank, met bron).
import { useState } from 'react'
import { Link } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import { PaginaTitel } from '../../../components/Pagina'
import Formule from '../../celbiologie/ui/Formule'
import { FORMULES, type Formule as FormuleT } from '../bank'
import { kort } from '../inhoud'
import { CHEM_HOOFDSTUKKEN } from '../types'
import { Sub } from '../ui/Sub'
import PSE from '../ui/struct/PSE'

function Kaart({ f }: { f: FormuleT }) {
  return (
    <article className={`card min-w-0 space-y-2 ${f.opExamen ? 'ring-2 ring-teal-500/60' : ''}`}>
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="font-semibold">{f.naam}</h3>
        {f.opExamen && <span className="chip !bg-teal-600 !text-white">Krijg je op het examen</span>}
      </div>
      <div className="overflow-x-auto rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-800/60"><Formule tex={f.latex} blok /></div>
      <p className="text-sm"><b>Wanneer:</b> <Sub t={f.wanneer} /></p>
      {f.grootheden.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm [overflow-wrap:anywhere]">
            <thead><tr className="text-left text-slate-500"><th className="pr-2">Symbool</th><th className="pr-2">Betekenis</th><th>Eenheid</th></tr></thead>
            <tbody>{f.grootheden.map((g, i) => (
              <tr key={i} className="border-t border-slate-200 align-top dark:border-slate-700"><td className="py-1 pr-2"><Formule tex={g.symbool} /></td><td className="py-1 pr-2"><Sub t={g.betekenis} /></td><td className="py-1">{g.eenheid}</td></tr>
            ))}</tbody>
          </table>
        </div>
      )}
      {f.aannames.length > 0 && (
        <div className="text-sm"><b>Aannames en valkuilen</b>
          <ul className="mt-1 list-disc space-y-0.5 pl-5">{f.aannames.map((a, i) => <li key={i}><Sub t={a} /></li>)}</ul>
        </div>
      )}
      <p className="text-xs text-slate-500 dark:text-slate-400">Bron: {f.bron}</p>
    </article>
  )
}

export default function Formulekaarten() {
  const [alleenExamen, setAlleenExamen] = useState(false)
  const [h, setH] = useState('')
  const lijst = FORMULES.filter((f) => (!alleenExamen || f.opExamen) && (!h || f.hoofdstuk === h))
  return (
    <div className="space-y-4">
      <PaginaTitel>Formulekaarten</PaginaTitel>
      <section className="card space-y-3 ring-2 ring-teal-500/60">
        <p className="kicker">Wat je op het examen krijgt</p>
        <p className="text-sm">Alleen deze drie: <b>het periodiek systeem</b>, <b>de bufferformule</b> en <b>de formule voor kookpuntsverhoging</b>. Geen formularium: de andere formules moet je kennen of kunnen afleiden, met hun aannames.</p>
        <details><summary className="cursor-pointer text-sm font-semibold">1. Het periodiek systeem</summary><div className="mt-2"><PSE data={{ perioden: 6 }} /></div></details>
        <div className="grid gap-2 sm:grid-cols-2">
          {FORMULES.filter((f) => f.opExamen).map((f) => (
            <div key={f.id} className="overflow-x-auto rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-800/60"><p className="text-sm font-semibold">{f.naam}</p><Formule tex={f.latex} blok /></div>
          ))}
        </div>
        <Link className="btn" to="/chem/oefenen?vaardigheid=concept"><Icoon naam="Target" size={16} />Oefen: welke formule of aanname heb je nodig?</Link>
      </section>
      <div className="flex flex-wrap items-end gap-3">
        <label className="text-sm">Hoofdstuk
          <select className="input mt-1" value={h} onChange={(e) => setH(e.target.value)}><option value="">Alle</option>{CHEM_HOOFDSTUKKEN.map((x) => <option key={x} value={x}>{kort(x)}</option>)}</select>
        </label>
        <label className="flex items-center gap-2 pb-2 text-sm"><input type="checkbox" checked={alleenExamen} onChange={(e) => setAlleenExamen(e.target.checked)} />Alleen wat je op het examen krijgt</label>
      </div>
      {CHEM_HOOFDSTUKKEN.filter((x) => lijst.some((f) => f.hoofdstuk === x)).map((x) => (
        <section key={x} className="space-y-3">
          <h2 className="text-lg font-semibold">{kort(x)}</h2>
          <div className="grid gap-3 lg:grid-cols-2">{lijst.filter((f) => f.hoofdstuk === x).map((f) => <Kaart key={f.id} f={f} />)}</div>
        </section>
      ))}
    </div>
  )
}
