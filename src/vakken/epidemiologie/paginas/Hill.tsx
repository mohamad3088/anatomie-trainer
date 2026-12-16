import { PaginaTitel } from '../../../components/Pagina'
// Hill en Rothman: de 9 criteria koppelen (kernvraag, lesvoorbeeld, Let op-voorbeelden), koppeloefeningen uit de bank
// en meerkeuze met taartmodellen.
import { useMemo, useState } from 'react'
import { db } from '../../../lib/db'
import { logVan } from '../../../lib/srs'
import { shuffle } from '../../../lib/questions'
import { BANK } from '../bouw'
import { CRITERIA, HILL_VOORBEELDEN } from '../gen/hill'
import { SPEC_BY_ID } from '../kaarten'
import Md from '../ui/Md'
import EpiGeneratoren from './Generatoren'

type Item = { tekst: string; doel: string; waarom: string }

/** Koppelen met een keuzelijst per item; na "Controleer" zie je per item of het klopt en waarom. */
export function Koppelen({ titel, doelen, items, kaartId }: { titel: string; doelen: string[]; items: Item[]; kaartId?: string }) {
  const [nr, setNr] = useState(0)
  const rij = useMemo(() => shuffle(items), [items, nr])
  const [keuze, setKeuze] = useState<Record<number, string>>({})
  const [klaar, setKlaar] = useState(false)
  const juist = rij.filter((x, i) => keuze[i] === x.doel).length
  const controleer = async () => {
    setKlaar(true)
    const spec = kaartId ? SPEC_BY_ID.get(kaartId) : undefined
    if (spec) await db.logs.add(logVan(spec, juist >= 0.8 * rij.length ? 3 : 1, juist / rij.length, 0, 'oefenen', new Date(), `koppel:${juist}/${rij.length}`))
  }
  return (
    <section className="card space-y-3">
      <h2 className="text-lg font-semibold">{titel}</h2>
      <ol className="space-y-3">
        {rij.map((x, i) => (
          <li key={i} className="space-y-1">
            <Md tekst={x.tekst} />
            <select className={`input ${klaar ? (keuze[i] === x.doel ? '!border-emerald-500' : '!border-red-500') : ''}`} value={keuze[i] ?? ''} disabled={klaar} onChange={(e) => setKeuze({ ...keuze, [i]: e.target.value })} aria-label="Kies">
              <option value="">Kies…</option>
              {doelen.map((d) => <option key={d}>{d}</option>)}
            </select>
            {klaar && <p className="text-sm text-slate-600 dark:text-slate-300">{keuze[i] === x.doel ? '✓ ' : `✗ Juist: ${x.doel}. `}{x.waarom}</p>}
          </li>
        ))}
      </ol>
      {klaar ? (
        <div className="flex items-center gap-3">
          <p className="font-semibold">{juist} van {rij.length} juist</p>
          <button className="btn" onClick={() => { setKeuze({}); setKlaar(false); setNr((n) => n + 1) }}>Opnieuw</button>
        </div>
      ) : (
        <button className="btn btn-primary" onClick={controleer} disabled={Object.keys(keuze).length < rij.length}>Controleer</button>
      )}
    </section>
  )
}

const KERN: Item[] = CRITERIA.map((c) => ({ tekst: `"${c.kernvraag}"`, doel: c.naam, waarom: `Lesvoorbeeld: ${c.voorbeeld}.` }))
const VOORBEELDEN: Item[] = HILL_VOORBEELDEN.map((v) => ({ tekst: v.tekst, doel: CRITERIA.find((c) => c.nr === v.nr)!.naam, waarom: v.waarom }))

export default function EpiHill() {
  const doelen = CRITERIA.map((c) => c.naam)
  const sets = BANK.koppel.filter((k) => k.hoofdstuk === 3)
  return (
    <div className="space-y-4">
      <PaginaTitel>Hill en Rothman</PaginaTitel>
      <p className="text-slate-600 dark:text-slate-400">Temporaliteit is het enige criterium dat je niet kan missen. Sterkte = één grote ratio; dosis-respons = een gradiënt over meerdere niveaus.</p>
      <Koppelen titel="De 9 criteria: welke kernvraag hoort bij welk criterium?" doelen={doelen} items={KERN} kaartId="ep:gen:hill-koppel" />
      <Koppelen titel="Voorbeelden uit de les en de werkzitting" doelen={doelen} items={VOORBEELDEN} kaartId="ep:gen:hill-koppel" />
      {sets.map((k) => (
        <Koppelen key={k.id} titel={`${k.titel} (H${k.hoofdstuk})`} doelen={k.doelen} items={k.items} kaartId={`ep:kp:${k.id.replace(/^ep-kp-/, '')}`} />
      ))}
      <EpiGeneratoren groep="hill" onderdeel />
    </div>
  )
}
