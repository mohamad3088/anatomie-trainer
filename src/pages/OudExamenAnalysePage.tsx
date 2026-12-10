// "Oud examen analyse": hoeveel van elk examen al eerder gevraagd werd (letterlijk of als hetzelfde concept),
// berekend uit studentenreconstructies. Opmaak en grafieken volgen het oorspronkelijke recyclage-dashboard
// (stijl in oud-examen-analyse.css). Data: src/data/oud-examen-analyse.json (alleen tellingen en conceptlabels,
// geen vraagteksten of figuren uit de reconstructies).
import { useEffect, useRef, useState, type ReactNode } from "react";
import data from "../data/oud-examen-analyse.json";
import "./oud-examen-analyse.css";

type Kern = (typeof data.kerncijfers)[number];
type ExamenRij = (typeof data.examens)[number];
type MatrixRij = (typeof data.matrix)[number];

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

function Bar({ lett, conc }: { lett: number; conc: number }) {
  return <span className="rx-bar"><span style={{ width: `${lett}%`, background: C0 }} /><span style={{ width: `${conc}%`, background: C1 }} /></span>;
}

const Wel = ({ children }: { children: ReactNode }) => <>{children}</>;

function VakSectie({ id }: { id: string }) {
  const vak = data.vakken.find((v) => v.id === id)!;
  const k = data.kerncijfers.find((x) => x.vak === id) as Kern;
  const examens = data.examens.filter((e) => e.vak === id);
  const partims = data.partims.filter((p) => p.vak === id).sort((a, b) => b.totaal_pct - a.totaal_pct);
  const matrix = data.matrix.filter((m) => m.vak === id);
  const concepten = data.concepten.filter((c) => c.vak === id);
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

export default function OudExamenAnalysePage() {
  const [gekozen, setGekozen] = useState(data.vakken[0].id);
  const weggelaten = data.vakken.filter((v) => v.weggelaten).map((v) => `${v.naam}: ${v.weggelaten}.`).join(" ");
  return (
    <div className="rx-page">
      <h2 className="rx-title">Oud examen analyse</h2>
      <p className="rx-lead">Hoeveel van elk examen al eerder gevraagd werd, volgens de examenreconstructies: letterlijk dezelfde vraag, of hetzelfde concept in een andere vraag. Per vak, per examen en per partim.</p>

      <div className="rx-card rx-overzicht">
        <h3>Alle vakken naast elkaar</h3>
        <p className="rx-note">Aandeel van de vragen dat al in een ouder examen stond, samen over de vijf recentste eerste zittijden. Klik op een vak voor de details.</p>
        <div className="rx-table-wrap">
          <table className="rx-table">
            <thead><tr><th className="rx-narrow-hide">Jaar</th><th>Vak</th><th className="num">Letterlijk %</th><th className="num">Concept %</th><th className="num">Totaal %</th><th className="num rx-narrow-hide">Recentste examen %</th><th className="num rx-narrow-hide">Examens</th></tr></thead>
            <tbody>
              {data.kerncijfers.map((r) => (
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
        <div className="rx-tabgroep">
          {data.vakken.map((v) => (
            <button key={v.id} className="rx-tab" type="button" role="tab" aria-selected={v.id === gekozen} onClick={() => setGekozen(v.id)}>{v.id === "bcmb" ? "BC&MB" : v.kort}</button>
          ))}
        </div>
      </div>

      <Wel><VakSectie key={gekozen} id={gekozen} /></Wel>

      <details className="rx-foot">
        <summary>Hoe is dit berekend?</summary>
        <dl>
          <dt>Bron</dt><dd>{data.bron} Eerste en tweede zittijd tellen als aparte examens.</dd>
          <dt>Letterlijk</dt><dd>Dezelfde vraag stond al in een ouder examen: zelfde vraagstelling en zelfde juiste antwoord, hooguit anders verwoord of met de opties in een andere volgorde.</dd>
          <dt>Zelfde concept</dt><dd>Hetzelfde specifieke feit, mechanisme of dezelfde structuur werd al eerder gevraagd, maar met een andere vraag of andere opties. Wie de oudere vraag goed kent, kan de kern van deze beantwoorden.</dd>
          <dt>Vergelijking</dt><dd>Elk examen wordt vergeleken met alle oudere examens in de reeks. Een tweede zittijd wordt ook met de eerste zittijd van hetzelfde jaar vergeleken.</dd>
          <dt>Lees letterlijk als ondergrens</dt><dd>Reconstructies verschillen in woordkeuze en zijn vaak onvolledig, dus een vraag die letterlijk terugkwam, valt soms onder "zelfde concept". Het totaal (letterlijk plus concept) is het betrouwbaarste cijfer. De beoordelingen zijn door een taalmodel gedaan en niet allemaal nagekeken.</dd>
          <dt>Weggelaten</dt><dd>{weggelaten} Partims met minder dan drie vragen in de recente examens staan niet in de partimtabel.</dd>
        </dl>
      </details>
    </div>
  );
}
