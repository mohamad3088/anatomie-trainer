// Toegangspoort: wie de site mag gebruiken en welke vakken. Dit bestand laadt Firebase niet zelf
// (dat doet ./cloud, dynamisch), zodat het inlogscherm snel verschijnt.
//
// Firestore (firestore.rules):
//   toegang/{uid}     { naam, email, telefoon, bevestigd, status: "wacht"|"goed"|"geblokkeerd", alles, vakken[], aangevraagd }
//                     de gebruiker maakt zijn eigen aanvraag (altijd "wacht", zonder vakken); alleen een beheerder wijzigt ze
//   beheerders/{uid}  bestaat = beheerder (alleen aan te maken in de Firebase-console)
//
// Let op: dit is een poort in de app, geen slot op de inhoud. De inhoud zit in de gebouwde site zelf.
import { useSyncExternalStore } from "react";
import { EMULATOR, FIREBASE_CONFIG } from "../sync/config";
import { VAKKEN, type VakInfo } from "../vakken/register";
import { BRONNEN } from "../lib/zoek";

export type Status = "wacht" | "goed" | "geblokkeerd";
export type Toegang = { status: Status; alles: boolean; vakken: string[]; beheerder: boolean; /** door de gebruiker zelf opgegeven; "" of ontbreekt = nog niet */ telefoon?: string };

/** Een telefoonnummer zoals de regels het aanvaarden: cijfers met eventueel +, spaties, haakjes, punten, streepjes; minstens 8 cijfers. */
export function nettelefoon(v: string): string | null {
  const s = v.trim().replace(/\s+/g, " ");
  if (!/^[+0-9 ()./-]{8,25}$/.test(s)) return null;
  return s.replace(/\D/g, "").length >= 8 ? s : null;
}
export type Wie = { uid: string; naam: string; email: string };
export type Stand =
  | { fase: "uit" }                      // geen poort (lokaal ontwikkelen of site zonder Firebase)
  | { fase: "laden" }
  | { fase: "anoniem" }                  // niet ingelogd
  | { fase: "fout"; bericht: string }    // ingelogd, maar de toegang kon niet opgehaald worden
  | { fase: "bekend"; wie: Wie; toegang: Toegang };

/** De poort staat aan op de gebouwde site (en met de emulator); in `npm run dev` niet. */
export const POORT_AAN = (import.meta.env.PROD && !!FIREBASE_CONFIG.apiKey) || EMULATOR;

/** Alle vakken, zoals ze waren voor `beperk` er wegliet (voor de beheerpagina en de routecontrole). */
export const ALLE_VAKKEN: VakInfo[] = [...VAKKEN];

const VRIJ = new Set(["/", "/instellingen", "/analyse", "/login", "/zoek", "/beheer"]);
/** Welk vak hoort bij deze route? Zelfde regel als `vakVanRoute`, maar over alle vakken. */
export function vakVanPad(pad: string): string | null {
  if (VRIJ.has(pad)) return null;
  const onder = (basis: string) => pad === basis || pad.startsWith(basis + "/");
  return ALLE_VAKKEN.find((v) => v.id !== "anatomie" && onder(v.basis))?.id ?? "anatomie";
}

export const magAlles = (t: Toegang) => t.beheerder || t.alles;
export const magVak = (t: Toegang, vak: string) => t.status === "goed" || t.beheerder ? magAlles(t) || t.vakken.includes(vak) : false;
export const magBinnen = (t: Toegang) => t.beheerder || t.status === "goed";
/** Vakken die deze gebruiker mag openen (in de volgorde van het register). */
export const toegestaan = (t: Toegang) => ALLE_VAKKEN.filter((v) => magVak(t, v.id)).map((v) => v.id as string);
/** Verandert er iets aan wat de gebruiker ziet? */
export const sleutel = (t: Toegang) => `${magBinnen(t) ? "in" : t.status}|${toegestaan(t).join(",")}|${t.beheerder ? "b" : ""}`;

/**
 * Laat de vakken weg die de gebruiker niet mag zien, in het register en in de zoekbronnen zelf.
 * Zo volgen beginscherm, zijbalk, vakkiezer en zoeken vanzelf. Eén keer, voor de site getekend wordt;
 * verandert de toegang later, dan wordt de pagina herladen (zie Poort.tsx).
 */
export function beperk(t: Toegang) {
  const mag = new Set(toegestaan(t));
  for (let i = VAKKEN.length - 1; i >= 0; i--) if (!mag.has(VAKKEN[i].id)) VAKKEN.splice(i, 1);
  for (let i = BRONNEN.length - 1; i >= 0; i--) if (!mag.has(BRONNEN[i].vak)) BRONNEN.splice(i, 1);
}

// ---------- laatst bekende toegang op dit toestel (zodat de site ook offline opent) ----------
const CACHE = "toegang:cache";
type Bewaard = { wie: Wie; toegang: Toegang };
function leesCache(uid: string): Bewaard | null {
  try {
    const b = JSON.parse(localStorage.getItem(CACHE) ?? "null") as Bewaard | null;
    return b && b.wie?.uid === uid && b.toegang && Array.isArray(b.toegang.vakken) ? b : null;
  } catch { return null; }
}

// ---------- toestand ----------
let stand: Stand = POORT_AAN ? { fase: "laden" } : { fase: "uit" };
const luisteraars = new Set<() => void>();
function zet(s: Stand) { stand = s; luisteraars.forEach((f) => f()); }
export const leesStand = () => stand;
export function useToegang(): Stand {
  return useSyncExternalStore((f) => { luisteraars.add(f); return () => { luisteraars.delete(f); }; }, leesStand, leesStand);
}

let bezig: Promise<void> | null = null;
/** Haalt de toegang op bij Firebase. Lukt dat niet (offline), dan blijft de laatst bekende toegang gelden. */
export function controleer(): Promise<void> {
  if (!POORT_AAN) return Promise.resolve();
  bezig ??= (async () => {
    try {
      const m = await import("./cloud");
      const r = await m.haal();
      if (!r) { localStorage.removeItem(CACHE); zet({ fase: "anoniem" }); return; }
      localStorage.setItem(CACHE, JSON.stringify(r));
      zet({ fase: "bekend", ...r });
    } catch (e) {
      console.error("Toegang ophalen mislukt", e);
      if (stand.fase !== "bekend") zet({ fase: "fout", bericht: navigator.onLine ? "De toegang kon niet gecontroleerd worden." : "Je bent offline. Maak verbinding met internet om in te loggen." });
    } finally { bezig = null; }
  })();
  return bezig;
}

/** Bij het openen van de site (na `startSync`). */
export function startToegang() {
  if (!POORT_AAN) return;
  window.addEventListener("toegang:afgemeld", () => { localStorage.removeItem(CACHE); zet({ fase: "anoniem" }); });
  const uid = localStorage.getItem("sync:uid");
  if (!uid) { zet({ fase: "anoniem" }); return; }
  const bewaard = leesCache(uid);
  if (bewaard) zet({ fase: "bekend", ...bewaard });
  void controleer();
  // Tijdens het wachten op goedkeuring vaak kijken, anders af en toe (iemand kan toegang krijgen of verliezen).
  let laatst = Date.now();
  const kijk = () => {
    if (document.visibilityState !== "visible" || stand.fase === "anoniem") return;
    const wacht = stand.fase !== "bekend" || !magBinnen(stand.toegang);
    if (Date.now() - laatst < (wacht ? 20_000 : 5 * 60_000)) return;
    laatst = Date.now();
    void controleer();
  };
  setInterval(kijk, 10_000);
  document.addEventListener("visibilitychange", kijk);
  window.addEventListener("online", () => void controleer());
}
