// Oefenen: kies hoofdstukken (blokken), verfijn op soort (generator, handgeschreven, oud examen, stellingen),
// vaardigheid, moeilijkheid, oud examen en klassiekers, en start een reeks. Komt je uit Lezen (?sectie=…), dan eerst de vragen van die sectie.
// De reeks trekt eerst kaarten met ongeziene varianten (`trekKaarten`).
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AantalVeld, OefenStart, OnderwerpKiezer } from '../../../components/Oefen'
import { PaginaTitel, Stap, StapKop } from '../../../components/Pagina'
import { HOOFDSTUK_VAN_SECTIE, LEERSTOF, kort, sectieTitel } from '../inhoud'
import { KAARTEN, trekKaarten, type ChemKaart } from '../kaarten'
import { VAARDIGHEDEN, VAARDIGHEID_LABEL, type Herkomst, type Moeilijkheid } from '../types'
import Reeks from '../ui/Reeks'

const SOORT_LABEL: Record<Herkomst, string> = { gen: 'Generator (telkens nieuwe getallen)', hand: 'Handgeschreven vraag', ex: 'Oud examen', stel: 'Stellingen' }
type Filter = { hoofdstukken: string[]; soort: '' | Herkomst; vaardigheid: string; klassieker: boolean; oud: boolean; moeilijkheid: '' | '1' | '2' | '3'; aantal: number }
const NIVEAU: [string, string][] = [['', 'Alle'], ['1', 'Makkelijk'], ['2', 'Gemiddeld'], ['3', 'Moeilijk']]

export default function ChemOefenen() {
  const [params, setParams] = useSearchParams()
  const sectie = params.get('sectie')
  const [reeks, setReeks] = useState<ChemKaart[] | null>(null)
  const [f, setF] = useState<Filter>({ hoofdstukken: [], soort: '', vaardigheid: params.get('vaardigheid') ?? '', klassieker: params.get('klassiekers') === '1', oud: params.get('oud') === '1', moeilijkheid: '', aantal: 20 })

  const pool = useMemo(
    () => KAARTEN.filter((k) => (sectie ? k.sectie === sectie : !f.hoofdstukken.length || f.hoofdstukken.includes(k.hoofdstuk)) && (!f.soort || k.herkomst === f.soort) && (!f.vaardigheid || k.vaardigheid === f.vaardigheid) && (!f.klassieker || k.klassieker) && (!f.oud || k.oudExamen)
        // generatoren maken elk niveau; vaste vragen hebben hun eigen niveau
        && (!f.moeilijkheid || k.herkomst === 'gen' || k.moeilijkheid === Number(f.moeilijkheid))),
    [f, sectie],
  )
  if (reeks) return <Reeks kaarten={reeks} titel="Oefenreeks" moeilijkheid={f.moeilijkheid ? (Number(f.moeilijkheid) as Moeilijkheid) : undefined} onStop={() => setReeks(null)} />

  const hoofdstuk = sectie ? HOOFDSTUK_VAN_SECTIE.get(sectie) : undefined
  const vanHoofdstuk = hoofdstuk ? KAARTEN.filter((k) => k.hoofdstuk === hoofdstuk) : []
  const start = (lijst: readonly ChemKaart[]) => {
    setReeks(trekKaarten(lijst, f.aantal, Math.random))
    window.scrollTo(0, 0)
  }
  const kiesHoofdstuk = (id: string) => setF({ ...f, hoofdstukken: f.hoofdstukken.includes(id) ? f.hoofdstukken.filter((h) => h !== id) : [...f.hoofdstukken, id] })
  const keuze = (label: string, waarde: string, zet: (w: string) => void, lijst: [string, string][]) => (
    <label className="min-w-0 text-sm">{label}
      <select className="input mt-1" value={waarde} onChange={(e) => zet(e.target.value)}>{lijst.map(([w, n]) => <option key={w} value={w}>{n}</option>)}</select>
    </label>
  )

  return (
    <div className="space-y-4">
      <PaginaTitel>Oefenen</PaginaTitel>
      <p className="max-w-2xl text-sm text-slate-600 dark:text-slate-400">
        Elke vraag heeft twee stappen, zoals op het examen: eerst kies je je antwoord, dan verantwoord je het. De verantwoording wisselt af: de juiste redenering kiezen, de redeneerstappen in volgorde zetten of je verantwoording typen en aan de rubriek toetsen.
      </p>

      {sectie ? (
        <section className="card space-y-2">
          <p className="kicker">Uit Lezen</p>
          <p className="font-semibold">{hoofdstuk && `${kort(hoofdstuk)} · `}{sectieTitel(sectie)}</p>
          {!pool.length && (
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Voor dit stuk zijn er (met deze filters) geen vragen.
              {vanHoofdstuk.length > 0 && <> Er zijn wel {vanHoofdstuk.length} kaarten uit hetzelfde hoofdstuk.</>}
            </p>
          )}
          {!pool.length && vanHoofdstuk.length > 0 && <button className="btn" onClick={() => start(vanHoofdstuk)}>Oefen {kort(hoofdstuk!)}</button>}
          <p className="text-sm"><button className="underline" onClick={() => setParams({})}>Alle hoofdstukken tonen</button> · <Link className="underline" to={`/chem/lezen/${sectie}`}>Terug naar de tekst</Link></p>
        </section>
      ) : (
        <Stap nr={1} titel="Kies hoofdstukken">
          <OnderwerpKiezer
            onderwerpen={LEERSTOF.map((h) => ({ id: h.id, kort: kort(h.id), titel: h.titel, ids: KAARTEN.filter((k) => k.hoofdstuk === h.id).map((k) => k.id) }))}
            gekozen={(id) => f.hoofdstukken.includes(id)}
            kies={kiesHoofdstuk}
            alles={{ aan: !f.hoofdstukken.length, kies: () => setF({ ...f, hoofdstukken: [] }) }}
            eenheid="kaarten"
          />
        </Stap>
      )}

      <StapKop nr={sectie ? 1 : 2} titel="Verfijn" onder="mag je overslaan" />
      <div className="grid gap-3 sm:grid-cols-3">
        {keuze('Soort', f.soort, (w) => setF({ ...f, soort: w as Filter['soort'] }), [['', 'Alle'], ...(Object.entries(SOORT_LABEL) as [string, string][])])}
        {keuze('Vaardigheid', f.vaardigheid, (w) => setF({ ...f, vaardigheid: w }), [['', 'Alle'], ...VAARDIGHEDEN.map((v) => [v, VAARDIGHEID_LABEL[v]] as [string, string])])}
        {keuze('Moeilijkheid', f.moeilijkheid, (w) => setF({ ...f, moeilijkheid: w as Filter['moeilijkheid'] }), NIVEAU)}
      </div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.klassieker} onChange={(e) => setF({ ...f, klassieker: e.target.checked })} />Alleen klassiekers (onderwerpen die op examens terugkomen)</label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.oud} onChange={(e) => setF({ ...f, oud: e.target.checked })} />Alleen oude examenvragen</label>

      <OefenStart aantal={pool.length} tekst="kaarten in de selectie" onStart={() => start(pool)} links={<AantalVeld waarde={f.aantal} zet={(n) => setF({ ...f, aantal: n })} />}>
        Een kaart is een vaardigheid met veel varianten: je krijgt eerst wat je nog niet zag. Oud examen = vragen uit vorige zittingen (zitting staat bij de vraag).
      </OefenStart>
    </div>
  )
}
