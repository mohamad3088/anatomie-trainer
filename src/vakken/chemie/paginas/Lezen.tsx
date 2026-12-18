// Lezen: de samenvatting CH0–CH8 + grote lijn, oefenvragen (Z2) en "niet verwerkt", met figuren, KaTeX, zoeken,
// markeren en notities (kv chem:*). Na elke sectie: "Oefen dit stuk" naar /chem/oefenen?sectie=….
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { HoofdstukBlok } from '../../../components/Hoofdstuk'
import Icoon from '../../../components/Icoon'
import { PaginaTitel } from '../../../components/Pagina'
import { GROTE_LIJN, HOOFDSTUKKEN, LEERSTOF, NIET_VERWERKT, OEFENVRAGEN, SECTIES, kort, nummer, zoek } from '../inhoud'
import { KAARTEN } from '../kaarten'
import { useChemInstellingen, useLeesStatus, useNotities } from '../opslag'
import Blokken from '../ui/Blokken'

const BASIS = '/chem/lezen'
const DELEN = [...HOOFDSTUKKEN, OEFENVRAGEN, NIET_VERWERKT]
const VOLGORDE = DELEN.flatMap((h) => h.secties.map((s) => s.id))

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
        <Link className="btn" to="/chem/grote-lijn"><Icoon naam="Kaart" size={16} className="inline-block align-[-0.15em]" /> De grote lijn en de formules</Link>
        <Link className="btn" to={`${BASIS}/${OEFENVRAGEN.secties[0]?.id}`}><Icoon naam="PenLine" size={16} className="inline-block align-[-0.15em]" /> Oude examenvragen uitgewerkt</Link>
        <Link className="btn" to={`${BASIS}/${NIET_VERWERKT.secties[0]?.id}`}><Icoon naam="Info" size={16} className="inline-block align-[-0.15em]" /> Wat niet verwerkt is</Link>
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
        <div className="hoofdstukken">{HOOFDSTUKKEN.map((h) => (
          <HoofdstukBlok key={h.id} titel={<>{kort(h.id)} · {h.titel}</>} onder={h.id === 'CH0' ? 'Over het vak, het examen en de markeringen' : undefined} secties={h.secties} gelezen={gelezen} basis={BASIS}>
            <ul className="mt-2 divide-y divide-slate-200 dark:divide-slate-700">
              {h.secties.map((s) => (
                <li key={s.id}>
                  <Link className="flex items-center justify-between gap-2 py-2 text-sm" to={`${BASIS}/${s.id}`}>
                    <span>{s.titel}</span>
                    <span className="shrink-0 text-xs">
                      {gelezen[s.id]?.gelezen && <span className="chip">gelezen</span>} {gelezen[s.id]?.begrepen && <span className="chip !bg-emerald-200 dark:!bg-emerald-800">begrepen</span>}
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
  const [inst, setInst] = useChemInstellingen()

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
  const hoofdstuk = DELEN.find((h) => h.secties.includes(s))
  const leerstof = !!hoofdstuk && nummer(hoofdstuk.id) >= 1
  const vragen = KAARTEN.filter((k) => k.sectie === sectie).length

  return (
    <article className="space-y-4">
      <header className="space-y-1">
        <p className="text-sm"><Link className="underline" to={BASIS}>Inhoud</Link>{hoofdstuk && ` · ${kort(hoofdstuk.id) ? `${kort(hoofdstuk.id)} ` : ''}${hoofdstuk.titel}`}</p>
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

      <section className="card space-y-3">
        <h2 className="text-lg font-semibold">Klaar met dit stuk?</h2>
        <div className="flex flex-wrap gap-2">
          {leerstof && (
            <Link className="btn btn-primary" to={`/chem/oefenen?sectie=${encodeURIComponent(sectie)}`}><Icoon naam="Target" size={16} />Oefen dit stuk{vragen ? ` (${vragen})` : ''}</Link>
          )}
          {!status.gelezen && <button className="btn" onClick={() => markeer({ gelezen: Date.now() })}>Markeer als gelezen</button>}
          {!status.begrepen && <button className="btn" onClick={() => markeer({ gelezen: status.gelezen ?? Date.now(), begrepen: Date.now() })}>Markeer als begrepen</button>}
          {status.begrepen && <p className="self-center text-sm text-emerald-700 dark:text-emerald-300">Gelezen en begrepen.</p>}
        </div>
      </section>

      <nav className="flex justify-between gap-2 pt-2 text-sm">
        {vorige ? <Link className="btn" to={`${BASIS}/${vorige}`}>← Vorige</Link> : <span />}
        {volgende && <Link className="btn btn-primary" to={`${BASIS}/${volgende}`}>Volgende →</Link>}
      </nav>
    </article>
  )
}

export function GroteLijn() {
  return (
    <div className="space-y-4">
      <p className="text-sm"><Link className="underline" to={BASIS}>Inhoud</Link></p>
      <PaginaTitel>De grote lijn</PaginaTitel>
      <div className="space-y-6 break-words leading-relaxed">
        {GROTE_LIJN.secties.map((s) => (
          <section key={s.id} className="space-y-3">
            {s.titel !== 'Inleiding' && <h2 className="text-lg font-semibold">{s.titel}</h2>}
            <Blokken sectie={s.id} blokken={s.blokken} />
          </section>
        ))}
      </div>
    </div>
  )
}
