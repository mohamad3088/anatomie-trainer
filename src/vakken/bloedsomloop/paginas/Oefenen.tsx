// Oefenen op de vragenbank en de oude examens (fase 2). Stap 1 hoofdstuk (OnderwerpKiezer), stap 2 filters (deel/docent,
// vorm, vaardigheid, herkomst, jaartal, klassiekers, te controleren), dan een reeks in de gedeelde SessieRunner
// (modus "oefenen": alleen gelogd, geen herhaalschema; de sessie met FSRS komt in fase 4).
// URL: ?hoofdstuk=BL4, ?sectie=<sectie-id>, ?vorm=open|kernfeit|…, ?herkomst=oud
// Fase 4: ook een trainerconcept kiezen (?concept=bl:concept:<trainer>:<concept>): opgaven van de generatoren met dat
// concept, met de tekening van de trainer; elk antwoord wordt gelogd (trainerstatistiek in het rapport), geen FSRS.
import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AantalVeld, OefenStart, OnderwerpKiezer, StopKnop } from '../../../components/Oefen'
import { PaginaTitel, SessieKlaar, Stap, StapKop } from '../../../components/Pagina'
import SessieRunner, { type Samenvatting } from '../../../components/SessieRunner'
import Icoon from '../../../components/Icoon'
import { db } from '../../../lib/db'
import { shuffle } from '../../../lib/questions'
import { LEERSTOF, deelVan, kort, sectieTitel } from '../inhoud'
import { BLOED_SPECS, VAARDIGHEID_LABEL, VORM_LABEL, type BloedSpec, type BloedVorm } from '../kaarten'
import { CONCEPTEN, CONCEPT_PER_ID } from '../laad'
import { gegevenVan, logTrainer } from '../logboek'
import { conceptRating } from '../plan'
import { OefenOpgave } from '../trainers/OefenOpgave'
import { ALLE_GENERATOREN } from '../trainers/register'
import { TRAINERS } from '../trainers/trainers'
import type { Vaardigheid } from '../trainers/types'
import { TEKEN } from '../ui/TrainerBeeld'

const DELEN = ['Fysiologie', 'Biofysica', 'Morfologie', 'Bloed en hemostase']
const DOCENT: Record<string, string> = Object.fromEntries(LEERSTOF.map((h) => [deelVan(h.id)?.deel ?? '', deelVan(h.id)?.docent ?? '']))
const JAREN = [...new Set(BLOED_SPECS.flatMap((s) => (s.jaar ? [s.jaar] : [])))].sort().reverse()

type Filter = { hoofdstuk: string; deel: string; vorm: string; vaardigheid: string; herkomst: string; jaar: string; klassieker: boolean; teControleren: boolean; aantal: number }

/** Eerst wat je nog niet (of het minst) beantwoordde. */
const oefenLijst = (pool: BloedSpec[], aantal: number, keren: Map<string, number>) =>
  shuffle(shuffle(pool).sort((x, y) => (keren.get(x.id) ?? 0) - (keren.get(y.id) ?? 0)).slice(0, aantal))

export default function BloedOefenen() {
  const [params, setParams] = useSearchParams()
  const sectie = params.get('sectie') ?? ''
  const [f, setF] = useState<Filter>({
    hoofdstuk: params.get('hoofdstuk') ?? '', deel: '', vorm: params.get('vorm') ?? '', vaardigheid: '', herkomst: params.get('herkomst') ?? '', jaar: '',
    klassieker: params.get('klassieker') === '1', teControleren: false, aantal: 20,
  })
  const [rij, setRij] = useState<BloedSpec[] | null>(null)
  const [res, setRes] = useState<Samenvatting | null>(null)
  const [keren, setKeren] = useState(new Map<string, number>())
  useEffect(() => {
    db.logs.where('kaartId').startsWith('bl:').toArray().then((logs) => {
      const m = new Map<string, number>()
      for (const l of logs) m.set(l.kaartId, (m.get(l.kaartId) ?? 0) + 1)
      setKeren(m)
    })
  }, [rij])

  // alles behalve het hoofdstuk: daarmee tellen de blokken van de OnderwerpKiezer
  const zonderHoofdstuk = useMemo(
    () =>
      BLOED_SPECS.filter((s) => {
        if (sectie) return s.sectie === sectie
        return (
          (!f.deel || s.deel === f.deel) &&
          (!f.vorm || s.vorm === f.vorm) &&
          (!f.vaardigheid || s.vaardigheid === f.vaardigheid) &&
          (!f.herkomst || s.herkomst === f.herkomst) &&
          (!f.jaar || s.jaar === f.jaar) &&
          (!f.klassieker || s.klassieker) &&
          (!f.teControleren || s.teControleren)
        )
      }),
    [f, sectie],
  )
  const pool = useMemo(() => (sectie ? zonderHoofdstuk : zonderHoofdstuk.filter((s) => !f.hoofdstuk || s.hoofdstuk === f.hoofdstuk)), [zonderHoofdstuk, f.hoofdstuk, sectie])

  const concept = CONCEPT_PER_ID.get(params.get('concept') ?? '')
  const kiesConcept = (id: string | null) => {
    setParams((p) => { const n = new URLSearchParams(p); if (id) n.set('concept', id); else n.delete('concept'); return n })
    window.scrollTo(0, 0)
  }

  const start = () => {
    setRes(null)
    setRij(oefenLijst(pool, f.aantal, keren))
    window.scrollTo(0, 0)
  }

  if (concept) {
    const gens = ALLE_GENERATOREN.filter((g) => concept.generatoren.includes(g.naam))
    return (
      <div className="space-y-3">
        <StopKnop onClick={() => kiesConcept(null)}>Terug naar Oefenen</StopKnop>
        <PaginaTitel>{concept.titel}</PaginaTitel>
        <p className="text-sm text-slate-600 dark:text-slate-400">Trainer {TRAINERS.find((t) => t.naam === concept.trainer)?.titel} · elke opgave is een nieuwe variant. <Link className="underline" to={TRAINERS.find((t) => t.naam === concept.trainer)?.pad ?? '/bloed'}>Naar de volledige trainer</Link></p>
        <OefenOpgave key={concept.id} generatoren={gens} tekenBeeld={TEKEN[concept.trainer]} onKlaar={(u) => void logTrainer(u.opgave, u.max ? u.punten / u.max : 0, conceptRating(u.punten, u.max), 'oefenen', gegevenVan(u.opgave, u.fouten))} />
      </div>
    )
  }

  if (rij && !res)
    return (
      <div className="space-y-3">
        <StopKnop onClick={() => setRij(null)} />
        <SessieRunner specs={rij} modus="oefenen" onKlaar={setRes} />
      </div>
    )

  const keuze = (label: string, sleutel: 'deel' | 'vorm' | 'vaardigheid' | 'herkomst' | 'jaar', lijst: [string, string][], uit = false) => (
    <label className="min-w-0 text-sm">{label}
      <select className="input mt-1" value={f[sleutel]} disabled={uit} onChange={(e) => setF({ ...f, [sleutel]: e.target.value, ...(sleutel === 'herkomst' && e.target.value === 'bank' ? { jaar: '' } : {}) })}>
        {lijst.map(([w, n]) => <option key={w} value={w}>{n}</option>)}
      </select>
    </label>
  )
  const vinkje = (label: string, sleutel: 'klassieker' | 'teControleren') => (
    <label className="flex items-center gap-2"><input type="checkbox" checked={f[sleutel]} onChange={(e) => setF({ ...f, [sleutel]: e.target.checked })} />{label}</label>
  )

  return (
    <div className="space-y-4">
      <PaginaTitel>Oefenen</PaginaTitel>
      {res && <div className="card text-center"><SessieKlaar res={res} titel="Reeks klaar" /></div>}
      {sectie ? (
        <div className="card flex flex-wrap items-center justify-between gap-2">
          <span>Je oefent nu: <b>{sectieTitel(sectie)}</b></span>
          <button className="btn" onClick={() => setParams({})}>Alles tonen</button>
        </div>
      ) : (
        <>
          <Stap nr={1} titel="Kies een hoofdstuk">
            <OnderwerpKiezer
              onderwerpen={LEERSTOF.map((h) => ({ id: h.id, kort: `${kort(h.id)} · ${deelVan(h.id)?.deel ?? ''}`, titel: h.titel, ids: zonderHoofdstuk.filter((s) => s.hoofdstuk === h.id).map((s) => s.id) }))}
              gekozen={(id) => f.hoofdstuk === id}
              kies={(id) => setF({ ...f, hoofdstuk: f.hoofdstuk === id ? '' : id })}
              alles={{ aan: !f.hoofdstuk, kies: () => setF({ ...f, hoofdstuk: '' }) }}
            />
          </Stap>
          <StapKop nr={2} titel="Verfijn" onder="mag je overslaan" />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {keuze('Deel en docent', 'deel', [['', 'Alle delen'], ...DELEN.map((d) => [d, `${d} (${DOCENT[d]})`] as [string, string])])}
            {keuze('Vorm', 'vorm', [['', 'Alle vormen'], ...(Object.entries(VORM_LABEL) as [BloedVorm, string][])])}
            {keuze('Vaardigheid', 'vaardigheid', [['', 'Alle vaardigheden'], ...(Object.entries(VAARDIGHEID_LABEL) as [Vaardigheid, string][])])}
            {keuze('Herkomst', 'herkomst', [['', 'Vragenbank en oude examens'], ['bank', 'Alleen de vragenbank'], ['oud', 'Alleen oude examens']])}
            {keuze('Jaartal (oude examens)', 'jaar', [['', 'Alle jaren'], ...JAREN.map((j) => [j, j.replace('-', '–')] as [string, string])], f.herkomst === 'bank')}
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {vinkje('Alleen klassiekers', 'klassieker')}
            {vinkje('Alleen te controleren', 'teControleren')}
          </div>
        </>
      )}
      <OefenStart aantal={pool.length} tekst="vragen in de selectie" onStart={start} links={<AantalVeld waarde={f.aantal} zet={(n) => setF({ ...f, aantal: n })} />}>
        Je krijgt eerst de vragen die je nog niet zag. Oefenen wordt bewaard, maar verandert het herhaalschema van de dagelijkse sessie niet. Open vragen vink je zelf af; kernfeiten zijn flashcards.
      </OefenStart>
      <section className="space-y-2" aria-label="Trainerconcepten">
        <StapKop nr={3} titel="Of oefen een redenering met de trainers" onder="elke keer een nieuwe variant" />
        {CONCEPTEN.length === 0 && <p className="text-sm text-slate-500">De trainers zijn nog in opbouw.</p>}
        {TRAINERS.map((t) => {
          const lijst = CONCEPTEN.filter((c) => c.trainer === t.naam)
          if (!lijst.length) return null
          return (
            <div key={t.naam} className="space-y-1">
              <p className="flex items-center gap-1.5 text-sm font-semibold"><Icoon naam={t.icoon} size={15} />{t.titel}</p>
              <div className="flex flex-wrap gap-1.5">
                {lijst.map((c) => <button key={c.id} type="button" className="chip hover:border-teal-500" onClick={() => kiesConcept(c.id)}>{c.titel}</button>)}
              </div>
            </div>
          )
        })}
      </section>
      <p className="flex flex-wrap gap-2 text-sm">
        <Link className="btn" to="/bloed/oud"><Icoon naam="Archive" size={16} />Oude examens per jaar</Link>
        <Link className="btn" to="/bloed#trainers"><Icoon naam="Activity" size={16} />Trainers (ECG, PV-lus, functiecurves …)</Link>
      </p>
    </div>
  )
}
