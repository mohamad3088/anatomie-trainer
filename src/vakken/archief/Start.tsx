// Startpagina van een vak dat (nog) alleen het oude-vragenarchief heeft. De samenvatting, oefeningen enz. komen later.
import { Link } from "react-router-dom";
import { VakKop, VakTegels } from "../../components/VakStart";
import Icoon from "../../components/Icoon";
import type { Vak } from "../../lib/vakId";
import { vakInfo } from "../register";
import { ARCHIEF_META } from "./lijst";
import { useResultaat } from "./laad";

export default function ArchiefStart({ vak }: { vak: Vak }) {
  const v = vakInfo(vak);
  const meta = ARCHIEF_META[vak];
  const [res, , klaar] = useResultaat(vak);
  const geoefend = Object.keys(res).length;
  return (
    <div className="space-y-5">
      <VakKop vak={vak}>De samenvatting en de oefeningen van dit vak volgen later. Nu al: alle oude examenvragen, met de klassiekers bovenaan.</VakKop>
      <section className="hero" aria-label="Oude examenvragen">
        <div className="relative flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div>
            <p className="kicker">Oude examenvragen</p>
            <p className="mt-1 flex items-baseline gap-2.5">
              <span className="font-display text-5xl font-extrabold tabular-nums tracking-tight sm:text-6xl">{meta?.vragen ?? 0}</span>
              <span className="hero-zacht text-base">vragen · {meta?.klassiekers ?? 0} klassiekers</span>
            </p>
            {klaar && <p className="hero-zacht mt-2 text-sm">{geoefend} al geoefend</p>}
          </div>
          <Link to={`${v.basis}/oud`} className="hero-knop">Naar de oude vragen<Icoon naam="ArrowRight" size={18} /></Link>
        </div>
      </section>
      <VakTegels vak={vak} />
      {meta?.bron && <p className="text-xs text-slate-500 dark:text-slate-400">Bron: {meta.bron}.</p>}
    </div>
  );
}
