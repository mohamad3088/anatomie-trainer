// Structuren: de databank doorzoeken per hoofdstuk; per structuur alle relaties op één plaats (in beide richtingen),
// verwarringen en routes, met de bron als link naar Lezen.
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { PaginaTitel } from '../../../components/Pagina'
import { DB, isEntiteitId, REGIO_LABEL, RELATIES, SOORT_LABEL, SOORTEN, type Feit, type Relatie } from '../databank'
import { H_CODES, H_TITEL } from '../indeling'
import { sectieVanBron } from '../inhoud'
import { normTekst } from '../waarheid'

/** hoe een relatie heet vanuit het subject (heen) en vanuit het object (terug) */
const HEEN: Record<Relatie, string> = {
  loopt_door: 'Loopt door', innerveert: 'Innerveert', tak_van: 'Tak van', origo: 'Origo', insertie: 'Insertie', functie: 'Functie', soort_zenuw: 'Soort zenuw',
  mondt_uit_in: 'Mondt uit in', ligt_op_niveau: 'Ligging / niveau', deel_van: 'Onderdeel van', articuleert_met: 'Articuleert met', gevoel_van: 'Geeft gevoel van',
}
const TERUG: Record<Relatie, string> = {
  loopt_door: 'Wat loopt erdoor', innerveert: 'Geïnnerveerd door', tak_van: 'Takken', origo: 'Spieren die hier ontspringen', insertie: 'Spieren die hier aanhechten', functie: 'Spieren met deze functie',
  soort_zenuw: 'Zenuwen van deze soort', mondt_uit_in: 'Wat erin uitmondt', ligt_op_niveau: 'Wat op dit niveau ligt', deel_van: 'Onderdelen', articuleert_met: 'Articuleert met', gevoel_van: 'Gevoel geleverd door',
}

function Bron({ bron }: { bron: string }) {
  const s = sectieVanBron(bron)
  return s ? <Link className="text-xs text-slate-500 underline" to={`/thk-ontleed/lezen/${s}`}>{bron}</Link> : <span className="text-xs text-slate-500">{bron}</span>
}

function Naar({ id }: { id: string }) {
  if (!isEntiteitId(id)) return <span>{id}</span>
  const e = DB.entiteiten.get(id)
  return <Link className="font-medium text-teal-700 underline-offset-2 hover:underline dark:text-teal-400" to={`/thk-ontleed/structuren?id=${id}`}>{e?.naam ?? id}</Link>
}

function FeitRegel({ f, kant }: { f: Feit; kant: 'object' | 'subject' }) {
  return (
    <li className="py-1">
      <Naar id={kant === 'object' ? f.object : f.subject} />
      {f.teControleren && <span className="chip ml-2 !bg-amber-100 !text-amber-900 dark:!bg-amber-900/40 dark:!text-amber-100" title={f.twijfel}>te controleren</span>}
      {f.letOp && <p className="text-xs text-rose-700 dark:text-rose-300">Let op: {f.letOp}</p>}
      <div><Bron bron={f.bron} /></div>
    </li>
  )
}

function Detail({ id }: { id: string }) {
  const e = DB.entiteiten.get(id)
  if (!e) return <p>Structuur niet gevonden.</p>
  const heen = DB.feiten.filter((f) => f.subject === id)
  const terug = DB.feiten.filter((f) => f.object === id)
  const verwar = DB.verwarringen.filter((v) => v.a === id || v.b === id)
  const naam = normTekst(e.naam)
  const routes = DB.routes.filter((r) => r.stappen.some((s) => normTekst(s).includes(naam)))
  const groep = (lijst: Feit[]) => RELATIES.map((r) => [r, lijst.filter((f) => f.relatie === r)] as const).filter(([, l]) => l.length)
  return (
    <article className="card space-y-4">
      <header>
        <p className="text-xs uppercase tracking-wide text-slate-500">{SOORT_LABEL[e.soort]} · {REGIO_LABEL[e.regio]} · {e.hoofdstuk} {H_TITEL[e.hoofdstuk]}</p>
        <h2 className="text-xl font-semibold">{e.naam}</h2>
        {e.synoniemen?.length ? <p className="text-sm text-slate-600 dark:text-slate-400">Ook: {e.synoniemen.join(', ')}</p> : null}
        {e.buitenExamen && <p className="chip mt-1">geen examenstof (rood op de dia)</p>}
        <Bron bron={e.bron} />
      </header>
      {groep(heen).map(([r, l]) => (
        <section key={`h-${r}`}><h3 className="text-sm font-semibold">{HEEN[r]}</h3><ul className="divide-y divide-slate-100 dark:divide-slate-800">{l.map((f) => <FeitRegel key={f.id} f={f} kant="object" />)}</ul></section>
      ))}
      {groep(terug).map(([r, l]) => (
        <section key={`t-${r}`}><h3 className="text-sm font-semibold">{TERUG[r]}</h3><ul className="divide-y divide-slate-100 dark:divide-slate-800">{l.map((f) => <FeitRegel key={f.id} f={f} kant="subject" />)}</ul></section>
      ))}
      {verwar.length > 0 && (
        <section><h3 className="text-sm font-semibold">Niet verwarren met</h3>
          <ul className="space-y-1">{verwar.map((v, i) => <li key={i}><Naar id={v.a === id ? v.b : v.a} />: <span className="text-sm">{v.uitleg}</span> <Bron bron={v.bron} /></li>)}</ul>
        </section>
      )}
      {routes.length > 0 && (
        <section><h3 className="text-sm font-semibold">Komt voor in deze routes</h3>
          <ul className="space-y-1 text-sm">{routes.map((r) => <li key={r.id}><b>{r.titel}</b>: {r.stappen.join(' → ')}</li>)}</ul>
        </section>
      )}
      {!heen.length && !terug.length && <p className="text-sm text-slate-500">Geen relaties in de databank.</p>}
    </article>
  )
}

export default function ThkStructuren() {
  const [params, setParams] = useSearchParams()
  const id = params.get('id')
  const [q, setQ] = useState('')
  const [h, setH] = useState('')
  const [soort, setSoort] = useState('')
  const lijst = useMemo(() => {
    const n = normTekst(q)
    return [...DB.entiteiten.values()]
      .filter((e) => (!h || e.hoofdstuk === h) && (!soort || e.soort === soort) && (!n || [e.naam, ...(e.synoniemen ?? [])].some((x) => normTekst(x).includes(n))))
      .sort((a, b) => a.naam.localeCompare(b.naam, 'nl'))
  }, [q, h, soort])
  return (
    <div className="space-y-4">
      <PaginaTitel>Structuren</PaginaTitel>
      {id ? (
        <>
          <button className="btn" onClick={() => setParams({})}>← Alle structuren</button>
          <Detail id={id} />
        </>
      ) : (
        <>
          <p className="text-sm text-slate-600 dark:text-slate-400">{DB.entiteiten.size} structuren en {DB.feiten.length} relaties uit de samenvatting. Klik een structuur aan om alles erover op één plaats te zien.</p>
          <div className="grid gap-3 sm:grid-cols-3">
            <input className="input" type="search" placeholder="Zoek (ook synoniemen)…" aria-label="Zoek een structuur" value={q} onChange={(e) => setQ(e.target.value)} />
            <select className="input" aria-label="Hoofdstuk" value={h} onChange={(e) => setH(e.target.value)}><option value="">Alle hoofdstukken</option>{H_CODES.map((x) => <option key={x} value={x}>{x} {H_TITEL[x]}</option>)}</select>
            <select className="input" aria-label="Soort" value={soort} onChange={(e) => setSoort(e.target.value)}><option value="">Alle soorten</option>{SOORTEN.map((s) => <option key={s} value={s}>{SOORT_LABEL[s]}</option>)}</select>
          </div>
          <p className="text-xs text-slate-500">{lijst.length} gevonden</p>
          <ul className="grid gap-x-4 sm:grid-cols-2 lg:grid-cols-3">
            {lijst.slice(0, 400).map((e) => (
              <li key={e.id} className="border-b border-slate-100 py-1 text-sm dark:border-slate-800">
                <Link to={`/thk-ontleed/structuren?id=${e.id}`} className="flex justify-between gap-2"><span>{e.naam}</span><span className="text-xs text-slate-500">{SOORT_LABEL[e.soort]}</span></Link>
              </li>
            ))}
          </ul>
          {lijst.length > 400 && <p className="text-xs text-slate-500">Toon er meer door te zoeken of te filteren.</p>}
        </>
      )}
    </div>
  )
}
