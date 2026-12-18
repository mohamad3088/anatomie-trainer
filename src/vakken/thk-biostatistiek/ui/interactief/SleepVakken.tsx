// Stukjes naar vakken slepen (PICO, PIRT): pointer events, dus muis én vinger. Alternatief zonder slepen (ook met het
// toetsenbord): tik een stukje aan en tik dan een vak. Een stukje in een vak tik je aan om het terug te leggen.
import { useRef, useState, type ReactNode } from 'react'

export type SleepStukje = { id: string; tekst: string }
export type SleepVak = { id: string; letter: string; naam: string }

export default function SleepVakken({ stukjes, vakken, toewijzing, zet, klaar, oordeel }: {
  stukjes: SleepStukje[]
  vakken: SleepVak[]
  toewijzing: Record<string, string | undefined>
  zet: (t: Record<string, string | undefined>) => void
  /** nagekeken: niets meer verplaatsen */
  klaar?: boolean
  /** na het nakijken per vak: goed of fout, met uitleg */
  oordeel?: Record<string, { goed: boolean; uitleg?: ReactNode }>
}) {
  const [gekozen, setGekozen] = useState<string | null>(null)
  const [sleep, setSleep] = useState<{ id: string; x: number; y: number; bewogen: boolean } | null>(null)
  const start = useRef<{ x: number; y: number } | null>(null)
  const geplaatst = new Set(Object.values(toewijzing).filter(Boolean) as string[])
  const losse = stukjes.filter((s) => !geplaatst.has(s.id))
  const tekst = (id: string) => stukjes.find((s) => s.id === id)?.tekst ?? ''

  const leg = (stukje: string, vak: string | null) => {
    const n: Record<string, string | undefined> = {}
    for (const [k, v] of Object.entries(toewijzing)) if (v !== stukje) n[k] = v
    if (vak) n[vak] = stukje
    zet(n)
    setGekozen(null)
  }
  const vakOnder = (x: number, y: number) => {
    const el = document.elementFromPoint(x, y)?.closest('[data-vak]') as HTMLElement | null
    return el?.dataset.vak ?? null
  }

  const sleepbaar = (id: string, inhoud: ReactNode, extra = '') => (
    <button
      key={id}
      type="button"
      disabled={klaar}
      className={`touch-none select-none rounded-lg border px-3 py-1.5 text-left text-sm shadow-sm ${gekozen === id ? 'border-teal-600 ring-2 ring-teal-500' : 'border-slate-300 dark:border-slate-600'} ${sleep?.id === id && sleep.bewogen ? 'opacity-40' : ''} ${klaar ? '' : 'cursor-grab bg-white dark:bg-slate-900'} ${extra}`}
      onPointerDown={(e) => {
        if (klaar) return
        e.currentTarget.setPointerCapture(e.pointerId)
        start.current = { x: e.clientX, y: e.clientY }
        setSleep({ id, x: e.clientX, y: e.clientY, bewogen: false })
      }}
      onPointerMove={(e) => {
        if (!sleep || sleep.id !== id || !start.current) return
        const bewogen = sleep.bewogen || Math.hypot(e.clientX - start.current.x, e.clientY - start.current.y) > 6
        setSleep({ id, x: e.clientX, y: e.clientY, bewogen })
      }}
      onPointerUp={(e) => {
        if (!sleep || sleep.id !== id) return
        if (sleep.bewogen) {
          const vak = vakOnder(e.clientX, e.clientY)
          if (vak) leg(id, vak)
          else if (document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-bak]')) leg(id, null)
        } else if (geplaatst.has(id)) leg(id, null)
        else setGekozen((g) => (g === id ? null : id))
        setSleep(null)
      }}
      onPointerCancel={() => setSleep(null)}
      onKeyDown={(e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return
        e.preventDefault()
        if (geplaatst.has(id)) leg(id, null)
        else setGekozen((g) => (g === id ? null : id))
      }}
    >
      {inhoud}
    </button>
  )

  return (
    <div className="space-y-3">
      <div data-bak className="flex min-h-12 flex-wrap gap-2 rounded-xl border border-dashed border-slate-300 p-2 dark:border-slate-600" aria-label="Losse stukjes">
        {losse.length ? losse.map((s) => sleepbaar(s.id, s.tekst)) : <span className="self-center px-1 text-xs text-slate-500">{klaar ? 'Niet gebruikte stukjes: geen.' : 'Alle stukjes liggen in een vak.'}</span>}
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {vakken.map((v) => {
          const in_ = toewijzing[v.id]
          const o = oordeel?.[v.id]
          const rand = o ? (o.goed ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30' : 'border-rose-500 bg-rose-50 dark:bg-rose-950/30') : gekozen ? 'border-teal-500' : 'border-slate-300 dark:border-slate-600'
          return (
            <div
              key={v.id}
              data-vak={v.id}
              role="button"
              tabIndex={klaar ? -1 : 0}
              aria-label={`Vak ${v.letter}: ${v.naam}${in_ ? `, bevat ${tekst(in_)}` : ', leeg'}`}
              onClick={() => { if (!klaar && gekozen) leg(gekozen, v.id) }}
              onKeyDown={(e) => { if (!klaar && gekozen && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); leg(gekozen, v.id) } }}
              className={`min-w-0 rounded-xl border-2 p-2 ${rand}`}
            >
              <div className="mb-1 flex items-baseline gap-2">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-900 text-sm font-bold text-white dark:bg-white dark:text-slate-900">{v.letter}</span>
                <span className="text-xs text-slate-500 dark:text-slate-400">{v.naam}</span>
              </div>
              <div className="min-h-9">{in_ ? sleepbaar(in_, tekst(in_), 'w-full') : <span className="block px-1 py-1.5 text-xs text-slate-400">{gekozen ? 'Tik om hier te leggen' : 'Sleep een stukje hierheen'}</span>}</div>
              {o?.uitleg && <div className="mt-1 text-xs text-slate-700 dark:text-slate-300">{o.uitleg}</div>}
            </div>
          )
        })}
      </div>
      {sleep?.bewogen && (
        <div className="pointer-events-none fixed z-50 max-w-[16rem] rounded-lg border border-teal-600 bg-white px-3 py-1.5 text-sm shadow-lg dark:bg-slate-900" style={{ left: sleep.x + 8, top: sleep.y + 8 }}>
          {tekst(sleep.id)}
        </div>
      )}
    </div>
  )
}
