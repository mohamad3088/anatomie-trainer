// Leermodus: kies een scenario en een fase en zie stap voor stap welke pijlen gebeuren, elk met uitleg en een link
// naar de sectie in de samenvatting.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import Icoon from '../../../../../components/Icoon'
import { sectieTitel } from '../../../inhoud'
import { PIJL, SCENARIOS, SCENARIO, VARIABELEN, WERKWOORD } from '../model'
import Netwerk from './Netwerk'

export default function Leren({ start }: { start?: string }) {
  const [scenarioId, setScenarioId] = useState(start && SCENARIO[start] ? start : SCENARIOS[0].id)
  const sc = SCENARIO[scenarioId]
  const [faseId, setFaseId] = useState(sc.fasen[0].id)
  const fase = sc.fasen.find((f) => f.id === faseId) ?? sc.fasen[0]
  const [stap, setStap] = useState(1)
  const n = fase.effecten.length

  const kiesScenario = (id: string) => { setScenarioId(id); setFaseId(SCENARIO[id].fasen[0].id); setStap(1) }
  const kiesFase = (id: string) => { setFaseId(id); setStap(1) }

  return (
    <div className="space-y-4">
      <section className="card space-y-3">
        <p className="kicker">Kies een situatie</p>
        <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Scenario">
          {SCENARIOS.map((s) => (
            <button key={s.id} type="button" role="radio" aria-checked={s.id === scenarioId} className={`btn !min-h-9 !px-3 !text-sm ${s.id === scenarioId ? 'btn-primary' : ''}`} onClick={() => kiesScenario(s.id)}>{s.naam}</button>
          ))}
        </div>
        {sc.fasen.length > 1 && (
          <div className="tabs" role="tablist" aria-label="Fase">
            {sc.fasen.map((f) => (
              <button key={f.id} type="button" role="tab" className="tab" aria-selected={f.id === fase.id} onClick={() => kiesFase(f.id)}>{f.naam}</button>
            ))}
          </div>
        )}
      </section>

      <section className="card space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-semibold">{sc.naam}: {fase.situatie}</p>
          <span className="chip">stap {stap} van {n}</span>
        </div>
        <Netwerk scenario={sc.id} fase={fase.id} toon={stap} actief={stap - 1} />
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn" disabled={stap <= 1} onClick={() => setStap((s) => Math.max(1, s - 1))}><Icoon naam="ChevronRight" size={16} className="rotate-180" />Vorige</button>
          <button type="button" className="btn btn-primary" disabled={stap >= n} onClick={() => setStap((s) => Math.min(n, s + 1))}>Volgende pijl<Icoon naam="ChevronRight" size={16} /></button>
          <button type="button" className="btn" onClick={() => setStap(n)}>Alles tonen</button>
          <button type="button" className="btn" onClick={() => setStap(1)}><Icoon naam="Repeat" size={16} />Opnieuw</button>
        </div>
        <ol className="space-y-2">
          {fase.effecten.slice(0, stap).map((x, i) => (
            <li key={x.v} className={`rounded-xl border p-2.5 text-sm ${i === stap - 1 ? 'border-teal-500 bg-teal-50/60 dark:bg-teal-950/40' : 'border-slate-200 dark:border-slate-700'}`}>
              <p className="font-semibold">
                <span className={x.r === 'op' ? 'text-teal-700 dark:text-teal-300' : x.r === 'neer' ? 'text-rose-700 dark:text-rose-300' : ''}>{VARIABELEN[x.v].kort} {PIJL[x.r]}</span>
                <span className="font-normal text-slate-500 dark:text-slate-400"> · {VARIABELEN[x.v].naam} {WERKWOORD[x.r]}{x.door.length ? `, door ${x.door.map((d) => (d === 'oorzaak' ? sc.oorzaak.toLowerCase() : VARIABELEN[d].kort)).join(', ')}` : ''}</span>
              </p>
              <p className="mt-1 text-slate-700 dark:text-slate-300">{x.uitleg}{x.afgeleid && <span className="text-slate-500"> (volgt uit {x.afgeleid})</span>}</p>
              <Link className="mt-1 inline-flex items-center gap-1 text-xs underline" to={`/bloed/lezen/${x.sectie}`}><Icoon naam="BookOpen" size={14} />{sectieTitel(x.sectie)}</Link>
            </li>
          ))}
        </ol>
      </section>

      {(fase.wel?.length || fase.niet?.length) ? (
        <section className="card grid gap-4 sm:grid-cols-2">
          {fase.wel?.length ? (
            <div>
              <p className="mb-1 flex items-center gap-1.5 font-semibold"><Icoon naam="Check" size={16} />Gebeurt wel</p>
              <ul className="list-disc space-y-1 pl-5 text-sm">{fase.wel.map((u) => <li key={u.tekst}>{u.tekst}</li>)}</ul>
            </div>
          ) : null}
          {fase.niet?.length ? (
            <div>
              <p className="mb-1 flex items-center gap-1.5 font-semibold"><Icoon naam="X" size={16} />Gebeurt NIET (klassieke fout)</p>
              <ul className="list-disc space-y-1 pl-5 text-sm">{fase.niet.map((u) => <li key={u.tekst}>{u.tekst}: <span className="text-slate-600 dark:text-slate-400">{u.uitleg}</span></li>)}</ul>
            </div>
          ) : null}
        </section>
      ) : null}

      {sc.keten && (
        <section className="card space-y-2">
          <p className="flex items-center gap-1.5 font-semibold"><Icoon naam="Workflow" size={16} />De keten: {sc.keten.titel}</p>
          <ol className="flex flex-wrap items-center gap-1.5 text-sm">
            {sc.keten.stappen.map((s, i) => (
              <li key={s} className="flex items-center gap-1.5">
                {i > 0 && <Icoon naam="ArrowRight" size={14} className="text-slate-400" />}
                <span className="rounded-lg bg-slate-100 px-2 py-1 dark:bg-slate-800">{s}</span>
              </li>
            ))}
          </ol>
          <Link className="inline-flex items-center gap-1 text-xs underline" to={`/bloed/lezen/${sc.keten.sectie}`}><Icoon naam="BookOpen" size={14} />{sectieTitel(sc.keten.sectie)}</Link>
        </section>
      )}

      <p className="text-xs text-slate-500 dark:text-slate-400">
        Detector: <b>MAP = CO × SVR</b> en <b>CO = HR × SV</b>. Alleen richtingen uit de samenvatting of die er rechtstreeks uit volgen; wat de samenvatting niet zegt, staat er niet.
      </p>
    </div>
  )
}
