import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import SessieRunner, { type Samenvatting } from '../../../components/SessieRunner'
import { db } from '../../../lib/db'
import { shuffle } from '../../../lib/questions'
import { LEERSTOF, kort, sectieTitel } from '../inhoud'
import { ADEM_SOORTEN, ADEM_SPECS, TYPE_LABEL, type AdemSpec } from '../kaarten'

type Filter = { hoofdstuk: string; soort: string; aantal: number }

/** Eerst wat je nog niet (of het minst) beantwoordde. */
const oefenLijst = (pool: AdemSpec[], aantal: number, keren: Map<string, number>): AdemSpec[] =>
  shuffle(pool).sort((x, y) => (keren.get(x.id) ?? 0) - (keren.get(y.id) ?? 0)).slice(0, aantal)

export default function AdemOefenen() {
  const [params, setParams] = useSearchParams()
  const sectie = params.get('sectie') ?? ''
  const [f, setF] = useState<Filter>({ hoofdstuk: params.get('hoofdstuk') ?? '', soort: params.get('soort') ?? '', aantal: 20 })
  const [rij, setRij] = useState<AdemSpec[] | null>(null)
  const [res, setRes] = useState<Samenvatting | null>(null)
  const [keren, setKeren] = useState(new Map<string, number>())
  useEffect(() => {
    db.logs.where('kaartId').startsWith('ad:').toArray().then((logs) => {
      const m = new Map<string, number>()
      for (const l of logs) m.set(l.kaartId, (m.get(l.kaartId) ?? 0) + 1)
      setKeren(m)
    })
  }, [rij])
  const pool = useMemo(
    () => ADEM_SPECS.filter((s) => (sectie ? s.sectie === sectie : (!f.hoofdstuk || s.hoofdstuk === f.hoofdstuk) && (!f.soort || s.kaartSoort === f.soort))),
    [f, sectie],
  )

  const start = () => {
    setRes(null)
    setRij(oefenLijst(pool, f.aantal, keren))
    window.scrollTo(0, 0)
  }

  if (rij && !res)
    return (
      <div className="space-y-3">
        <button className="btn !py-1 text-sm" onClick={() => setRij(null)}>← Stoppen</button>
        <SessieRunner specs={rij} modus="oefenen" onKlaar={setRes} />
      </div>
    )

  const keuze = (label: string, sleutel: 'hoofdstuk' | 'soort', lijst: [string, string][]) => (
    <label className="min-w-0 text-sm">{label}
      <select className="input mt-1" value={f[sleutel]} onChange={(e) => setF({ ...f, [sleutel]: e.target.value })}>
        {lijst.map(([w, n]) => <option key={w} value={w}>{n}</option>)}
      </select>
    </label>
  )

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Oefenen</h1>
      {res && <div className="card">Reeks klaar: {res.juist} van {res.totaal} juist.</div>}
      {sectie ? (
        <div className="card flex flex-wrap items-center justify-between gap-2">
          <span>Je oefent nu: <b>{sectieTitel(sectie)}</b></span>
          <button className="btn" onClick={() => setParams({})}>Alles tonen</button>
        </div>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            {keuze('Hoofdstuk', 'hoofdstuk', [['', 'Alle'], ...LEERSTOF.map((h) => [h.id, `${kort(h.id)} ${h.titel}`] as [string, string])])}
            {keuze('Soort vraag', 'soort', [['', 'Alle'], ...ADEM_SOORTEN.map((s) => [s, TYPE_LABEL[s]] as [string, string])])}
          </div>
        </>
      )}
      <label className="block w-40 text-sm">Aantal vragen<input type="number" min={1} max={200} className="input mt-1" value={f.aantal} onChange={(e) => setF({ ...f, aantal: Math.max(1, Number(e.target.value) || 20) })} /></label>
      <button className="btn btn-primary !px-8 !py-3" disabled={!pool.length} onClick={start}>Start ({pool.length} vragen in de selectie)</button>
      <p className="text-sm text-slate-500">Oefenen telt mee in het rapport, maar verandert je herhaalplanning niet. Je krijgt eerst de vragen die je nog niet zag. De rekenvragen geven elke keer nieuwe getallen.</p>
    </div>
  )
}
