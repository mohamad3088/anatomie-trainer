// Proefexamen zoals het echte: 50 gesloten vragen zonder giscorrectie (¾) en 4 open vragen met woordlimiet (¼),
// één per type, zelf beoordeeld met het rooster. Timer 120 + 60 min. Samenstelling in examen.ts (puur, getest).
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { PaginaTitel } from '../../../components/Pagina'
import { db } from '../../../lib/db'
import { logVan } from '../../../lib/srs'
import Md from '../../epidemiologie/ui/Md'
import { OPEN, OPEN_BY_ID, VRAAG_BY_KAART, VRAGEN, isOudC, openKaart, zeker } from '../bank'
import { GEWICHT, MINUTEN, PRESET_LABEL, eindScore, kiesGesloten, kiesOpen, type Preset } from '../examen'
import { aantalGezien, onthoud } from '../gezien'
import { specVan } from '../kaarten'
import type { OpenVraag } from '../schema'
import { roosterFractie, scoreOpgave, verwarLabel, voorgevinkt, type Antwoord } from '../score'
import { OPEN_LABEL, VAARDIGHEID_LABEL, type OpenType } from '../types'
import { Rooster } from '../ui/Rooster'
import { VraagKaart } from '../ui/VraagKaart'
import { Model, Woordteller } from './Open'

type Fase = 'start' | 'bezig' | 'nakijken' | 'klaar'
const nl = (x: number) => String(Math.round(x * 10) / 10).replace('.', ',')
const klok = (s: number) => `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

/** Vragen die mogen: zeker (geen onzeker of te controleren), geen oud curriculum, geen inleiding (H0). */
const POOL = VRAGEN.filter((v) => zeker(v) && !isOudC(v) && v.hoofdstuk >= 1).map((v) => ({ id: v.kaart, hoofdstuk: v.hoofdstuk === 14 ? 7 : v.hoofdstuk, vaardigheid: v.vaardigheid }))

export default function Examen() {
  const [preset, setPreset] = useState<Preset>('examen')
  const [fase, setFase] = useState<Fase>('start')
  const [gesloten, setGesloten] = useState<string[]>([])
  const [open, setOpen] = useState<OpenVraag[]>([])
  const [antw, setAntw] = useState<Record<number, Antwoord>>({})
  const [teksten, setTeksten] = useState<string[]>([])
  const [aan, setAan] = useState<number[][]>([])
  const [pos, setPos] = useState(0)
  const [start, setStart] = useState(0)
  const [nu, setNu] = useState(Date.now())
  const [uitslag, setUitslag] = useState<ReturnType<typeof eindScore> | null>(null)
  const [waarschuw, setWaarschuw] = useState(false)
  const duur = (preset !== 'open' ? MINUTEN.gesloten : 0) + (preset !== 'gesloten' ? MINUTEN.open : 0)
  useEffect(() => {
    if (fase !== 'bezig') return
    const t = setInterval(() => setNu(Date.now()), 1000)
    return () => clearInterval(t)
  }, [fase])
  const rest = Math.max(0, duur * 60 - Math.floor((nu - start) / 1000))
  useEffect(() => {
    if (fase === 'bezig' && rest === 0) {
      setAan(open.map((o, i) => voorgevinkt(teksten[i] ?? '', o.bouwstenen)))
      setFase('nakijken')
    }
  }, [fase, rest, open, teksten])
  const items = useMemo(() => [...gesloten.map((id) => ({ soort: 'g' as const, id })), ...open.map((o) => ({ soort: 'o' as const, id: o.id }))], [gesloten, open])

  const begin = () => {
    const g = preset !== 'open' ? kiesGesloten(POOL, Math.random, aantalGezien) : []
    const o = preset !== 'gesloten' ? kiesOpen(OPEN.map((x) => ({ id: x.id, type: x.type, herkomst: x.herkomst, buitenModel: x.buitenModel })), Math.random, (id) => aantalGezien(openKaart(id))).map((id) => OPEN_BY_ID.get(id)!) : []
    setGesloten(g)
    setOpen(o)
    setAntw({})
    setTeksten(o.map(() => ''))
    setPos(0)
    setWaarschuw(false)
    setStart(Date.now())
    setNu(Date.now())
    setFase('bezig')
  }
  const naarNakijken = () => {
    setAan(open.map((o, i) => voorgevinkt(teksten[i] ?? '', o.bouwstenen)))
    setFase('nakijken')
  }
  const afronden = async () => {
    const tsNu = new Date()
    const gPunten = gesloten.map((id, i) => (antw[i] ? scoreOpgave(VRAAG_BY_KAART.get(id)!, antw[i]) : 0))
    const oPunten = open.map((o, i) => roosterFractie(o.bouwstenen, aan[i] ?? []))
    const u = eindScore(gesloten.length ? gPunten : null, open.length ? oPunten : null)
    setUitslag(u)
    setFase('klaar')
    const perHoofdstuk: Record<string, { punten: number; max: number }> = {}
    for (const [i, id] of gesloten.entries()) {
      const v = VRAAG_BY_KAART.get(id)!
      const k = `MP${v.hoofdstuk}`
      perHoofdstuk[k] = { punten: (perHoofdstuk[k]?.punten ?? 0) + gPunten[i], max: (perHoofdstuk[k]?.max ?? 0) + 1 }
      onthoud(id)
      const s = specVan(id)
      if (s && antw[i]) await db.logs.add(logVan(s as never, gPunten[i] >= 0.999 ? 3 : gPunten[i] >= 0.5 ? 2 : 1, gPunten[i], 0, 'oefenen', tsNu, verwarLabel(v, antw[i])))
    }
    for (const [i, o] of open.entries()) {
      const k = `open-${o.type}`
      perHoofdstuk[k] = { punten: oPunten[i], max: 1 }
      onthoud(openKaart(o.id))
      const s = specVan(openKaart(o.id))
      if (s) await db.logs.add(logVan(s as never, oPunten[i] >= 0.8 ? 3 : oPunten[i] >= 0.5 ? 2 : 1, oPunten[i], 0, 'oefenen', tsNu, (teksten[i] ?? '').slice(0, 2000)))
    }
    await db.examens.add({ ts: tsNu.getTime(), score: u.op20, maxScore: 20, procent: Math.round(u.op20 * 5), duurSec: Math.round((Date.now() - start) / 1000), aantal: items.length, perHoofdstuk, config: { vak: 'mpv', preset, gesloten: u.gesloten, open: u.open }, vragen: items.map((x) => x.id) })
  }

  if (fase === 'start')
    return (
      <div className="space-y-4">
        <PaginaTitel>Proefexamen</PaginaTitel>
        <div className="rounded-lg border-l-4 border-amber-500 bg-amber-50 px-3 py-2 text-sm dark:bg-amber-950/30"><b>Geen giscorrectie: vul altijd iets in.</b> Gesloten vragen tellen voor {GEWICHT.gesloten * 100} %, de open vragen voor {GEWICHT.open * 100} %. Bij "kies de k beste" en "rangschik" zijn er deelpunten.</div>
        <div className="grid gap-2 sm:grid-cols-3">
          {(Object.keys(PRESET_LABEL) as Preset[]).map((p) => (
            <button key={p} type="button" aria-pressed={preset === p} onClick={() => setPreset(p)} className={`card !h-auto !p-4 text-left ${preset === p ? '!border-teal-600 ring-1 ring-teal-600' : ''}`}>{PRESET_LABEL[p]}</button>
          ))}
        </div>
        <p className="text-xs text-slate-500">De verdeling over de hoofdstukken komt uit de oude examens (EXAMENANALYSE_MPV.md) en is een schatting. Vragen met een onzeker of te controleren antwoord en het oud curriculum komen niet in het proefexamen. Er zijn {POOL.length} vragen om uit te kiezen.</p>
        <button className="btn btn-primary" onClick={begin} disabled={(preset !== 'open' && !POOL.length) || (preset === 'open' && !OPEN.length)}>Start ({duur} min)</button>
      </div>
    )

  if (fase === 'bezig') {
    const it = items[pos]
    const oi = it?.soort === 'o' ? open.findIndex((o) => o.id === it.id) : -1
    const beantwoord = (i: number) => (i < gesloten.length ? !!antw[i] : !!teksten[i - gesloten.length]?.trim())
    const leeg = items.flatMap((x, i) => (beantwoord(i) ? [] : [i]))
    const indienen = () => (leeg.length && !waarschuw ? setWaarschuw(true) : naarNakijken())
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <PaginaTitel>Proefexamen</PaginaTitel>
          <span className={`chip tabular-nums ${rest < 600 ? '!bg-rose-100 dark:!bg-rose-900/50' : ''}`}>{klok(rest)}</span>
        </div>
        <div className="flex flex-wrap gap-1" aria-label="Vragen">
          {items.map((x, i) => <button key={i} onClick={() => setPos(i)} className={`h-7 min-w-7 rounded-md border px-1 text-xs tabular-nums ${i === pos ? 'border-teal-600 bg-teal-600 text-white' : beantwoord(i) ? 'border-slate-400 bg-slate-200 dark:bg-slate-700' : 'border-slate-300 dark:border-slate-600'}`}>{x.soort === 'o' ? `O${i - gesloten.length + 1}` : i + 1}</button>)}
        </div>
        <div className="card">
          {it?.soort === 'g' && <VraagKaart key={pos} opgave={VRAAG_BY_KAART.get(it.id)!} examen beginAntwoord={antw[pos]} onAntwoord={(u) => setAntw((a) => ({ ...a, [pos]: u.antwoord }))} />}
          {oi >= 0 && (
            <div className="space-y-3">
              <p className="text-xs font-semibold text-slate-500">{OPEN_LABEL[open[oi].type as OpenType]} · max. {open[oi].woordlimiet} woorden</p>
              <div className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800/60"><Md tekst={open[oi].casus} /></div>
              <div className="font-semibold"><Md tekst={open[oi].vraag} /></div>
              <textarea className="input min-h-64" value={teksten[oi]} onChange={(e) => setTeksten(teksten.map((t, j) => (j === oi ? e.target.value : t)))} aria-label="Jouw antwoord" />
              <Woordteller tekst={teksten[oi]} limiet={open[oi].woordlimiet} />
            </div>
          )}
        </div>
        <div className="flex flex-wrap justify-between gap-2">
          <button className="btn" disabled={pos === 0} onClick={() => setPos(pos - 1)}>Vorige</button>
          {pos + 1 < items.length ? <button className="btn btn-primary" onClick={() => setPos(pos + 1)}>Volgende</button> : <button className="btn btn-primary" onClick={indienen}>{waarschuw && leeg.length ? 'Toch indienen' : 'Indienen'}</button>}
        </div>
        {waarschuw && leeg.length > 0 && (
          <div role="alert" className="rounded-lg border-l-4 border-amber-500 bg-amber-50 px-3 py-2 text-sm dark:bg-amber-950/30">
            <p><b>{leeg.length} {leeg.length === 1 ? 'vraag is' : 'vragen zijn'} nog niet beantwoord.</b> Er is geen giscorrectie: een gok kost niets. Klik op een nummer om ernaar te gaan, of dien toch in.</p>
            <p className="mt-1 flex flex-wrap gap-1">{leeg.map((i) => <button key={i} className="chip underline" onClick={() => setPos(i)}>{i < gesloten.length ? i + 1 : `O${i - gesloten.length + 1}`}</button>)}</p>
          </div>
        )}
      </div>
    )
  }

  if (fase === 'nakijken')
    return (
      <div className="space-y-4">
        <PaginaTitel>Proefexamen nakijken</PaginaTitel>
        {open.length > 0 && <p className="text-sm text-slate-600 dark:text-slate-400">De gesloten vragen zijn nagekeken. Beoordeel nu je open antwoorden: de bouwstenen zijn voorgevinkt via trefwoorden; vink aan wat echt (toegepast op de casus) in je antwoord staat.</p>}
        {open.map((o, i) => (
          <section key={o.id} className="card space-y-2 !p-4">
            <h2 className="font-semibold">{OPEN_LABEL[o.type as OpenType]}</h2>
            <details className="text-sm"><summary className="cursor-pointer">Je antwoord</summary><p className="mt-1 whitespace-pre-wrap">{teksten[i] || '(leeg)'}</p></details>
            <Rooster bouwstenen={o.bouwstenen} skelet={o.skelet} aan={aan[i] ?? []} zet={(n) => setAan(aan.map((x, j) => (j === i ? n : x)))} />
          </section>
        ))}
        <button className="btn btn-primary" onClick={() => void afronden()}>Bereken mijn score</button>
      </div>
    )

  // klaar
  return (
    <div className="space-y-4">
      <PaginaTitel>Uitslag</PaginaTitel>
      <div className="kerncijfers">
        <div className="card"><p className="text-2xl font-bold">{nl(uitslag?.op20 ?? 0)}/20</p><p className="text-xs text-slate-500">eindscore (schatting)</p></div>
        {uitslag?.gesloten != null && <div className="card"><p className="text-2xl font-bold">{Math.round(uitslag.gesloten * 100)} %</p><p className="text-xs text-slate-500">gesloten ({gesloten.length})</p></div>}
        {uitslag?.open != null && <div className="card"><p className="text-2xl font-bold">{Math.round(uitslag.open * 100)} %</p><p className="text-xs text-slate-500">open ({open.length})</p></div>}
      </div>
      {gesloten.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-lg font-semibold">Gesloten vragen</h2>
          <ul className="space-y-1 text-sm">
            {gesloten.map((id, i) => {
              const v = VRAAG_BY_KAART.get(id)!
              const f = antw[i] ? scoreOpgave(v, antw[i]) : 0
              return <li key={id} className="flex gap-2"><span className={`w-12 shrink-0 tabular-nums ${f >= 0.999 ? 'text-emerald-600' : f > 0 ? 'text-amber-600' : 'text-rose-600'}`}>{Math.round(f * 100)} %</span><span className="min-w-0 flex-1 truncate">{i + 1}. {v.vraag}</span><span className="hidden shrink-0 text-xs text-slate-500 sm:inline">{VAARDIGHEID_LABEL[v.vaardigheid]}</span></li>
            })}
          </ul>
          <details className="card !p-4"><summary className="cursor-pointer font-semibold">Alle gesloten vragen met uitleg</summary>
            <div className="mt-3 space-y-6">{gesloten.map((id, i) => <div key={id} className="border-t border-slate-200 pt-3 dark:border-slate-700"><p className="text-xs text-slate-500">Vraag {i + 1}</p><VraagKaart opgave={VRAAG_BY_KAART.get(id)!} beginAntwoord={antw[i]} toonMeteen /></div>)}</div>
          </details>
        </section>
      )}
      {open.map((o, i) => <section key={o.id} className="space-y-2"><h2 className="text-lg font-semibold">{OPEN_LABEL[o.type as OpenType]}: {nl(roosterFractie(o.bouwstenen, aan[i] ?? []) * 10)}/10</h2><Model o={o} aan={aan[i]} /></section>)}
      <div className="flex flex-wrap gap-2"><button className="btn btn-primary" onClick={() => setFase('start')}>Nieuw proefexamen</button><Link className="btn" to="/mpv/rapport">Rapport</Link></div>
    </div>
  )
}
