// Een reeks opgaven in SessieKader. Oefenen logt alleen (rapport), de herhaalplanning verandert niet.
// Logs: kaartId = opgave-id, `gegeven` = lab:<gekozen tekst>@<juiste tekst> (verwarringsparen in het rapport;
// tot fase 3 stonden daar optieletters, die telt het rapport niet). In de sessie werkt `naAntwoord` FSRS van het concept bij.
import { useMemo, useRef, useState } from 'react'
import { StopKnop } from '../../../components/Oefen'
import { SessieKader, SessieKlaar } from '../../../components/Pagina'
import { db } from '../../../lib/db'
import { logVan } from '../../../lib/srs'
import { maak, type Bron, type Opgave } from '../opgaven'
import OpgaveKaart, { type Antwoord } from './OpgaveKaart'

const kortTekst = (t: string) => (t.length > 80 ? `${t.slice(0, 79)}…` : t).replace(/@/g, '(at)')

/** wat een optie betekent: `betekenis` voor label-opties ("Lijn 2"), anders de tekst */
const zin = (x?: Opgave['opties'][number]) => x && (x.betekenis ?? x.tekst)

export async function logAntwoord(o: Opgave, a: Antwoord, bron: 'oefenen' | 'sessie' = 'oefenen') {
  const juist = o.opties.find((x) => x.juist)
  if (!juist && !o.volgorde) return // onvolledige vraag zonder antwoord: niet loggen
  const log = logVan({ id: o.id, hoofdstuk: o.hoofdstuk, soort: o.soort, type: 'thkbio', prof: o.herkomst }, a.juist ? 3 : 1, a.juist ? 1 : 0, a.ms, bron, new Date(), a.gekozen && juist ? `lab:${kortTekst(zin(o.opties.find((x) => x.id === a.gekozen)) ?? a.gekozen)}@${kortTekst(zin(juist)!)}` : undefined)
  await db.logs.add(log)
}

export default function Reeks({ bronnen, titel = 'Reeks', bron = 'oefenen', naAntwoord, onStop }: { bronnen: Bron[]; titel?: string; bron?: 'oefenen' | 'sessie'; naAntwoord?: (i: number, a: Antwoord) => Promise<void>; onStop: () => void }) {
  // index in `bronnen` blijft bewaard (naAntwoord), ook als een bron geen opgave geeft
  const opgaven = useMemo(() => bronnen.map((b, k) => ({ o: maak(b), k })).filter((x): x is { o: Opgave; k: number } => !!x.o), [bronnen])
  const [i, setI] = useState(0)
  const [stand, setStand] = useState({ juist: 0, fout: 0 })
  const ms = useRef(0)
  const o = opgaven[i]?.o
  if (!o)
    return (
      <div className="card space-y-3 text-center">
        <SessieKlaar res={{ totaal: stand.juist + stand.fout, juist: stand.juist, fout: stand.fout, ms: ms.current }} titel={`${titel} klaar`} />
        <button className="btn btn-primary" onClick={onStop}>Terug</button>
      </div>
    )
  const klaar = async (a: Antwoord) => {
    ms.current += a.ms
    if (o.volgorde || o.opties.some((x) => x.juist)) setStand((s) => (a.juist ? { ...s, juist: s.juist + 1 } : { ...s, fout: s.fout + 1 }))
    await logAntwoord(o, a, bron)
    await naAntwoord?.(opgaven[i].k, a)
    setI((x) => x + 1)
    window.scrollTo(0, 0)
  }
  return (
    <div className="space-y-3">
      <StopKnop onClick={onStop} />
      <SessieKader positie={i + 1} totaal={opgaven.length} stand={stand}>
        <OpgaveKaart key={`${o.id}-${i}`} opgave={o} onKlaar={klaar} />
      </SessieKader>
    </div>
  )
}
