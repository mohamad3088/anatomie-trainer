import { PaginaTitel } from '../../../components/Pagina'
import { useMemo, useState } from 'react'
import { LEERSTOF, kort } from '../inhoud'
import { ONCO_SPECS } from '../kaarten'
import { keren, oefenLijst, useOncoLogs } from '../statistiek'
import Reeks from '../ui/Reeks'

/** Flashcards term ↔ definitie (FSRS) of dezelfde begrippen als meerkeuze met verwante begrippen als afleiders. */
export default function OncoBegrippen() {
  const [hoofdstuk, setHoofdstuk] = useState('')
  const [vorm, setVorm] = useState<'kaart' | 'mc'>('kaart')
  const [aantal, setAantal] = useState(20)
  const [rij, setRij] = useState<typeof ONCO_SPECS[number][] | null>(null)
  const [v, setV] = useState(0)
  const logs = useOncoLogs(v)
  const pool = useMemo(() => ONCO_SPECS.filter((s) => s.kaartSoort === 'element' && (!hoofdstuk || s.hoofdstuk === hoofdstuk)), [hoofdstuk])
  if (rij) return <Reeks specs={rij} modus={vorm === 'kaart' ? 'leren' : 'oefenen'} maakOpties={{ vorm }} onStop={() => { setRij(null); setV((x) => x + 1) }} titel="Begrippen" />
  return (
    <div className="space-y-4">
      <PaginaTitel>Begrippen</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Flashcards met FSRS-herhaling: je ziet het begrip, denkt na en beoordeelt jezelf. Of kies de meerkeuzevorm: verwante begrippen zijn dan de afleiders.</p>
      <div className="flex gap-2"><button className={`btn ${vorm === 'kaart' ? 'btn-primary' : ''}`} onClick={() => setVorm('kaart')}>Flashcards</button><button className={`btn ${vorm === 'mc' ? 'btn-primary' : ''}`} onClick={() => setVorm('mc')}>Meerkeuze</button></div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm">Hoofdstuk<select className="input mt-1" value={hoofdstuk} onChange={(e) => setHoofdstuk(e.target.value)}><option value="">Alle</option>{LEERSTOF.map((h) => <option key={h.id} value={h.id}>{kort(h.id)} {h.titel}</option>)}</select></label>
        <label className="text-sm">Aantal<input type="number" min={1} max={200} className="input mt-1" value={aantal} onChange={(e) => setAantal(Math.max(1, Number(e.target.value) || 20))} /></label>
      </div>
      <button className="btn btn-primary !px-8 !py-3" disabled={!pool.length} onClick={() => setRij(oefenLijst(pool, aantal, keren(logs)))}>Start ({pool.length} begrippen)</button>
    </div>
  )
}
