import type { ReactNode } from "react";

/** Kaart die dicht staat tot je ze nodig hebt (bv. planningsinstellingen). */
export default function Inklapbaar({ titel, children }: { titel: string; children: ReactNode }) {
  return (
    <details className="card group">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-semibold [&::-webkit-details-marker]:hidden">
        {titel}
        <span className="text-slate-400 transition group-open:rotate-90" aria-hidden>›</span>
      </summary>
      <div className="mt-3 space-y-3">{children}</div>
    </details>
  );
}
