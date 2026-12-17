import Icoon from '../../../components/Icoon'
import VideoUitleg, { type VideoVerwijzing } from '../../../components/VideoUitleg'
// Heelkundig zorgtraject (overgenomen van Epidemiologie). De blokken van de samenvatting: tekst, formules, tabellen, "Let op"- en ezelsbruggetjeskaders en figuren.
import { useState, type ReactNode } from 'react'
import Formule from '../../celbiologie/ui/Formule'
import type { Blok } from '../inhoud'
import type { Notities } from '../opslag'
import Tekst from './Tekst'

/** Dia-figuur uit public/figs-zorg/ (eigen samenvatting: mag online volgens de gebruiker), lui geladen, klik = groot. */
function Figuur({ bestand, bijschrift, bron }: { bestand: string; bijschrift: string; bron: string }) {
  const src = `${import.meta.env.BASE_URL}figs-zorg/${bestand}`
  return (
    <figure className="text-center">
      <a href={src} target="_blank" rel="noreferrer" title="Open de figuur groot">
        <img src={src} alt={bijschrift.replace(/[*_]/g, '') || bron} loading="lazy" decoding="async" className="mx-auto h-auto max-w-full rounded-lg bg-white" />
      </a>
      <figcaption className="mt-1 text-[0.85em] text-slate-600 dark:text-slate-400">
        {bijschrift && <Tekst tekst={bijschrift} />}
        <span className="block text-[0.85em] opacity-70">{bron}</span>
      </figcaption>
    </figure>
  )
}

type Props = {
  sectie: string
  blokken: Blok[]
  zin?: string
  notities?: Notities
  setNotitie?: (sleutel: string, n: { tekst?: string; gemarkeerd?: boolean }) => void
  /** video's die onder een bepaald blok horen (`plaatsVideos`) */
  videosNaBlok?: Map<number, VideoVerwijzing[]>
}

export default function Blokken({ sectie, blokken, zin, notities, setNotitie, videosNaBlok }: Props) {
  const [bewerk, setBewerk] = useState<number | null>(null)
  const t = (tekst: string) => <Tekst tekst={tekst} zin={zin} />
  // "↳ " per niveau; regels na een punt horen bij datzelfde punt
  const item = (x: string, i: number) => {
    const diep = /^(↳ )*/.exec(x)![0].length / 2
    return <li key={i} className={`whitespace-pre-line ${diep === 0 ? '' : diep === 1 ? 'ml-5 list-[circle]' : 'ml-10 list-[square]'}`}>{t(x.slice(diep * 2))}</li>
  }

  const inhoud = (b: Blok): ReactNode => {
    switch (b.t) {
      case 'p':
        return <p className="whitespace-pre-line">{t(b.tekst)}</p>
      case 'kop4':
        return <h3 className="pt-2 font-semibold">{t(b.tekst)}</h3>
      case 'callout':
        return (
          <aside className={`rounded-r-lg border-l-4 px-3 py-2 ${b.soort === 'letop' ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40' : 'border-teal-400 bg-teal-50 dark:bg-teal-950/40'}`}>
            <p className="text-[0.8em] font-bold uppercase tracking-wide opacity-70">{b.soort === 'letop' ? 'Let op' : 'Ezelsbruggetje'}</p>
            <p className="whitespace-pre-line">{t(b.tekst)}</p>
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
      case 'formule':
        return <div className="overflow-x-auto py-1"><Formule tex={b.tekst} blok /></div>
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
          <div key={sleutel} className={`group relative ${n?.gemarkeerd ? '-mx-2 rounded-lg bg-yellow-100/70 px-2 py-1 dark:bg-yellow-500/10' : ''}`}>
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
            {videosNaBlok?.get(i) && <VideoUitleg videos={videosNaBlok.get(i)!} compact zonderTitel />}
          </div>
        )
      })}
    </div>
  )
}
