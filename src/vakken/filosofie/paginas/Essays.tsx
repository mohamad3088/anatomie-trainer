// Essaytrainer: lijst per hoofdstuk (filter op soort) en per essay vier stappen: Blurten, Skelet, Opbouw, Schrijven.
// Geen Claude-beoordeling: de student vinkt het rooster zelf af (trefwoorden vinken voor). De tekst blijft bewaard
// in kv `filo:essay:<id>`. Log op `fi:ess:<id>` (punten = roosterfractie; de getoonde score = fractie × punten).
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import { PaginaTitel } from '../../../components/Pagina'
import { db } from '../../../lib/db'
import { shuffle } from '../../../lib/questions'
import { logVan } from '../../../lib/srs'
import { Volgorde } from '../../zorgtraject/ui/Volgorde'
import { ESSAYS, ESSAY_BY_ID, type EssayH } from '../bank'
import {
  SOORT_LABEL,
  essayFractie,
  essayPunten,
  essaySleutel,
  isVoorbeeldExamen,
  ratingVoor,
  skeletFeedback,
  skeletOpties,
  volgordeFeedback,
  volzinCheck,
  voorvink,
  type EssayOpslag,
} from '../essay'
import { HOOFDSTUKKEN, kort } from '../inhoud'
import { SPEC_BY_ID, essayKaart } from '../kaarten'
import type { Essay } from '../schema'
import { BronLink } from '../ui/Kaarten'
import Tekst from '../ui/Tekst'

const nl = (x: number) => String(Math.round(x * 100) / 100).replace('.', ',')
type Soort = Essay['soort']
const SOORTEN: Soort[] = ['overzicht', 'dicht', 'inzicht']
const SOORT_UITLEG: Record<Soort, string> = { overzicht: 'som op en leg uit', dicht: 'één punt diep uitwerken', inzicht: 'toepassen of verbanden leggen' }
const ROL_LABEL = { kader: 'Kader', kern: 'Gevraagd punt', besluit: 'Besluit' } as const

/** Laatste score per essay (fractie) uit de logs. */
function useLaatste(): Map<string, number> | null {
  const [m, setM] = useState<Map<string, number> | null>(null)
  useEffect(() => {
    void db.logs.where('kaartId').startsWith('fi:ess:').toArray().then((logs) => {
      const uit = new Map<string, number>()
      for (const l of logs.sort((a, b) => a.ts - b.ts)) uit.set(l.kaartId.slice('fi:ess:'.length), l.punten)
      setM(uit)
    })
  }, [])
  return m
}

export function Labels({ e }: { e: Essay }) {
  return (
    <span className="flex flex-wrap gap-1.5">
      <span className="chip">{SOORT_LABEL[e.soort]}</span>
      <span className="chip">{e.punten} punten</span>
      {isVoorbeeldExamen(e) && <span className="chip !bg-teal-100 dark:!bg-teal-500/20">voorbeeldexamen {e.z2}</span>}
      {e.z2 && !isVoorbeeldExamen(e) && <span className="chip">oefenvraag Z2 {e.z2}</span>}
      {e.eigen && <span className="chip">eigen vraag</span>}
      {e.teControleren && <span className="chip !bg-amber-200 dark:!bg-amber-800">Te controleren</span>}
    </span>
  )
}

export function EssaysLijst() {
  const [params, setParams] = useSearchParams()
  const soort = (SOORTEN as string[]).includes(params.get('soort') ?? '') ? (params.get('soort') as Soort) : null
  const examen = params.get('examen') === '1'
  const zet = (k: string, v: string | null) => {
    const p = new URLSearchParams(params)
    if (v) p.set(k, v)
    else p.delete(k)
    setParams(p, { replace: true })
  }
  const laatste = useLaatste()
  const lijst = ESSAYS.filter((e) => (!soort || e.soort === soort) && (!examen || isVoorbeeldExamen(e)))
  return (
    <div className="space-y-4">
      <PaginaTitel>Essays</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        Op het examen schrijf je per essayvraag <b>vijf à tien volzinnen</b> (2 of 3 punten). Een opsomming in bullets krijgt nooit de volle punten. Elke vraag in vier stappen: <b>Blurten</b> (alles wat je weet), <b>Skelet</b> (welke punten horen erin?), <b>Opbouw</b> (in welke volgorde?) en <b>Schrijven</b> (dan zelf afvinken met het rooster).
      </p>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Soort">
        {[null, ...SOORTEN].map((s) => (
          <button key={s ?? 'alle'} type="button" aria-pressed={soort === s} className={`btn !min-h-9 !px-3 !py-1 text-sm ${soort === s ? '!border-teal-600 !bg-teal-50 dark:!bg-teal-500/10' : ''}`} onClick={() => zet('soort', s)}>
            {s ? SOORT_LABEL[s] : 'Alle'}
          </button>
        ))}
        <label className="ml-1 flex items-center gap-1.5 text-sm"><input type="checkbox" checked={examen} onChange={(e) => zet('examen', e.target.checked ? '1' : null)} />Alleen het voorbeeldexamen</label>
      </div>
      {soort && <p className="text-xs text-slate-500">{SOORT_LABEL[soort]}: {SOORT_UITLEG[soort]}.</p>}
      {HOOFDSTUKKEN.map((h) => {
        const hier = lijst.filter((e) => e.hoofdstuk === h.id)
        if (!hier.length) return null
        return (
          <section key={h.id} className="space-y-2">
            <h2 className="text-lg font-semibold">{kort(h.id)} · {h.titel}</h2>
            <ul className="grid gap-2 sm:grid-cols-2">
              {hier.map((e) => {
                const f = laatste?.get(e.id)
                return (
                  <li key={e.id}>
                    <Link to={`/filo/essays/${e.id}`} className="card flex h-full flex-col gap-2 !p-4 hover:border-teal-500">
                      <span className="font-medium">{e.vraag}</span>
                      <Labels e={e} />
                      <span className="mt-auto text-xs text-slate-500">
                        {f === undefined ? 'Nog niet geoefend' : <>Laatste score <b className={f >= 0.8 ? 'text-emerald-600 dark:text-emerald-400' : ''}>{nl(f * e.punten)} / {e.punten}</b></>}
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
      {!lijst.length && <p className="text-sm">Geen essays in deze keuze.</p>}
    </div>
  )
}

// ---------------------------------------------------------------- stappen
type Stap = 'blurten' | 'skelet' | 'opbouw' | 'schrijven'
const STAPPEN: Stap[] = ['blurten', 'skelet', 'opbouw', 'schrijven']
const STAP_LABEL: Record<Stap, string> = { blurten: 'Blurten', skelet: 'Skelet', opbouw: 'Opbouw', schrijven: 'Schrijven' }

/** Tekst van het essay lokaal bewaren (kv), 400 ms na de laatste toets. */
function useOpslag(id: string): [EssayOpslag | null, (deel: Partial<EssayOpslag>) => void] {
  const [w, setW] = useState<EssayOpslag | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const laatste = useRef<EssayOpslag>({})
  useEffect(() => {
    let weg = false
    setW(null)
    void db.kv.get(essaySleutel(id)).then((r) => {
      if (weg) return
      laatste.current = (r?.value as EssayOpslag) ?? {}
      setW(laatste.current)
    })
    return () => {
      weg = true
      if (timer.current) {
        clearTimeout(timer.current)
        void db.kv.put({ key: essaySleutel(id), value: laatste.current })
      }
    }
  }, [id])
  const zet = (deel: Partial<EssayOpslag>) => {
    laatste.current = { ...laatste.current, ...deel, ts: Date.now() }
    setW(laatste.current)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      timer.current = null
      void db.kv.put({ key: essaySleutel(id), value: laatste.current })
    }, 400)
  }
  return [w, zet]
}

function Volgende({ naar, kies }: { naar: Stap; kies: (s: Stap) => void }) {
  return <button className="btn" onClick={() => kies(naar)}>Volgende stap: {STAP_LABEL[naar]}<Icoon naam="ArrowRight" size={16} /></button>
}

function Blurten({ e, tekst, zet, verder }: { e: EssayH; tekst: string; zet: (t: string) => void; verder: () => void }) {
  const [klaar, setKlaar] = useState(false)
  const raak = useMemo(() => (klaar ? voorvink(tekst, e.bouwstenen) : []), [klaar, tekst, e])
  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-600 dark:text-slate-400">Schrijf alles op wat je over deze vraag weet, in om het even welke vorm. Nog niet ordenen.</p>
      <textarea className="input min-h-48" value={tekst} onChange={(x) => zet(x.target.value)} disabled={klaar} placeholder="Alles wat je weet…" aria-label="Alles wat je weet" />
      {!klaar ? (
        <button className="btn btn-primary" onClick={() => setKlaar(true)}>Ik ben klaar</button>
      ) : (
        <div className="card space-y-2 !p-4">
          <p className="text-sm">{tekst.trim() ? <>In je tekst herkende de trainer <b>{raak.length} van de {e.bouwstenen.length}</b> punten (op trefwoorden; je vinkt pas zelf af bij Schrijven):</> : 'Je schreef niets. Dit zijn de punten die erin horen:'}</p>
          <ul className="space-y-1 text-sm">
            {e.bouwstenen.map((b, i) => (
              <li key={b.id} className="flex items-start gap-2">
                <Icoon naam={raak.includes(i) ? 'Check' : 'X'} size={16} className={`mt-0.5 shrink-0 ${raak.includes(i) ? 'text-emerald-600' : 'text-slate-400'}`} />
                <span className={raak.includes(i) ? '' : 'text-slate-500'}>{tekst.trim() && !raak.includes(i) ? 'Nog niet herkend: probeer het zelf in Skelet.' : <Tekst tekst={b.tekst} />}</span>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            <button className="btn" onClick={() => setKlaar(false)}>Verder blurten</button>
            <button className="btn btn-primary" onClick={verder}>Volgende stap: Skelet<Icoon naam="ArrowRight" size={16} /></button>
          </div>
        </div>
      )}
    </div>
  )
}

function Skelet({ e, kies }: { e: EssayH; kies: (s: Stap) => void }) {
  const opties = useMemo(() => shuffle(skeletOpties(e)), [e])
  const [aan, setAan] = useState<Set<string>>(new Set())
  const [toon, setToon] = useState(false)
  const fb = toon ? skeletFeedback(opties, aan) : null
  const kleur = { goed: 'border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/30', gemist: 'border-rose-500', onterecht: 'border-rose-500 bg-rose-50/60 dark:bg-rose-950/30', 'terecht-weg': 'border-slate-200 opacity-70 dark:border-slate-700' }
  const tekst = { goed: 'Hoort erin', gemist: 'Gemist: hoort erin', onterecht: 'Onterecht aangevinkt', 'terecht-weg': 'Terecht weggelaten' }
  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-600 dark:text-slate-400">Welke punten horen in je antwoord? Vink ze aan. Niet alles hieronder hoort erbij.</p>
      <ul className="space-y-1.5">
        {opties.map((o) => {
          const oordeel = fb?.per.get(o.sleutel)
          return (
            <li key={o.sleutel}>
              <label className={`flex items-start gap-2 rounded-lg border px-2 py-1.5 text-sm ${oordeel ? kleur[oordeel] : aan.has(o.sleutel) ? 'border-teal-500' : 'border-slate-200 dark:border-slate-700'}`}>
                <input type="checkbox" className="mt-1" disabled={toon} checked={aan.has(o.sleutel)} onChange={() => { const s = new Set(aan); if (s.has(o.sleutel)) s.delete(o.sleutel); else s.add(o.sleutel); setAan(s) }} />
                <span className="min-w-0 flex-1">
                  <Tekst tekst={o.tekst} />
                  {oordeel && <span className={`mt-0.5 block text-xs font-semibold ${oordeel === 'goed' || oordeel === 'terecht-weg' ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>{tekst[oordeel]}</span>}
                  {oordeel && !o.hoort && o.waarom && <span className="block text-xs text-slate-600 dark:text-slate-400">Waarom niet: {o.waarom}</span>}
                </span>
              </label>
            </li>
          )
        })}
      </ul>
      {!fb ? (
        <button className="btn btn-primary" onClick={() => setToon(true)}>Controleer</button>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <b className="text-sm">{fb.juist ? 'Alles juist.' : `${fb.gemist} gemist, ${fb.onterecht} onterecht aangevinkt.`}</b>
          <button className="btn" onClick={() => { setAan(new Set()); setToon(false) }}>Opnieuw</button>
          <Volgende naar="opbouw" kies={kies} />
        </div>
      )}
    </div>
  )
}

function Opbouw({ e, kies }: { e: EssayH; kies: (s: Stap) => void }) {
  const juist = useMemo(() => e.bouwstenen.map((b) => b.id), [e])
  const schud = () => {
    let s = shuffle(juist)
    for (let i = 0; i < 5 && s.every((x, j) => x === juist[j]); i++) s = shuffle(juist)
    return s
  }
  const [volgorde, setVolgorde] = useState(schud)
  const [toon, setToon] = useState(false)
  const b = (id: string) => e.bouwstenen.find((x) => x.id === id)!
  const fb = volgordeFeedback(e, volgorde)
  const goed = fb.filter((x) => x !== 'fout').length
  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-600 dark:text-slate-400">Sleep de punten in een logische volgorde: eerst het <b>kader</b> (begrip of standpunt), dan de <b>gevraagde punten</b>, eventueel een <b>besluit</b>. Slepen kan met muis of vinger aan het handvat, of met de pijltjes.</p>
      <Volgorde
        items={volgorde}
        zet={setVolgorde}
        toon={toon}
        juist={juist}
        gelijk={(a, c) => a === c || b(a).rol === b(c).rol}
        render={(id) => (
          <>
            {toon && <span className="mr-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{ROL_LABEL[b(id).rol]} ·</span>}
            <Tekst tekst={b(id).tekst} />
          </>
        )}
      />
      {!toon ? (
        <button className="btn btn-primary" onClick={() => setToon(true)}>Controleer</button>
      ) : (
        <div className="space-y-2">
          <p className="text-sm"><b>{goed} van {juist.length} op een goede plaats.</b> {fb.includes('rol') && 'Twee gevraagde punten omgewisseld telt als goed: hun volgorde is vrij.'}</p>
          {goed < juist.length && (
            <div className="card !p-3 text-sm">
              <p className="font-semibold">Logische volgorde</p>
              <ol className="mt-1 list-decimal space-y-0.5 pl-5">{e.bouwstenen.map((x) => <li key={x.id}><span className="text-xs font-semibold uppercase text-slate-500">{ROL_LABEL[x.rol]}</span> · <Tekst tekst={x.tekst} /></li>)}</ol>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <button className="btn" onClick={() => { setVolgorde(schud()); setToon(false) }}>Opnieuw</button>
            <Volgende naar="schrijven" kies={kies} />
          </div>
        </div>
      )}
    </div>
  )
}

export function VolzinMeldingen({ tekst }: { tekst: string }) {
  const m = volzinCheck(tekst)
  if (!m.length) return null
  return (
    <ul className="space-y-1" aria-live="polite">
      {m.map((x) => (
        <li key={x.soort} className={`flex items-start gap-2 rounded-lg px-2 py-1.5 text-sm ${x.ernst === 'waarschuwing' ? 'bg-amber-50 text-amber-900 dark:bg-amber-950/40 dark:text-amber-200' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'}`}>
          <Icoon naam={x.ernst === 'waarschuwing' ? 'TriangleAlert' : 'Info'} size={16} className="mt-0.5 shrink-0" />
          <span>{x.tekst}</span>
        </li>
      ))}
    </ul>
  )
}

function Schrijven({ e, tekst, zet }: { e: EssayH; tekst: string; zet: (t: string) => void }) {
  const [aan, setAan] = useState<number[] | null>(null)
  const [bewaard, setBewaard] = useState(false)
  const start = useRef(Date.now())
  const klaar = () => setAan(voorvink(tekst, e.bouwstenen))
  const bevestig = async () => {
    if (!aan) return
    setBewaard(true)
    const spec = SPEC_BY_ID.get(essayKaart(e.id))
    if (!spec) return
    const f = essayFractie(e, aan)
    const zinnen = volzinCheck(tekst).map((m) => m.soort)
    await db.logs.add(logVan({ ...spec, soort: 'essay' }, ratingVoor(f), f, Date.now() - start.current, 'oefenen', new Date(), `essay:${nl(essayPunten(e, aan))}/${e.punten}${zinnen.length ? `|${zinnen.join(',')}` : ''}`))
  }
  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-600 dark:text-slate-400">Schrijf je antwoord zoals op het examen: <b>vijf à tien volzinnen</b>, geen opsomming. Je tekst blijft op dit toestel bewaard.</p>
      <textarea className="input min-h-56" value={tekst} onChange={(x) => zet(x.target.value)} disabled={aan !== null} placeholder="Je antwoord in volzinnen…" aria-label="Je antwoord" />
      <VolzinMeldingen tekst={tekst} />
      {aan === null ? (
        <div className="flex flex-wrap items-center gap-3">
          <button className="btn btn-primary" onClick={klaar}>Ik ben klaar</button>
          <span className="text-xs text-slate-500">Op papier geschreven? Laat het vak leeg en vink zelf af.</span>
        </div>
      ) : (
        <>
          <div className="card space-y-2 !p-4">
            <h3 className="font-semibold">{isVoorbeeldExamen(e) ? 'Modelantwoord van de prof' : 'Modelantwoord'}</h3>
            <p className="whitespace-pre-line text-sm"><Tekst tekst={e.model} /></p>
          </div>
          <div className="card space-y-2 !p-4">
            <h3 className="font-semibold">Puntenrooster</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">{tekst.trim() ? 'Voorgevinkt op trefwoorden. Controleer zelf: vink aan wat echt (en juist uitgelegd) in je antwoord staat, vink af wat er niet staat.' : 'Vink aan wat in je antwoord op papier staat.'}</p>
            <ul className="space-y-1.5">
              {e.bouwstenen.map((b, i) => (
                <li key={b.id}>
                  <label className={`flex items-start gap-2 rounded-lg border px-2 py-1.5 text-sm ${aan.includes(i) ? 'border-emerald-400 bg-emerald-50/60 dark:border-emerald-700 dark:bg-emerald-950/30' : 'border-slate-200 dark:border-slate-700'}`}>
                    <input type="checkbox" className="mt-1" disabled={bewaard} checked={aan.includes(i)} onChange={() => setAan(aan.includes(i) ? aan.filter((x) => x !== i) : [...aan, i])} />
                    <span className="min-w-0 flex-1"><span className="text-xs font-semibold uppercase tracking-wide text-slate-500">{ROL_LABEL[b.rol]}</span> <Tekst tekst={b.tekst} /></span>
                    <span className="shrink-0 text-xs font-semibold tabular-nums text-slate-500">{nl(b.gewicht)}</span>
                  </label>
                </li>
              ))}
            </ul>
            <p className="text-base font-semibold tabular-nums">Score: {nl(essayPunten(e, aan))} / {e.punten}</p>
            {volzinCheck(tekst).some((m) => m.soort === 'bullets' || m.soort === 'telegram') && <p className="text-xs text-amber-700 dark:text-amber-300">Let op: op het examen krijgt een opsomming of telegramstijl nooit de volle punten, ook al staan de punten erin.</p>}
            {!bewaard ? (
              <div className="flex flex-wrap gap-2">
                <button className="btn btn-primary" onClick={() => void bevestig()}>Bevestig mijn score</button>
                <button className="btn" onClick={() => setAan(null)}>Verder schrijven</button>
              </div>
            ) : (
              <p className="flex flex-wrap items-center gap-3 text-sm">
                <span className="text-emerald-700 dark:text-emerald-400">Bewaard.</span>
                <button className="btn" onClick={() => { setAan(null); setBewaard(false); start.current = Date.now() }}>Opnieuw schrijven</button>
              </p>
            )}
          </div>
        </>
      )}
    </div>
  )
}

export function EssayDetail() {
  const { id = '' } = useParams()
  return <EssayInhoud key={id} id={id} />
}

function EssayInhoud({ id }: { id: string }) {
  const e = ESSAY_BY_ID.get(id)
  const [stap, setStap] = useState<Stap>('blurten')
  const [nr, setNr] = useState(0)
  const [opslag, zet] = useOpslag(id)
  if (!e) return <p>Essay niet gevonden. <Link className="underline" to="/filo/essays">Terug naar de lijst</Link></p>
  const kies = (s: Stap) => {
    setStap(s)
    setNr(nr + 1)
    window.scrollTo({ top: 0 })
  }
  const lijst = ESSAYS.filter((x) => x.hoofdstuk === e.hoofdstuk)
  const volgende = lijst[lijst.indexOf(e) + 1]
  return (
    <article className="space-y-4">
      <p className="text-sm"><Link className="underline" to="/filo/essays">Essays</Link> · {kort(e.hoofdstuk)}</p>
      <PaginaTitel>Essayvraag</PaginaTitel>
      <p className="text-lg font-medium">{e.vraag}</p>
      <Labels e={e} />
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Stappen">
        {STAPPEN.map((s, i) => (
          <button key={s} role="tab" aria-selected={stap === s} className={`btn !min-h-9 !px-3 !py-1 text-sm ${stap === s ? 'btn-primary' : ''}`} onClick={() => kies(s)}>
            {i + 1}. {STAP_LABEL[s]}
          </button>
        ))}
      </div>
      {opslag === null ? (
        <p>Laden…</p>
      ) : (
        <>
          {stap === 'blurten' && <Blurten key={nr} e={e} tekst={opslag.blurten ?? ''} zet={(t) => zet({ blurten: t })} verder={() => kies('skelet')} />}
          {stap === 'skelet' && <Skelet key={nr} e={e} kies={kies} />}
          {stap === 'opbouw' && <Opbouw key={nr} e={e} kies={kies} />}
          {stap === 'schrijven' && <Schrijven key={nr} e={e} tekst={opslag.schrijven ?? ''} zet={(t) => zet({ schrijven: t })} />}
        </>
      )}
      <BronLink bron={e.bron} />
      {volgende && <p className="text-sm"><Link className="underline" to={`/filo/essays/${volgende.id}`}>Volgende essay in {kort(e.hoofdstuk)}</Link></p>}
    </article>
  )
}
