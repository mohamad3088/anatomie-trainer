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

const VAKKEN: { id: Vak; label: string; to: string }[] = [
  { id: "anatomie", label: "Anatomie", to: "/" },
  { id: "biochemie", label: "Biochemie", to: "/bio" },
];

function Vakkeuze({ vak }: { vak: Vak }) {
  return (
    <div className="flex gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-900" role="group" aria-label="Kies een vak">
      {VAKKEN.map((v) => (
        <NavLink key={v.id} to={v.to} aria-current={vak === v.id ? "true" : undefined} className={`flex-1 rounded-md px-2 py-1 text-center text-sm ${vak === v.id ? "bg-white font-semibold text-teal-800 shadow-sm dark:bg-slate-700 dark:text-teal-200" : "text-slate-500"}`}>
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
  const [opgeslagen] = useState(() => (localStorage.getItem("vak") === "biochemie" ? "biochemie" : "anatomie") as Vak);
  const [vak, setVak] = useState<Vak>(opgeslagen);
  const uitRoute: Vak | null = pathname === "/bio" || pathname.startsWith("/bio/") ? "biochemie" : pathname === "/instellingen" ? null : "anatomie";
  useEffect(() => { if (pathname === "/" && opgeslagen === "biochemie") navigeer("/bio", { replace: true }); }, []);
  useEffect(() => { if (uitRoute) { setVak(uitRoute); localStorage.setItem("vak", uitRoute); } }, [uitRoute]);
  return uitRoute ?? vak;
}

export default function App() {
  const vak = useVak();
  const bio = vak === "biochemie";
  const items = bio ? bioNav : nav;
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
          {import.meta.env.DEV && !bio && <NavLink to="/editor" className={({ isActive }) => `flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${isActive ? "bg-teal-100 font-semibold dark:bg-teal-900/50" : "hover:bg-slate-100 dark:hover:bg-slate-700"}`}><span>✏️</span>Labeleditor</NavLink>}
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
      <nav className="fixed inset-x-0 bottom-0 z-10 flex border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] dark:border-slate-700 dark:bg-slate-800 md:hidden">
        {items.slice(0, 5).map((n) => (
          <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `flex flex-1 flex-col items-center py-2 text-[11px] ${isActive ? "font-semibold text-teal-700 dark:text-teal-300" : "text-slate-500"}`}>
            <span className="text-lg">{n.icon}</span>{n.label}
          </NavLink>
        ))}
        <NavLink to={bio ? "/bio" : "/overzicht"} end={bio} className={({ isActive }) => `flex flex-1 flex-col items-center py-2 text-[11px] ${isActive ? "font-semibold text-teal-700" : "text-slate-500"}`}><span className="text-lg">⋯</span>Meer</NavLink>
      </nav>
    </div>
  );
}
