// "Oud examen analyse": hoeveel van elk examen al eerder gevraagd werd (letterlijk of als hetzelfde concept),
// berekend uit studentenreconstructies. Opmaak en grafieken volgen het oorspronkelijke recyclage-dashboard
// (stijl in oud-examen-analyse.css). Data: src/data/oud-examen-analyse.json (alleen tellingen en conceptlabels,
// geen vraagteksten of figuren uit de reconstructies).
import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import alleData from "../data/oud-examen-analyse.json";
import { useOpleiding } from "../components/Opleiding";
import "./oud-examen-analyse.css";

type Kern = (typeof alleData.kerncijfers)[number];
type ExamenRij = (typeof alleData.examens)[number];
type MatrixRij = (typeof alleData.matrix)[number];

const C0 = "var(--rx-c0)";
const C1 = "var(--rx-c1)";
const MUTED = "var(--cds-chart-muted)";

/** "2023-2024 (2e zit)" -> ["23-24", "2e"]; de eerste zit krijgt geen toevoeging. */
function kort(examen: string): [string, string] {
  const m = /^(\d{2})(\d{2})-(\d{2})(\d{2}) \((.*)\)$/.exec(examen);
  if (!m) return [examen, ""];
  const zit = m[5] === "1e zit" ? "" : m[5].length > 6 ? m[5].slice(0, 3) : m[5];
  return [`${m[2]}-${m[4]}`, zit];
}

/** Geschatte tekstbreedte in px voor SVG-tekst (geen DOM-meting nodig). */
const tekstBreedte = (s: string, size: number) => s.length * size * 0.56;

function useBreedte<T extends HTMLElement>(): [React.RefObject<T | null>, number] {
  const ref = useRef<T>(null);
  const [w, setW] = useState(600);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const meet = () => setW(el.clientWidth || 600);
    meet();
    const ro = new ResizeObserver(meet);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w];
}

type Tip = { x: number; y: number; kop: string; regels: [string | null, string, string | number][] };

function Tooltip({ tip }: { tip: Tip | null }) {
  if (!tip) return null;
  return (
    <div className="rx-tip" style={{ left: tip.x, top: tip.y }}>
      <div className="rx-tip-h">{tip.kop}</div>
      {tip.regels.map(([kleur, label, waarde]) => (
        <div key={label}>{kleur && <i className="rx-sw" style={{ background: kleur }} />}{label}: {waarde}</div>
      ))}
    </div>
  );
}

function tipPositie(ev: React.MouseEvent, el: HTMLElement): { x: number; y: number } {
  const box = el.getBoundingClientRect();
  let x = ev.clientX - box.left + el.scrollLeft + 12;
  if (x > el.scrollLeft + el.clientWidth - 170) x = Math.max(el.scrollLeft, ev.clientX - box.left + el.scrollLeft - 182);
  return { x, y: ev.clientY - box.top + 12 };
}

function Staafgrafiek({ rows }: { rows: ExamenRij[] }) {
  const [ref, W] = useBreedte<HTMLDivElement>();
  const [tip, setTip] = useState<Tip | null>(null);
  const breedte = Math.max(280, W);
  const H = 270;
  const m = { t: 10, r: 6, b: 40, l: tekstBreedte("100%", 11) + 8 };
  const stap = (breedte - m.r - m.l) / rows.length;
  const binnen = stap * 0.75 / (1 + 0.1 * 0); // paddingInner 0.25
  const bw = Math.max(2, binnen);
  const x0 = (i: number) => m.l + stap * i + (stap - bw) / 2;
  const y = (v: number) => H - m.b - ((H - m.b - m.t) * v) / 100;
  const ticks = [0, 25, 50, 75, 100];
  const reeksen = [["letterlijk", "Letterlijk", C0], ["conceptueel", "Zelfde concept", C1], ["nieuw", "Nieuw", MUTED]] as const;
  const labStap = Math.max(1, Math.ceil((tekstBreedte("00-00", 11) + 6) / stap));
  return (
    <div className="rx-chart" ref={ref} onMouseLeave={() => setTip(null)}>
      <svg width="100%" viewBox={`0 0 ${breedte} ${H}`} role="img" aria-label="Recyclage per examen">
        {ticks.map((v) => <line key={v} x1={m.l} x2={breedte - m.r} y1={y(v)} y2={y(v)} stroke="var(--cds-chart-grid)" strokeWidth={1} />)}
        {ticks.map((v) => <text key={v} x={m.l - 6} y={y(v)} dy="0.32em" textAnchor="end" fill="var(--color-fg-muted)" fontSize={11}>{v}%</text>)}
        {rows.map((r, i) => {
          if (r.basis || !r.n) return <line key={r.examen} x1={x0(i)} x2={x0(i) + bw} y1={y(0)} y2={y(0)} stroke="var(--cds-chart-axis)" strokeWidth={2} />;
          let acc = 0;
          return (
            <g key={r.examen}>
              {reeksen.map(([k, , kleur]) => {
                const v = (100 * r[k]) / r.n;
                const top = y(acc + v);
                const h = Math.max(0, y(acc) - top);
                acc += v;
                return v > 0 ? <rect key={k} x={x0(i)} width={bw} y={top} height={h} fill={kleur} rx={Math.min(2, bw / 4)} /> : null;
              })}
            </g>
          );
        })}
        <line x1={m.l} x2={breedte - m.r} y1={y(0)} y2={y(0)} stroke="var(--cds-chart-axis)" />
        {rows.map((r, i) => {
          if ((rows.length - 1 - i) % labStap !== 0) return null;
          const [jr, zit] = kort(r.examen);
          const cx = x0(i) + bw / 2;
          return (
            <g key={r.examen}>
              <text x={cx} y={H - m.b + 14} textAnchor="middle" fill="var(--color-fg-muted)" fontSize={11}>{jr}</text>
              {zit && <text x={cx} y={H - m.b + 27} textAnchor="middle" fill="var(--color-fg-muted)" fontSize={10}>{zit}</text>}
            </g>
          );
        })}
        {rows.map((r, i) => (
          <rect key={r.examen} x={x0(i) - (stap - bw) / 2} width={stap} y={m.t} height={H - m.b - m.t} fill="transparent"
            onMouseMove={(ev) => {
              const pos = tipPositie(ev, ref.current as HTMLElement);
              if (r.basis) { setTip({ ...pos, kop: r.examen, regels: [[null, "Vragen", r.n], [null, "Vertrekpunt", "geen oudere examens"]] }); return; }
              const p = (k: "letterlijk" | "conceptueel" | "nieuw") => `${r[k]} (${Math.round((100 * r[k]) / r.n)}%)`;
              setTip({ ...pos, kop: `${r.examen} · ${r.n} vragen`, regels: reeksen.map(([k, label, kleur]) => [kleur, label, p(k)]) });
            }}
            onMouseLeave={() => setTip(null)} />
        ))}
      </svg>
      <Tooltip tip={tip} />
    </div>
  );
}

function Heatmap({ rows }: { rows: MatrixRij[] }) {
  const [ref, W] = useBreedte<HTMLDivElement>();
  const [tip, setTip] = useState<Tip | null>(null);
  if (!rows.length) return <div className="rx-heat" />;
  const volgorde = new Map(rows.map((r) => [r.examen, `${r.jaar}|${r.zit}`]));
  const examens = [...new Set(rows.map((r) => r.examen))].sort((a, b) => (volgorde.get(a)! < volgorde.get(b)! ? -1 : 1));
  const tot = new Map<string, number>();
  rows.forEach((r) => tot.set(r.partim, (tot.get(r.partim) ?? 0) + r.n));
  const partims = [...tot.keys()].sort((a, b) => tot.get(b)! - tot.get(a)!);
  const lw = Math.max(...partims.map((p) => tekstBreedte(p, 11))) + 10;
  const cw = Math.max(26, (W - lw - 6) / examens.length);
  const ch = 24, top = 34;
  const breedte = Math.ceil(lw + cw * examens.length + 6);
  const H = top + ch * partims.length + 4;
  const past = breedte <= W;
  return (
    <div className="rx-heat" ref={ref} onMouseLeave={() => setTip(null)}>
      <svg width={past ? "100%" : breedte} viewBox={`0 0 ${breedte} ${H}`} role="img" aria-label="Recyclage per partim per examen">
        {examens.map((e, i) => {
          const [jr, zit] = kort(e);
          const cx = lw + cw * i + cw / 2;
          return (
            <g key={e}>
              <text x={cx} y={14} textAnchor="middle" fontSize={11} fill="var(--color-fg-muted)">{jr}</text>
              {zit && <text x={cx} y={27} textAnchor="middle" fontSize={10} fill="var(--color-fg-muted)">{zit}</text>}
            </g>
          );
        })}
        {partims.map((p, j) => <text key={p} x={0} y={top + ch * j + ch / 2} dy="0.32em" fontSize={11} fill="var(--color-fg)">{p}</text>)}
        {rows.map((r) => {
          const i = examens.indexOf(r.examen), j = partims.indexOf(r.partim);
          const gx = lw + cw * i, gy = top + ch * j;
          return (
            <g key={r.partim + r.examen}>
              <rect x={gx + 1} y={gy + 1} width={cw - 2} height={ch - 2} rx={2}
                style={{ fill: `color-mix(in srgb, ${C0} ${r.totaal_pct}%, var(--color-panel))` }}
                onMouseMove={(ev) => setTip({ ...tipPositie(ev, ref.current as HTMLElement), kop: `${r.partim} · ${r.examen}`, regels: [[null, "Vragen", r.n], [C0, "Letterlijk", r.letterlijk], [C1, "Zelfde concept", r.conceptueel], [null, "Totaal", `${r.totaal_pct}%`]] })}
                onMouseLeave={() => setTip(null)} />
              {cw >= 26 && <text x={gx + cw / 2} y={gy + ch / 2} dy="0.32em" textAnchor="middle" fontSize={10} pointerEvents="none" fill={r.totaal_pct >= 60 ? "var(--color-bg)" : "var(--color-fg)"}>{r.totaal_pct}</text>}
            </g>
          );
        })}
      </svg>
      <Tooltip tip={tip} />
    </div>
  );
}


type Niveau = { q?: string[]; vak: string; niveau: "A" | "B" | "C" | "D"; partim: string; concept: string; jaren: number; jaren_lijst?: string; laatst?: string; vragen?: string; n_vragen: number; letterlijk: number; theorie?: string; status?: string };

type Vr = { f?: string[]; e: string; n: number | string; v: string; o?: string; a?: string };
const BRON_ROUTE: Record<string, string> = {
  "Samenvatting Anatomie I": "/anatomie", "Samenvatting Histologie": "/histo", "Samenvatting Biochemie en moleculaire biologie": "/bio",
  "Samenvatting Celbiologie": "/cel", "Samenvatting Psychologie voor artsen": "/psy", "Samenvatting Biostatistiek": "/biostat",
  "Samenvatting MFP ademhalingsstelsel": "/adem", "Samenvatting MFP nier en urinewegen": "/nefro", "Samenvatting MFP bloedsomloop": "/bloed",
  "Samenvatting Epidemiologie": "/epi", "Samenvatting Oncologie": "/onco",
  "Samenvatting Morfologie der tanden": "/morf", "Samenvatting Ontleedkunde (tandheelkunde)": "/thk-ontleed",
  "Samenvatting Preventieve mondzorg": "/pmz", "Samenvatting Biostatistiek (tandheelkunde)": "/thk/biostat",
  "Samenvatting Biologie (tandheelkunde)": "/thk-bio", "Samenvatting Chemie": "/chem", "Samenvatting Biofysica": "/biofys",
};
const BRON_SPLIT = new RegExp(`(?=${Object.keys(BRON_ROUTE).map((b) => b.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`);
type Ref = { tekst: string; route?: string; kennen?: string };
/** Splitst het veld "theorie" in verwijzingen; met sectie-id wordt het een link naar die sectie in de samenvatting. */
function parseTheorie(t?: string): Ref[] {
  if (!t) return [];
  return t.split(BRON_SPLIT).filter((d) => d.trim()).map((deel) => {
    const bron = Object.keys(BRON_ROUTE).find((b) => deel.startsWith(b));
    const m = deel.match(/\[([a-z0-9][a-z0-9-]*)\]/i);
    const split = deel.match(/^(.*?\[[^\]]+\])\s*\((.*)\)\s*$/s);
    const tekst = (split ? split[1] : deel).trim();
    const kennen = split?.[2];
    return { tekst, kennen, route: bron && m ? `${BRON_ROUTE[bron]}/lezen/${m[1]}` : undefined };
  });
}
const NIVEAU_SLEUTEL = (r: Niveau) => `oude-examens-studiegids:${r.vak}:${r.partim}:${r.concept}`;
const leesVink = (k: string) => { try { return localStorage.getItem(k) === "1"; } catch { return false; } };
const schrijfVink = (k: string, v: boolean) => { try { if (v) localStorage.setItem(k, "1"); else localStorage.removeItem(k); } catch { /* geen opslag */ } };

/** "Wat moet ik leren?": alle concepten van het vak per niveau, met afvinkvakje (bewaard in deze browser). */
function NiveauBlok({ vak, kern }: { vak: string; kern: Kern }) {
  const [alle, setAlle] = useState<Niveau[] | null>(null);
  useEffect(() => { void import("../data/oud-examen-niveaus.json").then((m) => setAlle(m.default as Niveau[])); }, []);
  const rows = useMemo(() => (alle ?? []).filter((r) => r.vak === vak), [alle, vak]);
  const [filter, setFilter] = useState<string>(kern.n_A > 0 ? "A" : "alles");
  const [, bijwerken] = useState(0);
  const [vr, setVr] = useState<Record<string, Vr> | null>(null);
  const [vrFout, setVrFout] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => { void import("../data/oud-examen-vragen.json").then((m) => setVr((m.default as Record<string, Record<string, Vr>>)[vak] ?? {})).catch(() => setVrFout(true)); }, [vak]);
  const zichtbaar = rows.filter((r) => filter === "alles" || r.niveau === filter);
  const af = zichtbaar.filter((r) => leesVink(NIVEAU_SLEUTEL(r))).length;
  const tel = (f: string) => (f === "alles" ? rows.length : rows.filter((r) => r.niveau === f).length);
  return (
    <div className="rx-card" style={{ marginBottom: "var(--cds-gap-md)" }}>
      <h3>Wat moet ik leren? Niveau A tot D</h3>
      <p className="rx-note">Elk concept uit de oude examens en de lesstof, ingedeeld naar hoe vaak en hoe recent het gevraagd werd. Begin met <b>A</b> (vaak en recent), dan <b>B</b> (regelmatig), dan C (zelden). D staat in de lesstof maar werd nog nooit gevraagd. Vink af wat je kent: dat wordt bewaard in deze browser.</p>
      <div className="rx-tiles">
        <div className="rx-tile"><div className="rx-tile-label">A · vaak en recent</div><div className="rx-big">{kern.n_A}</div></div>
        <div className="rx-tile"><div className="rx-tile-label">B · regelmatig</div><div className="rx-big">{kern.n_B}</div></div>
        <div className="rx-tile"><div className="rx-tile-label">C · zelden</div><div className="rx-big">{kern.n_C}</div></div>
        <div className="rx-tile"><div className="rx-tile-label">D · nooit gevraagd</div><div className="rx-big">{kern.n_D}</div></div>
      </div>
      {alle === null ? <p className="rx-note">Laden…</p> : (
        <>
          <div className="rx-filter">
            {["A", "B", "C", "D", "alles"].map((f) => (
              <button key={f} type="button" aria-pressed={f === filter} onClick={() => setFilter(f)}>{f === "alles" ? "Alles" : f} ({tel(f)})</button>
            ))}
            <span className="rx-voortgang">{af} van {zichtbaar.length} afgevinkt</span>
          </div>
          <div className="rx-table-wrap rx-niveau-wrap">
            <table className="rx-table">
              <thead><tr><th>Kan ik</th><th>Niveau</th><th>Concept</th><th className="num">Jaren</th><th className="rx-narrow-hide">Voorbeeldvragen</th><th className="num rx-narrow-hide">Letterlijk</th><th>Waar in de lesstof</th></tr></thead>
              <tbody>
                {zichtbaar.map((r) => {
                  const k = NIVEAU_SLEUTEL(r);
                  const klaar = leesVink(k);
                  return (
                    <Fragment key={r.partim + r.concept}>
                    <tr className={klaar ? "rx-tr-af" : ""}>
                      <td><input type="checkbox" checked={klaar} aria-label={`Ik ken: ${r.concept}`} onChange={(e) => { schrijfVink(k, e.target.checked); bijwerken((n) => n + 1); }} /></td>
                      <td><span className={`rx-niv rx-niv-${r.niveau}`}>{r.niveau}</span></td>
                      <td>
                        {r.q?.length ? (
                          <button type="button" className="rx-link" aria-expanded={open === k} onClick={() => setOpen(open === k ? null : k)}>{open === k ? "▾" : "▸"} {r.concept}</button>
                        ) : r.concept}
                        <div className="rx-klein">{r.partim}{r.q?.length ? ` · klik voor de ${r.q.length} vragen` : ""}</div>{r.status && <div className="rx-klein">{r.status}</div>}
                      </td>
                      <td className="num" title={r.jaren_lijst}>{r.jaren}</td>
                      <td className="rx-klein rx-narrow-hide">{r.vragen || "—"}</td>
                      <td className="num rx-narrow-hide">{r.letterlijk ? `${r.letterlijk}×` : "—"}</td>
                      <td className="rx-klein">{parseTheorie(r.theorie).map((x, i) => (
                        <div key={i} className="rx-ref">{x.route ? <Link to={x.route} className="rx-link">{x.tekst.replace(/^Samenvatting [^,]+, /, "").replace(/\s*\[[^\]]+\]$/, "")}</Link> : x.tekst || "—"}{x.kennen && <div>{x.kennen}</div>}</div>
                      ))}{!r.theorie && "—"}</td>
                    </tr>
                    {open === k && (
                      <tr><td colSpan={7} className="rx-vragen">
                        {vrFout ? "De vragen konden niet geladen worden. Ververs de pagina met Ctrl+F5 (of sluit de app en open ze opnieuw)." : vr === null ? "Laden…" : (r.q ?? []).map((id) => vr[id]).filter(Boolean).map((x, i) => (
                          <div key={i} className="rx-vraag">
                            <div className="rx-klein">{x.e} · vraag {x.n}</div>
                            <div>{x.v}</div>
                            {x.f?.map((f) => <img key={f} src={`${import.meta.env.BASE_URL}figs-oud-examen/${f}`} alt={`Afbeelding bij ${x.e}, vraag ${x.n}`} loading="lazy" className="rx-foto" />)}
                            {x.o && <div className="rx-klein">{x.o}</div>}
                            {x.a && <div className="rx-klein"><b>Antwoord (volgens de reconstructie, kan onzeker zijn):</b> {x.a}</div>}
                          </div>
                        ))}
                      </td></tr>
                    )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

function Bar({ lett, conc }: { lett: number; conc: number }) {
  return <span className="rx-bar"><span style={{ width: `${lett}%`, background: C0 }} /><span style={{ width: `${conc}%`, background: C1 }} /></span>;
}

const Wel = ({ children }: { children: ReactNode }) => <>{children}</>;

function VakSectie({ id }: { id: string }) {
  const vak = alleData.vakken.find((v) => v.id === id)!;
  const k = alleData.kerncijfers.find((x) => x.vak === id) as Kern;
  const examens = alleData.examens.filter((e) => e.vak === id);
  const partims = alleData.partims.filter((p) => p.vak === id).sort((a, b) => b.totaal_pct - a.totaal_pct);
  const matrix = alleData.matrix.filter((m) => m.vak === id);
  const concepten = alleData.concepten.filter((c) => c.vak === id);
  return (
    <section>
      <p className="rx-vaknaam">{vak.naam}</p>
      <p className="rx-take">In de vijf recentste eerste zittijden ({k.gem5_vanaf} tot en met {k.gem5_tot}) stond <b>{k.gem5_totaal_pct}%</b> van de vragen al in een ouder examen: <b>{k.gem5_lett_pct}%</b> letterlijk en <b>{k.gem5_conc_pct}%</b> als hetzelfde concept in een andere vraag.</p>
      {vak.nota && <p className="rx-note">{vak.nota}</p>}
      <div className="rx-tiles">
        <div className="rx-tile"><div className="rx-tile-label">Recyclage, laatste 5 examens</div><div className="rx-big">{k.gem5_totaal_pct}%</div></div>
        <div className="rx-tile"><div className="rx-tile-label">Waarvan letterlijk</div><div className="rx-big">{k.gem5_lett_pct}%</div></div>
        <div className="rx-tile"><div className="rx-tile-label">Waarvan zelfde concept</div><div className="rx-big">{k.gem5_conc_pct}%</div></div>
        <div className="rx-tile"><div className="rx-tile-label">Recyclage in het recentste examen</div><div className="rx-big">{k.recentst_totaal_pct}%</div></div>
      </div>
      <NiveauBlok vak={id} kern={k} />
      <div className="rx-grid">
        <div className="rx-card">
          <h3>Per examen</h3>
          <p className="rx-note">Aandeel van de vragen dat al in een ouder examen stond. Het oudste examen is het vertrekpunt en krijgt geen score. Beweeg over een balk voor de aantallen.</p>
          <div className="rx-legend"><span><i className="rx-sw rx-sw-l" />Letterlijk</span><span><i className="rx-sw rx-sw-c" />Zelfde concept</span><span><i className="rx-sw rx-sw-n" />Nieuw</span></div>
          <Staafgrafiek rows={examens} />
        </div>
        <div className="rx-card">
          <h3>Per partim</h3>
          <p className="rx-note">Samen over de vijf recentste eerste zittijden, in procent van de vragen van dat partim.</p>
          <div className="rx-table-wrap">
            <table className="rx-table">
              <thead><tr><th>Partim</th><th className="num rx-narrow-hide">Vragen</th><th className="num">Letterlijk %</th><th className="num">Concept %</th><th className="num rx-narrow-hide">Nieuw %</th><th className="num">Totaal %</th></tr></thead>
              <tbody>
                {partims.map((p) => (
                  <tr key={p.partim}>
                    <td>{p.partim}</td><td className="num rx-narrow-hide">{p.n}</td><td className="num">{p.lett_pct}</td><td className="num">{p.conc_pct}</td><td className="num rx-narrow-hide">{p.nieuw_pct}</td>
                    <td className="num">{p.totaal_pct}<Bar lett={p.lett_pct} conc={p.conc_pct} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <div className="rx-grid">
        <div className="rx-card">
          <h3>Partim per examen</h3>
          <p className="rx-note">Totale recyclage (letterlijk + concept) per partim in de acht recentste examens, eerste zittijd. Hoe donkerder, hoe meer al eerder gevraagd.</p>
          <Heatmap rows={matrix} />
        </div>
        <div className="rx-card">
          <h3>Wat het vaakst terugkomt</h3>
          <p className="rx-note">Concepten die in de meeste examenjaren gevraagd werden.</p>
          <div className="rx-table-wrap">
            <table className="rx-table">
              <thead><tr><th>Concept</th><th className="rx-narrow-hide">Partim</th><th className="num">Jaren</th><th className="num rx-narrow-hide">Laatst</th></tr></thead>
              <tbody>
                {concepten.map((c) => (
                  <tr key={c.partim + c.concept}><td>{c.concept}</td><td className="rx-narrow-hide">{c.partim}</td><td className="num">{c.jaren}</td><td className="num rx-narrow-hide">{c.laatst}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Vakken zonder eigen samenvatting op de site, per opleiding (voor de uitleg onderaan). */
const ZONDER_SAMENVATTING: Record<string, string> = {
  geneeskunde: "Medische praktijkvoering, MFP bloedsomloop, Inleiding tot de anesthesiologie, heelkunde en intensieve geneeskunde, en de twee ziekteleervakken",
  tandheelkunde: "in de 1e bachelor Filosofie, Weefselleer, Biochemie, Cariologie, Embryologie en Topografie, en alle vakken van de 2e en 3e bachelor",
};

export default function OudExamenAnalysePage() {
  // alleen de vakken van je eigen opleiding (geneeskunde of tandheelkunde)
  const opleiding = useOpleiding();
  const data = useMemo(() => {
    const ids = new Set(alleData.vakken.filter((v) => (v.opleiding ?? "geneeskunde") === opleiding).map((v) => v.id));
    const van = <T extends { vak: string }>(l: T[]) => l.filter((x) => ids.has(x.vak));
    return { ...alleData, bron: (alleData.bronnen as Record<string, string>)[opleiding] ?? alleData.bron,
      vakken: alleData.vakken.filter((v) => ids.has(v.id)), kerncijfers: van(alleData.kerncijfers) };
  }, [opleiding]);
  return <AnalyseInhoud key={opleiding} data={data} opleiding={opleiding} />;
}

function AnalyseInhoud({ data, opleiding }: { data: Pick<typeof alleData, "bron" | "vakken" | "kerncijfers">; opleiding: string }) {
  // welke vakken je wil zien, per opleiding bewaard (geneeskunde houdt de oude sleutel)
  const SLEUTEL = opleiding === "geneeskunde" ? "analyse:vakken" : `analyse:vakken:${opleiding}`;
  // ?vak=<id> (bv. vanuit een vak) opent meteen dat tabblad
  const [params] = useSearchParams();
  const gevraagd = params.get("vak");
  const [gekozenId, setGekozen] = useState(gevraagd && data.vakken.some((v) => v.id === gevraagd) ? gevraagd : data.vakken[0].id);
  // welke vakken je op deze pagina wil zien (per toestel bewaard); leeg = alles
  const [toon, setToon] = useState<string[]>(() => { try { const t = JSON.parse(localStorage.getItem(SLEUTEL) ?? "[]"); return Array.isArray(t) ? t.filter((x) => data.vakken.some((v) => v.id === x)) : []; } catch { return []; } });
  const [kiezen, setKiezen] = useState(false);
  const zetToon = (t: string[]) => { const n = t.length === data.vakken.length ? [] : t; setToon(n); try { localStorage.setItem(SLEUTEL, JSON.stringify(n)); } catch { /* geen opslag */ } };
  const zichtbaar = (id: string) => !toon.length || toon.includes(id);
  const vakken = data.vakken.filter((v) => zichtbaar(v.id));
  const gekozen = zichtbaar(gekozenId) ? gekozenId : vakken[0].id;
  const wissel = (id: string) => zetToon(zichtbaar(id) ? (toon.length ? toon : data.vakken.map((v) => v.id)).filter((x) => x !== id) : [...toon, id]);
  const weggelaten = data.vakken.filter((v) => v.weggelaten).map((v) => `${v.naam}: ${v.weggelaten}.`).join(" ");
  const alleGroepen = [...new Set(data.vakken.map((v) => v.groep ?? ""))];
  const groepen = [...new Set(vakken.map((v) => v.groep ?? ""))];
  return (
    <div className="rx-page">
      <h2 className="rx-title">Oud examen analyse</h2>
      <p className="rx-lead">Hoeveel van elk examen al eerder gevraagd werd, volgens de examenreconstructies: letterlijk dezelfde vraag, of hetzelfde concept in een andere vraag. Per vak, per examen en per partim.</p>

      <div className="rx-card rx-kies">
        <div className="rx-kies-kop">
          <p className="rx-note"><b>Vakken op deze pagina:</b> {toon.length ? `${vakken.length} van ${data.vakken.length}` : `alle ${data.vakken.length}`}</p>
          <button type="button" className="rx-tab" aria-expanded={kiezen} onClick={() => setKiezen(!kiezen)}>{kiezen ? "Klaar" : "Vakken kiezen"}</button>
        </div>
        {kiezen && (
          <div className="rx-kies-lijst">
            {alleGroepen.map((g) => (
              <div key={g} className="rx-tabgroep" role="group" aria-label={g || "Vakken"}>
                {g && <span className="rx-groep">{g}</span>}
                {data.vakken.filter((v) => (v.groep ?? "") === g).map((v) => {
                  const aan = zichtbaar(v.id);
                  return <label key={v.id} className="rx-kies-vak"><input type="checkbox" checked={aan} disabled={aan && vakken.length === 1} onChange={() => wissel(v.id)} />{v.naam}</label>;
                })}
              </div>
            ))}
            {toon.length > 0 && <button type="button" className="rx-link" onClick={() => zetToon([])}>Alle vakken tonen</button>}
          </div>
        )}
      </div>

      <div className="rx-card rx-overzicht">
        <h3>Alle vakken naast elkaar</h3>
        <p className="rx-note">Aandeel van de vragen dat al in een ouder examen stond, samen over de vijf recentste eerste zittijden. Klik op een vak voor de details.</p>
        <div className="rx-table-wrap">
          <table className="rx-table">
            <thead><tr><th className="rx-narrow-hide">Jaar</th><th>Vak</th><th className="num">Letterlijk %</th><th className="num">Concept %</th><th className="num">Totaal %</th><th className="num rx-narrow-hide">Recentste examen %</th><th className="num rx-narrow-hide">Examens</th></tr></thead>
            <tbody>
              {data.kerncijfers.filter((r) => vakken.some((v) => v.naam === r.vak_naam || v.id === r.vak)).map((r) => (
                <tr key={r.vak}>
                  <td className="rx-groep rx-narrow-hide">{r.groep}</td>
                  <td><button type="button" className="rx-link" onClick={() => setGekozen(r.vak)}>{r.vak_naam}</button></td>
                  <td className="num">{r.gem5_lett_pct}</td><td className="num">{r.gem5_conc_pct}</td>
                  <td className="num">{r.gem5_totaal_pct}<Bar lett={r.gem5_lett_pct} conc={r.gem5_conc_pct} /></td>
                  <td className="num rx-narrow-hide">{r.recentst_totaal_pct}</td><td className="num rx-narrow-hide">{r.n_examens}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rx-tabs" role="tablist">
        {groepen.map((g) => (
          <div key={g} className="rx-tabgroep" role="group" aria-label={g || "Vakken"}>
            {g && <span className="rx-groep">{g}</span>}
            {vakken.filter((v) => (v.groep ?? "") === g).map((v) => (
              <button key={v.id} className="rx-tab" type="button" role="tab" aria-selected={v.id === gekozen} onClick={() => setGekozen(v.id)}>{v.id === "bcmb" ? "BC&MB" : v.kort}</button>
            ))}
          </div>
        ))}
      </div>

      <Wel><VakSectie key={gekozen} id={gekozen} /></Wel>

      <details className="rx-foot">
        <summary>Hoe is dit berekend?</summary>
        <dl>
          <dt>Bron</dt><dd>{data.bron} Eerste en tweede zittijd tellen als aparte examens.</dd>
          <dt>Letterlijk</dt><dd>Dezelfde vraag stond al in een ouder examen: zelfde vraagstelling en zelfde juiste antwoord, hooguit anders verwoord of met de opties in een andere volgorde.</dd>
          <dt>Zelfde concept</dt><dd>Hetzelfde specifieke feit, mechanisme of dezelfde structuur werd al eerder gevraagd, maar met een andere vraag of andere opties. Wie de oudere vraag goed kent, kan de kern van deze beantwoorden.</dd>
          <dt>Vergelijking</dt><dd>Elk examen wordt vergeleken met alle oudere examens in de reeks. Een tweede zittijd wordt ook met de eerste zittijd van hetzelfde jaar vergeleken.</dd>
          <dt>Niveau A tot D</dt><dd>A: in minstens 2 examenjaren, in minstens de helft van alle jaren en nog in de laatste 3 jaar gevraagd. B: regelmatig (minstens de helft van de jaren, maar niet recent, of in minstens 3 jaren). C: in 1 of 2 jaren. D: staat in je samenvatting maar werd nog nooit gevraagd. Meer dan 5 jaar niet meer gevraagd = één niveau lager. Bij vakken met maar 2 of 3 examenjaren is A ruimer en B leeg. De plaats in de lesstof verwijst naar je eigen samenvatting, en D-concepten zijn een inschatting van wat examenwaardig is. Vakken zonder eigen samenvatting ({ZONDER_SAMENVATTING[opleiding]}) hebben geen D en geen verwijzing naar de lesstof.</dd>
          <dt>Lees letterlijk als ondergrens</dt><dd>Reconstructies verschillen in woordkeuze en zijn vaak onvolledig, dus een vraag die letterlijk terugkwam, valt soms onder "zelfde concept". Het totaal (letterlijk plus concept) is het betrouwbaarste cijfer. De beoordelingen zijn door een taalmodel gedaan en niet allemaal nagekeken.</dd>
          <dt>Weggelaten</dt><dd>{weggelaten} Partims met minder dan drie vragen in de recente examens staan niet in de partimtabel.</dd>
        </dl>
      </details>
    </div>
  );
}
