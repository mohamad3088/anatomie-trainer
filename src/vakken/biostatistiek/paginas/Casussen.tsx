import { PaginaTitel } from '../../../components/Pagina'
import { StopKnop } from '../../../components/Oefen'
// Casussen: één situatie, meerdere vragen na elkaar.
import { useState } from 'react'
import SessieRunner, { type Samenvatting } from '../../../components/SessieRunner'
import { bankKaartId } from '../bouw'
import { kort } from '../inhoud'
import { CASUSSEN, SPEC_BY_ID, type BsSpec } from '../kaarten'

export default function BiostatCasussen() {
  const [rij, setRij] = useState<BsSpec[] | null>(null)
  const [res, setRes] = useState<Samenvatting | null>(null)

  if (rij && !res)
    return (
      <div className="space-y-3">
        <StopKnop onClick={() => setRij(null)} />
        <SessieRunner specs={rij} modus="oefenen" onKlaar={setRes} />
      </div>
    )

  return (
    <div className="space-y-4">
      <PaginaTitel>Casussen</PaginaTitel>
      {res && <div className="card">Casus klaar: {res.juist} van {res.totaal} juist.</div>}
      {!CASUSSEN.length && <p className="card">Er zijn nog geen casussen ingelezen.</p>}
      {CASUSSEN.map((c) => (
        <div key={c.id} className="card space-y-2">
          <h2 className="font-semibold">{c.titel} <span className="text-sm font-normal text-slate-500">{kort(`BS${c.hoofdstuk}`)} · {c.vragen.length} vragen</span></h2>
          <p className="whitespace-pre-line break-words text-sm text-slate-600 dark:text-slate-400">{c.tekst}</p>
          <button className="btn btn-primary" onClick={() => { setRes(null); setRij(c.vragen.map((v) => SPEC_BY_ID.get(bankKaartId(v.id))!)); window.scrollTo(0, 0) }}>Start</button>
        </div>
      ))}
    </div>
  )
}
