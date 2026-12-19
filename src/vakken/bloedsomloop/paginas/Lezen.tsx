// Lezen: de samenvatting H0–H16, de oude examenvragen met uitwerking (Z2) en wat niet verwerkt is (Z3), woordelijk.
// Elke ### en #### is een sectie (id's zoals vragen/SECTIES.json); een ###-kop zonder eigen tekst toont zijn subsecties.
// Onder een sectie: de video's van inhoud/videos.json (met "Behandelt" en "Ontbreekt", ook waar de video afwijkt van de cursus).
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { HoofdstukBlok } from '../../../components/Hoofdstuk'
import Icoon from '../../../components/Icoon'
import VideoUitleg from '../../../components/VideoUitleg'
import { PaginaTitel } from '../../../components/Pagina'
import { ANALYSE, ALLE_DELEN, GROTE_LIJN, HOOFDSTUKKEN, HOOFDSTUK_VAN_SECTIE, LEERSTOF, NIET_VERWERKT, OEFENVRAGEN, SECTIES, deelVan, heeftTekst, kinderen, kort, leesbaar, zoek, type Hoofdstuk } from '../inhoud'
import { videosVoorSectie } from '../../videos'
import { useBloedInstellingen, useLeesStatus, useNotities, type LeesStatus } from '../opslag'
import Blokken from '../ui/Blokken'
import { MERK } from '../tekst'
import Tekst from '../ui/Tekst'

const VOLGORDE = [...HOOFDSTUKKEN, OEFENVRAGEN, NIET_VERWERKT].flatMap((h) => leesbaar(h).map((s) => s.id))
const DEEL = new Map(ALLE_DELEN.map((h) => [h.id, h]))
const titelVan = (code: string) => {
  const h = DEEL.get(code)
  return h ? `${kort(code) ? `${kort(code)} · ` : ''}${h.titel}` : ''
}

function Status({ id, gelezen }: { id: string; gelezen: LeesStatus }) {
  const s = gelezen[id]
  if (s?.begrepen) return <span className="chip !bg-emerald-200 dark:!bg-emerald-800">begrepen</span>
  if (s?.gelezen) return <span className="chip">gelezen</span>
  return null
}

function SectieLijst({ h, gelezen }: { h: Hoofdstuk; gelezen: LeesStatus }) {
  return (
    <ul className="mt-2 divide-y divide-slate-200 dark:divide-slate-700">
      {h.secties.map((s) => (
        <li key={s.id}>
          <Link className={`flex items-center justify-between gap-2 py-2 text-sm ${s.niveau === 4 ? 'pl-4 text-slate-700 dark:text-slate-300' : 'font-medium'}`} to={`/bloed/lezen/${s.id}`}>
            <span>{s.titel}</span>
            <span className="flex shrink-0 flex-wrap justify-end gap-1 text-xs">
              {s.m?.some((x) => x === 'proefexamen') && <span className="chip !bg-amber-100 !text-amber-900 dark:!bg-amber-500/20 dark:!text-amber-100">proefexamen</span>}
              {heeftTekst(s) && <Status id={s.id} gelezen={gelezen} />}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

export function Inhoudstafel() {
  const [gelezen] = useLeesStatus()
  const [q, setQ] = useState('')
  const treffers = useMemo(() => zoek(q), [q])
  const leer = LEERSTOF.flatMap(leesbaar)
  const pct = (n: number) => Math.round((100 * n) / Math.max(1, leer.length))
  return (
    <div className="space-y-4">
      <PaginaTitel>Lezen</PaginaTitel>
      <div className="flex flex-wrap gap-2 text-sm">
        <Link className="btn" to="/bloed/grote-lijn"><Icoon naam="Kaart" size={16} />De grote lijn</Link>
        <Link className="btn" to={`/bloed/lezen/${OEFENVRAGEN.secties[0]?.id}`}><Icoon naam="MessageSquareText" size={16} />Oude examenvragen met uitwerking</Link>
        <Link className="btn" to={ANALYSE}><Icoon naam="ChartColumn" size={16} />Oud examen analyse</Link>
        <Link className="btn" to={`/bloed/lezen/${NIET_VERWERKT.secties[0]?.id}`}><Icoon naam="Info" size={16} />Wat niet verwerkt is</Link>
      </div>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        {pct(leer.filter((s) => gelezen[s.id]?.gelezen || gelezen[s.id]?.begrepen).length)} % gelezen · {pct(leer.filter((s) => gelezen[s.id]?.begrepen).length)} % begrepen
      </p>
      <input className="input" type="search" placeholder="Zoek in de samenvatting…" aria-label="Zoek in de samenvatting" value={q} onChange={(e) => setQ(e.target.value)} />
      {q.trim().length >= 2 ? (
        <ul className="space-y-2">
          {treffers.length === 0 && <li className="text-slate-500">Niets gevonden.</li>}
          {treffers.map((t, i) => (
            <li key={i} className="card !p-3">
              <Link to={`/bloed/lezen/${t.sectie}?zin=${encodeURIComponent(t.zin)}`}>
                <span className="block text-xs font-semibold text-teal-700 dark:text-teal-400">{titelVan(HOOFDSTUK_VAN_SECTIE.get(t.sectie) ?? '')} › {SECTIES.get(t.sectie)!.titel}</span>
                <span className="break-words text-sm">{t.zin}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="hoofdstukken">
          {[...HOOFDSTUKKEN, OEFENVRAGEN, NIET_VERWERKT].map((h) => {
            const d = deelVan(h.id)
            return (
              <HoofdstukBlok key={h.id} titel={titelVan(h.id)} onder={d ? `${d.deel} · ${d.docent}` : h.id === OEFENVRAGEN.id ? 'Alle oude examenvragen 2011–2026 met uitwerking' : undefined} secties={leesbaar(h)} gelezen={gelezen} basis="/bloed/lezen">
                <SectieLijst h={h} gelezen={gelezen} />
              </HoofdstukBlok>
            )
          })}
        </div>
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
  const [inst, setInst] = useBloedInstellingen()

  useEffect(() => {
    const t = setTimeout(() => {
      const m = document.querySelector('[data-gemarkeerd]')
      if (m) m.scrollIntoView({ block: 'center' })
      else window.scrollTo(0, 0)
    }, 80)
    return () => clearTimeout(t)
  }, [sectie, zin])

  if (!s) return <p>Sectie niet gevonden. <Link className="underline" to="/bloed/lezen">Terug</Link></p>
  const code = HOOFDSTUK_VAN_SECTIE.get(sectie) ?? ''
  // een ###-kop zonder eigen tekst: verder bij zijn eerste subsectie
  const plaats = heeftTekst(s) ? sectie : (kinderen(sectie)[0]?.id ?? sectie)
  const i = VOLGORDE.indexOf(plaats)
  const vorige = i > 0 ? VOLGORDE[i - 1] : undefined
  const volgende = heeftTekst(s) ? (i >= 0 ? VOLGORDE[i + 1] : undefined) : plaats !== sectie ? plaats : undefined
  const status = gelezen[sectie] ?? {}
  const markeer = (deel: { gelezen?: number; begrepen?: number }) => setGelezen({ [sectie]: { ...status, ...deel } })
  const ouder = s.ouder ? SECTIES.get(s.ouder) : undefined

  return (
    <article className="space-y-4">
      <header className="space-y-1">
        <p className="text-sm">
          <Link className="underline" to="/bloed/lezen">Inhoud</Link> · {titelVan(code)}
          {ouder && <> › <Link className="underline" to={`/bloed/lezen/${ouder.id}`}>{ouder.titel}</Link></>}
        </p>
        <PaginaTitel>{s.titel}</PaginaTitel>
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          {s.kop && <span className="text-sm"><Tekst tekst={(s.kop.match(new RegExp(MERK.source, 'gi')) ?? []).join(' ')} /></span>}
          {status.gelezen && <span className="chip">gelezen</span>}
          {status.begrepen && <span className="chip !bg-emerald-200 dark:!bg-emerald-800">begrepen</span>}
          <span className="ml-auto flex gap-1">
            <button className="btn !px-2 !py-1" aria-label="Kleinere letters" onClick={() => setInst({ lettergrootte: Math.max(13, inst.lettergrootte - 1) })}>A−</button>
            <button className="btn !px-2 !py-1" aria-label="Grotere letters" onClick={() => setInst({ lettergrootte: Math.min(24, inst.lettergrootte + 1) })}>A+</button>
          </span>
        </div>
      </header>

      {heeftTekst(s) ? (
        <div style={{ fontSize: inst.lettergrootte }} className="break-words leading-relaxed">
          <Blokken sectie={sectie} blokken={s.blokken} zin={zin} notities={notities} setNotitie={(k, n) => setNotities({ [k]: n })} />
        </div>
      ) : (
        <section className="card space-y-2">
          <p className="text-sm text-slate-600 dark:text-slate-400">Dit deel bestaat uit:</p>
          <ul className="divide-y divide-slate-200 dark:divide-slate-700">
            {kinderen(sectie).map((k) => (
              <li key={k.id}><Link className="flex items-center justify-between gap-2 py-2 text-sm" to={`/bloed/lezen/${k.id}`}><span>{k.titel}</span><Status id={k.id} gelezen={gelezen} /></Link></li>
            ))}
          </ul>
        </section>
      )}

      <VideoUitleg videos={videosVoorSectie(sectie)} />

      {heeftTekst(s) && (
        <section className="card space-y-3">
          <h2 className="text-lg font-semibold">Klaar met dit stuk?</h2>
          <div className="flex flex-wrap gap-2">
            {!status.gelezen && <button className="btn" onClick={() => markeer({ gelezen: Date.now() })}>Markeer als gelezen</button>}
            {!status.begrepen && <button className="btn btn-primary" onClick={() => markeer({ gelezen: status.gelezen ?? Date.now(), begrepen: Date.now() })}>Markeer als begrepen</button>}
            {status.begrepen && <button className="btn" onClick={() => setGelezen({ [sectie]: { gelezen: status.gelezen } })}>Toch niet begrepen</button>}
          </div>
        </section>
      )}

      <nav className="flex justify-between gap-2 pt-2 text-sm">
        {vorige ? <Link className="btn" to={`/bloed/lezen/${vorige}`}><Icoon naam="ChevronRight" size={16} className="rotate-180" />Vorige</Link> : <span />}
        {volgende && <Link className="btn btn-primary" to={`/bloed/lezen/${volgende}`}>Volgende<Icoon naam="ChevronRight" size={16} /></Link>}
      </nav>
    </article>
  )
}

export function GroteLijn() {
  return (
    <div className="space-y-4">
      <p className="text-sm"><Link className="underline" to="/bloed/lezen">Inhoud</Link></p>
      <PaginaTitel>De grote lijn</PaginaTitel>
      {GROTE_LIJN.secties.map((s) => (
        <section key={s.id} className="space-y-3 break-words leading-relaxed">
          {GROTE_LIJN.secties.length > 1 && s.titel !== 'Inleiding' && <h2 className="text-lg font-semibold">{s.titel}</h2>}
          <Blokken sectie={s.id} blokken={s.blokken} />
        </section>
      ))}
    </div>
  )
}
