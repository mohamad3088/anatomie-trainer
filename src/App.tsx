import { NavLink, Route, Routes } from "react-router-dom";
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

export default function App() {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="hidden w-52 shrink-0 border-r border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800 md:block">
        <h1 className="mb-4 px-2 text-lg font-bold text-teal-700 dark:text-teal-400">Anatomie Trainer</h1>
        <nav className="space-y-1">
          {nav.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${isActive ? "bg-teal-100 font-semibold text-teal-900 dark:bg-teal-900/50 dark:text-teal-100" : "hover:bg-slate-100 dark:hover:bg-slate-700"}`}>
              <span>{n.icon}</span>{n.label}
            </NavLink>
          ))}
          {import.meta.env.DEV && <NavLink to="/editor" className={({ isActive }) => `flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${isActive ? "bg-teal-100 font-semibold dark:bg-teal-900/50" : "hover:bg-slate-100 dark:hover:bg-slate-700"}`}><span>✏️</span>Labeleditor</NavLink>}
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
        </Routes>
      </main>
      <nav className="fixed inset-x-0 bottom-0 z-10 flex border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] dark:border-slate-700 dark:bg-slate-800 md:hidden">
        {nav.slice(0, 5).map((n) => (
          <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `flex flex-1 flex-col items-center py-2 text-[11px] ${isActive ? "font-semibold text-teal-700 dark:text-teal-300" : "text-slate-500"}`}>
            <span className="text-lg">{n.icon}</span>{n.label}
          </NavLink>
        ))}
        <NavLink to="/overzicht" className={({ isActive }) => `flex flex-1 flex-col items-center py-2 text-[11px] ${isActive ? "font-semibold text-teal-700" : "text-slate-500"}`}><span className="text-lg">⋯</span>Meer</NavLink>
      </nav>
    </div>
  );
}
