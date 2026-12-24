import { PaginaTitel } from "../components/Pagina";
// Alle video's van één vak als afspeellijst: speler links, de lijst van het hoofdstuk rechts.
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Icoon from "../components/Icoon";
import { embedUrl, tijd, youtubeUrl, type VideoVerwijzing } from "../components/VideoUitleg";
import { BRONNEN, laadSamenvatting, type Ruw } from "../lib/zoek";
import { videosVoorHoofdstuk, videosVoorSectie } from "../vakken/videos";

/** Eén fragment van een video: het stuk dat bij een sectie hoort. */
type Deel = { sleutel: string; video: VideoVerwijzing; sectie: { id: string; titel: string } };
/** Eén video in de lijst van een hoofdstuk, met al zijn fragmenten (meestal één). */
type Item = { sleutel: string; delen: Deel[]; hoofdstuk: string; /** Eigen samenvatting van het hele hoofdstuk: het label. */ heel?: string };

const sleutelVan = (v: VideoVerwijzing) => `${v.id}@${v.start ?? 0}`;
const duur = (v: VideoVerwijzing) => (v.start !== undefined && v.einde ? tijd(v.einde - v.start) : v.start ? `vanaf ${tijd(v.start)}` : v.duur ? tijd(v.duur) : "hele video");
const stuk = (v: VideoVerwijzing) => (v.start !== undefined && v.einde ? `${tijd(v.start)} – ${tijd(v.einde)}` : v.start ? `vanaf ${tijd(v.start)}` : "hele video");
const miniatuur = (v: VideoVerwijzing) => `https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`;

/** Welke video's je al opende: per toestel bewaard. */
function useBekeken(): [Set<string>, (sleutel: string, aan: boolean) => void] {
  const [bekeken, setBekeken] = useState<Set<string>>(() => {
    try { return new Set(JSON.parse(localStorage.getItem("videos:bekeken") ?? "[]") as string[]); } catch { return new Set(); }
  });
  const zet = (sleutel: string, aan: boolean) => setBekeken((oud) => {
    const n = new Set(oud);
    if (aan) n.add(sleutel); else n.delete(sleutel);
    localStorage.setItem("videos:bekeken", JSON.stringify([...n]));
    return n;
  });
  return [bekeken, zet];
}

/**
 * Speler voor de eigen samenvattingen: meteen de YouTube-speler, zonder autoplay. YouTube telt een weergave via een andere site
 * alleen als de kijker op de afspeelknop van YouTube zelf klikt, niet als de site de video start.
 * Een klik in de speler geeft het iframe de focus: zo weten we dat de video geopend is.
 */
function EigenSpeler({ video, opStart }: { video: VideoVerwijzing; opStart: () => void }) {
  const ref = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const kijk = () => window.setTimeout(() => { if (ref.current && document.activeElement === ref.current) opStart(); }, 0);
    window.addEventListener("blur", kijk);
    return () => window.removeEventListener("blur", kijk);
  }, [opStart]);
  return (
    <iframe ref={ref} className="h-full w-full" src={embedUrl(video)} title={`${video.titel} (${video.kanaal})`}
      allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
  );
}

export default function VideosPage({ vak }: { vak: string }) {
  const [bron, setBron] = useState<{ vak: string; basis: string; data: Ruw | null } | null>(null);
  useEffect(() => { let weg = false; void laadSamenvatting(vak).then((data) => { if (!weg) setBron({ vak, basis: BRONNEN.find((b) => b.vak === vak)?.basis ?? "", data }); }); return () => { weg = true; }; }, [vak]);
  const hoofdstukken = useMemo(() => {
    if (!bron?.data || bron.vak !== vak) return [];
    return bron.data.hoofdstukken
      .map((h) => {
        // dezelfde video komt vaak bij meerdere secties terug: in de lijst één keer per hoofdstuk,
        // met de fragmenten (start-eind per sectie) eronder
        const perVideo = new Map<string, Item>();
        for (const s of h.secties) for (const v of videosVoorSectie(s.id)) {
          let it = perVideo.get(v.id);
          if (!it) perVideo.set(v.id, (it = { sleutel: `${h.id}|${v.id}`, delen: [], hoofdstuk: h.id }));
          const sleutel = sleutelVan(v);
          if (it.delen.some((d) => d.sleutel === sleutel)) continue;
          it.delen.push({ sleutel, video: v, sectie: { id: s.id, titel: s.titel } });
        }
        // samenvattingen van het hele hoofdstuk eerst; "sectie" is dan het hoofdstuk zelf (link naar de eerste sectie)
        const heel: Item[] = videosVoorHoofdstuk(vak, h.id).map((v, i, delen) => ({
          sleutel: `${h.id}|${v.id}`, hoofdstuk: h.id,
          heel: delen.length > 1 ? `Samenvatting van het hele hoofdstuk, deel ${i + 1} van ${delen.length}` : "Samenvatting van het hele hoofdstuk in 1 video",
          delen: [{ sleutel: sleutelVan(v), video: v, sectie: { id: h.secties[0].id, titel: h.titel } }],
        }));
        const items = [...heel, ...perVideo.values()];
        for (const it of items) it.delen.sort((a, b) => (a.video.start ?? 0) - (b.video.start ?? 0));
        return { id: h.id, titel: h.titel, items };
      })
      .filter((h) => h.items.length > 0);
  }, [bron, vak]);
  const [tab, setTab] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [huidig, setHuidig] = useState<string | null>(null);
  const [huidigDeel, setHuidigDeel] = useState<string | null>(null);
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [speelt, setSpeelt] = useState(false);
  const [bekeken, zetBekeken] = useBekeken();
  useEffect(() => { setTab(null); setHuidig(null); setSpeelt(false); setQ(""); setOpen(new Set()); }, [vak]);

  if (!bron || bron.vak !== vak) return <p className="text-slate-500">Laden…</p>;
  if (!bron.data) return null;
  const alle = hoofdstukken.flatMap((h) => h.items);
  const actief = hoofdstukken.find((h) => h.id === tab) ?? hoofdstukken[0];
  const zoek = q.trim().toLowerCase();
  const lijst = zoek
    ? alle.filter((x) => x.delen.some((d) => `${d.video.titel} ${d.sectie.titel} ${d.video.kanaal} ${d.video.dekt ?? ""} ${x.heel ?? ""}`.toLowerCase().includes(zoek)))
    : actief?.items ?? [];
  const groep = lijst.find((x) => x.sleutel === huidig) ?? alle.find((x) => x.sleutel === huidig) ?? lijst[0];
  const deel = groep ? groep.delen.find((d) => d.sleutel === huidigDeel) ?? groep.delen[0] : undefined;
  const item = groep && deel ? { ...deel, groep } : undefined;
  // vorige/volgende loopt over alle fragmenten in de lijst
  const stappen = lijst.flatMap((x) => x.delen.map((d) => ({ x, d })));
  const plaats = item ? stappen.findIndex((s) => s.x.sleutel === item.groep.sleutel && s.d.sleutel === item.sleutel) : -1;
  const volgende = plaats >= 0 ? stappen[plaats + 1] : undefined;
  const klaar = (x: Item) => x.delen.every((d) => bekeken.has(d.sleutel));
  const videoIds = (xs: Item[], alleen?: (x: Item) => boolean) => new Set(xs.filter((x) => !alleen || alleen(x)).map((x) => x.delen[0].video.id)).size;
  const aantalBekeken = videoIds(alle, klaar);
  const uniek = videoIds(alle);

  const speel = (x: Item, d: Deel = x.delen.find((y) => !bekeken.has(y.sleutel)) ?? x.delen[0]) => {
    setHuidig(x.sleutel); setHuidigDeel(d.sleutel); setSpeelt(!x.heel);
    if (!x.heel) zetBekeken(d.sleutel, true); // een eigen video start pas na een klik in de speler (EigenSpeler)
    if (x.delen.length > 1) setOpen((o) => new Set(o).add(x.sleutel));
  };
  const wissel = (sleutel: string) => setOpen((o) => { const n = new Set(o); if (!n.delete(sleutel)) n.add(sleutel); return n; });

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <PaginaTitel>Video's</PaginaTitel>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
            <b className="font-semibold text-slate-900 dark:text-white">{uniek}</b> video's · <b className="font-semibold text-slate-900 dark:text-white">{aantalBekeken}</b> bekeken
          </span>
          <label className="relative block">
            <Icoon naam="Search" size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className="input !w-56 !pl-9 text-sm" type="search" placeholder="Zoek een video…" aria-label="Zoek een video" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
        </div>
      </header>

      {hoofdstukken.length === 0 ? (
        <p className="card text-sm text-slate-500">Voor dit vak zijn er nog geen video's gekoppeld.</p>
      ) : (
        <>
          {!zoek && (
            <div className="tabs" role="tablist" aria-label="Hoofdstukken">
              {hoofdstukken.map((h) => (
                <button key={h.id} role="tab" aria-selected={h.id === actief.id} className="tab" title={h.titel} onClick={() => { setTab(h.id); setHuidig(null); setSpeelt(false); }}>
                  {h.titel.length > 34 ? `${h.titel.slice(0, 32)}…` : h.titel} <span className="text-slate-400">({h.items.length})</span>
                </button>
              ))}
            </div>
          )}

          <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
            {/* speler */}
            <div className="min-w-0 space-y-3">
              {item ? (
                <>
                  <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-lg">
                    {item.groep.heel ? (
                      <EigenSpeler key={item.groep.sleutel} video={item.video} opStart={() => zetBekeken(item.sleutel, true)} />
                    ) : speelt ? (
                      <iframe key={item.sleutel} className="h-full w-full" src={`${embedUrl(item.video)}&autoplay=1`} title={`${item.video.titel} (${item.video.kanaal})`}
                        allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
                    ) : (
                      <button type="button" className="group absolute inset-0 cursor-pointer" onClick={() => speel(item.groep, item)} aria-label={`Speel af: ${item.video.titel}`}>
                        <img src={`https://i.ytimg.com/vi/${item.video.id}/hqdefault.jpg`} alt="" className="h-full w-full object-cover opacity-80 transition group-hover:opacity-100" />
                        <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/30" aria-hidden />
                        <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-slate-900 shadow-xl transition group-hover:scale-110"><Icoon naam="CirclePlay" size={34} /></span>
                        <span className="absolute inset-x-4 bottom-3 text-left text-sm font-semibold text-white">{item.video.titel}</span>
                      </button>
                    )}
                  </div>
                  <div>
                    {item.groep.heel && <p className="mb-1"><span className="chip">{item.groep.heel}</span></p>}
                    <h2 className="text-lg font-bold leading-snug">{item.video.titel}</h2>
                    <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{item.video.kanaal} · {item.groep.delen.length > 1 ? `deel ${item.groep.delen.indexOf(deel!) + 1} van ${item.groep.delen.length} · ${stuk(item.video)}` : `${duur(item.video)}${item.video.start ? ` · start bij ${tijd(item.video.start)}` : ""}`} · hoort bij <Link className="font-medium text-teal-700 hover:underline dark:text-teal-300" to={`${bron.basis}/lezen/${item.sectie.id}`}>{item.sectie.titel}</Link></p>
                  </div>
                  {(item.video.opmerking || item.video.dekt || item.video.mist) && (
                    <div className="space-y-1.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm dark:border-amber-500/30 dark:bg-amber-500/10">
                      {item.video.opmerking && <p>{item.video.opmerking}</p>}
                      {item.video.dekt && <p><b className="font-semibold">Behandelt:</b> {item.video.dekt}</p>}
                      {item.video.mist && <p><b className="font-semibold text-amber-800 dark:text-amber-300">Ontbreekt:</b> {item.video.mist}</p>}
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2">
                    <button className="btn" disabled={plaats <= 0} onClick={() => speel(stappen[plaats - 1].x, stappen[plaats - 1].d)}>Vorige</button>
                    <button className="btn btn-primary" disabled={!volgende} onClick={() => volgende && speel(volgende.x, volgende.d)}>{volgende && volgende.x.sleutel === item.groep.sleutel ? "Volgend deel" : "Volgende video"}<Icoon naam="ArrowRight" size={16} /></button>
                    <Link className="btn" to={`${bron.basis}/lezen/${item.sectie.id}`}><Icoon naam="BookOpen" size={16} />{item.groep.heel ? "Lees het hoofdstuk" : "Lees de sectie"}</Link>
                    <button className="btn" onClick={() => zetBekeken(item.sleutel, !bekeken.has(item.sleutel))}><Icoon naam="Check" size={16} className={bekeken.has(item.sleutel) ? "text-emerald-600" : "text-slate-400"} />{bekeken.has(item.sleutel) ? "Bekeken" : "Markeer als bekeken"}</button>
                    <a className="btn" href={youtubeUrl(item.video)} target="_blank" rel="noreferrer">Open op YouTube</a>
                  </div>
                </>
              ) : (
                <p className="card text-sm text-slate-500">Geen video gevonden voor "{q}".</p>
              )}
            </div>

            {/* afspeellijst */}
            <aside className="card !p-0 lg:sticky lg:top-20" aria-label="Afspeellijst">
              <div className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">
                <h2 className="text-sm font-bold">{zoek ? "Zoekresultaten" : "Video's in dit hoofdstuk"}</h2>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">{zoek ? `${lijst.length} gevonden` : `${actief.titel} · ${lijst.filter(klaar).length}/${lijst.length} bekeken`}</p>
              </div>
              <ol className="max-h-[32rem] overflow-y-auto p-2">
                {lijst.map((x, i) => {
                  const nu = item?.groep.sleutel === x.sleutel;
                  const v = x.delen[0].video;
                  const meer = x.delen.length > 1;
                  const uit = open.has(x.sleutel);
                  const gedaan = x.delen.filter((d) => bekeken.has(d.sleutel)).length;
                  return (
                    <li key={x.sleutel}>
                      <button type="button" onClick={() => speel(x)} aria-current={nu ? "true" : undefined}
                        className={`flex w-full cursor-pointer gap-3 rounded-xl p-2 text-left transition ${nu ? "bg-teal-50 dark:bg-teal-500/15" : "hover:bg-slate-100 dark:hover:bg-slate-800"}`}>
                        <span className="relative h-[3.6rem] w-24 shrink-0 overflow-hidden rounded-lg bg-slate-200 dark:bg-slate-800">
                          <img src={miniatuur(v)} alt="" loading="lazy" className="h-full w-full object-cover" />
                          {nu && <span className="absolute inset-0 flex items-center justify-center bg-black/45 text-white"><Icoon naam="CirclePlay" size={22} /></span>}
                          <span className="absolute bottom-0.5 right-0.5 rounded bg-black/75 px-1 text-[10px] font-medium text-white">{i + 1}</span>
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className={`line-clamp-2 text-[13px] font-semibold leading-snug ${nu ? "text-teal-800 dark:text-teal-200" : ""}`}>{v.titel}</span>
                          <span className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                            <span>{meer ? `${x.delen.length} delen` : duur(v)}</span>
                            {nu && speelt ? <span className="font-semibold text-teal-700 dark:text-teal-300">· Speelt nu</span> : klaar(x) ? <span className="inline-flex items-center gap-0.5 font-semibold text-emerald-600 dark:text-emerald-400">· <Icoon naam="Check" size={12} />Bekeken</span> : meer && gedaan > 0 ? <span>· {gedaan}/{x.delen.length} bekeken</span> : null}
                          </span>
                          {x.heel
                            ? <span className="mt-1 block text-[11px] font-semibold leading-snug text-teal-700 dark:text-teal-300">{x.heel}</span>
                            : !meer && <span className="block truncate text-[11px] text-slate-400">{x.delen[0].sectie.titel}</span>}
                        </span>
                      </button>
                      {meer && (
                        <>
                          <button type="button" onClick={() => wissel(x.sleutel)} aria-expanded={uit}
                            className="ml-2 flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-teal-700 hover:bg-slate-100 dark:text-teal-300 dark:hover:bg-slate-800">
                            <Icoon naam="ChevronRight" size={14} className={`transition-transform ${uit ? "rotate-90" : ""}`} />
                            Welke delen moet je kijken?
                          </button>
                          {uit && (
                            <ol className="mb-2 ml-4 space-y-0.5 border-l-2 border-slate-200 pl-2 dark:border-slate-800">
                              {x.delen.map((d) => {
                                const actief = nu && item?.sleutel === d.sleutel;
                                return (
                                  <li key={d.sleutel}>
                                    <button type="button" onClick={() => speel(x, d)} aria-current={actief ? "true" : undefined}
                                      className={`block w-full cursor-pointer rounded-lg px-2 py-1.5 text-left transition ${actief ? "bg-teal-50 dark:bg-teal-500/15" : "hover:bg-slate-100 dark:hover:bg-slate-800"}`}>
                                      <span className="flex items-center gap-1.5 text-[11px] font-semibold tabular-nums text-teal-700 dark:text-teal-300">
                                        {stuk(d.video)}
                                        {bekeken.has(d.sleutel) && <Icoon naam="Check" size={12} className="text-emerald-600 dark:text-emerald-400" />}
                                      </span>
                                      <span className="block text-[12px] font-medium leading-snug">{d.sectie.titel}</span>
                                      {d.video.dekt && <span className="mt-0.5 line-clamp-3 block text-[11px] leading-snug text-slate-500 dark:text-slate-400">{d.video.dekt}</span>}
                                    </button>
                                  </li>
                                );
                              })}
                            </ol>
                          )}
                        </>
                      )}
                    </li>
                  );
                })}
              </ol>
            </aside>
          </div>
          <p className="text-xs text-slate-500">Je hebt internet nodig. De video's komen van YouTube, starten bij het juiste onderwerp en passen mogelijk niet in alles met de cursus overeen: de samenvatting blijft leidend.</p>
        </>
      )}
    </div>
  );
}
