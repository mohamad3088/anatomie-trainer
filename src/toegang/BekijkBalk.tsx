// Balk onderaan zolang de beheerder de site bekijkt zoals een gebruiker ze ziet (bekijkmodus, zie sync/wachtrij.ts).
import Icoon from "../components/Icoon";
import { bekijkFout } from "../sync";
import { bekeken, stopBekijken } from "../sync/wachtrij";

export default function BekijkBalk() {
  const b = bekeken();
  if (!b) return null;
  return (
    <div role="status" className="fixed inset-x-3 bottom-20 z-50 mx-auto flex max-w-xl items-center gap-3 rounded-2xl bg-amber-500 px-4 py-3 text-sm text-slate-950 shadow-xl md:bottom-6">
      <Icoon naam="Eye" size={18} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">Je bekijkt de voortgang van {b.naam || "deze gebruiker"}</p>
        <p className="text-xs">{bekijkFout ? `Ophalen mislukt: ${bekijkFout}` : "Alleen kijken: wat je hier doet, wordt niet opgeslagen."}</p>
      </div>
      <button className="shrink-0 rounded-xl bg-slate-950 px-3 py-1.5 font-semibold text-white hover:bg-slate-800" onClick={() => void stopBekijken()}>Stoppen</button>
    </div>
  );
}
