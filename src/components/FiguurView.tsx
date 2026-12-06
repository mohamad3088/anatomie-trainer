import { useRef, useState } from "react";
import type { FiguurWeergave } from "../lib/questions";

type Props = {
  figuur: FiguurWeergave;
  onKlik?: (p: { x: number; y: number; ratio: number }) => void;
  klik?: { x: number; y: number } | null;
  toonDoel?: boolean;
  zonderMaskers?: boolean;
  extraMarkers?: { x: number; y: number; label?: string; kleur?: string }[];
  className?: string;
};

export default function FiguurView({ figuur, onKlik, klik, toonDoel, zonderMaskers, extraMarkers, className }: Props) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [ratio, setRatio] = useState(1);
  const handle = (e: React.MouseEvent) => {
    if (!onKlik) return;
    const r = e.currentTarget.getBoundingClientRect();
    onKlik({ x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height, ratio });
  };
  const stip = (x: number, y: number, kleur: string, key: string, label?: string) => (
    <span key={key} className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none" style={{ left: `${x * 100}%`, top: `${y * 100}%` }}>
      <span className={`block h-5 w-5 rounded-full border-2 border-white shadow ${kleur}`} />
      {label && <span className="absolute left-6 top-0 whitespace-nowrap rounded bg-black/75 px-1.5 text-xs text-white">{label}</span>}
    </span>
  );
  return (
    <div className={`relative inline-block max-w-full select-none ${className ?? ""}`} onClick={handle} style={{ cursor: onKlik ? "crosshair" : undefined }}>
      <img ref={imgRef} src={`${import.meta.env.BASE_URL}${figuur.map ?? "figs"}/${figuur.bestand}`} alt={figuur.titel} draggable={false} className="block max-h-[70vh] max-w-full rounded-lg bg-white"
        onLoad={(e) => setRatio(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight)} />
      {!zonderMaskers && figuur.maskers?.map((m, i) => (
        <span key={i} className="absolute bg-slate-200 dark:bg-slate-300" style={{ left: `${m.x * 100}%`, top: `${m.y * 100}%`, width: `${m.w * 100}%`, height: `${m.h * 100}%` }} />
      ))}
      {figuur.markers?.map((m, i) => (
        <span key={`n${i}`} className="pointer-events-none absolute flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-rose-600 text-xs font-bold text-white shadow" style={{ left: `${m.x * 100}%`, top: `${m.y * 100}%` }}>{m.label}</span>
      ))}
      {figuur.marker && stip(figuur.marker.x, figuur.marker.y, "bg-rose-600 animate-pulse", "marker")}
      {toonDoel && figuur.doel && stip(figuur.doel.x, figuur.doel.y, "bg-emerald-500", "doel")}
      {klik && stip(klik.x, klik.y, "bg-sky-500", "klik")}
      {extraMarkers?.map((m, i) => stip(m.x, m.y, m.kleur ?? "bg-amber-500", `e${i}`, m.label))}
    </div>
  );
}
