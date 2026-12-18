// Begrippen als flashcards met FSRS (/thk-bio/begrippen): term → definitie, beoordeel met Opnieuw/Moeilijk/Goed/Makkelijk.
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { StopKnop } from '../../../components/Oefen'
import { PaginaTitel, SessieKader, SessieKlaar } from '../../../components/Pagina'
import { db, type KaartRec } from '../../../lib/db'
import { RATING_LABEL, logVan, pasToe } from '../../../lib/srs'
import { sectieId, type Begrip } from '../bank'
import { LEERSTOF, kort } from '../inhoud'
import { NIEUW_PER_DAG, nieuweBegripKaart, planBegrippen } from '../flashcards'

export default function ThkBioBegrippen() {
  const [kaarten, setKaarten] = useState<Map<string, KaartRec> | null>(null)
  const [hoofdstuk, setHoofdstuk] = useState('')
  const [tand, setTand] = useState(false)
  const [rij, setRij] = useState<Begrip[] | null>(null)
  const [i, setI] = useState(0)
  const [open, setOpen] = useState(false)
  const [stand, setStand] = useState({ juist: 0, fout: 0 })
  const laad = () => db.kaarten.where('id').startsWith('bt:bg:').toArray().then((k) => setKaarten(new Map(k.map((x) => [x.id, x]))))
  useEffect(() => { void laad() }, [])
  if (!kaarten) return <p>Laden…</p>
  const plan = planBegrippen({ kaarten, now: new Date(), hoofdstuk, tand })

  if (rij) {
    const b = rij[i]
    const stop = () => { setRij(null); setI(0); setStand({ juist: 0, fout: 0 }); void laad() }
    if (!b) return <div className="card space-y-3 text-center"><SessieKlaar res={{ totaal: stand.juist + stand.fout, juist: stand.juist, fout: stand.fout }} titel="Begrippen klaar" eenheid="kaarten" /><button className="btn btn-primary" onClick={stop}>Terug</button></div>
    const beoordeel = async (rating: 1 | 2 | 3 | 4) => {
      const now = new Date()
      const rec = (await db.kaarten.get(b.id)) ?? nieuweBegripKaart(b, now)
      const { rec: nieuw } = pasToe(rec, rating, now)
      await db.kaarten.put(nieuw)
      await db.logs.add(logVan(nieuw, rating, rating >= 3 ? 1 : 0, 0, 'sessie', now))
      setStand((s) => (rating >= 3 ? { ...s, juist: s.juist + 1 } : { ...s, fout: s.fout + 1 }))
      setOpen(false)
      setI((x) => x + 1)
    }
    return (
      <div className="space-y-3">
        <StopKnop onClick={stop} />
        <SessieKader positie={i + 1} totaal={rij.length} stand={stand}>
          <div className="space-y-4">
            <div className="flex flex-wrap gap-1.5 text-xs"><span className="chip">{kort(b.hoofdstuk)} · begrip</span>{b.tand && <span className="chip">tand</span>}{b.teControleren && <span className="chip !bg-amber-100 !text-amber-900 dark:!bg-amber-900/40 dark:!text-amber-100" title={b.reden}>te controleren</span>}</div>
            <h2 className="text-xl font-bold">{b.term}</h2>
            {!open ? (
              <button className="btn btn-primary" onClick={() => setOpen(true)}>Toon definitie</button>
            ) : (
              <>
                <p className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">{b.definitie}</p>
                <p className="text-sm"><Link className="underline" to={`/thk-bio/lezen/${sectieId(b)}`}>Lees dit na</Link></p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {([1, 2, 3, 4] as const).map((r) => <button key={r} className={`btn ${r === 3 ? 'btn-primary' : ''}`} onClick={() => void beoordeel(r)}>{RATING_LABEL[r]}</button>)}
                </div>
              </>
            )}
          </div>
        </SessieKader>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <PaginaTitel>Begrippen</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">De kernbegrippen per hoofdstuk met hun definitie uit de samenvatting. Een eigen herhaalschema (FSRS): wat je moeilijk vindt, komt sneller terug. Maximaal {NIEUW_PER_DAG} nieuwe kaarten per dag.</p>
      <div className="flex flex-wrap items-end gap-4">
        <label className="text-sm">Hoofdstuk
          <select className="input mt-1" value={hoofdstuk} onChange={(e) => setHoofdstuk(e.target.value)}>
            <option value="">Alle hoofdstukken</option>
            {LEERSTOF.map((h) => <option key={h.id} value={h.id}>{kort(h.id)} {h.titel}</option>)}
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={tand} onChange={(e) => setTand(e.target.checked)} />Alleen tandarts (mond en tanden)</label>
      </div>
      <div className="card flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm"><b>{plan.vervallen.length}</b> te herhalen · <b>{plan.nieuw.length}</b> nieuw · {kaarten.size} van de begrippen al gezien</p>
        <button className="btn btn-primary" disabled={!plan.rij.length} onClick={() => { setRij(plan.rij); setI(0); window.scrollTo(0, 0) }}>Start ({plan.rij.length})</button>
      </div>
    </div>
  )
}
