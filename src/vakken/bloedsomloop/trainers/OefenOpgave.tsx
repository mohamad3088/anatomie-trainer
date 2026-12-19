// Gedeelde oefencomponent van de trainers. `OpgaveKaart` toont één opgave (meerkeuze, getal met marge, aanklikken,
// volgorde, meerstappen) met feedback; `OefenOpgave` kiest een generator en moeilijkheid en maakt nieuwe opgaven.
// De trainer tekent zijn beeld zelf via `tekenBeeld`; bij aanklikvragen krijgt de tekening `kies(id)` mee.
import { useId, useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import { sectieTitel } from '../inhoud'
import { leesGetal, mulberry32, nl } from './basis'
import { binnenMarge, MOEILIJKHEDEN, type Antwoord, type Beeld, type Generator, type Moeilijkheid, type Opgave, type Stap } from './types'

/** Wat de tekening van de trainer meekrijgt. `kies` bestaat alleen zolang een aanklikvraag open staat. */
export type BeeldCtx = {
  opgave: Opgave
  /** het deel waar dit beeld bij hoort (een stap of de opgave zelf) */
  deel: Stap | Opgave
  klaar: boolean
  gekozen?: string
  kies?: (id: string) => void
}
export type TekenBeeld = (beeld: Beeld, ctx: BeeldCtx) => ReactNode

/** Uitslag van één beantwoorde opgave (voor logboek en statistiek in fase 4). */
export type Uitslag = {
  opgave: Opgave; juist: boolean; punten: number; max: number; fouten: string[]
  /** het gegeven antwoord per deel (stappen, dan de slotvraag): optie-index, getal, doel-id of volgorde van id's */
  gegeven: Gegeven[]
}

export type Gegeven = number | string | string[]
type Beoordeling = { juist: boolean; fout?: string }

const deelvragen = (o: Opgave): (Stap | Opgave)[] => [...(o.stappen ?? []), o]
const puntenVan = (d: Stap | Opgave) => ('punten' in d && d.punten ? d.punten : 1)

function beoordeel(a: Antwoord, g: Gegeven): Beoordeling {
  switch (a.vorm) {
    case 'mc':
      return g === a.juist ? { juist: true } : { juist: false, fout: a.opties[g as number]?.fout }
    case 'getal': {
      const x = g as number
      if (binnenMarge(x, a)) return { juist: true }
      const f = a.fouten?.find((t) => binnenMarge(x, { juist: t.waarde, marge: a.marge, margeAbs: a.margeAbs }))
      return { juist: false, fout: f?.fout }
    }
    case 'aanklik':
      return g === a.juist ? { juist: true } : { juist: false, fout: a.doelen.find((d) => d.id === g)?.fout }
    case 'volgorde': {
      const v = g as string[]
      return { juist: v.length === a.juist.length && v.every((id, i) => id === a.juist[i]) }
    }
  }
}

const toonJuist = (a: Antwoord): string => {
  switch (a.vorm) {
    case 'mc': return a.opties[a.juist].tekst
    case 'getal': return `${nl(a.juist, a.decimalen ?? 2)}${a.eenheid ? ` ${a.eenheid}` : ''}`
    case 'aanklik': return a.doelen.find((d) => d.id === a.juist)?.label ?? a.juist
    case 'volgorde': return a.juist.map((id) => a.items.find((i) => i.id === id)?.tekst ?? id).join(' → ')
  }
}

function Alineas({ tekst, className }: { tekst: string; className?: string }) {
  return <div className={`space-y-2 ${className ?? ''}`}>{tekst.split(/\n\s*\n/).map((p, i) => <p key={i} className="whitespace-pre-line">{p}</p>)}</div>
}

function Feedback({ b, a, uitleg }: { b: Beoordeling; a: Antwoord; uitleg: string }) {
  return (
    <div className={`space-y-2 rounded-2xl border p-3 text-sm ${b.juist ? 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-500/30 dark:bg-emerald-500/5' : 'border-rose-200 bg-rose-50/60 dark:border-rose-500/30 dark:bg-rose-500/5'}`} role="status">
      <p className={`flex items-center gap-1.5 font-semibold ${b.juist ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'}`}>
        <Icoon naam={b.juist ? 'Check' : 'X'} size={16} />{b.juist ? 'Juist' : `Fout. Juist is: ${toonJuist(a)}`}
      </p>
      {!b.juist && b.fout && <p className="flex items-start gap-1.5 text-rose-900 dark:text-rose-100"><Icoon naam="TriangleAlert" size={16} className="mt-0.5 shrink-0" /><span><b>Typische fout:</b> {b.fout}</span></p>}
      <Alineas tekst={uitleg} className="text-slate-700 dark:text-slate-300" />
    </div>
  )
}

/** Invoer voor één (deel)vraag. */
function Invoer({ a, klaar, gegeven, onAntwoord, aanklikInBeeld }: { a: Antwoord; klaar: boolean; gegeven?: Gegeven; onAntwoord: (g: Gegeven) => void; aanklikInBeeld: boolean }) {
  const [tekst, setTekst] = useState('')
  const veld = useId()
  const [volgorde, setVolgorde] = useState<string[]>(() => (a.vorm === 'volgorde' ? a.items.map((i) => i.id) : []))

  if (a.vorm === 'mc') {
    return (
      <ul className="grid gap-2">
        {a.opties.map((o, i) => {
          const kleur = !klaar ? '' : i === a.juist ? '!border-emerald-500 bg-emerald-50 disabled:!opacity-100 dark:bg-emerald-900/20' : i === gegeven ? '!border-rose-500 bg-rose-50 disabled:!opacity-100 dark:bg-rose-900/20' : 'disabled:!opacity-60'
          return (
            <li key={i}>
              <button type="button" className={`btn w-full !justify-start text-left !font-medium ${kleur}`} disabled={klaar} onClick={() => onAntwoord(i)}>
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold dark:bg-slate-700">{String.fromCharCode(65 + i)}</span>
                <span className="min-w-0 flex-1 break-words">{o.tekst}</span>
              </button>
            </li>
          )
        })}
      </ul>
    )
  }
  if (a.vorm === 'getal') {
    const x = leesGetal(tekst)
    return (
      <form className="flex flex-wrap items-center gap-2" onSubmit={(e) => { e.preventDefault(); if (x !== null && !klaar) onAntwoord(x) }}>
        <label className="sr-only" htmlFor={veld}>Antwoord</label>
        <input id={veld} className="input !w-40" inputMode="decimal" autoComplete="off" value={tekst} disabled={klaar} onChange={(e) => setTekst(e.target.value)} placeholder="Antwoord" />
        {a.eenheid && <span className="text-sm font-medium text-slate-600 dark:text-slate-300">{a.eenheid}</span>}
        {!klaar && <button className="btn btn-primary" type="submit" disabled={x === null}>Controleer</button>}
        {tekst.trim() !== '' && x === null && <span className="w-full text-xs text-rose-600">Typ een getal (komma of punt).</span>}
      </form>
    )
  }
  if (a.vorm === 'aanklik') {
    if (aanklikInBeeld && !klaar) return <p className="text-sm text-slate-600 dark:text-slate-400">Klik of tik in de figuur.</p>
    return (
      <div className="flex flex-wrap gap-2">
        {a.doelen.map((d) => {
          const kleur = !klaar ? '' : d.id === a.juist ? '!border-emerald-500 bg-emerald-50 disabled:!opacity-100 dark:bg-emerald-900/20' : d.id === gegeven ? '!border-rose-500 bg-rose-50 disabled:!opacity-100 dark:bg-rose-900/20' : 'disabled:!opacity-60'
          return <button key={d.id} type="button" className={`btn ${kleur}`} disabled={klaar} onClick={() => onAntwoord(d.id)}>{d.label}</button>
        })}
      </div>
    )
  }
  const tekstVan = (id: string) => a.items.find((i) => i.id === id)?.tekst ?? id
  const schuif = (i: number, r: -1 | 1) => setVolgorde((v) => { const n = [...v]; [n[i], n[i + r]] = [n[i + r], n[i]]; return n })
  return (
    <div className="space-y-2">
      <ol className="space-y-1.5">
        {volgorde.map((id, i) => {
          const kleur = !klaar ? 'border-slate-200 dark:border-slate-700' : a.juist[i] === id ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' : 'border-rose-500 bg-rose-50 dark:bg-rose-900/20'
          return (
            <li key={id} className={`flex items-center gap-2 rounded-xl border px-2 py-1.5 text-sm ${kleur}`}>
              <span className="w-5 shrink-0 text-center font-bold text-slate-500">{i + 1}</span>
              <span className="min-w-0 flex-1 break-words">{tekstVan(id)}</span>
              {!klaar && <>
                <button type="button" className="btn !min-h-9 !px-2" aria-label="Omhoog" disabled={i === 0} onClick={() => schuif(i, -1)}><Icoon naam="ChevronUp" size={16} /></button>
                <button type="button" className="btn !min-h-9 !px-2" aria-label="Omlaag" disabled={i === volgorde.length - 1} onClick={() => schuif(i, 1)}><Icoon naam="ChevronDown" size={16} /></button>
              </>}
            </li>
          )
        })}
      </ol>
      {!klaar && <button type="button" className="btn btn-primary" onClick={() => onAntwoord(volgorde)}>Controleer</button>}
    </div>
  )
}

/**
 * Eén opgave met directe feedback. Meerstappen: de stappen komen één voor één, daarna de hoofdvraag.
 * Geef een andere `key` om een nieuwe opgave te tonen (de staat begint dan opnieuw).
 */
export function OpgaveKaart({ opgave, tekenBeeld, onKlaar }: { opgave: Opgave; tekenBeeld?: TekenBeeld; onKlaar?: (u: Uitslag) => void }) {
  const delen = deelvragen(opgave)
  const [antwoorden, setAntwoorden] = useState<{ g: Gegeven; b: Beoordeling }[]>([])

  const antwoord = (i: number, g: Gegeven) => {
    if (antwoorden.length !== i) return
    const b = beoordeel(delen[i], g)
    const nieuw = [...antwoorden, { g, b }]
    setAntwoorden(nieuw)
    if (nieuw.length === delen.length && onKlaar) {
      const max = delen.reduce((s, d) => s + puntenVan(d), 0)
      const punten = delen.reduce((s, d, k) => s + (nieuw[k].b.juist ? puntenVan(d) : 0), 0)
      onKlaar({ opgave, juist: punten === max, punten, max, fouten: nieuw.flatMap((x) => (x.b.fout ? [x.b.fout] : [])), gegeven: nieuw.map((x) => x.g) })
    }
  }

  /** Beeld van deel i (de hoofdvraag gebruikt opgave.beeld). Bij een open aanklikvraag krijgt de tekening `kies`. */
  const beeldVan = (i: number) => {
    const d = delen[i]
    if (!d.beeld || !tekenBeeld) return null
    const r = antwoorden[i]
    const open = !r && i === antwoorden.length && d.vorm === 'aanklik'
    const ctx: BeeldCtx = { opgave, deel: d, klaar: !!r, gekozen: typeof r?.g === 'string' ? r.g : undefined, kies: open ? (id) => antwoord(i, id) : undefined }
    return <div className="overflow-x-auto">{tekenBeeld(d.beeld, ctx)}</div>
  }

  const meer = delen.length > 1
  const klaar = antwoorden.length === delen.length
  const max = delen.reduce((s, d) => s + puntenVan(d), 0)
  const punten = delen.reduce((s, d, k) => s + (antwoorden[k]?.b.juist ? puntenVan(d) : 0), 0)
  return (
    <article className="card space-y-4">
      {meer && beeldVan(delen.length - 1)}
      {delen.slice(0, antwoorden.length + 1).map((d, i) => {
        const r = antwoorden[i]
        const hoofd = i === delen.length - 1
        return (
          <section key={i} className={`space-y-3 ${i > 0 ? 'border-t border-slate-200 pt-4 dark:border-slate-800' : ''}`}>
            {meer && <p className="kicker">{hoofd ? 'Slotvraag' : `Stap ${i + 1} van ${delen.length}`} · {puntenVan(d)} {puntenVan(d) === 1 ? 'punt' : 'punten'}</p>}
            <Alineas tekst={d.vraag} className="font-medium" />
            {(!meer || !hoofd) && beeldVan(i)}
            <Invoer a={d} klaar={!!r} gegeven={r?.g} onAntwoord={(g) => antwoord(i, g)} aanklikInBeeld={!!(d.beeld && tekenBeeld)} />
            {r && <Feedback b={r.b} a={d} uitleg={d.uitleg} />}
          </section>
        )
      })}
      {klaar && (
        <div className="flex flex-wrap items-center gap-3 text-sm">
          {meer && <span className="chip">{punten} van {max} punten</span>}
          <Link className="inline-flex items-center gap-1.5 underline" to={`/bloed/lezen/${opgave.sectie}`}><Icoon naam="BookOpen" size={16} />Lees na: {sectieTitel(opgave.sectie)}</Link>
        </div>
      )}
    </article>
  )
}

const nieuwZaad = () => Math.floor(Math.random() * 2 ** 31)

/**
 * Oefenen met de generatoren van een trainer: keuze van het onderdeel (of alles afwisselend), moeilijkheid,
 * één opgave met meteen feedback, knop "Nieuwe opgave". Zonder generatoren: melding dat de trainer in opbouw is.
 */
export function OefenOpgave({ generatoren, tekenBeeld, onKlaar, leeg }: { generatoren: Generator[]; tekenBeeld?: TekenBeeld; onKlaar?: (u: Uitslag) => void; leeg?: ReactNode }) {
  const [keuze, setKeuze] = useState<string>('alles')
  const [moeilijkheid, setMoeilijkheid] = useState<Moeilijkheid>(2)
  const [zaad, setZaad] = useState(nieuwZaad)
  const [klaar, setKlaar] = useState(false)

  const opgave = useMemo(() => {
    if (!generatoren.length) return null
    const rng = mulberry32(zaad)
    const gen = keuze === 'alles' ? generatoren[Math.floor(rng() * generatoren.length)] : generatoren.find((g) => g.naam === keuze) ?? generatoren[0]
    return gen.maak(rng, moeilijkheid)
  }, [generatoren, keuze, moeilijkheid, zaad])

  if (!opgave) {
    return (
      <section className="card space-y-2">
        <p className="flex items-center gap-2 font-semibold"><Icoon naam="Timer" size={18} />Nog in opbouw</p>
        {leeg ?? <p className="text-sm text-slate-600 dark:text-slate-400">De opgaven van deze trainer komen hier.</p>}
      </section>
    )
  }
  const nieuw = () => { setZaad(nieuwZaad()); setKlaar(false) }
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end gap-3">
        {generatoren.length > 1 && (
          <label className="block w-full min-w-0 text-sm sm:w-auto sm:max-w-xs sm:flex-1">Onderdeel
            <select className="input mt-1" value={keuze} onChange={(e) => { setKeuze(e.target.value); nieuw() }}>
              <option value="alles">Alles door elkaar</option>
              {generatoren.map((g) => <option key={g.naam} value={g.naam}>{g.titel}</option>)}
            </select>
          </label>
        )}
        <div role="radiogroup" aria-label="Moeilijkheid" className="flex gap-1">
          {MOEILIJKHEDEN.map((m) => (
            <button key={m.waarde} type="button" role="radio" aria-checked={moeilijkheid === m.waarde} className={`btn !px-3 ${moeilijkheid === m.waarde ? 'btn-primary' : ''}`} onClick={() => { setMoeilijkheid(m.waarde); nieuw() }}>{m.label}</button>
          ))}
        </div>
      </div>
      <OpgaveKaart key={`${zaad}-${keuze}-${moeilijkheid}`} opgave={opgave} tekenBeeld={tekenBeeld} onKlaar={(u) => { setKlaar(true); onKlaar?.(u) }} />
      <button type="button" className={`btn ${klaar ? 'btn-primary' : ''}`} onClick={nieuw}><Icoon naam="Shuffle" size={16} />Nieuwe opgave</button>
    </div>
  )
}
