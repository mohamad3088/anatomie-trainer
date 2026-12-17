// Hoofdvragen-trainer: overzicht per onderdeel, en per hoofdvraag drie niveaus (Blurten, Skelet, Opbouw) met rooster op 10.
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { PaginaTitel } from '../../../components/Pagina'
import Md from '../../epidemiologie/ui/Md'
import { HOOFDVRAGEN, HOOFDVRAAG_BY_ID, bouwsteenKaart, hoofdvraagKaart, isEigen, type Bouwsteen } from '../bank'
import { schud } from '../gen/basis'
import { BEHEERST, dekking, laatsteScores } from '../hoofdvraag'
import { bewaar, ratingVan } from '../kaarten'
import { roosterFractie, voorgevinkt } from '../score'
import type { Hoofdvraag } from '../schema'
import { ONDERDEEL_LABEL, type Onderdeel } from '../types'
import { Volgorde } from '../ui/Volgorde'
import { BronLink, Labels, Rooster } from '../ui/Vragen'

const nl = (x: number) => String(Math.round(x * 10) / 10).replace('.', ',')
const titel = (h: Hoofdvraag) => h.vraag.split(/(?<=[.?])\s/)[0]

export function HoofdvragenLijst() {
  const [scores, setScores] = useState<Map<string, { punten: number; ts: number; aantal: number }> | null>(null)
  useEffect(() => void laatsteScores().then(setScores), [])
  if (!scores) return <p>Laden…</p>
  const d = dekking(scores)
  const groepen: Onderdeel[] = ['ANE', 'IZ', 'HK', 'SEM']
  return (
    <div className="space-y-5">
      <PaginaTitel>Hoofdvragen</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        Per onderdeel komt één "bespreek"-vraag (max. 2 bladzijden). Elke hoofdvraag heeft een rooster van bouwstenen op 10. Drie niveaus: <b>Blurten</b> (alles opschrijven, dan afvinken), <b>Skelet</b> (per kop invullen) en <b>Opbouw</b> (de bouwstenen in volgorde slepen).
        Je beheerst <b>{d.beheerst} van de {d.totaal}</b> standaardhoofdvragen (laatste score ≥ 8/10).
      </p>
      {groepen.map((o) => {
        const lijst = HOOFDVRAGEN.filter((h) => h.onderdeel === o).sort((a, b) => Number(isEigen(a)) - Number(isEigen(b)) || (b.herhaal ?? 0) - (a.herhaal ?? 0))
        if (!lijst.length) return null
        return (
          <section key={o} className="space-y-2">
            <h2 className="text-lg font-semibold">{ONDERDEEL_LABEL[o]}</h2>
            <ul className="grid gap-2 sm:grid-cols-2">
              {lijst.map((h) => {
                const s = scores.get(h.id)
                return (
                  <li key={h.id}>
                    <Link to={`/zorg/hoofdvragen/${h.id}`} className="card flex h-full flex-col gap-2 !p-4 hover:border-teal-500">
                      <span className="font-semibold">{titel(h)}</span>
                      <Labels jaren={h.jaren} herhaal={h.herhaal} eigen={isEigen(h)} twijfel={h.teControleren} />
                      <span className="mt-auto text-xs text-slate-500">
                        {s ? <>Laatste score <b className={s.punten >= BEHEERST ? 'text-emerald-600 dark:text-emerald-400' : ''}>{nl(s.punten * 10)}/10</b> · {s.aantal}× geoefend</> : 'Nog niet geoefend'}
                      </span>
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

type Niveau = 'blurten' | 'skelet' | 'opbouw'

/** Score bewaren: de hoofdvraag (log) en elke bouwsteen (FSRS: aangevinkt = goed, gemist = opnieuw). */
async function bewaarRooster(h: Hoofdvraag, aan: number[], ms: number, tekst: string) {
  const f = roosterFractie(h.bouwstenen as Bouwsteen[], aan)
  await bewaar(hoofdvraagKaart(h.id), { rating: ratingVan(f), punten: f, ms, gegeven: tekst.slice(0, 2000) }, 'oefenen')
  for (const [i, b] of h.bouwstenen.entries()) await bewaar(bouwsteenKaart(b.id), { rating: aan.includes(i) ? 3 : 1, punten: aan.includes(i) ? 1 : 0, ms: 0 }, 'oefenen')
}

function Gemist({ h, aan }: { h: Hoofdvraag; aan: number[] }) {
  const gemist = h.bouwstenen.filter((_, i) => !aan.includes(i))
  return (
    <div className="space-y-2">
      {gemist.length > 0 && (
        <div className="card space-y-2 !p-4">
          <h3 className="font-semibold">Wat je miste</h3>
          <ul className="space-y-2 text-sm">
            {gemist.map((b) => (
              <li key={b.id} className="space-y-1 border-l-2 border-rose-400 pl-2"><Md tekst={`**${b.kop ?? ''}** ${b.tekst}`} />{b.bron && <BronLink bron={b.bron} h={h.hoofdstuk} />}</li>
            ))}
          </ul>
        </div>
      )}
      <details className="card !p-4 text-sm"><summary className="cursor-pointer font-semibold">Modelantwoord</summary><div className="mt-2"><Md tekst={h.modelantwoord} /></div></details>
    </div>
  )
}

function Blurten({ h }: { h: Hoofdvraag }) {
  const [tekst, setTekst] = useState('')
  const [aan, setAan] = useState<number[] | null>(null)
  const [bewaard, setBewaard] = useState(false)
  const [start] = useState(Date.now())
  const bs = h.bouwstenen as Bouwsteen[]
  return (
    <div className="space-y-3">
      <textarea className="input min-h-56" value={tekst} onChange={(e) => setTekst(e.target.value)} disabled={aan !== null} placeholder="Schrijf alles wat je weet, zoals op het examen (max. 2 bladzijden)…" aria-label="Jouw antwoord" />
      {aan === null ? (
        <div className="flex flex-wrap items-center gap-3">
          <button className="btn btn-primary" onClick={() => setAan(voorgevinkt(tekst, bs))}>Ik ben klaar</button>
          <span className="text-xs text-slate-500">Op papier geschreven? Laat het vak leeg en klik meteen.</span>
        </div>
      ) : (
        <>
          <p className="text-sm text-slate-600 dark:text-slate-400">{tekst.trim() ? 'Voorgevinkt via trefwoorden. Controleer zelf: vink aan wat echt in je antwoord staat, vink af wat er niet staat.' : 'Vink aan wat op je papier staat.'}</p>
          <Rooster bouwstenen={bs} aan={aan} zet={bewaard ? undefined : setAan} alleenLezen={bewaard} />
          {!bewaard ? <button className="btn btn-primary" onClick={() => { setBewaard(true); void bewaarRooster(h, aan, Date.now() - start, tekst) }}>Bevestig mijn score</button> : <Gemist h={h} aan={aan} />}
        </>
      )}
    </div>
  )
}

function Skelet({ h }: { h: Hoofdvraag }) {
  const [teksten, setTeksten] = useState<Record<string, string>>({})
  const [aan, setAan] = useState<number[] | null>(null)
  const [bewaard, setBewaard] = useState(false)
  const [start] = useState(Date.now())
  const bs = h.bouwstenen as Bouwsteen[]
  const koppen = [...h.skelet, ...(bs.some((b) => !b.kop || !h.skelet.includes(b.kop)) ? ['Overige'] : [])]
  const kopVan = (b: Bouwsteen) => (b.kop && h.skelet.includes(b.kop) ? b.kop : 'Overige')
  const beoordeel = () => setAan(bs.flatMap((b, i) => (voorgevinkt(teksten[kopVan(b)] ?? '', [b]).length ? [i] : [])))
  return (
    <div className="space-y-3">
      {koppen.map((k) => {
        const idx = bs.flatMap((b, i) => (kopVan(b) === k ? [i] : []))
        const max = idx.reduce((s, i) => s + bs[i].gewicht, 0)
        const behaald = (aan ?? []).filter((i) => idx.includes(i)).reduce((s, i) => s + bs[i].gewicht, 0)
        return (
          <div key={k} className="card space-y-2 !p-4">
            <div className="flex items-baseline justify-between gap-2"><h3 className="font-semibold">{k}</h3><span className="text-xs tabular-nums text-slate-500">{aan ? `${nl(behaald)} / ${nl(max)}` : `${nl(max)} punten`}</span></div>
            <textarea className="input min-h-20 text-sm" value={teksten[k] ?? ''} disabled={aan !== null} onChange={(e) => setTeksten({ ...teksten, [k]: e.target.value })} aria-label={`Jouw antwoord bij ${k}`} />
            {aan && <Rooster bouwstenen={idx.map((i) => bs[i])} aan={idx.flatMap((i, j) => (aan.includes(i) ? [j] : []))} zet={bewaard ? undefined : (n) => setAan([...aan.filter((i) => !idx.includes(i)), ...n.map((j) => idx[j])])} alleenLezen={bewaard} />}
          </div>
        )
      })}
      {!aan ? <button className="btn btn-primary" onClick={beoordeel}>Beoordeel per kop</button> : !bewaard ? (
        <p className="flex flex-wrap items-center gap-3"><b>Totaal: {nl(roosterFractie(bs, aan) * 10)} / 10</b><button className="btn btn-primary" onClick={() => { setBewaard(true); void bewaarRooster(h, aan, Date.now() - start, Object.values(teksten).join('\n')) }}>Bevestig mijn score</button></p>
      ) : <Gemist h={h} aan={aan} />}
    </div>
  )
}

function Opbouw({ h }: { h: Hoofdvraag }) {
  const juist = useMemo(() => h.bouwstenen.map((b) => b.id), [h])
  const [volgorde, setVolgorde] = useState(() => {
    let s = schud(juist, Math.random)
    for (let i = 0; i < 5 && s.every((x, j) => x === juist[j]); i++) s = schud(juist, Math.random)
    return s
  })
  const [toon, setToon] = useState(false)
  const kop = (id: string) => h.bouwstenen.find((x) => x.id === id)?.kop ?? id
  // dezelfde kop op die plaats telt als juist (twee bouwstenen van één kop omwisselen is geen fout)
  const gelijk = (a: string, b: string) => a === b || kop(a) === kop(b)
  // de kop pas na de controle tonen (en niet als eerste woord van de tekst): anders verraadt hij de volgorde
  const tekst = (id: string) => {
    const b = h.bouwstenen.find((x) => x.id === id)!
    const kaal = b.kop ? b.tekst.replace(new RegExp(`^${b.kop.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*[:–-]\\s*`, 'i'), '') : b.tekst
    return <Md tekst={toon && b.kop ? `**${b.kop}** ${kaal}` : kaal} />
  }
  const goed = volgorde.filter((x, i) => gelijk(x, juist[i])).length
  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-600 dark:text-slate-400">Sleep de bouwstenen in een logische volgorde voor je antwoord (of gebruik de pijltjes).</p>
      <Volgorde items={volgorde} zet={setVolgorde} toon={toon} juist={juist} render={tekst} gelijk={gelijk} />
      {!toon ? <button className="btn btn-primary" onClick={() => setToon(true)}>Controleer</button> : (
        <div className="flex flex-wrap items-center gap-3">
          <b>{goed} van {juist.length} op de juiste plaats.</b>
          <button className="btn" onClick={() => { setVolgorde(schud(juist, Math.random)); setToon(false) }}>Opnieuw</button>
        </div>
      )}
    </div>
  )
}

export function HoofdvraagDetail() {
  const { id = '' } = useParams()
  const h = HOOFDVRAAG_BY_ID.get(id)
  const [niveau, setNiveau] = useState<Niveau>('blurten')
  const [nr, setNr] = useState(0)
  if (!h) return <p>Hoofdvraag niet gevonden. <Link className="underline" to="/zorg/hoofdvragen">Terug</Link></p>
  return (
    <article className="space-y-4">
      <p className="text-sm"><Link className="underline" to="/zorg/hoofdvragen">Hoofdvragen</Link> · {ONDERDEEL_LABEL[h.onderdeel as Onderdeel]} · H{h.hoofdstuk}</p>
      <PaginaTitel>{titel(h)}</PaginaTitel>
      {h.vraag.trim() !== titel(h).trim() && <Md tekst={h.vraag} />}
      <Labels jaren={h.jaren} herhaal={h.herhaal} eigen={isEigen(h)} twijfel={h.teControleren} extra={h.z2.length ? <span className="chip">Z2 vraag {h.z2.join(', ')}</span> : undefined} />
      {h.varianten.length > 0 && <details className="text-sm"><summary className="cursor-pointer">Andere formuleringen ({h.varianten.length})</summary><ul className="mt-1 list-disc pl-5">{h.varianten.map((v, i) => <li key={i}>{v}</li>)}</ul></details>}
      <div className="flex flex-wrap gap-2" role="tablist">
        {(['blurten', 'skelet', 'opbouw'] as Niveau[]).map((n) => <button key={n} role="tab" aria-selected={niveau === n} className={`btn ${niveau === n ? 'btn-primary' : ''}`} onClick={() => { setNiveau(n); setNr(nr + 1) }}>{n === 'blurten' ? 'Blurten' : n === 'skelet' ? 'Skelet' : 'Opbouw'}</button>)}
      </div>
      {niveau === 'blurten' && <Blurten key={nr} h={h} />}
      {niveau === 'skelet' && <Skelet key={nr} h={h} />}
      {niveau === 'opbouw' && <Opbouw key={nr} h={h} />}
      <BronLink bron={h.bron} h={h.hoofdstuk} />
    </article>
  )
}
