// Innervatie sorteren: spieren in het juiste bakje leggen (V3, VII, XI, XII, C1/ansa cervicalis, plexus cervicalis,
// brachialis, lumbosacralis). Tikken: eerst een kaartje, dan een bakje (werkt ook op gsm). Alleen spieren die volgens de
// databank in precies één bakje vallen (gen/trainers.ts).
import { useRef, useState } from 'react'
import { PaginaTitel, StapKop } from '../../../components/Pagina'
import { db } from '../../../lib/db'
import { logVan } from '../../../lib/srs'
import type { Regio } from '../databank'
import { BAKJES, SORTEER, naamVanId, sorteerRonde, trainerSpec, type SorteerKaartje } from '../gen/trainers'

const PER_RONDE = 8

export default function ThkInnervatie() {
  const [regio, setRegio] = useState<Regio | 'alle'>('alle')
  const [kaartjes, setKaartjes] = useState<SorteerKaartje[]>(() => sorteerRonde(PER_RONDE, Math.random))
  const [plaats, setPlaats] = useState<Record<string, string>>({})
  const [gekozen, setGekozen] = useState<string | null>(null)
  const [gecontroleerd, setGecontroleerd] = useState(false)
  const [totaal, setTotaal] = useState({ juist: 0, fout: 0 })
  const start = useRef(Date.now())

  const nieuweRonde = (r: Regio | 'alle' = regio) => {
    setKaartjes(sorteerRonde(PER_RONDE, Math.random, r === 'alle' ? undefined : r))
    setPlaats({})
    setGekozen(null)
    setGecontroleerd(false)
    start.current = Date.now()
  }
  const leg = (bakje: string) => {
    if (!gekozen || gecontroleerd) return
    setPlaats((p) => ({ ...p, [gekozen]: bakje }))
    const volgende = kaartjes.find((k) => k.spier !== gekozen && !plaats[k.spier])
    setGekozen(volgende?.spier ?? null)
  }
  const controleer = async () => {
    setGecontroleerd(true)
    const ms = Math.round((Date.now() - start.current) / Math.max(1, kaartjes.length))
    let j = 0
    for (const k of kaartjes) {
      const goed = plaats[k.spier] === k.bakje
      if (goed) j++
      await db.logs.add(logVan(trainerSpec('innervatie', k.spier, k.hoofdstuk, k.regio, 'innerveert'), goed ? 3 : 1, goed ? 1 : 0, ms, 'oefenen', new Date(), plaats[k.spier]))
    }
    setTotaal((t) => ({ juist: t.juist + j, fout: t.fout + kaartjes.length - j }))
  }
  const losse = kaartjes.filter((k) => !plaats[k.spier])
  const label = (id: string) => BAKJES.find((b) => b.id === id)?.label ?? id
  const juist = kaartjes.filter((k) => plaats[k.spier] === k.bakje).length

  return (
    <div className="space-y-5">
      <PaginaTitel>Innervatie sorteren</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        Tik een spier aan en daarna het bakje van de zenuw die ze innerveert. Een kaartje dat al in een bakje ligt, kun je opnieuw aantikken om het te verplaatsen.
        {totaal.juist + totaal.fout > 0 && <> Tot nu toe: <b>{totaal.juist}</b> juist, <b>{totaal.fout}</b> fout.</>}
      </p>
      <div className="flex flex-wrap gap-2">
        {(['alle', 'hoofdhals', 'lichaam'] as const).map((r) => (
          <button key={r} className={`chip ${regio === r ? '!bg-teal-600 !text-white' : ''}`} aria-pressed={regio === r} onClick={() => { setRegio(r); nieuweRonde(r) }}>
            {r === 'alle' ? `Alles (${SORTEER.length} spieren)` : r === 'hoofdhals' ? 'Hoofd-hals' : 'Lichaam'}
          </button>
        ))}
      </div>

      <section className="space-y-2">
        <StapKop nr={1} titel={losse.length ? 'Kies een spier' : gecontroleerd ? 'Resultaat' : 'Alles ligt in een bakje'} />
        <div className="flex min-h-12 flex-wrap gap-2">
          {losse.map((k) => (
            <button key={k.spier} className={`btn ${gekozen === k.spier ? 'btn-primary' : ''}`} aria-pressed={gekozen === k.spier} onClick={() => setGekozen(k.spier)}>{naamVanId(k.spier)}</button>
          ))}
          {!losse.length && !gecontroleerd && <button className="btn btn-primary" onClick={() => void controleer()}>Controleer</button>}
          {gecontroleerd && (
            <>
              <p className="self-center font-medium">{juist} van {kaartjes.length} juist.</p>
              <button className="btn btn-primary" onClick={() => nieuweRonde()}>Nieuwe ronde</button>
            </>
          )}
        </div>
      </section>

      <section className="space-y-2">
        <StapKop nr={2} titel="Leg ze in het juiste bakje" />
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {BAKJES.map((b) => {
            const erin = kaartjes.filter((k) => plaats[k.spier] === b.id)
            return (
              <div key={b.id} role="button" tabIndex={0} onClick={() => leg(b.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') leg(b.id) }}
                className={`card !p-3 min-h-24 cursor-pointer space-y-2 ${gekozen && !gecontroleerd ? 'ring-2 ring-teal-400/60 hover:ring-teal-500' : ''}`}>
                <p className="text-sm font-semibold">{b.label}</p>
                <div className="flex flex-wrap gap-1">
                  {erin.map((k) => {
                    const goed = k.bakje === b.id
                    return (
                      <button key={k.spier} disabled={gecontroleerd}
                        className={`chip text-left ${gecontroleerd ? (goed ? '!bg-emerald-200 dark:!bg-emerald-800' : '!bg-rose-200 dark:!bg-rose-800') : ''}`}
                        onClick={(e) => { e.stopPropagation(); setGekozen(k.spier); setPlaats((p) => { const n = { ...p }; delete n[k.spier]; return n }) }}>
                        {naamVanId(k.spier)}{gecontroleerd && !goed && <> → {label(k.bakje)}</>}
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {gecontroleerd && (
        <section className="card space-y-1 text-sm">
          <p className="font-semibold">Welke zenuw precies?</p>
          <ul className="list-disc pl-5">
            {kaartjes.map((k) => <li key={k.spier}>{naamVanId(k.spier)}: {k.zenuwen.map(naamVanId).join(', ')} ({label(k.bakje)})</li>)}
          </ul>
        </section>
      )}
    </div>
  )
}
