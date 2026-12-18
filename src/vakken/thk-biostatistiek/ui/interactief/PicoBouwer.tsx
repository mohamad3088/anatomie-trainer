// PICO/PIRT bouwen: de casus, stukjes naar de vakken slepen, nakijken met uitleg, en daarna de examenvraag
// "kies de juiste PICO" (uit dezelfde data, via kaarten.ts). Logt tbs:pico:<id> (bouwen en examenvraag).
import { useMemo, useRef, useState } from 'react'
import { K } from '../../bank'
import { schudOpties } from '../../gezien'
import { maakRng } from '../../logica/basis'
import { lettersVan, letterNaam, nakijken, stukjes, type Letter } from '../../logica/pico'
import type { PicoCasus } from '../../schema'
import type { Opgave } from '../../types'
import Kaart, { type Uitslag } from '../Kaart'
import Md from '../Md'
import { LeesLink, Uitslag as Melding } from './Bouw'
import { logOefening } from './log'
import SleepVakken from './SleepVakken'

const kaartId = (p: PicoCasus) => `tbs:pico:${p.id}`

/** De examenvraag "welke PICO past?" uit kaarten.ts (vorm "geheel"), met geschudde opties. */
function examenvraag(p: PicoCasus): Opgave | null {
  for (let i = 0; i < 40; i++) {
    const o = K.ruw(kaartId(p), { rng: Math.random })
    if (o?.variant === 'geheel') return schudOpties(o, Math.random)
  }
  return null
}

export default function PicoBouwer({ casussen }: { casussen: PicoCasus[] }) {
  const [volgorde] = useState(() => [...casussen].sort(() => Math.random() - 0.5))
  const [nr, setNr] = useState(0)
  const p = volgorde[nr % volgorde.length]
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1e9))
  const st = useMemo(() => stukjes(p, maakRng(seed)), [p, seed])
  const [toewijzing, setToewijzing] = useState<Record<string, string | undefined>>({})
  const [nagekeken, setNagekeken] = useState(false)
  const [stap, setStap] = useState<'bouw' | 'examen'>('bouw')
  const start = useRef(Date.now())
  const ex = useMemo(() => (stap === 'examen' ? examenvraag(p) : null), [stap, p])
  const pirt = p.soort === 'pirt'
  const ls = lettersVan(p)
  const res = nagekeken ? nakijken(p, st, toewijzing as Partial<Record<Letter, string>>) : null
  const aantalGoed = res?.filter((r) => r.goed).length ?? 0

  const volgende = () => {
    setNr((n) => n + 1)
    setSeed(Math.floor(Math.random() * 1e9))
    setToewijzing({})
    setNagekeken(false)
    setStap('bouw')
    start.current = Date.now()
  }
  const kijkNa = () => {
    const r = nakijken(p, st, toewijzing as Partial<Record<Letter, string>>)
    setNagekeken(true)
    const goed = r.filter((x) => x.goed).length
    void logOefening(kaartId(p), { juist: goed === 4, punten: goed / 4, ms: Date.now() - start.current, gegeven: `bouw:${goed}/4`, hoofdstuk: p.hoofdstuk })
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        <span className="chip">{pirt ? 'PIRT' : 'PICO'}</span>
        <span className="chip">H{p.hoofdstuk}</span>
        <span className="chip">casus {(nr % volgorde.length) + 1} van {volgorde.length}</span>
        {p.teControleren && <span className="chip !bg-amber-200 !text-amber-950 dark:!bg-amber-700 dark:!text-amber-50" title={p.twijfel}>Te controleren</span>}
      </div>
      <Md tekst={p.casus} className="leading-relaxed" />

      {stap === 'bouw' ? (
        <>
          <p className="text-sm text-slate-600 dark:text-slate-400">Sleep elk stukje naar het juiste vak, of tik een stukje aan en tik dan een vak. Niet elk stukje hoort erbij.</p>
          <SleepVakken
            stukjes={st}
            vakken={ls.map((l) => ({ id: l, letter: l, naam: letterNaam(l, pirt) }))}
            toewijzing={toewijzing}
            zet={setToewijzing}
            klaar={nagekeken}
            oordeel={res ? Object.fromEntries(res.map((r) => [r.letter, { goed: r.goed, uitleg: r.goed ? undefined : <><span>{r.uitleg}</span> <span className="block">Juist: <b>{r.juist}</b></span></> }])) : undefined}
          />
          {!nagekeken ? (
            <button className="btn btn-primary" onClick={kijkNa} disabled={Object.values(toewijzing).filter(Boolean).length < 4}>Nakijken</button>
          ) : (
            <div className="space-y-2">
              <Melding goed={aantalGoed === 4}>{aantalGoed} van de 4 vakken juist.</Melding>
              <p className="text-xs text-slate-500 dark:text-slate-400">Bron: H{p.hoofdstuk}, “{p.kop}” · <LeesLink sectie={p.sectie}>Lees dit na</LeesLink></p>
              <div className="flex flex-wrap gap-2">
                <button className="btn btn-primary" onClick={() => setStap('examen')}>Examenvraag: kies de juiste {pirt ? 'PIRT' : 'PICO'}</button>
                <button className="btn" onClick={volgende}>Volgende casus</button>
              </div>
            </div>
          )}
        </>
      ) : ex ? (
        <div className="space-y-2">
          <Kaart
            key={`${p.id}-${seed}`}
            opgave={{ ...ex, stam: `**Welke ${pirt ? 'PIRT' : 'PICO'} past bij deze klinische vraag?**` }}
            onAntwoord={(u: Uitslag) => logOefening(u.kaartId, { juist: u.juist, ms: u.ms, gegeven: u.gegeven, hoofdstuk: p.hoofdstuk })}
            onVolgende={volgende}
          />
        </div>
      ) : (
        <button className="btn" onClick={volgende}>Volgende casus</button>
      )}
    </div>
  )
}
