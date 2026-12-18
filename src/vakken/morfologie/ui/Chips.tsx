// Keuzechips (meervoudige of enkele keuze), groot genoeg voor een vinger.
export function Chips<T extends string | number>({ opties, gekozen, zet, enkel = false, label }: {
  opties: readonly { id: T; tekst: string }[]
  gekozen: readonly T[]
  zet: (x: T[]) => void
  /** precies één keuze */
  enkel?: boolean
  label: string
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
      {opties.map((o) => {
        const aan = gekozen.includes(o.id)
        return (
          <button key={String(o.id)} type="button" aria-pressed={aan}
            onClick={() => zet(enkel ? [o.id] : aan ? gekozen.filter((x) => x !== o.id) : [...gekozen, o.id])}
            className={`min-h-9 rounded-full border px-3 py-1 text-sm font-medium transition ${aan ? 'border-teal-600 bg-teal-600 text-white dark:border-teal-400 dark:bg-teal-500' : 'border-slate-300 bg-white text-slate-700 hover:border-teal-500 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200'}`}>
            {o.tekst}
          </button>
        )
      })}
    </div>
  )
}
