// Examensimulatie: presets, optionele timer (3 u), geen feedback tijdens het examen; daarna open delen zelf scoren met de roosters.
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import { PaginaTitel } from '../../../components/Pagina'
import { db } from '../../../lib/db'
import { logVan } from '../../../lib/srs'
import Md from '../../epidemiologie/ui/Md'
import { CASUS_BY_ID, CASUSVRAAG_BY_ID, HOOFDVRAAG_BY_ID, ITEM_BY_ID, type Bouwsteen } from '../bank'
import { schud } from '../gen/basis'
import { ONDERDELEN_EXAMEN, PRESET_LABEL, fractie, leegExamAntwoord, scoreExamen, stelSamen, zelfBeoordelen, type Bronnen, type ExamAntwoord, type ExamVraag, type Preset } from '../examen'
import { specVan } from '../kaarten'
import { leegAntwoord, voorgevinkt } from '../score'
import { ONDERDEEL_LABEL } from '../types'
import { casusTitel } from './Casussen'
import { CasusStart, CasusVraagView, StapLabo, ingevuld as casusIngevuld } from '../ui/Casus'
import { Labels, Opties, Rooster, Uitleg } from '../ui/Vragen'

const B: Bronnen = { item: (id) => ITEM_BY_ID.get(id), hoofdvraag: (id) => HOOFDVRAAG_BY_ID.get(id), casusvraag: (id) => CASUSVRAAG_BY_ID.get(id) }
const nl = (x: number) => String(Math.round(x * 10) / 10).replace('.', ',')
const DUUR = 180 * 60
type Fase = 'start' | 'bezig' | 'zelf' | 'klaar'

function bouwstenenVan(v: ExamVraag): Bouwsteen[] {
  if (v.soort === 'hoofdvraag') return (HOOFDVRAAG_BY_ID.get(v.id)?.bouwstenen ?? []) as Bouwsteen[]
  if (v.soort === 'kortopen') return (ITEM_BY_ID.get(v.id) as { bouwstenen: Bouwsteen[] }).bouwstenen
  const cv = CASUSVRAAG_BY_ID.get(v.id)
  return cv?.vorm === 'kortopen' ? (cv.bouwstenen as Bouwsteen[]) : []
}

function kopVan(v: ExamVraag) {
  if (v.soort === 'casus') return `Casus · ${ONDERDEEL_LABEL[v.onderdeel]}`
  return `${ONDERDEEL_LABEL[v.onderdeel]} · ${v.soort === 'hoofdvraag' ? 'Hoofdvraag' : v.soort === 'mkv' ? 'Meerkeuze' : v.soort === 'stelling' ? 'Juist/fout met verbetering' : 'Korte open vraag'}`
}

/** De vraag zelf, zonder feedback (examen) of met feedback (`toon`, na het examen). */
function ExamVraagView({ v, a, zet, toon }: { v: ExamVraag; a: ExamAntwoord; zet?: (a: ExamAntwoord) => void; toon: boolean }) {
  if (v.soort === 'casus') {
    const cv = CASUSVRAAG_BY_ID.get(v.id)!
    const c = CASUS_BY_ID.get(v.casus)!
    const stap = c.stappen[v.stap]
    return (
      <div className="space-y-3">
        <details className="rounded-lg border border-slate-200 p-2 text-sm dark:border-slate-700" open={!toon && v.stap === 0}>
          <summary className="cursor-pointer font-medium">{casusTitel(c)}</summary>
          <div className="mt-2"><CasusStart c={c} /></div>
        </details>
        {stap.info && <div className="rounded-lg border-l-4 border-teal-500 bg-teal-50/60 px-3 py-2 text-sm dark:bg-teal-950/30"><p className="font-semibold">{stap.titel}</p><Md tekst={stap.info} /></div>}
        <StapLabo labo={(stap as { labo?: unknown }).labo} />
        <CasusVraagView v={cv} a={a.soort === 'casus' ? a.a : leegAntwoord(cv)} zet={zet ? (x) => zet({ soort: 'casus', a: x }) : undefined} toon={toon} />
      </div>
    )
  }
  if (v.soort === 'hoofdvraag') {
    const h = HOOFDVRAAG_BY_ID.get(v.id)!
    return (
      <div className="space-y-3">
        <Md tekst={h.vraag} className="font-medium" />
        <textarea className="input min-h-64" value={a.soort === 'open' ? a.tekst : ''} disabled={!zet} onChange={(e) => zet?.({ soort: 'open', tekst: e.target.value, aan: [] })} placeholder="Jouw antwoord (max. 2 bladzijden). Schrijf je op papier, laat dit dan leeg en vink na het examen aan wat op je blad staat." aria-label="Jouw antwoord" />
        {toon && <details className="text-sm"><summary className="cursor-pointer font-medium">Modelantwoord</summary><div className="mt-2"><Md tekst={h.modelantwoord} /></div></details>}
      </div>
    )
  }
  const x = ITEM_BY_ID.get(v.id)!
  if (x.vorm === 'mkv') {
    const keuze = a.soort === 'mkv' ? a.keuze : null
    return (
      <div className="space-y-3">
        <Md tekst={x.vraag} className="font-medium" />
        <Opties opties={x.opties} juist={x.juist} waarom={x.waarom} keuze={keuze} toon={toon} kies={(i) => zet?.({ soort: 'mkv', keuze: i })} />
        {toon && <Uitleg goed={keuze === x.juist} bron={x.bron} h={x.hoofdstuk} kop={x.kop}>{x.uitleg && <Md tekst={x.uitleg} />}</Uitleg>}
      </div>
    )
  }
  if (x.vorm === 'stelling') {
    const s = a.soort === 'stelling' ? a : { soort: 'stelling' as const, jf: null, verbetering: '', verbeteringOk: false }
    return (
      <div className="space-y-3">
        <p className="text-sm text-slate-500">Juist of fout? Is ze fout, verbeter ze dan.</p>
        <Md tekst={x.tekst} className="font-medium" />
        <div className="flex gap-2">
          {[true, false].map((w) => (
            <button key={String(w)} type="button" aria-pressed={s.jf === w} aria-disabled={!zet} onClick={() => zet?.({ ...s, jf: w })}
              className={`btn flex-1 ${s.jf === w ? (toon ? (w === x.juist ? '!border-emerald-500 !bg-emerald-50 dark:!bg-emerald-950/40' : '!border-rose-500 !bg-rose-50 dark:!bg-rose-950/40') : '!border-teal-600 ring-1 ring-teal-600') : ''}`}>{w ? 'Juist' : 'Fout'}</button>
          ))}
        </div>
        {s.jf === false && <textarea className="input min-h-16" value={s.verbetering} disabled={!zet} onChange={(e) => zet?.({ ...s, verbetering: e.target.value })} placeholder="Verbetering…" aria-label="Jouw verbetering" />}
        {toon && <Uitleg goed={s.jf === x.juist} titel={x.juist ? 'De stelling is juist.' : 'De stelling is fout.'} bron={x.bron} h={x.hoofdstuk} kop={x.kop}>{!x.juist && <p><b>Verbetering:</b> {x.verbetering}</p>}{x.uitleg && <Md tekst={x.uitleg} />}</Uitleg>}
      </div>
    )
  }
  if (x.vorm === 'kortopen') {
    return (
      <div className="space-y-3">
        <Md tekst={x.vraag} className="font-medium" />
        <textarea className="input min-h-28" value={a.soort === 'open' ? a.tekst : ''} disabled={!zet} onChange={(e) => zet?.({ soort: 'open', tekst: e.target.value, aan: [] })} aria-label="Jouw antwoord" />
        {toon && <details className="text-sm"><summary className="cursor-pointer font-medium">Modelantwoord</summary><div className="mt-2"><Md tekst={x.modelantwoord} /></div></details>}
      </div>
    )
  }
  return null
}

function Timer({ start, onOp }: { start: number; onOp: () => void }) {
  const [nu, setNu] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setNu(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  const rest = Math.max(0, DUUR - Math.floor((nu - start) / 1000))
  useEffect(() => { if (rest === 0) onOp() }, [rest, onOp])
  const u = Math.floor(rest / 3600), m = Math.floor((rest % 3600) / 60), s = rest % 60
  return <span className={`chip tabular-nums ${rest < 600 ? '!bg-rose-100 dark:!bg-rose-900/50' : ''}`}><Icoon naam="Timer" size={14} /> {u}:{String(m).padStart(2, '0')}:{String(s).padStart(2, '0')}</span>
}

export default function Examen() {
  const [fase, setFase] = useState<Fase>('start')
  const [preset, setPreset] = useState<Preset>('juni2026')
  const [metTimer, setMetTimer] = useState(false)
  const [vragen, setVragen] = useState<ExamVraag[]>([])
  const [antw, setAntw] = useState<ExamAntwoord[]>([])
  const [pos, setPos] = useState(0)
  const [start, setStart] = useState(0)
  const [duur, setDuur] = useState(0)
  const bewaard = useRef(false)

  const begin = () => {
    const v = stelSamen(preset, Math.random)
    setVragen(v)
    setAntw(v.map((x) => leegExamAntwoord(x, x.soort === 'casus' ? CASUSVRAAG_BY_ID.get(x.id) : undefined, (a) => schud(a, Math.random), leegAntwoord)))
    setPos(0)
    setStart(Date.now())
    bewaard.current = false
    setFase('bezig')
    window.scrollTo(0, 0)
  }
  const indienen = () => {
    setDuur(Math.round((Date.now() - start) / 1000))
    // open delen: voorvinken via de trefwoorden; de student bevestigt
    setAntw((lijst) => lijst.map((a, i) => {
      const v = vragen[i]
      if (a.soort === 'open') return { ...a, aan: voorgevinkt(a.tekst, bouwstenenVan(v)) }
      if (a.soort === 'casus' && a.a.vorm === 'kortopen') return { ...a, a: { ...a.a, aan: voorgevinkt(a.a.tekst, bouwstenenVan(v)) } }
      return a
    }))
    setFase(vragen.some((v, i) => zelfBeoordelen(v, B, antw[i])) ? 'zelf' : 'klaar')
    window.scrollTo(0, 0)
  }
  const uitslag = useMemo(() => scoreExamen(vragen, antw, B), [vragen, antw])

  useEffect(() => {
    if (fase !== 'klaar' || bewaard.current || !vragen.length) return
    bewaard.current = true
    const nu = new Date()
    void (async () => {
      for (const [i, v] of vragen.entries()) {
        const kaart = v.soort === 'hoofdvraag' ? `zt:hv:${v.id}` : v.soort === 'casus' ? `zt:cs:${v.id}` : `zt:v:${v.id}`
        const s = specVan(kaart)
        const f = fractie(v, antw[i], B)
        if (s) await db.logs.add(logVan(s, f >= 0.999 ? 3 : f >= 0.5 ? 2 : 1, f, 0, 'oefenen', nu))
      }
      await db.examens.add({ ts: nu.getTime(), score: uitslag.score, maxScore: uitslag.max, procent: uitslag.procent, duurSec: duur, aantal: vragen.length, perHoofdstuk: uitslag.perOnderdeel, config: { vak: 'zorgtraject', preset }, vragen: vragen.map((v) => v.id) })
    })()
  }, [fase, vragen, antw, uitslag, duur, preset])

  if (fase === 'start')
    return (
      <div className="space-y-4">
        <PaginaTitel>Examensimulatie</PaginaTitel>
        <div className="rounded-lg border-l-4 border-amber-500 bg-amber-50 px-3 py-2 text-sm dark:bg-amber-950/30"><b>Geen giscorrectie: vul altijd iets in.</b> Een fout of leeg antwoord geeft 0 punten, nooit minpunten.</div>
        <div className="grid gap-2 sm:grid-cols-2">
          {(Object.keys(PRESET_LABEL) as Preset[]).map((p) => (
            <button key={p} type="button" aria-pressed={preset === p} onClick={() => setPreset(p)} className={`card !h-auto !p-4 text-left ${preset === p ? '!border-teal-600 ring-1 ring-teal-600' : ''}`}>
              <span className="block font-semibold">{PRESET_LABEL[p].titel}</span>
              <span className="mt-1 block text-sm text-slate-600 dark:text-slate-400">{PRESET_LABEL[p].uitleg}</span>
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={metTimer} onChange={(e) => setMetTimer(e.target.checked)} /> Met timer (3 uur, zoals het examen)</label>
        <p className="text-xs text-slate-500">De verdeling van de punten binnen een onderdeel is een schatting; de verhouding HK 30 · ANE 30 · IZ 30 · SEM 10 komt uit de examenanalyse. Tijdens het examen krijg je geen feedback; daarna scoor je de open delen zelf met de roosters.</p>
        <button className="btn btn-primary" onClick={begin}>Start het examen <Icoon naam="ArrowRight" size={16} /></button>
      </div>
    )

  if (fase === 'bezig') {
    const v = vragen[pos]
    const ingevuld = (a: ExamAntwoord, x: ExamVraag) => (a.soort === 'mkv' ? a.keuze !== null : a.soort === 'stelling' ? a.jf !== null : a.soort === 'open' ? a.tekst.trim() !== '' : a.a.vorm === 'kortopen' ? a.a.tekst.trim() !== '' : casusIngevuld(CASUSVRAAG_BY_ID.get(x.id)!, a.a))
    const open = antw.filter((a, i) => !ingevuld(a, vragen[i])).length
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <PaginaTitel>{PRESET_LABEL[preset].titel}</PaginaTitel>
          {metTimer && <Timer start={start} onOp={indienen} />}
        </div>
        <nav className="flex flex-wrap gap-1" aria-label="Vragen">
          {vragen.map((x, i) => (
            <button key={i} type="button" onClick={() => setPos(i)} aria-current={i === pos} title={kopVan(x)}
              className={`h-11 min-w-11 rounded border px-1 text-sm tabular-nums sm:h-8 sm:min-w-8 sm:text-xs ${i === pos ? 'border-teal-600 bg-teal-600 text-white' : ingevuld(antw[i], x) ? 'border-slate-300 bg-slate-200 dark:border-slate-600 dark:bg-slate-700' : 'border-slate-300 dark:border-slate-600'}`}>{i + 1}</button>
          ))}
        </nav>
        <section className="card space-y-3">
          <p className="kicker">Vraag {pos + 1} van {vragen.length} · {kopVan(v)} · {nl(v.punten)} {v.punten === 1 ? 'punt' : 'punten'}</p>
          <ExamVraagView key={pos} v={v} a={antw[pos]} zet={(a) => setAntw((l) => l.map((y, j) => (j === pos ? a : y)))} toon={false} />
        </section>
        <div className="flex flex-wrap gap-2">
          <button className="btn" disabled={pos === 0} onClick={() => setPos(pos - 1)}>Vorige</button>
          {pos + 1 < vragen.length && <button className="btn btn-primary" onClick={() => { setPos(pos + 1); window.scrollTo(0, 0) }}>Volgende</button>}
          <button className="btn ml-auto" onClick={() => { if (!open || window.confirm(`${open} vragen zijn nog leeg. Toch indienen?`)) indienen() }}>Indienen</button>
        </div>
      </div>
    )
  }

  if (fase === 'zelf') {
    const lijst = vragen.flatMap((v, i) => (zelfBeoordelen(v, B, antw[i]) ? [i] : []))
    return (
      <div className="space-y-4">
        <PaginaTitel>Zelf scoren</PaginaTitel>
        <p className="text-sm text-slate-600 dark:text-slate-400">Vink per open vraag aan wat in je antwoord staat. Getypte antwoorden zijn voorgevinkt via trefwoorden: controleer zelf. Schreef je op papier, vink dan aan wat op je blad staat.</p>
        {lijst.map((i) => {
          const v = vragen[i]
          const a = antw[i]
          const zet = (n: ExamAntwoord) => setAntw((l) => l.map((y, j) => (j === i ? n : y)))
          return (
            <section key={i} className="card space-y-3">
              <p className="kicker">Vraag {i + 1} · {kopVan(v)} · {nl(v.punten)} punten</p>
              {a.soort === 'stelling' ? (
                <>
                  <Md tekst={(ITEM_BY_ID.get(v.id) as { tekst: string }).tekst} />
                  <p className="text-sm"><b>Jouw verbetering:</b> {a.verbetering || <i>leeg</i>}</p>
                  <p className="text-sm"><b>Verbetering:</b> {(ITEM_BY_ID.get(v.id) as { verbetering?: string }).verbetering}</p>
                  <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={a.verbeteringOk} onChange={(e) => zet({ ...a, verbeteringOk: e.target.checked })} /> Mijn verbetering klopt</label>
                </>
              ) : (
                <>
                  <Md tekst={v.soort === 'hoofdvraag' ? HOOFDVRAAG_BY_ID.get(v.id)!.vraag : v.soort === 'kortopen' ? (ITEM_BY_ID.get(v.id) as { vraag: string }).vraag : CASUSVRAAG_BY_ID.get(v.id)!.vraag} className="font-medium" />
                  {(a.soort === 'open' ? a.tekst : a.soort === 'casus' && a.a.vorm === 'kortopen' ? a.a.tekst : '') && <details className="text-sm"><summary className="cursor-pointer">Jouw antwoord</summary><p className="mt-1 whitespace-pre-wrap">{a.soort === 'open' ? a.tekst : a.soort === 'casus' && a.a.vorm === 'kortopen' ? a.a.tekst : ''}</p></details>}
                  <Rooster bouwstenen={bouwstenenVan(v)} max={v.punten} groepeer={v.soort === 'hoofdvraag'} aan={a.soort === 'open' ? a.aan : a.soort === 'casus' && a.a.vorm === 'kortopen' ? a.a.aan : []}
                    zet={(n) => zet(a.soort === 'open' ? { ...a, aan: n } : a.soort === 'casus' && a.a.vorm === 'kortopen' ? { ...a, a: { ...a.a, aan: n } } : a)} />
                </>
              )}
            </section>
          )
        })}
        <button className="btn btn-primary" onClick={() => { setFase('klaar'); window.scrollTo(0, 0) }}>Bereken mijn score</button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <PaginaTitel>Uitslag</PaginaTitel>
      <section className="card space-y-3 text-center">
        <p className="text-4xl font-bold tabular-nums">{nl(uitslag.score)} / {nl(uitslag.max)}</p>
        <p className="text-sm text-slate-600 dark:text-slate-400">{uitslag.procent} % · {PRESET_LABEL[preset].titel} · {Math.round(duur / 60)} min</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {ONDERDELEN_EXAMEN.filter((o) => uitslag.perOnderdeel[o]).map((o) => (
            <div key={o} className="rounded-lg border border-slate-200 p-2 dark:border-slate-700">
              <p className="text-xs text-slate-500">{ONDERDEEL_LABEL[o]}</p>
              <p className="font-semibold tabular-nums">{nl(uitslag.perOnderdeel[o].punten)} / {nl(uitslag.perOnderdeel[o].max)}</p>
            </div>
          ))}
        </div>
        <div className="flex justify-center gap-2"><button className="btn btn-primary" onClick={() => setFase('start')}>Nieuw examen</button><Link className="btn" to="/zorg/rapport">Rapport</Link></div>
      </section>
      <h2 className="text-lg font-semibold">Overlopen</h2>
      {vragen.map((v, i) => {
        const f = fractie(v, antw[i], B)
        const x = v.soort === 'mkv' || v.soort === 'stelling' || v.soort === 'kortopen' ? ITEM_BY_ID.get(v.id) : undefined
        return (
          <section key={i} className="card space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="kicker">Vraag {i + 1} · {kopVan(v)}</p>
              <span className={`text-sm font-semibold tabular-nums ${f >= 0.999 ? 'text-emerald-600' : f > 0 ? 'text-amber-600' : 'text-rose-600'}`}>{nl(f * v.punten)} / {nl(v.punten)}</span>
            </div>
            {x && <Labels jaren={x.jaren} herhaal={x.herhaal} twijfel={x.teControleren} />}
            <ExamVraagView v={v} a={antw[i]} toon />
            {(v.soort === 'hoofdvraag' || v.soort === 'kortopen') && <Rooster bouwstenen={bouwstenenVan(v)} max={v.punten} aan={antw[i].soort === 'open' ? (antw[i] as { aan: number[] }).aan : []} alleenLezen groepeer={v.soort === 'hoofdvraag'} />}
          </section>
        )
      })}
    </div>
  )
}
