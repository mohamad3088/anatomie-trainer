import Icoon from './Icoon'
import { useState } from 'react'

/** Eén YouTube-video bij een stuk samenvatting. Niets wordt gedownload: dit is de gewone ingebedde speler. */
export interface VideoVerwijzing {
  /** YouTube-id (de 11 tekens na `v=`). */
  id: string
  /** Starttijd in seconden: de video begint bij dit onderwerp. */
  start?: number
  /** Eindtijd in seconden (optioneel): de speler stopt hier, zodat je niet in het volgende onderwerp belandt. */
  einde?: number
  titel: string
  kanaal: string
  /** Korte uitleg van wat je in dit stuk te zien krijgt. */
  opmerking?: string
  /** Wat de video behandelt (volgens de hoofdstukindeling of beschrijving op YouTube). */
  dekt?: string
  /** Wat van dit onderdeel in de samenvatting níét in de video zit. */
  mist?: string
  /** Stukje tekst uit de sectie: de video verschijnt bij dat onderdeel in plaats van onderaan (alleen biochemie). */
  bij?: string
  /** Lengte van de hele video in seconden (getoond in de lijst als er geen start- en eindtijd is). */
  duur?: number
}

export function tijd(sec: number): string {
  const u = Math.floor(sec / 3600)
  const m = Math.floor((sec % 3600) / 60)
  const s = sec % 60
  const mm = u > 0 ? String(m).padStart(2, '0') : String(m)
  return `${u > 0 ? `${u}:` : ''}${mm}:${String(s).padStart(2, '0')}`
}

/**
 * De gewone YouTube-speler, bewust niet de privacyversie (youtube-nocookie.com): daarmee verschenen weergaven via de site
 * niet in YouTube Studio (24/12/2026). Ook geen autoplay: zulke weergaven telt YouTube niet.
 */
export function embedUrl(v: VideoVerwijzing): string {
  const p = new URLSearchParams({ rel: '0', modestbranding: '1' })
  if (v.start) p.set('start', String(v.start))
  if (v.einde) p.set('end', String(v.einde))
  return `https://www.youtube.com/embed/${v.id}?${p.toString()}`
}

export function youtubeUrl(v: VideoVerwijzing): string {
  return `https://www.youtube.com/watch?v=${v.id}${v.start ? `&t=${v.start}s` : ''}`
}

export default function VideoUitleg({ videos, compact = false, zonderTitel = false }: { videos: VideoVerwijzing[]; compact?: boolean; zonderTitel?: boolean }) {
  const [open, setOpen] = useState<number | null>(null)
  if (videos.length === 0) return null
  return (
    <section className={compact ? 'space-y-2' : 'card space-y-3'} aria-label="Video-uitleg">
      {zonderTitel ? null : compact ? <h3 className="text-sm font-semibold">Video-uitleg</h3> : <h2 className="text-lg font-semibold">Extra uitleg in video</h2>}
      <ul className="space-y-3">
        {videos.map((v, i) => (
          <li key={`${v.id}-${v.start ?? 0}`} className="space-y-2">
            {open === i ? (
              <>
                <div className="aspect-video w-full overflow-hidden rounded-lg bg-black">
                  <iframe
                    className="h-full w-full"
                    src={embedUrl(v)}
                    title={`${v.titel} (${v.kanaal})`}
                    allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span>{v.kanaal} · {v.titel}{v.start ? ` · vanaf ${tijd(v.start)}` : ''}</span>
                  <span className="flex gap-2">
                    <a className="underline" href={youtubeUrl(v)} target="_blank" rel="noreferrer">Open op YouTube</a>
                    <button className="underline" onClick={() => setOpen(null)}>Sluiten</button>
                  </span>
                </div>
              </>
            ) : (
              <button className="btn w-full !justify-start text-left" onClick={() => setOpen(i)}>
                <span aria-hidden><Icoon naam="CirclePlay" size={16} className="inline-block align-[-0.15em]" /></span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium">{v.titel}</span>
                  <span className="block text-xs text-slate-500">{v.kanaal}{v.start ? ` · start bij ${tijd(v.start)}` : ''}{v.einde && v.start ? ` · tot ${tijd(v.einde)}` : ''}</span>
                </span>
              </button>
            )}
            {open !== i && v.opmerking && <p className="text-xs text-slate-500">{v.opmerking}</p>}
            {(v.dekt || v.mist) && (
              <p className="space-y-0.5 text-xs text-slate-500">
                {v.dekt && <span className="block"><strong className="font-semibold text-slate-600 dark:text-slate-300">Behandelt:</strong> {v.dekt}</span>}
                {v.mist && <span className="block"><strong className="font-semibold text-amber-700 dark:text-amber-400">Ontbreekt:</strong> {v.mist}</span>}
              </p>
            )}
          </li>
        ))}
      </ul>
      {!compact && <p className="text-xs text-slate-500">Je hebt internet nodig. De video’s komen van YouTube en passen mogelijk niet in alles met jullie cursus overeen: de samenvatting blijft leidend.</p>}
    </section>
  )
}
