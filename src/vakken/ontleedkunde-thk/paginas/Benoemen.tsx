// Benoem op beeld: de genummerde dia's van prof. Jacobs (werkzittingen en oefenreeksen) met de legende afgedekt.
// "Per dia" = alle nummers tegelijk zoals op het examen; "Per nummer" = één structuur per vraag.
import { useMemo, useState } from 'react'
import { AantalVeld, OefenStart } from '../../../components/Oefen'
import { PaginaTitel, StapKop } from '../../../components/Pagina'
import { REGIO_LABEL } from '../databank'
import { BEELDEN, beeldSerie, beeldVan, spec, SPECS, type OkSpec } from '../kaarten'
import { keren, oefenLijst, useThkLogs } from '../statistiek'
import Reeks from '../ui/Reeks'

const BB = SPECS.filter((s) => s.herkomst === 'bb')
const DECKS = [...new Set(BEELDEN.map((b) => b.deck))]
/** pseudo-kaart per dia (alleen gelogd, geen planning) */
const DIA_SPECS: OkSpec[] = BEELDEN.map((b) => spec(`ok:bbs:${b.id}`, 'bb', b.hoofdstuk, b.regio, 'benoemen', false, false))
const serieVan = (s: OkSpec) => {
  const b = beeldVan(s.id.slice('ok:bbs:'.length))
  return b ? beeldSerie(b, s) : null
}

export default function ThkBenoemen() {
  const [versie, setVersie] = useState(0)
  const logs = useThkLogs(versie)
  const [modus, setModus] = useState<'dia' | 'nummer'>('dia')
  const [deck, setDeck] = useState('')
  const [regio, setRegio] = useState('')
  const [aantal, setAantal] = useState(10)
  const [rij, setRij] = useState<{ specs: OkSpec[]; dia: boolean } | null>(null)
  const pool = useMemo(() => {
    const bij = (s: OkSpec, beeld: string) => (!regio || s.regio === regio) && (!deck || beeldVan(beeld)?.deck === deck)
    return modus === 'dia' ? DIA_SPECS.filter((s) => bij(s, s.id.slice(7))) : BB.filter((s) => bij(s, s.id.split(':')[2]))
  }, [modus, deck, regio])
  if (rij) return <Reeks specs={rij.specs} maak={rij.dia ? serieVan : undefined} titel="Benoemen" onStop={() => { setRij(null); setVersie((v) => v + 1) }} />
  return (
    <div className="space-y-4">
      <PaginaTitel>Benoem op beeld</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Op het examen benoem je 25 structuren op genummerde beelden: 15 van hoofd en hals, 10 van de rest van het lichaam, soms ook een heel bot. Hier oefen je op de dia's van de werkzittingen en de oefenreeksen; de legende is afgedekt. Voor "welk bot is dit?" zie ook de Wervel- en botdetective en de flashcards.</p>
      <StapKop nr={1} titel="Hoe wil je oefenen?" />
      <div className="flex flex-wrap gap-2">
        <button className={`btn ${modus === 'dia' ? 'btn-primary' : ''}`} aria-pressed={modus === 'dia'} onClick={() => setModus('dia')}>Per dia (alle nummers, zoals op het examen)</button>
        <button className={`btn ${modus === 'nummer' ? 'btn-primary' : ''}`} aria-pressed={modus === 'nummer'} onClick={() => setModus('nummer')}>Per nummer</button>
      </div>
      <StapKop nr={2} titel="Verfijn" onder="mag je overslaan" />
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm">Reeks<select className="input mt-1" value={deck} onChange={(e) => setDeck(e.target.value)}><option value="">Alle ({BEELDEN.length} dia's)</option>{DECKS.map((d) => <option key={d} value={d}>{d}</option>)}</select></label>
        <label className="text-sm">Regio<select className="input mt-1" value={regio} onChange={(e) => setRegio(e.target.value)}><option value="">Alle</option>{Object.entries(REGIO_LABEL).map(([w, n]) => <option key={w} value={w}>{n}</option>)}</select></label>
      </div>
      <OefenStart aantal={pool.length} tekst={modus === 'dia' ? "dia's" : 'nummers'} onStart={() => { setRij({ specs: oefenLijst(pool, aantal, keren(logs)), dia: modus === 'dia' }); window.scrollTo(0, 0) }} links={<AantalVeld waarde={aantal} zet={setAantal} />}>Typ de naam; een kleine schrijffout in de uitgang telt als "bijna juist".</OefenStart>
    </div>
  )
}
