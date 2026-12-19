// Startpagina: VakKop, SessieKaart, VakTegels (uit register.ts), kerncijfers en instellingen.
// De planner en de bank worden dynamisch geladen (laad.ts), zodat de startpagina zelf licht blijft.
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import Inklapbaar from '../../../components/Inklapbaar'
import { SessieKaart, VakKop, VakTegels } from '../../../components/VakStart'
import type { Vak } from '../../../lib/vakken'
import { ANALYSE, HOOFDSTUK_VAN_SECTIE, LEERSTOF, OEFENVRAGEN, kort, leesbaar } from '../inhoud'
import { dagenTot, useBloedInstellingen, useLeesStatus } from '../opslag'
import { TRAINERS } from '../trainers/trainers'

/** Het vak-id. */
export const BLOED: Vak = 'bloedsomloop'

export default function BloedStart() {
  const [inst, setInst, instKlaar] = useBloedInstellingen()
  const [gelezen, , leesKlaar] = useLeesStatus()
  const [cijfers, setCijfers] = useState<Awaited<ReturnType<typeof import('../laad').laadStart>> | null>(null)
  useEffect(() => {
    if (instKlaar) void import('../laad').then((m) => m.laadStart(inst)).then(setCijfers)
  }, [instKlaar, inst.nieuwPerDag, inst.conceptenPerDag, inst.maxPerSessie])
  if (!instKlaar || !leesKlaar) return <p>Laden…</p>

  const secties = LEERSTOF.flatMap(leesbaar)
  const nGelezen = secties.filter((s) => gelezen[s.id]?.gelezen || gelezen[s.id]?.begrepen).length
  const nBegrepen = secties.filter((s) => gelezen[s.id]?.begrepen).length
  const dagen = dagenTot(inst.examendatum)
  const volgende = secties.find((s) => !gelezen[s.id]?.begrepen) ?? secties[0]
  return (
    <div className="space-y-5">
      <VakKop vak={BLOED}>
        Schriftelijk examen over de vier delen (fysiologie, biofysica, morfologie, bloed en hemostase): meerkeuzevragen, vaak in casussen, afbeeldingsvragen (ECG, Wiggers-diagram of PV-lus, foto van een hart) en open vragen, meestal één per docent. Het formularium biofysica is toegelaten.
      </VakKop>

      <SessieKaart totaal={cijfers?.plan.items.length ?? 0} eenheid="opgaven" minuten={cijfers?.plan.minuten ?? 0} herhalen={cijfers?.plan.herhalen ?? 0} nieuw={cijfers?.plan.nieuw ?? 0} zwak={cijfers?.plan.zwak ?? 0} naar="/bloed/sessie"
        extra={cijfers && cijfers.plan.trainers > 0 ? <>waarvan {cijfers.plan.trainers} trainer-opgaven (ECG, PV-lus, rekenen …)</> : undefined}
        leegTitel={cijfers ? undefined : "Sessie wordt geladen"} leegIcoon={cijfers ? undefined : "Timer"}
        leeg={!cijfers ? "Even geduld." : <>Alles gedaan voor vandaag. Lees verder: <Link className="underline" to={`/bloed/lezen/${volgende.id}`}>{kort(HOOFDSTUK_VAN_SECTIE.get(volgende.id) ?? '')} · {volgende.titel}</Link>, of doe een <Link className="underline" to="/bloed/examen">proefexamen</Link>.</>} />

      <VakTegels vak={BLOED} />

      <section id="trainers" className="space-y-2" aria-label="Trainers">
        <h2 className="text-lg font-bold">Trainers</h2>
        <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          {TRAINERS.map((t) => (
            <li key={t.naam}>
              <Link to={t.pad} className="card group flex h-full items-start gap-3 !p-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700 transition group-hover:bg-teal-600 group-hover:text-white dark:bg-slate-800 dark:text-slate-200"><Icoon naam={t.icoon} size={18} /></span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold">{t.titel}</span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">{t.kort}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="kerncijfers">
        <div className="card"><p className="text-2xl font-bold">{nGelezen}</p><p className="text-xs text-slate-500">van {secties.length} secties gelezen ({nBegrepen} begrepen)</p></div>
        <div className="card"><p className="text-2xl font-bold">{cijfers?.gestart ?? '…'}</p><p className="text-xs text-slate-500">van {cijfers?.totaal ?? '…'} kaarten en trainerconcepten gestart</p></div>
        <div className="card"><p className="text-2xl font-bold">{cijfers ? cijfers.klassiekers.gedaan : '…'}</p><p className="text-xs text-slate-500">van {cijfers?.klassiekers.totaal ?? '…'} klassiekers gedaan</p></div>
        <div className="card"><p className="text-2xl font-bold">{cijfers?.laatsteExamen ? `${String(cijfers.laatsteExamen.score).replace('.', ',')} / 20` : '–'}</p><p className="text-xs text-slate-500">{cijfers?.laatsteExamen ? `laatste proefexamen (${new Date(cijfers.laatsteExamen.ts).toLocaleDateString('nl-BE', { day: 'numeric', month: 'short' })}, schatting)` : 'nog geen proefexamen'}</p></div>
        <div className="card"><p className="text-2xl font-bold">{dagen ?? '?'}</p><p className="text-xs text-slate-500">{dagen === null ? 'examendatum nog niet ingevuld' : 'dagen tot het examen'}</p></div>
      </section>

      <p className="flex flex-wrap gap-2 text-sm">
        <Link className="btn" to={`/bloed/lezen/${OEFENVRAGEN.secties[0]?.id}`}><Icoon naam="MessageSquareText" size={16} />Oude examenvragen met uitwerking</Link>
        <Link className="btn" to={ANALYSE}><Icoon naam="ChartColumn" size={16} />Oud examen analyse: wat komt terug?</Link>
      </p>

      <Inklapbaar titel="Planning en instellingen">
        <label className="block max-w-xs text-sm">Examendatum<input type="date" className="input mt-1" value={inst.examendatum} onChange={(e) => setInst({ examendatum: e.target.value })} /></label>
        <p className="text-xs text-slate-500 dark:text-slate-400">De datum staat leeg tot je ze invult (januari 2027).</p>
        <div className="grid max-w-xl gap-3 sm:grid-cols-3">
          <label className="block text-sm">Nieuwe vragen per dag<input type="number" min={0} max={100} className="input mt-1" value={inst.nieuwPerDag} onChange={(e) => setInst({ nieuwPerDag: Math.max(0, Number(e.target.value) || 0) })} /></label>
          <label className="block text-sm">Nieuwe trainerconcepten per dag<input type="number" min={0} max={20} className="input mt-1" value={inst.conceptenPerDag} onChange={(e) => setInst({ conceptenPerDag: Math.max(0, Number(e.target.value) || 0) })} /></label>
          <label className="block text-sm">Maximum per sessie<input type="number" min={5} max={300} className="input mt-1" value={inst.maxPerSessie} onChange={(e) => setInst({ maxPerSessie: Math.max(5, Number(e.target.value) || 40) })} /></label>
        </div>
        {dagen !== null && dagen > 7 && nGelezen < secties.length && (
          <p className="text-sm text-slate-600 dark:text-slate-400">Nog {secties.length - nGelezen} secties te lezen; om een week voor het examen rond te zijn: ongeveer <b>{Math.ceil((secties.length - nGelezen) / (dagen - 7))} per dag</b>.</p>
        )}
      </Inklapbaar>
      <p className="text-sm"><Link className="underline" to="/instellingen">Instellingen en back-up van je voortgang</Link></p>
    </div>
  )
}
