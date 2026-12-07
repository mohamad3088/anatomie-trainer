import { useEffect, useState } from "react";
import { NavLink, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import BioStart from "./vakken/biochemie/paginas/Start";
import BioSessie from "./vakken/biochemie/paginas/Sessie";
import { GroteLijn, Inhoudstafel, LeesSectie } from "./vakken/biochemie/paginas/Lezen";
import BioOefenen from "./vakken/biochemie/paginas/Oefenen";
import BioExamen from "./vakken/biochemie/paginas/Examen";
import BioRapport from "./vakken/biochemie/paginas/Rapport";
import RekenTrainer from "./vakken/biochemie/paginas/Reken";
import Padkaarten from "./vakken/biochemie/paginas/Paden";
import CelStart from "./vakken/celbiologie/paginas/Start";
import CelSessie from "./vakken/celbiologie/paginas/Sessie";
import { GroteLijn as CelGroteLijn, Inhoudstafel as CelInhoud, LeesSectie as CelLeesSectie } from "./vakken/celbiologie/paginas/Lezen";
import CelOefenen from "./vakken/celbiologie/paginas/Oefenen";
import CelExamen from "./vakken/celbiologie/paginas/Examen";
import CelRapport from "./vakken/celbiologie/paginas/Rapport";
import { Trainer as CelTrainer, TrainerKeuze } from "./vakken/celbiologie/paginas/Trainer";
import FormulariumKnop from "./vakken/celbiologie/ui/Formularium";
import CelCasussen from "./vakken/celbiologie/paginas/Casussen";
import CelRekenaar from "./vakken/celbiologie/paginas/Rekenaar";
import CelNetwerk from "./vakken/celbiologie/paginas/Netwerk";
import CelTopologie from "./vakken/celbiologie/paginas/Topologie";
import CelVergelijk from "./vakken/celbiologie/paginas/Vergelijk";
import HistoStart from "./vakken/histologie/paginas/Start";
import HistoSessie from "./vakken/histologie/paginas/Sessie";
import { GroteLijn as HistoGroteLijn, Inhoudstafel as HistoInhoud, LeesSectie as HistoLeesSectie } from "./vakken/histologie/paginas/Lezen";
import HistoOefenen from "./vakken/histologie/paginas/Oefenen";
import HistoExamen from "./vakken/histologie/paginas/Examen";
import HistoRapport from "./vakken/histologie/paginas/Rapport";
import { AtlasOverzicht, AtlasWeefsel } from "./vakken/histologie/paginas/Atlas";
import { WerkzittingOverzicht, WerkzittingPreparaat } from "./vakken/histologie/paginas/Werkzitting";
import Kijkwijzer from "./vakken/histologie/paginas/Kijkwijzer";
import HistoEditor from "./vakken/histologie/paginas/Editor";
import type { Vak } from "./lib/vakken";
import Home from "./pages/Home";
import SessiePage from "./pages/SessiePage";
import LerenPage from "./pages/LerenPage";
import OefenenPage from "./pages/OefenenPage";
import ExamenPage from "./pages/ExamenPage";
import RapportPage from "./pages/RapportPage";
import OverzichtPage, { StructuurPage } from "./pages/OverzichtPage";
import EditorPage from "./pages/EditorPage";
import InstellingenPage from "./pages/InstellingenPage";

const nav = [
  { to: "/", label: "Start", icon: "🏠", end: true },
  { to: "/leren", label: "Leren", icon: "📖" },
  { to: "/oefenen", label: "Oefenen", icon: "🎯" },
  { to: "/examen", label: "Examen", icon: "📝" },
  { to: "/rapport", label: "Rapport", icon: "📊" },
  { to: "/overzicht", label: "Inhoud", icon: "🗂️" },
  { to: "/instellingen", label: "Instellingen", icon: "⚙️" },
];

const bioNav = [
  { to: "/bio", label: "Start", icon: "🏠", end: true },
  { to: "/bio/lezen", label: "Lezen", icon: "📖" },
  { to: "/bio/oefenen", label: "Oefenen", icon: "🎯" },
  { to: "/bio/examen", label: "Examen", icon: "📝" },
  { to: "/bio/rapport", label: "Rapport", icon: "📊" },
  { to: "/bio/reken", label: "Rekentrainer", icon: "🧮" },
  { to: "/bio/paden", label: "Padkaarten", icon: "🔁" },
  { to: "/instellingen", label: "Instellingen", icon: "⚙️" },
];

const celNav = [
  { to: "/cel", label: "Start", icon: "🏠", end: true },
  { to: "/cel/lezen", label: "Lezen", icon: "📖" },
  { to: "/cel/oefenen", label: "Oefenen", icon: "🎯" },
  { to: "/cel/examen", label: "Examen", icon: "📝" },
  { to: "/cel/rapport", label: "Rapport", icon: "📊" },
  { to: "/cel/trainer", label: "Trainers", icon: "🧮" },
  { to: "/instellingen", label: "Instellingen", icon: "⚙️" },
];

const histoNav = [
  { to: "/histo", label: "Start", icon: "🏠", end: true },
  { to: "/histo/atlas", label: "Atlas", icon: "🔬" },
  { to: "/histo/oefenen", label: "Oefenen", icon: "🎯" },
  { to: "/histo/examen", label: "Examen", icon: "📝" },
  { to: "/histo/lezen", label: "Lezen", icon: "📖" },
  { to: "/histo/rapport", label: "Rapport", icon: "📊" },
  { to: "/histo/werkzitting", label: "Werkzitting", icon: "🧫" },
  { to: "/histo/kijkwijzer", label: "Kijkwijzer", icon: "👁️" },
  { to: "/instellingen", label: "Instellingen", icon: "⚙️" },
];

const VAKKEN: { id: Vak; label: string; to: string }[] = [
  { id: "anatomie", label: "Anatomie", to: "/" },
  { id: "biochemie", label: "Biochemie", to: "/bio" },
  { id: "celbiologie", label: "Celbio", to: "/cel" },
  { id: "histologie", label: "Histo", to: "/histo" },
];

function Vakkeuze({ vak }: { vak: Vak }) {
  return (
    <div className="grid grid-cols-4 gap-1 rounded-lg bg-slate-100 p-1 md:grid-cols-2 dark:bg-slate-900" role="group" aria-label="Kies een vak">
      {VAKKEN.map((v) => (
        <NavLink key={v.id} to={v.to} aria-current={vak === v.id ? "true" : undefined} className={`rounded-md px-1 py-1 text-center text-sm ${vak === v.id ? "bg-white font-semibold text-teal-800 shadow-sm dark:bg-slate-700 dark:text-teal-200" : "text-slate-500"}`}>
          {v.label}
        </NavLink>
      ))}
    </div>
  );
}

/** Het vak volgt uit de route; "Instellingen" is gedeeld en houdt het laatste vak. */
function useVak(): Vak {
  const { pathname } = useLocation();
  const navigeer = useNavigate();
  const [opgeslagen] = useState(() => (VAKKEN.find((v) => v.id === localStorage.getItem("vak"))?.id ?? "anatomie") as Vak);
  const [vak, setVak] = useState<Vak>(opgeslagen);
  const onder = (basis: string) => pathname === basis || pathname.startsWith(basis + "/");
  const uitRoute: Vak | null = onder("/bio") ? "biochemie" : onder("/cel") ? "celbiologie" : onder("/histo") ? "histologie" : pathname === "/instellingen" ? null : "anatomie";
  useEffect(() => { if (pathname === "/" && opgeslagen !== "anatomie") navigeer(VAKKEN.find((v) => v.id === opgeslagen)!.to, { replace: true }); }, []);
  useEffect(() => { if (uitRoute) { setVak(uitRoute); localStorage.setItem("vak", uitRoute); } }, [uitRoute]);
  return uitRoute ?? vak;
}

export default function App() {
  const vak = useVak();
  const bio = vak === "biochemie";
  const cel = vak === "celbiologie";
  const histo = vak === "histologie";
  const items = cel ? celNav : bio ? bioNav : histo ? histoNav : nav;
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <div className="border-b border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-800 md:hidden"><Vakkeuze vak={vak} /></div>
      <aside className="hidden w-52 shrink-0 border-r border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800 md:block">
        <h1 className="mb-4 px-2 text-lg font-bold text-teal-700 dark:text-teal-400">Anatomie Trainer</h1>
        <div className="mb-3"><Vakkeuze vak={vak} /></div>
        <nav className="space-y-1">
          {items.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${isActive ? "bg-teal-100 font-semibold text-teal-900 dark:bg-teal-900/50 dark:text-teal-100" : "hover:bg-slate-100 dark:hover:bg-slate-700"}`}>
              <span>{n.icon}</span>{n.label}
            </NavLink>
          ))}
          {import.meta.env.DEV && !bio && !cel && <NavLink to={histo ? "/histo/editor" : "/editor"} end className={({ isActive }) => `flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${isActive ? "bg-teal-100 font-semibold dark:bg-teal-900/50" : "hover:bg-slate-100 dark:hover:bg-slate-700"}`}><span>✏️</span>Labeleditor</NavLink>}
        </nav>
      </aside>
      <main className="mx-auto w-full max-w-3xl flex-1 p-4 pb-24 md:pb-8">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/sessie" element={<SessiePage />} />
          <Route path="/leren" element={<LerenPage />} />
          <Route path="/oefenen" element={<OefenenPage />} />
          <Route path="/examen" element={<ExamenPage />} />
          <Route path="/rapport" element={<RapportPage />} />
          <Route path="/overzicht" element={<OverzichtPage />} />
          <Route path="/structuur/:id" element={<StructuurPage />} />
          <Route path="/editor" element={<EditorPage />} />
          <Route path="/instellingen" element={<InstellingenPage />} />
          <Route path="/histo" element={<HistoStart />} />
          <Route path="/histo/sessie" element={<HistoSessie />} />
          <Route path="/histo/lezen" element={<HistoInhoud />} />
          <Route path="/histo/lezen/:sectie" element={<HistoLeesSectie />} />
          <Route path="/histo/grote-lijn" element={<HistoGroteLijn />} />
          <Route path="/histo/oefenen" element={<HistoOefenen />} />
          <Route path="/histo/examen" element={<HistoExamen />} />
          <Route path="/histo/rapport" element={<HistoRapport />} />
          <Route path="/histo/atlas" element={<AtlasOverzicht />} />
          <Route path="/histo/atlas/:weefsel" element={<AtlasWeefsel />} />
          <Route path="/histo/werkzitting" element={<WerkzittingOverzicht />} />
          <Route path="/histo/werkzitting/:nr" element={<WerkzittingPreparaat />} />
          <Route path="/histo/kijkwijzer" element={<Kijkwijzer />} />
          <Route path="/histo/editor" element={<HistoEditor />} />
          <Route path="/cel" element={<CelStart />} />
          <Route path="/cel/sessie" element={<CelSessie />} />
          <Route path="/cel/lezen" element={<CelInhoud />} />
          <Route path="/cel/lezen/:sectie" element={<CelLeesSectie />} />
          <Route path="/cel/grote-lijn" element={<CelGroteLijn />} />
          <Route path="/cel/oefenen" element={<CelOefenen />} />
          <Route path="/cel/examen" element={<CelExamen />} />
          <Route path="/cel/rapport" element={<CelRapport />} />
          <Route path="/cel/trainer" element={<TrainerKeuze />} />
          <Route path="/cel/trainer/:welke" element={<CelTrainer />} />
          <Route path="/cel/rekenaar" element={<CelRekenaar />} />
          <Route path="/cel/netwerk" element={<CelNetwerk />} />
          <Route path="/cel/topologie" element={<CelTopologie />} />
          <Route path="/cel/vergelijk" element={<CelVergelijk />} />
          <Route path="/cel/casussen" element={<CelCasussen />} />
          <Route path="/bio" element={<BioStart />} />
          <Route path="/bio/sessie" element={<BioSessie />} />
          <Route path="/bio/lezen" element={<Inhoudstafel />} />
          <Route path="/bio/lezen/:sectie" element={<LeesSectie />} />
          <Route path="/bio/grote-lijn" element={<GroteLijn />} />
          <Route path="/bio/oefenen" element={<BioOefenen />} />
          <Route path="/bio/examen" element={<BioExamen />} />
          <Route path="/bio/rapport" element={<BioRapport />} />
          <Route path="/bio/reken" element={<RekenTrainer />} />
          <Route path="/bio/paden" element={<Padkaarten />} />
        </Routes>
      </main>
      {cel && <FormulariumKnop />}
      <nav className="fixed inset-x-0 bottom-0 z-10 flex border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] dark:border-slate-700 dark:bg-slate-800 md:hidden">
        {items.slice(0, 5).map((n) => (
          <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `flex flex-1 flex-col items-center py-2 text-[11px] ${isActive ? "font-semibold text-teal-700 dark:text-teal-300" : "text-slate-500"}`}>
            <span className="text-lg">{n.icon}</span>{n.label}
          </NavLink>
        ))}
        <NavLink to={cel ? "/cel" : bio ? "/bio" : histo ? "/histo" : "/overzicht"} end={bio || cel || histo} className={({ isActive }) => `flex flex-1 flex-col items-center py-2 text-[11px] ${isActive ? "font-semibold text-teal-700" : "text-slate-500"}`}><span className="text-lg">⋯</span>Meer</NavLink>
      </nav>
    </div>
  );
}
