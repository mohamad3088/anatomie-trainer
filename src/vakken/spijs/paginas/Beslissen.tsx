// Beslisboomtrainer (/spijs/beslissen): ALGORITMES.json stap voor stap. Een foute keuze toont waarom niet; je
// probeert opnieuw tot je de juiste stap hebt. Score = stappen die je meteen juist had. Logt één regel per boom.
import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { PaginaTitel } from '../../../components/Pagina'
import { db } from '../../../lib/db'
import { shuffle } from '../../../lib/questions'
import { logVan } from '../../../lib/srs'
import { docentVan, sectieTitel } from '../inhoud'
import { DATA, SPIJS_TYPE } from '../kaarten'
import { algKaartId, controleerAlgoritme, juistPad } from '../oefeningen'
import type { Algoritme } from '../types'

export const ALGORITMES = (DATA.algoritmes as Algoritme[]).filter((a) => controleerAlgoritme(a).length === 0)

function Boom({ a, terug }: { a: Algoritme; terug: () => void }) {
  const [stap, setStap] = useState(a.start)
  const [fout, setFout] = useState<Set<number>>(new Set())
  const [juistGekozen, setJuistGekozen] = useState<number | null>(null)
  const [score, setScore] = useState({ meteen: 0, stappen: 0 })
  const start = useRef(Date.now())
  const s = a.stappen[stap]
  const opties = useMemo(() => shuffle((s.opties ?? []).map((o, i) => ({ ...o, i }))), [stap, s.opties])
  const totaal = juistPad(a).length - 1

  const kies = (i: number) => {
    const o = s.opties![i]
    if (o.juist) {
      setJuistGekozen(i)
      setScore((x) => ({ meteen: x.meteen + (fout.size === 0 ? 1 : 0), stappen: x.stappen + 1 }))
    } else setFout(new Set([...fout, i]))
  }
  const verder = async () => {
    const o = s.opties![juistGekozen!]
    setStap(o.naar!)
    setFout(new Set())
    setJuistGekozen(null)
    const volgende = a.stappen[o.naar!]
    if (volgende?.einde) {
      const nr = a.hoofdstukken[0]
      const punten = score.stappen ? score.meteen / score.stappen : 0
      await db.logs.add(logVan({ id: algKaartId(a.id), hoofdstuk: `SP${nr}`, soort: 'beslissen', type: SPIJS_TYPE, prof: docentVan(nr) }, punten === 1 ? 3 : 1, punten, Date.now() - start.current, 'oefenen', new Date()))
    }
  }

  return (
    <div className="space-y-4">
      <button className="btn" onClick={terug}>← Alle beslisbomen</button>
      <PaginaTitel>{a.titel}</PaginaTitel>
      <p className="text-xs text-slate-500">Stap {Math.min(score.stappen + (juistGekozen === null ? 1 : 0), totaal)} van {totaal}{a.teControleren && ' · nog niet nagekeken'}</p>
      {s.situatie && <div className="card whitespace-pre-line">{s.situatie}</div>}
      {s.einde ? (
        <div className="card space-y-2 border-emerald-300">
          <p className="font-semibold">{s.conclusie}</p>
          <p className="text-sm">Meteen juist: {score.meteen} van {score.stappen} stappen.</p>
          <div className="flex flex-wrap gap-2">
            {a.sectieIds.map((x) => <Link key={x} className="chip" to={`/spijs/lezen/${x}`}>{sectieTitel(x)}</Link>)}
          </div>
          <button className="btn btn-primary" onClick={terug}>Klaar</button>
        </div>
      ) : (
        <>
          <h2 className="text-lg font-bold">{s.vraag ?? 'Wat is de volgende stap?'}</h2>
          <div className="grid gap-2">
            {opties.map((o) => {
              const isFout = fout.has(o.i)
              const isJuist = juistGekozen === o.i
              return (
                <button key={o.i} disabled={juistGekozen !== null || isFout} onClick={() => kies(o.i)}
                  className={`rounded-xl border px-3.5 py-3 text-left transition ${isJuist ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' : isFout ? 'border-rose-400 bg-rose-50 dark:bg-rose-900/20' : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900'}`}>
                  {o.tekst}
                  {(isFout || isJuist) && o.uitleg && <span className="mt-1 block text-sm text-slate-600 dark:text-slate-400">{o.uitleg}</span>}
                </button>
              )
            })}
          </div>
          {juistGekozen !== null && <button className="btn btn-primary" onClick={() => void verder()}>Verder</button>}
        </>
      )}
      <p className="text-xs text-slate-500">{a.bron}</p>
    </div>
  )
}

export default function SpijsBeslissen() {
  const [open, setOpen] = useState<Algoritme | null>(null)
  if (open) return <Boom key={open.id} a={open} terug={() => setOpen(null)} />
  const fout = (DATA.algoritmes as Algoritme[]).length - ALGORITMES.length
  return (
    <div className="space-y-4">
      <PaginaTitel>Beslissen</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Beslisbomen uit de leerstof: telkens een situatie en de vraag wat je nu doet. Kies je fout, dan zie je waarom en probeer je opnieuw.</p>
      {ALGORITMES.length === 0 && <div className="card text-sm">De beslisbomen worden nog gemaakt. Oefen intussen de casussen bij <Link className="underline" to="/spijs/trainen">Trainers</Link>.</div>}
      {fout > 0 && <p className="text-xs text-amber-700">{fout} beslisboom(en) verborgen omdat de structuur niet klopt.</p>}
      <div className="grid gap-2 sm:grid-cols-2">
        {ALGORITMES.map((a) => (
          <button key={a.id} className="card text-left hover:border-slate-300" onClick={() => { setOpen(a); window.scrollTo(0, 0) }}>
            <p className="font-semibold">{a.titel}</p>
            <p className="text-xs text-slate-500">{a.hoofdstukken.map((h) => `H${h}`).join(', ')} · {juistPad(a).length - 1} stappen</p>
          </button>
        ))}
      </div>
    </div>
  )
}
