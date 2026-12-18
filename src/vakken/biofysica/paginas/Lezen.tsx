// Lezen: de samenvatting H0–H6 + grote lijn (Z1) en "niet verwerkt" (Z3), woordelijk (zelfde opbouw als spijs/paginas/Lezen.tsx).
// De uitgewerkte oefenvragen (Z2) staan op een eigen pagina (Oefenvragen.tsx), maar zijn hier ook per sectie te lezen.
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { HoofdstukBlok } from '../../../components/Hoofdstuk'
import Icoon from '../../../components/Icoon'
import { PaginaTitel } from '../../../components/Pagina'
import { ALLE_DELEN, GROTE_LIJN, HOOFDSTUKKEN, HOOFDSTUK_VAN_SECTIE, LEERSTOF, NIET_VERWERKT, OEFENVRAGEN, SECTIES, kort, zoek } from '../inhoud'
import { useBiofysInstellingen, useLeesStatus, useNotities } from '../opslag'
import Blokken from '../ui/Blokken'
import VideoUitleg from '../../../components/VideoUitleg'
import { videosVoorSectie } from '../../videos'
import { plaatsVideos } from '../../videoPlaats'

const VOLGORDE = [...HOOFDSTUKKEN, OEFENVRAGEN, NIET_VERWERKT].flatMap((h) => h.secties.map((s) => s.id))
const DEEL = new Map(ALLE_DELEN.map((h) => [h.id, h]))
const titelVan = (code: string) => {
  const h = DEEL.get(code)
  return h ? `${kort(code) ? `${kort(code)} · ` : ''}${h.titel}` : ''
}

export function Inhoudstafel() {
  const [gelezen] = useLeesStatus()
  const [q, setQ] = useState('')
  const treffers = useMemo(() => zoek(q), [q])
  const leer = LEERSTOF.flatMap((h) => h.secties)
  const pct = (n: number) => Math.round((100 * n) / Math.max(1, leer.length))
  return (
    <div className="space-y-4">
      <PaginaTitel>Lezen</PaginaTitel>
      <div className="flex flex-wrap gap-2 text-sm">
        <Link className="btn" to="/biofys/grote-lijn"><Icoon naam="Kaart" size={16} />De grote lijn</Link>
        <Link className="btn" to="/biofys/oefenvragen"><Icoon naam="MessageSquareText" size={16} />Oefenvragen met uitwerking</Link>
        <Link className="btn" to={`/biofys/lezen/${NIET_VERWERKT.secties[0]?.id}`}><Icoon naam="Info" size={16} />Wat niet verwerkt is</Link>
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
              <Link to={`/biofys/lezen/${t.sectie}?zin=${encodeURIComponent(t.zin)}`}>
                <span className="block text-xs font-semibold text-teal-700 dark:text-teal-400">{titelVan(HOOFDSTUK_VAN_SECTIE.get(t.sectie) ?? '')} › {SECTIES.get(t.sectie)!.titel}</span>
                <span className="break-words text-sm">{t.zin}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="hoofdstukken">{HOOFDSTUKKEN.map((h) => (
          <HoofdstukBlok key={h.id} titel={titelVan(h.id)} secties={h.secties} gelezen={gelezen} basis="/biofys/lezen">
            <ul className="mt-2 divide-y divide-slate-200 dark:divide-slate-700">
              {h.secties.map((s, i) => (
                <li key={s.id}>
                  {s.groep && s.groep !== h.secties[i - 1]?.groep && <p className="pt-3 text-xs font-semibold uppercase tracking-wide text-slate-500">{s.groep}</p>}
                  <Link className={`flex items-center justify-between gap-2 py-2 text-sm ${s.groep ? 'pl-3' : ''}`} to={`/biofys/lezen/${s.id}`}>
                    <span>{s.titel}</span>
                    <span className="flex shrink-0 flex-wrap justify-end gap-1 text-xs">
                      {s.blokken.some((b) => b.t === 'p' && /\*\(oud examen/.test(b.tekst)) && <span className="chip !bg-amber-100 !text-amber-900 dark:!bg-amber-500/20 dark:!text-amber-100">oud examen</span>}
                      {gelezen[s.id]?.gelezen && !gelezen[s.id]?.begrepen && <span className="chip">gelezen</span>}
                      {gelezen[s.id]?.begrepen && <span className="chip !bg-emerald-200 dark:!bg-emerald-800">begrepen</span>}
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
  const [inst, setInst] = useBiofysInstellingen()

  useEffect(() => {
    const t = setTimeout(() => {
      const m = document.querySelector('[data-gemarkeerd]')
      if (m) m.scrollIntoView({ block: 'center' })
      else window.scrollTo(0, 0)
    }, 80)
    return () => clearTimeout(t)
  }, [sectie, zin])

  if (!s) return <p>Sectie niet gevonden. <Link className="underline" to="/biofys/lezen">Terug</Link></p>
  const i = VOLGORDE.indexOf(sectie)
  const vorige = i > 0 ? VOLGORDE[i - 1] : undefined
  const volgende = i >= 0 ? VOLGORDE[i + 1] : undefined
  const status = gelezen[sectie] ?? {}
  const videos = plaatsVideos(s.blokken, videosVoorSectie(sectie))
  const markeer = (deel: { gelezen?: number; begrepen?: number }) => setGelezen({ [sectie]: { ...status, ...deel } })
  const code = HOOFDSTUK_VAN_SECTIE.get(sectie) ?? ''

  return (
    <article className="space-y-4">
      <header className="space-y-1">
        <p className="text-sm"><Link className="underline" to="/biofys/lezen">Inhoud</Link> · {titelVan(code)}{s.groep && ` › ${s.groep}`}</p>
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
        <Blokken sectie={sectie} blokken={s.blokken} zin={zin} notities={notities} setNotitie={(k, n) => setNotities({ [k]: n })} videosNaBlok={videos.naBlok} />
      </div>
      <VideoUitleg videos={videos.onderaan} />

      <section className="card space-y-3">
        <h2 className="text-lg font-semibold">Klaar met dit stuk?</h2>
        <div className="flex flex-wrap gap-2">
          {!status.gelezen && <button className="btn" onClick={() => markeer({ gelezen: Date.now() })}>Markeer als gelezen</button>}
          {!status.begrepen && <button className="btn btn-primary" onClick={() => markeer({ gelezen: status.gelezen ?? Date.now(), begrepen: Date.now() })}>Markeer als begrepen</button>}
          {status.begrepen && <button className="btn" onClick={() => setGelezen({ [sectie]: { gelezen: status.gelezen } })}>Toch niet begrepen</button>}
        </div>
      </section>

      <nav className="flex justify-between gap-2 pt-2 text-sm">
        {vorige ? <Link className="btn" to={`/biofys/lezen/${vorige}`}>← Vorige</Link> : <span />}
        {volgende && <Link className="btn btn-primary" to={`/biofys/lezen/${volgende}`}>Volgende →</Link>}
      </nav>
    </article>
  )
}

export function GroteLijn() {
  return (
    <div className="space-y-4">
      <p className="text-sm"><Link className="underline" to="/biofys/lezen">Inhoud</Link></p>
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
