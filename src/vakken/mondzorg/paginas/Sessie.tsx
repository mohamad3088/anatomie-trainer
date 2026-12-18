// Dagelijkse sessie: FSRS plant per concept (pm:concept:*), de vraag zelf wisselt. Optioneel "Durf ik?" per vraag.
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { PaginaTitel, SessieKader, SessieKlaar } from '../../../components/Pagina'
import { StopKnop } from '../../../components/Oefen'
import VraagRunner, { type Resultaat } from '../../../components/VraagRunner'
import { db } from '../../../lib/db'
import type { Vraag } from '../../../lib/questions'
import { logVan, nieuweKaart, pasToe } from '../../../lib/srs'
import { useApp } from '../../../state'
import { specVan } from '../alle'
import { conceptKaartId } from '../concepten'
import type { Zekerheid } from '../giscorrectie'
import { laadPlan } from '../laad'
import { usePmzInstellingen } from '../opslag'
import { conceptSpec, type PlanItem } from '../plan'
import ZekerheidKiezer from '../ui/Zekerheid'

export type DurfRec = { ts: number; zekerheid: Zekerheid; juist: boolean; blanco: boolean }

export default function PmzSessie() {
  const { ctx, inst: algemeen } = useApp()
  const [inst, setInst, instKlaar] = usePmzInstellingen()
  const [rij, setRij] = useState<PlanItem[] | null>(null)
  const [i, setI] = useState(0)
  const [vraag, setVraag] = useState<{ i: number; v: Vraag } | null>(null)
  const [zeker, setZeker] = useState<Zekerheid | undefined>()
  const [stop, setStop] = useState(false)
  const stand = useRef({ juist: 0, fout: 0, ms: 0 })
  const gepland = useRef(new Map<string, boolean>())

  useEffect(() => { if (instKlaar) void laadPlan(inst).then((p) => setRij(p.volgorde)) }, [instKlaar])
  const item = stop ? undefined : rij?.[i]
  useEffect(() => { setVraag(item ? { i, v: item.item.maak() } : null); setZeker(undefined) }, [item])

  if (!rij) return <p>Laden…</p>
  if (!rij.length) return <div className="space-y-4"><PaginaTitel>Dagelijkse sessie</PaginaTitel><div className="card">Niets te doen vandaag. <Link to="/pmz" className="underline">Terug</Link></div></div>
  if (!item)
    return (
      <div className="card space-y-3 text-center">
        <SessieKlaar res={{ totaal: stand.current.juist + stand.current.fout, juist: stand.current.juist, fout: stand.current.fout, ms: stand.current.ms }} />
        <p className="text-sm text-slate-500">{gepland.current.size} concepten herhaald</p>
        <div className="flex justify-center gap-2"><Link to="/pmz" className="btn btn-primary">Terug naar start</Link><Link to="/pmz/rapport" className="btn">Rapport</Link></div>
      </div>
    )

  const klaar = async (r: Resultaat) => {
    const nu = new Date()
    stand.current.ms += r.ms
    stand.current[r.b.oordeel === 'juist' ? 'juist' : 'fout']++
    await db.logs.add(logVan(specVan(item.item), r.rating, r.b.punten, r.ms, 'sessie', nu, r.gegevenId))
    if (inst.durfIk && zeker) {
      const oud = ((await db.kv.get('pmz:durf'))?.value as DurfRec[] | undefined) ?? []
      await db.kv.put({ key: 'pmz:durf', value: [...oud, { ts: nu.getTime(), zekerheid: zeker, juist: r.b.oordeel === 'juist', blanco: !!r.b.blanco }] })
    }
    const plan = async (c: string, rating: 1 | 2 | 3 | 4, maakAan: boolean) => {
      const rec = (await db.kaarten.get(conceptKaartId(c))) ?? (maakAan ? nieuweKaart(conceptSpec(c), nu) : null)
      if (rec) await db.kaarten.put(pasToe(rec, rating, nu, algemeen.retentie).rec)
    }
    const al = gepland.current.get(item.concept)
    if (al === undefined) { gepland.current.set(item.concept, r.rating === 1); await plan(item.concept, r.rating, true) }
    else if (r.rating === 1 && !al) { gepland.current.set(item.concept, true); await plan(item.concept, 1, true) }
    if (r.rating === 1) for (const c of item.item.concepten) if (c !== item.concept && !gepland.current.get(c)) await plan(c, 1, false)
    setI((x) => x + 1)
    window.scrollTo(0, 0)
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <PaginaTitel>Dagelijkse sessie</PaginaTitel>
        <div className="flex items-center gap-3 text-sm">
          <label className="flex items-center gap-1.5"><input type="checkbox" checked={!!inst.durfIk} onChange={(e) => setInst({ durfIk: e.target.checked })} />Durf ik?</label>
          <StopKnop onClick={() => setStop(true)} />
        </div>
      </div>
      <SessieKader positie={i + 1} totaal={rij.length} stand={{ juist: stand.current.juist, fout: stand.current.fout }}>
        {inst.durfIk && <div className="mb-3"><ZekerheidKiezer waarde={zeker} zet={setZeker} /></div>}
        {vraag?.i === i && <VraagRunner key={i} vraag={vraag.v} ctx={ctx} onKlaar={klaar} />}
      </SessieKader>
    </div>
  )
}
