// Oefenen (alle vragen en generatoren) en de trainers (argumentatie, rangschikken, juist/fout, grafieken, formularium),
// die dezelfde pagina met een vaste selectie zijn. Stap 1 hoofdstuk, stap 2 filters (vraagsoort 1–6, vaardigheid,
// oud examen, te controleren), dan starten. Het formularium staat ernaast (paneel).
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AantalVeld, OefenStart, OnderwerpKiezer } from '../../../components/Oefen'
import { PaginaTitel, StapKop } from '../../../components/Pagina'
import { shuffle } from '../../../lib/questions'
import { ITEMS, type Item } from '../alle'
import { HOOFDSTUK_CODES, HOOFDSTUK_NAAM, VAARDIGHEID_NAAM, VAARDIGHEDEN, VRAAGSOORT_NAAM, type Hfd, type Vaardigheid } from '../types'
import FormulariumKnop from '../ui/FormulariumPaneel'
import Reeks from '../ui/Reeks'

export type Trainer = { titel: string; uitleg: string; soorten: Item['soort'][]; vaardigheden?: Vaardigheid[] }
export const TRAINERS: Record<string, Trainer> = {
  argumentatie: { titel: 'Argumentatietrainer', uitleg: 'Eerst het antwoord, dan de redenering die je zou opschrijven (of bouw ze met blokken). Punten zoals op het examen: de helft voor het antwoord, de helft voor de redenering; geen giscorrectie.', soorten: ['argumentatie', 'oud', 'oefening'], vaardigheden: ['concept', 'symbolisch', 'numeriek', 'grafiek', 'rangschikken'] },
  rekenen: { titel: 'Rekentrainer', uitleg: 'Elke oefening uit les, werkzitting en oud examen met telkens andere getallen, en de symboolversie met formules als opties. Elke foute optie is een benoemde klassieke fout.', soorten: ['variant', 'symbool', 'oefening'] },
  rangschikken: { titel: 'Rangschiktrainer', uitleg: 'Sleep 4 tot 6 situaties in volgorde; zet "=" tussen gelijke. De waarheid komt uit de formules.', soorten: ['rangschik'] },
  juistfout: { titel: 'Juist/fout-reeksen', uitleg: 'Altijd 5 stellingen over één wet, met een "waarom" per stelling. Daarna zie je wanneer de wet geldt.', soorten: ['juistfout'] },
  grafieken: { titel: 'Grafiek-lezer', uitleg: 'De assen zijn de valkuil: kijk eerst wat op welke as staat.', soorten: ['grafiek', 'grafiekgen'] },
  formularium: { titel: 'Formulariumtrainer', uitleg: 'Welke formule, welk traagheidsmoment, welke modulus? En wat staat er niet op het formularium?', soorten: ['formularium', 'formgen'] },
}

const soortVan = (it: Item) => it.vraagsoort

export default function BiofysOefenen({ trainer }: { trainer?: keyof typeof TRAINERS }) {
  const t = trainer ? TRAINERS[trainer] : null
  const nav = useNavigate()
  const [hfd, setHfd] = useState<Set<string>>(new Set())
  const [soorten, setSoorten] = useState<Set<number>>(new Set())
  const [vaard, setVaard] = useState<Set<Vaardigheid>>(new Set())
  const [oud, setOud] = useState(false)
  const [twijfel, setTwijfel] = useState(true)
  const [aantal, setAantal] = useState(15)
  const [reeks, setReeks] = useState<string[] | null>(null)

  const basis = useMemo(
    () =>
      ITEMS.filter((i) => {
        if (t && !t.soorten.includes(i.soort)) return false
        if (t?.vaardigheden && !t.vaardigheden.includes(i.vaardigheid)) return false
        if (trainer !== 'argumentatie') return true
        // argumentatietrainer: alleen meerkeuze met een redeneringsstap
        const v = i.maak(() => 0.5)
        return v?.vorm === 'mk' && !!v.redeneringen?.length
      }),
    [t, trainer],
  )
  const filter = (i: Item, metHfd = true) =>
    (!metHfd || !hfd.size || hfd.has(i.hoofdstuk)) && (!soorten.size || soorten.has(soortVan(i))) && (!vaard.size || vaard.has(i.vaardigheid)) && (!oud || i.oud) && (twijfel || !i.teControleren)
  const gekozen = basis.filter((i) => filter(i))

  if (reeks) return <Reeks ids={reeks} titel={t?.titel ?? 'Oefenen'} onStop={() => setReeks(null)} />

  const start = () => {
    const pool = shuffle(gekozen)
    setReeks(pool.slice(0, aantal).map((i) => i.id))
  }
  const wissel = <T,>(set: Set<T>, zet: (s: Set<T>) => void, x: T) => { const n = new Set(set); if (n.has(x)) n.delete(x); else n.add(x); zet(n) }
  const aanwezigeSoorten = [...new Set(basis.map(soortVan))].sort()
  const aanwezigeVaard = VAARDIGHEDEN.filter((v) => basis.some((i) => i.vaardigheid === v))

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PaginaTitel>{t?.titel ?? 'Oefenen'}</PaginaTitel>
        <FormulariumKnop />
      </div>
      {t && <p className="text-sm text-slate-600 dark:text-slate-400">{t.uitleg}</p>}
      <StapKop nr={1} titel="Hoofdstuk" />
      <OnderwerpKiezer
        onderwerpen={HOOFDSTUK_CODES.map((h: Hfd) => ({ id: h, kort: h, titel: HOOFDSTUK_NAAM[h], ids: basis.filter((i) => i.hoofdstuk === h && filter(i, false)).map((i) => i.id) })).filter((o) => o.ids.length)}
        gekozen={(id) => hfd.has(id)}
        kies={(id) => wissel(hfd, setHfd, id)}
        alles={{ aan: !hfd.size, kies: () => setHfd(new Set()) }}
      />
      <StapKop nr={2} titel="Verfijnen" />
      <div className="card space-y-3 !p-4 text-sm">
        {aanwezigeSoorten.length > 1 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 font-medium">Vraagsoort</span>
            {aanwezigeSoorten.map((s) => <button key={s} type="button" className={`btn px-2.5 py-1 text-xs ${soorten.has(s) ? 'btn-primary' : ''}`} onClick={() => wissel(soorten, setSoorten, s)}>{s}. {VRAAGSOORT_NAAM[s]}</button>)}
          </div>
        )}
        {aanwezigeVaard.length > 1 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 font-medium">Vaardigheid</span>
            {aanwezigeVaard.map((v) => <button key={v} type="button" className={`btn px-2.5 py-1 text-xs ${vaard.has(v) ? 'btn-primary' : ''}`} onClick={() => wissel(vaard, setVaard, v)}>{VAARDIGHEID_NAAM[v]}</button>)}
          </div>
        )}
        <label className="flex items-center gap-2"><input type="checkbox" checked={oud} onChange={() => setOud(!oud)} /> Alleen oude examenvragen (en hun varianten)</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={twijfel} onChange={() => setTwijfel(!twijfel)} /> Ook vragen met "Te controleren"</label>
      </div>
      <OefenStart aantal={gekozen.length} tekst={gekozen.length === 1 ? 'vraag of generator' : 'vragen en generatoren'} onStart={start} links={<button type="button" className="btn" onClick={() => nav('/biofys/sessie')}>Dagelijkse sessie</button>}>
        <AantalVeld waarde={aantal} zet={setAantal} />
      </OefenStart>
    </div>
  )
}
