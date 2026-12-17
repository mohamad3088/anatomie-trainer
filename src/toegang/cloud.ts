// Het Firebase-deel van de toegangspoort. Alleen dynamisch geladen (zie toegang.ts en Beheer.tsx).
import { collection, deleteDoc, doc, getDoc, getDocs, serverTimestamp, setDoc, Timestamp, updateDoc } from "firebase/firestore";
import { verbinding } from "../sync/cloud";
import type { Status, Toegang, Wie } from "./toegang";

type Ruw = Record<string, unknown>;
const status = (v: unknown): Status => (v === "goed" || v === "geblokkeerd" ? v : "wacht");
const lijst = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

/**
 * De toegang van wie nu ingelogd is; null = niemand ingelogd.
 * Wie nog geen aanvraag heeft, krijgt er hier een (status "wacht", geen vakken).
 */
export async function haal(): Promise<{ wie: Wie; toegang: Toegang } | null> {
  const { fs, gebruiker: u } = await verbinding();
  if (!u) return null;
  const ref = doc(fs, "toegang", u.uid);
  const [b, t] = await Promise.all([getDoc(doc(fs, "beheerders", u.uid)), getDoc(ref)]);
  const wie: Wie = { uid: u.uid, naam: u.displayName ?? u.email ?? "Gebruiker", email: u.email ?? "" };
  let d: Ruw | undefined = t.data();
  if (!t.exists()) {
    // E-mail en "bevestigd" moeten gelijk zijn aan wat in het inlogbewijs staat (firestore.rules controleert dat).
    const claims = (await u.getIdTokenResult()).claims;
    d = { naam: wie.naam.slice(0, 100), email: String(claims.email ?? ""), bevestigd: claims.email_verified === true, status: "wacht", alles: false, vakken: [] };
    await setDoc(ref, { ...d, aangevraagd: serverTimestamp() });
  }
  return { wie, toegang: { status: status(d?.status), alles: d?.alles === true, vakken: lijst(d?.vakken), beheerder: b.exists() } };
}

// ---------- beheer ----------
export type Aanvraag = { uid: string; naam: string; email: string; bevestigd: boolean; status: Status; alles: boolean; vakken: string[]; aangevraagd: number };

const ms = (v: unknown) => (v instanceof Timestamp ? v.toMillis() : 0);

export async function alleAanvragen(): Promise<Aanvraag[]> {
  const { fs } = await verbinding();
  const snap = await getDocs(collection(fs, "toegang"));
  return snap.docs.map((s) => {
    const d = s.data() as Ruw;
    return { uid: s.id, naam: String(d.naam ?? ""), email: String(d.email ?? ""), bevestigd: d.bevestigd === true, status: status(d.status), alles: d.alles === true, vakken: lijst(d.vakken), aangevraagd: ms(d.aangevraagd) };
  }).sort((a, b) => b.aangevraagd - a.aangevraagd);
}

export async function wijzig(uid: string, deel: Partial<Pick<Aanvraag, "status" | "alles" | "vakken">>): Promise<void> {
  const { fs } = await verbinding();
  await updateDoc(doc(fs, "toegang", uid), { ...deel, gewijzigd: serverTimestamp() });
}

/** Wist de aanvraag. Opent die persoon de site opnieuw, dan komt er een nieuwe aanvraag (blokkeren blijft wel staan). */
export async function verwijder(uid: string): Promise<void> {
  const { fs } = await verbinding();
  await deleteDoc(doc(fs, "toegang", uid));
}
