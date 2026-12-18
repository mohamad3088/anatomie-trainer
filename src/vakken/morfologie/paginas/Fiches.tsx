// Tandfiches (Atlas) /morf/fiches?t=t44&met=t45: klikbaar FDI-gebit als ingang; per tand de tekening van de prof,
// kenmerken per aanzicht met de uitzonderingen in de kijker, argumenten, doorbraak, opvolger/voorganger, afmetingen
// en figuren. "Vergelijk met…": twee fiches naast elkaar met de verschillen (tabel `vergelijk` en de kenmerkentabel).
import { Link, useSearchParams } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import { PaginaTitel } from '../../../components/Pagina'
import { spiegel, typeId, type Gebit } from '../fdi'
import { tijdTekst } from '../gen/doorbraak'
import { tandLabel } from '../gen/stellingen'
import { TAND, TANDEN } from '../inhoud'
import { TABEL } from '../kaarten'
import type { Tand } from '../schema'
import { figPad } from '../ui/Beeld'
import { Chips } from '../ui/Chips'
import { TeControleren } from '../ui/OpgaveKaart'
import { FdiGebit } from '../ui/Tandenboog'

const AANZICHT: Record<string, string> = { algemeen: 'Algemeen', V: 'Vestibulair', L: 'Linguaal / palatinaal', M: 'Mesiaal', D: 'Distaal', O: 'Occlusaal / incisaal', wortel: 'Wortel' }
const ORDE = ['algemeen', 'V', 'L', 'M', 'D', 'O', 'wortel']

function Fiche({ t, smal = false }: { t: Tand; smal?: boolean }) {
  const per = (a: string) => t.kenmerken.filter((k) => k.aanzicht === a)
  const uitz = t.kenmerken.filter((k) => k.uitzondering)
  const opv = t.opvolger ? TAND.get(t.opvolger) : undefined
  const voor = t.voorganger ? TAND.get(t.voorganger) : undefined
  return (
    <article className="space-y-4">
      <header>
        <p className="kicker">{t.afk} · {t.gebit === 'melk' ? 'melkgebit' : 'definitief'} · {t.kaak}kaak</p>
        <h2 className="text-xl font-bold">{tandLabel(t)}</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{t.kern}</p>
        {t.teControleren && <p className="mt-1"><TeControleren twijfel={t.twijfel} /></p>}
      </header>
      {t.tekening && <figure className="overflow-hidden rounded-xl bg-white ring-1 ring-slate-200 dark:ring-slate-700"><img src={figPad(`fig/${t.tekening}`)} alt={`Tekening van de prof: ${t.naam}`} className="w-full" loading="lazy" /><figcaption className="px-3 py-1 text-xs text-slate-500">Tekening van de prof in de vier kaders</figcaption></figure>}
      <div className={`grid gap-2 text-sm ${smal ? '' : 'sm:grid-cols-3'}`}>
        <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800"><p className="kicker">Wortels</p><p className="font-semibold">{t.wortels}{t.wortelsVariant ? ` (${t.wortelsVariant})` : ''}</p></div>
        <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800"><p className="kicker">Cuspides</p><p className="font-semibold">{t.cuspides ?? '–'}{t.cuspidesVariant ? ` (${t.cuspidesVariant})` : ''}</p></div>
        <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800"><p className="kicker">Doorbraak</p><p className="font-semibold">{tijdTekst(t)}</p></div>
      </div>
      {(opv || voor) && <p className="text-sm">{opv && <>Opvolger: <Link className="underline" to={`?t=${opv.id}`}>{tandLabel(opv)}</Link></>}{voor && <>Voorganger: <Link className="underline" to={`?t=${voor.id}`}>{tandLabel(voor)}</Link></>}</p>}
      {t.argumenten.length > 0 && (
        <section className="rounded-xl border border-teal-200 bg-teal-50/60 p-3 dark:border-teal-500/30 dark:bg-teal-500/10">
          <p className="mb-1 font-semibold">De sterkste argumenten</p>
          <ul className="list-disc space-y-0.5 pl-5 text-sm">{t.argumenten.map((a) => <li key={a}>{a}</li>)}</ul>
        </section>
      )}
      {uitz.length > 0 && (
        <section className="rounded-xl border border-amber-300 bg-amber-50 p-3 dark:border-amber-500/40 dark:bg-amber-500/10">
          <p className="mb-1 flex items-center gap-1.5 font-semibold"><Icoon naam="TriangleAlert" size={16} />Uitzonderingen</p>
          <ul className="list-disc space-y-0.5 pl-5 text-sm">{uitz.map((k, i) => <li key={i}>{k.tekst} <span className="text-xs text-slate-500">({k.bron})</span></li>)}</ul>
        </section>
      )}
      {ORDE.filter((a) => per(a).length).map((a) => (
        <section key={a}>
          <h3 className="mb-1 text-sm font-bold">{AANZICHT[a]}</h3>
          <ul className="space-y-1 text-sm">{per(a).map((k, i) => <li key={i} className={k.uitzondering ? 'rounded-md bg-amber-50 px-2 py-0.5 dark:bg-amber-500/10' : ''}>{k.tekst} <span className="text-xs text-slate-500 dark:text-slate-400">({k.bron})</span></li>)}</ul>
        </section>
      ))}
      {t.afmetingen && (
        <section>
          <h3 className="mb-1 text-sm font-bold">Gemiddelde afmetingen (mm)</h3>
          <div className="overflow-x-auto"><table className="text-sm tabular-nums"><tbody>
            {([['kroon', 'kroonhoogte'], ['wortel', 'wortellengte'], ['mdMax', 'M-D maximaal'], ['mdCerv', 'M-D cervicaal'], ['vlMax', 'V-L maximaal'], ['vlCerv', 'V-L cervicaal'], ['curvM', 'curvatuur mesiaal'], ['curvD', 'curvatuur distaal']] as const).map(([k, n]) => <tr key={k}><td className="pr-4 text-slate-600 dark:text-slate-400">{n}</td><td className="font-semibold">{t.afmetingen![k]}</td></tr>)}
          </tbody></table></div>
        </section>
      )}
      {t.figuren && t.figuren.length > 0 && <div className="grid grid-cols-2 gap-2">{t.figuren.map((f) => <img key={f} src={figPad(`fig/${f}`)} alt="" loading="lazy" className="rounded-lg bg-white ring-1 ring-slate-200 dark:ring-slate-700" />)}</div>}
      <p className="text-xs text-slate-500">Doorbraak: {t.doorbraak.bron}</p>
    </article>
  )
}

function Vergelijk({ a, b }: { a: Tand; b: Tand }) {
  const tabel = a.vergelijk?.find((v) => v.met === b.id)?.verschillen ?? b.vergelijk?.find((v) => v.met === a.id)?.verschillen.map((x) => ({ ...x, deze: x.ander, ander: x.deze }))
  const kolommen = TABEL.d.kenmerken.kolommen.map((k) => ({ k, ca: TABEL.get(a.id, k.id), cb: TABEL.get(b.id, k.id) })).filter((x) => x.ca && x.cb)
  return (
    <section className="card space-y-3">
      <h2 className="text-lg font-bold">Verschillen {a.fdi} en {b.fdi}</h2>
      {tabel && (
        <div className="overflow-x-auto"><table className="w-full text-sm">
          <thead><tr className="text-left"><th className="py-1 pr-2">Kenmerk</th><th className="py-1 pr-2">{a.fdi}</th><th className="py-1">{b.fdi}</th></tr></thead>
          <tbody>{tabel.map((r, i) => <tr key={i} className="border-t border-slate-200 align-top dark:border-slate-800"><td className="py-1 pr-2 font-medium">{r.kenmerk}</td><td className="bg-amber-50/70 py-1 pr-2 dark:bg-amber-500/10">{r.deze}</td><td className="bg-amber-50/70 py-1 dark:bg-amber-500/10">{r.ander}</td></tr>)}</tbody>
        </table></div>
      )}
      {kolommen.length > 0 && (
        <div className="overflow-x-auto"><table className="w-full text-sm">
          <caption className="text-left text-xs text-slate-500">Uit de kenmerkentabel (geel = verschillend)</caption>
          <tbody>{kolommen.map(({ k, ca, cb }) => { const anders = ca!.waarde !== cb!.waarde; return <tr key={k.id} className={`border-t border-slate-200 dark:border-slate-800 ${anders ? 'bg-amber-50/70 dark:bg-amber-500/10' : ''}`}><td className="py-1 pr-2">{k.naam}</td><td className={`py-1 pr-2 ${anders ? 'font-semibold' : ''}`}>{ca!.waarde}</td><td className={`py-1 ${anders ? 'font-semibold' : ''}`}>{cb!.waarde}</td></tr> })}</tbody>
        </table></div>
      )}
      {!tabel && !kolommen.length && <p className="text-sm text-slate-500">Geen vergelijkingstabel voor dit paar in de samenvatting.</p>}
    </section>
  )
}

export default function MorfFiches() {
  const [params, setParams] = useSearchParams()
  const t = TAND.get(params.get('t') ?? '')
  const met = TAND.get(params.get('met') ?? '')
  const gebit: Gebit = (params.get('gebit') as Gebit) || (t?.gebit ?? 'definitief')
  const zet = (p: Record<string, string>) => setParams(Object.fromEntries(Object.entries({ ...Object.fromEntries(params), ...p }).filter(([, v]) => v)))
  const voorstellen = t ? [...new Set([...(t.vergelijk ?? []).map((v) => v.met), ...t.verwar, ...TANDEN.filter((x) => x.vergelijk?.some((v) => v.met === t.id)).map((x) => x.id)])] : []
  return (
    <div className="space-y-4">
      <PaginaTitel>Tandfiches</PaginaTitel>
      <div className="card space-y-2">
        <Chips label="Gebit" enkel opties={[{ id: 'definitief', tekst: 'Definitief gebit' }, { id: 'melk', tekst: 'Melkgebit' }]} gekozen={[gebit]} zet={(x) => zet({ gebit: x[0] })} />
        <FdiGebit gebit={gebit} onKies={(n) => zet({ t: typeId(n), met: '' })} markeer={t ? { [t.fdi]: 'gekozen', [spiegel(t.fdi)]: 'gekozen' } : undefined} />
        <p className="text-center text-xs text-slate-500 dark:text-slate-400">Klik op een tand: 21 opent de fiche van 11 (zelfde type, spiegelbeeld).</p>
      </div>
      {!t && (
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {TANDEN.map((x) => <Link key={x.id} to={`?t=${x.id}`} className="card !p-3 text-sm hover:border-teal-500"><b>{x.fdi}</b> {x.naam}<span className="block text-xs text-slate-500 dark:text-slate-400">{x.kern}</span></Link>)}
        </div>
      )}
      {t && (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex min-w-0 max-w-full flex-wrap items-center gap-2 text-sm">Vergelijk met…
              <select className="input !w-auto min-w-0 max-w-full" value={met?.id ?? ''} onChange={(e) => zet({ met: e.target.value })}>
                <option value="">(geen)</option>
                {voorstellen.length > 0 && <optgroup label="Lijkt erop">{voorstellen.map((id) => TAND.get(id)).filter(Boolean).map((x) => <option key={x!.id} value={x!.id}>{tandLabel(x!)}</option>)}</optgroup>}
                <optgroup label="Alle tanden">{TANDEN.filter((x) => x.id !== t.id).map((x) => <option key={x.id} value={x.id}>{tandLabel(x)}</option>)}</optgroup>
              </select>
            </label>
            <Link className="btn !min-h-9" to={`/morf/oefenen?soort=herkennen`}><Icoon naam="ScanSearch" size={15} />Herkennen oefenen</Link>
          </div>
          {met ? (
            <>
              <Vergelijk a={t} b={met} />
              <div className="grid gap-4 lg:grid-cols-2">
                <div className="card"><Fiche t={t} smal /></div>
                <div className="card"><Fiche t={met} smal /></div>
              </div>
            </>
          ) : <div className="card"><Fiche t={t} /></div>}
        </>
      )}
    </div>
  )
}
