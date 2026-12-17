// "Wat als?" (/thk-bio/wat-als?n=<netwerk>&i=<ingreep>): kies een netwerk en een ingreep, zie wat stijgt, daalt of
// gelijk blijft (en wat pas later als compensatie volgt), elk met de reden en de sectie in de samenvatting.
import { useSearchParams, Link } from 'react-router-dom'
import { PaginaTitel } from '../../../components/Pagina'
import { kort, sectieTitel } from '../inhoud'
import { NETWERKEN, PIJL, bronSectie, hoofdletter, type Richting } from '../netwerk'

const KLEUR: Record<Richting, string> = {
  1: 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20',
  [-1]: 'border-rose-500 bg-rose-50 dark:bg-rose-900/20',
  0: 'border-slate-400 bg-slate-50 dark:bg-slate-800/60',
}

export default function ThkBioWatAls() {
  const [params, setParams] = useSearchParams()
  const n = NETWERKEN.find((x) => x.id === params.get('n')) ?? NETWERKEN[0]
  const ingreep = n.ingrepen.find((x) => x.id === params.get('i')) ?? null
  const effect = new Map(ingreep?.gevolgen.map((g) => [g.k, g]) ?? [])
  const zet = (nw: string, i?: string) => setParams(i ? { n: nw, i } : { n: nw }, { replace: true })

  return (
    <div className="space-y-4">
      <PaginaTitel>Wat als?</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Klik een ingreep aan en zie wat stijgt (↑), daalt (↓) of gelijk blijft (=). Alleen gevolgen die in de samenvatting staan; wat er niet bij staat, is niet ingevuld. "Later" = compensatie of een effect op langere termijn.</p>
      <label className="block max-w-md text-sm">Netwerk
        <select className="input mt-1" value={n.id} onChange={(e) => zet(e.target.value)}>
          {NETWERKEN.map((x) => <option key={x.id} value={x.id}>{kort(x.hoofdstuk)} · {x.titel}</option>)}
        </select>
      </label>
      <p className="text-sm">{n.uitleg}</p>
      <div className="flex flex-wrap gap-2">
        {n.ingrepen.map((i) => (
          <button key={i.id} aria-pressed={ingreep?.id === i.id} onClick={() => zet(n.id, ingreep?.id === i.id ? undefined : i.id)}
            className={`rounded-full border px-3 py-1.5 text-sm transition ${ingreep?.id === i.id ? 'border-teal-600 bg-teal-50 font-semibold ring-1 ring-teal-600 dark:border-teal-400 dark:bg-teal-500/10' : 'border-slate-200 hover:border-slate-300 dark:border-slate-700'}`}>
            {i.naam}{i.tand ? ' · tand' : ''}
          </button>
        ))}
      </div>
      {ingreep && (
        <div className="card space-y-1 text-sm">
          <p className="font-semibold">{ingreep.situatie}</p>
          <p className="text-xs text-slate-500">Bron: {kort(ingreep.bron[0])} › <Link className="underline" to={`/thk-bio/lezen/${bronSectie(ingreep.bron)}`}>{sectieTitel(bronSectie(ingreep.bron))}</Link></p>
        </div>
      )}
      <ul className="grid gap-2 sm:grid-cols-2">
        {Object.entries(n.knopen).map(([k, knoop]) => {
          const g = effect.get(k)
          return (
            <li key={k} className={`rounded-xl border px-3 py-2 text-sm transition ${g ? KLEUR[g.r] : 'border-slate-200 dark:border-slate-700'} ${ingreep && !g ? 'opacity-50' : ''}`}>
              <div className="flex items-start justify-between gap-2">
                <span className="font-medium">{hoofdletter(knoop.naam)}</span>
                {g && <span className="shrink-0 text-lg font-bold leading-none">{PIJL[g.r]}{g.later ? <span className="ml-1 align-middle text-[10px] font-normal">later</span> : null}</span>}
              </div>
              {g && <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">{g.waarom}</p>}
              <Link className="mt-1 inline-block text-[11px] text-slate-500 underline" to={`/thk-bio/lezen/${bronSectie(knoop.bron)}`}>{sectieTitel(bronSectie(knoop.bron))}</Link>
            </li>
          )
        })}
      </ul>
      <p className="text-sm"><Link className="underline" to="/thk-bio/oefenen?soort=watals">Oefen met wat-als-vragen</Link> · <Link className="underline" to="/thk-bio/oefenen?soort=labo">Labowaarden → oorzaak</Link></p>
    </div>
  )
}
