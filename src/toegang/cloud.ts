// Het Firebase-deel van de toegangspoort. Alleen dynamisch geladen (zie toegang.ts en Beheer.tsx).
import { collection, deleteDoc, doc, documentId, getDoc, getDocs, query, serverTimestamp, setDoc, Timestamp, updateDoc, where } from "firebase/firestore";
import { verbinding } from "../sync/cloud";
import type { Status, Toegang, Wie } from "./toegang";
import { isSessie, type Antwoord, type GebruikerData, type GemetenSessie } from "./statistiek";
import { isOpleiding } from "./indeling";
import type { Opleiding } from "../vakken/register";

type Ruw = Record<string, unknown>;
const status = (v: unknown): Status => (v === "goed" || v === "geblokkeerd" ? v : "wacht");
const lijst = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

/**
 * De toegang van wie nu ingelogd is; null = niemand ingelogd.
 * Wie nog geen aanvraag heeft, staat op "wacht" zonder telefoonnummer: de poort vraagt dat nummer en roept dan `vraagAan` aan.
 */
export async function haal(): Promise<{ wie: Wie; toegang: Toegang } | null> {
  const { fs, gebruiker: u } = await verbinding();
  if (!u) return null;
  const ref = doc(fs, "toegang", u.uid);
  const [b, t] = await Promise.all([getDoc(doc(fs, "beheerders", u.uid)), getDoc(ref)]);
  const wie: Wie = { uid: u.uid, naam: u.displayName ?? u.email ?? "Gebruiker", email: u.email ?? "" };
  const d: Ruw | undefined = t.data();
  return { wie, toegang: { status: status(d?.status), alles: d?.alles === true, vakken: lijst(d?.vakken), beheerder: b.exists(), telefoon: typeof d?.telefoon === "string" ? d.telefoon : "" } };
}

/** Verstuurt de aanvraag met het telefoonnummer (of vult het nummer aan bij een aanvraag die al bestond). */
export async function vraagAan(telefoon: string): Promise<void> {
  const { fs, gebruiker: u } = await verbinding();
  if (!u) throw new Error("Niet ingelogd");
  const ref = doc(fs, "toegang", u.uid);
  if ((await getDoc(ref)).exists()) { await updateDoc(ref, { telefoon }); return; }
  // E-mail en "bevestigd" moeten gelijk zijn aan wat in het inlogbewijs staat (firestore.rules controleert dat).
  const claims = (await u.getIdTokenResult()).claims;
  await setDoc(ref, { naam: (u.displayName ?? u.email ?? "Gebruiker").slice(0, 100), email: String(claims.email ?? ""), telefoon, bevestigd: claims.email_verified === true, status: "wacht", alles: false, vakken: [], aangevraagd: serverTimestamp() });
}

// ---------- beheer ----------
export type Aanvraag = {
  uid: string; naam: string; email: string; telefoon: string; bevestigd: boolean; status: Status; alles: boolean; vakken: string[]; aangevraagd: number;
  /** indeling door de beheerder ("" = nog niet ingedeeld) */
  opleiding: Opleiding | ""; jaar: string;
};
export type Wijziging = Partial<Pick<Aanvraag, "status" | "alles" | "vakken" | "opleiding" | "jaar">>;

const ms = (v: unknown) => (v instanceof Timestamp ? v.toMillis() : 0);

export async function alleAanvragen(): Promise<Aanvraag[]> {
  const { fs } = await verbinding();
  const snap = await getDocs(collection(fs, "toegang"));
  return snap.docs.map((s) => {
    const d = s.data() as Ruw;
    return { uid: s.id, naam: String(d.naam ?? ""), email: String(d.email ?? ""), telefoon: typeof d.telefoon === "string" ? d.telefoon : "", bevestigd: d.bevestigd === true, status: status(d.status), alles: d.alles === true, vakken: lijst(d.vakken), aangevraagd: ms(d.aangevraagd),
      opleiding: isOpleiding(d.opleiding) ? d.opleiding : ("" as const), jaar: typeof d.jaar === "string" ? d.jaar : "" };
  }).sort((a, b) => b.aangevraagd - a.aangevraagd);
}

export async function wijzig(uid: string, deel: Wijziging): Promise<void> {
  const { fs } = await verbinding();
  await updateDoc(doc(fs, "toegang", uid), { ...deel, gewijzigd: serverTimestamp() });
}

/** Wist de aanvraag. Opent die persoon de site opnieuw, dan komt er een nieuwe aanvraag (blokkeren blijft wel staan). */
export async function verwijder(uid: string): Promise<void> {
  const { fs } = await verbinding();
  await deleteDoc(doc(fs, "toegang", uid));
}

// ---------- statistieken ----------
/** Welke opleiding de gebruiker zelf koos in zijn instellingen (als hint bij het indelen); per uid, ontbreekt = onbekend. */
export async function zelfGekozen(uids: string[]): Promise<Record<string, Opleiding>> {
  const { fs } = await verbinding();
  const uit: Record<string, Opleiding> = {};
  await Promise.all(uids.map(async (uid) => {
    try {
      const d = (await getDoc(doc(fs, "gebruikers", uid, "kv", "instellingen"))).data();
      if (!d || d.del || typeof d.j !== "string") return;
      const w = JSON.parse(d.j) as { opleiding?: unknown };
      if (isOpleiding(w?.opleiding)) uit[uid] = w.opleiding;
    } catch { /* geen hint */ }
  }));
  return uit;
}

/** Voor elke gebruiker: de tijdstippen van alle antwoorden en de gemeten minuten per dag (kv "gebruik:*"). */
export async function alleGebruiksgegevens(): Promise<GebruikerData[]> {
  const { fs } = await verbinding();
  const lijst = await alleAanvragen();
  const uitJ = (j: unknown): unknown => { try { return JSON.parse(String(j)); } catch { return null; } };
  return Promise.all(lijst.map(async (a) => {
    const gen = ((await getDoc(doc(fs, "gebruikers", a.uid))).data()?.gen ?? {}) as Record<string, number>;
    const kvBereik = (voor: string) => getDocs(query(collection(fs, "gebruikers", a.uid, "kv"), where(documentId(), ">=", `${voor}%3A`), where(documentId(), "<", `${voor}%3B`)));
    const [logs, kv, sessieDocs] = await Promise.all([
      getDocs(query(collection(fs, "gebruikers", a.uid, "logs"), where("g", "==", gen.logs ?? 0))),
      kvBereik("gebruik"),
      kvBereik("sessies"),
    ]);
    const antwoorden: Antwoord[] = [];
    logs.forEach((s) => {
      const d = s.data();
      if (d.del) return;
      const rij = uitJ(d.j);
      if (Array.isArray(rij)) for (const l of rij) if (l && typeof l.ts === "number") antwoorden.push({ ts: l.ts, ms: typeof l.ms === "number" ? l.ms : 0, punten: typeof l.punten === "number" ? l.punten : undefined, kaart: typeof l.kaartId === "string" ? l.kaartId : undefined });
    });
    const minuten: Record<string, number> = {};
    kv.forEach((s) => {
      const d = s.data();
      if (d.del || d.g !== (gen.kv ?? 0)) return;
      const w = uitJ(d.j);
      if (w && typeof w === "object") for (const [dag, m] of Object.entries(w as Record<string, unknown>)) if (typeof m === "number") minuten[dag] = (minuten[dag] ?? 0) + m;
    });
    const sessies: GemetenSessie[] = [];
    sessieDocs.forEach((s) => {
      const d = s.data();
      if (d.del || d.g !== (gen.kv ?? 0)) return;
      const w = uitJ(d.j);
      if (w && typeof w === "object") for (const [id, x] of Object.entries(w as Record<string, unknown>)) if (isSessie(x)) sessies.push({ id, ...x });
    });
    return { uid: a.uid, naam: a.naam, email: a.email, opleiding: a.opleiding, jaar: a.jaar, antwoorden, minuten, sessies };
  }));
}
