// (Niet meer gestart sinds 20/12/2026: vervangen door sessies.ts; dagVan en telOp blijven in gebruik, en de oude
// kv "gebruik:" wordt nog gelezen voor de tijd van daarvoor.)
// Telt hoeveel minuten iemand actief op de site is: pagina zichtbaar en de laatste 5 minuten iets gedaan
// (muis, toetsen, scrollen, aanraken), of in een video/pdf bezig (focus in een iframe).
// Per dag en per toestel in kv "gebruik:<toestel>" = { "2026-12-18": minuten }. Die kv-sleutel gaat met de
// gewone synchronisatie mee naar de cloud, zodat de beheerder ze in de statistieken (Statistieken.tsx) ziet.
import { db } from "../lib/db";
import { bekeken, gekoppeld, toestelId } from "../sync/wachtrij";

const TIK_MS = 30_000;
const ACTIEF_MS = 5 * 60_000;
const OPSLAAN_MS = 2 * 60_000;
const BEWAAR_DAGEN = 400;

/** Lokale datum als JJJJ-MM-DD. */
export function dagVan(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Telt minuten op bij een dag en gooit heel oude dagen weg. */
export function telOp(oud: Record<string, number> | undefined, dag: string, minuten: number): Record<string, number> {
  const uit: Record<string, number> = { ...(oud ?? {}) };
  uit[dag] = Math.round(((uit[dag] ?? 0) + minuten) * 10) / 10;
  const grens = dagVan(Date.now() - BEWAAR_DAGEN * 86_400_000);
  for (const k of Object.keys(uit)) if (k < grens) delete uit[k];
  return uit;
}

let gestart = false;
export function startGebruiksteller() {
  if (gestart || typeof window === "undefined") return;
  gestart = true;
  let laatsteActie = Date.now();
  let open = 0; // minuten die nog niet opgeslagen zijn
  let laatsteOpslag = Date.now();
  const actie = () => { laatsteActie = Date.now(); };
  for (const e of ["pointerdown", "pointermove", "keydown", "scroll", "touchstart", "wheel"]) window.addEventListener(e, actie, { passive: true, capture: true });
  // Een video of pdf (iframe) vangt alle muis- en toetsgebeurtenissen op: wie erin klikte, kijkt of leest.
  const inIframe = () => document.activeElement?.tagName === "IFRAME";

  const bewaar = async () => {
    laatsteOpslag = Date.now();
    if (open <= 0 || bekeken() || !gekoppeld()) { open = 0; return; }
    const minuten = open; open = 0;
    const sleutel = `gebruik:${toestelId()}`;
    try {
      const r = await db.kv.get(sleutel);
      await db.kv.put({ key: sleutel, value: telOp(r?.value as Record<string, number> | undefined, dagVan(Date.now()), minuten) });
    } catch { /* volgende keer opnieuw */ }
  };
  setInterval(() => {
    if (document.visibilityState === "visible" && (Date.now() - laatsteActie < ACTIEF_MS || inIframe())) open += TIK_MS / 60_000;
    if (Date.now() - laatsteOpslag >= OPSLAAN_MS) void bewaar();
  }, TIK_MS);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") void bewaar(); else actie(); });
  window.addEventListener("pagehide", () => { void bewaar(); });
}
