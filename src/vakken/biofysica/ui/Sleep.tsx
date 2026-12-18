// Sleeplijst: items in volgorde zetten met muis of vinger (pointer events, ook touch op gsm) of met de pijltjes.
// Zelfde aanpak als zorgtraject/ui/Volgorde.tsx; `tussen` tekent iets tussen twee rijen (bv. een "="-knop).
import { useRef, useState, type ReactNode } from 'react'
import Icoon from '../../../components/Icoon'

export default function Sleep({ items, zet, render, vast, kleur, tussen }: {
  items: string[]
  zet: (v: string[]) => void
  render: (id: string, i: number) => ReactNode
  /** na het controleren: niet meer verslepen */
  vast?: boolean
  kleur?: (id: string, i: number) => 'goed' | 'fout' | 'stil' | undefined
  tussen?: (i: number) => ReactNode
}) {
  const lijst = useRef<HTMLOListElement>(null)
  const [sleep, setSleep] = useState<number | null>(null)
  const verplaats = (van: number, naar: number) => {
    if (naar < 0 || naar >= items.length || van === naar) return
    const n = [...items]
    const [x] = n.splice(van, 1)
    n.splice(naar, 0, x)
    zet(n)
  }
  const doelIndex = (y: number) => {
    const rijen = [...(lijst.current?.querySelectorAll(':scope > li[data-rij]') ?? [])] as HTMLElement[]
    for (let i = 0; i < rijen.length; i++) {
      const r = rijen[i].getBoundingClientRect()
      if (y < r.top + r.height / 2) return i
    }
    return rijen.length - 1
  }
  return (
    <ol ref={lijst} className="space-y-2">
      {items.map((t, i) => {
        const k = kleur?.(t, i)
        return (
          <li key={t} data-rij className="list-none">
            {i > 0 && tussen?.(i)}
            <div className={`flex items-center gap-2 rounded-xl border bg-white px-2 py-1.5 text-sm dark:bg-slate-900 ${sleep === i ? 'border-teal-500 shadow-md' : k === 'goed' ? 'border-emerald-500' : k === 'fout' ? 'border-rose-500' : k === 'stil' ? 'border-dashed border-slate-300 opacity-70 dark:border-slate-700' : 'border-slate-200 dark:border-slate-700'}`}>
              {!vast && (
                <span
                  role="button"
                  tabIndex={-1}
                  aria-label="Slepen"
                  className="flex h-10 w-8 shrink-0 cursor-grab touch-none items-center justify-center text-slate-400"
                  onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setSleep(i) }}
                  onPointerMove={(e) => { if (sleep === null) return; const d = doelIndex(e.clientY); if (d !== sleep) { verplaats(sleep, d); setSleep(d) } }}
                  onPointerUp={() => setSleep(null)}
                  onPointerCancel={() => setSleep(null)}
                >
                  <Icoon naam="GripVertical" size={18} />
                </span>
              )}
              <span className="min-w-0 flex-1">{render(t, i)}</span>
              {!vast && (
                <span className="flex shrink-0 flex-col">
                  <button type="button" className="px-1 text-slate-500 disabled:opacity-30" aria-label="Omhoog" disabled={i === 0} onClick={() => verplaats(i, i - 1)}><Icoon naam="ChevronUp" size={16} /></button>
                  <button type="button" className="px-1 text-slate-500 disabled:opacity-30" aria-label="Omlaag" disabled={i === items.length - 1} onClick={() => verplaats(i, i + 1)}><Icoon naam="ChevronDown" size={16} /></button>
                </span>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
