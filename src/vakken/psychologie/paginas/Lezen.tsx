import { PaginaTitel } from '../../../components/Pagina'
import Icoon from '../../../components/Icoon'
import { Fragment, useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import SessieRunner from '../../../components/SessieRunner'
import { HoofdstukBlok } from '../../../components/Hoofdstuk'
import { db } from '../../../lib/db'
import { shuffle } from '../../../lib/questions'
import { GROTE_LIJN, HOOFDSTUKKEN, SECTIES, nummerVanSectie, plat, zoek, type Blok } from '../inhoud'
import { PSY_SPECS, type PsySpec } from '../kaarten'
import { useLeesStatus, useNotities, usePsyInstellingen, type Notities } from '../opslag'
import Tekst from '../ui/Tekst'
import VideoUitleg, { type VideoVerwijzing } from '../../../components/VideoUitleg'
import { plaatsVideos } from '../../videoPlaats'
import { videosVoorSectie } from '../../videos'

const VOLGORDE = HOOFDSTUKKEN.flatMap((h) => h.secties.map((s) => s.id))

function useGeoefend() {
  const [set, setSet] = useState(new Set<string>())
  useEffect(() => {
    db.logs.where('kaartId').startsWith('ps:').toArray().then((logs) => {
      const sectieVan = new Map(PSY_SPECS.map((s) => [s.id, s.sectie]))
      setSet(new Set(logs.map((l) => sectieVan.get(l.kaartId)).filter((x): x is string => !!x)))
    })
  }, [])
  return set
}

export function Inhoudstafel() {
  const [gelezen] = useLeesStatus()
  const geoefend = useGeoefend()
  const [q, setQ] = useState('')
  const treffers = useMemo(() => zoek(q), [q])
  const leer = HOOFDSTUKKEN.flatMap((h) => h.secties)
  const pct = (n: number) => Math.round((100 * n) / leer.length)
  return (
    <div className="space-y-4">
      <PaginaTitel>Lezen</PaginaTitel>
      <div className="flex flex-wrap gap-2 text-sm">
        <Link className="btn" to="/psy/grote-lijn"><Icoon naam="Kaart" size={16} className="inline-block align-[-0.15em]" /> De grote lijn</Link>
        <Link className="btn" to="/psy/begrippen"><Icoon naam="Shuffle" size={16} className="inline-block align-[-0.15em]" /> Begrippenkaarten</Link>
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
              <Link to={`/psy/lezen/${t.sectie}?zin=${encodeURIComponent(t.zin)}`}>
                <span className="block text-xs font-semibold text-teal-700 dark:text-teal-400">{SECTIES.get(t.sectie)!.titel}</span>
                <span className="text-sm">{t.zin}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="hoofdstukken">{HOOFDSTUKKEN.map((h) => (
          <HoofdstukBlok key={h.id} titel={<>{h.id.replace('PS', 'H')} · {h.titel}</>} secties={h.secties} gelezen={gelezen} geoefend={geoefend} basis="/psy/lezen">
            <ul className="mt-2 divide-y divide-slate-200 dark:divide-slate-700">
              {h.secties.map((s) => (
                <li key={s.id}>
                  <Link className="flex items-center justify-between gap-2 py-2 text-sm" to={`/psy/lezen/${s.id}`}>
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

/** Dia-uitsneden staan (nog) niet online: ontbreekt een afbeelding, dan blijft het bijschrift met de bron staan. */
function Figuur({ bestand, bijschrift, bron }: { bestand: string; bijschrift: string; bron: string }) {
  const [weg, setWeg] = useState(false)
  return (
    <figure className="text-center">
      {weg ? (
        <p className="rounded-lg border border-dashed border-slate-300 px-3 py-2 text-[0.85em] text-slate-500 dark:border-slate-600">Deze dia-figuur is niet gepubliceerd. Kijk ze na in de dia’s of de samenvatting.</p>
      ) : (
        <img src={`${import.meta.env.BASE_URL}figs-psy/${bestand}`} alt={plat(bijschrift)} loading="lazy" onError={() => setWeg(true)} className="mx-auto h-auto max-w-full rounded-lg bg-white" />
      )}
      <figcaption className="mt-1 text-[0.85em] text-slate-600 dark:text-slate-400">
        <Tekst tekst={bijschrift} /> <span className="block text-[0.85em] opacity-70">{plat(bron)}</span>
      </figcaption>
    </figure>
  )
}

function Blokken({ sectie, blokken, zin, notities, setNotitie, videosNaBlok }: { sectie: string; blokken: Blok[]; zin?: string; videosNaBlok?: Map<number, VideoVerwijzing[]>; notities?: Notities; setNotitie?: (sleutel: string, n: { tekst?: string; gemarkeerd?: boolean }) => void }) {
  const [bewerk, setBewerk] = useState<number | null>(null)
  const t = (tekst: string) => <Tekst tekst={tekst} zin={zin} />
  const item = (x: string, i: number) => (x.startsWith('↳ ') ? <li key={i} className="ml-5 list-[circle]">{t(x.slice(2))}</li> : <li key={i}>{t(x)}</li>)

  const inhoud = (b: Blok): ReactNode => {
    switch (b.t) {
      case 'p':
        return <p>{t(b.tekst)}</p>
      case 'kop4':
        return <h3 className="pt-2 font-semibold">{t(b.tekst)}</h3>
      case 'callout':
        return (
          <aside className={`rounded-r-lg border-l-4 px-3 py-2 ${b.soort === 'letop' ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40' : 'border-violet-400 bg-violet-50 dark:bg-violet-950/40'}`}>
            <p className="text-xs font-bold uppercase tracking-wide opacity-70">{b.soort === 'letop' ? '!! Let op' : '!! Ezelsbruggetje'}</p>
            <p>{t(b.tekst)}</p>
          </aside>
        )
      case 'ul':
        return <ul className="list-disc space-y-1 pl-6">{b.items.map(item)}</ul>
      case 'ol':
        return <ol className="list-decimal space-y-1 pl-6" start={b.start}>{b.items.map(item)}</ol>
      case 'tabel':
        return (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-[0.9em]">
              <tbody>
                {b.rijen.map((r, i) => (
                  <tr key={i} className={i === 0 ? 'bg-slate-100 dark:bg-slate-800' : ''}>
                    {r.map((c, j) => <td key={j} className="border border-slate-300 px-2 py-1 align-top dark:border-slate-600">{t(c)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      case 'figuur':
        return <Figuur bestand={b.bestand} bijschrift={b.bijschrift} bron={b.bron} />
    }
  }

  return (
    <div className="space-y-4">
      {blokken.map((b, i) => {
        const sleutel = `${sectie}:${i}`
        const n = notities?.[sleutel]
        return (
          <Fragment key={sleutel}>
          <div className={`group relative ${n?.gemarkeerd ? '-mx-2 rounded-lg bg-yellow-100/70 px-2 py-1 dark:bg-yellow-500/10' : ''}`}>
            {inhoud(b)}
            {setNotitie && (
              <div className="flex justify-end gap-1 text-sm opacity-30 focus-within:opacity-100 group-hover:opacity-100">
                <button type="button" aria-label={n?.gemarkeerd ? 'Markering verwijderen' : 'Alinea markeren'} aria-pressed={!!n?.gemarkeerd} onClick={() => setNotitie(sleutel, { ...n, gemarkeerd: !n?.gemarkeerd })}><Icoon naam="Highlighter" size={16} className="inline-block align-[-0.15em]" /></button>
                <button type="button" aria-label="Notitie bij deze alinea" onClick={() => setBewerk(bewerk === i ? null : i)}><Icoon naam="Pencil" size={16} className="inline-block align-[-0.15em]" /></button>
              </div>
            )}
            {setNotitie && bewerk === i ? (
              <textarea className="input min-h-20 text-sm" autoFocus defaultValue={n?.tekst ?? ''} placeholder="Jouw notitie…" onBlur={(e) => { setNotitie(sleutel, { ...n, tekst: e.target.value.trim() || undefined }); setBewerk(null) }} />
            ) : (
              n?.tekst && <p className="whitespace-pre-line rounded-lg border border-dashed border-teal-500 px-2 py-1 text-sm"><Icoon naam="PenLine" size={16} className="inline-block align-[-0.15em]" /> {n.tekst}</p>
            )}
          </div>
          {videosNaBlok?.get(i) && <VideoUitleg videos={videosNaBlok.get(i)!} compact zonderTitel />}
          </Fragment>
        )
      })}
    </div>
  )
}

/** Tot 5 vragen bij een sectie: eerst van die sectie, aangevuld uit hetzelfde hoofdstuk. */
export function checkVragen(sectie: string): PsySpec[] {
  const uit = shuffle(PSY_SPECS.filter((s) => s.sectie === sectie && !s.oud)).slice(0, 5)
  if (uit.length < 3) {
    const h = `PS${nummerVanSectie(sectie)}`
    uit.push(...shuffle(PSY_SPECS.filter((s) => s.hoofdstuk === h && !s.oud && !uit.includes(s))).slice(0, 3 - uit.length))
  }
  return uit
}

export function LeesSectie() {
  const { sectie = '' } = useParams()
  const [params] = useSearchParams()
  const zin = params.get('zin') ?? undefined
  const s = SECTIES.get(sectie)
  const [gelezen, setGelezen] = useLeesStatus()
  const [notities, setNotities] = useNotities()
  const [inst, setInst] = usePsyInstellingen()
  const [check, setCheck] = useState<PsySpec[] | null>(null)
  const [gehaald, setGehaald] = useState(false)
  const eigen = useMemo(() => PSY_SPECS.filter((x) => x.sectie === sectie && !x.oud).length, [sectie])

  useEffect(() => {
    setCheck(null)
    setGehaald(false)
    const t = setTimeout(() => {
      const m = document.querySelector('[data-gemarkeerd]')
      if (m) m.scrollIntoView({ block: 'center' })
      else window.scrollTo(0, 0)
    }, 80)
    return () => clearTimeout(t)
  }, [sectie, zin])

  if (!s) return <p>Sectie niet gevonden. <Link className="underline" to="/psy/lezen">Terug</Link></p>
  const i = VOLGORDE.indexOf(sectie)
  const vorige = i > 0 ? VOLGORDE[i - 1] : undefined
  const volgende = i >= 0 ? VOLGORDE[i + 1] : undefined
  const status = gelezen[sectie] ?? {}
  const { naBlok, onderaan } = plaatsVideos(s.blokken, videosVoorSectie(sectie))
  const markeer = (deel: { gelezen?: number; begrepen?: number }) => setGelezen({ [sectie]: { ...status, ...deel } })
  const hoofdstuk = HOOFDSTUKKEN.find((h) => h.secties.includes(s))

  return (
    <article className="space-y-4">
      <header className="space-y-1">
        <p className="text-sm"><Link className="underline" to="/psy/lezen">Inhoud</Link>{hoofdstuk && ` · ${hoofdstuk.id.replace('PS', 'H')} ${hoofdstuk.titel}`}</p>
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
        <Blokken sectie={sectie} blokken={s.blokken} zin={zin} notities={notities} setNotitie={(k, n) => setNotities({ [k]: n })} videosNaBlok={naBlok} />
      </div>

      <VideoUitleg videos={onderaan} />

      <section className="card space-y-3">
        <h2 className="text-lg font-semibold">Oefen dit stuk</h2>
        {check ? (
          gehaald ? <p className="font-medium text-emerald-600">Alle {check.length} vragen juist beantwoord.</p> : <SessieRunner specs={check} modus="leren" eisJuist onKlaar={() => setGehaald(true)} />
        ) : (
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-primary" onClick={() => { setCheck(checkVragen(sectie)); markeer({ gelezen: status.gelezen ?? Date.now() }) }}>Check jezelf (kort)</button>
            {eigen > 0 && <Link className="btn" to={`/psy/oefenen?sectie=${sectie}`}>Alle vragen over dit stuk ({eigen} kaarten)</Link>}
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          {!status.gelezen && <button className="btn" onClick={() => markeer({ gelezen: Date.now() })}>Markeer als gelezen</button>}
          {!status.begrepen && <button className="btn" onClick={() => markeer({ gelezen: status.gelezen ?? Date.now(), begrepen: Date.now() })}>Markeer als begrepen</button>}
        </div>
      </section>

      <nav className="flex justify-between gap-2 pt-2 text-sm">
        {vorige ? <Link className="btn" to={`/psy/lezen/${vorige}`}>← Vorige</Link> : <span />}
        {volgende && <Link className="btn btn-primary" to={`/psy/lezen/${volgende}`}>Volgende →</Link>}
      </nav>
    </article>
  )
}

export function GroteLijn() {
  return (
    <div className="space-y-4">
      <p className="text-sm"><Link className="underline" to="/psy/lezen">Inhoud</Link></p>
      <PaginaTitel>De grote lijn</PaginaTitel>
      {GROTE_LIJN.secties.map((s) => (
        <section key={s.id} className="space-y-3">
          {GROTE_LIJN.secties.length > 1 && <h2 className="text-lg font-semibold">{s.titel}</h2>}
          <Blokken sectie={s.id} blokken={s.blokken} />
        </section>
      ))}
    </div>
  )
}
