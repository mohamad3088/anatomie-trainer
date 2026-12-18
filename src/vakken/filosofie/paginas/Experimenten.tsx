// Gedachte-experimenten (fi:exp:<id>, uit experimenten.json): een fiche per experiment en een oefenreeks
// (wat wil het aantonen, tegen welke positie, wie bedacht het als de bron dat zegt). Filter ?h=FI<n>.
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import { StopKnop } from '../../../components/Oefen'
import { PaginaTitel } from '../../../components/Pagina'
import { shuffle } from '../../../lib/questions'
import { EXPERIMENTEN, kopVanBron, sectieVanBron } from '../bank'
import { HOOFDSTUKKEN, kort } from '../inhoud'
import { ITEMS, experimentKaart, type Item } from '../kaarten'
import { FiloReeks } from '../ui/Reeks'

const AANTAL = 10
const itemVan = (id: string) => ITEMS.find((i) => i.kaartId === experimentKaart(id) && i.vorm === 'experiment')

export default function FiloExperimenten() {
  const [params, setParams] = useSearchParams()
  const h = params.get('h')
  const [reeks, setReeks] = useState<{ titel: string; items: Item[]; nr: number } | null>(null)
  const hoofdstukken = HOOFDSTUKKEN.filter((x) => EXPERIMENTEN.some((e) => e.hoofdstuk === x.id))
  const lijst = useMemo(() => EXPERIMENTEN.filter((e) => !h || e.hoofdstuk === h), [h])
  const reeksVan = (ids: string[]) => {
    const pool = ids.map(itemVan).filter((x): x is Item => !!x)
    const n = Math.min(AANTAL, Math.max(pool.length, 3))
    const uit: Item[] = []
    while (uit.length < n) uit.push(...shuffle(pool))
    return uit.slice(0, n)
  }
  const start = (titel: string, ids: string[]) => setReeks((r) => ({ titel, items: reeksVan(ids), nr: (r?.nr ?? 0) + 1 }))

  if (reeks)
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <PaginaTitel>{reeks.titel}</PaginaTitel>
          <StopKnop onClick={() => setReeks(null)} />
        </div>
        <FiloReeks key={reeks.nr} items={reeks.items} />
      </div>
    )

  return (
    <div className="space-y-4">
      <PaginaTitel>Gedachte-experimenten</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Elk gedachte-experiment uit de les: wat het wil aantonen, tegen welke positie het ingaat en (als de les het zegt) wie het bedacht.</p>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Hoofdstuk">
        <button role="tab" aria-selected={!h} className={`btn !px-3 !py-1 text-sm ${!h ? 'btn-primary' : ''}`} onClick={() => setParams({}, { replace: true })}>Alle</button>
        {hoofdstukken.map((x) => (
          <button key={x.id} role="tab" aria-selected={h === x.id} title={x.titel} className={`btn !px-3 !py-1 text-sm ${h === x.id ? 'btn-primary' : ''}`} onClick={() => setParams({ h: x.id }, { replace: true })}>{kort(x.id)}</button>
        ))}
      </div>
      <button className="btn btn-primary" onClick={() => start(h ? `Gedachte-experimenten ${kort(h)}` : 'Gedachte-experimenten', lijst.map((e) => e.id))}>
        <Icoon naam="Shuffle" size={16} /> Oefenreeks ({Math.min(AANTAL, Math.max(lijst.length, 3))} opgaven)
      </button>
      <ul className="grid gap-3 lg:grid-cols-2">
        {lijst.map((e) => {
          const sectie = sectieVanBron(e.bron)
          return (
            <li key={e.id} className="card flex flex-col gap-2">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold">{e.naam}</p>
                  <p className="text-xs text-slate-500">{kort(e.hoofdstuk)}{e.bedenker ? ` · ${e.bedenker}` : ''}</p>
                </div>
                {e.teControleren && <span className="chip !bg-amber-200 text-xs !text-amber-900 dark:!bg-amber-800 dark:!text-amber-100">Te controleren</span>}
              </div>
              <p className="text-sm">{e.beschrijving}</p>
              <details className="text-sm">
                <summary className="cursor-pointer text-slate-600 dark:text-slate-300">Wat wil het aantonen?</summary>
                <dl className="mt-2 space-y-1">
                  <div><dt className="inline font-medium">Wil aantonen: </dt><dd className="inline">{e.wilAantonen}</dd></div>
                  <div><dt className="inline font-medium">Tegen: </dt><dd className="inline">{e.tegenPositie}</dd></div>
                </dl>
              </details>
              <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-1">
                {sectie ? <Link className="text-xs text-slate-500 underline" to={`/filo/lezen/${sectie}`}>{kopVanBron(e.bron)}</Link> : <span />}
                <button className="btn" onClick={() => start(e.naam, [e.id])}>Oefen</button>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
