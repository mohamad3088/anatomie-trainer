// Lezen: de samenvatting H0–H24 + grote lijn, oefenvragen (Z2) en "niet verwerkt", woordelijk (zelfde opbouw als epidemiologie).
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { HoofdstukBlok } from '../../../components/Hoofdstuk'
import Icoon from '../../../components/Icoon'
import { PaginaTitel } from '../../../components/Pagina'
import { db } from '../../../lib/db'
import { shuffle } from '../../../lib/questions'
import { GROTE_LIJN, HOOFDSTUKKEN, LEERSTOF, NIET_VERWERKT, OEFENVRAGEN, SECTIES, docentVan, kort, nummer, zoek } from '../inhoud'
import { DATA, K, type SpijsSpec } from '../kaarten'
import { useLeesStatus, useNotities, useSpijsInstellingen } from '../opslag'
import Blokken from '../ui/Blokken'
import Reeks from '../ui/Reeks'

const VOLGORDE = [...HOOFDSTUKKEN, OEFENVRAGEN, NIET_VERWERKT].flatMap((h) => h.secties.map((s) => s.id))

/** Secties met minstens 2 oude examenvragen (via de sectie van de vraag in OUD.json): examenklassiekers. */
export const OUD_PER_SECTIE = (() => {
  const m = new Map<string, number>()
  for (const o of DATA.oud) if (o.sectie) m.set(o.sectie, (m.get(o.sectie) ?? 0) + 1)
  return m
})()
const klassiekerSectie = (id: string) => (OUD_PER_SECTIE.get(id) ?? 0) >= 2

function useGeoefend() {
  const [set, setSet] = useState(new Set<string>())
  useEffect(() => {
    db.logs.where('kaartId').startsWith('sp:').toArray().then((logs) => {
      setSet(new Set(logs.map((l) => K.byId.get(l.kaartId)?.sectie).filter((x): x is string => !!x)))
    })
  }, [])
  return set
}

function Badge() {
  return <span className="chip !bg-amber-100 !text-amber-900 dark:!bg-amber-900/40 dark:!text-amber-100">examenklassieker</span>
}

export function Inhoudstafel() {
  const [gelezen] = useLeesStatus()
  const geoefend = useGeoefend()
  const [q, setQ] = useState('')
  const treffers = useMemo(() => zoek(q), [q])
  const leer = LEERSTOF.flatMap((h) => h.secties)
  const pct = (n: number) => Math.round((100 * n) / Math.max(1, leer.length))
  return (
    <div className="space-y-4">
      <PaginaTitel>Lezen</PaginaTitel>
      <div className="flex flex-wrap gap-2 text-sm">
        <Link className="btn" to="/spijs/grote-lijn"><Icoon naam="Kaart" size={16} className="inline-block align-[-0.15em]" /> De grote lijn</Link>
        <Link className="btn" to={`/spijs/lezen/${OEFENVRAGEN.secties[0]?.id}`}><Icoon naam="PenLine" size={16} className="inline-block align-[-0.15em]" /> Oude examenvragen met uitleg</Link>
        <Link className="btn" to={`/spijs/lezen/${NIET_VERWERKT.secties[0]?.id}`}><Icoon naam="Info" size={16} className="inline-block align-[-0.15em]" /> Wat niet verwerkt is</Link>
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
              <Link to={`/spijs/lezen/${t.sectie}?zin=${encodeURIComponent(t.zin)}`}>
                <span className="block text-xs font-semibold text-teal-700 dark:text-teal-400">{SECTIES.get(t.sectie)!.titel}</span>
                <span className="break-words text-sm">{t.zin}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="hoofdstukken">{HOOFDSTUKKEN.map((h) => (
          <HoofdstukBlok key={h.id} titel={<>{kort(h.id) && `${kort(h.id)} · `}{h.titel}</>} onder={docentVan(nummer(h.id)) || undefined} secties={h.secties} gelezen={gelezen} geoefend={geoefend} basis="/spijs/lezen">
            <ul className="mt-2 divide-y divide-slate-200 dark:divide-slate-700">
              {h.secties.map((s) => (
                <li key={s.id}>
                  {s.groep && <p className="pt-3 text-xs font-semibold uppercase tracking-wide text-slate-500">{s.groep}</p>}
                  <Link className="flex items-center justify-between gap-2 py-2 text-sm" to={`/spijs/lezen/${s.id}`}>
                    <span>{s.titel}</span>
                    <span className="flex shrink-0 flex-wrap justify-end gap-1 text-xs">
                      {klassiekerSectie(s.id) && <Badge />}
                      {gelezen[s.id]?.gelezen && <span className="chip">gelezen</span>}
                      {gelezen[s.id]?.begrepen && <span className="chip !bg-emerald-200 dark:!bg-emerald-800">begrepen</span>}
                      {geoefend.has(s.id) && <span className="chip !bg-sky-200 dark:!bg-sky-800">geoefend</span>}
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

/** 2–3 vragen bij een sectie: eerst over deze sectie, dan over hetzelfde concept, dan uit het hoofdstuk. Geen betwiste. */
export function checkVragen(sectie: string, hoofdstuk: string, n = 3): SpijsSpec[] {
  const ok = (s: SpijsSpec) => !s.betwist && s.herkomst !== 'concept'
  const concepten = new Set(K.vragen.filter((s) => s.sectie === sectie).map((s) => s.concept))
  const lagen: ((s: SpijsSpec) => boolean)[] = [(s) => s.sectie === sectie, (s) => concepten.has(s.concept), (s) => s.hoofdstuk === hoofdstuk]
  const uit: SpijsSpec[] = []
  for (const laag of lagen) for (const s of shuffle(K.vragen.filter((x) => ok(x) && laag(x)))) if (uit.length < n && !uit.includes(s)) uit.push(s)
  return uit
}

export function LeesSectie() {
  const { sectie = '' } = useParams()
  const [params] = useSearchParams()
  const zin = params.get('zin') ?? undefined
  const s = SECTIES.get(sectie)
  const [gelezen, setGelezen] = useLeesStatus()
  const [notities, setNotities] = useNotities()
  const [inst, setInst] = useSpijsInstellingen()
  const [check, setCheck] = useState<{ vragen: SpijsSpec[]; nr: number } | null>(null)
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

  if (!s) return <p>Sectie niet gevonden. <Link className="underline" to="/spijs/lezen">Terug</Link></p>
  const i = VOLGORDE.indexOf(sectie)
  const vorige = i > 0 ? VOLGORDE[i - 1] : undefined
  const volgende = i >= 0 ? VOLGORDE[i + 1] : undefined
  const status = gelezen[sectie] ?? {}
  const markeer = (deel: { gelezen?: number; begrepen?: number }) => setGelezen({ [sectie]: { ...status, ...deel } })
  const hoofdstuk = HOOFDSTUKKEN.find((h) => h.secties.includes(s))
  const kandidaten = hoofdstuk && kort(hoofdstuk.id) ? checkVragen(sectie, hoofdstuk.id) : []
  const startCheck = () => {
    setGehaald(null)
    setCheck((c) => ({ vragen: checkVragen(sectie, hoofdstuk!.id), nr: (c?.nr ?? 0) + 1 }))
    markeer({ gelezen: status.gelezen ?? Date.now() })
  }
  const nOud = OUD_PER_SECTIE.get(sectie) ?? 0

  return (
    <article className="space-y-4">
      <header className="space-y-1">
        <p className="text-sm"><Link className="underline" to="/spijs/lezen">Inhoud</Link>{hoofdstuk && ` · ${kort(hoofdstuk.id)} ${hoofdstuk.titel}`}</p>
        <PaginaTitel>{s.titel}</PaginaTitel>
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          {nOud >= 2 && <Badge />}
          {nOud > 0 && <Link className="chip" to={`/spijs/oud?sectie=${sectie}`}>{nOud} oude examenvra{nOud === 1 ? 'ag' : 'gen'}</Link>}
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
        <h2 className="text-lg font-semibold">{kandidaten.length ? 'Heb je het begrepen?' : 'Klaar met dit stuk?'}</h2>
        {check ? (
          gehaald ? (
            <>
              <p className="font-medium text-emerald-600">{gehaald}</p>
              <button className="btn" onClick={startCheck}>Nog 3 vragen</button>
            </>
          ) : (
            <Reeks key={check.nr} specs={check.vragen} bron="leren" titel="Controle" onStop={(r) => (r ? setGehaald(`Klaar: ${r.juist} van ${r.totaal} juist. Fout? Lees het stuk hierboven opnieuw.`) : setCheck(null))} />
          )
        ) : (
          kandidaten.length > 0 && <button className="btn btn-primary" onClick={startCheck}>2–3 controlevragen</button>
        )}
        <div className="flex flex-wrap gap-2">
          {!status.gelezen && <button className="btn" onClick={() => markeer({ gelezen: Date.now() })}>Markeer als gelezen</button>}
          {!status.begrepen && <button className="btn" onClick={() => markeer({ gelezen: status.gelezen ?? Date.now(), begrepen: Date.now() })}>Markeer als begrepen</button>}
        </div>
      </section>

      <nav className="flex justify-between gap-2 pt-2 text-sm">
        {vorige ? <Link className="btn" to={`/spijs/lezen/${vorige}`}>← Vorige</Link> : <span />}
        {volgende && <Link className="btn btn-primary" to={`/spijs/lezen/${volgende}`}>Volgende →</Link>}
      </nav>
    </article>
  )
}

export function GroteLijn() {
  return (
    <div className="space-y-4">
      <p className="text-sm"><Link className="underline" to="/spijs/lezen">Inhoud</Link></p>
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
