// Een reeks oude vragen oefenen: meerkeuze en juist/fout om aan te klikken, de rest "toon antwoord" en zelf beoordelen.
// Een vraag met een onzeker antwoord telt niet als juist of fout bij het klikken: dan beoordeel je zelf.
import { useMemo, useState } from "react";
import { SessieKader } from "../../components/Pagina";
import type { Samenvatting } from "../../components/SessieRunner";
import { Chips, Uitleg } from "./Archief";
import { juistFout, juisteOptie } from "./laad";
import type { OudeVraag } from "./types";

type Stand = { juist: number; fout: number };

export default function Oefenreeks({ vragen, onAntwoord, onKlaar }: {
  vragen: OudeVraag[];
  onAntwoord: (id: string, goed: boolean) => void;
  onKlaar: (s: Samenvatting) => void;
}) {
  const [i, setI] = useState(0);
  const [stand, setStand] = useState<Stand>({ juist: 0, fout: 0 });
  const [begin] = useState(() => Date.now());
  const q = vragen[i];
  const volgende = (goed: boolean) => {
    onAntwoord(q.id, goed);
    const s = { juist: stand.juist + (goed ? 1 : 0), fout: stand.fout + (goed ? 0 : 1) };
    setStand(s);
    if (i + 1 >= vragen.length) onKlaar({ totaal: vragen.length, juist: s.juist, fout: s.fout, bijna: 0, nieuw: 0, ms: Date.now() - begin });
    else { setI(i + 1); window.scrollTo(0, 0); }
  };
  return (
    <SessieKader positie={i + 1} totaal={vragen.length} stand={stand}>
      <Vraag key={`${i}-${q.id}`} q={q} onVolgende={volgende} />
    </SessieKader>
  );
}

function Vraag({ q, onVolgende }: { q: OudeVraag; onVolgende: (goed: boolean) => void }) {
  const v = q.versies[0];
  const juistIdx = useMemo(() => (q.type === "mc" && !q.onzeker ? juisteOptie(q.juist, v.opties.length) : null), [q, v]);
  const jf = q.type === "juist-fout" && !q.onzeker && !v.opties.length ? juistFout(q.juist) : null;
  const [gekozen, setGekozen] = useState<number | null>(null);
  const [getoond, setGetoond] = useState(false);
  const klik = juistIdx !== null || jf !== null;
  const opties = juistIdx !== null ? v.opties : jf !== null ? ["Juist", "Fout"] : [];
  const juist = juistIdx ?? (jf === null ? null : jf ? 0 : 1);
  const klaar = klik ? gekozen !== null : getoond;

  return (
    <div className="space-y-4">
      <Chips q={q} />
      <p className="text-xs text-slate-500">{v.bron}{v.onvolledig ? " · onvolledig gereconstrueerd" : ""}</p>
      <p className="whitespace-pre-line text-base font-medium">{v.vraag}</p>
      {klik ? (
        <ol className="space-y-2">
          {opties.map((o, j) => {
            const kleur = gekozen === null ? "" : j === juist ? "!border-emerald-500 !bg-emerald-50 dark:!bg-emerald-950/40" : j === gekozen ? "!border-rose-500 !bg-rose-50 dark:!bg-rose-950/40" : "opacity-60";
            return (
              <li key={j}>
                <button className={`btn w-full !justify-start text-left ${kleur}`} disabled={gekozen !== null} onClick={() => setGekozen(j)}>
                  {juistIdx !== null && <b className="mr-2">{String.fromCharCode(65 + j)}.</b>}{o}
                </button>
              </li>
            );
          })}
        </ol>
      ) : (
        <>
          {v.opties.length > 0 && <ol className="list-[upper-alpha] pl-6">{v.opties.map((o, j) => <li key={j}>{o}</li>)}</ol>}
          {!getoond && <p className="text-sm text-slate-500">Beantwoord de vraag eerst voor jezelf (in je hoofd of op papier).</p>}
          {!getoond && <button className="btn btn-primary" onClick={() => setGetoond(true)}>Toon antwoord</button>}
        </>
      )}
      {klaar && (
        <div className="rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-700">
          <Uitleg q={q} />
        </div>
      )}
      {klaar && (klik ? (
        <button className="btn btn-primary" onClick={() => onVolgende(gekozen === juist)}>Volgende</button>
      ) : (
        <div className="flex flex-wrap gap-2">
          <span className="self-center text-sm text-slate-600 dark:text-slate-400">Wist je het?</span>
          <button className="btn !border-emerald-500" onClick={() => onVolgende(true)}>Ja, gekend</button>
          <button className="btn !border-rose-500" onClick={() => onVolgende(false)}>Nee, nog niet</button>
        </div>
      ))}
    </div>
  );
}
