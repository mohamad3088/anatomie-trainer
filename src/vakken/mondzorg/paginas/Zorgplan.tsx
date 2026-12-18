// Zorgplan-bouwer (/pmz/zorgplan): een patiënt, zelf het plan samenstellen, per onderdeel nakijken met reden en bron.
// Tweede tabblad: de meerkeuzevormen (beste advies, welk onderdeel is fout, wat verandert er als…).
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { PaginaTitel } from '../../../components/Pagina'
import { db } from '../../../lib/db'
import { mulberry32 } from '../../../lib/questions'
import { logVan } from '../../../lib/srs'
import { generatorVraag, logSpec } from '../bouw'
import { DOSSIER } from '../data/dossiers'
import { EXTRAS, HOEVEELHEID_TEKST, INTERDENTAAL_TEKST, KLEUR_TEKST, PPM_TEKST, RECALL_TEKST, SOORT_TEKST, modelTekst, regel } from '../data/regels'
import { BOUWER_ID, ONDERDEEL_NAAM, ZORGPLAN_GENERATOREN, beschrijf, kijkNa, maakPatient, stelPlanOp, type Keuze, type Oordeel } from '../gen/zorgplan'
import type { ExtraId, Hoeveelheid, Interdentaal, Kleur, PastaSoort, Patient, Ppm, RecallId } from '../types'
import Reeks from '../ui/Reeks'

const LEEG: Keuze = { kleur: '', ppm: '', hoeveelheid: '', soort: '', interdentaal: '', extras: [], recall: '' }
const nieuwZaad = () => Math.floor(Math.random() * 2 ** 31)

export function RegelLinks({ regels }: { regels: string[] }) {
  const uniek = [...new Map(regels.map((id) => regel(id)).map((r) => [r.sectie + r.bron, r])).values()]
  return (
    <span className="flex flex-wrap gap-x-3 gap-y-1 text-xs">
      {uniek.map((r) => (
        <Link key={r.id} to={`/pmz/lezen/${r.sectie}`} className="text-teal-700 underline decoration-dotted underline-offset-2 dark:text-teal-400">{r.bron}</Link>
      ))}
      {uniek.some((r) => r.teControleren) && <span className="chip !bg-amber-100 !text-amber-800 dark:!bg-amber-500/15 dark:!text-amber-300">Te controleren</span>}
    </span>
  )
}

function Kies<T extends string | number>({ label, waarde, opties, tekst, zet, uit }: { label: string; waarde: T | ''; opties: T[]; tekst: Record<T, string>; zet: (v: T) => void; uit: boolean }) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-medium">{label}</span>
      <select className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900" disabled={uit} value={String(waarde)} onChange={(e) => zet(opties.find((o) => String(o) === e.target.value)!)}>
        <option value="" disabled>Kies…</option>
        {opties.map((o) => <option key={String(o)} value={String(o)}>{tekst[o]}</option>)}
      </select>
    </label>
  )
}

function Bouwer({ patient, dossierNaam, opnieuw }: { patient: Patient; dossierNaam?: string; opnieuw: () => void }) {
  const plan = useMemo(() => stelPlanOp(patient), [patient])
  const [k, setK] = useState<Keuze>(LEEG)
  const [oordeel, setOordeel] = useState<Oordeel[] | null>(null)
  const [start] = useState(() => Date.now())
  const zet = (d: Partial<Keuze>) => setK((x) => ({ ...x, ...d }))
  const volledig = k.kleur !== '' && k.ppm !== '' && k.hoeveelheid !== '' && k.soort !== '' && k.interdentaal !== '' && k.recall !== ''
  const nakijken = async () => {
    const o = kijkNa(plan, k)
    setOordeel(o)
    const punten = o.filter((x) => x.goed).length / o.length
    await db.logs.add(logVan(logSpec(BOUWER_ID, 10, ['traffic-light']), punten === 1 ? 3 : punten >= 0.5 ? 2 : 1, punten, Date.now() - start, 'oefenen', new Date(), [dossierNaam && `dossier:${dossierNaam}`, `fout:${o.filter((x) => !x.goed).map((x) => x.onderdeel).join(',')}`].filter(Boolean).join(' ')))
  }
  const uit = !!oordeel
  const extra = (id: ExtraId) => zet({ extras: k.extras.includes(id) ? k.extras.filter((e) => e !== id) : [...k.extras, id] })
  const groepen: [string, string][] = [['praktijk', 'In de praktijk'], ['thuis', 'Thuis'], ['advies', 'Advies']]
  const statusTekst = { nodig: 'hoort erin', mag: 'mag', overbodig: 'niet nodig', fout: 'hoort er niet in' }
  return (
    <div className="space-y-4">
      <div className="card space-y-2">
        <p className="kicker">{dossierNaam ? `Dossier ${dossierNaam}` : 'Patiënt'}</p>
        <p className="leading-relaxed">{beschrijf(patient)}</p>
      </div>
      <div className="card space-y-4">
        <p className="text-sm text-slate-600 dark:text-slate-400">Stel het plan op zoals in H10: eerst de kleur, dan de tandpasta, de interdentale reiniging, de extra maatregelen en de recall.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <Kies<Kleur> label="1. Kleur (dental traffic light)" waarde={k.kleur} opties={['groen', 'geel', 'rood']} tekst={KLEUR_TEKST} zet={(v) => zet({ kleur: v })} uit={uit} />
          <Kies<Ppm> label="2. Tandpasta: fluorideconcentratie" waarde={k.ppm} opties={[0, 500, 1000, 1450, 5000]} tekst={PPM_TEKST} zet={(v) => zet({ ppm: v })} uit={uit} />
          <Kies<Hoeveelheid> label="3. Hoeveelheid tandpasta" waarde={k.hoeveelheid} opties={['rijstkorrel', 'erwt', 'borstel']} tekst={HOEVEELHEID_TEKST} zet={(v) => zet({ hoeveelheid: v })} uit={uit} />
          <Kies<PastaSoort> label="4. Soort tandpasta" waarde={k.soort} opties={['gewoon', 'tinfluoride', 'sls-vrij', 'zonder-melkeiwit', 'whitening']} tekst={SOORT_TEKST} zet={(v) => zet({ soort: v })} uit={uit} />
          <Kies<Interdentaal> label="5. Interdentale reiniging" waarde={k.interdentaal} opties={['geen', 'floss-melkmolaren', 'floss', 'ragers', 'beugel']} tekst={INTERDENTAAL_TEKST} zet={(v) => zet({ interdentaal: v })} uit={uit} />
        </div>
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">6. Extra maatregelen (vink alles aan wat in het plan hoort)</legend>
          <div className="grid gap-3 md:grid-cols-3">
            {groepen.map(([g, naam]) => (
              <div key={g} className="space-y-1">
                <p className="kicker">{naam}</p>
                {EXTRAS.filter((e) => e.groep === g).map((e) => {
                  const st = plan.extras[e.id]
                  const kleur = !uit ? '' : st === 'nodig' ? (k.extras.includes(e.id) ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400') : st === 'fout' && k.extras.includes(e.id) ? 'text-rose-700 dark:text-rose-400' : ''
                  return (
                    <label key={e.id} className={`flex items-start gap-2 py-0.5 text-sm ${kleur}`}>
                      <input type="checkbox" className="mt-1 h-4 w-4 shrink-0" disabled={uit} checked={k.extras.includes(e.id)} onChange={() => extra(e.id)} />
                      <span>{e.tekst}{uit && <span className="ml-1 text-xs text-slate-500 dark:text-slate-400">({statusTekst[st]})</span>}</span>
                    </label>
                  )
                })}
              </div>
            ))}
          </div>
        </fieldset>
        <div className="sm:w-1/2 sm:pr-1.5">
          <Kies<RecallId> label="7. Recall" waarde={k.recall} opties={['groen', 'geel', 'rood', 'radiotherapie', 'molaren', 'zes-maanden']} tekst={RECALL_TEKST} zet={(v) => zet({ recall: v })} uit={uit} />
        </div>
        {!uit && (
          <div className="flex flex-wrap items-center gap-2">
            <button className="btn btn-primary" disabled={!volledig} onClick={nakijken}>Nakijken</button>
            {!volledig && <span className="text-xs text-slate-500 dark:text-slate-400">Kies eerst in elke keuzelijst iets.</span>}
          </div>
        )}
      </div>
      {oordeel && (
        <div className="card space-y-3">
          <p className="font-semibold">{oordeel.filter((o) => o.goed).length} van {oordeel.length} onderdelen juist</p>
          <ul className="space-y-3">
            {oordeel.map((o) => (
              <li key={o.onderdeel} className={`rounded-xl border p-3 text-sm ${o.goed ? 'border-emerald-300 bg-emerald-50/60 dark:border-emerald-500/30 dark:bg-emerald-500/5' : 'border-rose-300 bg-rose-50/60 dark:border-rose-500/30 dark:bg-rose-500/5'}`}>
                <p className="font-medium">{o.goed ? 'Juist' : 'Fout'} · {ONDERDEEL_NAAM[o.onderdeel]}: <span className="font-normal">{modelTekst(plan, o.onderdeel)}</span></p>
                {o.opmerking && <p className="mt-1">{o.opmerking}</p>}
                <p className="mt-1 text-slate-600 dark:text-slate-300">{plan.redenen[o.onderdeel].tekst}</p>
                <div className="mt-1"><RegelLinks regels={plan.redenen[o.onderdeel].regels} /></div>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-primary" onClick={opnieuw}>Nieuwe patiënt</button>
            {dossierNaam && <Link className="btn" to="/pmz/patienten">Terug naar de dossiers</Link>}
          </div>
        </div>
      )}
    </div>
  )
}

function Meerkeuze() {
  const [gekozen, setGekozen] = useState<string | null>(null)
  if (gekozen !== null) {
    const pool = gekozen ? ZORGPLAN_GENERATOREN.filter((g) => g.id === gekozen) : ZORGPLAN_GENERATOREN
    return <Reeks onStop={() => setGekozen(null)} volgende={() => {
      const g = pool[Math.floor(Math.random() * pool.length)]
      const vraag = generatorVraag(g, mulberry32(nieuwZaad()))
      return { vraag, spec: logSpec(g.id, g.hoofdstuk, [vraag.prof]) }
    }} />
  }
  return (
    <div className="space-y-3">
      <p className="text-slate-600 dark:text-slate-400">Elke vraag is een nieuwe patiënt. Na het antwoord zie je waarom elke andere optie niet klopt, met een link naar de samenvatting.</p>
      <button className="btn btn-primary !px-8 !py-3" onClick={() => setGekozen('')}>Alles door elkaar</button>
      <div className="grid gap-2 sm:grid-cols-3">
        {ZORGPLAN_GENERATOREN.map((g) => <button key={g.id} className="card !p-3 text-left text-sm font-medium hover:border-teal-500" onClick={() => setGekozen(g.id)}>{g.titel}</button>)}
      </div>
    </div>
  )
}

export default function PmzZorgplan() {
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') === 'mc' ? 'mc' : 'bouw'
  const dossier = DOSSIER.get(params.get('patient') ?? '')
  const [zaad, setZaad] = useState(nieuwZaad)
  const patient = useMemo(() => dossier?.patient ?? maakPatient(mulberry32(zaad)), [dossier, zaad])
  const zetTab = (t: string) => setParams(t === 'mc' ? { tab: 'mc' } : {})
  return (
    <div className="space-y-4">
      <PaginaTitel>Zorgplan</PaginaTitel>
      <div className="flex gap-2" role="tablist">
        <button role="tab" aria-selected={tab === 'bouw'} className={`btn ${tab === 'bouw' ? 'btn-primary' : ''}`} onClick={() => zetTab('bouw')}>Plan bouwen</button>
        <button role="tab" aria-selected={tab === 'mc'} className={`btn ${tab === 'mc' ? 'btn-primary' : ''}`} onClick={() => zetTab('mc')}>Meerkeuze</button>
      </div>
      {tab === 'bouw'
        ? <Bouwer key={dossier?.id ?? zaad} patient={patient} dossierNaam={dossier?.naam} opnieuw={() => { setParams({}); setZaad(nieuwZaad()); window.scrollTo(0, 0) }} />
        : <Meerkeuze />}
    </div>
  )
}

