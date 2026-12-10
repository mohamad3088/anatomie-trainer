import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import FiguurView from '../../../components/FiguurView'
import { STRUCTUUR_TYPES } from '../../../content/schema'
import { shuffle } from '../../../lib/questions'
import { useApp } from '../../../state'
import { bouwFlashcards, flashDelen, flashVraagDelen, isDue, labelFiguren, samenvattingFiguren, useFlashBoek, type Flash } from '../flashcards'
import Tekst from '../ui/Tekst'

type Modus = 'due' | 'nieuw' | 'alles'

function Foto({ ctx, kaart, antwoord }: { ctx: ReturnType<typeof useApp>['ctx']; kaart: Flash; antwoord: boolean }) {
  const s = ctx.byId.get(kaart.structuurId)!
  const l = labelFiguren(ctx, s)[0]
  if (!l) return null
  return (
    <div className="space-y-1 text-center">
      <FiguurView figuur={{ id: l.fig.id, bestand: l.fig.bestand, titel: l.fig.titel, maskers: l.fig.maskers, marker: { x: l.x, y: l.y } }} zonderMaskers={antwoord} />
      <p className="text-xs text-slate-500">{l.fig.titel} — {l.fig.bron}{l.fig.labelsGeschat ? ' (plaats van de stip bij benadering)' : ''}</p>
    </div>
  )
}

function Kaart({ kaart, omgedraaid, draai }: { kaart: Flash; omgedraaid: boolean; draai: () => void }) {
  const { ctx } = useApp()
  const s = ctx.byId.get(kaart.structuurId)!
  const voor = kaart.richting === 'voor'
  const foto = kaart.richting === 'foto'
  const delen = flashDelen(s)
  const vraag = flashVraagDelen(s)
  const sam = samenvattingFiguren(s)
  const heeftLabelFoto = labelFiguren(ctx, s).length > 0
  return (
    <div className="card space-y-3">
      <p className="text-xs text-slate-500">{kaart.hoofdstuk} · {s.type} · bron {s.bron}</p>
      {voor ? (
        <div className="text-center">
          <p className="text-2xl font-bold">{s.naam}</p>
          {s.nederlands && <p className="text-slate-500">({s.nederlands})</p>}
          {!omgedraaid && <p className="mt-2 text-sm text-slate-500">Wat weet je erover? Denk eerst na.</p>}
        </div>
      ) : foto ? (
        <div className="space-y-2">
          <p className="font-semibold">Welke structuur is aangeduid met de rode stip?</p>
          {!omgedraaid && <Foto ctx={ctx} kaart={kaart} antwoord={false} />}
        </div>
      ) : (
        <div className="space-y-2">
          <p className="font-semibold">Welke structuur is dit?</p>
          {vraag.map((d) => (
            <p key={d.label} className="text-sm"><span className="font-semibold text-teal-700 dark:text-teal-400">{d.label}: </span>{d.tekst}</p>
          ))}
        </div>
      )}
      {!omgedraaid ? (
        <button className="btn btn-primary w-full !py-3" onClick={draai}>Toon antwoord (spatie)</button>
      ) : (
        <div className="space-y-3 border-t border-slate-200 pt-3 dark:border-slate-700">
          {!voor && <p className="text-center text-2xl font-bold">{s.naam}{s.nederlands && <span className="block text-base font-normal text-slate-500">({s.nederlands})</span>}</p>}
          {(foto || heeftLabelFoto) && <Foto ctx={ctx} kaart={kaart} antwoord />}
          {delen.map((d, i) => (
            <p key={i} className={`text-sm ${d.label === 'Let op' ? 'rounded bg-amber-50 px-2 py-1 dark:bg-amber-950/40' : ''}`}>
              <span className="font-semibold text-teal-700 dark:text-teal-400">{d.label}: </span><Tekst tekst={d.tekst} />
            </p>
          ))}
          {sam.map((f) => (
            <figure key={f.bestand} className="text-center">
              <img src={`${import.meta.env.BASE_URL}figs-anatomie/${f.bestand}`} alt={f.bijschrift} loading="lazy" className="mx-auto max-h-[60vh] max-w-full rounded-lg bg-white" />
              <figcaption className="mt-1 text-xs text-slate-500"><Tekst tekst={f.bijschrift} /> · {f.bron.replace(/^Bron:\s*/, '')}</figcaption>
            </figure>
          ))}
          {s.teControleren && <p className="text-xs text-amber-600">Nog na te kijken in de bron.</p>}
        </div>
      )}
    </div>
  )
}

export default function Flashcards() {
  const { ctx } = useApp()
  const alle = useMemo(() => bouwFlashcards(ctx), [ctx])
  const [boek, zet, klaar] = useFlashBoek()
  const [hoofdstuk, setHoofdstuk] = useState('')
  const [type, setType] = useState('')
  const [richting, setRichting] = useState<'' | 'voor' | 'terug' | 'foto'>('')
  const [gekozen, setModus] = useState<Modus | null>(null)
  const [aantal, setAantal] = useState(20)
  const [rij, setRij] = useState<Flash[] | null>(null)
  const [i, setI] = useState(0)
  const [omgedraaid, setOmgedraaid] = useState(false)
  const [score, setScore] = useState({ 1: 0, 2: 0, 3: 0 })

  const pool = useMemo(() => alle.filter((k) => (!hoofdstuk || k.hoofdstuk === hoofdstuk) && (!type || k.type === type) && (!richting || k.richting === richting)), [alle, hoofdstuk, type, richting])
  const due0 = pool.filter((k) => boek[k.id] && isDue(boek[k.id])).length
  // standaard: wat te herhalen is, anders nieuwe kaarten
  const modus: Modus = gekozen ?? (due0 > 0 ? 'due' : 'nieuw')
  const teDoen = useMemo(() => pool.filter((k) => (modus === 'alles' ? true : modus === 'nieuw' ? !boek[k.id] : !!boek[k.id] && isDue(boek[k.id]))), [pool, boek, modus])
  const nieuw = pool.filter((k) => !boek[k.id]).length
  const due = pool.filter((k) => boek[k.id] && isDue(boek[k.id])).length

  const start = () => {
    // te herhalen eerst, daarna nieuwe; binnen elke groep gemengd
    setRij(shuffle(teDoen).slice(0, aantal))
    setI(0); setOmgedraaid(false); setScore({ 1: 0, 2: 0, 3: 0 })
    window.scrollTo(0, 0)
  }
  const kaart = rij?.[i]
  const beoordeel = (o: 1 | 2 | 3) => {
    if (!kaart || !rij) return
    zet(kaart.id, o)
    setScore((s) => ({ ...s, [o]: s[o] + 1 }))
    if (o === 1) setRij([...rij, kaart]) // niet geweten: komt later in deze reeks terug
    setI(i + 1); setOmgedraaid(false)
  }

  useEffect(() => {
    if (!kaart) return
    const toets = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT' || (e.target as HTMLElement)?.tagName === 'SELECT') return
      if (!omgedraaid && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); setOmgedraaid(true) }
      else if (omgedraaid && ['1', '2', '3'].includes(e.key)) beoordeel(Number(e.key) as 1 | 2 | 3)
    }
    window.addEventListener('keydown', toets)
    return () => window.removeEventListener('keydown', toets)
  })

  if (!klaar) return <p>Laden…</p>

  if (rij && kaart)
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <button className="btn !py-1" onClick={() => setRij(null)}>← Stoppen</button>
          <span className="text-slate-500">{i + 1} / {rij.length}</span>
        </div>
        <Kaart key={kaart.id + i} kaart={kaart} omgedraaid={omgedraaid} draai={() => setOmgedraaid(true)} />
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
      <h1 className="text-2xl font-bold">Flashcards</h1>
      {rij && (
        <div className="card text-center">
          <p className="font-semibold">Reeks klaar 🎉</p>
          <p className="text-sm text-slate-600 dark:text-slate-400">{score[3]} wist je · {score[2]} bijna · {score[1]} niet</p>
        </div>
      )}
      <p className="text-sm text-slate-600 dark:text-slate-400">
        Kaarten met de naam van een structuur op de voorkant en alles wat je moet weten (origo, insertie, innervatie, functie, klinisch, etymologie, let op) op de achterkant, of omgekeerd: uit de kenmerken of uit een foto de structuur herkennen. Waar een foto of tekening uit de samenvatting of de atlas bij past, staat die op de achterkant. Deze herhaling staat los van de dagelijkse sessie.
      </p>
      <div className="grid grid-cols-2 gap-3">
        {keuze('Hoofdstuk', hoofdstuk, setHoofdstuk, [['', 'Alle'], ...ctx.hoofdstukken.map((h) => [h.hoofdstuk, `${h.hoofdstuk} ${h.titel}`] as [string, string])])}
        {keuze('Soort structuur', type, setType, [['', 'Alle'], ...STRUCTUUR_TYPES.map((t) => [t, t] as [string, string])])}
        {keuze('Richting', richting, (v) => setRichting(v as typeof richting), [['', 'Alle'], ['voor', 'Naam → kenmerken'], ['terug', 'Kenmerken → naam'], ['foto', 'Foto → naam']])}
        {keuze('Welke kaarten', modus, (v) => setModus(v as Modus), [['due', `Te herhalen (${due})`], ['nieuw', `Nieuwe (${nieuw})`], ['alles', `Alles (${pool.length})`]])}
      </div>
      <label className="block w-40 text-sm">Aantal kaarten<input type="number" min={1} max={300} className="input mt-1" value={aantal} onChange={(e) => setAantal(Math.max(1, Number(e.target.value) || 20))} /></label>
      <button className="btn btn-primary !px-8 !py-3" disabled={!teDoen.length} onClick={start}>Start ({Math.min(aantal, teDoen.length)} kaarten)</button>
      {!teDoen.length && <p className="text-sm text-slate-500">Geen kaarten in deze selectie. Kies "Nieuwe" of "Alles".</p>}
      <p className="text-sm"><Link className="underline" to="/anatomie">Terug naar start</Link></p>
    </div>
  )
}
