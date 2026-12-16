import { PaginaTitel } from '../../../components/Pagina'
import Icoon from '../../../components/Icoon'
// Labeleditor voor preparaten (alleen in `npm run dev`): punten en afdekvlakken plaatsen en nakijken.
import { useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import ruw from '../data/preparaten.json'
import { STRUCTUREN, STRUCTUUR } from '../data/structuren'
import { WEEFSEL } from '../data/weefsels'
import type { Preparaat } from '../types'

const LIJST = ruw as Preparaat[]
const ronden = (n: number) => Math.round(n * 1000) / 1000
type Punt = { x: number; y: number }

export default function Editor() {
  const [params, setParams] = useSearchParams()
  const [hoofdstuk, setHoofdstuk] = useState('')
  const [alleenOpen, setAlleenOpen] = useState(false)
  const lijst = LIJST.filter((p) => (hoofdstuk === '' || p.hoofdstuk === Number(hoofdstuk)) && (!alleenOpen || p.labelsGeschat || p.teControleren))
  const gekozen = LIJST.find((p) => p.id === params.get('prep')) ?? lijst[0] ?? LIJST[0]
  const kies = (id: string) => setParams({ prep: id }, { replace: true })
  const i = lijst.findIndex((p) => p.id === gekozen.id)

  if (!import.meta.env.DEV) return <p>De labeleditor werkt enkel in de ontwikkelserver (<code>npm run dev</code>).</p>

  return (
    <div className="space-y-3">
      <PaginaTitel>Labeleditor preparaten</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Klik op de foto om een punt te zetten, sleep een stip om ze te verplaatsen. In maskeermodus sleep je een rechthoek over tekst die het antwoord verklapt.</p>
      <div className="flex flex-wrap items-center gap-2">
        <select className="input !w-auto" aria-label="Hoofdstuk" value={hoofdstuk} onChange={(e) => setHoofdstuk(e.target.value)}>
          <option value="">Alle hoofdstukken</option>
          {[...new Set(LIJST.map((p) => p.hoofdstuk))].sort().map((h) => <option key={h} value={h}>{h === 0 ? 'Werkzitting' : `H${h}`}</option>)}
        </select>
        <select className="input !w-auto max-w-full" aria-label="Preparaat" value={gekozen.id} onChange={(e) => kies(e.target.value)}>
          {(i < 0 ? [gekozen, ...lijst] : lijst).map((p) => <option key={p.id} value={p.id}>{p.id} · {WEEFSEL.get(p.weefsel)?.naam}</option>)}
        </select>
        <button className="btn" disabled={i <= 0} onClick={() => kies(lijst[i - 1].id)}>←</button>
        <button className="btn" disabled={i < 0 || i >= lijst.length - 1} onClick={() => kies(lijst[i + 1].id)}>→</button>
        <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={alleenOpen} onChange={(e) => setAlleenOpen(e.target.checked)} />Alleen nog na te kijken</label>
      </div>
      <Bewerk key={gekozen.id} prep={gekozen} />
    </div>
  )
}

function Bewerk({ prep }: { prep: Preparaat }) {
  const [p, setP] = useState<Preparaat>(() => structuredClone(prep))
  const [masker, setMasker] = useState(false)
  const [nieuw, setNieuw] = useState<Punt | null>(null)
  const [sleep, setSleep] = useState<number | null>(null)
  const [start, setStart] = useState<Punt | null>(null)
  const [nu, setNu] = useState<Punt | null>(null)
  const [zoek, setZoek] = useState('')
  const [melding, setMelding] = useState('')
  const vak = useRef<HTMLDivElement>(null)

  const rel = (e: React.PointerEvent): Punt => {
    const r = vak.current!.getBoundingClientRect()
    const binnen = (n: number) => ronden(Math.min(1, Math.max(0, n)))
    return { x: binnen((e.clientX - r.left) / r.width), y: binnen((e.clientY - r.top) / r.height) }
  }
  const rechthoek = (a: Punt, b: Punt) => ({ x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: ronden(Math.abs(a.x - b.x)), h: ronden(Math.abs(a.y - b.y)) })
  const stijl = (m: { x: number; y: number; w: number; h: number }) => ({ left: `${m.x * 100}%`, top: `${m.y * 100}%`, width: `${m.w * 100}%`, height: `${m.h * 100}%` })
  const bewaar = async () => {
    try {
      const r = await fetch('/api/save-preparaat', { method: 'POST', body: JSON.stringify({ preparaat: p }) })
      const j = await r.json()
      setMelding(j.ok ? 'Opgeslagen in data/preparaten.json ✓' : `Fout: ${j.error}`)
    } catch (e) {
      setMelding(`Fout: ${String(e)}`)
    }
  }
  const kandidaten = STRUCTUREN.filter((s) => s.naam.toLowerCase().includes(zoek.toLowerCase())).slice(0, 80)

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <button className={`btn ${masker ? '' : 'btn-primary'}`} onClick={() => setMasker(false)}>Punten</button>
        <button className={`btn ${masker ? 'btn-primary' : ''}`} onClick={() => setMasker(true)}>Maskers</button>
      </div>
      <p className="text-sm text-slate-500">{p.bron}{p.kleuring ? ` · ${p.kleuring}` : ''}</p>
      <div
        ref={vak}
        className="relative inline-block max-w-full cursor-crosshair touch-none select-none"
        onPointerDown={(e) => {
          if (!masker) return
          e.currentTarget.setPointerCapture(e.pointerId)
          setStart(rel(e))
          setNu(rel(e))
        }}
        onPointerMove={(e) => {
          if (sleep != null) {
            const q = rel(e)
            setP((v) => ({ ...v, structuren: v.structuren.map((s, k) => (k === sleep ? { ...s, ...q } : s)) }))
          } else if (start) setNu(rel(e))
        }}
        onPointerUp={(e) => {
          if (sleep != null) return setSleep(null)
          if (!masker) return setNieuw(rel(e))
          if (start) {
            const m = rechthoek(start, rel(e))
            if (m.w > 0.01 && m.h > 0.01) setP((v) => ({ ...v, maskers: [...(v.maskers ?? []), m] }))
            setStart(null)
            setNu(null)
          }
        }}
      >
        <img src={`${import.meta.env.BASE_URL}figs-histo/${p.bestand}`} alt="Preparaat" draggable={false} className="block max-h-[75vh] max-w-full rounded bg-white" />
        {p.maskers?.map((m, k) => <span key={k} className="absolute border border-dashed border-rose-500 bg-slate-300/70 text-xs text-black" style={stijl(m)}>{k + 1}</span>)}
        {start && nu && <span className="absolute border border-dashed border-sky-500 bg-sky-300/40" style={stijl(rechthoek(start, nu))} />}
        {p.structuren.map((s, k) => (
          <span
            key={k}
            className="absolute flex h-5 w-5 -translate-x-1/2 -translate-y-1/2 cursor-move items-center justify-center rounded-full border-2 border-white bg-rose-600 text-[10px] font-bold text-white shadow"
            style={{ left: `${s.x * 100}%`, top: `${s.y * 100}%` }}
            title={STRUCTUUR.get(s.id)?.naam}
            onPointerDown={(e) => {
              e.stopPropagation()
              vak.current!.setPointerCapture(e.pointerId)
              setSleep(k)
            }}
          >{k + 1}</span>
        ))}
        {nieuw && <span className="absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 animate-pulse rounded-full border-2 border-white bg-sky-500" style={{ left: `${nieuw.x * 100}%`, top: `${nieuw.y * 100}%` }} />}
      </div>

      {nieuw && (
        <div className="card space-y-2 text-sm">
          <p className="font-semibold">Welke structuur staat hier?</p>
          <input autoFocus className="input" placeholder="Zoek structuur…" value={zoek} onChange={(e) => setZoek(e.target.value)} />
          <ul className="max-h-52 overflow-auto">
            {kandidaten.map((s) => (
              <li key={s.id}>
                <button
                  className="w-full rounded px-2 py-1 text-left hover:bg-slate-100 dark:hover:bg-slate-700"
                  onClick={() => {
                    setP((v) => ({ ...v, structuren: [...v.structuren, { id: s.id, ...nieuw }] }))
                    setNieuw(null)
                    setZoek('')
                  }}
                >{s.naam}</button>
              </li>
            ))}
          </ul>
          <button className="btn" onClick={() => setNieuw(null)}>Annuleer</button>
        </div>
      )}

      <div className="card space-y-1 text-sm">
        <p className="font-semibold">Punten ({p.structuren.length})</p>
        {p.structuren.map((s, k) => (
          <p key={k} className="flex justify-between gap-2">
            <span>{k + 1}. {STRUCTUUR.get(s.id)?.naam ?? s.id}</span>
            <button className="text-rose-600" aria-label={`Punt ${k + 1} verwijderen`} onClick={() => setP((v) => ({ ...v, structuren: v.structuren.filter((_, n) => n !== k) }))}>✕</button>
          </p>
        ))}
        <p className="pt-2 font-semibold">Maskers ({p.maskers?.length ?? 0})</p>
        {p.maskers?.map((m, k) => (
          <p key={k} className="flex justify-between gap-2">
            <span>{k + 1}. {Math.round(m.w * 100)}×{Math.round(m.h * 100)} %</span>
            <button className="text-rose-600" aria-label={`Masker ${k + 1} verwijderen`} onClick={() => setP((v) => ({ ...v, maskers: v.maskers?.filter((_, n) => n !== k) }))}>✕</button>
          </p>
        ))}
      </div>
      {p.teControleren && (
        <p className="card !p-3 text-sm"><Icoon naam="TriangleAlert" size={16} className="inline-block align-[-0.15em]" /> {p.teControleren} <button className="underline" onClick={() => setP((v) => ({ ...v, teControleren: undefined }))}>Opgelost</button></p>
      )}
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!p.labelsGeschat} onChange={(e) => setP((v) => ({ ...v, labelsGeschat: e.target.checked ? undefined : true }))} />Posities nagekeken</label>
      <button className="btn btn-primary" onClick={bewaar}>Opslaan</button>
      {melding && <p className="text-sm">{melding}</p>}
    </div>
  )
}
