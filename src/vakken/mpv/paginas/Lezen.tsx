import { PaginaTitel } from '../../../components/Pagina'
import Icoon from '../../../components/Icoon'
import { useEffect, useMemo, useState } from 'react'
import { HoofdstukBlok } from '../../../components/Hoofdstuk'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { db } from '../../../lib/db'
import { GROTE_LIJN, HOOFDSTUKKEN, LEERSTOF, NIET_VERWERKT, OEFENVRAGEN, SECTIES, kort, zoek } from '../inhoud'
import { GENERATOREN } from '../gen'
import { sectieVoor } from '../inhoud'
import { useMpvInstellingen, useLeesStatus, useNotities } from '../opslag'
import Blokken from '../ui/Blokken'
import VideoUitleg from '../../../components/VideoUitleg'
import { plaatsVideos } from '../../videoPlaats'
import { videosVoorSectie } from '../../videos'
import { VRAGEN, isOudC } from '../bank'
import { OPEN_LABEL, VAARDIGHEID_LABEL, type Vaardigheid } from '../types'
import { schud } from '../../zorgtraject/gen/basis'
import { Reeks } from '../ui/Reeks'

/** Een trainer telt als oefening van de sectie van zijn kop. */
const SECTIE_VAN_GEN = new Map(GENERATOREN.map((g) => [g.id, sectieVoor(g.hoofdstuk, g.kop)]))
// trainers bij een sectie (link onderaan)
const TRAINERS_BIJ = (sectie: string) => GENERATOREN.filter((g) => SECTIE_VAN_GEN.get(g.id) === sectie)

const VOLGORDE = [...HOOFDSTUKKEN, OEFENVRAGEN, NIET_VERWERKT].flatMap((h) => h.secties.map((s) => s.id))

/** Gesloten vragen per sectie (controlevragen onderaan, en de vaardigheden die eruit volgen). */
const VRAGEN_PER_SECTIE = new Map<string, string[]>()
const VAARDIGHEDEN_PER_SECTIE = new Map<string, Set<Vaardigheid>>()
for (const v of VRAGEN) {
  if (isOudC(v)) continue
  const s = sectieVoor(v.hoofdstuk, v.kop)
  VRAGEN_PER_SECTIE.set(s, [...(VRAGEN_PER_SECTIE.get(s) ?? []), v.kaart])
  VAARDIGHEDEN_PER_SECTIE.set(s, (VAARDIGHEDEN_PER_SECTIE.get(s) ?? new Set()).add(v.vaardigheid))
}
for (const g of GENERATOREN) {
  const s = SECTIE_VAN_GEN.get(g.id)!
  VAARDIGHEDEN_PER_SECTIE.set(s, (VAARDIGHEDEN_PER_SECTIE.get(s) ?? new Set()).add(g.vaardigheid))
}
/** De sectie met het model van elk type open vraag (eerste sectie van dat hoofdstuk waarvan de titel het woord bevat). */
const OPEN_KOP: Record<string, [number, string]> = { views: [2, 'VIEWS'], visgraat: [11, 'visgraat'], kaders: [6, 'kaders'], ars: [12, 'ars-moriendi'] }
const OPEN_BIJ = new Map<string, string>()
for (const [type, [h, woord]] of Object.entries(OPEN_KOP)) {
  const sec = HOOFDSTUKKEN.find((x) => x.id === `MP${h}`)?.secties.find((x) => x.titel.toLowerCase().includes(woord.toLowerCase()))
  if (sec) OPEN_BIJ.set(sec.id, type)
}

function useGeoefend() {
  const [set, setSet] = useState(new Set<string>())
  useEffect(() => {
    db.logs.where('kaartId').startsWith('mp:').toArray().then((logs) => {
      const sectieVanKaart = new Map<string, string>([...VRAGEN_PER_SECTIE].flatMap(([s, ids]) => ids.map((id) => [id, s] as [string, string])))
      setSet(new Set(logs.map((l) => SECTIE_VAN_GEN.get(l.kaartId) ?? sectieVanKaart.get(l.kaartId)).filter((x): x is string => !!x)))
    })
  }, [])
  return set
}

export function Inhoudstafel() {
  const [gelezen] = useLeesStatus()
  const geoefend = useGeoefend()
  const [q, setQ] = useState('')
  const treffers = useMemo(() => zoek(q), [q])
  const leer = LEERSTOF.flatMap((h) => h.secties)
  const pct = (n: number) => Math.round((100 * n) / leer.length)
  return (
    <div className="space-y-4">
      <PaginaTitel>Lezen</PaginaTitel>
      <div className="flex flex-wrap gap-2 text-sm">
        <Link className="btn" to="/mpv/grote-lijn"><Icoon naam="Kaart" size={16} className="inline-block align-[-0.15em]" /> De grote lijn</Link>
        <Link className="btn" to={`/mpv/lezen/${OEFENVRAGEN.secties[0]?.id}`}><Icoon naam="PenLine" size={16} className="inline-block align-[-0.15em]" /> Oefenvragen uit de samenvatting</Link>
        <Link className="btn" to={`/mpv/lezen/${NIET_VERWERKT.secties[0]?.id}`}><Icoon naam="Info" size={16} className="inline-block align-[-0.15em]" /> Wat niet verwerkt is</Link>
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
              <Link to={`/mpv/lezen/${t.sectie}?zin=${encodeURIComponent(t.zin)}`}>
                <span className="block text-xs font-semibold text-teal-700 dark:text-teal-400">{SECTIES.get(t.sectie)!.titel}</span>
                <span className="break-words text-sm">{t.zin}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="hoofdstukken">{HOOFDSTUKKEN.map((h) => (
          <HoofdstukBlok key={h.id} titel={<>{kort(h.id) && `${kort(h.id)} · `}{h.titel}</>} secties={h.secties} gelezen={gelezen} geoefend={geoefend} basis="/mpv/lezen">
            <ul className="mt-2 divide-y divide-slate-200 dark:divide-slate-700">
              {h.secties.map((s) => (
                <li key={s.id}>
                  {s.groep && <p className="pt-3 text-xs font-semibold uppercase tracking-wide text-slate-500">{s.groep}</p>}
                  <Link className="flex items-center justify-between gap-2 py-2 text-sm" to={`/mpv/lezen/${s.id}`}>
                    <span>{s.titel}</span>
                    <span className="shrink-0 text-xs">
                      {gelezen[s.id]?.gelezen && <span className="chip">gelezen</span>} {gelezen[s.id]?.begrepen && <span className="chip !bg-emerald-200 dark:!bg-emerald-800">begrepen</span>} {geoefend.has(s.id) && <span className="chip !bg-sky-200 dark:!bg-sky-800">geoefend</span>}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </HoofdstukBlok>
        ))}</div>
      )}
    </div>
  )
}

export function LeesSectie() {
  const { sectie = '' } = useParams()
  const [params] = useSearchParams()
  const zin = params.get('zin') ?? undefined
  const s = SECTIES.get(sectie)
  const [gelezen, setGelezen] = useLeesStatus()
  const [notities, setNotities] = useNotities()
  const [inst, setInst] = useMpvInstellingen()
  const [check, setCheck] = useState<{ ids: string[]; nr: number } | null>(null)
  const [gehaald, setGehaald] = useState<string | null>(null)

  useEffect(() => {
    setCheck(null)
    setGehaald(null)
    const t = setTimeout(() => {
      const m = document.querySelector('[data-gemarkeerd]')
      if (m) m.scrollIntoView({ block: 'center' })
      else window.scrollTo(0, 0)
    }, 80)
    return () => clearTimeout(t)
  }, [sectie, zin])

  if (!s) return <p>Sectie niet gevonden. <Link className="underline" to="/mpv/lezen">Terug</Link></p>
  const i = VOLGORDE.indexOf(sectie)
  const vorige = i > 0 ? VOLGORDE[i - 1] : undefined
  const volgende = i >= 0 ? VOLGORDE[i + 1] : undefined
  const status = gelezen[sectie] ?? {}
  const markeer = (deel: { gelezen?: number; begrepen?: number }) => setGelezen({ [sectie]: { ...status, ...deel } })
  const hoofdstuk = HOOFDSTUKKEN.find((h) => h.secties.includes(s))
  const trainers = TRAINERS_BIJ(sectie)
  const { naBlok, onderaan } = plaatsVideos(s.blokken, videosVoorSectie(sectie))
  const vragen = VRAGEN_PER_SECTIE.get(sectie) ?? []
  const startCheck = () => {
    setGehaald(null)
    setCheck((c) => ({ ids: schud(vragen, Math.random).slice(0, 3), nr: (c?.nr ?? 0) + 1 }))
    if (!status.gelezen) markeer({ gelezen: Date.now() })
  }

  return (
    <article className="space-y-4">
      <header className="space-y-1">
        <p className="text-sm"><Link className="underline" to="/mpv/lezen">Inhoud</Link>{hoofdstuk && ` · ${kort(hoofdstuk.id)} ${hoofdstuk.titel}`}</p>
        <PaginaTitel>{s.titel}</PaginaTitel>
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          {status.gelezen && <span className="chip">gelezen</span>}
          {status.begrepen && <span className="chip !bg-emerald-200 dark:!bg-emerald-800">begrepen</span>}
          {[...(VAARDIGHEDEN_PER_SECTIE.get(sectie) ?? [])].map((v) => <span key={v} className="chip !bg-sky-100 dark:!bg-sky-900/50" title="Op het examen gevraagd als">{VAARDIGHEID_LABEL[v]}</span>)}
          {OPEN_BIJ.has(sectie) && <Link to="/mpv/open" className="chip !bg-violet-100 underline dark:!bg-violet-900/50">Open vraag: {OPEN_LABEL[OPEN_BIJ.get(sectie) as keyof typeof OPEN_LABEL]}</Link>}
          <span className="ml-auto flex gap-1">
            <button className="btn !px-2 !py-1" aria-label="Kleinere letters" onClick={() => setInst({ lettergrootte: Math.max(13, inst.lettergrootte - 1) })}>A−</button>
            <button className="btn !px-2 !py-1" aria-label="Grotere letters" onClick={() => setInst({ lettergrootte: Math.min(24, inst.lettergrootte + 1) })}>A+</button>
          </span>
        </div>
      </header>

      <div style={{ fontSize: inst.lettergrootte }} className="break-words leading-relaxed">
        <Blokken sectie={sectie} blokken={s.blokken} zin={zin} notities={notities} setNotitie={(k, n) => setNotities({ [k]: n })} videosNaBlok={naBlok} />
      </div>

      <VideoUitleg videos={onderaan} />

      <section className="card space-y-3">
        <h2 className="text-lg font-semibold">{vragen.length ? 'Heb je het begrepen?' : 'Klaar met dit stuk?'}</h2>
        {check ? (
          gehaald ? (
            <>
              <p className="font-medium text-emerald-600">{gehaald}</p>
              {vragen.length > 3 && <button className="btn" onClick={startCheck}>Nog 3 vragen</button>}
            </>
          ) : (
            <Reeks key={check.nr} ids={check.ids} bron="leren" kort onKlaar={(r) => setGehaald(`Klaar: ${r.juist} van ${r.totaal} helemaal juist. Fout? Lees het stuk hierboven opnieuw.`)} />
          )
        ) : (
          vragen.length > 0 && <button className="btn btn-primary" onClick={startCheck}>{Math.min(3, vragen.length)} controlevragen</button>
        )}
        {trainers.length > 0 && (
          <p className="flex flex-wrap gap-2 text-sm">
            {trainers.map((g) => <Link key={g.id} className="btn" to={`/mpv/trainers?gen=${encodeURIComponent(g.id)}`}><Icoon naam="Calculator" size={16} className="inline-block align-[-0.15em]" /> Trainer: {g.naam}</Link>)}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          {!status.gelezen && <button className="btn" onClick={() => markeer({ gelezen: Date.now() })}>Markeer als gelezen</button>}
          {!status.begrepen && <button className="btn" onClick={() => markeer({ gelezen: status.gelezen ?? Date.now(), begrepen: Date.now() })}>Markeer als begrepen</button>}
        </div>
      </section>

      <nav className="flex justify-between gap-2 pt-2 text-sm">
        {vorige ? <Link className="btn" to={`/mpv/lezen/${vorige}`}>← Vorige</Link> : <span />}
        {volgende && <Link className="btn btn-primary" to={`/mpv/lezen/${volgende}`}>Volgende →</Link>}
      </nav>
    </article>
  )
}

export function GroteLijn() {
  return (
    <div className="space-y-4">
      <p className="text-sm"><Link className="underline" to="/mpv/lezen">Inhoud</Link></p>
      <PaginaTitel>De grote lijn</PaginaTitel>
      {GROTE_LIJN.secties.map((s) => (
        <section key={s.id} className="space-y-3 break-words">
          {GROTE_LIJN.secties.length > 1 && <h2 className="text-lg font-semibold">{s.titel}</h2>}
          <Blokken sectie={s.id} blokken={s.blokken} />
        </section>
      ))}
    </div>
  )
}
