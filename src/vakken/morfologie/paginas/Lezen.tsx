// Lezen: de samenvatting H0–H6 en Z1 (grote lijn), woordelijk (zelfde opbouw als spijs/epidemiologie).
// Bij de FDI-sectie staat een klikbaar gebit, bij de doorbraaksecties een leeftijdsschuif (zodra tanden.json er is).
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { HoofdstukBlok } from '../../../components/Hoofdstuk'
import Icoon from '../../../components/Icoon'
import { PaginaTitel } from '../../../components/Pagina'
import { vakInfo } from '../../register'
import { aanwezigOp, inHetBot, redeneer } from '../doorbraak'
import { naam, volledigeNaam, type Gebit } from '../fdi'
import { TANDEN } from '../inhoud'
import { useLeesStatus, useMorfInstellingen, useNotities } from '../opslag'
import { ALLE_DELEN, GROTE_LIJN, HOOFDSTUKKEN, HOOFDSTUK_VAN_SECTIE, SECTIES, kort, zoek } from '../samenvatting'
import Blokken from '../ui/Blokken'
import Tandenboog, { FdiGebit } from '../ui/Tandenboog'

const BASIS = '/morf/lezen'
const VOLGORDE = ALLE_DELEN.flatMap((h) => h.secties.map((s) => s.id))
const DELEN = [...HOOFDSTUKKEN, GROTE_LIJN]
const FDI_SECTIE = 'mo1-tandnummering-fdi'
const DOORBRAAK_SECTIES = new Set(['mo6-ontwikkeling-doorbraak-grote-schema', 'mo6-doorbraaktijden-melkgebit', 'mo6-doorbraaktijden-definitief-gebit', 'mo6-leeftijdsbepaling-zo-redeneer-je'])

/** "Oefen dit stuk" verschijnt pas als het vak een Oefenen-pagina heeft (fase 2). */
const oefenPagina = () => vakInfo('morfologie').paginas.find((p) => p.groep === 'oefenen' && !p.alleenStart)?.to

export function Inhoudstafel() {
  const [gelezen] = useLeesStatus()
  const [q, setQ] = useState('')
  const treffers = useMemo(() => zoek(q), [q])
  const leer = HOOFDSTUKKEN.flatMap((h) => h.secties)
  const pct = (n: number) => Math.round((100 * n) / Math.max(1, leer.length))
  return (
    <div className="space-y-4">
      <PaginaTitel>Lezen</PaginaTitel>
      <div className="flex flex-wrap gap-2 text-sm">
        <Link className="btn" to={`${BASIS}/${GROTE_LIJN.secties[0]?.id}`}><Icoon naam="Kaart" size={16} /> De grote lijn: regels en uitzonderingen</Link>
      </div>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        {pct(leer.filter((s) => gelezen[s.id]?.gelezen).length)} % gelezen · {pct(leer.filter((s) => gelezen[s.id]?.begrepen).length)} % begrepen
      </p>
      <input className="input" type="search" placeholder="Zoek in de samenvatting…" aria-label="Zoek in de samenvatting" value={q} onChange={(e) => setQ(e.target.value)} />
      {q.trim().length >= 2 ? (
        <ul className="space-y-2">
          {treffers.length === 0 && <li className="text-slate-500">Niets gevonden.</li>}
          {treffers.map((t, i) => (
            <li key={i} className="card !p-3">
              <Link to={`${BASIS}/${t.sectie}?zin=${encodeURIComponent(t.zin)}`}>
                <span className="block text-xs font-semibold text-teal-700 dark:text-teal-400">{SECTIES.get(t.sectie)!.titel}</span>
                <span className="break-words text-sm">{t.zin}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="hoofdstukken">
          {DELEN.map((h) => (
            <HoofdstukBlok key={h.id} titel={<>{kort(h.id)} · {h.titel}</>} secties={h.secties} gelezen={gelezen} basis={BASIS}>
              <ul className="mt-2 divide-y divide-slate-200 dark:divide-slate-700">
                {h.secties.map((s, i) => (
                  <li key={s.id}>
                    {s.groep && h.secties[i - 1]?.groep !== s.groep && <p className="pt-3 text-xs font-semibold uppercase tracking-wide text-slate-500">{s.groep}</p>}
                    <Link className="flex items-center justify-between gap-2 py-2 text-sm" to={`${BASIS}/${s.id}`}>
                      <span>{s.titel}</span>
                      <span className="flex shrink-0 flex-wrap justify-end gap-1 text-xs">
                        {gelezen[s.id]?.gelezen && <span className="chip">gelezen</span>}
                        {gelezen[s.id]?.begrepen && <span className="chip !bg-emerald-200 dark:!bg-emerald-800">begrepen</span>}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </HoofdstukBlok>
          ))}
        </div>
      )}
    </div>
  )
}

/** Klikbaar FDI-gebit: klik een tand en je ziet zijn nummer en naam. */
function FdiOefening() {
  const [gebit, setGebit] = useState<Gebit>('definitief')
  const [gekozen, setGekozen] = useState<number | null>(null)
  return (
    <section className="card space-y-3" aria-label="Klikbaar FDI-gebit">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">Probeer het: klik een tand</h2>
        <div className="flex gap-1" role="group" aria-label="Gebit">
          {(['definitief', 'melk'] as const).map((g) => (
            <button key={g} type="button" className={`btn !px-3 !py-1 text-sm ${gebit === g ? 'btn-primary' : ''}`} aria-pressed={gebit === g} onClick={() => { setGebit(g); setGekozen(null) }}>{g === 'melk' ? 'Melkgebit' : 'Definitief'}</button>
          ))}
        </div>
      </div>
      <FdiGebit gebit={gebit} onKies={setGekozen} markeer={gekozen ? { [gekozen]: 'gekozen' } : undefined} />
      <p className="min-h-6 text-center text-sm" aria-live="polite">{gekozen ? <><b>{gekozen}</b>: {volledigeNaam(gekozen)}</> : 'Klik een tand om zijn naam te zien.'}</p>
    </section>
  )
}

/** Leeftijdsschuif: welke tanden staan in de mond op deze leeftijd (uit de doorbraaktijden in tanden.json)? */
function LeeftijdSchuif() {
  const [leeftijd, setLeeftijd] = useState(8)
  if (!TANDEN.length) return null
  const mond = aanwezigOp(TANDEN, leeftijd)
  const r = redeneer(TANDEN, mond)
  const tekst = leeftijd < 2 ? `${Math.round(leeftijd * 12)} maanden` : `${String(leeftijd).replace('.', ',')} jaar`
  return (
    <section className="card space-y-3" aria-label="Leeftijdsschuif">
      <h2 className="text-lg font-semibold">Welke tanden zie je op {tekst}?</h2>
      <input type="range" min={0} max={22} step={0.25} value={leeftijd} onChange={(e) => setLeeftijd(Number(e.target.value))} className="w-full" aria-label="Leeftijd in jaren" />
      <Tandenboog aanwezig={mond} inBot={inHetBot(TANDEN, leeftijd)} titel={`Gebit op ${tekst}`} />
      <p className="text-sm text-slate-600 dark:text-slate-400">{mond.length} tanden in de mond ({mond.filter((n) => n >= 50).length} melktanden). {r.tekst}</p>
      <p className="text-xs text-slate-500">Een tand telt als doorgebroken vanaf het begin van zijn doorbraaktijd. Zie je {r.laatst ? naam(r.laatst.fdi) : '…'}? Dan ben je minstens zo oud.</p>
    </section>
  )
}

export function LeesSectie() {
  const { sectie = '' } = useParams()
  const [params] = useSearchParams()
  const zin = params.get('zin') ?? undefined
  const s = SECTIES.get(sectie)
  const [gelezen, setGelezen] = useLeesStatus()
  const [notities, setNotities] = useNotities()
  const [inst, setInst] = useMorfInstellingen()

  useEffect(() => {
    const t = setTimeout(() => {
      const m = document.querySelector('[data-gemarkeerd]')
      if (m) m.scrollIntoView({ block: 'center' })
      else window.scrollTo(0, 0)
    }, 80)
    return () => clearTimeout(t)
  }, [sectie, zin])

  if (!s) return <p>Sectie niet gevonden. <Link className="underline" to={BASIS}>Terug</Link></p>
  const i = VOLGORDE.indexOf(sectie)
  const vorige = i > 0 ? VOLGORDE[i - 1] : undefined
  const volgende = i >= 0 ? VOLGORDE[i + 1] : undefined
  const status = gelezen[sectie] ?? {}
  const markeer = (deel: { gelezen?: number; begrepen?: number }) => setGelezen({ [sectie]: { ...status, ...deel } })
  const hId = HOOFDSTUK_VAN_SECTIE.get(sectie)!
  const hoofdstuk = DELEN.find((h) => h.id === hId)!
  const oefen = oefenPagina()

  return (
    <article className="space-y-4">
      <header className="space-y-1">
        <p className="text-sm"><Link className="underline" to={BASIS}>Inhoud</Link> · {kort(hoofdstuk.id)} {hoofdstuk.titel}{s.groep && ` · ${s.groep}`}</p>
        <PaginaTitel>{s.titel}</PaginaTitel>
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          {status.gelezen && <span className="chip">gelezen</span>}
          {status.begrepen && <span className="chip !bg-emerald-200 dark:!bg-emerald-800">begrepen</span>}
          <span className="ml-auto flex gap-1">
            <button className="btn !px-2 !py-1" aria-label="Kleinere letters" onClick={() => setInst({ lettergrootte: Math.max(13, inst.lettergrootte - 1) })}>A−</button>
            <button className="btn !px-2 !py-1" aria-label="Grotere letters" onClick={() => setInst({ lettergrootte: Math.min(24, inst.lettergrootte + 1) })}>A+</button>
          </span>
        </div>
      </header>

      <div style={{ fontSize: inst.lettergrootte }} className="break-words leading-relaxed">
        <Blokken sectie={sectie} blokken={s.blokken} zin={zin} notities={notities} setNotitie={(k, n) => setNotities({ [k]: n })} />
      </div>

      {sectie === FDI_SECTIE && <FdiOefening />}
      {DOORBRAAK_SECTIES.has(sectie) && <LeeftijdSchuif />}

      <section className="card space-y-3">
        <h2 className="text-lg font-semibold">Klaar met dit stuk?</h2>
        <div className="flex flex-wrap gap-2">
          {!status.gelezen && <button className="btn" onClick={() => markeer({ gelezen: Date.now() })}>Markeer als gelezen</button>}
          {!status.begrepen && <button className="btn" onClick={() => markeer({ gelezen: status.gelezen ?? Date.now(), begrepen: Date.now() })}>Markeer als begrepen</button>}
          {oefen && hoofdstuk.id !== 'MOZ1' && hoofdstuk.id !== 'MO0' && <Link className="btn btn-primary" to={`${oefen}?hoofdstuk=${hoofdstuk.id}`}><Icoon naam="Target" size={16} />Oefen dit stuk</Link>}
        </div>
      </section>

      <nav className="flex justify-between gap-2 pt-2 text-sm">
        {vorige ? <Link className="btn" to={`${BASIS}/${vorige}`}>← Vorige</Link> : <span />}
        {volgende && <Link className="btn btn-primary" to={`${BASIS}/${volgende}`}>Volgende →</Link>}
      </nav>
    </article>
  )
}
