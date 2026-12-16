import { PaginaTitel } from '../../../components/Pagina'
import Icoon from '../../../components/Icoon'
import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { STRUCTUUR } from '../data/structuren'
import { WEEFSEL, WEEFSELS } from '../data/weefsels'
import { PREPARATEN, maakBeeld } from '../gen/beeld'
import { HOOFDSTUKKEN } from '../inhoud'
import type { Preparaat } from '../types'
import Foto from '../ui/Foto'

const vanWeefsel = (id: string) => PREPARATEN.filter((p) => p.weefsel === id)
const volledig = (p: Preparaat) => maakBeeld(p, () => 0, { volledig: true })

export function AtlasOverzicht() {
  const [params, setParams] = useSearchParams()
  const h = Number(params.get('h') ?? 4)
  const [q, setQ] = useState('')
  const zoek = q.trim().toLowerCase()
  const lijst = WEEFSELS.filter((w) => vanWeefsel(w.id).length && w.groep !== 'werkzitting' && (zoek ? [w.naam, ...(w.synoniemen ?? [])].some((n) => n.toLowerCase().includes(zoek)) : w.hoofdstuk === h))
  return (
    <div className="space-y-4">
      <PaginaTitel>Atlas</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Blader per hoofdstuk. Open een weefsel om de structuren aan en uit te zetten en de lookalikes ernaast te leggen.</p>
      <input className="input" type="search" placeholder="Zoek een weefsel…" aria-label="Zoek een weefsel" value={q} onChange={(e) => setQ(e.target.value)} />
      {!zoek && (
        <div className="flex flex-wrap gap-1.5">
          {HOOFDSTUKKEN.map((x) => {
            const nr = Number(x.id.slice(2))
            return <button key={x.id} className={`btn !py-1 text-sm ${nr === h ? 'btn-primary' : ''}`} onClick={() => setParams({ h: String(nr) }, { replace: true })} title={x.titel}>H{nr}</button>
          })}
        </div>
      )}
      {!zoek && <h2 className="font-semibold">{HOOFDSTUKKEN.find((x) => x.id === `HS${h}`)?.titel}</h2>}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {lijst.map((w) => {
          const p = vanWeefsel(w.id)
          return (
            <Link key={w.id} to={`/histo/atlas/${w.id}`} className="card !p-2 hover:border-teal-500">
              <img src={`${import.meta.env.BASE_URL}figs-histo/${p[0].bestand}`} alt="" loading="lazy" className="h-28 w-full rounded object-cover" />
              <span className="mt-1 block text-sm font-medium leading-tight">{w.naam}</span>
              <span className="text-xs text-slate-500">{p.length} {p.length === 1 ? 'foto' : "foto's"}</span>
            </Link>
          )
        })}
        {!lijst.length && <p className="text-slate-500">Niets gevonden.</p>}
      </div>
    </div>
  )
}

function Preparaatkaart({ p, labels }: { p: Preparaat; labels: boolean }) {
  const [actief, setActief] = useState<string | null>(null)
  const ids = [...new Set(p.structuren.map((s) => s.id))].filter((id) => STRUCTUUR.has(id))
  const nummer = (id: string) => String(ids.indexOf(id) + 1)
  const pijlen = p.structuren.filter((s) => STRUCTUUR.has(s.id) && (actief ? s.id === actief : labels)).map((s) => ({ x: s.x, y: s.y, label: nummer(s.id), actief: s.id === actief }))
  const s = actief ? STRUCTUUR.get(actief)! : null
  return (
    <div className="card space-y-2 !p-3">
      <Foto beeld={volledig(p)} zonderMaskers={labels} extra={pijlen} />
      <p className="text-xs text-slate-500">{p.bron}{p.kleuring ? ` · ${p.kleuring}` : ''}{p.orgaan ? ` · ${p.orgaan}` : ''}{p.doorsnede ? ` · ${p.doorsnede}e doorsnede` : ''}{p.poll ? ' · pollfoto uit de les' : ''}</p>
      {ids.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {ids.map((id) => <button key={id} className={`chip !px-2 !py-1 ${actief === id ? '!bg-rose-700 text-white' : ''}`} aria-pressed={actief === id} onClick={() => setActief(actief === id ? null : id)}>{nummer(id)}. {STRUCTUUR.get(id)!.naam}</button>)}
        </div>
      )}
      {s && (
        <p className="rounded bg-slate-100 p-2 text-sm dark:bg-slate-900">
          <b>{s.naam}.</b> {s.uitleg}{s.functie ? ` Functie: ${s.functie}.` : ''} <Link className="underline" to={`/histo/lezen/${s.sectie}`}>Lees na →</Link>
        </p>
      )}
      {p.teControleren && <p className="text-xs text-amber-700 dark:text-amber-300"><Icoon naam="TriangleAlert" size={16} className="inline-block align-[-0.15em]" /> {p.teControleren}</p>}
    </div>
  )
}

export function AtlasWeefsel() {
  const { weefsel = '' } = useParams()
  const [labels, setLabels] = useState(false)
  const w = WEEFSEL.get(weefsel)
  if (!w) return <p>Niet gevonden. <Link className="underline" to="/histo/atlas">Terug</Link></p>
  const lijktOp = (w.lijktOp ?? []).map((id) => WEEFSEL.get(id)!).filter((x) => x && vanWeefsel(x.id).length)
  return (
    <div className="space-y-4">
      <p className="text-sm"><Link className="underline" to={`/histo/atlas?h=${w.hoofdstuk}`}>← Atlas H{w.hoofdstuk}</Link></p>
      <PaginaTitel>{w.naam}</PaginaTitel>
      <div className="card text-sm">
        <h2 className="mb-1 font-semibold">Zo herken je het</h2>
        <ul className="list-disc space-y-0.5 pl-5">{w.kenmerken.map((k) => <li key={k}>{k}</li>)}</ul>
        {w.voorkomen && <p className="mt-1"><b>Voorkomen:</b> {w.voorkomen}.</p>}
        <p className="mt-1"><Link className="underline" to={`/histo/lezen/${w.sectie}`}>Lees na in de samenvatting →</Link> <span className="text-slate-500">· {w.bron}</span></p>
      </div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={labels} onChange={(e) => setLabels(e.target.checked)} />Alle aanduidingen tonen</label>
      <div className="space-y-3">{vanWeefsel(w.id).map((p) => <Preparaatkaart key={p.id} p={p} labels={labels} />)}</div>
      {lijktOp.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-lg font-semibold">Niet verwarren met</h2>
          {lijktOp.map((x) => (
            <div key={x.id} className="card !p-3">
              <div className="grid grid-cols-2 gap-2">
                {[w, x].map((y) => (
                  <figure key={y.id}>
                    <Foto beeld={volledig(vanWeefsel(y.id)[0])} />
                    <figcaption className="mt-1 text-sm"><Link className="font-medium underline" to={`/histo/atlas/${y.id}`}>{y.naam}</Link><span className="block text-xs text-slate-600 dark:text-slate-400">{y.kenmerken[0]}</span></figcaption>
                  </figure>
                ))}
              </div>
            </div>
          ))}
        </section>
      )}
    </div>
  )
}
