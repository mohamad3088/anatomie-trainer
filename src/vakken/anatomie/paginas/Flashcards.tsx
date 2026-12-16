import { PaginaTitel } from '../../../components/Pagina'
import { StopKnop } from '../../../components/Oefen'
import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { shuffle } from '../../../lib/questions'
import { BUITEN_EXAMEN, clozeHtml, isDue, kaartId, laadAnki, metBasis, useBoek, type AnkiKaart, type IoKaart } from '../anki'

type Modus = 'due' | 'nieuw' | 'alles'

function Afbeelding({ k, antwoord, alles }: { k: IoKaart; antwoord: boolean; alles: boolean }) {
  return (
    <div className="relative inline-block max-w-full select-none overflow-hidden rounded-lg">
      <img src={`${import.meta.env.BASE_URL}figs-anki/${k.img}`} alt={k.kop.replace(/<[^>]+>/g, ' ')} draggable={false} className="block h-auto max-h-[75vh] w-auto max-w-full bg-white" />
      <svg viewBox={`0 0 ${k.w} ${k.hh}`} preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full">
        {k.lab?.r.map((r, i) => <rect key={`lr${i}`} x={r[0]} y={r[1]} width={r[2]} height={r[3]} fill="#fff" />)}
        {k.lab?.t.map((t, i) => <text key={`lt${i}`} x={t[0]} y={t[1]} fontSize={t[2]} fontFamily="Arial, Helvetica, sans-serif" textAnchor="middle" fontWeight={t[5] ? 'bold' : 'normal'} transform={t[4] || undefined} fill="#000">{t[3]}</text>)}
        {!alles &&
          k.v.map((r, i) => {
            const actief = k.a.includes(i)
            if (actief && antwoord) return null
            return <rect key={i} x={r[0]} y={r[1]} width={r[2]} height={r[3]} transform={r.length > 4 ? `rotate(${r[4]} ${r[5]} ${r[6]})` : undefined} fill={actief ? '#ff7e7e' : '#000'} stroke="#2d2d2d" strokeWidth={1} />
          })}
      </svg>
    </div>
  )
}

const Html = ({ html }: { html: string }) => <div className="anki-html break-words text-left [&_.cl-antw]:font-bold [&_.cl-antw]:text-blue-600 [&_.cl-leeg]:font-bold [&_.cl-leeg]:text-blue-600 dark:[&_.cl-antw]:text-sky-300 dark:[&_.cl-leeg]:text-sky-300 [&_img]:mx-auto [&_img]:my-2 [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-lg" dangerouslySetInnerHTML={{ __html: metBasis(html) }} />

function Kaart({ k, omgedraaid, draai }: { k: AnkiKaart; omgedraaid: boolean; draai: () => void }) {
  const [alles, setAlles] = useState(false)
  return (
    <div className="card space-y-3">
      <p className="text-xs text-slate-500">{k.h}{k.s ? ` · ${k.s}` : ''}</p>
      {k.t === 'io' ? (
        <div className="space-y-2 text-center">
          {k.kop && <div className="font-semibold"><Html html={k.kop} /></div>}
          <Afbeelding k={k} antwoord={omgedraaid} alles={alles} />
          {!omgedraaid && <p className="text-sm text-slate-500">Welke structuur zit onder de rode vlek?</p>}
        </div>
      ) : (
        <Html html={clozeHtml(k.tekst, omgedraaid)} />
      )}
      {!omgedraaid ? (
        <button className="btn btn-primary w-full !py-3" onClick={draai}>Toon antwoord (spatie)</button>
      ) : (
        <div className="space-y-2 border-t border-slate-200 pt-3 text-sm dark:border-slate-700">
          {k.t === 'io' && <button className="btn !py-1 text-xs" onClick={() => setAlles(!alles)}>{alles ? 'Maskers terugzetten' : 'Alle maskers weg'}</button>}
          {k.extra?.map((e, i) => <Html key={i} html={e} />)}
        </div>
      )}
    </div>
  )
}

/** deel 1 = examenstof Anatomie I, deel 2 = de ledematen (Anatomie II). */
export default function Flashcards({ deel }: { deel: 1 | 2 }) {
  const [alle, setAlle] = useState<AnkiKaart[] | null>(null)
  const [boek, zet, klaar] = useBoek()
  const [hoofdstuk, setHoofdstuk] = useState('')
  const [soort, setSoort] = useState('')
  const [vorm, setVorm] = useState('')
  const [gekozen, setModus] = useState<Modus | null>(null)
  const [aantal, setAantal] = useState(20)
  const [rij, setRij] = useState<AnkiKaart[] | null>(null)
  const [i, setI] = useState(0)
  const [omgedraaid, setOmgedraaid] = useState(false)
  const [score, setScore] = useState({ 1: 0, 2: 0, 3: 0 })
  const [params] = useSearchParams()
  useEffect(() => { void laadAnki().then(setAlle) }, [])
  // ?kaart=<id> opent die ene kaart (handig om een kaart terug te vinden of door te sturen)
  useEffect(() => {
    const id = params.get('kaart')
    const k = id && alle?.find((x) => String(x.i) === id)
    if (k) { setRij([k]); setI(0); setOmgedraaid(false) }
  }, [alle, params])

  const vanDeel = useMemo(() => (alle ?? []).filter((k) => BUITEN_EXAMEN.test(k.h) === (deel === 2)), [alle, deel])
  const hoofdstukken = useMemo(() => [...new Set(vanDeel.map((k) => k.h))].sort((a, b) => a.localeCompare(b)), [vanDeel])
  const soorten = useMemo(() => [...new Set(vanDeel.map((k) => k.s).filter(Boolean))].sort(), [vanDeel])
  const pool = useMemo(
    () => vanDeel.filter((k) => (!hoofdstuk || k.h === hoofdstuk) && (!soort || k.s === soort) && (!vorm || k.t === vorm)),
    [vanDeel, hoofdstuk, soort, vorm],
  )
  const due = pool.filter((k) => boek[kaartId(k)] && isDue(boek[kaartId(k)])).length
  const nieuw = pool.filter((k) => !boek[kaartId(k)]).length
  const modus: Modus = gekozen ?? (due > 0 ? 'due' : 'nieuw')
  const teDoen = useMemo(() => pool.filter((k) => { const s = boek[kaartId(k)]; return modus === 'alles' ? true : modus === 'nieuw' ? !s : !!s && isDue(s) }), [pool, boek, modus])

  const start = () => {
    setRij(shuffle(teDoen).slice(0, aantal))
    setI(0); setOmgedraaid(false); setScore({ 1: 0, 2: 0, 3: 0 })
    window.scrollTo(0, 0)
  }
  const kaart = rij?.[i]
  const beoordeel = (o: 1 | 2 | 3) => {
    if (!kaart || !rij) return
    zet(kaartId(kaart), o)
    setScore((s) => ({ ...s, [o]: s[o] + 1 }))
    if (o === 1) setRij([...rij, kaart]) // niet geweten: komt later in deze reeks terug
    setI(i + 1); setOmgedraaid(false)
  }

  useEffect(() => {
    if (!kaart) return
    const toets = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return
      if (!omgedraaid && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); setOmgedraaid(true) }
      else if (omgedraaid && ['1', '2', '3'].includes(e.key)) beoordeel(Number(e.key) as 1 | 2 | 3)
    }
    window.addEventListener('keydown', toets)
    return () => window.removeEventListener('keydown', toets)
  })

  if (!klaar || !alle) return <p>Laden…</p>

  if (rij && kaart)
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <StopKnop onClick={() => setRij(null)} />
          <span className="text-slate-500">{i + 1} / {rij.length}</span>
        </div>
        <Kaart key={kaartId(kaart) + i} k={kaart} omgedraaid={omgedraaid} draai={() => setOmgedraaid(true)} />
        {omgedraaid && (
          <div className="grid grid-cols-3 gap-2">
            <button className="btn !border-rose-400 !py-3" onClick={() => beoordeel(1)}>Niet (1)</button>
            <button className="btn !border-amber-400 !py-3" onClick={() => beoordeel(2)}>Bijna (2)</button>
            <button className="btn btn-primary !py-3" onClick={() => beoordeel(3)}>Wist ik (3)</button>
          </div>
        )}
      </div>
    )

  const keuze = (label: string, waarde: string, zetWaarde: (v: string) => void, opties: [string, string][]) => (
    <label className="text-sm">{label}
      <select className="input mt-1" value={waarde} onChange={(e) => zetWaarde(e.target.value)}>
        {opties.map(([w, n]) => <option key={w} value={w}>{n}</option>)}
      </select>
    </label>
  )

  return (
    <div className="space-y-4">
      <PaginaTitel>{deel === 2 ? 'Anatomie II · Flashcards' : 'Flashcards'}</PaginaTitel>
      {rij && (
        <div className="card text-center">
          <p className="font-semibold">Reeks klaar</p>
          <p className="text-sm text-slate-600 dark:text-slate-400">{score[3]} wist je · {score[2]} bijna · {score[1]} niet</p>
        </div>
      )}
      <p className="text-sm text-slate-600 dark:text-slate-400">
        De kaarten uit de Anki-deck “Anatomie ARMIK drive”: afbeeldingen waarop je de afgedekte structuur moet raden, en tekstkaarten met invulgaten. Deze herhaling staat los van de dagelijkse sessie. {deel === 2 ? 'Hier staan de kaarten over de bovenste en onderste ledematen.' : <>De zenuwen van de rug (Hoofdstuk “De rug”, Soort “Zenuwen”) zijn gemaakt uit de slides van Prof. Moke, in dezelfde stijl. De kaarten over de ledematen staan bij <Link className="underline" to="/anatomie2">Anatomie II</Link>.</>}
      </p>
      <div className="grid grid-cols-2 gap-3">
        {keuze('Hoofdstuk', hoofdstuk, setHoofdstuk, [['', `Alle hoofdstukken (${vanDeel.length} kaarten)`], ...hoofdstukken.map((h) => [h, h.replace(BUITEN_EXAMEN, '').trim()] as [string, string])])}
        {keuze('Soort', soort, setSoort, [['', 'Alle'], ...soorten.map((s) => [s, s] as [string, string])])}
        {keuze('Type kaart', vorm, setVorm, [['', 'Alle'], ['io', 'Afbeelding (masker)'], ['cl', 'Tekst (invullen)']])}
        {keuze('Welke kaarten', modus, (v) => setModus(v as Modus), [['due', `Te herhalen (${due})`], ['nieuw', `Nieuwe (${nieuw})`], ['alles', `Alles (${pool.length})`]])}
      </div>
      <label className="block w-40 text-sm">Aantal kaarten<input type="number" min={1} max={500} className="input mt-1" value={aantal} onChange={(e) => setAantal(Math.max(1, Number(e.target.value) || 20))} /></label>
      <button className="btn btn-primary !px-8 !py-3" disabled={!teDoen.length} onClick={start}>Start ({Math.min(aantal, teDoen.length)} kaarten)</button>
      {!teDoen.length && <p className="text-sm text-slate-500">Geen kaarten in deze selectie. Kies “Nieuwe” of “Alles”.</p>}
      <p className="text-sm"><Link className="underline" to={deel === 2 ? '/' : '/anatomie'}>Terug naar start</Link></p>
    </div>
  )
}
