import Icoon from '../../../components/Icoon'
// Alle blokken van een sectie, precies in de volgorde en bewoording van de samenvatting.
import { Fragment, useState, type ReactNode } from 'react'
import VideoUitleg, { type VideoVerwijzing } from '../../../components/VideoUitleg'
import { plat, type Blok } from '../inhoud'
import type { Notities } from '../opslag'
import Tekst from './Tekst'

const STIJL: Record<string, { titel: string; klasse: string }> = {
  les: { titel: 'Uit de les', klasse: 'border-sky-400 bg-sky-50 dark:bg-sky-950/40' },
  ezelsbruggetje: { titel: 'Ezelsbruggetje', klasse: 'border-violet-400 bg-violet-50 dark:bg-violet-950/40' },
  letop: { titel: 'Let op', klasse: 'border-amber-500 bg-amber-50 dark:bg-amber-950/40' },
  conceptcheck: { titel: 'Concept check', klasse: 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40' },
  proefexamen: { titel: 'Proefexamen', klasse: 'border-rose-400 bg-rose-50 dark:bg-rose-950/40' },
  werkzitting: { titel: 'Werkzitting', klasse: 'border-indigo-400 bg-indigo-50 dark:bg-indigo-950/40' },
  kliniek: { titel: 'Kliniek', klasse: 'border-pink-400 bg-pink-50 dark:bg-pink-950/40' },
  techniek: { titel: 'Techniek', klasse: 'border-cyan-500 bg-cyan-50 dark:bg-cyan-950/40' },
  dia: { titel: 'Van de dia’s', klasse: 'border-slate-400 bg-slate-100 dark:bg-slate-800' },
  aanvulling: { titel: 'Aanvulling', klasse: 'border-slate-400 bg-slate-100 dark:bg-slate-800' },
  info: { titel: 'Info', klasse: 'border-slate-400 bg-slate-100 dark:bg-slate-800' },
}

function Callout({ soort, tekst, zin, onBegrip }: { soort: string; tekst: string; zin?: string; onBegrip: (t: string) => void }) {
  const s = STIJL[soort] ?? STIJL.info
  const vraagEinde = soort === 'conceptcheck' || soort === 'proefexamen' ? tekst.indexOf('?') : -1
  const inklapbaar = vraagEinde > 0 && vraagEinde < tekst.length - 10
  const gevonden = !!zin && plat(tekst).includes(zin)
  const [open, setOpen] = useState(gevonden)
  return (
    <aside className={`rounded-r-lg border-l-4 px-3 py-2 ${s.klasse}`}>
      <p className="text-xs font-bold uppercase tracking-wide opacity-70">{s.titel}</p>
      {inklapbaar ? (
        <>
          <p><Tekst tekst={tekst.slice(0, vraagEinde + 1).replace(/~/g, '')} onBegrip={onBegrip} /></p>
          <button type="button" className="mt-1 text-sm font-medium underline" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? 'Verberg antwoord' : 'Toon antwoord'}</button>
          {open && <p className="mt-1"><Tekst tekst={tekst.slice(vraagEinde + 1).replace(/~/g, '')} zin={zin} onBegrip={onBegrip} /></p>}
        </>
      ) : (
        <p><Tekst tekst={tekst} zin={zin} onBegrip={onBegrip} /></p>
      )}
    </aside>
  )
}

type Props = {
  sectie: string
  blokken: Blok[]
  zin?: string
  onBegrip: (term: string) => void
  notities?: Notities
  setNotitie?: (sleutel: string, n: { tekst?: string; gemarkeerd?: boolean }) => void
  links?: boolean
  /** Video's die onder een bepaald blok horen (zie `plaatsVideos`). */
  videosNaBlok?: Map<number, VideoVerwijzing[]>
}

export default function Blokken({ sectie, blokken, zin, onBegrip, notities, setNotitie, links, videosNaBlok }: Props) {
  const [bewerk, setBewerk] = useState<number | null>(null)
  const t = (tekst: string) => <Tekst tekst={tekst} zin={zin} onBegrip={onBegrip} links={links} />

  const inhoud = (b: Blok): ReactNode => {
    switch (b.t) {
      case 'p':
        return <p>{t(b.tekst)}</p>
      case 'kop4':
        return <h3 className="pt-2 font-semibold">{t(b.tekst)}</h3>
      case 'formule':
        return <p className="rounded-lg bg-slate-100 px-3 py-2 text-center font-mono dark:bg-slate-800">{t(b.tekst)}</p>
      case 'callout':
        return <Callout soort={b.soort} tekst={b.tekst} zin={zin} onBegrip={onBegrip} />
      case 'ul':
        return <ul className="list-disc space-y-1 pl-6">{b.items.map((x, i) => <li key={i}>{t(x)}</li>)}</ul>
      case 'ol':
        return <ol className="list-decimal space-y-1 pl-6" start={b.start}>{b.items.map((x, i) => <li key={i}>{t(x)}</li>)}</ol>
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
        return (
          <figure className="text-center">
            <img src={`${import.meta.env.BASE_URL}figs-bio/${b.bestand}`} alt={plat(b.bijschrift)} width={b.w} height={b.h} loading="lazy" className="mx-auto h-auto max-w-full rounded-lg bg-white" />
            <figcaption className="mt-1 text-[0.85em] text-slate-600 dark:text-slate-400">{t(b.bijschrift)} <span className="block text-[0.85em] opacity-70">{plat(b.bron)}</span></figcaption>
          </figure>
        )
    }
  }

  return (
    <div className="space-y-4">
      {blokken.map((b, i) => {
        const sleutel = `${sectie}:${i}`
        const n = notities?.[sleutel]
        return (
          <Fragment key={i}>
          <div className={`group relative ${n?.gemarkeerd ? '-mx-2 rounded-lg bg-yellow-100/70 px-2 py-1 dark:bg-yellow-500/10' : ''}`}>
            {inhoud(b)}
            {setNotitie && (
              <div className="flex justify-end gap-1 text-sm opacity-40 focus-within:opacity-100 group-hover:opacity-100">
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
