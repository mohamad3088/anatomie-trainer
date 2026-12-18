// De poort om de hele site: eerst inloggen, dan wachten op goedkeuring, en alleen de toegewezen vakken.
import { Suspense, lazy, useEffect, useState, type ReactNode } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import Icoon, { type IcoonNaam } from "../components/Icoon";
import LoginPage from "../pages/LoginPage";
import { afmelden } from "../sync";
import { useSyncStatus } from "../sync/status";
import { ALLE_VAKKEN, beperk, controleer, magBinnen, magVak, sleutel, toegestaan, useToegang, vakVanPad, type Wie } from "./toegang";

const Beheer = lazy(() => import("./Beheer"));
const Statistieken = lazy(() => import("./Statistieken"));

/** Wat `beperk` al toepaste; verandert de toegang daarna, dan moet de pagina herladen. */
let toegepast: string | null = null;

function Scherm({ icoon, titel, children, wie }: { icoon: IcoonNaam; titel: string; children: ReactNode; wie?: Wie }) {
  const [bezig, setBezig] = useState(false);
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center gap-4 p-4">
      <div className="card space-y-4 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-600 text-white shadow-lg shadow-teal-600/30"><Icoon naam={icoon} size={28} /></span>
        <h1 className="text-xl font-bold">{titel}</h1>
        <div className="space-y-2 text-sm text-slate-600 dark:text-slate-300">{children}</div>
        {wie && (
          <>
            <p className="text-xs text-slate-500">Ingelogd als {wie.naam}{wie.email && wie.email !== wie.naam ? ` (${wie.email})` : ""}</p>
            <div className="flex flex-wrap justify-center gap-2">
              <button className="btn btn-primary" disabled={bezig} onClick={async () => { setBezig(true); await controleer(); setBezig(false); }}>{bezig ? "Bezig…" : "Opnieuw controleren"}</button>
              <button className="btn" onClick={() => void afmelden()}>Afmelden</button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}

export default function Poort({ children }: { children: ReactNode }) {
  const s = useToegang();
  const { pathname } = useLocation();
  // Net ingelogd zonder dat de pagina herlaadde: meteen de toegang ophalen.
  const ingelogd = !!useSyncStatus().gebruiker;
  useEffect(() => { if (s.fase === "anoniem" && ingelogd) void controleer(); }, [s.fase, ingelogd]);

  if (s.fase === "uit") return <>{children}</>;
  if (s.fase === "laden") return <main className="flex min-h-screen items-center justify-center text-slate-500">Laden…</main>;
  if (s.fase === "anoniem") {
    if (pathname !== "/") return <Navigate to="/" replace />;
    return <main className="mx-auto min-h-screen w-full max-w-md p-4 pt-8"><LoginPage poort /></main>;
  }
  if (s.fase === "fout") {
    return (
      <Scherm icoon="TriangleAlert" titel="Even geen verbinding">
        <p>{s.bericht}</p>
        <div className="flex justify-center gap-2 pt-2">
          <button className="btn btn-primary" onClick={() => void controleer()}>Opnieuw proberen</button>
          <button className="btn" onClick={() => void afmelden()}>Afmelden</button>
        </div>
      </Scherm>
    );
  }

  const { wie, toegang: t } = s;
  if (t.status === "geblokkeerd" && !t.beheerder) {
    return <Scherm icoon="Lock" titel="Geen toegang" wie={wie}><p>De beheerder heeft je account geen toegang gegeven tot deze site.</p></Scherm>;
  }
  if (!magBinnen(t)) {
    return (
      <Scherm icoon="Timer" titel="Wacht op goedkeuring" wie={wie}>
        <p>Je aanvraag is verstuurd. De beheerder moet je account nog goedkeuren.</p>
        <p>Deze pagina gaat vanzelf verder zodra dat gebeurd is.</p>
        <p className="rounded-xl bg-teal-50 px-3 py-2 font-semibold text-slate-900 dark:bg-teal-600/15 dark:text-white">
          Ken je mij persoonlijk en wil je toegang? App mij dan via WhatsApp op{" "}
          <a className="whitespace-nowrap underline" href="https://wa.me/31644796219" target="_blank" rel="noreferrer">+31 6 44796219</a>.
        </p>
      </Scherm>
    );
  }
  if (toegestaan(t).length === 0) {
    return <Scherm icoon="Timer" titel="Nog geen vakken" wie={wie}><p>Je account is goedgekeurd, maar je hebt nog geen vakken gekregen. Vraag de beheerder welke vakken je mag gebruiken.</p></Scherm>;
  }

  // De vakken die niet mogen, verdwijnen uit de hele site. Dat kan maar één keer per paginalading.
  if (toegepast === null) { beperk(t); toegepast = sleutel(t); }
  else if (toegepast !== sleutel(t)) { location.reload(); return null; }

  if (pathname === "/beheer" && t.beheerder) {
    return <Suspense fallback={<main className="flex min-h-screen items-center justify-center text-slate-500">Laden…</main>}><Beheer ik={wie.uid} /></Suspense>;
  }
  if (pathname === "/beheer/statistieken" && t.beheerder) {
    return <Suspense fallback={<main className="flex min-h-screen items-center justify-center text-slate-500">Laden…</main>}><Statistieken /></Suspense>;
  }
  const vak = vakVanPad(pathname);
  if (vak && !magVak(t, vak)) {
    const naam = ALLE_VAKKEN.find((v) => v.id === vak)?.naam ?? "dit vak";
    return (
      <Scherm icoon="Lock" titel="Geen toegang tot dit vak">
        <p>Je hebt geen toegang tot {naam}. Vraag de beheerder om dit vak toe te voegen.</p>
        <p className="pt-2"><Link to="/" className="btn btn-primary">Naar mijn vakken</Link></p>
      </Scherm>
    );
  }
  return <>{children}</>;
}
