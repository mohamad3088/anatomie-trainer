// Casussimulator: één patiënt die evolueert; per stap aanvullende info en vragen; de volgende stap pas na de antwoorden.
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import { PaginaTitel } from '../../../components/Pagina'
import { db } from '../../../lib/db'
import Md from '../../epidemiologie/ui/Md'
import { CASUSSEN, CASUS_BY_ID, HERKOMST_LABEL, casusKaart } from '../bank'
import { schud } from '../gen/basis'
import { bewaar, ratingVan } from '../kaarten'
import { leegAntwoord, scoreCasus, type CasusAntwoord } from '../score'
import type { Casus } from '../schema'
import { ONDERDEEL_LABEL, type Onderdeel } from '../types'
import { CasusStart, CasusVraagView, StapLabo, ingevuld, metVoorvink } from '../ui/Casus'
import { BronLink, Labels } from '../ui/Vragen'

const GROEPEN: Casus['herkomst'][] = ['examen', 'klinisch-college', 'les', 'variant']
/** Titel zonder "Variant:" en met een hoofdletter. */
export const casusTitel = (c: Casus) => { const t = c.titel.replace(/^Variant:\s*/i, ''); return t.charAt(0).toUpperCase() + t.slice(1) }
/** Onderdelen van de stappen, zonder dezelfde twee keer na elkaar. */
const route = (c: Casus) => c.stappen.map((s) => ONDERDEEL_LABEL[s.onderdeel as Onderdeel]).filter((o, i, l) => i === 0 || o !== l[i - 1]).join(' → ')

export function CasussenLijst() {
  const [gedaan, setGedaan] = useState<Map<string, number>>(new Map())
  useEffect(() => {
    void db.logs.where('kaartId').startsWith('zt:cs:').toArray().then((logs) => {
      const m = new Map<string, number>()
      for (const c of CASUSSEN) {
        const ids = new Set(c.stappen.flatMap((s) => s.vragen.map((v) => casusKaart(v.id))))
        const eigen = logs.filter((l) => ids.has(l.kaartId))
        if (eigen.length) m.set(c.id, eigen.reduce((s, l) => s + l.punten, 0) / eigen.length)
      }
      setGedaan(m)
    })
  }, [])
  return (
    <div className="space-y-5">
      <PaginaTitel>Casussen</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Zoals op het examen: één patiënt die evolueert. Elke prof geeft aanvullende informatie en stelt eigen vragen (± 30 punten samen). Je ziet de volgende stap pas als je de vorige beantwoordde. Varianten zijn samengesteld uit stukken van de samenvatting.</p>
      {GROEPEN.map((g) => {
        const lijst = CASUSSEN.filter((c) => c.herkomst === g)
        if (!lijst.length) return null
        return (
          <section key={g} className="space-y-2">
            <h2 className="text-lg font-semibold">{g === 'variant' ? 'Varianten' : HERKOMST_LABEL[g]}</h2>
            <ul className="grid gap-2 sm:grid-cols-2">
              {lijst.map((c) => (
                <li key={c.id}>
                  <Link to={`/zorg/casussen/${c.id}`} className="card flex h-full flex-col gap-2 !p-4 hover:border-teal-500">
                    <span className="font-semibold">{casusTitel(c)}</span>
                    <Labels jaren={c.jaren} variant={c.herkomst === 'variant'} twijfel={c.teControleren} />
                    <span className="mt-auto text-xs text-slate-500">
                      {route(c)} · {c.stappen.reduce((n, s) => n + s.vragen.length, 0)} vragen
                      {gedaan.has(c.id) && <> · gemiddeld {Math.round(100 * gedaan.get(c.id)!)} %</>}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}

export function CasusSimulator() {
  const { id = '' } = useParams()
  const c = CASUS_BY_ID.get(id)
  const [nr, setNr] = useState(0)
  if (!c) return <p>Casus niet gevonden. <Link className="underline" to="/zorg/casussen">Terug</Link></p>
  return <Simulatie key={`${id}-${nr}`} c={c} opnieuw={() => setNr(nr + 1)} />
}

function Simulatie({ c, opnieuw }: { c: Casus; opnieuw: () => void }) {
  const vragen = useMemo(() => c.stappen.flatMap((s, si) => s.vragen.map((v) => ({ v, si }))), [c])
  const [antw, setAntw] = useState<CasusAntwoord[]>(() => vragen.map(({ v }) => leegAntwoord(v, (a) => schud(a, Math.random))))
  const [pos, setPos] = useState(0)
  const [gecontroleerd, setGecontroleerd] = useState(false)
  const [scores, setScores] = useState<number[]>([])
  const [start, setStart] = useState(Date.now())
  const klaar = pos >= vragen.length
  const huidigeStap = klaar ? c.stappen.length : vragen[pos].si
  const zet = (i: number) => (a: CasusAntwoord) => setAntw((x) => x.map((y, j) => (j === i ? a : y)))
  const volgende = () => {
    const { v } = vragen[pos]
    const f = scoreCasus(v, antw[pos])
    setScores([...scores, f])
    void bewaar(casusKaart(v.id), { rating: ratingVan(f), punten: f, ms: Date.now() - start }, 'oefenen')
    setGecontroleerd(false)
    setStart(Date.now())
    setPos(pos + 1)
  }
  return (
    <article className="space-y-4">
      <p className="text-sm"><Link className="underline" to="/zorg/casussen">Casussen</Link> · {HERKOMST_LABEL[c.herkomst]}</p>
      <PaginaTitel>{casusTitel(c)}</PaginaTitel>
      <Labels jaren={c.jaren} variant={c.herkomst === 'variant'} twijfel={c.teControleren} extra={c.z2.length ? <span className="chip">Z2 vraag {c.z2.join(', ')}</span> : undefined} />
      <section className="card space-y-2 !p-4"><h2 className="font-semibold">De patiënt</h2><CasusStart c={c} /></section>
      {c.stappen.slice(0, huidigeStap + 1).map((s, si) => {
        const indexen = vragen.flatMap((x, i) => (x.si === si ? [i] : []))
        return (
          <section key={si} className="space-y-3">
            <h2 className="flex items-center gap-2 text-lg font-semibold"><span className="chip">{ONDERDEEL_LABEL[s.onderdeel as Onderdeel]}</span>{s.titel}</h2>
            {s.info && <div className="rounded-lg border-l-4 border-teal-500 bg-teal-50/60 px-3 py-2 text-sm dark:bg-teal-950/30"><Md tekst={s.info} /></div>}
            <StapLabo labo={(s as { labo?: unknown }).labo} />
            {indexen.filter((i) => i <= pos).map((i) => {
              const actief = i === pos
              return (
                <div key={i} className="card space-y-3 !p-4">
                  <CasusVraagView v={vragen[i].v} a={antw[i]} zet={actief && (!gecontroleerd || vragen[i].v.vorm === 'kortopen') ? zet(i) : undefined} toon={!actief || gecontroleerd} />
                  {actief && !gecontroleerd && (
                    <button className="btn btn-primary" disabled={!ingevuld(vragen[i].v, antw[i])} onClick={() => { setAntw((x) => x.map((y, j) => (j === i ? metVoorvink(vragen[i].v, y) : y))); setGecontroleerd(true) }}>Controleer</button>
                  )}
                  {actief && gecontroleerd && (
                    <button className="btn btn-primary" onClick={volgende}>{vragen[i].v.vorm === 'kortopen' ? 'Bevestig en ga verder' : i + 1 < vragen.length && vragen[i + 1].si !== si ? 'Naar de volgende stap' : i + 1 >= vragen.length ? 'Casus afronden' : 'Volgende vraag'} <Icoon naam="ArrowRight" size={16} /></button>
                  )}
                </div>
              )
            })}
          </section>
        )
      })}
      {klaar && (
        <section className="card space-y-2 text-center">
          <p className="text-2xl font-bold">{Math.round((100 * scores.reduce((s, x) => s + x, 0)) / Math.max(1, scores.length))} %</p>
          <p className="text-sm text-slate-600 dark:text-slate-400">Rode draad: behandel causaal én supportief, herken shock, en verantwoord elke keuze met de voor- en nadelen bij déze patiënt.</p>
          <div className="flex justify-center gap-2"><button className="btn btn-primary" onClick={opnieuw}>Opnieuw</button><Link className="btn" to="/zorg/casussen">Andere casus</Link></div>
        </section>
      )}
      {/* de bronnen pas na de casus: ze noemen de diagnose */}
      {klaar && <BronLink bron={c.bron} />}
    </article>
  )
}
