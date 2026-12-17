import { PaginaTitel } from "../components/Pagina";
import { useRef, useState } from "react";
import { useApp } from "../state";
import { exportVoortgang, importVoortgang, db } from "../lib/db";
import { claudeBeschikbaar } from "../lib/claude";
import { AccountKaart } from "../components/Account";
import { OpleidingSchakelaar } from "../components/Opleiding";

export default function InstellingenPage() {
  const { inst, setInst, ctx } = useApp();
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState("");
  const exporteer = async () => {
    const blob = new Blob([await exportVoortgang()], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `anatomie-voortgang-${new Date().toISOString().slice(0, 10)}.json`; a.click();
  };
  const importeer = async (f: File) => { try { await importVoortgang(await f.text()); setMsg("Voortgang geïmporteerd. Herlaad de pagina."); setTimeout(() => location.reload(), 800); } catch (e: any) { setMsg("Import mislukt: " + e.message); } };
  const veld = (label: string, el: React.ReactNode, hint?: string) => <label className="block space-y-1"><span className="text-sm font-medium">{label}</span>{el}{hint && <span className="block text-xs text-slate-500">{hint}</span>}</label>;
  return (
    <div className="space-y-5">
      <PaginaTitel>Instellingen</PaginaTitel>
      <AccountKaart />
      <section className="card space-y-2" aria-label="Opleiding">
        <h2 className="font-semibold">Opleiding</h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">Bepaalt welke vakken je ziet op Mijn vakken, in de zijbalk en bij zoeken. Je voortgang in de andere opleiding blijft bewaard.</p>
        <OpleidingSchakelaar />
      </section>
      <div className="grid gap-4 sm:grid-cols-2">
        {veld("Nieuwe kaarten per dag", <input type="number" min={0} max={200} className="input" value={inst.nieuwPerDag} onChange={(e) => setInst({ nieuwPerDag: Number(e.target.value) || 0 })} />)}
        {veld("Maximum kaarten per sessie", <input type="number" min={10} max={500} className="input" value={inst.maxPerSessie} onChange={(e) => setInst({ maxPerSessie: Number(e.target.value) || 100 })} />)}
        {veld("Extra zwakke-puntkaarten", <input type="number" min={0} max={50} className="input" value={inst.extraZwak} onChange={(e) => setInst({ extraZwak: Number(e.target.value) || 0 })} />)}
        {veld("Examendatum", <input type="date" className="input" value={inst.examendatum} onChange={(e) => setInst({ examendatum: e.target.value })} />, "Standaard januari 2027.")}
        {veld("Startdatum planning", <input type="date" className="input" value={inst.startdatum} onChange={(e) => setInst({ startdatum: e.target.value })} />)}
        {veld("Gewenste retentie (FSRS)", <input type="number" step="0.01" min={0.7} max={0.97} className="input" value={inst.retentie} onChange={(e) => setInst({ retentie: Number(e.target.value) || 0.9 })} />, "0,90 = standaard. Hoger = vaker herhalen.")}
        {veld("Thema", <select className="input" value={inst.thema} onChange={(e) => setInst({ thema: e.target.value as any })}><option value="auto">Automatisch</option><option value="licht">Licht</option><option value="donker">Donker</option></select>)}
      </div>
      <label className="flex items-center gap-2"><input type="checkbox" checked={inst.typVoorkeur} onChange={(e) => setInst({ typVoorkeur: e.target.checked })} />Vraag benamingen te typen zodra een kaart rijper is (anders blijft het meerkeuze)</label>
      <label className="flex items-center gap-2"><input type="checkbox" checked={inst.claudeBeoordeling} onChange={async (e) => { if (e.target.checked && !(await claudeBeschikbaar())) { setMsg("Claude-beoordeling vraagt `npm run dev` en een ANTHROPIC_API_KEY in .env.local."); return; } setInst({ claudeBeoordeling: e.target.checked }); }} />Open antwoorden laten beoordelen door Claude (enkel in dev-server, sleutel in .env.local)</label>
      <fieldset className="space-y-1"><legend className="text-sm font-medium">Hoofdstukken in de dagelijkse sessie</legend>
        <div className="flex flex-wrap gap-2">{ctx.hoofdstukken.map((h) => { const aan = !inst.hoofdstukken || inst.hoofdstukken.includes(h.hoofdstuk); return <label key={h.hoofdstuk} className="flex items-center gap-1 text-sm"><input type="checkbox" checked={aan} onChange={() => { const alle = ctx.hoofdstukken.map((x) => x.hoofdstuk); const huidig = inst.hoofdstukken ?? alle; const n = aan ? huidig.filter((x) => x !== h.hoofdstuk) : [...huidig, h.hoofdstuk]; setInst({ hoofdstukken: n.length === alle.length ? null : n }); }} />{h.hoofdstuk}</label>; })}</div></fieldset>
      <section className="card space-y-2"><h2 className="font-semibold">Back-up van je voortgang</h2>
        <div className="flex flex-wrap gap-2"><button className="btn" onClick={exporteer}>Exporteer (JSON)</button><button className="btn" onClick={() => fileRef.current?.click()}>Importeer…</button>
          <button className="btn !text-rose-600" onClick={async () => { if (confirm("ALLE voortgang wissen? Dit kan niet ongedaan gemaakt worden.")) { await Promise.all([db.kaarten.clear(), db.logs.clear(), db.examens.clear()]); setMsg("Voortgang gewist."); } }}>Voortgang wissen</button></div>
        <input ref={fileRef} type="file" accept="application/json" hidden onChange={(e) => e.target.files?.[0] && importeer(e.target.files[0])} />
        <p className="text-xs text-slate-500">Zonder account staat alles alleen in deze browser (IndexedDB): maak dan regelmatig een back-up. Ben je ingelogd, dan wordt "Voortgang wissen" ook op je andere toestellen uitgevoerd.</p></section>
      {msg && <p className="rounded bg-slate-200 p-2 text-sm dark:bg-slate-700">{msg}</p>}
    </div>
  );
}
