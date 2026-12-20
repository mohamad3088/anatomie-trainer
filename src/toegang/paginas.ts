// Welke pagina is dit, en wat doet iemand daar (lezen, video, oefenen, examen, voortgang)?
// Een sleutel per pagina van het register, zodat "/bloed/lezen/bl4-…" en "/bloed/lezen" samen tellen.
import { ALLE_VAKKEN } from "./toegang";
import type { VakInfo } from "../vakken/register";

export type Categorie = "lezen" | "video" | "oefenen" | "examen" | "voortgang" | "overig";

export const CATEGORIEEN: { id: Categorie; naam: string }[] = [
  { id: "lezen", naam: "Lezen" },
  { id: "video", naam: "Video's" },
  { id: "oefenen", naam: "Oefenen" },
  { id: "examen", naam: "Examen" },
  { id: "voortgang", naam: "Voortgang" },
  { id: "overig", naam: "Overig" },
];

const ALGEMEEN: Record<string, string> = {
  "/": "Mijn vakken", "/instellingen": "Instellingen", "/zoek": "Zoeken", "/analyse": "Oud examen analyse",
  "/login": "Inloggen", "/beheer": "Beheer",
};

const onder = (pad: string, basis: string) => pad === basis || pad.startsWith(basis + "/");

function vakVan(pad: string): VakInfo | undefined {
  const ander = ALLE_VAKKEN.find((v) => v.id !== "anatomie" && onder(pad, v.basis));
  return ander ?? ALLE_VAKKEN.find((v) => v.id === "anatomie");
}

/** Pad zonder query → sleutel: de langste pagina van het register waar het onder valt. */
export function paginaSleutel(pad: string): string {
  pad = (pad.split("?")[0] || "/").replace(/\/+$/, "") || "/";
  if (onder(pad, "/beheer")) return "/beheer";
  if (pad in ALGEMEEN) return pad;
  const vak = vakVan(pad);
  if (!vak) return pad;
  const kandidaten = [...vak.paginas.map((p) => p.to.split("?")[0]), vak.sessie, vak.basis];
  let beste = "";
  for (const k of kandidaten) if (onder(pad, k) && k.length > beste.length) beste = k;
  return beste || vak.basis;
}

export type PaginaInfo = { sleutel: string; label: string; pagina: string; vak: string | null; vakNaam: string; categorie: Categorie };

const cache = new Map<string, PaginaInfo>();
export function beschrijfPagina(sleutel: string): PaginaInfo {
  const oud = cache.get(sleutel);
  if (oud) return oud;
  let info: PaginaInfo;
  if (sleutel in ALGEMEEN) {
    info = { sleutel, label: ALGEMEEN[sleutel], pagina: ALGEMEEN[sleutel], vak: null, vakNaam: "Algemeen", categorie: "overig" };
  } else {
    const vak = vakVan(sleutel);
    const p = vak?.paginas.find((x) => x.to.split("?")[0] === sleutel && !x.alleenStart) ?? vak?.paginas.find((x) => x.to.split("?")[0] === sleutel);
    let pagina = p?.label ?? (sleutel === vak?.sessie ? "Sessie" : sleutel === vak?.basis ? "Start" : sleutel);
    let categorie: Categorie = "overig";
    if (sleutel === vak?.sessie) categorie = "oefenen";
    else if (p?.groep === "leren") categorie = p.label === "Video's" ? "video" : "lezen";
    else if (p?.groep) categorie = p.groep;
    if (!p && sleutel !== vak?.sessie && sleutel !== vak?.basis) pagina = sleutel;
    info = { sleutel, label: `${vak?.kort ?? "?"} · ${pagina}`, pagina, vak: vak?.id ?? null, vakNaam: vak?.naam ?? "?", categorie };
  }
  cache.set(sleutel, info);
  return info;
}

export const categorieVan = (sleutel: string): Categorie => beschrijfPagina(sleutel).categorie;
