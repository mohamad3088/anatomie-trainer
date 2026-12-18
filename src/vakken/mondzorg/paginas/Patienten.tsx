// Patiënten (/pmz/patienten): de vaste dossiers (Lucas, Sam, Noor, Maria, Jan, Yasmine), wat elk hoofdstuk over hen zegt,
// hun plan met redenen, en meerkeuzevragen per patiënt of per hoofdstuk.
import { useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { PaginaTitel } from '../../../components/Pagina'
import { shuffle } from '../../../lib/questions'
import { DOSSIER_KAARTEN, dossierVraag, logSpec, type DossierKaart } from '../bouw'
import { DOSSIERS, DOSSIER } from '../data/dossiers'
import { modelTekst } from '../data/regels'
import { ONDERDEEL_NAAM, beschrijf, stelPlanOp } from '../gen/zorgplan'
import type { Onderdeel } from '../types'
import Reeks from '../ui/Reeks'
import { RegelLinks } from './Zorgplan'

const ONDERDELEN: Onderdeel[] = ['kleur', 'ppm', 'hoeveelheid', 'soort', 'interdentaal', 'extras', 'recall']

function VragenReeks({ kaarten, onStop }: { kaarten: DossierKaart[]; onStop: () => void }) {
  const volgorde = useMemo(() => shuffle(kaarten), [kaarten])
  const i = useRef(0)
  return <Reeks totaal={volgorde.length} onStop={onStop} volgende={() => {
    const k = volgorde[Math.min(i.current++, volgorde.length - 1)]
    return { vraag: dossierVraag(k), spec: logSpec(k.id, k.vraag.hoofdstuk, k.vraag.concepten) }
  }} />
}

export default function PmzPatienten() {
  const [params, setParams] = useSearchParams()
  const dossier = DOSSIER.get(params.get('d') ?? '')
  const [reeks, setReeks] = useState<DossierKaart[] | null>(null)
  const plan = useMemo(() => (dossier ? stelPlanOp(dossier.patient) : null), [dossier])
  const hoofdstukken = [...new Set(DOSSIER_KAARTEN.map((k) => k.vraag.hoofdstuk))].sort((a, b) => a - b)

  if (reeks) return (
    <div className="space-y-4">
      <PaginaTitel>Patiënten</PaginaTitel>
      <VragenReeks kaarten={reeks} onStop={() => setReeks(null)} />
    </div>
  )

  if (dossier && plan) return (
    <div className="space-y-4">
      <PaginaTitel>{dossier.naam}</PaginaTitel>
      <button className="btn" onClick={() => setParams({})}>Alle patiënten</button>
      <div className="card space-y-2">
        <p className="kicker">Dossier</p>
        <p className="leading-relaxed">{beschrijf(dossier.patient)}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Link className="btn btn-primary" to={`/pmz/zorgplan?patient=${dossier.id}`}>Stel zelf het plan op</Link>
        <button className="btn" onClick={() => setReeks(DOSSIER_KAARTEN.filter((k) => k.dossier.id === dossier.id))}>{dossier.vragen.length} vragen over {dossier.naam}</button>
      </div>
      <div className="card space-y-3">
        <p className="kicker">Door de hoofdstukken</p>
        <ol className="space-y-3">
          {dossier.stappen.map((s) => (
            <li key={s.sectie} className="text-sm">
              <p className="font-medium">H{s.hoofdstuk} · {s.titel}</p>
              <p className="text-slate-600 dark:text-slate-300">{s.tekst}</p>
              <Link to={`/pmz/lezen/${s.sectie}`} className="text-xs text-teal-700 underline decoration-dotted underline-offset-2 dark:text-teal-400">Lees de sectie</Link>
            </li>
          ))}
        </ol>
      </div>
      <details className="card">
        <summary className="cursor-pointer font-medium">Toon het plan (eerst zelf proberen)</summary>
        <ul className="mt-3 space-y-3">
          {ONDERDELEN.map((o) => (
            <li key={o} className="text-sm">
              <p><span className="font-medium">{ONDERDEEL_NAAM[o]}:</span> {modelTekst(plan, o)}</p>
              <p className="text-slate-600 dark:text-slate-300">{plan.redenen[o].tekst}</p>
              <RegelLinks regels={plan.redenen[o].regels} />
            </li>
          ))}
        </ul>
      </details>
    </div>
  )

  return (
    <div className="space-y-4">
      <PaginaTitel>Patiënten</PaginaTitel>
      <p className="text-slate-600 dark:text-slate-400">De patiënten die door de cursus lopen. Per dossier: wat elk hoofdstuk over hen zegt, het plan met de redenen, en vragen.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {DOSSIERS.map((d) => (
          <button key={d.id} className="card !p-4 text-left hover:border-teal-500" onClick={() => { setParams({ d: d.id }); window.scrollTo(0, 0) }}>
            <p className="font-semibold">{d.naam}</p>
            <p className="text-sm text-slate-600 dark:text-slate-400">{d.kort}</p>
            <p className="mt-1 text-xs text-slate-500">{d.vragen.length} vragen · H{[...new Set(d.vragen.map((v) => v.hoofdstuk))].sort((a, b) => a - b).join(', H')}</p>
          </button>
        ))}
      </div>
      <div className="card space-y-2">
        <p className="kicker">Vragen per hoofdstuk</p>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-primary" onClick={() => setReeks(DOSSIER_KAARTEN)}>Alle ({DOSSIER_KAARTEN.length})</button>
          {hoofdstukken.map((h) => {
            const l = DOSSIER_KAARTEN.filter((k) => k.vraag.hoofdstuk === h)
            return <button key={h} className="btn" onClick={() => setReeks(l)}>H{h} ({l.length})</button>
          })}
        </div>
      </div>
    </div>
  )
}
