// Proefexamen: meerkeuze met giscorrectie (+1 / 0 / −⅓), blanco laten mag, en bij elke vraag "Durf ik?".
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { PaginaTitel, SessieKader } from '../../../components/Pagina'
import { StopKnop } from '../../../components/Oefen'
import { db } from '../../../lib/db'
import { mulberry32 } from '../../../lib/questions'
import { logVan } from '../../../lib/srs'
import { specVan } from '../alle'
import { conceptNaam } from '../concepten'
import { bouwExamen, EXAMEN_STANDAARD, type ExamenVraag } from '../examen'
import { analyse, komma, score, STRAF, ZEKERHEID_LABEL, type Zekerheid } from '../giscorrectie'
import { LEERSTOF, nummer, kort } from '../inhoud'
import { usePmzInstellingen } from '../opslag'
import Visueel from '../ui/Visueel'
import ZekerheidKiezer from '../ui/Zekerheid'

type Antw = { gekozen: string | null; zekerheid?: Zekerheid; ms: number }
export type PmzExamenVraagRec = { kaartId: string; hoofdstuk: number; concepten: string[]; juist: boolean; blanco: boolean; zekerheid?: Zekerheid }

function Uitslag({ vragen, antw, duur }: { vragen: ExamenVraag[]; antw: Antw[]; duur: number }) {
  const rij = vragen.map((v, i) => ({ v, a: antw[i], blanco: !antw[i].gekozen, juist: !!antw[i].gekozen && v.vraag.juisteIds!.includes(antw[i].gekozen!) }))
  const j = rij.filter((r) => r.juist).length, f = rij.filter((r) => !r.blanco && !r.juist).length, b = rij.filter((r) => r.blanco).length
  const s = score(j, f, b)
  const an = analyse(rij.map((r) => ({ zekerheid: r.a.zekerheid, blanco: r.blanco, juist: r.juist })))
  return (
    <div className="space-y-4">
      <PaginaTitel>Uitslag proefexamen</PaginaTitel>
      <section className="kerncijfers">
        <div className="card"><p className="text-3xl font-bold">{komma(s.opTwintig)}/20</p><p className="text-xs text-slate-500">met giscorrectie</p></div>
        <div className="card"><p className="text-2xl font-bold">{j} · {f} · {b}</p><p className="text-xs text-slate-500">juist · fout · blanco</p></div>
        <div className="card"><p className="text-2xl font-bold">{Math.round(duur / 60)} min</p><p className="text-xs text-slate-500">duur</p></div>
      </section>
      <section className="card space-y-2 text-sm">
        <h2 className="font-semibold">Durf ik?</h2>
        <ul className="space-y-1">{an.niveaus.filter((n) => n.juist + n.fout + n.blanco).map((n) => <li key={n.zekerheid}><b>{ZEKERHEID_LABEL[n.zekerheid]}</b>: {n.juist} juist, {n.fout} fout, {n.blanco} blanco{n.trefkans !== null && <> · trefkans {Math.round(100 * n.trefkans)} % · invullen {n.loont ? 'loont' : 'loont niet'}</>}</li>)}</ul>
        <p>Je hebt <b>{komma(an.verloren)}</b> punten verloren door twijfelgevallen in te vullen{an.netto > 0 ? ` (maar ze brachten netto ${komma(an.netto)} op)` : ''}.</p>
        <p>Je hebt ongeveer <b>{komma(an.laten)}</b> punten laten liggen door blanco te laten.</p>
        <p className="text-xs text-slate-500">Bij −⅓ en 4 opties is blind gokken gemiddeld 0; kan je één optie met zekerheid schrappen, dan loont invullen (trefkans boven 25 %).</p>
      </section>
      <ol className="space-y-3">
        {rij.map(({ v, a, blanco, juist }, i) => (
          <li key={i} className={`card space-y-1 text-sm ${blanco ? '' : juist ? 'border-emerald-300 dark:border-emerald-500/40' : 'border-rose-300 dark:border-rose-500/40'}`}>
            <p className="text-xs text-slate-500">Vraag {i + 1} · H{v.item.hoofdstuk} · {v.item.concepten.map(conceptNaam).join(', ')}{a.zekerheid ? ` · ${ZEKERHEID_LABEL[a.zekerheid]}` : ''}</p>
            <p className="whitespace-pre-line font-medium">{v.vraag.prompt}</p>
            <p>{blanco ? 'Blanco (0)' : juist ? 'Juist (+1)' : <>Fout (−⅓): {v.vraag.opties!.find((o) => o.id === a.gekozen)?.tekst}</>}</p>
            {!juist && <p>Juist: <b>{v.vraag.antwoordTekst}</b></p>}
            {!juist && a.gekozen && v.vraag.hints?.[a.gekozen] && <p className="text-slate-600 dark:text-slate-400">{v.vraag.hints[a.gekozen]}</p>}
            {v.vraag.uitleg && <p className="text-slate-600 dark:text-slate-400">{v.vraag.uitleg}</p>}
            {v.vraag.lees && <Link className="text-xs underline" to={`/pmz/lezen/${v.vraag.lees.sectie}`}>Lees de sectie</Link>}
          </li>
        ))}
      </ol>
      <p><Link className="btn btn-primary" to="/pmz/rapport">Naar het rapport</Link></p>
    </div>
  )
}

export default function PmzExamen() {
  const [inst, setInst, klaar] = usePmzInstellingen()
  const [hs, setHs] = useState<number[] | null>(null)
  const [vragen, setVragen] = useState<ExamenVraag[] | null>(null)
  const [antw, setAntw] = useState<Antw[]>([])
  const [i, setI] = useState(0)
  const [keuze, setKeuze] = useState<string | null>(null)
  const [zeker, setZeker] = useState<Zekerheid | undefined>()
  const [einde, setEinde] = useState<number | null>(null)
  const [nu, setNu] = useState(Date.now())
  const start = useRef(0), vraagStart = useRef(0), ingeleverd = useRef(false)
  const aantal = inst.examenAantal ?? EXAMEN_STANDAARD.aantal
  const minuten = inst.examenMinuten ?? EXAMEN_STANDAARD.minuten
  useEffect(() => { if (!vragen || einde || !minuten) return; const t = setInterval(() => setNu(Date.now()), 1000); return () => clearInterval(t) }, [vragen, einde, minuten])

  const bewaar = async (alle: Antw[]) => {
    if (ingeleverd.current) return
    ingeleverd.current = true
    setAntw(alle)
    const eind = Date.now()
    setEinde(eind)
    const rij = vragen!.map((v, k) => ({ v, a: alle[k], blanco: !alle[k].gekozen, juist: !!alle[k].gekozen && v.vraag.juisteIds!.includes(alle[k].gekozen!) }))
    const j = rij.filter((r) => r.juist).length, f = rij.filter((r) => !r.blanco && !r.juist).length
    const s = score(j, f, rij.length - j - f)
    const perHoofdstuk: Record<string, { punten: number; max: number }> = {}
    for (const r of rij) { const k = `PM${r.v.item.hoofdstuk}`; perHoofdstuk[k] ??= { punten: 0, max: 0 }; perHoofdstuk[k].max++; perHoofdstuk[k].punten += r.juist ? 1 : r.blanco ? 0 : -STRAF }
    const recs: PmzExamenVraagRec[] = rij.map((r) => ({ kaartId: r.v.item.id, hoofdstuk: r.v.item.hoofdstuk, concepten: r.v.item.concepten, juist: r.juist, blanco: r.blanco, zekerheid: r.a.zekerheid }))
    await db.examens.add({ ts: eind, score: s.punten, maxScore: rij.length, procent: Math.max(0, (100 * s.punten) / rij.length), duurSec: Math.round((eind - start.current) / 1000), aantal: rij.length, perHoofdstuk, config: { vak: 'mondzorg', straf: STRAF, hoofdstukken: hs }, vragen: recs })
    for (const r of rij) if (!r.blanco) await db.logs.add(logVan(specVan(r.v.item), r.juist ? 3 : 1, r.juist ? 1 : 0, r.a.ms, 'oefenen', new Date(eind), `examen:${r.a.zekerheid ?? ''}`))
  }

  if (!klaar) return <p>Laden…</p>
  if (vragen && einde) return <Uitslag vragen={vragen} antw={antw} duur={(einde - start.current) / 1000} />
  if (vragen) {
    const v = vragen[i]
    const over = minuten ? Math.max(0, minuten * 60 - Math.round((nu - start.current) / 1000)) : null
    const volgende = (gekozen: string | null) => {
      const alle = [...antw, { gekozen, zekerheid: zeker, ms: Date.now() - vraagStart.current }]
      setAntw(alle); setKeuze(null); setZeker(undefined); vraagStart.current = Date.now()
      if (i + 1 >= vragen.length) void bewaar(alle)
      else { setI(i + 1); window.scrollTo(0, 0) }
    }
    if (over === 0) void bewaar([...antw, ...vragen.slice(antw.length).map(() => ({ gekozen: null, ms: 0 }))])
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2"><PaginaTitel>Proefexamen</PaginaTitel><span className="flex items-center gap-3 text-sm tabular-nums">{over !== null && <span>{Math.floor(over / 60)}:{String(over % 60).padStart(2, '0')}</span>}<StopKnop onClick={() => void bewaar([...antw, ...vragen.slice(antw.length).map(() => ({ gekozen: null, ms: 0 }))])}>Nu inleveren</StopKnop></span></div>
        <SessieKader positie={i + 1} totaal={vragen.length} stand={{ juist: 0, fout: 0 }}>
          <div className="space-y-4">
            <p className="text-xs text-slate-500">H{v.item.hoofdstuk} · +1 / blanco 0 / fout −⅓</p>
            <h2 className="whitespace-pre-line text-lg font-bold leading-snug">{v.vraag.prompt}</h2>
            {v.vraag.pmzVisual && <Visueel visual={v.vraag.pmzVisual} />}
            <div className="space-y-2" role="radiogroup">
              {v.vraag.opties!.map((o, k) => (
                <button key={o.id} role="radio" aria-checked={keuze === o.id} className={`w-full rounded-xl border p-3 text-left text-sm ${keuze === o.id ? 'border-teal-600 bg-teal-50 dark:bg-teal-500/10' : 'border-slate-200 dark:border-slate-700'}`} onClick={() => setKeuze(o.id)}><b className="mr-2">{'ABCD'[k]}</b>{o.tekst}</button>
              ))}
            </div>
            <ZekerheidKiezer waarde={zeker} zet={setZeker} />
            <div className="flex flex-wrap gap-2">
              <button className="btn btn-primary" disabled={!keuze} onClick={() => volgende(keuze)}>{i + 1 < vragen.length ? 'Volgende' : 'Inleveren'}</button>
              <button className="btn" onClick={() => volgende(null)}>Blanco laten</button>
            </div>
          </div>
        </SessieKader>
      </div>
    )
  }
  return (
    <div className="space-y-4">
      <PaginaTitel>Proefexamen</PaginaTitel>
      <div className="card space-y-3 text-sm">
        <p>Meerkeuze met giscorrectie: juist +1, blanco 0, fout −⅓ (4 opties). Verdeling volgens de omvang van de hoofdstukken, met extra gewicht voor H10 (zorgplan) en de klassiekers; hooguit 2 vragen per concept. Duid bij elke vraag aan hoe zeker je bent: het rapport toont of invullen voor jou loont.</p>
        <p className="rounded-lg bg-amber-50 p-2 text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">Te controleren: het echte aantal vragen en de duur zijn niet gekend. Standaard {EXAMEN_STANDAARD.aantal} vragen zonder tijdslimiet.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <label>Aantal vragen<input type="number" min={5} max={60} className="input mt-1" value={aantal} onChange={(e) => setInst({ examenAantal: Math.max(5, Math.min(60, Number(e.target.value) || 20)) })} /></label>
          <label>Duur in minuten (0 = geen limiet)<input type="number" min={0} max={240} className="input mt-1" value={minuten} onChange={(e) => setInst({ examenMinuten: Math.max(0, Number(e.target.value) || 0) })} /></label>
        </div>
        <fieldset className="flex flex-wrap gap-1.5"><legend className="mb-1">Hoofdstukken</legend>
          <button className={`chip ${!hs ? '!bg-teal-600 !text-white' : ''}`} onClick={() => setHs(null)}>Alles</button>
          {LEERSTOF.map((h) => { const n = nummer(h.id); const aan = !!hs?.includes(n); return <button key={h.id} className={`chip ${aan ? '!bg-teal-600 !text-white' : ''}`} onClick={() => setHs(aan ? (hs!.filter((x) => x !== n).length ? hs!.filter((x) => x !== n) : null) : [...(hs ?? []), n])}>{kort(h.id)}</button> })}
        </fieldset>
        <button className="btn btn-primary" onClick={() => { const ex = bouwExamen(aantal, mulberry32(Date.now() % 2 ** 31), hs); setVragen(ex); setAntw([]); setI(0); ingeleverd.current = false; start.current = Date.now(); vraagStart.current = Date.now() }}>Start proefexamen</button>
      </div>
    </div>
  )
}
