import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { hoofdstukken } from "./content";
import { maakCtx, genereerKaarten, type Ctx, type KaartSpec } from "./lib/questions";
import { laadInstellingen, bewaarInstellingen, STANDAARD, type Instellingen } from "./lib/db";

type App = { ctx: Ctx; specs: KaartSpec[]; inst: Instellingen; setInst: (p: Partial<Instellingen>) => Promise<void>; klaar: boolean };
const Ctxt = createContext<App | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const ctx = useMemo(() => maakCtx(hoofdstukken), []);
  const specs = useMemo(() => genereerKaarten(ctx), [ctx]);
  const [inst, setInstState] = useState<Instellingen>(STANDAARD);
  const [klaar, setKlaar] = useState(false);
  useEffect(() => { laadInstellingen().then((i) => { setInstState(i); setKlaar(true); }); }, []);
  useEffect(() => {
    const donker = inst.thema === "donker" || (inst.thema === "auto" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", donker);
  }, [inst.thema]);
  const setInst = async (p: Partial<Instellingen>) => { const n = { ...inst, ...p }; setInstState(n); await bewaarInstellingen(n); };
  return <Ctxt.Provider value={{ ctx, specs, inst, setInst, klaar }}>{children}</Ctxt.Provider>;
}
export function useApp() { const c = useContext(Ctxt); if (!c) throw new Error("AppProvider ontbreekt"); return c; }
