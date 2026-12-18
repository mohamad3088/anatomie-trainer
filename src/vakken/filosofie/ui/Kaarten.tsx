// De eigen vraagweergave van Filosofie: invulvraag (met stippellijnen per woord), omgekeerde vorm (kies de omschrijving)
// en de stellingentrainer in twee stappen (juist/fout, dan de reden of het foute woord + wat er moet staan).
// Elke kaart meldt zijn antwoord meteen (`onAntwoord`, daar wordt bewaard) en gaat verder met `onVolgende`.
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import { shuffle } from '../../../lib/questions'
import { kopVanBron, sectieVanBron } from '../bank'
import { controleer, type Controle } from '../controleer'
import { sectieTitel } from '../inhoud'
import { anderVoor, type InvulOpgave, type MkOptie, type OmgekeerdOpgave } from '../opgaven'
import { markeerGezien } from '../opslag'
import type { StellingOpgave } from '../types'

export type FiUitslag = { kaartId: string; vorm: string; uitslag: 'juist' | 'bijna' | 'fout'; punten: number; ms: number; gegeven: string; tags: string[] }
type Basis = { onAntwoord: (u: FiUitslag) => void | Promise<void>; onVolgende: () => void }

const kort = (t: string, n = 60) => t.replace(/[@|]/g, ' ').trim().slice(0, n)
export const lab = (gekozen: string, juist: string) => `lab:${kort(gekozen)}@${kort(juist)}`

/** "Bron: H5 › kop" met een link naar de sectie in Lezen. */
export function BronLink({ bron }: { bron: string }) {
  const sectie = sectieVanBron(bron)
  return (
    <p className="text-xs text-slate-500 dark:text-slate-400">
      Bron: {kopVanBron(bron)}
      {sectie && (
        <>
          {' · '}
          <Link className="underline" to={`/filo/lezen/${sectie}`}>Lees: {sectieTitel(sectie)}</Link>
        </>
      )}
    </p>
  )
}

function Kop({ label, teControleren, children }: { label: string; teControleren?: boolean; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      <span className="chip">{label}</span>
      {teControleren && <span className="chip !bg-amber-200 dark:!bg-amber-800">wordt nog nagekeken</span>}
      {children}
    </div>
  )
}

function Melding({ soort, children }: { soort: 'juist' | 'bijna' | 'fout'; children: ReactNode }) {
  const kleur = soort === 'juist' ? 'text-emerald-600 dark:text-emerald-400' : soort === 'bijna' ? 'text-amber-600 dark:text-amber-400' : 'text-rose-600 dark:text-rose-400'
  return <p className={`font-semibold ${kleur}`}>{children}</p>
}

const Volgende = ({ onClick }: { onClick: () => void }) => (
  <button className="btn btn-primary" onClick={onClick} autoFocus>Volgende<Icoon naam="ArrowRight" size={16} /></button>
)

// ---------------------------------------------------------------- invullen
/** De stippellijnen van het gat: één per woord, zoals op het examen. Na het antwoord staat de juiste schrijfwijze erin. */
function Gat({ woorden, ingevuld, kleur }: { woorden: number; ingevuld?: string; kleur?: string }) {
  if (ingevuld) return <b className={`rounded px-1 ${kleur}`}>{ingevuld}</b>
  return (
    <span className="inline-flex gap-1.5 align-baseline" aria-label={`gat van ${woorden} ${woorden === 1 ? 'woord' : 'woorden'}`}>
      {Array.from({ length: woorden }, (_, i) => <span key={i} className="inline-block w-14 border-b-2 border-dotted border-slate-500 dark:border-slate-400 sm:w-20">&nbsp;</span>)}
    </span>
  )
}

export function InvulKaart({ opgave, streng = false, onAntwoord, onVolgende }: Basis & { opgave: InvulOpgave; streng?: boolean }) {
  const start = useRef(Date.now())
  const [invoer, setInvoer] = useState('')
  const [c, setC] = useState<Controle | null>(null)
  useEffect(() => markeerGezien(opgave.kaartId, opgave.variant), [opgave.kaartId, opgave.variant])
  const andere = useMemo(() => anderVoor(opgave.antwoord), [opgave.antwoord])
  const [voor, na] = opgave.tekst.split('___')
  const stuur = (tekst: string) => {
    if (c) return
    const r = controleer(tekst, opgave.antwoord, { streng, andere })
    setC(r)
    void onAntwoord({ kaartId: opgave.kaartId, vorm: 'invul', uitslag: r.uitslag, punten: r.punten, ms: Date.now() - start.current, gegeven: r.leeg ? 'blanco' : `inv:${kort(tekst)}`, tags: opgave.begrip.concepten })
  }
  const kleur = c?.uitslag === 'juist' ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-200' : c?.uitslag === 'bijna' ? 'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-200' : 'bg-rose-100 text-rose-900 dark:bg-rose-500/20 dark:text-rose-200'
  const ook = opgave.antwoord.varianten.filter((v) => v !== opgave.antwoord.begrip)
  return (
    <div className="card space-y-4">
      <Kop label={opgave.label} teControleren={opgave.begrip.teControleren} />
      <p className="text-lg leading-relaxed">
        {voor}
        <Gat woorden={opgave.woorden} ingevuld={c ? c.juisteVorm : undefined} kleur={kleur} />
        {na}
      </p>
      {!c ? (
        <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); stuur(invoer) }}>
          <input className="input min-w-0 flex-1" autoFocus autoComplete="off" autoCapitalize="off" spellCheck={false} aria-label="Jouw antwoord" placeholder={`Jouw antwoord (${opgave.woorden} ${opgave.woorden === 1 ? 'woord' : 'woorden'})`} value={invoer} onChange={(e) => setInvoer(e.target.value)} />
          <button className="btn btn-primary" type="submit" disabled={!invoer.trim()}>Controleer</button>
          <button className="btn" type="button" onClick={() => stuur('')}>Ik weet het niet</button>
        </form>
      ) : (
        <div className="space-y-3">
          {c.uitslag === 'juist' && <Melding soort="juist">Juist!</Melding>}
          {c.uitslag === 'bijna' && (
            <div className="rounded-lg border-l-4 border-amber-500 bg-amber-50 px-3 py-2 dark:bg-amber-950/40">
              <Melding soort="bijna">Bijna: je schreef «{invoer.trim()}», met een spelfout.</Melding>
              <p className="text-sm">{streng ? 'Telt als 0, zoals op het examen.' : 'Op het examen is dit 0: de prof rekent een spelfout fout. Hier krijg je een half punt.'} Juist: <b>{c.juisteVorm}</b>.</p>
            </div>
          )}
          {c.uitslag === 'fout' && (
            <div className="space-y-1">
              <Melding soort="fout">{c.leeg ? 'Niet ingevuld.' : `Fout: je schreef «${invoer.trim()}».`}</Melding>
              {c.anderBegrip && <p className="text-sm">«{c.anderBegrip}» is een ander begrip uit de leerstof.</p>}
              <p className="text-sm">Het juiste antwoord: <b>{c.juisteVorm}</b>{ook.length > 0 && <> (ook goed: {ook.join(', ')})</>}.</p>
            </div>
          )}
          {c.uitslag !== 'fout' && ook.length > 0 && <p className="text-sm text-slate-600 dark:text-slate-300">Ook goed: {ook.join(', ')}.</p>}
          <p className="text-sm"><b>{opgave.begrip.begrip}</b>: {opgave.begrip.omschrijving}</p>
          {opgave.uitleg && <p className="text-sm text-slate-600 dark:text-slate-300">{opgave.uitleg}</p>}
          <BronLink bron={opgave.bron} />
          <Volgende onClick={onVolgende} />
        </div>
      )}
    </div>
  )
}

// ---------------------------------------------------------------- meerkeuze (omgekeerd en stap b)
function Opties({ opties, gekozen, kies, letters = true }: { opties: MkOptie[]; gekozen: string | null; kies: (id: string) => void; letters?: boolean }) {
  return (
    <ul className="space-y-2">
      {opties.map((x, i) => {
        const kleur = !gekozen ? 'hover:border-teal-500' : x.juist ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40' : x.id === gekozen ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40' : 'opacity-75'
        return (
          <li key={x.id}>
            <button type="button" disabled={!!gekozen} onClick={() => kies(x.id)} className={`w-full rounded-lg border border-slate-300 px-3 py-2 text-left dark:border-slate-600 ${kleur}`}>
              <span className="flex gap-2">
                {letters && <span className="font-semibold">{'ABCD'[i]}.</span>}
                <span className="min-w-0 flex-1">{x.tekst}</span>
              </span>
              {gekozen && <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">{x.juist ? 'Juist: ' : 'Fout: '}{x.waarom}</span>}
            </button>
          </li>
        )
      })}
    </ul>
  )
}

export function OmgekeerdKaart({ opgave, onAntwoord, onVolgende }: Basis & { opgave: OmgekeerdOpgave }) {
  const start = useRef(Date.now())
  const [gekozen, setGekozen] = useState<string | null>(null)
  const juist = opgave.opties.find((o) => o.juist)!
  const kies = (id: string) => {
    if (gekozen) return
    setGekozen(id)
    const o = opgave.opties.find((x) => x.id === id)!
    const naam = (x: MkOptie) => /«(.+)»/.exec(x.waarom)?.[1] ?? x.tekst
    void onAntwoord({ kaartId: opgave.kaartId, vorm: 'omgekeerd', uitslag: o.juist ? 'juist' : 'fout', punten: o.juist ? 1 : 0, ms: Date.now() - start.current, gegeven: lab(naam(o), naam(juist)), tags: opgave.begrip.concepten })
  }
  const goed = gekozen === juist.id
  return (
    <div className="card space-y-4">
      <Kop label={opgave.label} teControleren={opgave.begrip.teControleren} />
      <p className="text-lg">Welke omschrijving hoort bij <b>{opgave.begrip.begrip}</b>?</p>
      <Opties opties={opgave.opties} gekozen={gekozen} kies={kies} />
      {gekozen && (
        <div className="space-y-3">
          <Melding soort={goed ? 'juist' : 'fout'}>{goed ? 'Juist!' : 'Fout.'}</Melding>
          <BronLink bron={opgave.begrip.bron} />
          <Volgende onClick={onVolgende} />
        </div>
      )}
    </div>
  )
}

// ---------------------------------------------------------------- stellingen
/** "Juist: …" / "Fout. …" vooraan weglaten (anders verklapt de optie zichzelf). */
export const zonderOordeel = (t: string) => {
  const r = t.replace(/^\s*(juist|fout)\s*[.:,;]\s*/i, '').trim()
  return r.charAt(0).toUpperCase() + r.slice(1)
}

export type Woord = { tekst: string; van: number; tot: number }
/** De woorden van een stelling met hun plaats (klikbaar). */
export const woordenVan = (tekst: string): Woord[] => [...tekst.matchAll(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu)].map((m) => ({ tekst: m[0], van: m.index!, tot: m.index! + m[0].length }))
/** Het bereik van het foute woord (of de woordgroep) in de tekst. */
export const foutBereik = (s: StellingOpgave): [number, number] | null => {
  if (s.juist || !s.foutWoord) return null
  const i = s.tekst.indexOf(s.foutWoord)
  return i < 0 ? null : [i, i + s.foutWoord.length]
}
/** Een klik telt als hij op eender welk woord van de foute woordgroep valt. */
export const raak = (w: Woord, bereik: [number, number] | null) => !!bereik && w.van < bereik[1] && w.tot > bereik[0]

type Stap = 'oordeel' | 'woord' | 'kies' | 'klaar'

export function StellingKaart({ opgave, kaartId, label, onAntwoord, onVolgende }: Basis & { opgave: StellingOpgave; kaartId: string; label: string }) {
  const s = opgave
  const start = useRef(Date.now())
  const [stap, setStap] = useState<Stap>('oordeel')
  const [oordeel, setOordeel] = useState<boolean | null>(null)
  const [klik, setKlik] = useState<Woord | null>(null)
  const [gekozen, setGekozen] = useState<string | null>(null)
  const woorden = useMemo(() => woordenVan(s.tekst), [s.tekst])
  const bereik = foutBereik(s)
  const opties = useMemo<MkOptie[]>(() => {
    const lijst = s.juist
      ? [{ tekst: zonderOordeel(s.reden), juist: true, waarom: 'dit is de reden waarom de stelling juist is.' }, ...(s.redenAfleiders ?? []).map((a) => ({ tekst: zonderOordeel(a.tekst), juist: false, waarom: a.waarom }))]
      : [{ tekst: s.correct ?? '', juist: true, waarom: 'hiermee wordt de stelling juist.' }, ...(s.correctAfleiders ?? []).map((a) => ({ tekst: a.tekst, juist: false, waarom: a.waarom }))]
    return shuffle(lijst).map((o, i) => ({ ...o, id: `o${i}` }))
  }, [s])
  const juisteOptie = opties.find((o) => o.juist)!

  const sluit = (punt: boolean, gegeven: string) => {
    setStap('klaar')
    void onAntwoord({ kaartId, vorm: 'stelling', uitslag: punt ? 'juist' : 'fout', punten: punt ? 1 : 0, ms: Date.now() - start.current, gegeven, tags: s.concepten })
  }
  const kiesOordeel = (j: boolean) => {
    if (stap !== 'oordeel') return
    setOordeel(j)
    if (j !== s.juist) return sluit(false, lab(j ? 'juist' : 'fout', s.juist ? 'juist' : 'fout'))
    setStap(s.juist ? 'kies' : 'woord')
  }
  const klikWoord = (w: Woord) => {
    if (stap !== 'woord') return
    setKlik(w)
    if (raak(w, bereik)) setStap('kies')
    else sluit(false, lab(`woord:${w.tekst}`, `woord:${s.foutWoord ?? ''}`))
  }
  const kiesOptie = (id: string) => {
    if (stap !== 'kies') return
    setGekozen(id)
    const o = opties.find((x) => x.id === id)!
    sluit(o.juist, s.juist ? lab(o.juist ? 'reden' : `reden:${o.tekst}`, 'reden') : lab(o.tekst, s.correct ?? ''))
  }
  const punt = stap === 'klaar' && oordeel === s.juist && (s.juist ? gekozen === juisteOptie.id : raak(klik ?? { tekst: '', van: -1, tot: -1 }, bereik) && gekozen === juisteOptie.id)

  // de stelling: klikbare woorden in stap "woord", na afloop het foute stuk doorgestreept
  const tekst = (() => {
    if (stap === 'woord')
      return (
        <p className="text-lg leading-relaxed">
          {woorden.map((w, i) => (
            <span key={i}>
              {s.tekst.slice(i === 0 ? 0 : woorden[i - 1].tot, w.van)}
              <button type="button" className="rounded px-0.5 underline decoration-slate-300 decoration-dotted underline-offset-4 hover:bg-teal-100 dark:decoration-slate-600 dark:hover:bg-teal-500/20" onClick={() => klikWoord(w)}>{w.tekst}</button>
            </span>
          ))}
          {s.tekst.slice(woorden.at(-1)?.tot ?? 0)}
        </p>
      )
    if (stap === 'klaar' && bereik)
      return (
        <p className="text-lg leading-relaxed">
          {s.tekst.slice(0, bereik[0])}
          <span className="rounded bg-rose-100 px-0.5 line-through decoration-rose-600 dark:bg-rose-500/20">{s.tekst.slice(bereik[0], bereik[1])}</span>
          <span className="ml-1 rounded bg-emerald-100 px-0.5 font-semibold dark:bg-emerald-500/20">{s.correct}</span>
          {s.tekst.slice(bereik[1])}
        </p>
      )
    if (stap === 'kies' && !s.juist && bereik)
      return (
        <p className="text-lg leading-relaxed">
          {s.tekst.slice(0, bereik[0])}
          <span className="rounded bg-yellow-200 px-0.5 text-slate-900">{s.tekst.slice(bereik[0], bereik[1])}</span>
          {s.tekst.slice(bereik[1])}
        </p>
      )
    return <p className="text-lg leading-relaxed">{s.tekst}</p>
  })()

  const knop = (j: boolean) => {
    const aan = oordeel === j
    const kleur = oordeel === null ? '' : aan ? (j === s.juist ? '!border-emerald-500 !bg-emerald-50 dark:!bg-emerald-950/40' : '!border-rose-500 !bg-rose-50 dark:!bg-rose-950/40') : 'opacity-60'
    return <button type="button" className={`btn flex-1 !py-3 ${kleur}`} disabled={oordeel !== null} onClick={() => kiesOordeel(j)}>{j ? 'Juist' : 'Fout'}</button>
  }

  return (
    <div className="card space-y-4">
      <Kop label={label} teControleren={s.teControleren} />
      {tekst}
      <div className="flex gap-2">{knop(true)}{knop(false)}</div>

      {stap === 'woord' && <p className="text-sm font-medium">Klopt: de stelling is fout. Klik nu op het woord dat fout is.</p>}
      {(stap === 'kies' || (stap === 'klaar' && gekozen)) && (
        <div className="space-y-2">
          <p className="text-sm font-medium">{s.juist ? (s.redenVraag ?? 'Klopt: de stelling is juist. Waarom?') : `Wat moet er staan in de plaats van «${s.foutWoord}»?`}</p>
          <Opties opties={opties} gekozen={gekozen} kies={kiesOptie} letters={s.juist} />
        </div>
      )}

      {stap === 'klaar' && (
        <div className="space-y-3">
          <Melding soort={punt ? 'juist' : 'fout'}>
            {punt
              ? 'Juist, met de juiste reden!'
              : oordeel !== s.juist
                ? `Fout: de stelling is ${s.juist ? 'juist' : 'fout'}.`
                : !s.juist && klik && !raak(klik, bereik)
                  ? `Fout woord: «${klik.tekst}» klopt wel. Het foute stuk is «${s.foutWoord}».`
                  : 'Het oordeel klopte, maar de reden niet: op het examen is dat 0.'}
          </Melding>
          {!punt && !gekozen && !s.juist && <p className="text-sm">Er moet staan: <b>{s.correct}</b>.</p>}
          <div className="rounded-lg bg-slate-50 p-3 text-sm dark:bg-slate-800/60">
            <p className="font-semibold">Modelantwoord</p>
            <p>{s.reden}</p>
          </div>
          {s.uitleg && zonderOordeel(s.uitleg) !== zonderOordeel(s.reden) && <p className="text-sm text-slate-600 dark:text-slate-300">{s.uitleg}</p>}
          <BronLink bron={s.bron} />
          <Volgende onClick={onVolgende} />
        </div>
      )}
    </div>
  )
}
