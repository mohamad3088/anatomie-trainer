// Logische trainers (fase 3b): ziektecalculator, therapie of verbetering, pervers volgens wie, Popper-check, Hume,
// deontisch vierkant, Epicurus. Kies een trainer (reeks van 10) of een mix. Deep-link ?t=<naam> (bv. ?t=ziekte).
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import { StopKnop } from '../../../components/Oefen'
import { PaginaTitel } from '../../../components/Pagina'
import { kopVanBron, sectieVanBron } from '../bank'
import { TRAINERS } from '../gen/trainers'
import { ITEMS, type Item } from '../kaarten'
import { FiloReeks } from '../ui/Reeks'

const AANTAL = 10
const naam = (id: string) => id.replace('fi:gen:', '')
const itemVan = (id: string) => ITEMS.find((i) => i.kaartId === id && i.vorm === 'trainer')!

export default function FiloTrainers() {
  const [params, setParams] = useSearchParams()
  const [reeks, setReeks] = useState<{ titel: string; items: Item[]; nr: number } | null>(null)
  const gekozen = params.get('t')
  const start = (titel: string, ids: string[]) => setReeks((r) => ({ titel, items: Array.from({ length: AANTAL }, () => itemVan(ids[Math.floor(Math.random() * ids.length)])), nr: (r?.nr ?? 0) + 1 }))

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
      <PaginaTitel>Trainers</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        Logische oefeningen waarvan het antwoord volgt uit de definities van de les. Elke opgave is een situatie uit de samenvatting of een neutrale situatie met alle gegevens erin; na je keuze zie je waarom elke optie juist of fout is, met de bron.
      </p>
      <button className="btn btn-primary" onClick={() => start('Mix van alle trainers', TRAINERS.map((t) => t.id))}><Icoon naam="Shuffle" size={16} /> Mix van {AANTAL} opgaven</button>
      <ul className="grid gap-3 sm:grid-cols-2">
        {TRAINERS.map((t) => {
          const sectie = sectieVanBron(t.bron)
          return (
            <li key={t.id} className={`card flex flex-col gap-2 ${gekozen === naam(t.id) ? 'ring-2 ring-teal-500' : ''}`}>
              <p className="font-semibold">{t.naam}</p>
              <p className="text-sm text-slate-600 dark:text-slate-300">{t.uitleg}</p>
              {sectie && <p className="text-xs text-slate-500"><Link className="underline" to={`/filo/lezen/${sectie}`}>{kopVanBron(t.bron)}</Link></p>}
              <button className="btn mt-auto self-start" onClick={() => { setParams({ t: naam(t.id) }, { replace: true }); start(t.naam, [t.id]) }}>Start {AANTAL} opgaven</button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
