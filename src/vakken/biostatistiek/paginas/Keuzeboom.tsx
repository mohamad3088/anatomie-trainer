import { PaginaTitel } from '../../../components/Pagina'
import { StopKnop } from '../../../components/Oefen'
// Beslisboom-trainer: eerst de drie assen, dan de techniek. Wat je mist wordt per as bijgehouden.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import VraagRunner, { type Resultaat } from '../../../components/VraagRunner'
import { db } from '../../../lib/db'
import { mulberry32, type Vraag } from '../../../lib/questions'
import { logVan } from '../../../lib/srs'
import { useApp } from '../../../state'
import { AS_LABEL, boomKaartId, gemisteAssen } from '../boom'
import { naarBoomVraag } from '../bouw'
import { willekeurigScenario } from '../gen/beslis'
import { sectieVoor } from '../inhoud'
import type { Opgave } from '../types'

type Huidig = { naam: string; opgave: Opgave; vraag: Vraag; nr: number }

export default function BiostatKeuzeboom() {
  const { ctx } = useApp()
  const [huidig, setHuidig] = useState<Huidig | null>(null)
  const [stand, setStand] = useState({ juist: 0, totaal: 0, gemist: {} as Record<string, number> })

  const volgende = (vorige?: string) => {
    const rng = mulberry32(Math.floor(Math.random() * 2 ** 31))
    const { naam, opgave } = willekeurigScenario(rng, vorige)
    const [h, kop] = opgave.les!
    const vraag = naarBoomVraag(opgave, { kaartId: boomKaartId(naam), hoofdstuk: h, concept: 'techniekkeuze', label: 'Keuzeboom', sectie: sectieVoor(h, kop), bron: 'Keuzeboom uit “De grote lijn”', verberg: true }, rng)
    setHuidig((x) => ({ naam, opgave, vraag, nr: (x?.nr ?? 0) + 1 }))
    window.scrollTo(0, 0)
  }

  const klaar = async (r: Resultaat) => {
    const gemist = gemisteAssen(huidig!.opgave.assen!, r.gegeven)
    const spec = { id: boomKaartId(huidig!.naam), hoofdstuk: huidig!.vraag.hoofdstuk, soort: 'techniekkeuze', type: 'biostat', prof: 'Molenberghs' }
    await db.logs.add(logVan(spec, r.rating, r.b.punten, r.ms, 'oefenen', new Date(), gemist.length ? `as:${gemist.join('|')}` : undefined))
    setStand((s) => ({ juist: s.juist + (gemist.length ? 0 : 1), totaal: s.totaal + 1, gemist: gemist.reduce((m, a) => ({ ...m, [a]: (m[a] ?? 0) + 1 }), s.gemist) }))
    volgende(huidig!.naam)
  }

  if (huidig)
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <StopKnop onClick={() => setHuidig(null)} />
          <span>{stand.juist} van {stand.totaal} helemaal juist</span>
        </div>
        {Object.keys(stand.gemist).length > 0 && (
          <p className="text-xs text-slate-500">Gemist: {Object.entries(stand.gemist).map(([a, n]) => `${AS_LABEL[a]} ${n}×`).join(' · ')}</p>
        )}
        <VraagRunner key={huidig.nr} vraag={huidig.vraag} ctx={ctx} fsrsKnoppen={false} onKlaar={klaar} />
      </div>
    )

  return (
    <div className="space-y-4">
      <PaginaTitel>Keuzeboom: welke techniek?</PaginaTitel>
      <p className="text-slate-600 dark:text-slate-400">Elke situatie ontleed je in drie assen voor je de techniek kiest. Mis je er een, dan zie je precies waar je redenering breekt.</p>
      <ol className="card list-decimal space-y-1 !pl-9 text-sm">
        <li><b>Type uitkomst:</b> continu, binair of categorisch, tijd tot een gebeurtenis, of een telling.</li>
        <li><b>Groepen of predictoren:</b> 2, meer dan 2, één continue verklarende variabele of meerdere variabelen.</li>
        <li><b>Samenhang:</b> onafhankelijk, gepaard, of herhaald en geclusterd.</li>
      </ol>
      <div className="flex flex-wrap gap-2">
        <button className="btn btn-primary !px-8 !py-3" onClick={() => volgende()}>Start</button>
        <Link className="btn !py-3" to="/biostat/grote-lijn">Eerst de keuzeboom bekijken</Link>
      </div>
    </div>
  )
}
