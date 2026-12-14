// Inloggen met Google en de status van de synchronisatie. Zonder Firebase-configuratie wordt niets getoond.
import { useState } from "react";
import { Link } from "react-router-dom";
import { aanmelden, afmelden, nuSynchroniseren, syncBeschikbaar } from "../sync";
import { meld, useSyncStatus } from "../sync/status";

const tijd = (ms?: number) => (ms ? new Date(ms).toLocaleTimeString("nl-BE", { hour: "2-digit", minute: "2-digit" }) : "");

function useAanmelden() {
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState("");
  const start = async () => {
    setBezig(true); setFout("");
    try { await aanmelden(); } catch (e) { setFout(e instanceof Error ? e.message : String(e)); } finally { setBezig(false); }
  };
  return { bezig, fout, start };
}

/** Compacte regel onderaan de zijbalk (computer) of in de bovenbalk (gsm). */
export function AccountRegel({ compact = false }: { compact?: boolean }) {
  const s = useSyncStatus();
  const { bezig, start } = useAanmelden();
  if (!syncBeschikbaar()) return null;
  if (!s.gebruiker) {
    return compact
      ? <button className="flex h-10 shrink-0 items-center rounded-xl px-2 text-xs font-semibold text-teal-700 hover:bg-slate-100 dark:text-teal-300 dark:hover:bg-slate-700" onClick={start} disabled={bezig}>{bezig ? "…" : "Inloggen"}</button>
      : <button className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-semibold text-teal-700 transition hover:bg-slate-100 dark:text-teal-300 dark:hover:bg-slate-700/60" onClick={start} disabled={bezig}><span className="w-5 text-center" aria-hidden>👤</span>{bezig ? "Bezig…" : "Inloggen om voortgang te bewaren"}</button>;
  }
  const stip = s.toestand === "fout" ? "bg-rose-500" : s.toestand === "bezig" ? "bg-amber-400" : s.toestand === "offline" ? "bg-slate-400" : "bg-emerald-500";
  const uitleg = s.toestand === "fout" ? "Synchroniseren mislukt" : s.toestand === "bezig" ? "Bezig met synchroniseren" : s.toestand === "offline" ? "Offline: wordt later verstuurd" : `Gesynchroniseerd ${tijd(s.laatst)}`;
  const foto = s.gebruiker.foto
    ? <img src={s.gebruiker.foto} alt="" className="h-6 w-6 rounded-full" referrerPolicy="no-referrer" />
    : <span className="flex h-6 w-6 items-center justify-center rounded-full bg-teal-600 text-xs font-bold text-white">{s.gebruiker.naam[0]?.toUpperCase()}</span>;
  if (compact) return <Link to="/instellingen" className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700" title={`${s.gebruiker.naam} · ${uitleg}`} aria-label={`Account: ${uitleg}`}>{foto}<span className={`absolute bottom-1.5 right-1.5 h-2.5 w-2.5 rounded-full ring-2 ring-white dark:ring-slate-800 ${stip}`} /></Link>;
  return (
    <Link to="/instellingen" className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700/60" title={uitleg}>
      {foto}
      <span className="min-w-0 flex-1"><span className="block truncate font-medium">{s.gebruiker.naam}</span><span className="flex items-center gap-1 text-xs text-slate-500"><span className={`h-2 w-2 rounded-full ${stip}`} />{uitleg}</span></span>
    </Link>
  );
}

/** Blok op de pagina Instellingen. */
export function AccountKaart() {
  const s = useSyncStatus();
  const { bezig, fout, start } = useAanmelden();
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
          <p className="text-sm">Log in met je Google-account om je voortgang veilig te bewaren en op je gsm, laptop en tablet dezelfde voortgang te hebben. Wat je al op dit toestel gedaan hebt, gaat mee naar je account.</p>
          <button className="btn btn-primary" onClick={start} disabled={bezig}>{bezig ? "Bezig…" : "Inloggen met Google"}</button>
          {fout && <p className="text-sm text-rose-600">Inloggen mislukt: {fout}</p>}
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
