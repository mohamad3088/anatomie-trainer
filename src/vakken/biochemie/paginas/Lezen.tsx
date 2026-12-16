import { PaginaTitel } from '../../../components/Pagina'
import Icoon from '../../../components/Icoon'
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { db } from '../../../lib/db'
import { shuffle } from '../../../lib/questions'
import SessieRunner from '../../../components/SessieRunner'
import { HoofdstukBlok } from '../../../components/Hoofdstuk'
import Blokken from '../ui/Blokken'
import { plaatsVideos } from '../../videoPlaats'
import VideoUitleg from '../../../components/VideoUitleg'
import { videosVoorBegrip, videosVoorSectie } from '../../videos'
import { BIO_SPECS, type BioSpec } from '../kaarten'
import { BEGRIPPEN, HOOFDSTUKKEN, SECTIES, fragmenten, hoofdstukVanSectie, plat, zinnen } from '../inhoud'
import { useBioInstellingen, useLeesStatus, useNotities } from '../opslag'

const VOLGORDE = HOOFDSTUKKEN.flatMap((h) => h.secties.map((s) => s.id))

function useGeoefend() {
  const [set, setSet] = useState(new Set<string>())
  useEffect(() => {
    db.logs.toArray().then((logs) => {
      const sectieVan = new Map(BIO_SPECS.map((s) => [s.id, s.sectie]))
      setSet(new Set(logs.map((l) => sectieVan.get(l.kaartId)).filter((x): x is string => !!x)))
    })
  }, [])
  return set
}

export function zoek(vraag: string): { sectie: string; zin: string }[] {
  const q = vraag.trim().toLowerCase()
  if (q.length < 2) return []
  const uit: { sectie: string; zin: string }[] = []
  for (const h of HOOFDSTUKKEN)
    for (const s of h.secties)
      for (const f of s.blokken.flatMap(fragmenten))
        for (const z of zinnen(f)) {
          const p = plat(z).trim()
          if (p.toLowerCase().includes(q)) uit.push({ sectie: s.id, zin: p })
          if (uit.length >= 60) return uit
        }
  return uit
}

export function Inhoudstafel() {
  const [gelezen] = useLeesStatus()
  const geoefend = useGeoefend()
  const [q, setQ] = useState('')
  const treffers = useMemo(() => zoek(q), [q])
  const leer = HOOFDSTUKKEN.filter((h) => /^H\d+$/.test(h.id)).flatMap((h) => h.secties)
  const pct = (n: number) => Math.round((100 * n) / leer.length)
  return (
    <div className="space-y-4">
      <PaginaTitel>Lezen</PaginaTitel>
      <div className="flex flex-wrap gap-2 text-sm">
        <Link className="btn" to="/bio/grote-lijn"><Icoon naam="Kaart" size={16} className="inline-block align-[-0.15em]" /> De grote lijn</Link>
        <Link className="btn" to="/bio/lezen/oefenvragen-s1">Uitgewerkte oefenvragen</Link>
      </div>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        {pct(leer.filter((s) => gelezen[s.id]?.gelezen).length)} % gelezen · {pct(leer.filter((s) => gelezen[s.id]?.begrepen).length)} % begrepen · {pct(leer.filter((s) => geoefend.has(s.id)).length)} % geoefend
      </p>
      <input className="input" type="search" placeholder="Zoek in de samenvatting…" aria-label="Zoek in de samenvatting" value={q} onChange={(e) => setQ(e.target.value)} />
      {q.trim().length >= 2 ? (
        <ul className="space-y-2">
          {treffers.length === 0 && <li className="text-slate-500">Niets gevonden.</li>}
          {treffers.map((t, i) => (
            <li key={i} className="card !p-3">
              <Link to={`/bio/lezen/${t.sectie}?zin=${encodeURIComponent(t.zin)}`}>
                <span className="block text-xs font-semibold text-teal-700 dark:text-teal-400">{hoofdstukVanSectie(t.sectie)} · {SECTIES.get(t.sectie)!.titel}</span>
                <span className="text-sm">{t.zin}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="hoofdstukken">{HOOFDSTUKKEN.filter((h) => /^H\d+$/.test(h.id)).map((h) => {
          return (
            <HoofdstukBlok key={h.id} titel={<>{h.id} · {h.titel}</>} secties={h.secties} gelezen={gelezen} geoefend={geoefend} basis="/bio/lezen">
              <ul className="mt-2 divide-y divide-slate-200 dark:divide-slate-700">
                {h.secties.map((s) => (
                  <li key={s.id}>
                    <Link className="flex items-center justify-between gap-2 py-2 text-sm" to={`/bio/lezen/${s.id}`}>
                      <span>{s.titel}</span>
                      <span className="shrink-0 text-xs">
                        {gelezen[s.id]?.gelezen && <span className="chip">gelezen</span>} {gelezen[s.id]?.begrepen && <span className="chip !bg-emerald-200 dark:!bg-emerald-800">begrepen</span>} {geoefend.has(s.id) && <span className="chip !bg-sky-200 dark:!bg-sky-800">geoefend</span>}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </HoofdstukBlok>
          )
        })}</div>
      )}
    </div>
  )
}

function BegripPaneel({ term, onSluit }: { term: string; onSluit: () => void }) {
  const laag = term.toLowerCase()
  const begrip = BEGRIPPEN.find((b) => b.term.toLowerCase() === laag)
  const kaarten = useMemo(() => {
    const treffer = zoek(term).slice(0, 12)
    const secties = new Set([begrip?.sectie, ...treffer.map((t) => t.sectie)])
    return BIO_SPECS.filter((s) => secties.has(s.sectie) && (s.kaartSoort === 'begrip' || s.kaartSoort === 'stelling'))
  }, [term])
  const [oefen, setOefen] = useState<BioSpec[] | null>(null)
  return (
    <div className="fixed inset-0 z-30 flex items-end justify-center bg-black/40 sm:items-center" onClick={onSluit}>
      <div className="max-h-[85vh] w-full max-w-lg space-y-3 overflow-y-auto rounded-t-2xl bg-white p-4 dark:bg-slate-800 sm:rounded-2xl" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={term}>
        <div className="flex items-start justify-between gap-2">
          <h2 className="text-lg font-bold">{term}</h2>
          <button className="btn !px-2 !py-1" onClick={onSluit} aria-label="Sluiten">✕</button>
        </div>
        {oefen ? (
          <SessieRunner specs={oefen} modus="oefenen" onKlaar={onSluit} />
        ) : (
          <>
            <p>{begrip?.zin ?? zoek(term)[0]?.zin ?? 'Geen aparte uitleg gevonden.'}</p>
            {begrip && <p className="text-xs text-slate-500">{hoofdstukVanSectie(begrip.sectie)} · {SECTIES.get(begrip.sectie)!.titel} · <Link className="underline" to={`/bio/lezen/${begrip.sectie}?zin=${encodeURIComponent(begrip.zin)}`} onClick={onSluit}>naar de tekst</Link></p>}
            {kaarten.length > 0 && <button className="btn btn-primary" onClick={() => setOefen(shuffle([...kaarten]).slice(0, 5))}>Oefen hierover</button>}
            <VideoUitleg videos={videosVoorBegrip(term)} compact />
          </>
        )}
      </div>
    </div>
  )
}

/** Vragen voor "Check jezelf": van elke soort wat, liefst geen losse begrippen. */
function checkVragen(sectie: string): BioSpec[] {
  const alle = shuffle(BIO_SPECS.filter((s) => s.sectie === sectie && s.kaartSoort !== 'callout' && s.kaartSoort !== 'examen'))
  const prio = ['stelling', 'netwerk', 'generator', 'pad', 'begrip']
  const per = prio.map((p) => alle.filter((s) => s.kaartSoort === p))
  const uit: BioSpec[] = []
  for (let ronde = 0; uit.length < 4 && ronde < 4; ronde++) for (const lijst of per) if (lijst[ronde] && uit.length < 4) uit.push(lijst[ronde])
  const examen = shuffle(BIO_SPECS.filter((s) => s.sectie === sectie && s.kaartSoort === 'examen'))[0]
  return examen ? [...uit, examen] : uit
}

export function LeesSectie() {
  const { sectie = '' } = useParams()
  const [params] = useSearchParams()
  const nav = useNavigate()
  const zin = params.get('zin') ?? undefined
  const s = SECTIES.get(sectie)
  const [gelezen, setGelezen] = useLeesStatus()
  const [notities, setNotities] = useNotities()
  const [inst, setInst] = useBioInstellingen()
  const [begrip, setBegrip] = useState<string | null>(null)
  const [check, setCheck] = useState<BioSpec[] | null>(null)
  const [gehaald, setGehaald] = useState(false)
  const aantal = useMemo(() => checkVragen(sectie).length, [sectie])

  useEffect(() => {
    setCheck(null)
    setGehaald(false)
    setBegrip(null)
    const t = setTimeout(() => {
      const m = document.querySelector('[data-gemarkeerd]')
      if (m) m.scrollIntoView({ block: 'center' })
      else window.scrollTo(0, 0)
    }, 80)
    return () => clearTimeout(t)
  }, [sectie, zin])

  if (!s) return <p>Sectie niet gevonden. <Link className="underline" to="/bio/lezen">Terug</Link></p>
  const i = VOLGORDE.indexOf(sectie)
  const vorige = VOLGORDE[i - 1]
  const volgende = VOLGORDE[i + 1]
  const status = gelezen[sectie] ?? {}
  const { naBlok, onderaan } = plaatsVideos(s.blokken, videosVoorSectie(sectie))
  const markeer = (deel: { gelezen?: number; begrepen?: number }) => setGelezen({ [sectie]: { ...status, ...deel } })

  return (
    <article className="space-y-4">
      <header className="space-y-1">
        <p className="text-sm"><Link className="underline" to="/bio/lezen">Inhoud</Link> · {/^h\d/.test(sectie) ? `${hoofdstukVanSectie(sectie)} ${HOOFDSTUKKEN.find((h) => h.secties.includes(s))!.titel}` : s.titel}</p>
        <PaginaTitel>{s.titel}</PaginaTitel>
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span>Samenvatting p. {s.pagina}</span>
          {status.gelezen && <span className="chip">gelezen</span>}
          {status.begrepen && <span className="chip !bg-emerald-200 dark:!bg-emerald-800">begrepen</span>}
          <span className="ml-auto flex gap-1">
            <button className="btn !px-2 !py-1" aria-label="Kleinere letters" onClick={() => setInst({ lettergrootte: Math.max(13, inst.lettergrootte - 1) })}>A−</button>
            <button className="btn !px-2 !py-1" aria-label="Grotere letters" onClick={() => setInst({ lettergrootte: Math.min(24, inst.lettergrootte + 1) })}>A+</button>
          </span>
        </div>
      </header>

      <div style={{ fontSize: inst.lettergrootte }} className="leading-relaxed">
        <Blokken sectie={sectie} blokken={s.blokken} zin={zin} onBegrip={setBegrip} notities={notities} setNotitie={(k, n) => setNotities({ [k]: n })} videosNaBlok={naBlok} />
      </div>

      <VideoUitleg videos={onderaan} />

      {aantal > 0 && (
        <section className="card space-y-3">
          <h2 className="text-lg font-semibold">Check jezelf</h2>
          {check ? (
            gehaald ? <p className="font-medium text-emerald-600">Alle {check.length} vragen juist beantwoord.</p> : <SessieRunner specs={check} modus="leren" eisJuist onKlaar={() => setGehaald(true)} />
          ) : (
            <button className="btn btn-primary" onClick={() => { setCheck(checkVragen(sectie)); markeer({ gelezen: status.gelezen ?? Date.now() }) }}>Start {aantal} vragen</button>
          )}
          <div className="flex flex-wrap gap-2">
            {!status.gelezen && <button className="btn" onClick={() => markeer({ gelezen: Date.now() })}>Markeer als gelezen</button>}
            <button className="btn" disabled={!gehaald || !!status.begrepen} onClick={() => markeer({ gelezen: status.gelezen ?? Date.now(), begrepen: Date.now() })}>{status.begrepen ? '✓ Begrepen' : 'Markeer als begrepen'}</button>
          </div>
          {!gehaald && !status.begrepen && <p className="text-xs text-slate-500">“Begrepen” wordt actief zodra je de vragen juist hebt.</p>}
        </section>
      )}
      {aantal === 0 && !status.gelezen && <button className="btn" onClick={() => markeer({ gelezen: Date.now() })}>Markeer als gelezen</button>}

      <div className="flex justify-between gap-2">
        <button className="btn" disabled={!vorige} onClick={() => nav(`/bio/lezen/${vorige}`)}>← Vorige</button>
        <button className="btn" disabled={!volgende} onClick={() => nav(`/bio/lezen/${volgende}`)}>Volgende →</button>
      </div>
      {begrip && <BegripPaneel term={begrip} onSluit={() => setBegrip(null)} />}
    </article>
  )
}

export function GroteLijn() {
  const s = HOOFDSTUKKEN.find((h) => h.id === 'grotelijn')!.secties[0]
  const [begrip, setBegrip] = useState<string | null>(null)
  return (
    <article className="space-y-4">
      <PaginaTitel>De grote lijn</PaginaTitel>
      <p className="text-sm text-slate-500">Klik op een hoofdstuknummer om door te lezen.</p>
      <div className="leading-relaxed"><Blokken sectie={s.id} blokken={s.blokken} onBegrip={setBegrip} links /></div>
      <section className="card">
        <h2 className="mb-2 font-semibold">Alle hoofdstukken</h2>
        <ul className="space-y-1 text-sm">
          {HOOFDSTUKKEN.filter((h) => /^H\d+$/.test(h.id)).map((h) => (
            <li key={h.id}><Link className="underline" to={`/bio/lezen/${h.secties[0].id}`}>{h.id} · {h.titel}</Link></li>
          ))}
        </ul>
      </section>
      {begrip && <BegripPaneel term={begrip} onSluit={() => setBegrip(null)} />}
    </article>
  )
}
