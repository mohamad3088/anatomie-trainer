import { PaginaTitel } from '../../../components/Pagina'
import Icoon from '../../../components/Icoon'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { STRUCTUUR } from '../data/structuren'
import { WERKZITTING, type Taak } from '../data/werkzitting'
import { PREPARAAT, maakBeeld } from '../gen/beeld'
import Foto from '../ui/Foto'

export function WerkzittingOverzicht() {
  return (
    <div className="space-y-4">
      <PaginaTitel>Werkzitting: 14 preparaten</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Per preparaat een rondleiding: eerst zelf zoeken, dan de oplossing met aanduiding.</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {WERKZITTING.map((w) => (
          <Link key={w.nr} to={`/histo/werkzitting/${w.nr}`} className="card !p-2 hover:border-teal-500">
            <img src={`${import.meta.env.BASE_URL}figs-histo/${PREPARAAT.get(w.fotos[0])!.bestand}`} alt="" loading="lazy" className="h-28 w-full rounded object-cover" />
            <span className="mt-1 block text-sm font-medium leading-tight">{w.nr}. {w.titel}</span>
            {w.kleuring && <span className="text-xs text-slate-500">{w.kleuring}</span>}
          </Link>
        ))}
      </div>
    </div>
  )
}

/** Op welke foto's staan de structuren van deze taak? */
const aanduidingen = (foto: string, taak?: Taak) => {
  const ids = taak?.structuren ?? []
  return PREPARAAT.get(foto)!.structuren.filter((s) => ids.includes(s.id)).map((s) => ({ x: s.x, y: s.y, label: String(ids.indexOf(s.id) + 1), actief: true }))
}

export function WerkzittingPreparaat() {
  const { nr = '' } = useParams()
  const w = WERKZITTING.find((x) => x.nr === Number(nr))
  const [taak, setTaak] = useState(0)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    setTaak(0)
    setOpen(false)
    window.scrollTo(0, 0)
  }, [nr])
  if (!w) return <p>Niet gevonden. <Link className="underline" to="/histo/werkzitting">Terug</Link></p>
  const t = w.taken[taak]
  const naar = (i: number) => {
    setTaak(i)
    setOpen(false)
  }
  const ids = t.structuren ?? []
  return (
    <div className="space-y-4">
      <p className="text-sm"><Link className="underline" to="/histo/werkzitting">← Alle preparaten</Link></p>
      <PaginaTitel>{w.nr}. {w.titel}</PaginaTitel>
      {w.kleuring && <p className="text-sm text-slate-500">{w.kleuring}</p>}
      {w.fotos.map((f) => <Foto key={f} beeld={maakBeeld(PREPARAAT.get(f)!, () => 0, { volledig: true })} zonderMaskers={open} extra={open ? aanduidingen(f, t) : undefined} />)}

      <div className="card space-y-3">
        <div className="flex flex-wrap gap-1">
          {w.taken.map((_, i) => <button key={i} className={`h-8 w-8 rounded text-xs ${i === taak ? 'bg-teal-700 text-white' : 'bg-slate-200 dark:bg-slate-700'}`} aria-label={`Opdracht ${i + 1}`} onClick={() => naar(i)}>{i + 1}</button>)}
        </div>
        <p className="font-medium">Opdracht {taak + 1}: {t.opdracht}</p>
        {open ? (
          <div className="space-y-2 text-sm">
            {t.oplossing && <p><b>Oplossing:</b> {t.oplossing}</p>}
            {ids.length > 0 && (
              <ol className="space-y-1">
                {ids.map((id, i) => {
                  const s = STRUCTUUR.get(id)
                  const aangeduid = w.fotos.some((f) => PREPARAAT.get(f)!.structuren.some((x) => x.id === id))
                  return s ? <li key={id}><b>{i + 1}. {s.naam}</b> — {s.uitleg}{!aangeduid && <span className="text-slate-500"> (niet apart aangeduid op deze foto)</span>}</li> : null
                })}
              </ol>
            )}
            {t.teControleren && <p className="text-amber-700 dark:text-amber-300"><Icoon naam="TriangleAlert" size={16} className="inline-block align-[-0.15em]" /> {t.teControleren}</p>}
          </div>
        ) : (
          <button className="btn btn-primary" onClick={() => setOpen(true)}>Toon oplossing</button>
        )}
        <div className="flex flex-wrap justify-between gap-2">
          <button className="btn" disabled={taak === 0} onClick={() => naar(taak - 1)}>← Vorige opdracht</button>
          {taak < w.taken.length - 1 ? (
            <button className="btn" onClick={() => naar(taak + 1)}>Volgende opdracht →</button>
          ) : w.nr < WERKZITTING.length ? (
            <Link className="btn btn-primary" to={`/histo/werkzitting/${w.nr + 1}`}>Volgend preparaat →</Link>
          ) : (
            <Link className="btn btn-primary" to="/histo/werkzitting">Klaar</Link>
          )}
        </div>
      </div>
    </div>
  )
}
