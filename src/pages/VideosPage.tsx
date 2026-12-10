import { Link } from "react-router-dom";
import VideoUitleg from "../components/VideoUitleg";
import { BRONNEN } from "../lib/zoek";
import { videosVoorSectie } from "../vakken/videos";

/** Alle video's van één vak, ingedeeld per hoofdstuk en sectie. */
export default function VideosPage({ vak }: { vak: string }) {
  const bron = BRONNEN.find((b) => b.vak === vak);
  if (!bron) return null;
  const hoofdstukken = bron.data.hoofdstukken
    .map((h) => ({ ...h, metVideo: h.secties.map((s) => ({ s, videos: videosVoorSectie(s.id) })).filter((x) => x.videos.length > 0) }))
    .filter((h) => h.metVideo.length > 0);
  const totaalSecties = bron.data.hoofdstukken.reduce((n, h) => n + h.secties.length, 0);
  const metVideo = hoofdstukken.reduce((n, h) => n + h.metVideo.length, 0);
  const uniek = new Set(hoofdstukken.flatMap((h) => h.metVideo.flatMap((x) => x.videos.map((v) => v.id)))).size;
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Video's — {bron.naam}</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {uniek} video's bij {metVideo} van de {totaalSecties} secties, per hoofdstuk. Een video start bij het juiste onderwerp; je hebt internet nodig. Dezelfde video's staan ook onderaan de sectie in Lezen.
        </p>
      </div>
      {hoofdstukken.length === 0 && <p className="text-sm text-slate-500">Voor dit vak zijn er nog geen video's gekoppeld.</p>}
      {hoofdstukken.map((h, i) => (
        <details key={h.id} className="card" open={i === 0}>
          <summary className="cursor-pointer font-semibold">
            {h.titel} <span className="text-sm font-normal text-slate-500">· {h.metVideo.length} {h.metVideo.length === 1 ? "sectie" : "secties"} met video</span>
          </summary>
          <ul className="mt-3 space-y-4">
            {h.metVideo.map(({ s, videos }) => (
              <li key={s.id} className="space-y-2">
                <p className="text-sm">
                  <span className="font-medium">{s.titel}</span> ·{" "}
                  <Link className="text-teal-700 underline dark:text-teal-400" to={`${bron.basis}/lezen/${s.id}`}>Lees de sectie →</Link>
                </p>
                <VideoUitleg videos={videos} compact zonderTitel />
              </li>
            ))}
          </ul>
        </details>
      ))}
    </div>
  );
}
