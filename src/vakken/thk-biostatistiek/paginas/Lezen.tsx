// Tandheelkunde – Biostatistiek: Lezen (inhoudstafel en sectie), Grote lijn en Examenkaart.
// Kopie van de epidemiologie-lezer, zonder controlevragen (die komen in een volgende fase).
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { HoofdstukBlok } from '../../../components/Hoofdstuk'
import Icoon from '../../../components/Icoon'
import { PaginaTitel } from '../../../components/Pagina'
import { GROTE_LIJN, HOOFDSTUKKEN, LEES_SECTIES, NIET_VERWERKT, OEFENVRAGEN, SECTIES, kort, nummer, zoek } from '../inhoud'
import { useLeesStatus, useNotities, useThkBiostatInstellingen } from '../opslag'
import Blokken from '../ui/Blokken'
import { ExamenRegels, ExamenVerdeling } from '../ui/ExamenKaart'

const B = '/thk/biostat'
const VOLGORDE = [...HOOFDSTUKKEN, OEFENVRAGEN, NIET_VERWERKT].flatMap((h) => h.secties.map((s) => s.id))
const knop = 'inline-block align-[-0.15em]'

export function Inhoudstafel() {
  const [gelezen] = useLeesStatus()
  const [q, setQ] = useState('')
  const treffers = useMemo(() => zoek(q), [q])
  const pct = (n: number) => Math.round((100 * n) / LEES_SECTIES.length)
  return (
    <div className="space-y-4">
      <PaginaTitel>Lezen</PaginaTitel>
      <div className="flex flex-wrap gap-2 text-sm">
        <Link className="btn" to={`${B}/grote-lijn`}><Icoon naam="Kaart" size={16} className={knop} /> De grote lijn</Link>
        <Link className="btn" to={`${B}/examenkaart`}><Icoon naam="ClipboardCheck" size={16} className={knop} /> Kaart van het examen</Link>
        <Link className="btn" to={`${B}/lezen/${OEFENVRAGEN.secties[0]?.id}`}><Icoon naam="PenLine" size={16} className={knop} /> Oefenvragen uit de samenvatting</Link>
        <Link className="btn" to={`${B}/lezen/${NIET_VERWERKT.secties[0]?.id}`}><Icoon naam="Info" size={16} className={knop} /> Wat niet verwerkt is</Link>
      </div>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        {pct(LEES_SECTIES.filter((s) => gelezen[s.id]?.gelezen || gelezen[s.id]?.begrepen).length)} % gelezen · {pct(LEES_SECTIES.filter((s) => gelezen[s.id]?.begrepen).length)} % begrepen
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
          <HoofdstukBlok key={h.id} titel={<>{kort(h.id)} · {h.titel}</>} secties={h.secties} gelezen={gelezen} basis={`${B}/lezen`}>
            <ul className="mt-2 divide-y divide-slate-200 dark:divide-slate-700">
              {h.secties.map((s, i) => (
                <li key={s.id}>
                  {s.groep && s.groep !== h.secties[i - 1]?.groep && <p className="pt-3 text-xs font-semibold uppercase tracking-wide text-slate-500">{s.groep}</p>}
                  <Link className="flex items-center justify-between gap-2 py-2 text-sm" to={`${B}/lezen/${s.id}`}>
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
  const [inst, setInst] = useThkBiostatInstellingen()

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
  const hoofdstuk = [...HOOFDSTUKKEN, OEFENVRAGEN, NIET_VERWERKT, GROTE_LIJN].find((h) => h.secties.includes(s))

  return (
    <article className="space-y-4">
      <header className="space-y-1">
        <p className="text-sm"><Link className="underline" to={`${B}/lezen`}>Inhoud</Link>{hoofdstuk && ` · ${kort(hoofdstuk.id) ? `${kort(hoofdstuk.id)} ` : ''}${hoofdstuk.titel}`}</p>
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
        {hoofdstuk && nummer(hoofdstuk.id) >= 1 && (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Toets jezelf: <Link className="underline" to={`${B}/oefenen?h=${nummer(hoofdstuk.id)}`}>oefen {kort(hoofdstuk.id)}</Link> met vragen uit de vragenbank.
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          {!status.gelezen && <button className="btn" onClick={() => markeer({ gelezen: Date.now() })}>Markeer als gelezen</button>}
          {!status.begrepen && <button className="btn" onClick={() => markeer({ gelezen: status.gelezen ?? Date.now(), begrepen: Date.now() })}>Markeer als begrepen</button>}
          {status.begrepen && <span className="flex items-center gap-1.5 text-sm text-emerald-700 dark:text-emerald-300"><Icoon naam="Check" size={16} />Begrepen</span>}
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
    <div className="space-y-5">
      <p className="text-sm"><Link className="underline" to={`${B}/lezen`}>Inhoud</Link></p>
      <PaginaTitel>De grote lijn</PaginaTitel>
      <ExamenVerdeling />
      {GROTE_LIJN.secties.map((s) => (
        <section key={s.id} className="space-y-3 break-words">
          {GROTE_LIJN.secties.length > 1 && <h2 className="text-lg font-semibold">{s.titel}</h2>}
          <Blokken sectie={s.id} blokken={s.blokken} />
        </section>
      ))}
      <ExamenRegels />
    </div>
  )
}

export function Examenkaart() {
  return (
    <div className="space-y-5">
      <PaginaTitel>Examenkaart</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Hoe de 40 vragen over de vier blokken verdeeld zijn, wat elk blok toetst en de regels van het examen. Klik op een hoofdstuk om het te lezen.</p>
      <ExamenVerdeling />
      <ExamenRegels />
      <p className="text-sm"><Link className="underline" to={`${B}/grote-lijn`}>De grote lijn van het vak</Link> · <Link className="underline" to={`${B}/lezen/${OEFENVRAGEN.secties[0]?.id}`}>Oude examenvragen met uitgewerkt antwoord (Z2)</Link></p>
    </div>
  )
}
