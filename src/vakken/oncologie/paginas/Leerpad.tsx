import { PaginaTitel } from '../../../components/Pagina'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import SessieRunner from '../../../components/SessieRunner'
import { LEERSTOF, kort } from '../inhoud'
import { ONCO_SPECS } from '../kaarten'
import { checkVragen } from './Lezen'
import { useLeerpad } from '../opslag'
import Tekst from '../../nefro/ui/Tekst'

/** Leerpad per hoofdstuk: sectie lezen, dan 3–5 vragen, dan pas de volgende. De voortgang wordt bewaard. */
export default function OncoLeerpad() {
  const [params, setParams] = useSearchParams()
  const [pad, setPad] = useLeerpad()
  const code = params.get('h') ?? ''
  const [vragen, setVragen] = useState<ReturnType<typeof checkVragen> | null>(null)
  const h = LEERSTOF.find((x) => x.id === code)
  if (!h)
    return (
      <div className="space-y-3">
        <PaginaTitel>Leerpad</PaginaTitel>
        <p className="text-sm text-slate-600 dark:text-slate-400">Kies een hoofdstuk. Je leest een sectie, beantwoordt 3 tot 5 vragen en gaat dan pas verder.</p>
        <ul className="grid gap-2 sm:grid-cols-2">{LEERSTOF.map((x) => <li key={x.id}><button className="card w-full text-left" onClick={() => setParams({ h: x.id })}><b>{kort(x.id)} · {x.titel}</b><br /><span className="text-xs text-slate-500">{(pad[x.id]?.klaar ?? []).length}/{x.secties.length} secties af</span></button></li>)}</ul>
      </div>
    )
  const klaar = new Set(pad[h.id]?.klaar ?? [])
  const nu = h.secties.find((s) => !klaar.has(s.id))
  if (!nu) return <div className="card space-y-2"><h1 className="text-xl font-bold">{kort(h.id)} af</h1><button className="btn" onClick={() => setPad({ [h.id]: { klaar: [] } })}>Opnieuw beginnen</button> <Link className="btn" to="/onco/leerpad" onClick={() => setParams({})}>Ander hoofdstuk</Link></div>
  const heeftVragen = ONCO_SPECS.some((s) => s.sectie === nu.id && !s.oudVak)
  const af = () => { setPad({ [h.id]: { klaar: [...klaar, nu.id] } }); setVragen(null) }
  return (
    <div className="space-y-4">
      <p className="text-sm"><button className="underline" onClick={() => setParams({})}>Leerpad</button> · {kort(h.id)} {h.titel} · sectie {klaar.size + 1} van {h.secties.length}</p>
      <PaginaTitel>{nu.titel}</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Lees de sectie ({nu.blokken.length} onderdelen), kom hier terug en beantwoord de vragen.</p>
      <Link className="btn btn-primary" to={`/onco/lezen/${nu.id}`}>Lees deze sectie</Link>
      {vragen ? <SessieRunner specs={vragen} modus="leren" eisJuist onKlaar={af} /> : <div className="flex gap-2"><button className="btn" onClick={() => (heeftVragen ? setVragen(checkVragen(nu.id, 4)) : af())}>{heeftVragen ? 'Gelezen: stel me 3–5 vragen' : 'Gelezen, volgende'}</button></div>}
      <details className="text-sm"><summary className="cursor-pointer">Eerste alinea</summary>{nu.blokken[0] && 'tekst' in nu.blokken[0] && <p className="mt-2"><Tekst tekst={nu.blokken[0].tekst} /></p>}</details>
    </div>
  )
}
