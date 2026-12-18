// Proefexamen Biofysica: 8 of 10 vragen volgens het profiel uit EXAMENANALYSE_BIOFYSICA.md (examen.ts), formularium open
// in een paneel, geen giscorrectie, bij elke meerkeuzevraag ook de redenering. Pas op het einde: score op 20, wat dat
// betekent voor Wetenschappelijke fundamenten, en per vraag het modelantwoord met redenering en bron.
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { PaginaTitel, SessieKader } from '../../../components/Pagina'
import { StopKnop } from '../../../components/Oefen'
import { db } from '../../../lib/db'
import { MINUTEN_PER_VRAAG, PROFIELEN, fundamenten, scoreOp20, stelSamen, type ExamenVraag } from '../examen'
import { bewaar } from '../laad'
import { foutNaam } from '../bank'
import type { BVraag } from '../types'
import FormulariumKnop from '../ui/FormulariumPaneel'
import Rijk from '../ui/Rijk'
import Vraag, { Chips, type Antwoord } from '../ui/Vraag'

function Modelantwoord({ v, a }: { v: BVraag; a?: Antwoord }) {
  const pct = a && a.uitslag.max ? Math.round((100 * a.uitslag.punten) / a.uitslag.max) : 0
  return (
    <section className="card space-y-2 text-sm">
      <div className="flex flex-wrap items-center gap-2"><Chips v={v} /><span className={`ml-auto font-bold ${pct >= 99 ? 'text-emerald-600' : pct >= 50 ? 'text-amber-600' : 'text-rose-600'}`}>{pct} %</span></div>
      {v.vorm === 'mk' && v.titel && <h3 className="font-semibold">{v.titel}</h3>}
      {v.vorm !== 'kaart' && <p className="whitespace-pre-line"><Rijk tekst={v.vraag} /></p>}
      {v.vorm === 'mk' && (
        <>
          <p><b>Juist:</b> <Rijk tekst={v.opties.find((o) => o.juist)?.tekst ?? ''} tex={!!v.opties.find((o) => o.juist)?.tex} /></p>
          {v.redeneringen?.filter((r) => r.soort === 'sluitend').map((r, i) => <p key={i}><b>Redenering:</b> <Rijk tekst={r.tekst} /></p>)}
          {v.stappen?.length ? <ol className="ml-5 list-decimal">{v.stappen.map((s, i) => <li key={i}><Rijk tekst={s} /></li>)}</ol> : null}
          {v.modelantwoord && <p className="whitespace-pre-line"><Rijk tekst={v.modelantwoord} /></p>}
        </>
      )}
      {v.vorm === 'jf' && <ul className="space-y-1">{v.stellingen.map((s) => <li key={s.id}><b>{s.juist ? 'Juist' : 'Fout'}:</b> <Rijk tekst={s.tekst} /> <span className="text-slate-500">— <Rijk tekst={s.waarom} /></span></li>)}</ul>}
      {v.vorm === 'rang' && <p><b>Volgorde:</b> {[...v.items].sort((x, y) => (v.aflopend ? y.waarde - x.waarde : x.waarde - y.waarde)).map((i) => i.label).join(v.aflopend ? ' > ' : ' < ')}. <Rijk tekst={v.uitleg} /></p>}
      {v.vorm === 'kaart' && <p><Rijk tekst={v.achter} /></p>}
      {a?.uitslag.fouten.length ? <p className="text-rose-700 dark:text-rose-300">Klassieke fout: {a.uitslag.fouten.map(foutNaam).join(', ')}</p> : null}
      <p className="text-xs text-slate-500">Bron: {v.bron} · <Link className="underline" to={`/biofys/lezen/${v.sectie}`}>Lees dit na</Link></p>
    </section>
  )
}

export default function BiofysProefexamen() {
  const [aantal, setAantal] = useState<8 | 10>(10)
  const [ex, setEx] = useState<ExamenVraag[] | null>(null)
  const [i, setI] = useState(0)
  const [antw, setAntw] = useState<Antwoord[]>([])
  const start = useRef(0)
  const opgeslagen = useRef(false)

  const punten = antw.map((a) => (a.uitslag.max ? a.uitslag.punten / a.uitslag.max : 0))
  const score = scoreOp20(punten)
  const regel = useMemo(() => fundamenten(score), [score])

  if (!ex)
    return (
      <div className="space-y-5">
        <PaginaTitel>Proefexamen</PaginaTitel>
        <div className="card space-y-3 text-sm">
          <p>Zoals het examen volgens de analyse van de oude examens: elk hoofdstuk 2 tot 6, de meeste vragen over rotaties (H2), minstens één letterlijke oude examenvraag. Formularium open, rekenmachine toegelaten, <b>geen giscorrectie</b>. Bij elke meerkeuzevraag schrijf je ook de redenering: die telt voor de helft.</p>
          <p className="text-slate-600 dark:text-slate-400">Duur en puntenverdeling van het echte examen zijn niet gekend: hier telt elke vraag even zwaar en rekenen we ongeveer {MINUTEN_PER_VRAAG} minuten per vraag (schatting). Vragen met "Te controleren" komen er niet in.</p>
          <div className="flex flex-wrap items-center gap-2">
            {([8, 10] as const).map((n) => <button key={n} type="button" className={`btn ${aantal === n ? 'btn-primary' : ''}`} onClick={() => setAantal(n)}>{n} vragen</button>)}
            <span className="text-xs text-slate-500">{Object.entries(PROFIELEN[aantal].perHoofdstuk).filter(([, x]) => x).map(([h, x]) => `${h} ${x}`).join(' · ')}</span>
          </div>
          <button className="btn btn-primary" onClick={() => { setEx(stelSamen(aantal)); setI(0); setAntw([]); start.current = Date.now(); opgeslagen.current = false }}>Start (richttijd {aantal * MINUTEN_PER_VRAAG} min)</button>
        </div>
      </div>
    )

  if (i >= ex.length) {
    if (!opgeslagen.current) {
      opgeslagen.current = true
      const perHoofdstuk: Record<string, { punten: number; max: number }> = {}
      ex.forEach((e, k) => { const h = (perHoofdstuk[e.vraag.hoofdstuk] ??= { punten: 0, max: 0 }); h.punten += punten[k] ?? 0; h.max += 1 })
      void db.examens.add({ ts: Date.now(), score, maxScore: 20, procent: Math.round(5 * score), duurSec: Math.round((Date.now() - start.current) / 1000), aantal: ex.length, perHoofdstuk, config: { vak: 'biofysica', aantal }, vragen: ex.map((e, k) => ({ id: e.item, punten: punten[k] ?? 0, fouten: antw[k]?.uitslag.fouten ?? [] })) })
    }
    return (
      <div className="space-y-4">
        <PaginaTitel>Proefexamen: uitslag</PaginaTitel>
        <section className="card space-y-1 text-center">
          <p className="text-4xl font-bold tabular-nums">{score.toLocaleString('nl-BE')}/20</p>
          <p className="text-sm font-medium">{regel.tekst}</p>
          <p className={`text-sm ${regel.genoeg ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'}`}>{regel.genoeg ? 'Genoeg voor het deel Biofysica.' : 'Onder 8/20: dan ben je niet geslaagd voor Wetenschappelijke fundamenten, ook als het gemiddelde ≥ 10 is.'}</p>
          <div className="flex justify-center gap-2 pt-2"><button className="btn" onClick={() => setEx(null)}>Nieuw proefexamen</button><Link className="btn" to="/biofys/rapport">Rapport</Link></div>
        </section>
        <h2 className="text-lg font-bold">Modelantwoorden</h2>
        {ex.map((e, k) => <Modelantwoord key={k} v={e.vraag} a={antw[k]} />)}
      </div>
    )
  }

  const v = ex[i].vraag
  const klaar = async (a: Antwoord) => {
    setAntw((x) => [...x, a])
    await bewaar(v, a, 'oefenen')
    setI(i + 1)
    window.scrollTo(0, 0)
  }
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2"><StopKnop onClick={() => setEx(null)}>Examen stoppen</StopKnop><Klok start={start.current} minuten={ex.length * MINUTEN_PER_VRAAG} /><span className="ml-auto"><FormulariumKnop /></span></div>
      <SessieKader positie={i + 1} totaal={ex.length} stand={{ juist: 0, fout: 0 }}>
        <Vraag key={`${v.id}-${i}`} v={v} feedback={false} onKlaar={(a) => void klaar(a)} />
      </SessieKader>
    </div>
  )
}

/** Aftellende klok met de richttijd (schatting); na afloop telt ze verder in het rood, het examen stopt niet. */
function Klok({ start, minuten }: { start: number; minuten: number }) {
  const [nu, setNu] = useState(() => Date.now())
  useEffect(() => {
    const t = window.setInterval(() => setNu(Date.now()), 1000)
    return () => window.clearInterval(t)
  }, [])
  const rest = Math.round(minuten * 60 - (nu - start) / 1000)
  const a = Math.abs(rest)
  const tekst = `${rest < 0 ? '+' : ''}${Math.floor(a / 60)}:${String(a % 60).padStart(2, '0')}`
  return (
    <span className={`chip tabular-nums ${rest < 0 ? 'border-rose-300 text-rose-700 dark:text-rose-300' : ''}`} title={`Richttijd ${minuten} min (schatting): de klok stopt het examen niet`} aria-label="resterende tijd">
      {rest < 0 ? 'Over tijd ' : 'Nog '}{tekst}
    </span>
  )
}
