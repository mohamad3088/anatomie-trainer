import { PaginaTitel, SessieKlaar } from '../../../components/Pagina'
import { StopKnop } from '../../../components/Oefen'
// De oude-vragenbank: alle oude meerkeuzevragen met "klassieker N×", versies, antwoord en waarom de rest fout is.
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import SessieRunner, { type Samenvatting } from '../../../components/SessieRunner'
import { LEERSTOF, kort, nummer, plat } from '../inhoud'
import { OUDE_MC, SPEC_BY_ID, klassiekerLabel, oudKaartId } from '../kaarten'
import type { OudeMc, Reeks } from '../types'
import Tekst from '../../nefro/ui/Tekst'

const REEKS: Record<Reeks, string> = { leuven: 'Leuven', kulak: 'Kulak', 'oud-curriculum': 'Oud curriculum' }
const SORTEER = {
  keer: ['Klassiekers eerst', (a: OudeMc, b: OudeMc) => b.keer - a.keer || a.id.localeCompare(b.id)],
  hoofdstuk: ['Op hoofdstuk', (a: OudeMc, b: OudeMc) => a.hoofdstuk - b.hoofdstuk || b.keer - a.keer],
  nummer: ['Op nummer', (a: OudeMc, b: OudeMc) => a.id.localeCompare(b.id)],
} satisfies Record<string, [string, (a: OudeMc, b: OudeMc) => number]>

export default function AdemOud() {
  const [sorteer, setSorteer] = useState<keyof typeof SORTEER>('keer')
  const [reeks, setReeks] = useState<Reeks | ''>('leuven')
  const [hoofdstuk, setHoofdstuk] = useState('')
  const [rij, setRij] = useState<string[] | null>(null)
  const [res, setRes] = useState<Samenvatting | null>(null)
  const lijst = useMemo(
    () => OUDE_MC.filter((q) => (!reeks || q.reeks === reeks) && (!hoofdstuk || q.hoofdstuk === nummer(hoofdstuk))).sort(SORTEER[sorteer][1]),
    [sorteer, reeks, hoofdstuk],
  )
  const start = (ids: string[]) => {
    setRes(null)
    setRij(ids)
    window.scrollTo(0, 0)
  }

  if (rij && !res)
    return (
      <div className="space-y-3">
        <StopKnop onClick={() => setRij(null)} />
        <SessieRunner specs={rij.map((id) => SPEC_BY_ID.get(id)!)} modus="sessie" onKlaar={setRes} />
      </div>
    )

  return (
    <div className="space-y-4">
      <PaginaTitel>Oude examenvragen</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">{OUDE_MC.length} meerkeuzevragen uit studentenreconstructies, woordelijk overgenomen. Waar het antwoord niet vaststaat, staat er “antwoord onzeker”. De oude open vragen zitten in de <Link className="underline" to="/adem/tekenen">tekentraining</Link>.</p>
      {res && <div className="card text-center"><SessieKlaar res={res} titel="Reeks klaar" /></div>}
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="text-sm">Volgorde<select className="input mt-1" value={sorteer} onChange={(e) => setSorteer(e.target.value as keyof typeof SORTEER)}>{Object.entries(SORTEER).map(([k, [n]]) => <option key={k} value={k}>{n}</option>)}</select></label>
        <label className="text-sm">Examen<select className="input mt-1" value={reeks} onChange={(e) => setReeks(e.target.value as Reeks | '')}><option value="">Alle</option>{Object.entries(REEKS).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
        <label className="min-w-0 text-sm">Hoofdstuk<select className="input mt-1" value={hoofdstuk} onChange={(e) => setHoofdstuk(e.target.value)}><option value="">Alle</option>{LEERSTOF.map((h) => <option key={h.id} value={h.id}>{kort(h.id)} {h.titel}</option>)}</select></label>
      </div>
      <button className="btn btn-primary !px-8 !py-3" disabled={!lijst.length} onClick={() => start(lijst.map((q) => oudKaartId(q.id)))}>Oefen deze {lijst.length} in deze volgorde</button>
      <ol className="space-y-2">
        {lijst.map((q) => (
          <li key={q.id}>
            <details className="card !p-3">
              <summary className="cursor-pointer">
                <span className="inline-flex flex-wrap items-center gap-1 align-middle text-xs">
                  <span className={`chip ${q.keer > 1 ? '!bg-teal-600 !text-white' : ''}`}>{klassiekerLabel(q.keer)}</span>
                  {kort(`AD${q.hoofdstuk}`) && <span className="chip">{kort(`AD${q.hoofdstuk}`)}</span>}
                  <span className="chip">{REEKS[q.reeks]}</span>
                  {q.onzeker && <span className="chip !bg-amber-100 !text-amber-900 dark:!bg-amber-900/40 dark:!text-amber-100">antwoord onzeker</span>}
                </span>
                <span className="mt-1 block text-sm font-medium">{plat((q.kaart?.vraag ?? q.versies[0]?.vraag.split('=>')[0]) || q.titel)}</span>
              </summary>
              <div className="mt-2 space-y-3 text-sm">
                <button className="btn !py-1" onClick={() => start([oudKaartId(q.id)])}>Oefen deze vraag</button>
                <details>
                  <summary className="cursor-pointer font-semibold">Antwoord en uitleg</summary>
                  <div className="mt-2 space-y-2">
                    <p><b>Juist antwoord:</b> <Tekst tekst={q.juistTekst} /></p>
                    {q.waarom && <p><b>Waarom:</b> <Tekst tekst={q.waarom} /></p>}
                    {q.fout.length > 0 && (
                      <div>
                        <b>Waarom fout:</b>
                        <ul className="list-disc space-y-1 pl-5">{q.fout.map((f) => <li key={f}><Tekst tekst={f} /></li>)}</ul>
                      </div>
                    )}
                  </div>
                </details>
                <details>
                  <summary className="cursor-pointer font-semibold">Alle versies ({q.versies.length})</summary>
                  <ul className="mt-2 space-y-2">
                    {q.versies.map((v, i) => (
                      <li key={i} className="rounded-lg border border-slate-200 p-2 dark:border-slate-700">
                        <p className="text-xs text-slate-500">{v.bron}{v.onvolledig ? ' · onvolledig gereconstrueerd' : ''}</p>
                        <p className="whitespace-pre-line">{v.vraag}</p>
                        {v.opties.length > 0 && <ol className="list-[upper-alpha] pl-6">{v.opties.map((o, j) => <li key={j}>{o}</li>)}</ol>}
                        {v.antwoord && <details><summary className="cursor-pointer text-xs">Antwoord in deze versie</summary><p><Tekst tekst={v.antwoord} /></p>{v.nota && <p className="text-slate-500"><Tekst tekst={v.nota} /></p>}</details>}
                      </li>
                    ))}
                  </ul>
                </details>
                <p className="text-xs text-slate-500">{q.id} · bron: {q.bronnen}</p>
                {q.sectie && <p><Link className="font-medium text-teal-700 underline dark:text-teal-400" to={`/adem/lezen/${q.sectie}`}>Lees dit na →</Link></p>}
              </div>
            </details>
          </li>
        ))}
      </ol>
    </div>
  )
}
