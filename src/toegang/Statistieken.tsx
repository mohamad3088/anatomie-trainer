// Dashboard voor de beheerder (/beheer/statistieken): wie gebruikt de site, wanneer, hoe lang per bezoek,
// welke pagina's en wat doen ze er (lezen, video's, oefenen, examen). Berekeningen in statistiek.ts.
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Icoon from "../components/Icoon";
import { startBekijken } from "../sync/wachtrij";
import { alleGebruiksgegevens } from "./cloud";
import { analyseer, DUUR_KLASSEN, laatsteDagen, type Analyse, type BezoekRij, type GebruikerData, type GebruikerRij, type PaginaRij } from "./statistiek";
import { GEEN, GROEPEN_GEBRUIKERS, groepNaam, groepVan, groepVolgorde } from "./indeling";
import { beschrijfPagina, CATEGORIEEN, type Categorie } from "./paginas";
import { Balken, dagNaam, datumTijd, duur, getal, Kaart, KLEUR, Kop, Legende, pct, SOORTEN, Staven, Tegel, tijdstip, Uurkaart, Verdeling, type Soort } from "./Grafieken";
import { ALLE_VAKKEN } from "./toegang";
import { dagVan } from "./gebruik";

const PERIODES = [{ d: 1, naam: "Vandaag" }, { d: 7, naam: "7 dagen" }, { d: 30, naam: "30 dagen" }, { d: 90, naam: "90 dagen" }, { d: 365, naam: "1 jaar" }];
const TABS = [{ id: "overzicht", naam: "Overzicht" }, { id: "bezoeken", naam: "Bezoeken" }, { id: "paginas", naam: "Pagina's" }, { id: "gebruikers", naam: "Gebruikers" }] as const;
type Tab = (typeof TABS)[number]["id"];
const mensen = (n: number) => `${n} ${n === 1 ? "gebruiker" : "gebruikers"}`;
const vakNaam = (id: string | null) => (id ? ALLE_VAKKEN.find((v) => v.id === id)?.naam ?? id : "–");
const soortNaam = (s: Soort) => (s === "overig" ? "Overig" : s === "onbekend" ? "Onbekend" : KLEUR[s].naam);
const actieveSoorten = (a: Analyse) => SOORTEN.filter((s) => a.perCat[s] > 0);

function Chip({ actief, onClick, children }: { actief: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} aria-pressed={actief}
      className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${actief ? "bg-teal-600 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-800 dark:hover:bg-slate-800"}`}>
      {children}
    </button>
  );
}

function SoortLabel({ s }: { s: Soort }) {
  return <span className="inline-flex items-center gap-1.5 whitespace-nowrap"><span className={`h-2 w-2 rounded-sm ${KLEUR[s].dot}`} />{soortNaam(s)}</span>;
}

// ---------- Overzicht ----------
function Overzicht({ a, dagen, kiesGebruiker }: { a: Analyse; dagen: number; kiesGebruiker: (uid: string) => void }) {
  const k = a.kpi;
  const soorten = actieveSoorten(a);
  const totCat = SOORTEN.reduce((s, c) => s + a.perCat[c], 0);
  const perDag = dagen > 1;
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Tegel titel={dagen === 1 ? "Actief vandaag" : `Actief (${dagen} dagen)`} waarde={getal(k.actief)} uitleg={`${k.nieuw} nieuw · ${k.terugkerend} op ≥ 2 dagen`} />
        <Tegel titel="Gemiddeld per dag" waarde={getal(k.gemPerDag, 1)} uitleg={`gebruikers · vandaag ${k.vandaag}`} />
        <Tegel titel="Bezoeken" waarde={getal(k.bezoeken)} uitleg={k.actief ? `${getal(k.bezoeken / k.actief, 1)} per gebruiker` : "–"} />
        <Tegel titel="Totale tijd" waarde={duur(k.totaal)} uitleg={`${duur(k.perGebruiker)} per gebruiker`} />
        <Tegel titel="Gemiddeld bezoek" waarde={duur(k.gemBezoek)} uitleg={`mediaan ${duur(k.mediaanBezoek)}`} />
        <Tegel titel="Paginaweergaven" waarde={getal(k.weergaven)} uitleg={k.bezoeken ? `${getal(k.weergaven / k.bezoeken, 1)} per bezoek` : "–"} />
        <Tegel titel="Beantwoorde vragen" waarde={getal(k.antwoorden)} uitleg={k.actief ? `${getal(k.antwoorden / k.actief)} per gebruiker` : "–"} />
        <Tegel titel="Juist beantwoord" waarde={pct(k.juist, k.beoordeeld)} uitleg={`${getal(k.juist)} van ${getal(k.beoordeeld)}`} />
      </div>

      {perDag && (
        <div className="grid gap-5 lg:grid-cols-2">
          <Kaart titel="Actieve gebruikers per dag">
            <Staven rijen={a.perDag} reeksen={[{ sleutel: "g", kleur: "bg-[#257de0] dark:bg-[#338ced]", naam: "Gebruikers" }]} waarde={(d) => d.gebruikers}
              xLabel={(d, lang) => dagNaam(d.dag, lang)} detail={(d) => `${d.gebruikers} ${d.gebruikers === 1 ? "gebruiker" : "gebruikers"} · ${d.bezoeken} bezoeken`} />
          </Kaart>
          <Kaart titel="Bezoeken per dag">
            <Staven rijen={a.perDag} reeksen={[{ sleutel: "b", kleur: "bg-[#257de0] dark:bg-[#338ced]", naam: "Bezoeken" }]} waarde={(d) => d.bezoeken}
              xLabel={(d, lang) => dagNaam(d.dag, lang)} detail={(d) => `${d.bezoeken} bezoeken · ${getal(d.weergaven)} paginaweergaven · ${d.antwoorden} antwoorden`} />
          </Kaart>
        </div>
      )}

      {perDag && (
        <Kaart titel="Tijd per dag, per soort activiteit" uitleg="Opgeteld over alle gebruikers in de selectie.">
          <Legende soorten={soorten} />
          <div className="mt-3">
            <Staven rijen={a.perDag} hoogte="h-56" reeksen={soorten.map((s) => ({ sleutel: s, kleur: KLEUR[s].bg, naam: KLEUR[s].naam }))}
              waarde={(d, s) => d.perCat[s as Soort] / 3600} formaat={(n) => (n === 0 ? "0" : n < 1 ? `${getal(n * 60)} m` : `${getal(n, 1)} u`)}
              xLabel={(d, lang) => dagNaam(d.dag, lang)}
              detail={(d) => <>{duur(d.seconden)}{soorten.filter((s) => d.perCat[s] > 0).map((s) => <span key={s}> · {soortNaam(s)} {duur(d.perCat[s])}</span>)}</>} />
          </div>
          <details className="mt-3 text-sm">
            <summary className="cursor-pointer text-xs font-semibold text-teal-700 dark:text-teal-300">Als tabel</summary>
            <div className="mt-2 overflow-x-auto">
              <table className="w-full text-xs tabular-nums">
                <thead className="text-slate-500"><tr><th className="py-1 !text-left font-medium">Dag</th><th className="px-2 !text-right font-medium">Gebruikers</th><th className="px-2 !text-right font-medium">Bezoeken</th><th className="px-2 !text-right font-medium">Tijd</th>{soorten.map((s) => <th key={s} className="px-2 !text-right font-medium">{soortNaam(s)}</th>)}<th className="px-2 !text-right font-medium">Weergaven</th><th className="px-2 !text-right font-medium">Antwoorden</th></tr></thead>
                <tbody>{[...a.perDag].reverse().map((d) => (
                  <tr key={d.dag} className="border-t border-slate-100 dark:border-slate-800">
                    <td className="py-1">{dagNaam(d.dag, true)}</td><td className="px-2 text-right">{d.gebruikers}</td><td className="px-2 text-right">{d.bezoeken}</td><td className="px-2 text-right">{duur(d.seconden)}</td>
                    {soorten.map((s) => <td key={s} className="px-2 text-right">{d.perCat[s] ? duur(d.perCat[s]) : ""}</td>)}<td className="px-2 text-right">{d.weergaven}</td><td className="px-2 text-right">{d.antwoorden}</td>
                  </tr>))}</tbody>
              </table>
            </div>
          </details>
        </Kaart>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        <Kaart titel="Wat doen gebruikers?" uitleg="Tijd per soort activiteit, met paginaweergaven en hoeveel gebruikers het deden.">
          <Verdeling perCat={a.perCat} hoogte="h-3" />
          <div className="mt-4">
            <Balken rijen={soorten.map((s) => ({
              sleutel: s, label: <SoortLabel s={s} />, waarde: a.perCat[s], kleur: KLEUR[s].bg,
              tekst: <>{duur(a.perCat[s])} <span className="text-slate-400">· {pct(a.perCat[s], totCat)}</span></>,
              sub: s === "onbekend" ? "Tijd van vóór de bezoekmeting (alleen minuten per dag)." : `${getal(a.weergavenCat[s])} weergaven · ${mensen(a.gebruikersPerCat[s as Categorie] ?? 0)}`,
            }))} />
          </div>
        </Kaart>
        <Kaart titel="Wanneer wordt er gestudeerd?" uitleg="Actieve tijd per weekdag en uur (donkerder = meer).">
          <Uurkaart uren={a.uren} />
        </Kaart>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Kaart titel="Meest gebruikte vakken" className="lg:col-span-2">
          <Balken rijen={a.vakken.filter((v) => v.seconden > 0 || v.antwoorden > 0).slice(0, 10).map((v) => ({
            sleutel: v.vak, label: v.naam, waarde: v.seconden, tekst: duur(v.seconden),
            sub: `${mensen(v.gebruikers)} · ${getal(v.weergaven)} weergaven · ${getal(v.antwoorden)} antwoorden${v.beoordeeld ? ` (${pct(v.juist, v.beoordeeld)} juist)` : ""}`,
          }))} />
        </Kaart>
        <div className="space-y-5">
          <Kaart titel="Hoe lang duurt een bezoek?">
            <Balken rijen={DUUR_KLASSEN.map((kl, i) => ({ sleutel: kl.naam, label: kl.naam, waarde: a.duur[i], tekst: `${a.duur[i]} · ${pct(a.duur[i], k.bezoeken)}` }))} />
          </Kaart>
          <Kaart titel="Toestel" uitleg="Actieve tijd (alleen gemeten bezoeken weten het toestel).">
            <Balken rijen={[
              { sleutel: "computer", label: "Computer", waarde: a.apparaat.computer, tekst: duur(a.apparaat.computer) },
              { sleutel: "gsm", label: "Gsm of tablet", waarde: a.apparaat.gsm, tekst: duur(a.apparaat.gsm) },
              { sleutel: "onbekend", label: "Onbekend", waarde: a.apparaat.onbekend, tekst: duur(a.apparaat.onbekend), kleur: "bg-slate-300 dark:bg-slate-600" },
            ]} />
          </Kaart>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Kaart titel="Meest bekeken pagina's">
          <Balken rijen={a.paginas.slice(0, 10).map((p) => ({ sleutel: p.sleutel, label: <SoortLabelTekst p={p} />, waarde: p.weergaven, kleur: KLEUR[p.categorie].bg, tekst: `${getal(p.weergaven)} ×`, sub: `${duur(p.seconden)} · ${mensen(p.gebruikers)}` }))} />
        </Kaart>
        <Kaart titel="Meest actieve gebruikers">
          <Balken rijen={a.gebruikers.filter((g) => g.seconden > 0).slice(0, 10).map((g) => ({
            sleutel: g.uid, label: g.naam || g.email || "Zonder naam", waarde: g.seconden, tekst: duur(g.seconden),
            sub: `${g.bezoeken} bezoeken · gemiddeld ${duur(g.gemBezoek)} · vooral ${soortNaam(g.favCat).toLowerCase()}${g.favVak ? ` in ${vakNaam(g.favVak)}` : ""}`,
            onClick: () => kiesGebruiker(g.uid),
          }))} />
        </Kaart>
      </div>
      {k.geschat > 0 && <p className="text-xs text-slate-500">{duur(k.geschat)} van de tijd is geschat: bezoeken van vóór de bezoekmeting (20 december 2026) komen uit de beantwoorde vragen of de oude minutenteller.</p>}
    </div>
  );
}

function SoortLabelTekst({ p }: { p: PaginaRij }) {
  return <span className="inline-flex min-w-0 items-center gap-1.5"><span className={`h-2 w-2 shrink-0 rounded-sm ${KLEUR[p.categorie].dot}`} /><span className="truncate">{p.label}</span></span>;
}

// ---------- Bezoeken ----------
function Bezoeken({ a, kiesGebruiker, eenGebruiker }: { a: Analyse; kiesGebruiker: (uid: string) => void; eenGebruiker: boolean }) {
  const [aantal, setAantal] = useState(50);
  const [open, setOpen] = useState<string | null>(null);
  const [soort, setSoort] = useState<Soort | "alle">("alle");
  const lijst = a.bezoeken.filter((b) => soort === "alle" || b.hoofd === soort);
  const perDag = new Map<string, BezoekRij[]>();
  for (const b of lijst.slice(0, aantal)) { const d = new Date(b.start).toDateString(); if (!perDag.has(d)) perDag.set(d, []); perDag.get(d)!.push(b); }
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Chip actief={soort === "alle"} onClick={() => setSoort("alle")}>Alle ({a.bezoeken.length})</Chip>
        {actieveSoorten(a).map((s) => <Chip key={s} actief={soort === s} onClick={() => setSoort(s)}><SoortLabel s={s} /></Chip>)}
      </div>
      {!lijst.length && <p className="text-slate-500">Geen bezoeken in deze periode.</p>}
      {[...perDag].map(([d, rijen]) => (
        <section key={d} className="card !p-0">
          <h2 className="flex items-baseline justify-between border-b border-slate-100 px-4 py-2.5 text-sm font-semibold dark:border-slate-800">
            {new Date(rijen[0].start).toLocaleDateString("nl-BE", { weekday: "long", day: "numeric", month: "long" })}
            <span className="font-normal text-slate-500">{rijen.length} bezoeken · {duur(rijen.reduce((s, b) => s + b.seconden, 0))}</span>
          </h2>
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {rijen.map((b) => {
              const isOpen = open === b.id;
              const weergaven = b.paginas.reduce((s, p) => s + p.weergaven, 0);
              const perCat: Partial<Record<Soort, number>> = {};
              for (const p of b.paginas) { const c = beschrijfPagina(p.sleutel).categorie; perCat[c] = (perCat[c] ?? 0) + p.seconden; }
              if (b.bron === "oud") perCat.onbekend = b.seconden;
              return (
                <li key={b.id}>
                  <button type="button" className="grid w-full grid-cols-[4.5rem_1fr_auto] items-center gap-3 px-4 py-2.5 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-800/40 sm:grid-cols-[6.5rem_minmax(0,12rem)_1fr_auto]" onClick={() => setOpen(isOpen ? null : b.id)} aria-expanded={isOpen}>
                    <span className="tabular-nums text-slate-600 dark:text-slate-300">{b.bron === "oud" ? "–" : <>{tijdstip(b.start)}<span className="hidden sm:inline">–{tijdstip(b.eind)}</span></>}</span>
                    <span className="min-w-0">
                      {!eenGebruiker && <span className="block truncate font-medium">{b.naam || "Zonder naam"}</span>}
                      <span className="block truncate text-xs text-slate-500">{b.bron === "gemeten" ? (b.apparaat === "gsm" ? "gsm" : "computer") : b.bron === "antwoorden" ? "geschat uit antwoorden" : "oude minutenteller"}{b.antwoorden ? ` · ${b.antwoorden} antwoorden` : ""}{b.beoordeeld ? ` (${pct(b.juist, b.beoordeeld)} juist)` : ""}</span>
                    </span>
                    <span className="hidden min-w-0 sm:block"><Verdeling perCat={perCat} /><span className="mt-1 block truncate text-xs text-slate-500">{b.hoofd !== "onbekend" ? `vooral ${soortNaam(b.hoofd).toLowerCase()}` : ""}{weergaven ? ` · ${weergaven} pagina's` : ""}</span></span>
                    <span className="flex items-center gap-1 whitespace-nowrap text-right font-semibold tabular-nums">{duur(b.seconden)}<Icoon naam={isOpen ? "ChevronUp" : "ChevronDown"} size={14} /></span>
                  </button>
                  {isOpen && (
                    <div className="space-y-3 bg-slate-50 px-4 py-3 text-sm dark:bg-slate-900/60">
                      <p className="text-xs text-slate-500">
                        {datumTijd(b.start)}{b.bron !== "oud" && ` tot ${tijdstip(b.eind)}`} · actief {duur(b.seconden)}{b.bron !== "oud" && b.eind > b.start ? ` van ${duur((b.eind - b.start) / 1000)} open` : ""}
                        {!eenGebruiker && <> · <button className="font-semibold text-teal-700 hover:underline dark:text-teal-300" onClick={() => kiesGebruiker(b.uid)}>alle gegevens van {b.naam || "deze gebruiker"}</button></>}
                      </p>
                      {b.paginas.length > 0 ? (
                        <Balken rijen={[...b.paginas].sort((x, y) => y.seconden - x.seconden || y.weergaven - x.weergaven).map((p) => {
                          const info = beschrijfPagina(p.sleutel);
                          return { sleutel: p.sleutel, label: <span className="inline-flex min-w-0 items-center gap-1.5"><span className={`h-2 w-2 shrink-0 rounded-sm ${KLEUR[info.categorie].dot}`} /><span className="truncate">{info.label}</span></span>, waarde: p.seconden, kleur: KLEUR[info.categorie].bg, tekst: <>{duur(p.seconden)} <span className="text-slate-400">· {p.weergaven}×</span></> };
                        })} />
                      ) : <p className="text-xs text-slate-500">Van dit bezoek zijn alleen de minuten bekend.</p>}
                      {Object.keys(b.perVak).length > 0 && <p className="text-xs text-slate-500">Antwoorden: {Object.entries(b.perVak).map(([v, [n, j, o]]) => `${vakNaam(v)} ${n}${o ? ` (${pct(j, o)} juist)` : ""}`).join(" · ")}</p>}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      {lijst.length > aantal && <div className="text-center"><button className="btn" onClick={() => setAantal(aantal + 100)}>Meer bezoeken tonen ({lijst.length - aantal} over)</button></div>}
    </div>
  );
}

// ---------- Pagina's ----------
type PaginaSort = "label" | "weergaven" | "seconden" | "gem" | "gebruikers";
function Paginas({ a }: { a: Analyse }) {
  const [sort, setSort] = useState<{ k: PaginaSort; op: boolean }>({ k: "weergaven", op: false });
  const [zoek, setZoek] = useState("");
  const [cat, setCat] = useState<Categorie | "alle">("alle");
  const [vak, setVak] = useState("alle");
  const waarde = (p: PaginaRij) => (sort.k === "gem" ? (p.weergaven ? p.seconden / p.weergaven : 0) : sort.k === "label" ? 0 : p[sort.k]);
  const rijen = a.paginas
    .filter((p) => (cat === "alle" || p.categorie === cat) && (vak === "alle" || p.vakNaam === vak) && (!zoek || p.label.toLowerCase().includes(zoek.toLowerCase())))
    .sort((x, y) => (sort.k === "label" ? x.label.localeCompare(y.label) : waarde(x) - waarde(y)) * (sort.op ? 1 : -1));
  const totW = a.paginas.reduce((s, p) => s + p.weergaven, 0);
  const vakken = [...new Set(a.paginas.map((p) => p.vakNaam))].sort();
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        {CATEGORIEEN.map((c) => (
          <button key={c.id} type="button" onClick={() => setCat(cat === c.id ? "alle" : c.id)} className={`card !p-3.5 text-left transition ${cat === c.id ? "ring-2 ring-teal-500" : "hover:bg-slate-50 dark:hover:bg-slate-800/40"}`}>
            <p className="text-xs font-medium text-slate-500"><SoortLabel s={c.id} /></p>
            <p className="mt-1 text-xl font-bold tabular-nums">{getal(a.weergavenCat[c.id])}</p>
            <p className="text-xs text-slate-500">weergaven · {duur(a.perCat[c.id])}</p>
            <p className="text-xs text-slate-500">{mensen(a.gebruikersPerCat[c.id] ?? 0)}</p>
          </button>
        ))}
      </div>
      <Kaart titel="Per vak">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-xs text-slate-500"><tr className="border-b border-slate-200 dark:border-slate-800"><th className="py-2 !text-left font-medium">Vak</th><th className="px-2 !text-right font-medium">Gebruikers</th><th className="px-2 !text-right font-medium">Weergaven</th><th className="px-2 !text-right font-medium">Tijd</th><th className="px-2 !text-right font-medium">Antwoorden</th><th className="px-2 !text-right font-medium">Juist</th></tr></thead>
            <tbody>{a.vakken.map((v) => (
              <tr key={v.vak} className="border-b border-slate-100 last:border-0 dark:border-slate-800/60">
                <td className="py-1.5"><button className="hover:underline" onClick={() => setVak(vak === v.naam ? "alle" : v.naam)}>{v.naam}</button></td>
                <td className="px-2 text-right tabular-nums">{v.gebruikers}</td><td className="px-2 text-right tabular-nums">{getal(v.weergaven)}</td><td className="whitespace-nowrap px-2 text-right tabular-nums">{duur(v.seconden)}</td>
                <td className="px-2 text-right tabular-nums">{getal(v.antwoorden)}</td><td className="px-2 text-right tabular-nums">{pct(v.juist, v.beoordeeld)}</td>
              </tr>))}</tbody>
          </table>
        </div>
      </Kaart>
      <section className="card !p-0">
        <div className="flex flex-wrap items-center gap-2 p-4 pb-2">
          <h2 className="mr-auto font-semibold">Alle pagina's <span className="text-sm font-normal text-slate-500">({rijen.length})</span></h2>
          <select className="input !w-auto !py-1.5 text-sm" value={vak} onChange={(e) => setVak(e.target.value)} aria-label="Vak"><option value="alle">Alle vakken</option>{vakken.map((v) => <option key={v}>{v}</option>)}</select>
          <input className="input !w-48 !py-1.5 text-sm" placeholder="Zoek een pagina" value={zoek} onChange={(e) => setZoek(e.target.value)} />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-xs text-slate-500">
              <tr className="border-b border-slate-200 dark:border-slate-800">
                <Kop k="label" sort={sort} setSort={setSort} rechts={false}>Pagina</Kop>
                <th className="px-2 py-2 !text-left font-medium">Soort</th>
                <Kop k="weergaven" sort={sort} setSort={setSort}>Weergaven</Kop>
                <th className="px-2 py-2 !text-right font-medium">Aandeel</th>
                <Kop k="seconden" sort={sort} setSort={setSort}>Tijd</Kop>
                <Kop k="gem" sort={sort} setSort={setSort}>Per weergave</Kop>
                <Kop k="gebruikers" sort={sort} setSort={setSort}>Gebruikers</Kop>
              </tr>
            </thead>
            <tbody>{rijen.map((p) => (
              <tr key={p.sleutel} className="border-b border-slate-100 last:border-0 dark:border-slate-800/60">
                <td className="max-w-[18rem] px-2 py-1.5 pl-4"><p className="truncate">{p.label}</p><p className="truncate text-xs text-slate-400">{p.sleutel}</p></td>
                <td className="whitespace-nowrap px-2 text-xs"><SoortLabel s={p.categorie} /></td>
                <td className="px-2 text-right tabular-nums">{getal(p.weergaven)}</td>
                <td className="px-2 text-right tabular-nums text-slate-500">{pct(p.weergaven, totW)}</td>
                <td className="whitespace-nowrap px-2 text-right tabular-nums">{duur(p.seconden)}</td>
                <td className="whitespace-nowrap px-2 text-right tabular-nums">{p.weergaven ? duur(p.seconden / p.weergaven) : "–"}</td>
                <td className="px-2 pr-4 text-right tabular-nums">{p.gebruikers}</td>
              </tr>))}</tbody>
          </table>
        </div>
        <p className="px-4 py-3 text-xs text-slate-500">Weergaven en tijd per pagina worden gemeten sinds 20 december 2026. Een geschat bezoek (uit antwoorden) telt als één weergave van de oefenpagina van het vak.</p>
      </section>
    </div>
  );
}

// ---------- Gebruikers ----------
type GebSort = "naam" | "bezoeken" | "seconden" | "gemBezoek" | "langste" | "dagen" | "laatst" | "antwoorden" | "juist";
function Gebruikers({ a, kiesGebruiker, alleGroepen }: { a: Analyse; kiesGebruiker: (uid: string) => void; alleGroepen: boolean }) {
  const [sort, setSort] = useState<{ k: GebSort; op: boolean }>({ k: "seconden", op: false });
  const [zoek, setZoek] = useState("");
  const w = (g: GebruikerRij) => (sort.k === "juist" ? (g.beoordeeld ? g.juist / g.beoordeeld : -1) : sort.k === "laatst" ? g.laatst ?? 0 : sort.k === "naam" ? 0 : g[sort.k]);
  const rijen = a.gebruikers
    .filter((g) => !zoek || `${g.naam} ${g.email}`.toLowerCase().includes(zoek.toLowerCase()))
    .sort((x, y) => (sort.k === "naam" ? x.naam.localeCompare(y.naam) : w(x) - w(y)) * (sort.op ? 1 : -1));
  return (
    <section className="card !p-0">
      <div className="flex flex-wrap items-center gap-2 p-4 pb-2">
        <h2 className="mr-auto font-semibold">Per gebruiker <span className="text-sm font-normal text-slate-500">({a.kpi.actief} actief van {a.gebruikers.length})</span></h2>
        <input className="input !w-56 !py-1.5 text-sm" placeholder="Zoek op naam of e-mail" value={zoek} onChange={(e) => setZoek(e.target.value)} />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-xs text-slate-500">
            <tr className="border-b border-slate-200 dark:border-slate-800">
              <Kop k="naam" sort={sort} setSort={setSort} rechts={false}>Naam</Kop>
              <th className="px-2 py-2 !text-left font-medium">Wat doet hij/zij?</th>
              <Kop k="bezoeken" sort={sort} setSort={setSort}>Bezoeken</Kop>
              <Kop k="seconden" sort={sort} setSort={setSort}>Tijd</Kop>
              <Kop k="gemBezoek" sort={sort} setSort={setSort}>Per bezoek</Kop>
              <Kop k="langste" sort={sort} setSort={setSort}>Langste</Kop>
              <Kop k="dagen" sort={sort} setSort={setSort}>Dagen</Kop>
              <Kop k="antwoorden" sort={sort} setSort={setSort}>Antwoorden</Kop>
              <Kop k="juist" sort={sort} setSort={setSort}>Juist</Kop>
              <Kop k="laatst" sort={sort} setSort={setSort}>Laatst</Kop>
              <th className="px-2 py-2" />
            </tr>
          </thead>
          <tbody>
            {rijen.map((g) => (
              <tr key={g.uid} className="border-b border-slate-100 last:border-0 dark:border-slate-800/60">
                <td className="max-w-[13rem] px-2 py-2 pl-4">
                  <button className="block max-w-full truncate text-left font-medium hover:underline" onClick={() => kiesGebruiker(g.uid)}>{g.naam || "Zonder naam"}</button>
                  <p className="truncate text-xs text-slate-500">{alleGroepen ? groepNaam(g.groep) : g.email}</p>
                </td>
                <td className="w-40 min-w-[9rem] px-2"><Verdeling perCat={g.perCat} /><p className="mt-1 truncate text-xs text-slate-500">{g.bezoeken ? `${soortNaam(g.favCat)}${g.favVak ? ` · ${vakNaam(g.favVak)}` : ""}` : "–"}</p></td>
                <td className="px-2 text-right tabular-nums">{g.bezoeken}</td>
                <td className="whitespace-nowrap px-2 text-right font-medium tabular-nums">{duur(g.seconden)}</td>
                <td className="whitespace-nowrap px-2 text-right tabular-nums">{g.bezoeken ? duur(g.gemBezoek) : "–"}</td>
                <td className="whitespace-nowrap px-2 text-right tabular-nums">{g.bezoeken ? duur(g.langste) : "–"}</td>
                <td className="px-2 text-right tabular-nums">{g.dagen}</td>
                <td className="px-2 text-right tabular-nums">{getal(g.antwoorden)}</td>
                <td className="px-2 text-right tabular-nums">{pct(g.juist, g.beoordeeld)}</td>
                <td className="whitespace-nowrap px-2 text-right text-slate-600 dark:text-slate-300">{g.laatst ? dagNaam(dagVan(g.laatst)) : "nooit"}</td>
                <td className="px-2 pr-4 text-right"><button className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline dark:text-teal-300" onClick={() => startBekijken(g.uid, g.naam || g.email)} title="Voortgang bekijken zoals deze gebruiker ze ziet"><Icoon naam="Eye" size={14} />Voortgang</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="px-4 py-3 text-xs text-slate-500">Klik op een naam voor alle grafieken en bezoeken van die gebruiker. "Juist" = aandeel volledig juiste antwoorden (half juist telt niet).</p>
    </section>
  );
}

// ---------- Pagina ----------
export default function Statistieken() {
  const [data, setData] = useState<GebruikerData[] | null>(null);
  const [fout, setFout] = useState("");
  const [zoekParams, setZoekParams] = useSearchParams();
  const tab = (TABS.find((t) => t.id === zoekParams.get("tab"))?.id ?? "overzicht") as Tab;
  const periode = Number(zoekParams.get("dagen")) || 30;
  const groep = zoekParams.get("groep") ?? "alle";
  const uid = zoekParams.get("wie") ?? "";
  const zet = (k: string, v: string | null) => setZoekParams((p) => { const n = new URLSearchParams(p); if (v === null || v === "") n.delete(k); else n.set(k, v); return n; }, { replace: true });
  const groepVanData = (g: GebruikerData) => groepVan({ opleiding: g.opleiding ?? "", jaar: g.jaar ?? "" });
  const laad = () => { setFout(""); setData(null); alleGebruiksgegevens().then(setData).catch((e) => setFout(e instanceof Error ? e.message : String(e))); };
  useEffect(laad, []);
  const a = useMemo(() => (data ? analyseer(data, { dagen: laatsteDagen(periode), groep, uid: uid || undefined }) : null), [data, periode, groep, uid]);
  const groepOpties = [...new Set([...GROEPEN_GEBRUIKERS.map((g) => g.id), ...(data ?? []).map(groepVanData), GEEN])].sort((x, y) => groepVolgorde(x) - groepVolgorde(y));
  const tel = (id: string) => (data ?? []).filter((g) => groepVanData(g) === id).length;
  const kandidaten = (data ?? []).filter((g) => groep === "alle" || groepVanData(g) === groep).sort((x, y) => (x.naam || x.email).localeCompare(y.naam || y.email));
  const gekozen = uid ? data?.find((g) => g.uid === uid) : undefined;
  const rij = uid ? a?.gebruikers.find((g) => g.uid === uid) : undefined;
  const kiesGebruiker = (id: string) => setZoekParams((p) => { const n = new URLSearchParams(p); n.set("wie", id); n.set("tab", "overzicht"); return n; });

  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl space-y-5 p-4 pb-16 md:py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="kicker">Beheer</p>
          <h1 className="mt-0.5 text-2xl font-bold sm:text-[1.7rem]">Dashboard</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-500">Wie de site gebruikt, wanneer, hoe lang elk bezoek duurt, welke pagina's bekeken worden en wat gebruikers doen: lezen, video's, oefenen of examens.</p>
        </div>
        <div className="flex gap-2">
          <button className="btn" onClick={laad}>Vernieuwen</button>
          <Link to="/beheer" className="btn btn-primary">Gebruikers beheren</Link>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select className="input !w-auto" value={groep} onChange={(e) => { zet("groep", e.target.value === "alle" ? null : e.target.value); zet("wie", null); }} aria-label="Groep">
          <option value="alle">Alle groepen{data ? ` (${data.length})` : ""}</option>
          {groepOpties.map((id) => <option key={id} value={id}>{groepNaam(id)}{data ? ` (${tel(id)})` : ""}</option>)}
        </select>
        <select className="input !w-auto max-w-[16rem]" value={uid} onChange={(e) => zet("wie", e.target.value)} aria-label="Gebruiker">
          <option value="">Alle gebruikers</option>
          {kandidaten.map((g) => <option key={g.uid} value={g.uid}>{g.naam || g.email || "Zonder naam"}</option>)}
        </select>
        <div className="flex flex-wrap gap-1.5">
          {PERIODES.map((p) => <Chip key={p.d} actief={periode === p.d} onClick={() => zet("dagen", String(p.d))}>{p.naam}</Chip>)}
        </div>
      </div>

      <nav className="flex gap-1 overflow-x-auto overflow-y-hidden border-b border-slate-200 dark:border-slate-800" aria-label="Onderdelen">
        {TABS.map((t) => (
          <button key={t.id} onClick={() => zet("tab", t.id === "overzicht" ? null : t.id)} aria-current={tab === t.id ? "page" : undefined}
            className={`-mb-px whitespace-nowrap border-b-2 px-3.5 py-2 text-sm font-semibold transition ${tab === t.id ? "border-teal-600 text-teal-700 dark:text-teal-300" : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"}`}>
            {t.naam}
          </button>
        ))}
      </nav>

      {gekozen && (
        <section className="card flex flex-wrap items-center gap-x-6 gap-y-2">
          <div className="mr-auto min-w-0">
            <p className="truncate text-lg font-semibold">{gekozen.naam || "Zonder naam"}</p>
            <p className="truncate text-sm text-slate-500">{gekozen.email} · {groepNaam(groepVanData(gekozen))}</p>
            {rij && <p className="text-xs text-slate-500">Eerste bezoek {rij.eerst ? datumTijd(rij.eerst) : "–"} · laatst actief {rij.laatst ? datumTijd(rij.laatst) : "–"}</p>}
          </div>
          <button className="btn" onClick={() => startBekijken(gekozen.uid, gekozen.naam || gekozen.email)}><Icoon naam="Eye" size={16} />Voortgang bekijken</button>
          <button className="btn" onClick={() => zet("wie", null)}><Icoon naam="X" size={16} />Alle gebruikers</button>
        </section>
      )}

      {fout && <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-900/30 dark:text-rose-200" role="alert">{fout}</p>}
      {!a && !fout && <p className="text-slate-500">Gegevens van alle gebruikers ophalen…</p>}
      {a && tab === "overzicht" && <Overzicht a={a} dagen={periode} kiesGebruiker={kiesGebruiker} />}
      {a && tab === "bezoeken" && <Bezoeken a={a} kiesGebruiker={kiesGebruiker} eenGebruiker={!!uid} />}
      {a && tab === "paginas" && <Paginas a={a} />}
      {a && tab === "gebruikers" && <Gebruikers a={a} kiesGebruiker={kiesGebruiker} alleGroepen={groep === "alle"} />}

      {a && (
        <details className="text-xs text-slate-500">
          <summary className="cursor-pointer font-semibold">Hoe wordt er gemeten?</summary>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Een <b>bezoek</b> begint als iemand de site opent en eindigt na 10 minuten zonder activiteit.</li>
            <li><b>Actieve tijd</b> telt per 15 seconden, alleen als de pagina zichtbaar is en iemand onlangs iets deed (muis, toetsen, scrollen, aanraken): binnen 2 minuten bij oefenen, 4 minuten bij lezen, 10 minuten op een pagina met een video, en zolang de focus in een video of pdf staat. Een tabblad dat openstaat terwijl iemand iets anders doet, telt dus niet.</li>
            <li>Een <b>paginaweergave</b> = iemand opent een pagina; pagina's zijn gegroepeerd zoals in de zijbalk (alle secties van Lezen samen).</li>
            <li>Gemeten sinds 20 december 2026 (gebruikers met een oudere versie van de site open krijgen de meting na het herladen). Daarvoor: <b>geschat</b> uit de tijdstippen van beantwoorde vragen (pauzes tot 10 min tellen mee) of uit de oude minutenteller (alleen minuten per dag, soort "Onbekend").</li>
            <li>Gegevens komen pas door als het toestel van de gebruiker gesynchroniseerd heeft (meestal binnen een minuut, offline later).</li>
          </ul>
        </details>
      )}
    </main>
  );
}
