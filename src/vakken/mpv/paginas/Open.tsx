// Open vragen (¼ van het examen): VIEWS, visgraat, vier ethische kaders, ars moriendi. Per casus drie niveaus:
// Blurten (vrij schrijven met woordteller en limiet, dan het rooster afvinken), Skelet (per onderdeel invullen) en
// Opbouw (per onderdeel de beste zin kiezen, of bij de visgraat de oorzaken op de juiste graat leggen).
// Het modelantwoord komt pas na je antwoord.
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { PaginaTitel } from '../../../components/Pagina'
import { db } from '../../../lib/db'
import Md from '../../epidemiologie/ui/Md'
import { schud } from '../../zorgtraject/gen/basis'
import { OPEN, OPEN_BY_ID, bouwsteenKaart, openKaart } from '../bank'
import { bewaar, ratingVan } from '../kaarten'
import { onthoud } from '../gezien'
import type { OpenVraag } from '../schema'
import { isLopendeTekst, roosterFractie, telWoorden, voorgevinkt } from '../score'
import { OPEN_HOOFDSTUK, OPEN_LABEL, OPEN_TYPES, type OpenType } from '../types'
import { Rooster } from '../ui/Rooster'
import { BronLinks } from '../ui/VraagKaart'

const nl = (x: number) => String(Math.round(x * 10) / 10).replace('.', ',')
export const titelVan = (o: OpenVraag) => o.casus.split(/(?<=[.?!])\s/)[0].slice(0, 120)

export function OpenLabels({ o }: { o: OpenVraag }) {
  return (
    <p className="flex flex-wrap gap-1.5 text-xs">
      <span className="chip">{o.herkomst === 'examen' ? `Examencasus${o.jaren.length ? `: ${o.jaren.join(', ')}` : ''}` : 'Eigen casus'}</span>
      <span className="chip">Max. {o.woordlimiet} woorden</span>
      {o.buitenModel && <span className="chip !bg-sky-100 dark:!bg-sky-900/50" title="Gebruikt een ander model dan de vier examentypes: wel oefenen, niet in het proefexamen">Ander model</span>}
      {o.teControleren && <span className="chip !bg-amber-100 dark:!bg-amber-900/50" title="Wordt nog nagekeken">Te controleren</span>}
    </p>
  )
}

/** Laatste score per open vraag (uit het logboek). */
async function laatsteScores() {
  const logs = await db.logs.where('kaartId').startsWith('mp:ov:').toArray()
  const m = new Map<string, { punten: number; aantal: number }>()
  for (const l of logs.sort((a, b) => a.ts - b.ts)) m.set(l.kaartId.slice(6), { punten: l.punten ?? 0, aantal: (m.get(l.kaartId.slice(6))?.aantal ?? 0) + 1 })
  return m
}

export function OpenLijst() {
  const [scores, setScores] = useState<Map<string, { punten: number; aantal: number }> | null>(null)
  useEffect(() => void laatsteScores().then(setScores), [])
  if (!scores) return <p>Laden…</p>
  return (
    <div className="space-y-5">
      <PaginaTitel>Open vragen</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Op het examen krijg je vier open vragen met een woordlimiet, één per type. Ze tellen samen voor ¼ van de punten. Je past het model toe op de casus: geen opsomming van het model. Drie niveaus: <b>Blurten</b> (schrijf zoals op het examen, vink dan het rooster af), <b>Skelet</b> (per onderdeel van het model) en <b>Opbouw</b> (kies per onderdeel de beste zin).</p>
      {!OPEN.length && <p className="card">De open vragen worden nog geschreven.</p>}
      {OPEN_TYPES.map((t) => {
        const lijst = OPEN.filter((o) => o.type === t).sort((a, b) => Number(b.herkomst === 'examen') - Number(a.herkomst === 'examen'))
        if (!lijst.length) return null
        return (
          <section key={t} className="space-y-2">
            <h2 className="text-lg font-semibold">{OPEN_LABEL[t]} <span className="text-sm font-normal text-slate-500">H{OPEN_HOOFDSTUK[t]}</span></h2>
            <ul className="grid gap-2 sm:grid-cols-2">
              {lijst.map((o) => {
                const s = scores.get(o.id)
                return (
                  <li key={o.id}>
                    <Link to={`/mpv/open/${o.id}`} className="card flex h-full flex-col gap-2 !p-4 hover:border-teal-500">
                      <span className="font-semibold">{titelVan(o)}</span>
                      <OpenLabels o={o} />
                      <span className="mt-auto text-xs text-slate-500">{s ? <>Laatste score <b>{nl(s.punten * 10)}/10</b> · {s.aantal}× geoefend</> : 'Nog niet geoefend'}</span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
    </div>
  )
}

/** Score bewaren: de open vraag (log, punten = roosterfractie) en elke bouwsteen (FSRS). */
export async function bewaarOpen(o: OpenVraag, aan: number[], ms: number, tekst: string) {
  const f = roosterFractie(o.bouwstenen, aan)
  onthoud(openKaart(o.id))
  await bewaar(openKaart(o.id), { rating: ratingVan(f), punten: f, ms, gegeven: tekst.slice(0, 2000) }, 'oefenen')
  for (const [i, b] of o.bouwstenen.entries()) await bewaar(bouwsteenKaart(b.id), { rating: aan.includes(i) ? 3 : 1, punten: aan.includes(i) ? 1 : 0, ms: 0 }, 'oefenen')
}

export function Model({ o, aan }: { o: OpenVraag; aan?: number[] }) {
  const gemist = aan ? o.bouwstenen.filter((_, i) => !aan.includes(i)) : []
  return (
    <div className="space-y-2">
      {gemist.length > 0 && (
        <div className="card space-y-2 !p-4">
          <h3 className="font-semibold">Wat je miste</h3>
          <ul className="space-y-1 text-sm">{gemist.map((b) => <li key={b.id} className="border-l-2 border-rose-400 pl-2"><Md tekst={`**${o.skelet[b.skelet]?.split(/:\s/)[0] ?? ''}** ${b.tekst}`} /></li>)}</ul>
        </div>
      )}
      <details className="card !p-4 text-sm" open><summary className="cursor-pointer font-semibold">Modelantwoord ({telWoorden(o.modelantwoord)} woorden)</summary><div className="mt-2"><Md tekst={o.modelantwoord} /></div></details>
    </div>
  )
}

export function Woordteller({ tekst, limiet }: { tekst: string; limiet: number }) {
  const n = telWoorden(tekst)
  return <p className={`text-right text-xs tabular-nums ${n > limiet ? 'font-semibold text-rose-600' : 'text-slate-500'}`}>{n} / {limiet} woorden{n > limiet ? ': te lang, op het examen telt wat boven de limiet staat niet' : ''}</p>
}

function Blurten({ o }: { o: OpenVraag }) {
  const [tekst, setTekst] = useState('')
  const [aan, setAan] = useState<number[] | null>(null)
  const [bewaard, setBewaard] = useState(false)
  const [start] = useState(Date.now())
  return (
    <div className="space-y-3">
      <textarea className="input min-h-56" value={tekst} onChange={(e) => setTekst(e.target.value)} disabled={aan !== null} placeholder="Schrijf je antwoord zoals op het examen…" aria-label="Jouw antwoord" />
      <Woordteller tekst={tekst} limiet={o.woordlimiet} />
      {aan === null ? (
        <div className="flex flex-wrap items-center gap-3">
          <button className="btn btn-primary" onClick={() => setAan(voorgevinkt(tekst, o.bouwstenen))}>Ik ben klaar</button>
          <span className="text-xs text-slate-500">Op papier geschreven? Laat het vak leeg en klik meteen.</span>
        </div>
      ) : (
        <>
          <p className="text-sm text-slate-600 dark:text-slate-400">{tekst.trim() ? 'Voorgevinkt via trefwoorden. Controleer zelf: vink aan wat echt (toegepast op de casus) in je antwoord staat.' : 'Vink aan wat op je papier staat.'}</p>
          <Rooster bouwstenen={o.bouwstenen} skelet={o.skelet} aan={aan} zet={bewaard ? undefined : setAan} alleenLezen={bewaard} />
          {!bewaard ? <button className="btn btn-primary" onClick={() => { setBewaard(true); void bewaarOpen(o, aan, Date.now() - start, tekst) }}>Bevestig mijn score</button> : <Model o={o} aan={aan} />}
        </>
      )}
    </div>
  )
}

function Skelet({ o }: { o: OpenVraag }) {
  const [teksten, setTeksten] = useState<string[]>(() => o.skelet.map(() => ''))
  const [aan, setAan] = useState<number[] | null>(null)
  const [bewaard, setBewaard] = useState(false)
  const [start] = useState(Date.now())
  const alles = teksten.join('\n')
  // per onderdeel voorvinken, maar alleen als het geheel lopende tekst van genoeg woorden is
  const beoordeel = () => setAan(isLopendeTekst(alles) ? o.bouwstenen.flatMap((b, i) => (voorgevinkt(teksten[b.skelet] ?? '', [b], 4).length ? [i] : [])) : [])
  return (
    <div className="space-y-3">
      {o.skelet.map((k, s) => {
        const idx = o.bouwstenen.flatMap((b, i) => (b.skelet === s ? [i] : []))
        return (
          <div key={s} className="card space-y-2 !p-4">
            <h3 className="text-sm font-semibold">{aan ? k : k.split(/:\s/)[0]}</h3>
            <textarea className="input min-h-20 text-sm" value={teksten[s]} disabled={aan !== null} onChange={(e) => setTeksten(teksten.map((t, j) => (j === s ? e.target.value : t)))} aria-label={`Jouw antwoord bij ${k}`} />
            {aan && <Rooster bouwstenen={idx.map((i) => o.bouwstenen[i])} aan={idx.flatMap((i, j) => (aan.includes(i) ? [j] : []))} zet={bewaard ? undefined : (n) => setAan([...aan.filter((i) => !idx.includes(i)), ...n.map((j) => idx[j])])} alleenLezen={bewaard} />}
          </div>
        )
      })}
      <Woordteller tekst={alles} limiet={o.woordlimiet} />
      {!aan ? <button className="btn btn-primary" onClick={beoordeel}>Beoordeel per onderdeel</button> : !bewaard ? (
        <p className="flex flex-wrap items-center gap-3"><b>Totaal: {nl(roosterFractie(o.bouwstenen, aan) * 10)} / 10</b><button className="btn btn-primary" onClick={() => { setBewaard(true); void bewaarOpen(o, aan, Date.now() - start, alles) }}>Bevestig mijn score</button></p>
      ) : <Model o={o} aan={aan} />}
    </div>
  )
}

/** Opbouw: per onderdeel de beste zin (keuzes), en bij de visgraat de oorzaken op de juiste graat. */
function Opbouw({ o }: { o: OpenVraag }) {
  const keuzes = useMemo(() => o.keuzes.map((k) => ({ ...k, volgorde: schud(k.opties.map((_, i) => i), Math.random) })), [o])
  const oorzaken = useMemo(() => schud(o.oorzaken.map((x, i) => ({ ...x, i })), Math.random), [o])
  const graten = useMemo(() => [...new Set(o.oorzaken.map((x) => x.graat))], [o])
  const [kies, setKies] = useState<(number | null)[]>(() => o.keuzes.map(() => null))
  const [graat, setGraat] = useState<(string | null)[]>(() => o.oorzaken.map(() => null))
  const [toon, setToon] = useState(false)
  if (!keuzes.length && !oorzaken.length) return <p className="text-sm text-slate-500">Voor deze casus is er (nog) geen opbouwoefening. Gebruik Skelet.</p>
  const goedK = kies.filter((x, i) => x === o.keuzes[i].juist).length
  const goedO = graat.filter((g, i) => g === o.oorzaken[i].graat).length
  return (
    <div className="space-y-4">
      {keuzes.length > 0 && <p className="text-sm text-slate-600 dark:text-slate-400">Kies per onderdeel de zin die het best in je antwoord past (toegepast op deze casus).</p>}
      {keuzes.map((k, n) => (
        <fieldset key={n} className="card space-y-2 !p-4">
          <legend className="text-sm font-semibold">{o.skelet[k.skelet]?.split(/:\s/)[0]}</legend>
          {k.volgorde.map((i) => {
            const gekozen = kies[n] === i
            const kl = toon ? (i === k.juist ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30' : gekozen ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/30' : 'border-slate-200 dark:border-slate-700') : gekozen ? 'border-teal-600 ring-1 ring-teal-600' : 'border-slate-200 dark:border-slate-700'
            return (
              <button key={i} type="button" disabled={toon} onClick={() => setKies(kies.map((x, j) => (j === n ? i : x)))} className={`block w-full rounded-lg border px-3 py-2 text-left text-sm ${kl}`}>
                <Md tekst={k.opties[i]} />
                {toon && k.waarom?.[i] && <span className="mt-1 block text-xs text-slate-600 dark:text-slate-400">{k.waarom[i]}</span>}
              </button>
            )
          })}
        </fieldset>
      ))}
      {oorzaken.length > 0 && (
        <div className="card space-y-2 !p-4">
          <h3 className="font-semibold">Leg elke oorzaak op de juiste graat</h3>
          <ul className="space-y-2">
            {oorzaken.map((x) => (
              <li key={x.i} className={`rounded-lg border px-3 py-2 text-sm ${toon ? (graat[x.i] === x.graat ? 'border-emerald-500' : 'border-rose-500') : 'border-slate-200 dark:border-slate-700'}`}>
                <p>{x.tekst}</p>
                <div className="mt-1 flex flex-wrap gap-1">
                  {graten.map((g) => <button key={g} type="button" disabled={toon} aria-pressed={graat[x.i] === g} onClick={() => setGraat(graat.map((y, j) => (j === x.i ? g : y)))} className={`rounded-md border px-2 py-0.5 text-xs ${graat[x.i] === g ? 'border-teal-600 bg-teal-600 text-white' : toon && x.graat === g ? 'border-emerald-500 text-emerald-700 dark:text-emerald-300' : 'border-slate-300 dark:border-slate-600'}`}>{g}</button>)}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
      {!toon ? <button className="btn btn-primary" onClick={() => setToon(true)}>Controleer</button> : (
        <div className="space-y-3">
          <p className="font-semibold">{keuzes.length > 0 && `${goedK} van ${keuzes.length} zinnen juist. `}{oorzaken.length > 0 && `${goedO} van ${oorzaken.length} oorzaken op de juiste graat.`}</p>
          <Model o={o} />
        </div>
      )}
    </div>
  )
}

type Niveau = 'blurten' | 'skelet' | 'opbouw'
export function OpenDetail() {
  const { id = '' } = useParams()
  const o = OPEN_BY_ID.get(id)
  const [niveau, setNiveau] = useState<Niveau>('blurten')
  const [nr, setNr] = useState(0)
  if (!o) return <p>Open vraag niet gevonden. <Link className="underline" to="/mpv/open">Terug</Link></p>
  const zelfde = OPEN.filter((x) => x.type === o.type)
  const volgende = zelfde[(zelfde.indexOf(o) + 1) % zelfde.length]
  return (
    <article className="space-y-4">
      <p className="text-sm"><Link className="underline" to="/mpv/open">Open vragen</Link> · {OPEN_LABEL[o.type as OpenType]}</p>
      <PaginaTitel>{OPEN_LABEL[o.type as OpenType]}</PaginaTitel>
      <OpenLabels o={o} />
      <div className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800/60"><Md tekst={o.casus} /></div>
      <div className="font-semibold"><Md tekst={o.vraag} /></div>
      <div className="flex flex-wrap gap-2" role="tablist">
        {(['blurten', 'skelet', 'opbouw'] as Niveau[]).map((n) => <button key={n} role="tab" aria-selected={niveau === n} className={`btn ${niveau === n ? 'btn-primary' : ''}`} onClick={() => { setNiveau(n); setNr(nr + 1) }}>{n === 'blurten' ? 'Blurten' : n === 'skelet' ? 'Skelet' : 'Opbouw'}</button>)}
      </div>
      {niveau === 'blurten' && <Blurten key={`${o.id}${nr}`} o={o} />}
      {niveau === 'skelet' && <Skelet key={`${o.id}${nr}`} o={o} />}
      {niveau === 'opbouw' && <Opbouw key={`${o.id}${nr}`} o={o} />}
      <BronLinks bron={o.bron} />
      {o.z2 && <p className="text-xs text-slate-500">Uitgewerkt in {o.z2}</p>}
      {volgende && volgende !== o && <Link className="btn" to={`/mpv/open/${volgende.id}`}>Volgende casus van dit type</Link>}
    </article>
  )
}
