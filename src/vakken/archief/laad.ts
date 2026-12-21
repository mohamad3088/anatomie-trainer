// Laadt het archief van een vak pas als je het opent (elk vak een eigen chunk) en bewaart de oefenresultaten.
import { useEffect, useState } from "react";
import { db } from "../../lib/db";
import type { Archief, Resultaat } from "./types";

const BESTANDEN = import.meta.glob<{ default: Archief }>(["./data/*.json", "!./data/meta.json"]);

export const heeftArchief = (vak: string) => `./data/${vak}.json` in BESTANDEN;

export async function laadArchief(vak: string): Promise<Archief | null> {
  const laad = BESTANDEN[`./data/${vak}.json`];
  return laad ? (await laad()).default : null;
}

export function useArchief(vak: string): Archief | null | undefined {
  const [a, setA] = useState<{ vak: string; data: Archief | null } | null>(null);
  useEffect(() => {
    let weg = false;
    void laadArchief(vak).then((data) => { if (!weg) setA({ vak, data }); });
    return () => { weg = true; };
  }, [vak]);
  return a && a.vak === vak ? a.data : undefined;
}

export const resultaatSleutel = (vak: string) => `archief:${vak}`;

export async function laadResultaat(vak: string): Promise<Resultaat> {
  const r = await db.kv.get(resultaatSleutel(vak));
  return (r?.value as Resultaat | undefined) ?? {};
}

/** Oefenresultaten van een vak: [resultaat, zet(id, goed), klaar]. */
export function useResultaat(vak: string): [Resultaat, (id: string, goed: boolean) => void, boolean] {
  const [res, setRes] = useState<Resultaat>({});
  const [klaar, setKlaar] = useState(false);
  useEffect(() => {
    setKlaar(false);
    void laadResultaat(vak).then((r) => { setRes(r); setKlaar(true); });
  }, [vak]);
  const zet = (id: string, goed: boolean) => {
    setRes((oud) => {
      const nieuw: Resultaat = { ...oud, [id]: { s: goed ? "goed" : "fout", t: Date.now() } };
      void db.kv.put({ key: resultaatSleutel(vak), value: nieuw });
      return nieuw;
    });
  };
  return [res, zet, klaar];
}

/** Letter van het juiste antwoord ("B. …" → 1), of null als dat niet af te lezen is. */
export function juisteOptie(juist: string, n: number): number | null {
  const m = /^\s*\(?([A-Ha-h])[.):]\s/.exec(juist) ?? /^\s*([A-Ha-h])\s*$/.exec(juist);
  if (!m) return null;
  const i = m[1].toUpperCase().charCodeAt(0) - 65;
  return i < n ? i : null;
}

/** "Juist" of "Fout" bij een enkele juist/fout-stelling, anders null. */
export function juistFout(juist: string): boolean | null {
  const m = /^\s*(juist|fout)\b/i.exec(juist);
  if (!m || /^\s*\d/.test(juist)) return null;
  return m[1].toLowerCase() === "juist";
}

export const TYPE_NAAM: Record<string, string> = {
  mc: "Meerkeuze", "juist-fout": "Juist/fout", open: "Open vraag", afbeelding: "Afbeelding", rekenvraag: "Rekenvraag", andere: "Andere",
};

export const klassieker = (keer: number) => (keer > 1 ? `klassieker ${keer}×` : "1×");
