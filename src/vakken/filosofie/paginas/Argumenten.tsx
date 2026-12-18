// Argumentkaarten (fi:arg:<id>, uit argumenten.json): per argument de redenering (open te klappen) en oefenen in
// vijf vormen: tegenargumenten koppelen aan premissen (slepen, ook touch), welke premisse valt weg, welk tegenargument
// hoort erbij, wat is de conclusie, en de redenering in volgorde zetten. Filter ?h=FI<n>.
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import { StopKnop } from '../../../components/Oefen'
import { PaginaTitel } from '../../../components/Pagina'
import { shuffle } from '../../../lib/questions'
import { ARGUMENTEN, conceptNaam, kopVanBron, sectieVanBron } from '../bank'
import { HOOFDSTUKKEN, kort } from '../inhoud'
import { ITEMS, argumentKaart, type Item } from '../kaarten'
import { FiloReeks } from '../ui/Reeks'
import { ARG_VORM_LABEL, argumentVormen } from '../vormen'

const AANTAL = 10
const itemVan = (id: string) => ITEMS.find((i) => i.kaartId === argumentKaart(id) && i.vorm === 'argument')

export default function FiloArgumenten() {
  const [params, setParams] = useSearchParams()
  const h = params.get('h')
  const [reeks, setReeks] = useState<{ titel: string; items: Item[]; nr: number } | null>(null)
  const hoofdstukken = HOOFDSTUKKEN.filter((x) => ARGUMENTEN.some((a) => a.hoofdstuk === x.id))
  const lijst = useMemo(() => ARGUMENTEN.filter((a) => !h || a.hoofdstuk === h), [h])
  const start = (titel: string, items: Item[]) => setReeks((r) => ({ titel, items, nr: (r?.nr ?? 0) + 1 }))
  const reeksVan = (ids: string[]) => {
    const pool = ids.map(itemVan).filter((x): x is Item => !!x)
    const uit: Item[] = []
    while (uit.length < Math.min(AANTAL, Math.max(pool.length, 3))) uit.push(...shuffle(pool))
    return uit.slice(0, Math.min(AANTAL, Math.max(pool.length, 3)))
  }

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
      <PaginaTitel>Argumenten</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        De argumenten uit de les met hun premissen, conclusie en tegenargumenten. Oefen ze in vijf vormen: koppelen (sleep elk tegenargument naar de premisse die het onderuit haalt), welke premisse valt weg, welk tegenargument hoort erbij, wat is de conclusie, en de redenering in volgorde.
      </p>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Hoofdstuk">
        <button role="tab" aria-selected={!h} className={`btn !px-3 !py-1 text-sm ${!h ? 'btn-primary' : ''}`} onClick={() => setParams({}, { replace: true })}>Alle</button>
        {hoofdstukken.map((x) => (
          <button key={x.id} role="tab" aria-selected={h === x.id} title={x.titel} className={`btn !px-3 !py-1 text-sm ${h === x.id ? 'btn-primary' : ''}`} onClick={() => setParams({ h: x.id }, { replace: true })}>{kort(x.id)}</button>
        ))}
      </div>
      <button className="btn btn-primary" onClick={() => start(h ? `Argumenten ${kort(h)}` : 'Argumenten', reeksVan(lijst.map((a) => a.id)))}>
        <Icoon naam="Shuffle" size={16} /> Oefen {lijst.length} argumenten ({Math.min(AANTAL, Math.max(lijst.length, 3))} opgaven)
      </button>
      <ul className="space-y-3">
        {lijst.map((a) => {
          const sectie = sectieVanBron(a.bron)
          const vormen = argumentVormen(a)
          return (
            <li key={a.id} className="card space-y-2">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold">{a.titel}</p>
                  <p className="text-xs text-slate-500">
                    {kort(a.hoofdstuk)}{a.wie ? ` · ${conceptNaam(a.wie)}` : ''}
                    {sectie && <> · <Link className="underline" to={`/filo/lezen/${sectie}`}>{kopVanBron(a.bron)}</Link></>}
                  </p>
                </div>
                <button className="btn shrink-0" onClick={() => start(a.titel, reeksVan([a.id]))}>Oefen</button>
              </div>
              <div className="flex flex-wrap gap-1.5 text-xs">
                {vormen.map((v) => <span key={v} className="chip">{ARG_VORM_LABEL[v]}</span>)}
                {a.teControleren && <span className="chip !bg-amber-200 !text-amber-900 dark:!bg-amber-800 dark:!text-amber-100">Te controleren</span>}
              </div>
              <details className="text-sm">
                <summary className="cursor-pointer text-slate-600 dark:text-slate-300">Bekijk de redenering</summary>
                <div className="mt-2 space-y-2">
                  <ol className="list-decimal space-y-1 pl-5">{a.premissen.map((p, i) => <li key={i}>{p}</li>)}</ol>
                  <p><b>Conclusie:</b> {a.conclusie}</p>
                  {a.tegen.length > 0 && (
                    <div>
                      <p className="font-medium">Tegenargumenten</p>
                      <ul className="list-disc space-y-1 pl-5">
                        {a.tegen.map((t, i) => (
                          <li key={i}>
                            {t.tekst}
                            <span className="text-xs text-slate-500"> {t.wie ? `(${conceptNaam(t.wie)}) ` : ''}{t.valtWeg !== null ? `→ premisse ${t.valtWeg + 1}` : ''}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {a.volgorde.length >= 3 && (
                    <div>
                      <p className="font-medium">Opbouw</p>
                      <ol className="list-decimal space-y-1 pl-5">{a.volgorde.map((s, i) => <li key={i}>{s}</li>)}</ol>
                    </div>
                  )}
                </div>
              </details>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
