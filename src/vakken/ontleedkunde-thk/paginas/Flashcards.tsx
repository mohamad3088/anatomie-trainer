// Flashcards: osteologie (Visible Body-screenshots, "welke structuur is aangeduid?") en myologie deel 1–12 (vraag/antwoord
// met beelden). FSRS per kaart (ok:fc:*): eerst vervallen kaarten, dan nieuwe. Vervallen kaarten komen ook in de sessie.
import { useEffect, useMemo, useState } from 'react'
import { State } from 'ts-fsrs'
import { StopKnop } from '../../../components/Oefen'
import { PaginaTitel, SessieKader, SessieKlaar, StapKop } from '../../../components/Pagina'
import { db, type KaartRec } from '../../../lib/db'
import { shuffle } from '../../../lib/questions'
import { logVan, nieuweKaart, pasToe } from '../../../lib/srs'
import { useApp } from '../../../state'
import { DECK_LABEL, FLASHCARDS, SPEC_BY, type Flashcard } from '../kaarten'

const URL = (pad: string) => `${import.meta.env.BASE_URL}${pad}`
const DECKS = Object.keys(DECK_LABEL)
const KNOPPEN: [1 | 2 | 3 | 4, string, string][] = [[1, 'Opnieuw', 'bg-rose-600'], [2, 'Moeilijk', 'bg-amber-600'], [3, 'Goed', 'bg-emerald-600'], [4, 'Makkelijk', 'bg-sky-600']]

function Kaart({ f, onKlaar }: { f: Flashcard; onKlaar: (r: 1 | 2 | 3 | 4, ms: number) => void }) {
  const [open, setOpen] = useState(false)
  const [start] = useState(() => Date.now())
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return
      if (!open && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); setOpen(true) }
      else if (open && ['1', '2', '3', '4'].includes(e.key)) onKlaar(Number(e.key) as 1 | 2 | 3 | 4, Date.now() - start)
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open, onKlaar, start])
  return (
    <div className="space-y-3">
      <p className="text-xs uppercase tracking-wide text-slate-500">{[...new Set([DECK_LABEL[f.deck], f.groep, f.onder])].join(' · ')}</p>
      <p className="text-lg font-semibold">{f.vraag}</p>
      {f.beeldVraag && <img src={URL(f.beeldVraag)} alt="" className="mx-auto max-h-[60vh] max-w-full rounded-lg bg-white" />}
      {!open ? (
        <button className="btn btn-primary w-full" onClick={() => setOpen(true)}>Toon antwoord <span className="text-xs opacity-70">(spatie)</span></button>
      ) : (
        <div className="space-y-3">
          <div className="rounded-xl bg-emerald-50 p-3 dark:bg-emerald-900/20">
            <p className="whitespace-pre-line font-semibold">{f.antwoord}</p>
            {f.extra.map((x, i) => <p key={i} className="mt-1 whitespace-pre-line text-sm text-slate-600 dark:text-slate-400">{x}</p>)}
            {!f.inCursus && <p className="mt-1 text-xs text-amber-700 dark:text-amber-300">{f.deck === 'osteologie' ? 'Deze structuur staat niet in de cursus.' : 'Niet uitgelegd in de les.'}</p>}
          </div>
          {f.beeldAntwoord.map((b) => <img key={b} src={URL(b)} alt="" loading="lazy" className="mx-auto max-h-[60vh] max-w-full rounded-lg bg-white" />)}
          <p className="text-xs text-slate-500">Bron: {f.bron}</p>
          <div className="grid grid-cols-4 gap-2">
            {KNOPPEN.map(([r, l, kl]) => <button key={r} className={`rounded-xl px-2 py-2 text-sm font-semibold text-white ${kl}`} onClick={() => onKlaar(r, Date.now() - start)}>{l}<span className="block text-[10px] opacity-75">{r}</span></button>)}
          </div>
        </div>
      )}
    </div>
  )
}

export default function ThkFlashcards() {
  const { inst } = useApp()
  const [recs, setRecs] = useState<Map<string, KaartRec> | null>(null)
  const [deck, setDeck] = useState('osteologie')
  const [groep, setGroep] = useState('')
  const [alleenCursus, setAlleenCursus] = useState(true)
  const [nieuw, setNieuw] = useState(20)
  const [rij, setRij] = useState<Flashcard[] | null>(null)
  const [i, setI] = useState(0)
  const [stand, setStand] = useState({ juist: 0, fout: 0 })
  const [versie, setVersie] = useState(0)
  useEffect(() => {
    void db.kaarten.where('id').startsWith('ok:fc:').toArray().then((k) => setRecs(new Map(k.map((x) => [x.id, x]))))
  }, [versie])
  const groepen = useMemo(() => [...new Set(FLASHCARDS.filter((f) => f.deck === deck).map((f) => f.groep))], [deck])
  if (!recs) return <p>Laden…</p>
  const nu = Date.now()
  const binnen = FLASHCARDS.filter((f) => (!deck || f.deck === deck) && (!groep || f.groep === groep) && (!alleenCursus || f.inCursus))
  const rec = (f: Flashcard) => recs.get(`ok:fc:${f.id}`)
  const vervallen = binnen.filter((f) => { const r = rec(f); return r && r.state !== State.New && r.due.getTime() <= nu })
  const nieuwe = binnen.filter((f) => !rec(f))

  if (rij) {
    const f = rij[i]
    const stop = () => { setRij(null); setI(0); setStand({ juist: 0, fout: 0 }); setVersie((v) => v + 1) }
    if (!f) return <div className="card space-y-3 text-center"><SessieKlaar res={{ totaal: stand.juist + stand.fout, ...stand, ms: 0 }} titel="Flashcards klaar" /><button className="btn btn-primary" onClick={stop}>Terug</button></div>
    const klaar = async (r: 1 | 2 | 3 | 4, ms: number) => {
      const spec = SPEC_BY.get(`ok:fc:${f.id}`)!
      const d = new Date()
      const oud = (await db.kaarten.get(spec.id)) ?? nieuweKaart(spec, d)
      await db.kaarten.put(pasToe(oud, r, d, inst.retentie).rec)
      await db.logs.add(logVan(spec, r, r === 1 ? 0 : 1, ms, 'oefenen', d))
      setStand((s) => (r === 1 ? { ...s, fout: s.fout + 1 } : { ...s, juist: s.juist + 1 }))
      // "Opnieuw" komt later in dezelfde reeks terug
      if (r === 1) setRij((x) => (x ? [...x, f] : x))
      setI((x) => x + 1)
      window.scrollTo(0, 0)
    }
    return (
      <div className="space-y-3">
        <StopKnop onClick={stop} />
        <SessieKader positie={i + 1} totaal={rij.length} stand={stand}><Kaart key={`${f.id}-${i}`} f={f} onKlaar={(r, ms) => void klaar(r, ms)} /></SessieKader>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <PaginaTitel>Flashcards</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">De osteologiekaarten tonen een Visible Body-beeld met een aangeduide structuur; de myologiekaarten vragen naar origo, insertie, functie, innervatie en herkenning. Beoordeel jezelf: de planning past zich aan (FSRS).</p>
      <StapKop nr={1} titel="Kies een reeks" />
      <div className="flex flex-wrap gap-2">
        {DECKS.map((d) => <button key={d} className={`btn ${deck === d ? 'btn-primary' : ''}`} aria-pressed={deck === d} onClick={() => { setDeck(d); setGroep(''); setAlleenCursus(d === 'osteologie') }}>{DECK_LABEL[d]} ({FLASHCARDS.filter((f) => f.deck === d).length})</button>)}
      </div>
      <StapKop nr={2} titel="Verfijn" onder="mag je overslaan" />
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="text-sm">{deck === 'osteologie' ? 'Regio' : 'Onderwerp'}<select className="input mt-1" value={groep} onChange={(e) => setGroep(e.target.value)}><option value="">Alle</option>{groepen.map((g) => <option key={g} value={g}>{g}</option>)}</select></label>
        <label className="text-sm">Nieuwe kaarten in deze reeks<input type="number" min={0} max={200} className="input mt-1" value={nieuw} onChange={(e) => setNieuw(Number(e.target.value) || 0)} /></label>
        {FLASHCARDS.some((f) => f.deck === deck && !f.inCursus) && <label className="flex items-center gap-2 self-end text-sm"><input type="checkbox" checked={alleenCursus} onChange={(e) => setAlleenCursus(e.target.checked)} /> {deck === 'osteologie' ? 'Alleen structuren uit de cursus' : 'Alleen wat in de les uitgelegd is'}</label>}
      </div>
      <div className="card flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm"><b>{vervallen.length}</b> te herhalen · <b>{nieuwe.length}</b> nieuw · {binnen.length} in totaal</p>
        <button className="btn btn-primary" disabled={!vervallen.length && !nieuwe.length} onClick={() => { setRij([...shuffle(vervallen), ...shuffle(nieuwe).slice(0, nieuw)]); window.scrollTo(0, 0) }}>Start</button>
      </div>
    </div>
  )
}
