// Diafiguur bij een vraag, met afdekvlakken zolang er nog niet geantwoord is. Klik om te vergroten (op gsm nodig).
import { useState } from 'react'
import type { NefroBeeld } from '../types'

export default function Beeld({ beeld, zonderMaskers }: { beeld: NefroBeeld; zonderMaskers?: boolean }) {
  const [groot, setGroot] = useState(false)
  const inhoud = (
    <span className="relative block">
      <img src={`${import.meta.env.BASE_URL}figs-nefro/${beeld.bestand}`} alt="Figuur bij de vraag" className="block h-auto w-full rounded-lg bg-white" />
      {!zonderMaskers &&
        beeld.maskers.map(([x, y, b, h], i) => (
          <span key={i} aria-hidden className="absolute rounded-sm bg-teal-200 dark:bg-teal-900" style={{ left: `${x * 100}%`, top: `${y * 100}%`, width: `${b * 100}%`, height: `${h * 100}%` }} />
        ))}
    </span>
  )
  return (
    <div className="space-y-1">
      <div className={groot ? 'overflow-x-auto' : ''}>
        <button type="button" className={`block ${groot ? 'w-[220%] sm:w-[160%]' : 'w-full'} cursor-zoom-in`} aria-label={groot ? 'Figuur verkleinen' : 'Figuur vergroten'} onClick={() => setGroot(!groot)}>
          {inhoud}
        </button>
      </div>
      <p className="text-xs text-slate-500">
        Tik op de figuur om te {groot ? 'verkleinen' : 'vergroten'}.{beeld.maskers.length > 0 && !zonderMaskers ? ' Tekst die het antwoord verklapt is afgedekt.' : ''}
      </p>
    </div>
  )
}
