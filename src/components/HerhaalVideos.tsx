import { Link } from "react-router-dom";
import type { Vraag } from "../lib/questions";
import { videosVoorSectie } from "../vakken/videos";
import VideoUitleg from "./VideoUitleg";

/** Na een examen: per sectie waar je fouten maakte, de link naar de samenvatting en de beschikbare video's. */
export default function HerhaalVideos({ vragen }: { vragen: Vraag[] }) {
  const perSectie = new Map<string, { basis: string; label: string; aantal: number }>();
  for (const v of vragen) {
    if (!v.lees) continue;
    const huidig = perSectie.get(v.lees.sectie);
    if (huidig) huidig.aantal++;
    else perSectie.set(v.lees.sectie, { basis: v.lees.basis ?? "/bio", label: v.hoofdstukLabel ?? v.hoofdstuk, aantal: 1 });
  }
  const lijst = [...perSectie.entries()].sort((a, b) => b[1].aantal - a[1].aantal).slice(0, 12);
  if (lijst.length === 0) return null;
  return (
    <div className="card space-y-3 text-sm">
      <div>
        <h2 className="font-semibold">Herhaal deze onderdelen</h2>
        <p className="text-slate-600 dark:text-slate-400">Secties waar je fouten of blanco's had, het vaakst eerst. Waar een video bestaat staat die erbij.</p>
      </div>
      <ul className="space-y-3">
        {lijst.map(([sectie, info]) => {
          const videos = videosVoorSectie(sectie);
          return (
            <li key={sectie} className="space-y-1">
              <p>
                <span className="font-medium">{info.label}</span> · {info.aantal} {info.aantal === 1 ? "vraag" : "vragen"} ·{" "}
                <Link className="font-medium text-teal-700 underline dark:text-teal-400" to={`${info.basis}/lezen/${sectie}`}>Lees de sectie →</Link>
              </p>
              {videos.length > 0 && <VideoUitleg videos={videos} compact />}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
