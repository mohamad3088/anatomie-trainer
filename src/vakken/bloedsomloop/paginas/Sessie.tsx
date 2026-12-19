// Dagelijkse sessie: FSRS per vraag (bank en oude examens) en per trainerconcept (telkens een nieuwe variant),
// door elkaar over de vier delen (plan.ts). Vooraf zie je hoeveel en hoe lang.
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import { PaginaTitel, SessieKader, SessieKlaar } from '../../../components/Pagina'
import VraagRunner, { type Resultaat } from '../../../components/VraagRunner'
import { db } from '../../../lib/db'
import { mulberry32, type Vraag } from '../../../lib/questions'
import { logVan, nieuweKaart, pasToe } from '../../../lib/srs'
import { useApp } from '../../../state'
import { SPEC_BY_ID, maakBloedKaart } from '../kaarten'
import { laadPlan } from '../laad'
import { gegevenVan, logTrainer, planConcept } from '../logboek'
import { useBloedInstellingen } from '../opslag'
import { conceptRating, type BloedPlan, type SessieItem } from '../plan'
import { OpgaveKaart, type Uitslag } from '../trainers/OefenOpgave'
import { generatorVan } from '../trainers/register'
import type { Opgave } from '../trainers/types'
import { TEKEN } from '../ui/TrainerBeeld'

type Huidig = { i: number; vraag?: Vraag; opgave?: Opgave }

const nieuwZaad = () => Math.floor(Math.random() * 2 ** 31)

export default function BloedSessie() {
  const { ctx, inst: algemeen } = useApp()
  const [inst, , instKlaar] = useBloedInstellingen()
  const [plan, setPlan] = useState<BloedPlan | null>(null)
  const [rij, setRij] = useState<SessieItem[] | null>(null)
  const [i, setI] = useState(0)
  const [huidig, setHuidig] = useState<Huidig | null>(null)
  const [uitslag, setUitslag] = useState<Uitslag | null>(null)
  const [stand, setStand] = useState({ juist: 0, fout: 0, nieuw: 0 })
  const ms = useRef(0)
  const begin = useRef(Date.now())
  /** al beoordeeld in deze sessie (kaart of concept): een herhaling telt niet opnieuw voor FSRS */
  const beoordeeld = useRef(new Set<string>())

  useEffect(() => {
    if (instKlaar) void laadPlan(inst).then(setPlan)
  }, [instKlaar])

  const item = rij?.[i]
  useEffect(() => {
    if (!item) return setHuidig(null)
    setUitslag(null)
    begin.current = Date.now()
    if (item.soort === 'kaart') {
      const spec = SPEC_BY_ID.get(item.id)
      const vraag = spec ? maakBloedKaart(spec, { rng: mulberry32(nieuwZaad()) }) : null
      // een kaart die niet te maken is: overslaan
      if (!vraag) return setI((x) => x + 1)
      setHuidig({ i, vraag })
    } else {
      const g = generatorVan(`bl:gen:${item.generator}`)
      let o: Opgave | null
      try {
        o = g ? g.maak(mulberry32(nieuwZaad()), item.moeilijkheid) : null
      } catch {
        o = null
      }
      if (!o) return setI((x) => x + 1)
      setHuidig({ i, opgave: o })
    }
  }, [item, i])
  if (!plan) return <p>Laden…</p>

  if (!rij) {
    return (
      <div className="space-y-4">
        <PaginaTitel>Dagelijkse sessie</PaginaTitel>
        {plan.items.length ? (
          <div className="card space-y-3">
            <p className="text-3xl font-bold">{plan.items.length} <span className="text-base font-semibold text-slate-500">opgaven · ongeveer {plan.minuten} min</span></p>
            <ul className="flex flex-wrap gap-2 text-sm">
              <li className="chip">{plan.herhalen} te herhalen</li>
              <li className="chip">{plan.nieuw} nieuw</li>
              {plan.zwak > 0 && <li className="chip">{plan.zwak} zwakke punten</li>}
              <li className="chip"><Icoon naam="Activity" size={14} />{plan.trainers} trainer-opgaven</li>
            </ul>
            <p className="text-sm text-slate-600 dark:text-slate-400">Vragen uit de vragenbank en de oude examens plannen zich per vraag; de trainers per concept, met elke dag een nieuwe variant. Nieuwe vragen: klassiekers eerst, om beurt over fysiologie, biofysica, morfologie en bloed en hemostase.</p>
            <button className="btn btn-primary !px-6" onClick={() => setRij(plan.items)}><Icoon naam="CirclePlay" size={16} />Start</button>
          </div>
        ) : (
          <div className="card space-y-2">
            <p className="font-semibold">Niets te doen vandaag.</p>
            <p className="text-sm"><Link className="underline" to="/bloed/oefenen">Oefen vrij</Link> of doe een <Link className="underline" to="/bloed/examen">proefexamen</Link>.</p>
          </div>
        )}
        <p className="text-xs text-slate-500">Nieuwe vragen per dag ({inst.nieuwPerDag}), nieuwe trainerconcepten ({inst.conceptenPerDag}) en het maximum per sessie ({inst.maxPerSessie}) stel je in op de startpagina.</p>
      </div>
    )
  }

  if (!item)
    return (
      <div className="card space-y-3 text-center">
        <SessieKlaar res={{ totaal: stand.juist + stand.fout, juist: stand.juist, fout: stand.fout, nieuw: stand.nieuw, ms: ms.current }} eenheid="opgaven" />
        <div className="flex justify-center gap-2">
          <Link to="/bloed" className="btn btn-primary">Terug naar start</Link>
          <Link to="/bloed/rapport" className="btn">Rapport</Link>
        </div>
      </div>
    )

  const volgende = () => {
    setI((x) => x + 1)
    window.scrollTo(0, 0)
  }
  /** fout of nog aan het leren: nog eens achteraan in deze sessie (één keer) */
  const herhaalLater = (it: SessieItem) => setRij((r) => (r && r.filter((x) => x === it).length < 2 ? [...r.slice(0, i + 5), it, ...r.slice(i + 5)] : r))

  const kaartKlaar = async (r: Resultaat) => {
    const spec = SPEC_BY_ID.get(item.id)
    if (!spec) return volgende()
    const nu = new Date()
    ms.current += r.ms
    const eerste = !beoordeeld.current.has(spec.id)
    await db.logs.add(logVan(spec, r.rating, r.b.punten, r.ms, 'sessie', nu, r.gegevenId))
    if (eerste) {
      beoordeeld.current.add(spec.id)
      setStand((s) => ({ ...s, [r.b.oordeel === 'juist' ? 'juist' : 'fout']: s[r.b.oordeel === 'juist' ? 'juist' : 'fout'] + 1 }))
      const oud = await db.kaarten.get(spec.id)
      if (!oud) setStand((s) => ({ ...s, nieuw: s.nieuw + 1 }))
      await db.kaarten.put(pasToe(oud ?? nieuweKaart(spec, nu), r.rating, nu, algemeen.retentie).rec)
      if (r.rating === 1) herhaalLater(item)
    }
    volgende()
  }

  const opgaveKlaar = async (u: Uitslag) => {
    setUitslag(u)
    const tijd = Date.now() - begin.current
    ms.current += tijd
    const rating = conceptRating(u.punten, u.max)
    await logTrainer(u.opgave, u.max ? u.punten / u.max : 0, rating, 'sessie', gegevenVan(u.opgave, u.fouten, u.gegeven.at(-1)), tijd)
    if (item.soort === 'trainer' && !beoordeeld.current.has(item.id)) {
      beoordeeld.current.add(item.id)
      setStand((s) => ({ ...s, [u.juist ? 'juist' : 'fout']: s[u.juist ? 'juist' : 'fout'] + 1, nieuw: s.nieuw + (item.reden === 'nieuw' ? 1 : 0) }))
      await planConcept(u.opgave, rating, algemeen.retentie)
    }
  }

  return (
    <SessieKader positie={i + 1} totaal={rij.length} stand={stand} herhalingen={Math.max(0, rij.length - plan.items.length)} zonderKaart={item.soort === 'trainer'}>
      {huidig?.i === i && huidig.vraag && <VraagRunner key={`${item.id}-${i}`} vraag={huidig.vraag} ctx={ctx} onKlaar={kaartKlaar} />}
      {huidig?.i === i && huidig.opgave && (
        <div className="space-y-3">
          <p className="kicker">Trainer · {huidig.opgave.concept.replace(/-/g, ' ')}</p>
          <OpgaveKaart key={`${item.id}-${i}`} opgave={huidig.opgave} tekenBeeld={item.soort === 'trainer' ? TEKEN[item.trainer] : undefined} onKlaar={opgaveKlaar} />
          {uitslag && <button className="btn btn-primary" onClick={volgende}>Volgende<Icoon naam="ArrowRight" size={16} /></button>}
        </div>
      )}
    </SessieKader>
  )
}
