// "Durf ik?": duid aan hoe zeker je bent (zeker, twijfel, gok).
import { ZEKERHEDEN, ZEKERHEID_LABEL, type Zekerheid } from '../giscorrectie'

export default function ZekerheidKiezer({ waarde, zet }: { waarde?: Zekerheid; zet: (z: Zekerheid) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm" role="group" aria-label="Hoe zeker ben je?">
      <span className="text-slate-500 dark:text-slate-400">Hoe zeker?</span>
      {ZEKERHEDEN.map((z) => (
        <button key={z} type="button" aria-pressed={waarde === z} className={`chip ${waarde === z ? '!border-teal-600 !bg-teal-600 !text-white' : ''}`} onClick={() => zet(z)}>{ZEKERHEID_LABEL[z]}</button>
      ))}
    </div>
  )
}
