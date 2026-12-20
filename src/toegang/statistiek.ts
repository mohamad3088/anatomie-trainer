// Berekeningen voor het dashboard van de beheerder (Statistieken.tsx). Puur: geen Firebase, geen DOM.
//
// Bronnen per gebruiker:
//  - gemeten sessies (sessies.ts, kv "sessies:…"): per bezoek begin, einde, actieve tijd, pagina's met weergaven en tijd;
//  - antwoorden uit het logboek (tijdstip, punten, kaart): voor tijd van vóór de sessiemeter en voor juist/fout;
//  - de oude minutenteller (gebruik.ts, kv "gebruik:…"): alleen minuten per dag, van vóór 20/12/2026.
// Alles wordt een lijst bezoeken; daaruit volgt de rest. Geschatte bezoeken zijn zo gemarkeerd.
import { dagVan } from "./gebruik";
import { groepVan, type Indeling } from "./indeling";
import { beschrijfPagina, type Categorie } from "./paginas";
import { ALLE_VAKKEN } from "./toegang";
import type { Sessie } from "./sessies";

export type Antwoord = { ts: number; ms: number; punten?: number; kaart?: string };
export type GemetenSessie = Sessie & { id: string };
export type GebruikerData = {
  uid: string; naam: string; email: string; antwoorden: Antwoord[]; minuten: Record<string, number>; sessies?: GemetenSessie[];
} & Partial<Indeling>;

export function isSessie(x: unknown): x is Sessie {
  const s = x as Sessie;
  return !!s && typeof s === "object" && typeof s.s === "number" && typeof s.e === "number" && typeof s.a === "number" && !!s.p && typeof s.p === "object";
}

const PAUZE_MS = 10 * 60_000;
const NIEUW_BEZOEK_MS = 10 * 60_000; // zelfde als NIEUWE_SESSIE_MS in sessies.ts
const MARGE_MS = 60_000;

/** Geschatte tijd (minuten) uit beantwoorde vragen: tussenpozen tot 10 min tellen mee. */
export function tijdUitAntwoorden(lijst: Antwoord[]): number {
  const ts = [...lijst].sort((a, b) => a.ts - b.ts);
  let ms = 0;
  ts.forEach((a, i) => {
    const gat = i > 0 ? a.ts - ts[i - 1].ts : Infinity;
    ms += gat <= PAUZE_MS ? gat : Math.min(Math.max(a.ms, 0), 3 * 60_000);
  });
  return ms / 60_000;
}

/** De laatste `aantal` dagen tot en met vandaag (JJJJ-MM-DD), oudste eerst. */
export function laatsteDagen(aantal: number, nu = Date.now()): string[] {
  const uit: string[] = [];
  const d = new Date(nu); d.setHours(12, 0, 0, 0);
  for (let i = aantal - 1; i >= 0; i--) { const x = new Date(d); x.setDate(d.getDate() - i); uit.push(dagVan(x.getTime())); }
  return uit;
}

// ---------- kaart → vak (zonder lib/vakken, die alle vraaggeneratoren meesleept) ----------
const KAART_VAK: [string, string][] = [
  ["tbs:", "thk-biostatistiek"], ["bc:", "biochemie"], ["cb:", "celbiologie"], ["hs:", "histologie"], ["ps:", "psychologie"],
  ["nu:", "nefro"], ["ad:", "adem"], ["bs:", "biostatistiek"], ["on:", "oncologie"], ["ep:", "epidemiologie"], ["zt:", "zorgtraject"],
  ["sp:", "spijs"], ["mp:", "mpv"], ["pm:", "mondzorg"], ["bt:", "biologie-thk"], ["bf:", "biofysica"], ["ok:", "ontleedkunde-thk"],
  ["ch:", "chemie"], ["mo:", "morfologie"], ["fi:", "filosofie"], ["bl:", "bloedsomloop"],
];
export const vakVanKaart = (id: string | undefined) => (id ? KAART_VAK.find(([p]) => id.startsWith(p))?.[1] : undefined) ?? "anatomie";
const oefenSleutel = (vak: string) => {
  const v = ALLE_VAKKEN.find((x) => x.id === vak);
  return v?.paginas.find((p) => p.groep === "oefenen")?.to.split("?")[0] ?? v?.sessie ?? "/oefenen";
};

// ---------- bezoeken ----------
export type BezoekPagina = { sleutel: string; weergaven: number; seconden: number };
export type Bezoek = {
  id: string; uid: string; start: number; eind: number; seconden: number;
  apparaat: "gsm" | "computer" | "onbekend";
  paginas: BezoekPagina[]; antwoorden: number; juist: number; beoordeeld: number;
  /** per vak (uit de kaart-id): [antwoorden, juist, beoordeeld] */
  perVak: Record<string, [number, number, number]>;
  /** gemeten = sessiemeter; antwoorden = geschat uit het logboek; oud = oude minutenteller (alleen per dag) */
  bron: "gemeten" | "antwoorden" | "oud";
};

/** Alle bezoeken van één gebruiker, oudste eerst. */
export function bezoekenVan(g: GebruikerData): Bezoek[] {
  const antw = [...g.antwoorden].sort((a, b) => a.ts - b.ts);
  const gebruikt = new Array(antw.length).fill(false);
  const uit: Bezoek[] = [];
  const telAntwoorden = (b: Bezoek, lijst: Antwoord[]) => {
    for (const a of lijst) {
      const v = (b.perVak[vakVanKaart(a.kaart)] ??= [0, 0, 0]);
      b.antwoorden++; v[0]++;
      if (typeof a.punten === "number") { b.beoordeeld++; v[2]++; if (a.punten >= 0.999) { b.juist++; v[1]++; } }
    }
  };

  for (const s of [...(g.sessies ?? [])].sort((a, b) => a.s - b.s)) {
    const b: Bezoek = {
      id: s.id, uid: g.uid, start: s.s, eind: Math.max(s.e, s.s), seconden: s.a, apparaat: s.d ?? "onbekend",
      paginas: Object.entries(s.p).map(([sleutel, [w, sec]]) => ({ sleutel, weergaven: w, seconden: sec })),
      antwoorden: 0, juist: 0, beoordeeld: 0, perVak: {}, bron: "gemeten",
    };
    const erin: Antwoord[] = [];
    antw.forEach((a, i) => { if (!gebruikt[i] && a.ts >= s.s - MARGE_MS && a.ts <= s.e + MARGE_MS) { gebruikt[i] = true; erin.push(a); } });
    telAntwoorden(b, erin);
    uit.push(b);
  }

  // Antwoorden buiten een gemeten sessie (vóór de sessiemeter of uit een tabblad met een oude versie): groepeer per bezoek.
  let groep: Antwoord[] = [];
  const sluit = () => {
    if (!groep.length) return;
    const sec = Math.round(tijdUitAntwoorden(groep) * 60);
    const perVak = new Map<string, number>();
    for (const a of groep) perVak.set(vakVanKaart(a.kaart), (perVak.get(vakVanKaart(a.kaart)) ?? 0) + 1);
    const b: Bezoek = {
      id: `${g.uid}.a${groep[0].ts.toString(36)}`, uid: g.uid, start: groep[0].ts - Math.min(Math.max(groep[0].ms, 0), 3 * 60_000),
      eind: groep.at(-1)!.ts, seconden: sec, apparaat: "onbekend",
      paginas: [...perVak].map(([vak, n]) => ({ sleutel: oefenSleutel(vak), weergaven: 1, seconden: Math.round((sec * n) / groep.length) })),
      antwoorden: 0, juist: 0, beoordeeld: 0, perVak: {}, bron: "antwoorden",
    };
    telAntwoorden(b, groep);
    uit.push(b);
    groep = [];
  };
  antw.forEach((a, i) => {
    if (gebruikt[i]) return;
    if (groep.length && a.ts - groep.at(-1)!.ts > NIEUW_BEZOEK_MS) sluit();
    groep.push(a);
  });
  sluit();

  // Oude minutenteller: wat er die dag meer gemeten werd dan de bezoeken hierboven, wordt één bezoek "oud".
  const perDagSec = new Map<string, number>();
  for (const b of uit) perDagSec.set(dagVan(b.start), (perDagSec.get(dagVan(b.start)) ?? 0) + b.seconden);
  for (const [dag, min] of Object.entries(g.minuten)) {
    const extra = Math.round(min * 60 - (perDagSec.get(dag) ?? 0));
    if (extra < 120) continue;
    const [j, m, d] = dag.split("-").map(Number);
    const midden = new Date(j, m - 1, d, 12).getTime();
    uit.push({ id: `${g.uid}.oud.${dag}`, uid: g.uid, start: midden, eind: midden, seconden: extra, apparaat: "onbekend", paginas: [], antwoorden: 0, juist: 0, beoordeeld: 0, perVak: {}, bron: "oud" });
  }
  return uit.sort((a, b) => a.start - b.start);
}

/** Waar ging de meeste tijd van een bezoek naartoe? */
export function hoofdCategorie(b: Bezoek): Categorie | "onbekend" {
  if (b.bron === "oud") return "onbekend";
  const per = new Map<Categorie, number>();
  for (const p of b.paginas) { const c = beschrijfPagina(p.sleutel).categorie; per.set(c, (per.get(c) ?? 0) + p.seconden); }
  let beste: Categorie | "onbekend" = "onbekend", max = 0;
  for (const [c, s] of per) if (s > max) { beste = c; max = s; }
  return beste;
}

// ---------- analyse over een periode ----------
export type Filter = { dagen: string[]; groep?: string; uid?: string };
export type CatSec = Record<Categorie | "onbekend", number>;
const legeCat = (): CatSec => ({ lezen: 0, video: 0, oefenen: 0, examen: 0, voortgang: 0, overig: 0, onbekend: 0 });

export type DagRij = { dag: string; gebruikers: number; bezoeken: number; seconden: number; perCat: CatSec; weergaven: number; antwoorden: number };
export type PaginaRij = { sleutel: string; label: string; pagina: string; vakNaam: string; categorie: Categorie; weergaven: number; seconden: number; gebruikers: number };
export type VakRij = { vak: string; naam: string; seconden: number; weergaven: number; gebruikers: number; antwoorden: number; juist: number; beoordeeld: number };
export type GebruikerRij = {
  uid: string; naam: string; email: string; groep: string; bezoeken: number; seconden: number; gemBezoek: number; langste: number;
  dagen: number; laatst: number | null; eerst: number | null; favCat: Categorie | "onbekend"; favVak: string | null;
  antwoorden: number; juist: number; beoordeeld: number; perCat: CatSec; gsm: number; computer: number;
};
export type BezoekRij = Bezoek & { naam: string; groep: string; hoofd: Categorie | "onbekend" };

export const DUUR_KLASSEN: { tot: number; naam: string }[] = [
  { tot: 5 * 60, naam: "< 5 min" }, { tot: 15 * 60, naam: "5–15 min" }, { tot: 30 * 60, naam: "15–30 min" },
  { tot: 60 * 60, naam: "30–60 min" }, { tot: 120 * 60, naam: "1–2 u" }, { tot: Infinity, naam: "> 2 u" },
];

export function analyseer(data: GebruikerData[], f: Filter) {
  const inPeriode = new Set(f.dagen);
  const index = new Map(f.dagen.map((d, i) => [d, i]));
  const groepVanG = (g: GebruikerData) => groepVan({ opleiding: g.opleiding ?? "", jaar: g.jaar ?? "" });
  const gekozen = data.filter((g) => (!f.groep || f.groep === "alle" || groepVanG(g) === f.groep) && (!f.uid || g.uid === f.uid));

  const perDag: DagRij[] = f.dagen.map((dag) => ({ dag, gebruikers: 0, bezoeken: 0, seconden: 0, perCat: legeCat(), weergaven: 0, antwoorden: 0 }));
  const uren = Array.from({ length: 7 }, () => new Array(24).fill(0) as number[]);
  const perCat = legeCat();
  const weergavenCat = legeCat();
  const gebruikersCat = new Map<string, Set<string>>();
  const paginas = new Map<string, PaginaRij & { wie: Set<string> }>();
  const vakken = new Map<string, VakRij & { wie: Set<string> }>();
  const duur = DUUR_KLASSEN.map(() => 0);
  const apparaat = { gsm: 0, computer: 0, onbekend: 0 };
  const bezoeken: BezoekRij[] = [];
  const gebruikers: GebruikerRij[] = [];
  const vakRij = (vak: string) => {
    let r = vakken.get(vak);
    if (!r) { r = { vak, naam: ALLE_VAKKEN.find((v) => v.id === vak)?.naam ?? (vak === "algemeen" ? "Algemeen" : vak), seconden: 0, weergaven: 0, gebruikers: 0, antwoorden: 0, juist: 0, beoordeeld: 0, wie: new Set() }; vakken.set(vak, r); }
    return r;
  };

  for (const g of gekozen) {
    const groep = groepVanG(g);
    const alle = bezoekenVan(g);
    const echt = alle.filter((b) => b.seconden > 0 || b.antwoorden > 0);
    const r: GebruikerRij = {
      uid: g.uid, naam: g.naam, email: g.email, groep, bezoeken: 0, seconden: 0, gemBezoek: 0, langste: 0, dagen: 0,
      laatst: echt.at(-1)?.eind ?? null, eerst: echt[0]?.start ?? null, favCat: "onbekend", favVak: null,
      antwoorden: 0, juist: 0, beoordeeld: 0, perCat: legeCat(), gsm: 0, computer: 0,
    };
    const dagenG = new Set<string>();
    const vakSec = new Map<string, number>();
    for (const b of echt) {
      const dag = dagVan(b.start);
      if (!inPeriode.has(dag)) continue;
      const rij = perDag[index.get(dag)!];
      if (!dagenG.has(dag)) { dagenG.add(dag); rij.gebruikers++; }
      rij.bezoeken++; rij.seconden += b.seconden; rij.antwoorden += b.antwoorden;
      r.bezoeken++; r.seconden += b.seconden; r.langste = Math.max(r.langste, b.seconden);
      r.antwoorden += b.antwoorden; r.juist += b.juist; r.beoordeeld += b.beoordeeld;
      if (b.apparaat === "gsm") r.gsm++; else if (b.apparaat === "computer") r.computer++;
      apparaat[b.apparaat] += b.seconden;
      duur[DUUR_KLASSEN.findIndex((k) => b.seconden < k.tot)]++;

      // uur van de week: verdeel de actieve tijd over [start, eind]
      if (b.bron !== "oud") {
        const lengte = Math.max(b.eind - b.start, 1);
        let t = b.start;
        while (t <= b.eind) {
          const d = new Date(t);
          const volgendUur = new Date(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours() + 1).getTime();
          const stuk = Math.min(volgendUur, b.eind) - t;
          uren[(d.getDay() + 6) % 7][d.getHours()] += b.eind === b.start ? b.seconden : (b.seconden * stuk) / lengte;
          if (b.eind === b.start) break;
          t = volgendUur;
        }
      }

      if (b.bron === "oud") { rij.perCat.onbekend += b.seconden; perCat.onbekend += b.seconden; r.perCat.onbekend += b.seconden; }
      for (const p of b.paginas) {
        const info = beschrijfPagina(p.sleutel);
        rij.perCat[info.categorie] += p.seconden; perCat[info.categorie] += p.seconden; r.perCat[info.categorie] += p.seconden;
        weergavenCat[info.categorie] += p.weergaven;
        rij.weergaven += p.weergaven;
        if (!gebruikersCat.has(info.categorie)) gebruikersCat.set(info.categorie, new Set());
        gebruikersCat.get(info.categorie)!.add(g.uid);
        let pr = paginas.get(p.sleutel);
        if (!pr) { pr = { ...info, weergaven: 0, seconden: 0, gebruikers: 0, wie: new Set() }; paginas.set(p.sleutel, pr); }
        pr.weergaven += p.weergaven; pr.seconden += p.seconden; pr.wie.add(g.uid);
        const vr = vakRij(info.vak ?? "algemeen");
        vr.seconden += p.seconden; vr.weergaven += p.weergaven; vr.wie.add(g.uid);
        vakSec.set(vr.vak, (vakSec.get(vr.vak) ?? 0) + p.seconden);
      }
      // antwoorden per vak: uit de kaart-id, niet uit de pagina
      for (const [vak, [n, j, o]] of Object.entries(b.perVak)) {
        const vr = vakRij(vak);
        vr.antwoorden += n; vr.juist += j; vr.beoordeeld += o; vr.wie.add(g.uid);
      }
      bezoeken.push({ ...b, naam: g.naam, groep, hoofd: hoofdCategorie(b) });
    }
    r.dagen = dagenG.size;
    r.gemBezoek = r.bezoeken ? r.seconden / r.bezoeken : 0;
    r.favCat = (Object.entries(r.perCat) as [Categorie | "onbekend", number][]).filter(([c]) => c !== "onbekend").sort((a, b) => b[1] - a[1]).find(([, s]) => s > 0)?.[0] ?? "onbekend";
    r.favVak = [...vakSec].filter(([v]) => v !== "algemeen").sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
    gebruikers.push(r);
  }

  for (const v of vakken.values()) v.gebruikers = v.wie.size;
  for (const p of paginas.values()) p.gebruikers = p.wie.size;
  gebruikers.sort((a, b) => b.seconden - a.seconden || (b.laatst ?? 0) - (a.laatst ?? 0));
  bezoeken.sort((a, b) => b.start - a.start);

  const totaal = perDag.reduce((s, d) => s + d.seconden, 0);
  const aantalBezoeken = bezoeken.length;
  const gesorteerd = bezoeken.map((b) => b.seconden).sort((a, b) => a - b);
  const actief = gebruikers.filter((g) => g.bezoeken > 0);
  const eersteDag = f.dagen[0];
  const nieuw = actief.filter((g) => g.eerst !== null && dagVan(g.eerst) >= eersteDag).length;
  const antwoorden = bezoeken.reduce((s, b) => s + b.antwoorden, 0);
  const juist = bezoeken.reduce((s, b) => s + b.juist, 0);
  const beoordeeld = bezoeken.reduce((s, b) => s + b.beoordeeld, 0);

  return {
    perDag, uren, duur, apparaat, bezoeken,
    gebruikers,
    perCat, weergavenCat,
    gebruikersPerCat: Object.fromEntries([...gebruikersCat].map(([c, s]) => [c, s.size])) as Partial<Record<Categorie, number>>,
    paginas: [...paginas.values()].map(({ wie: _w, ...p }) => p).sort((a, b) => b.weergaven - a.weergaven || b.seconden - a.seconden),
    vakken: [...vakken.values()].map(({ wie: _w, ...v }) => v).sort((a, b) => b.seconden - a.seconden),
    kpi: {
      actief: actief.length,
      vandaag: perDag.at(-1)?.gebruikers ?? 0,
      gemPerDag: f.dagen.length ? perDag.reduce((s, d) => s + d.gebruikers, 0) / f.dagen.length : 0,
      nieuw,
      terugkerend: actief.filter((g) => g.dagen >= 2).length,
      bezoeken: aantalBezoeken,
      totaal,
      gemBezoek: aantalBezoeken ? totaal / aantalBezoeken : 0,
      mediaanBezoek: gesorteerd.length ? gesorteerd[Math.floor(gesorteerd.length / 2)] : 0,
      perGebruiker: actief.length ? totaal / actief.length : 0,
      weergaven: perDag.reduce((s, d) => s + d.weergaven, 0),
      antwoorden, juist, beoordeeld,
      geschat: bezoeken.filter((b) => b.bron !== "gemeten").reduce((s, b) => s + b.seconden, 0),
    },
  };
}
export type Analyse = ReturnType<typeof analyseer>;
