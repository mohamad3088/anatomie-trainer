// Inlogknop, accountmenu en de status van de synchronisatie. Zonder Firebase-configuratie wordt niets getoond.
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { afmelden, nuSynchroniseren, syncBeschikbaar } from "../sync";
import { meld, useSyncStatus, type Gebruiker } from "../sync/status";
import { useToegang } from "../toegang/toegang";

const tijd = (ms?: number) => (ms ? new Date(ms).toLocaleTimeString("nl-BE", { hour: "2-digit", minute: "2-digit" }) : "");

function Foto({ g, klein = false }: { g: Gebruiker; klein?: boolean }) {
  const maat = klein ? "h-7 w-7 text-xs" : "h-9 w-9 text-sm";
  return g.foto
    ? <img src={g.foto} alt="" className={`${maat} rounded-full`} referrerPolicy="no-referrer" />
    : <span className={`${maat} flex items-center justify-center rounded-full bg-teal-600 font-bold text-white`}>{g.naam[0]?.toUpperCase()}</span>;
}

/** Knop rechtsboven: "Inloggen", of je profielfoto met een klein menu. */
export function AccountKnop({ compact = false }: { compact?: boolean }) {
  const s = useSyncStatus();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const toegang = useToegang();
  const beheerder = toegang.fase === "bekend" && toegang.toegang.beheerder;
  useEffect(() => setOpen(false), [pathname]);
  if (!syncBeschikbaar()) return null;
  if (!s.gebruiker) {
    if (pathname === "/login") return null;
    return (
      <Link to="/login" className={compact
        ? "flex h-10 shrink-0 items-center rounded-xl bg-teal-600 px-3 text-sm font-semibold text-white shadow-sm hover:bg-teal-700"
        : "btn btn-primary !px-5 shadow-md"}>
        Inloggen
      </Link>
    );
  }
  const stip = s.toestand === "fout" ? "bg-rose-500" : s.toestand === "bezig" ? "bg-amber-400" : s.toestand === "offline" ? "bg-slate-400" : "bg-emerald-500";
  const uitleg = s.toestand === "fout" ? "Synchroniseren mislukt" : s.toestand === "bezig" ? "Bezig met synchroniseren" : s.toestand === "offline" ? "Offline: wordt later verstuurd" : `Opgeslagen ${tijd(s.laatst)}`;
  return (
    <div className="relative">
      <button className={`relative flex items-center gap-2 rounded-full ${compact ? "h-10 w-10 justify-center" : "bg-white/90 py-1 pl-1 pr-3 shadow-md ring-1 ring-slate-200 dark:bg-slate-800/90 dark:ring-slate-700"} hover:bg-slate-100 dark:hover:bg-slate-700`}
        aria-haspopup="menu" aria-expanded={open} aria-label={`Account: ${s.gebruiker.naam}, ${uitleg}`} onClick={() => setOpen((o) => !o)}>
        <span className="relative"><Foto g={s.gebruiker} klein={compact} /><span className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-white dark:ring-slate-800 ${stip}`} /></span>
        {!compact && <span className="max-w-40 truncate text-sm font-medium">{s.gebruiker.naam}</span>}
      </button>
      {open && (
        <>
          <button className="fixed inset-0 z-40 cursor-default" aria-label="Menu sluiten" onClick={() => setOpen(false)} />
          <div role="menu" className="absolute right-0 z-50 mt-2 w-64 rounded-2xl bg-white p-2 shadow-xl ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
            <div className="px-3 py-2">
              <p className="truncate font-semibold">{s.gebruiker.naam}</p>
              {s.gebruiker.email && <p className="truncate text-xs text-slate-500">{s.gebruiker.email}</p>}
              <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500"><span className={`h-2 w-2 rounded-full ${stip}`} />{uitleg}</p>
            </div>
            <div className="my-1 h-px bg-slate-200 dark:bg-slate-700" />
            {beheerder && <Link role="menuitem" to="/beheer" className="block rounded-xl px-3 py-2 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-700">Gebruikers beheren</Link>}
            <Link role="menuitem" to="/instellingen" className="block rounded-xl px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-700">Account en instellingen</Link>
            <button role="menuitem" className="block w-full rounded-xl px-3 py-2 text-left text-sm hover:bg-slate-100 dark:hover:bg-slate-700" onClick={() => { setOpen(false); void nuSynchroniseren(); }}>Nu synchroniseren</button>
            <button role="menuitem" className="block w-full rounded-xl px-3 py-2 text-left text-sm text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-700" onClick={async () => { setOpen(false); if (confirm("Afmelden? Je voortgang blijft op dit toestel staan, maar wordt niet meer gesynchroniseerd tot je opnieuw inlogt.")) await afmelden(); }}>Afmelden</button>
          </div>
        </>
      )}
    </div>
  );
}

/** Blok op de pagina Instellingen. */
export function AccountKaart() {
  const s = useSyncStatus();
  if (!syncBeschikbaar()) return null;
  return (
    <section className="card space-y-2">
      <h2 className="font-semibold">Account en synchronisatie</h2>
      {s.gebruiker ? (
        <>
          <p className="text-sm">Ingelogd als <b>{s.gebruiker.naam}</b>{s.gebruiker.email && <> ({s.gebruiker.email})</>}. Je voortgang wordt bewaard in je account en staat op elk toestel waar je inlogt.</p>
          <p className="text-xs text-slate-500">
            {s.toestand === "fout" ? <span className="text-rose-600">Synchroniseren mislukt: {s.fout}. Je voortgang staat veilig op dit toestel en wordt later opnieuw verstuurd.</span>
              : s.toestand === "offline" ? "Offline: wijzigingen worden verstuurd zodra je weer verbinding hebt."
              : s.toestand === "bezig" ? "Bezig met synchroniseren…" : `Laatst gesynchroniseerd om ${tijd(s.laatst)}.`}
          </p>
          <div className="flex flex-wrap gap-2">
            <button className="btn" onClick={() => void nuSynchroniseren()}>Nu synchroniseren</button>
            <button className="btn" onClick={async () => { if (confirm("Afmelden? Je voortgang blijft op dit toestel staan, maar wordt niet meer gesynchroniseerd tot je opnieuw inlogt.")) await afmelden(); }}>Afmelden</button>
          </div>
        </>
      ) : (
        <>
          <p className="text-sm">Log in om je voortgang veilig te bewaren en op je gsm, laptop en tablet dezelfde voortgang te hebben. Wat je al op dit toestel gedaan hebt, gaat mee naar je account.</p>
          <Link to="/login" className="btn btn-primary inline-block">Inloggen of account maken</Link>
          <p className="text-xs text-slate-500">Zonder in te loggen blijft alles alleen in deze browser staan.</p>
        </>
      )}
    </section>
  );
}

/** Melding als er voortgang van een ander toestel binnenkwam terwijl de pagina open stond. */
export function NieuweGegevensBalk() {
  const s = useSyncStatus();
  if (!s.nieuweGegevens) return null;
  return (
    <div className="fixed inset-x-3 bottom-20 z-40 mx-auto flex max-w-md items-center gap-3 rounded-2xl bg-slate-900 px-4 py-3 text-sm text-white shadow-xl md:bottom-6">
      <span className="flex-1">Er is nieuwe voortgang van een ander toestel binnengehaald.</span>
      <button className="font-semibold text-teal-300" onClick={() => location.reload()}>Vernieuwen</button>
      <button className="text-slate-400" aria-label="Sluiten" onClick={() => meld({ nieuweGegevens: false })}>✕</button>
    </div>
  );
}
