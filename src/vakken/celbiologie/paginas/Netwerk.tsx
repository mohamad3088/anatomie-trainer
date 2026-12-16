import { PaginaTitel } from '../../../components/Pagina'
// Verken de signaalroutes: kies een ingreep en zie wat er stroomafwaarts verandert.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MODULES, MODULE_BY_ID, lagen, propageer, type Teken } from '../netwerk'

const KLEUR = (s: number | undefined) =>
  s === undefined ? 'border-slate-300 dark:border-slate-600' : s > 0 ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/40' : s < 0 ? 'border-rose-500 bg-rose-50 dark:bg-rose-900/40' : 'border-amber-500 bg-amber-50 dark:bg-amber-900/40'
const PIJL = (s: number | undefined) => (s === undefined ? '' : s > 0 ? '▲ ' : s < 0 ? '▼ ' : '± ')

export default function Netwerk() {
  const [id, setId] = useState(MODULES[0].id)
  const [keuze, setKeuze] = useState<{ knoop: string; richting: Teken; naam: string; werking?: string } | null>(null)
  const m = MODULE_BY_ID.get(id)!
  const effect = keuze ? propageer(m, keuze.knoop, keuze.richting) : new Map<string, number>()

  const klikKnoop = (k: string) => {
    const richting: Teken = keuze?.knoop === k && keuze.richting === 1 ? -1 : 1
    setKeuze(keuze?.knoop === k && keuze.richting === -1 ? null : { knoop: k, richting, naam: `${richting > 0 ? 'Meer' : 'Minder'}: ${m.knopen[k]}` })
  }

  return (
    <div className="space-y-4">
      <PaginaTitel>Signaalnetwerk</PaginaTitel>
      <select className="input" aria-label="Route" value={id} onChange={(e) => { setId(e.target.value); setKeuze(null) }}>
        {MODULES.map((x) => <option key={x.id} value={x.id}>{x.titel}</option>)}
      </select>
      <p className="text-sm text-slate-600 dark:text-slate-400">{m.context} Voorspel eerst zelf, kies dan een ingreep (of tik op een blok: één keer meer, twee keer minder).</p>

      <div className="flex flex-wrap gap-2">
        {m.ingrepen.map((i) => (
          <button key={i.naam} className={`rounded-full border px-3 py-1 text-sm ${keuze?.naam === i.naam ? 'border-teal-600 bg-teal-600 text-white' : 'border-slate-300 dark:border-slate-600'}`} onClick={() => setKeuze(keuze?.naam === i.naam ? null : i)}>
            {i.naam}
          </button>
        ))}
      </div>
      {keuze && <p className="card !p-3 text-sm"><b>{keuze.naam}</b>{keuze.werking ? `: ${keuze.werking}.` : ''}</p>}

      <div className="card space-y-3">
        {lagen(m).map((rij, i) => (
          <div key={i} className="flex flex-wrap justify-center gap-2">
            {rij.map((k) => {
              const bronnen = m.kanten.filter(([, b]) => b === k)
              return (
                <button key={k} onClick={() => klikKnoop(k)} className={`min-w-[9rem] flex-1 rounded-lg border-2 px-2 py-1.5 text-sm sm:max-w-[17rem] ${KLEUR(effect.get(k))}`}>
                  <span className="block font-medium">{PIJL(effect.get(k))}{m.knopen[k]}</span>
                  {bronnen.map(([a, , teken]) => (
                    <span key={a} className="block text-[11px] text-slate-500">{teken > 0 ? '↑ gestimuleerd door' : '⊣ geremd door'} {m.knopen[a]}</span>
                  ))}
                </button>
              )
            })}
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <Link className="btn btn-primary !py-1 text-sm" to={`/cel/trainer/net-${m.id}`}>Vragen over deze route</Link>
        <Link className="btn !py-1 text-sm" to="/cel/trainer/netwerk">Alle oorzaak-gevolgvragen</Link>
      </div>
    </div>
  )
}
