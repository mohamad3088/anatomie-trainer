// Biologie THK — Lezen: de samenvatting H0–H11 + grote lijn, oefenvragen (Z2) en "niet verwerkt", woordelijk
// (zelfde opbouw als spijs/paginas/Lezen.tsx). Video's onderaan elke sectie (inhoud/videos.json).
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { HoofdstukBlok } from '../../../components/Hoofdstuk'
import Icoon from '../../../components/Icoon'
import { PaginaTitel } from '../../../components/Pagina'
import { GROTE_LIJN, HOOFDSTUKKEN, LEERSTOF, NIET_VERWERKT, OEFENVRAGEN, SECTIES, kort, zoek, type Sectie } from '../inhoud'
import { useLeesStatus, useNotities, useThkBioInstellingen } from '../opslag'
import Blokken from '../ui/Blokken'
import VideoUitleg from '../../../components/VideoUitleg'
import { videosVoorSectie } from '../../videos'

const B = '/thk-bio'
const VOLGORDE = [...HOOFDSTUKKEN, OEFENVRAGEN, NIET_VERWERKT].flatMap((h) => h.secties.map((s) => s.id))

/** Een sectie waarin de samenvatting een oude examenvraag aanhaalt (marker *(oud examen …)*). */
export const metOudExamen = (s: Sectie) => !!s.m?.includes('oud-examen') || s.blokken.some((b) => 'm' in b && b.m?.includes('oud-examen'))

function OudChip() {
  return <span className="chip !bg-amber-100 !text-amber-900 dark:!bg-amber-900/40 dark:!text-amber-100">oud examen</span>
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
        <Link className="btn" to={`${B}/grote-lijn`}><Icoon naam="Kaart" size={16} className="inline-block align-[-0.15em]" /> De grote lijn</Link>
        <Link className="btn" to={`${B}/lezen/${OEFENVRAGEN.secties[0]?.id}`}><Icoon naam="PenLine" size={16} className="inline-block align-[-0.15em]" /> Oude examenvragen met uitleg</Link>
        <Link className="btn" to={`${B}/lezen/${NIET_VERWERKT.secties[0]?.id}`}><Icoon naam="Info" size={16} className="inline-block align-[-0.15em]" /> Wat niet verwerkt is</Link>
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
              <Link to={`${B}/lezen/${t.sectie}?zin=${encodeURIComponent(t.zin)}`}>
                <span className="block text-xs font-semibold text-teal-700 dark:text-teal-400">{SECTIES.get(t.sectie)!.titel}</span>
                <span className="break-words text-sm">{t.zin}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="hoofdstukken">{HOOFDSTUKKEN.map((h) => (
          <HoofdstukBlok key={h.id} titel={<>{kort(h.id) && `${kort(h.id)} · `}{h.titel}</>} onder={kort(h.id) ? undefined : 'Inleiding: alleen lezen'} secties={h.secties} gelezen={gelezen} basis={`${B}/lezen`}>
            <ul className="mt-2 divide-y divide-slate-200 dark:divide-slate-700">
              {h.secties.map((s) => (
                <li key={s.id}>
                  {s.groep && <p className="pt-3 text-xs font-semibold uppercase tracking-wide text-slate-500">{s.groep}</p>}
                  <Link className="flex items-center justify-between gap-2 py-2 text-sm" to={`${B}/lezen/${s.id}`}>
                    <span>{s.titel}</span>
                    <span className="flex shrink-0 flex-wrap justify-end gap-1 text-xs">
                      {metOudExamen(s) && <OudChip />}
                      {gelezen[s.id]?.gelezen && <span className="chip">gelezen</span>}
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
  const [inst, setInst] = useThkBioInstellingen()

  useEffect(() => {
    const t = setTimeout(() => {
      const m = document.querySelector('[data-gemarkeerd]')
      if (m) m.scrollIntoView({ block: 'center' })
      else window.scrollTo(0, 0)
    }, 80)
    return () => clearTimeout(t)
  }, [sectie, zin])

  if (!s) return <p>Sectie niet gevonden. <Link className="underline" to={`${B}/lezen`}>Terug</Link></p>
  const i = VOLGORDE.indexOf(sectie)
  const vorige = i > 0 ? VOLGORDE[i - 1] : undefined
  const volgende = i >= 0 ? VOLGORDE[i + 1] : undefined
  const status = gelezen[sectie] ?? {}
  const markeer = (deel: { gelezen?: number; begrepen?: number }) => setGelezen({ [sectie]: { ...status, ...deel } })
  const hoofdstuk = [...HOOFDSTUKKEN, OEFENVRAGEN, NIET_VERWERKT].find((h) => h.secties.includes(s))

  return (
    <article className="space-y-4">
      <header className="space-y-1">
        <p className="text-sm"><Link className="underline" to={`${B}/lezen`}>Inhoud</Link>{hoofdstuk && ` · ${kort(hoofdstuk.id) ? kort(hoofdstuk.id) + ' ' : ''}${hoofdstuk.titel}`}</p>
        <PaginaTitel>{s.titel}</PaginaTitel>
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          {metOudExamen(s) && <OudChip />}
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

      <VideoUitleg videos={videosVoorSectie(sectie)} />

      <section className="card space-y-3">
        <h2 className="text-lg font-semibold">Klaar met dit stuk?</h2>
        {hoofdstuk && kort(hoofdstuk.id) && <p className="text-sm text-slate-600 dark:text-slate-400">Toets jezelf: <Link className="underline" to={`${B}/oefenen?hoofdstuk=${hoofdstuk.id}`}>oefenvragen van {kort(hoofdstuk.id)}</Link>.</p>}
        <div className="flex flex-wrap gap-2">
          {!status.gelezen && <button className="btn" onClick={() => markeer({ gelezen: Date.now() })}>Markeer als gelezen</button>}
          {!status.begrepen && <button className="btn btn-primary" onClick={() => markeer({ gelezen: status.gelezen ?? Date.now(), begrepen: Date.now() })}>Markeer als begrepen</button>}
        </div>
      </section>

      <nav className="flex justify-between gap-2 pt-2 text-sm">
        {vorige ? <Link className="btn" to={`${B}/lezen/${vorige}`}>← Vorige</Link> : <span />}
        {volgende && <Link className="btn btn-primary" to={`${B}/lezen/${volgende}`}>Volgende →</Link>}
      </nav>
    </article>
  )
}

export function GroteLijn() {
  return (
    <div className="space-y-4">
      <p className="text-sm"><Link className="underline" to={`${B}/lezen`}>Inhoud</Link></p>
      <PaginaTitel>De grote lijn</PaginaTitel>
      {GROTE_LIJN.secties.map((s) => (
        <section key={s.id} className="space-y-3 break-words leading-relaxed">
          {GROTE_LIJN.secties.length > 1 && <h2 className="text-lg font-semibold">{s.titel}</h2>}
          <Blokken sectie={s.id} blokken={s.blokken} />
        </section>
      ))}
    </div>
  )
}
