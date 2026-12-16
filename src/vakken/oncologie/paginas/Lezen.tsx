import { PaginaTitel } from '../../../components/Pagina'
import Icoon from '../../../components/Icoon'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import SessieRunner from '../../../components/SessieRunner'
import { HoofdstukBlok } from '../../../components/Hoofdstuk'
import { db } from '../../../lib/db'
import { shuffle } from '../../../lib/questions'
import Formule from '../../celbiologie/ui/Formule'
import Tekst from '../../nefro/ui/Tekst'
import { GROTE_LIJN, HOOFDSTUKKEN, LEERSTOF, NIET_VERWERKT, OEFENVRAGEN, SECTIES, docentVan, kort, nummer, plat, zoek, type Blok, type Marker } from '../inhoud'
import { ONCO_SPECS, type OncoSpec } from '../kaarten'
import { useLeesStatus, useNotities, useOncoInstellingen, type Notities } from '../opslag'

export type LeesFilter = '' | 'les' | 'letop' | 'aanvulling' | 'dia' | 'ezelsbruggetje'
export const FILTERS: [LeesFilter, string][] = [['', 'Alles'], ['les', 'Alleen wat de prof zei'], ['letop', 'Alleen Let op'], ['aanvulling', 'Alleen aanvullingen'], ['dia', 'Alleen dia-opmerkingen'], ['ezelsbruggetje', 'Alleen ezelsbruggetjes']]
const VOLGORDE = HOOFDSTUKKEN.flatMap((h) => h.secties.map((s) => s.id))

const heeft = (m: Marker[] | undefined, f: LeesFilter) => !!m && m.includes(f as Marker)
/** Blokken (met hun oorspronkelijke index, voor notities) die bij het filter passen; bij lijsten alleen de passende punten. */
export function filterBlokken(blokken: Blok[], f: LeesFilter): { b: Blok; i: number }[] {
  const alle = blokken.map((b, i) => ({ b, i }))
  if (!f) return alle
  return alle.flatMap(({ b, i }) => {
    if (b.t === 'figuur' || b.t === 'formule') return []
    if ((b.t === 'ul' || b.t === 'ol') && b.im) {
      const idx = b.items.map((_, k) => k).filter((k) => heeft(b.im![k], f))
      return idx.length ? [{ b: { ...b, items: idx.map((k) => b.items[k]), im: idx.map((k) => b.im![k]) }, i }] : []
    }
    if (b.t === 'tabel' && b.im) {
      const idx = b.rijen.map((_, k) => k).filter((k) => k === 0 || heeft(b.im![k], f))
      return idx.length > 1 ? [{ b: { ...b, rijen: idx.map((k) => b.rijen[k]) }, i }] : []
    }
    return heeft(b.m, f) ? [{ b, i }] : []
  })
}

function useGeoefend() {
  const [set, setSet] = useState(new Set<string>())
  useEffect(() => {
    db.logs.where('kaartId').startsWith('on:').toArray().then((logs) => {
      const sectieVan = new Map(ONCO_SPECS.map((s) => [s.id, s.sectie]))
      setSet(new Set(logs.map((l) => sectieVan.get(l.kaartId)).filter((x): x is string => !!x)))
    })
  }, [])
  return set
}

export function FilterKnoppen({ waarde, set }: { waarde: LeesFilter; set: (f: LeesFilter) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter op markering">
      {FILTERS.map(([f, naam]) => <button key={f} aria-pressed={waarde === f} className={`btn !px-2.5 !py-1 text-sm ${waarde === f ? 'btn-primary' : ''}`} onClick={() => set(f)}>{naam}</button>)}
    </div>
  )
}

export function Inhoudstafel() {
  const [gelezen] = useLeesStatus()
  const geoefend = useGeoefend()
  const [params, setParams] = useSearchParams()
  const filter = (params.get('filter') ?? '') as LeesFilter
  const [q, setQ] = useState('')
  const treffers = useMemo(() => zoek(q), [q])
  const leer = LEERSTOF.flatMap((h) => h.secties)
  const pct = (n: number) => Math.round((100 * n) / leer.length)
  const naar = (id: string) => `/onco/lezen/${id}${filter ? `?filter=${filter}` : ''}`
  return (
    <div className="space-y-4">
      <PaginaTitel>Lezen</PaginaTitel>
      <div className="flex flex-wrap gap-2 text-sm">
        <Link className="btn" to="/onco/grote-lijn"><Icoon naam="Kaart" size={16} className="inline-block align-[-0.15em]" /> De grote lijn</Link>
        <Link className="btn" to="/onco/leerpad"><Icoon naam="Route" size={16} className="inline-block align-[-0.15em]" /> Leerpad</Link>
        <Link className="btn" to="/onco/lezen/onz2-inleiding">Oefenvragen met antwoord</Link>
        <Link className="btn" to="/onco/lezen/onz3-inleiding">Wat niet verwerkt is</Link>
      </div>
      <p className="text-sm text-slate-600 dark:text-slate-400">{pct(leer.filter((s) => gelezen[s.id]?.gelezen).length)} % gelezen · {pct(leer.filter((s) => gelezen[s.id]?.begrepen).length)} % begrepen · {pct(leer.filter((s) => geoefend.has(s.id)).length)} % geoefend</p>
      <FilterKnoppen waarde={filter} set={(f) => setParams(f ? { filter: f } : {})} />
      <input className="input" type="search" placeholder="Zoek in de samenvatting…" aria-label="Zoek in de samenvatting" value={q} onChange={(e) => setQ(e.target.value)} />
      {q.trim().length >= 2 ? (
        <ul className="space-y-2">
          {treffers.length === 0 && <li className="text-slate-500">Niets gevonden.</li>}
          {treffers.map((t, i) => (
            <li key={i} className="card !p-3"><Link to={`${naar(t.sectie)}${filter ? '&' : '?'}zin=${encodeURIComponent(t.zin)}`}><span className="block text-xs font-semibold text-teal-700 dark:text-teal-400">{SECTIES.get(t.sectie)!.titel}</span><span className="text-sm">{t.zin}</span></Link></li>
          ))}
        </ul>
      ) : (
        <div className="hoofdstukken">{HOOFDSTUKKEN.map((h) => {
          const secties = filter ? h.secties.filter((s) => filterBlokken(s.blokken, filter).length) : h.secties
          if (!secties.length) return null
          return (
            <HoofdstukBlok key={h.id} titel={<>{kort(h.id) && `${kort(h.id)} · `}{h.titel}</>} onder={kort(h.id) ? docentVan(nummer(h.id)) : undefined} secties={h.secties} gelezen={gelezen} geoefend={geoefend} basis="/onco/lezen" open={!!filter}>
              <ul className="mt-2 divide-y divide-slate-200 dark:divide-slate-700">
                {secties.map((s) => (
                  <li key={s.id}>
                    {s.groep && <p className="pt-3 text-xs font-semibold uppercase tracking-wide text-slate-500">{s.groep}</p>}
                    <Link className="flex items-center justify-between gap-2 py-2 text-sm" to={naar(s.id)}>
                      <span>{s.titel}</span>
                      <span className="shrink-0 text-xs">{gelezen[s.id]?.gelezen && <span className="chip">gelezen</span>} {gelezen[s.id]?.begrepen && <span className="chip !bg-emerald-200 dark:!bg-emerald-800">begrepen</span>} {geoefend.has(s.id) && <span className="chip !bg-sky-200 dark:!bg-sky-800">geoefend</span>}</span>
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

function Figuur({ bestand, bijschrift, bron }: { bestand: string; bijschrift: string; bron: string }) {
  return (
    <figure className="text-center">
      <a href={`${import.meta.env.BASE_URL}figs-onco/${bestand}`} target="_blank" rel="noreferrer" title="Open de figuur groot">
        <img src={`${import.meta.env.BASE_URL}figs-onco/${bestand}`} alt={plat(bijschrift) || bron} loading="lazy" className="mx-auto h-auto max-w-full rounded-lg bg-white" />
      </a>
      <figcaption className="mt-1 text-[0.85em] text-slate-600 dark:text-slate-400">{bijschrift} <span className="block text-[0.85em] opacity-70">{bron}</span></figcaption>
    </figure>
  )
}

function Blokken({ sectie, blokken, zin, notities, setNotitie }: { sectie: string; blokken: { b: Blok; i: number }[]; zin?: string; notities?: Notities; setNotitie?: (sleutel: string, n: { tekst?: string; gemarkeerd?: boolean }) => void }) {
  const [bewerk, setBewerk] = useState<number | null>(null)
  const t = (tekst: string) => <Tekst tekst={tekst} zin={zin} />
  const item = (x: string, i: number) => {
    const diep = /^(↳ )*/.exec(x)![0].length / 2
    const rest = x.slice(diep * 2)
    return <li key={i} className={`whitespace-pre-line ${diep === 0 ? '' : diep === 1 ? 'ml-5 list-[circle]' : 'ml-10 list-[square]'}`}>{t(rest)}</li>
  }
  const inhoud = (b: Blok): ReactNode => {
    switch (b.t) {
      case 'p': return <p>{t(b.tekst)}</p>
      case 'kop4': return <h3 className="pt-2 font-semibold">{t(b.tekst)}</h3>
      case 'callout': return <aside className={`rounded-r-lg border-l-4 px-3 py-2 ${b.soort === 'letop' ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40' : 'border-teal-400 bg-teal-50 dark:bg-teal-950/40'}`}><p><strong>{b.soort === 'letop' ? 'Let op: ' : 'Ezelsbruggetje: '}</strong>{t(b.tekst)}</p></aside>
      case 'ul': return <ul className="list-disc space-y-1 pl-6">{b.items.map(item)}</ul>
      case 'ol': return <ol className="list-decimal space-y-1 pl-6" start={b.start}>{b.items.map(item)}</ol>
      case 'tabel': return (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-[0.9em]"><tbody>{b.rijen.map((r, i) => <tr key={i} className={i === 0 ? 'bg-slate-100 dark:bg-slate-800' : ''}>{r.map((c, j) => <td key={j} className="border border-slate-300 px-2 py-1 align-top dark:border-slate-600">{t(c)}</td>)}</tr>)}</tbody></table>
        </div>
      )
      case 'formule': return <div className="overflow-x-auto py-1"><Formule tex={b.tekst} blok /></div>
      case 'figuur': return <Figuur bestand={b.bestand} bijschrift={b.bijschrift} bron={b.bron} />
    }
  }
  return (
    <div className="space-y-4">
      {blokken.map(({ b, i }) => {
        const sleutel = `${sectie}:${i}`
        const n = notities?.[sleutel]
        return (
          <div key={sleutel} className={`group relative ${n?.gemarkeerd ? '-mx-2 rounded-lg bg-yellow-100/70 px-2 py-1 dark:bg-yellow-500/10' : ''}`}>
            {inhoud(b)}
            {setNotitie && (
              <div className="flex justify-end gap-1 text-sm opacity-30 focus-within:opacity-100 group-hover:opacity-100">
                <button type="button" aria-label={n?.gemarkeerd ? 'Markering verwijderen' : 'Alinea markeren'} aria-pressed={!!n?.gemarkeerd} onClick={() => setNotitie(sleutel, { ...n, gemarkeerd: !n?.gemarkeerd })}><Icoon naam="Highlighter" size={16} className="inline-block align-[-0.15em]" /></button>
                <button type="button" aria-label="Notitie bij deze alinea" onClick={() => setBewerk(bewerk === i ? null : i)}><Icoon naam="Pencil" size={16} className="inline-block align-[-0.15em]" /></button>
              </div>
            )}
            {setNotitie && bewerk === i ? <textarea className="input min-h-20 text-sm" autoFocus defaultValue={n?.tekst ?? ''} placeholder="Jouw notitie…" onBlur={(e) => { setNotitie(sleutel, { ...n, tekst: e.target.value.trim() || undefined }); setBewerk(null) }} /> : n?.tekst && <p className="whitespace-pre-line rounded-lg border border-dashed border-teal-500 px-2 py-1 text-sm"><Icoon naam="PenLine" size={16} className="inline-block align-[-0.15em]" /> {n.tekst}</p>}
          </div>
        )
      })}
    </div>
  )
}

const zwaar = (s: OncoSpec) => s.kaartSoort === 'open' || s.kaartSoort === 'oefening'
/** Tot 5 vragen bij een sectie, aangevuld uit hetzelfde hoofdstuk. */
export function checkVragen(sectie: string, n = 5): OncoSpec[] {
  const eigen = ONCO_SPECS.filter((s) => s.sectie === sectie && !s.oudVak)
  const uit = shuffle(eigen.filter((s) => !zwaar(s))).slice(0, n)
  if (uit.length < 3 && eigen.length) uit.push(...shuffle(ONCO_SPECS.filter((s) => s.hoofdstuk === eigen[0].hoofdstuk && !s.oudVak && !uit.includes(s) && !zwaar(s))).slice(0, 3 - uit.length))
  return uit
}

export function LeesSectie() {
  const { sectie = '' } = useParams()
  const [params, setParams] = useSearchParams()
  const zin = params.get('zin') ?? undefined
  const filter = (params.get('filter') ?? '') as LeesFilter
  const s = SECTIES.get(sectie)
  const [gelezen, setGelezen] = useLeesStatus()
  const [notities, setNotities] = useNotities()
  const [inst, setInst] = useOncoInstellingen()
  const [check, setCheck] = useState<OncoSpec[] | null>(null)
  const [gehaald, setGehaald] = useState(false)
  const eigen = useMemo(() => ONCO_SPECS.filter((x) => x.sectie === sectie && !x.oudVak).length, [sectie])

  useEffect(() => {
    setCheck(null); setGehaald(false)
    const tm = setTimeout(() => { const m = document.querySelector('[data-gemarkeerd]'); if (m) m.scrollIntoView({ block: 'center' }); else window.scrollTo(0, 0) }, 80)
    return () => clearTimeout(tm)
  }, [sectie, zin])

  if (!s) return <p>Sectie niet gevonden. <Link className="underline" to="/onco/lezen">Terug</Link></p>
  const i = VOLGORDE.indexOf(sectie)
  const vorige = i > 0 ? VOLGORDE[i - 1] : undefined
  const volgende = i >= 0 ? VOLGORDE[i + 1] : undefined
  const status = gelezen[sectie] ?? {}
  const markeer = (deel: { gelezen?: number; begrepen?: number }) => setGelezen({ [sectie]: { ...status, ...deel } })
  const hoofdstuk = [...HOOFDSTUKKEN, GROTE_LIJN, OEFENVRAGEN, NIET_VERWERKT].find((h) => h.secties.includes(s))
  const zichtbaar = filterBlokken(s.blokken, filter)
  const q = filter ? `?filter=${filter}` : ''

  return (
    <article className="space-y-4">
      <header className="space-y-1">
        <p className="text-sm"><Link className="underline" to="/onco/lezen">Inhoud</Link>{hoofdstuk && kort(hoofdstuk.id) && ` · ${kort(hoofdstuk.id)} ${hoofdstuk.titel} (${docentVan(nummer(hoofdstuk.id))})`}</p>
        <PaginaTitel>{s.titel}</PaginaTitel>
        {s.groep && <p className="text-sm text-slate-500">{s.groep}</p>}
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          {status.gelezen && <span className="chip">gelezen</span>}
          {status.begrepen && <span className="chip !bg-emerald-200 dark:!bg-emerald-800">begrepen</span>}
          <span className="ml-auto flex gap-1">
            <button className="btn !px-2 !py-1" aria-label="Kleinere letters" onClick={() => setInst({ lettergrootte: Math.max(13, inst.lettergrootte - 1) })}>A−</button>
            <button className="btn !px-2 !py-1" aria-label="Grotere letters" onClick={() => setInst({ lettergrootte: Math.min(24, inst.lettergrootte + 1) })}>A+</button>
          </span>
        </div>
        <FilterKnoppen waarde={filter} set={(f) => setParams(f ? { filter: f } : {})} />
      </header>

      <div style={{ fontSize: inst.lettergrootte }} className="break-words leading-relaxed">
        {filter && !zichtbaar.length ? <p className="text-slate-500">In deze sectie staat niets met dit filter.</p> : <Blokken sectie={sectie} blokken={zichtbaar} zin={zin} notities={notities} setNotitie={(k, n) => setNotities({ [k]: n })} />}
      </div>

      <section className="card space-y-3">
        <h2 className="text-lg font-semibold">{eigen > 0 ? 'Oefen dit' : 'Klaar met dit stuk?'}</h2>
        {check ? (
          gehaald ? <p className="font-medium text-emerald-600">Alle {check.length} vragen juist beantwoord.</p> : <SessieRunner specs={check} modus="leren" eisJuist onKlaar={() => setGehaald(true)} />
        ) : (
          eigen > 0 && <div className="flex flex-wrap gap-2">
            <button className="btn btn-primary" onClick={() => { setCheck(checkVragen(sectie)); markeer({ gelezen: status.gelezen ?? Date.now() }) }}>Check jezelf (kort)</button>
            <Link className="btn" to={`/onco/oefenen?sectie=${sectie}`}>Alle kaarten van deze sectie ({eigen})</Link>
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          {!status.gelezen && <button className="btn" onClick={() => markeer({ gelezen: Date.now() })}>Markeer als gelezen</button>}
          {!status.begrepen && <button className="btn" onClick={() => markeer({ gelezen: status.gelezen ?? Date.now(), begrepen: Date.now() })}>Markeer als begrepen</button>}
        </div>
      </section>

      <nav className="flex justify-between gap-2 pt-2 text-sm">
        {vorige ? <Link className="btn" to={`/onco/lezen/${vorige}${q}`}>← Vorige</Link> : <span />}
        {volgende && <Link className="btn btn-primary" to={`/onco/lezen/${volgende}${q}`}>Volgende →</Link>}
      </nav>
    </article>
  )
}

export function GroteLijn() {
  return (
    <div className="space-y-4">
      <p className="text-sm"><Link className="underline" to="/onco/lezen">Inhoud</Link></p>
      <PaginaTitel>De grote lijn</PaginaTitel>
      {GROTE_LIJN.secties.map((s) => <section key={s.id}><Blokken sectie={s.id} blokken={s.blokken.map((b, i) => ({ b, i }))} /></section>)}
    </div>
  )
}
