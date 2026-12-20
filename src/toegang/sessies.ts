// Meet het gebruik van de site per sessie (één bezoek), voor het dashboard van de beheerder (dashboard/).
//
// Een sessie = aaneengesloten gebruik; na 30 minuten zonder activiteit begint een nieuwe.
// Elke 15 seconden: is iemand actief, dan tellen die 15 s mee voor de sessie en voor de pagina waarop hij staat.
// Actief = de pagina is zichtbaar en hij deed onlangs iets (muis, toetsen, scrollen, aanraken). Hoe lang "onlangs" is,
// hangt af van wat hij doet: oefenen 2 min, lezen 4 min (rustig lezen zonder scrollen), een video 20 min (een video
// vangt alle muis- en toetsgebeurtenissen zelf op), en altijd actief zolang de focus in een video of pdf staat.
//
// Opslag: kv "sessies:<toestel>:<JJJJ-MM-DD van het begin>" = { [sessie-id]: Sessie }. Die kv-sleutel gaat met de
// gewone synchronisatie mee naar de cloud (ook offline: dan later), waar de beheerder ze leest. Alleen dit toestel
// schrijft die sleutel, dus er botst niets.
import { db } from "../lib/db";
import { bekeken, gekoppeld, toestelId } from "../sync/wachtrij";
import { dagVan } from "./gebruik";
import { categorieVan, paginaSleutel } from "./paginas";

/** p: pagina-sleutel → [weergaven, actieve seconden] */
export type Sessie = { s: number; e: number; a: number; p: Record<string, [number, number]>; d: "gsm" | "computer" };

export const TIK_S = 15;
export const NIEUWE_SESSIE_MS = 30 * 60_000;

/** Hoe lang na de laatste actie iemand nog als actief telt, per soort pagina. */
export function venster(categorie: string, videoOpPagina: boolean): number {
  if (categorie === "video" && videoOpPagina) return 20 * 60_000;
  if (categorie === "lezen") return 4 * 60_000;
  return 2 * 60_000;
}

const huidigPad = () => location.hash.replace(/^#/, "").split("?")[0] || "/";

let gestart = false;
export function startSessieteller() {
  if (gestart || typeof window === "undefined") return;
  gestart = true;
  const toestel = (): Sessie["d"] => (matchMedia("(pointer: coarse)").matches ? "gsm" : "computer");
  let laatsteActie = Date.now();
  let huidig: { id: string; sessie: Sessie } | null = null;
  let gewijzigd = false;
  let pagina = paginaSleutel(huidigPad());
  const meten = () => !bekeken() && gekoppeld();

  const nieuweSessieIndienNodig = (nu: number) => {
    if (huidig && nu - huidig.sessie.e <= NIEUWE_SESSIE_MS) return false;
    if (huidig) void bewaar();
    huidig = { id: `${toestelId()}.${nu.toString(36)}`, sessie: { s: nu, e: nu, a: 0, p: {}, d: toestel() } };
    gewijzigd = true;
    return true;
  };
  const telWeergave = (sleutel: string) => {
    if (!huidig) return;
    const p = (huidig.sessie.p[sleutel] ??= [0, 0]);
    p[0]++;
    gewijzigd = true;
  };

  const bewaar = async () => {
    if (!huidig || !gewijzigd || !meten()) return;
    gewijzigd = false;
    const { id, sessie } = huidig;
    const sleutel = `sessies:${toestelId()}:${dagVan(sessie.s)}`;
    try {
      const r = await db.kv.get(sleutel);
      const oud = (r?.value && typeof r.value === "object" ? r.value : {}) as Record<string, Sessie>;
      await db.kv.put({ key: sleutel, value: { ...oud, [id]: structuredClone(sessie) } });
    } catch { gewijzigd = true; /* volgende keer opnieuw */ }
  };

  const actie = () => { laatsteActie = Date.now(); };
  for (const e of ["pointerdown", "pointermove", "keydown", "scroll", "touchstart", "wheel"]) window.addEventListener(e, actie, { passive: true, capture: true });

  // Paginaweergaven: elke andere pagina telt als weergave.
  const bijRoute = () => {
    const nieuw = paginaSleutel(huidigPad());
    if (nieuw === pagina && huidig) return;
    pagina = nieuw;
    if (!meten() || document.visibilityState !== "visible") return;
    actie();
    const nu = Date.now();
    nieuweSessieIndienNodig(nu);
    telWeergave(pagina);
  };
  // HashRouter navigeert met history.pushState: dat geeft geen hashchange, dus kijk elke seconde even.
  window.addEventListener("hashchange", bijRoute);
  window.addEventListener("popstate", bijRoute);
  let vorigeHash = location.hash;
  setInterval(() => { if (location.hash !== vorigeHash) { vorigeHash = location.hash; bijRoute(); } }, 1000);

  setInterval(() => {
    if (!meten() || document.visibilityState !== "visible") return;
    const nu = Date.now();
    const inIframe = document.activeElement?.tagName === "IFRAME";
    const video = !!document.querySelector("iframe");
    if (!inIframe && nu - laatsteActie >= venster(categorieVan(pagina), video)) return;
    if (nieuweSessieIndienNodig(nu)) telWeergave(pagina);
    const s = huidig!.sessie;
    s.a += TIK_S;
    (s.p[pagina] ??= [0, 0])[1] += TIK_S;
    s.e = nu;
    gewijzigd = true;
  }, TIK_S * 1000);
  setInterval(() => { void bewaar(); }, 60_000);

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") { void bewaar(); return; }
    actie();
    if (meten() && nieuweSessieIndienNodig(Date.now())) telWeergave(pagina);
  });
  window.addEventListener("pagehide", () => { void bewaar(); });

  // Eerste pagina van dit bezoek.
  if (meten() && document.visibilityState === "visible") { nieuweSessieIndienNodig(Date.now()); telWeergave(pagina); }
}
