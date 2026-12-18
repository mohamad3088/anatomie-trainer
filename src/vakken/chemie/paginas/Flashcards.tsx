// Flashcards (/chem/flashcards): formules (voorkant: naam en wanneer; achterkant: formule, grootheden, aannames) en
// stellingen (voorkant: de stelling; achterkant: juist of fout en waarom). Eigen FSRS-schema per kaart
// (`ch:fc:f:<formule-id>`, `ch:fc:s:<stelling-id>`; nooit hernoemen), los van de dagelijkse sessie.
import { useEffect, useMemo, useState } from 'react'
import { State } from 'ts-fsrs'
import Icoon from '../../../components/Icoon'
import { PaginaTitel } from '../../../components/Pagina'
import { db, type KaartRec } from '../../../lib/db'
import type { KaartSpec } from '../../../lib/questions'
import { nieuweKaart, pasToe } from '../../../lib/srs'
import Formule from '../../celbiologie/ui/Formule'
import { FORMULES, STELLINGEN } from '../bank'
import { kort } from '../inhoud'
import { CHEM_HOOFDSTUKKEN } from '../types'
import { Sub } from '../ui/Sub'

type Fc = { id: string; hoofdstuk: string; soort: 'formule' | 'stelling'; voor: React.ReactNode; achter: React.ReactNode }

const FC: Fc[] = [
  ...FORMULES.map((f): Fc => ({
    id: `ch:fc:f:${f.id}`, hoofdstuk: f.hoofdstuk, soort: 'formule',
    voor: <><p className="font-semibold">{f.naam}{f.opExamen && <span className="chip ml-2 !bg-teal-600 !text-white">op het examen</span>}</p><p className="mt-2 text-sm text-slate-600 dark:text-slate-400"><Sub t={f.wanneer} /></p><p className="mt-2 text-sm">Schrijf de formule op, met de betekenis en eenheid van elke grootheid.</p></>,
    achter: <><Formule tex={f.latex} blok /><ul className="mt-2 space-y-0.5 text-sm">{f.grootheden.map((g, i) => <li key={i}><Formule tex={g.symbool} />: <Sub t={g.betekenis} /> ({g.eenheid})</li>)}</ul>{f.aannames.length > 0 && <p className="mt-2 text-sm"><b>Aannames:</b> {f.aannames.join('; ')}</p>}<p className="mt-2 text-xs text-slate-500">{f.bron}</p></>,
  })),
  ...STELLINGEN.filter((s) => !s.teControleren).map((s): Fc => ({
    id: `ch:fc:s:${s.id}`, hoofdstuk: s.hoofdstuk, soort: 'stelling',
    voor: <><p className="kicker">Juist of fout?</p><p className="mt-1 font-medium"><Sub t={s.tekst} /></p></>,
    achter: <><p className={`font-semibold ${s.juist ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'}`}>{s.juist ? 'Juist' : 'Fout'}</p><p className="mt-1 text-sm"><Sub t={s.waarom} /></p><p className="mt-2 text-xs text-slate-500">{s.bron}</p></>,
  })),
]
const spec = (f: Fc): KaartSpec => ({ id: f.id, type: 'chem', hoofdstuk: f.hoofdstuk, prof: 'goderis', soort: f.soort === 'formule' ? 'concept' : 'stellingen', fsrs: true })

const KNOPPEN: [1 | 2 | 3 | 4, string][] = [[1, 'Opnieuw'], [2, 'Moeilijk'], [3, 'Goed'], [4, 'Makkelijk']]

export default function Flashcards() {
  const [recs, setRecs] = useState<Map<string, KaartRec> | null>(null)
  const [soort, setSoort] = useState<'' | Fc['soort']>('formule')
  const [h, setH] = useState('')
  const [om, setOm] = useState(false)
  const [gedaan, setGedaan] = useState<string[]>([])
  useEffect(() => { void db.kaarten.where('id').startsWith('ch:fc:').toArray().then((r) => setRecs(new Map(r.map((x) => [x.id, x])))) }, [])
  const rij = useMemo(() => {
    if (!recs) return []
    const nu = Date.now()
    const lijst = FC.filter((f) => (!soort || f.soort === soort) && (!h || f.hoofdstuk === h) && !gedaan.includes(f.id))
    const due = lijst.filter((f) => { const r = recs.get(f.id); return r && r.state !== State.New && r.due.getTime() <= nu })
    const nieuw = lijst.filter((f) => !recs.has(f.id))
    return [...due, ...nieuw]
  }, [recs, soort, h, gedaan])
  if (!recs) return <p className="text-slate-500">Laden…</p>
  const f = rij[0]
  const beoordeel = async (r: 1 | 2 | 3 | 4) => {
    const nu = new Date()
    const rec = pasToe(recs.get(f.id) ?? nieuweKaart(spec(f), nu), r, nu).rec
    await db.kaarten.put(rec)
    setRecs(new Map(recs).set(f.id, rec))
    if (r > 1) setGedaan((g) => [...g, f.id])
    setOm(false)
  }
  return (
    <div className="space-y-4">
      <PaginaTitel>Flashcards</PaginaTitel>
      <div className="flex flex-wrap items-end gap-3">
        <label className="text-sm">Soort
          <select className="input mt-1" value={soort} onChange={(e) => { setSoort(e.target.value as typeof soort); setOm(false) }}><option value="formule">Formules</option><option value="stelling">Stellingen</option><option value="">Beide</option></select>
        </label>
        <label className="text-sm">Hoofdstuk
          <select className="input mt-1" value={h} onChange={(e) => { setH(e.target.value); setOm(false) }}><option value="">Alle</option>{CHEM_HOOFDSTUKKEN.map((x) => <option key={x} value={x}>{kort(x)}</option>)}</select>
        </label>
        <p className="pb-2 text-sm text-slate-600 dark:text-slate-400">{rij.length} te doen (eerst wat vervallen is, dan nieuwe)</p>
      </div>
      {!f ? (
        <section className="card">Niets meer te doen met deze keuze. Kom later terug of kies een ander hoofdstuk.</section>
      ) : (
        <section className="card space-y-4">
          <p className="text-xs text-slate-500">{kort(f.hoofdstuk)} · {f.soort === 'formule' ? 'Formule' : 'Stelling'}</p>
          <div>{f.voor}</div>
          {om ? (
            <>
              <div className="border-t border-slate-200 pt-3 dark:border-slate-700">{f.achter}</div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {KNOPPEN.map(([r, n]) => <button key={r} className={`btn ${r === 3 ? 'btn-primary' : ''}`} onClick={() => void beoordeel(r)}>{n}</button>)}
              </div>
            </>
          ) : (
            <button className="btn btn-primary" onClick={() => setOm(true)}><Icoon naam="Repeat" size={16} />Draai om</button>
          )}
        </section>
      )}
    </div>
  )
}
