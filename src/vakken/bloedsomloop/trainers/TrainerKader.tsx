// Kader rond elke trainerpagina: titel, korte uitleg, tabs "Oefenen" en "Leren" (de trainer levert beide)
// en een optioneel `beeld` boven de tabs (bv. een vaste tekening). De gekozen tab staat in ?modus=leren.
import type { ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import { PaginaTitel } from '../../../components/Pagina'
import { sectieTitel } from '../inhoud'
import { TRAINER } from './trainers'
import type { TrainerNaam } from './types'

export function KomtNog({ trainer }: { trainer: TrainerNaam }) {
  const t = TRAINER[trainer]
  return (
    <div className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
      <p>Wat hier komt:</p>
      <ul className="list-disc space-y-1 pl-5">{t.komt.map((k) => <li key={k}>{k}</li>)}</ul>
      <p>Lees intussen: <Link className="underline" to={`/bloed/lezen/${t.sectie}`}>{sectieTitel(t.sectie)}</Link>.</p>
    </div>
  )
}

export default function TrainerKader({ trainer, oefenen, leren, beeld }: { trainer: TrainerNaam; oefenen: ReactNode; leren?: ReactNode; beeld?: ReactNode }) {
  const t = TRAINER[trainer]
  const [params, setParams] = useSearchParams()
  const modus = params.get('modus') === 'leren' ? 'leren' : 'oefenen'
  const zet = (m: 'oefenen' | 'leren') => setParams((p) => { const n = new URLSearchParams(p); if (m === 'leren') n.set('modus', 'leren'); else n.delete('modus'); return n }, { replace: true })
  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3">
        <span className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white"><Icoon naam={t.icoon} size={20} /></span>
        <div className="min-w-0 flex-1">
          <PaginaTitel>{t.titel}</PaginaTitel>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{t.kort}</p>
        </div>
      </div>
      <p className="text-sm"><Link className="inline-flex items-center gap-1 underline" to="/bloed/oefenen"><Icoon naam="ChevronRight" size={14} className="rotate-180" />Alle trainers</Link></p>
      {beeld && <div className="card overflow-x-auto">{beeld}</div>}
      <div className="tabs" role="tablist" aria-label="Modus">
        {(['oefenen', 'leren'] as const).map((m) => (
          <button key={m} type="button" role="tab" className="tab" aria-selected={modus === m} onClick={() => zet(m)}>
            <span className="inline-flex items-center gap-1.5"><Icoon naam={m === 'oefenen' ? 'Target' : 'SlidersHorizontal'} size={16} />{m === 'oefenen' ? 'Oefenen' : 'Leren'}</span>
          </button>
        ))}
      </div>
      <div role="tabpanel">
        {modus === 'oefenen' ? oefenen : leren ?? (
          <section className="card space-y-2">
            <p className="flex items-center gap-2 font-semibold"><Icoon naam="Timer" size={18} />Leermodus in opbouw</p>
            <KomtNog trainer={trainer} />
          </section>
        )}
      </div>
    </div>
  )
}
