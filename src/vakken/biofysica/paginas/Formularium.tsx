// Het formularium overgetypt (KaTeX), per rubriek, met traagheidsmomenten en constanten. De PDF zoals op het examen
// staat er bovenaan; wat er NIET op staat (en dus gekend moet zijn) staat in de Formulariumtrainer.
import { Link } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import { PaginaTitel } from '../../../components/Pagina'
import { FORMULARIUM } from '../bank'
import { getal } from '../getal'
import Formule from '../ui/Formule'
import { FORMULARIUM_PDF } from '../ui/FormulariumPaneel'

/** Een "formule" die alleen tekst is (\\text{…}) wordt gewone tekst: KaTeX breekt geen lange zinnen af. */
const alleenTekst = (latex: string) => /^\\text\{([^{}]*)\}\.?$/.exec(latex.trim())?.[1]

export default function BiofysFormularium() {
  return (
    <div className="space-y-5">
      <PaginaTitel>Formularium</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Overgetypt uit het {FORMULARIUM.versie}. Op het examen krijg je de PDF; oefen ermee zoals hij is.</p>
      <div className="flex flex-wrap gap-2">
        <a className="btn" href={FORMULARIUM_PDF} target="_blank" rel="noreferrer"><Icoon naam="FileText" size={16} /> PDF zoals op het examen</a>
        <Link className="btn btn-primary" to="/biofys/formularium-trainer">Formulariumtrainer</Link>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {FORMULARIUM.rubrieken.map((r) => (
          <section key={r.titel} className="card space-y-2">
            <h2 className="font-bold">{r.titel}</h2>
            <dl className="space-y-2 text-sm">
              {r.formules.map((f, i) => (
                <div key={i} className="overflow-x-auto overflow-y-hidden">
                  <dt className="text-xs text-slate-500 dark:text-slate-400">{f.naam}</dt>
                  <dd>{!f.latex ? <em>(niet overgetypt: zie PDF)</em> : alleenTekst(f.latex) ?? <Formule tex={f.latex} />}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
      <section className="card space-y-2">
        <h2 className="font-bold">Traagheidsmomenten</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs text-slate-500"><th className="p-1">Voorwerp</th><th className="p-1">As</th><th className="p-1">I</th></tr></thead>
            <tbody>{FORMULARIUM.traagheidsmomenten.map((t) => <tr key={t.voorwerp + t.as} className="border-t border-slate-200 dark:border-slate-800"><td className="p-1">{t.voorwerp}</td><td className="p-1">{t.as}</td><td className="p-1"><Formule tex={t.latex} /></td></tr>)}</tbody>
          </table>
        </div>
      </section>
      <section className="card space-y-2">
        <h2 className="font-bold">Constanten</h2>
        <ul className="grid gap-1 text-sm sm:grid-cols-2">
          {FORMULARIUM.constanten.map((c) => <li key={c.naam}><b>{c.symbool}</b> ({c.naam}) = {getal(c.waarde)} {c.eenheid}</li>)}
        </ul>
      </section>
      <p className="text-xs text-slate-500">Bron: {FORMULARIUM.bron}</p>
    </div>
  )
}
