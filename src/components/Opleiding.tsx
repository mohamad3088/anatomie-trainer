// Schakelaar Geneeskunde | Tandheelkunde. De keuze staat in de instellingen (`opleiding`) en gaat mee met je account.
import { useApp } from "../state";
import { VAKKEN, opleidingenMetVakken, toonOpleiding, type Opleiding } from "../vakken/register";

/** De opleiding waarvan je de vakken ziet. */
export function useOpleiding(): Opleiding {
  const { inst } = useApp();
  return toonOpleiding(inst.opleiding);
}

/** Gesegmenteerde knop; verschijnt alleen als er vakken van meer dan één opleiding zijn. */
export function OpleidingSchakelaar({ className = "" }: { className?: string }) {
  const { setInst } = useApp();
  const huidig = useOpleiding();
  const keuzes = opleidingenMetVakken(VAKKEN);
  if (keuzes.length < 2) return null;
  return (
    <div role="radiogroup" aria-label="Opleiding" className={`inline-flex max-w-full rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-900 ${className}`}>
      {keuzes.map((o) => {
        const aan = o.id === huidig;
        return (
          <button key={o.id} type="button" role="radio" aria-checked={aan} onClick={() => { if (!aan) void setInst({ opleiding: o.id }); }}
            className={`min-h-9 flex-1 cursor-pointer whitespace-nowrap rounded-lg px-3.5 text-sm font-semibold transition sm:flex-none ${aan ? "bg-white text-teal-700 shadow-sm dark:bg-slate-700 dark:text-white" : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"}`}>
            {o.naam}
          </button>
        );
      })}
    </div>
  );
}
