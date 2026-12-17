import { PaginaTitel } from "../components/Pagina";
// Inlogpagina: inloggen of een account maken met Google of met e-mail en wachtwoord.
import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import Icoon from "../components/Icoon";
import { aanmelden, aanmeldenMetEmail, registreren, syncBeschikbaar, wachtwoordVergeten } from "../sync";
import { useSyncStatus } from "../sync/status";

type Modus = "inloggen" | "registreren" | "vergeten";

/** Firebase-foutcodes in gewone taal. */
function foutTekst(e: unknown): string {
  const code = (e as { code?: string }).code ?? "";
  const teksten: Record<string, string> = {
    "auth/invalid-credential": "E-mailadres of wachtwoord klopt niet.",
    "auth/wrong-password": "E-mailadres of wachtwoord klopt niet.",
    "auth/user-not-found": "Er bestaat geen account met dit e-mailadres.",
    "auth/invalid-email": "Dit is geen geldig e-mailadres.",
    "auth/email-already-in-use": "Er bestaat al een account met dit e-mailadres. Log in of kies \"Wachtwoord vergeten\".",
    "auth/weak-password": "Kies een wachtwoord van minstens 6 tekens.",
    "auth/too-many-requests": "Te veel pogingen. Probeer het over enkele minuten opnieuw.",
    "auth/network-request-failed": "Geen verbinding met internet.",
    "auth/account-exists-with-different-credential": "Dit e-mailadres hoort bij een account met een andere inlogmethode. Probeer met e-mail en wachtwoord of met Google.",
  };
  return teksten[code] ?? (e instanceof Error ? e.message : String(e));
}

function GoogleLogo() {
  return (
    <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

/** `poort` = getoond door de toegangspoort (src/toegang): inloggen is dan verplicht. */
export default function LoginPage({ poort = false }: { poort?: boolean }) {
  const s = useSyncStatus();
  const [modus, setModus] = useState<Modus>("inloggen");
  const [naam, setNaam] = useState("");
  const [email, setEmail] = useState("");
  const [wachtwoord, setWachtwoord] = useState("");
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState("");
  const [melding, setMelding] = useState("");

  if (!syncBeschikbaar()) return <p className="card">Inloggen is op deze versie van de site niet beschikbaar.</p>;
  if (s.gebruiker) {
    return (
      <div className="mx-auto max-w-md space-y-4 pt-6">
        <div className="card space-y-3 text-center">
          <p className="text-lg font-semibold">Je bent ingelogd als {s.gebruiker.naam}</p>
          <p className="text-sm text-slate-500">Je voortgang wordt bewaard in je account.</p>
          <div className="flex justify-center gap-2"><Link to="/" className="btn btn-primary">Naar mijn vakken</Link><Link to="/instellingen" className="btn">Account</Link></div>
        </div>
      </div>
    );
  }

  const doe = async (f: () => Promise<void>) => {
    setBezig(true); setFout(""); setMelding("");
    try { await f(); } catch (e) { setFout(foutTekst(e)); } finally { setBezig(false); }
  };
  const verstuur = (e: FormEvent) => {
    e.preventDefault();
    if (modus === "inloggen") void doe(() => aanmeldenMetEmail(email, wachtwoord));
    else if (modus === "registreren") void doe(() => registreren(naam, email, wachtwoord));
    else void doe(async () => { await wachtwoordVergeten(email); setMelding("Als er een account met dit e-mailadres bestaat, krijg je een e-mail om een nieuw wachtwoord te kiezen. Kijk ook bij je spam."); });
  };
  const wissel = (m: Modus) => { setModus(m); setFout(""); setMelding(""); };
  const titel = modus === "inloggen" ? "Inloggen" : modus === "registreren" ? "Account maken" : "Wachtwoord vergeten";

  return (
    <div className="mx-auto max-w-md space-y-5 pt-2 md:pt-6">
      <div className="text-center">
        <span className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-600 text-white shadow-lg shadow-teal-600/30"><Icoon naam="GraduationCap" size={30} /></span>
        <PaginaTitel>{titel}</PaginaTitel>
        {/* Emoji op uitdrukkelijke vraag van de gebruiker (17/12/2026), uitzondering op de regel "geen emoji". */}
        {poort && (
          <p className="mt-3 rounded-2xl border-2 border-teal-600 bg-teal-50 px-4 py-3 font-display text-lg font-extrabold leading-snug text-slate-900 dark:bg-teal-600/15 dark:text-white">
            <span aria-hidden="true">✋ </span>Je moet goedgekeurd worden door mij voor deze site, anders pech.
          </p>
        )}
        <p className="mt-1 text-sm text-slate-500">
          {modus === "vergeten" ? "Vul je e-mailadres in, dan sturen we je een link om een nieuw wachtwoord te kiezen."
            : poort ? (modus === "registreren" ? "Maak een account. Daarna wacht je op goedkeuring." : "Log in of maak een account om goedkeuring te vragen.")
            : "Bewaar je voortgang veilig en gebruik ze op je gsm, laptop en tablet."}
        </p>
      </div>

      <div className="card space-y-4">
        {modus !== "vergeten" && (
          <>
            <button type="button" disabled={bezig} onClick={() => doe(aanmelden)}
              className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white px-4 py-2.5 font-medium text-slate-800 shadow-sm transition hover:bg-slate-50 disabled:opacity-60 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800">
              <GoogleLogo />{modus === "inloggen" ? "Inloggen met Google" : "Account maken met Google"}
            </button>
            <div className="flex items-center gap-3 text-xs text-slate-400"><span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />of met e-mail<span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" /></div>
          </>
        )}

        <form className="space-y-3" onSubmit={verstuur}>
          {modus === "registreren" && (
            <label className="block space-y-1"><span className="text-sm font-medium">Naam</span>
              <input className="input w-full" autoComplete="name" value={naam} onChange={(e) => setNaam(e.target.value)} placeholder="Je voornaam" /></label>
          )}
          <label className="block space-y-1"><span className="text-sm font-medium">E-mailadres</span>
            <input className="input w-full" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          {modus !== "vergeten" && (
            <label className="block space-y-1">
              <span className="flex items-center justify-between text-sm font-medium">Wachtwoord
                {modus === "inloggen" && <button type="button" className="text-xs font-normal text-teal-700 hover:underline dark:text-teal-300" onClick={() => wissel("vergeten")}>Wachtwoord vergeten?</button>}</span>
              <input className="input w-full" type="password" required minLength={6} autoComplete={modus === "inloggen" ? "current-password" : "new-password"} value={wachtwoord} onChange={(e) => setWachtwoord(e.target.value)} />
              {modus === "registreren" && <span className="block text-xs text-slate-500">Minstens 6 tekens.</span>}
            </label>
          )}
          {fout && <p className="rounded-lg bg-rose-50 p-2 text-sm text-rose-700 dark:bg-rose-900/30 dark:text-rose-200" role="alert">{fout}</p>}
          {melding && <p className="rounded-lg bg-emerald-50 p-2 text-sm text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-200">{melding}</p>}
          <button type="submit" className="btn btn-primary w-full" disabled={bezig}>
            {bezig ? "Bezig…" : modus === "inloggen" ? "Inloggen" : modus === "registreren" ? "Account maken" : "Stuur de link"}
          </button>
        </form>
      </div>

      <p className="text-center text-sm text-slate-500">
        {modus === "inloggen" && <>Nog geen account? <button className="font-semibold text-teal-700 hover:underline dark:text-teal-300" onClick={() => wissel("registreren")}>Maak er een</button></>}
        {modus === "registreren" && <>Heb je al een account? <button className="font-semibold text-teal-700 hover:underline dark:text-teal-300" onClick={() => wissel("inloggen")}>Inloggen</button></>}
        {modus === "vergeten" && <button className="font-semibold text-teal-700 hover:underline dark:text-teal-300" onClick={() => wissel("inloggen")}>Terug naar inloggen</button>}
      </p>
      <p className="text-center text-xs text-slate-400">Wat je al in deze browser geoefend hebt, gaat mee naar je account.{!poort && " Zonder in te loggen blijft alles alleen op dit toestel."}</p>
    </div>
  );
}
