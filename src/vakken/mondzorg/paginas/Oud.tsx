// Oude examens (/pmz/oud): de oude open vragen in eigen woorden, met zittingen, modelantwoord en afvinklijst,
// plus hun meerkeuzevarianten. Filter op hoofdstuk en op hoe vaak het onderwerp terugkwam (klassiekers).
import { useMemo, useState } from 'react'
import { AantalVeld, OefenStart } from '../../../components/Oefen'
import { PaginaTitel } from '../../../components/Pagina'
import { BANK, BANK_BY_ID, OUD, type BankSpec } from '../bank'
import { HOOFDSTUK_VAN_SECTIE, LEERSTOF, kort } from '../inhoud'
import { klassiekerVan } from '../klassiekers'
import { kiesReeks, volgendeUit } from '../ui/bankReeks'
import Reeks from '../ui/Reeks'

const hoofdstukVan = (v: { hoofdstuk: string; sectie: string }) => (/^PM\d+$/.test(v.hoofdstuk) ? v.hoofdstuk : HOOFDSTUK_VAN_SECTIE.get(v.sectie) ?? '')
const keer = (onderwerp: string) => klassiekerVan(onderwerp)?.aantal ?? 1

export default function PmzOud() {
  const [hoofdstuk, setHoofdstuk] = useState('')
  const [minimum, setMinimum] = useState(1)
  const [vorm, setVorm] = useState<'open' | 'mc'>('open')
  const [nietMeer, setNietMeer] = useState(false)
  const [aantal, setAantal] = useState(10)
  const [rij, setRij] = useState<BankSpec[] | null>(null)

  const lijst = useMemo(() => OUD.filter((v) => (!hoofdstuk || hoofdstukVan(v) === hoofdstuk) && keer(v.onderwerp) >= minimum && (nietMeer || !v.nietMeerGedoceerd))
    .sort((a, b) => keer(b.onderwerp) - keer(a.onderwerp) || b.zittingen.length - a.zittingen.length), [hoofdstuk, minimum, nietMeer])
  const pool = useMemo(() => {
    const ids = new Set(lijst.flatMap((v) => (vorm === 'open' ? [v.id] : v.mc.map((m) => m.id))))
    return BANK.filter((s) => ids.has(s.id))
  }, [lijst, vorm])

  if (rij)
    return (
      <div className="space-y-4">
        <PaginaTitel>Oude examens</PaginaTitel>
        <Reeks totaal={rij.length} volgende={volgendeUit(rij)} onStop={() => setRij(null)} />
      </div>
    )
  return (
    <div className="space-y-4">
      <PaginaTitel>Oude examens</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Vragen uit eerdere examens, in eigen woorden. Open: schrijf je antwoord, toon het model en vink zelf de punten aan. Het echte examen is meerkeuze: daarom heeft elke open vraag ook meerkeuzevarianten.</p>
      <div className="flex flex-wrap gap-2">
        <button className={`btn ${vorm === 'open' ? 'btn-primary' : ''}`} onClick={() => setVorm('open')}>Open (zelf afvinken)</button>
        <button className={`btn ${vorm === 'mc' ? 'btn-primary' : ''}`} onClick={() => setVorm('mc')}>Meerkeuze</button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="min-w-0 text-sm">Hoofdstuk
          <select className="input mt-1" value={hoofdstuk} onChange={(e) => setHoofdstuk(e.target.value)}><option value="">Alle</option>{LEERSTOF.map((h) => <option key={h.id} value={h.id}>{kort(h.id)} {h.titel}</option>)}</select>
        </label>
        <label className="min-w-0 text-sm">Klassiekers
          <select className="input mt-1" value={minimum} onChange={(e) => setMinimum(Number(e.target.value))}>
            <option value={1}>Alle onderwerpen</option><option value={3}>Minstens 3× gevraagd</option><option value={5}>Minstens 5× gevraagd</option><option value={10}>Minstens 10× gevraagd</option>
          </select>
        </label>
      </div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={nietMeer} onChange={(e) => setNietMeer(e.target.checked)} />Ook vragen over leerstof die niet meer gedoceerd wordt</label>
      <OefenStart aantal={pool.length} tekst={vorm === 'open' ? 'open vragen' : 'meerkeuzevragen'} onStart={() => { setRij(kiesReeks(pool, aantal)); window.scrollTo(0, 0) }} links={<AantalVeld waarde={aantal} zet={setAantal} />} />
      <ul className="divide-y divide-slate-200 dark:divide-slate-700">
        {lijst.map((v) => {
          const k = klassiekerVan(v.onderwerp)
          return (
            <li key={v.id} className="py-2 text-sm">
              <p>{v.vraag}</p>
              <p className="mt-1 flex flex-wrap gap-1 text-xs text-slate-500">
                <span>{kort(hoofdstukVan(v)) || 'Algemeen'}</span><span>· {v.zittingen.join(', ')}</span>
                {k && k.aantal > 1 && <span className="chip">klassieker {k.aantal}×</span>}
                {v.nietMeerGedoceerd && <span className="chip">niet meer gedoceerd</span>}
                {BANK_BY_ID.get(v.id)?.teControleren && <span className="chip">te controleren</span>}
                <span>· {v.mc.length} MC</span>
              </p>
            </li>
          )
        })}
        {!lijst.length && <li className="py-2 text-sm text-slate-500">Geen vragen voor deze keuze.</li>}
      </ul>
    </div>
  )
}
