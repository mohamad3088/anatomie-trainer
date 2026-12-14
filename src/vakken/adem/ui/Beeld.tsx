// Diafiguur bij een vraag, met afdekvlakken zolang er nog niet geantwoord is. Klik om te vergroten (op gsm nodig).
import { useState } from 'react'
import type { AdemBeeld } from '../types'

export default function Beeld({ beeld, zonderMaskers }: { beeld: AdemBeeld; zonderMaskers?: boolean }) {
  const [groot, setGroot] = useState(false)
  return (
    <div className="space-y-1">
      <div className={groot ? 'overflow-x-auto' : ''}>
        <button type="button" className={`mx-auto block ${groot ? 'w-[220%] sm:w-[160%]' : 'w-fit max-w-full'} cursor-zoom-in`} aria-label={groot ? 'Figuur verkleinen' : 'Figuur vergroten'} onClick={() => setGroot(!groot)}>
          <span className={`relative ${groot ? 'block' : 'inline-block'} align-top`}>
            <img src={`${import.meta.env.BASE_URL}figs-adem/${beeld.bestand}`} alt="Figuur bij de vraag" className={`block rounded-lg bg-white ${groot ? 'h-auto w-full' : 'h-auto max-h-[55vh] w-auto max-w-full'}`} />
            {!zonderMaskers &&
              beeld.maskers.map(([x, y, b, h], i) => (
                <span key={i} aria-hidden className="absolute rounded-sm bg-teal-200 dark:bg-teal-900" style={{ left: `${x * 100}%`, top: `${y * 100}%`, width: `${b * 100}%`, height: `${h * 100}%` }} />
              ))}
          </span>
        </button>
      </div>
      <p className="text-center text-xs text-slate-500">
        Tik op de figuur om te {groot ? 'verkleinen' : 'vergroten'}.{beeld.maskers.length > 0 && !zonderMaskers ? ' Tekst die het antwoord verklapt is afgedekt.' : ''}
      </p>
    </div>
  )
}
