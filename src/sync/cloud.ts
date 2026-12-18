// Synchronisatie van de voortgang met Firestore. Wordt alleen geladen als iemand inlogt of al ingelogd is
// (dynamische import), zodat de site voor wie niet inlogt even snel blijft.
//
// Opslag in Firestore, alleen leesbaar en schrijfbaar door de eigenaar (firestore.rules):
//   gebruikers/{uid}                    { gen: { kaarten, logs, kv, examens } }
//   gebruikers/{uid}/kaarten/b{0..127}  alle kaarten van één "emmer"      (j = JSON-object id → kaart)
//   gebruikers/{uid}/logs/{toestel}.{n}  500 antwoorden van één toestel   (j = JSON-lijst)
//   gebruikers/{uid}/kv/{sleutel}       één instelling, leesstatus, …    (j = JSON-waarde)
//   gebruikers/{uid}/examens/{sid}      één examenresultaat               (j = JSON-object)
// Elk document heeft ook g (generatie: "Voortgang wissen" verhoogt die), t (servertijd) en eventueel del.
import { initializeApp, type FirebaseApp } from "firebase/app";
import { connectAuthEmulator, getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signInWithRedirect, signOut, getRedirectResult, signInWithCredential,
  signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail, updateProfile, type Auth, type User } from "firebase/auth";
import {
  collection, connectFirestoreEmulator, doc, getDoc, getDocs, getFirestore, increment, query, serverTimestamp, setDoc, Timestamp, where, writeBatch, type Firestore,
} from "firebase/firestore";
import { db } from "../lib/db";
import { EMULATOR, FIREBASE_CONFIG } from "./config";
import { AANTAL_EMMERS, bekeken, blokVan, bijWijziging, emmerVan, syncDb, TABELLEN, toestelId, uitCloud, zetInWachtrij, type Tabel, type Wacht } from "./wachtrij";
import { meld, type Gebruiker } from "./status";

type Rij = Record<string, unknown>;
type Gen = Record<Tabel, number>;

let app: FirebaseApp, auth: Auth, fs: Firestore;
function init() {
  if (app) return;
  app = initializeApp(EMULATOR ? { apiKey: "demo", authDomain: "localhost", projectId: "demo-geneeskunde" } : FIREBASE_CONFIG);
  auth = getAuth(app); fs = getFirestore(app);
  if (EMULATOR) {
    connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
    connectFirestoreEmulator(fs, "127.0.0.1", 8080);
  }
}

/** Voor de toegangspoort (src/toegang): dezelfde verbinding, en wie er ingelogd is zodra Firebase dat weet. */
export async function verbinding(): Promise<{ fs: Firestore; gebruiker: User | null }> {
  init();
  await auth.authStateReady();
  return { fs, gebruiker: auth.currentUser };
}

// ---------- JSON met datums ----------
export function naarJson(w: unknown): string {
  return JSON.stringify(w, function (this: Record<string, unknown>, k, v) {
    const ruw = this[k];
    return ruw instanceof Date ? { $d: ruw.getTime() } : v;
  });
}
export function uitJson(s: string): unknown {
  return JSON.parse(s, (_k, v) => (v && typeof v === "object" && !Array.isArray(v) && Object.keys(v).length === 1 && typeof v.$d === "number" ? new Date(v.$d) : v));
}
const zonderId = (r: Rij) => { const { id: _id, ...rest } = r; void _id; return rest; };

// ---------- metadata op dit toestel ----------
const meta = {
  async get<T>(k: string, standaard: T): Promise<T> { const r = await syncDb.meta.get(k); return (r?.value as T) ?? standaard; },
  async put(k: string, v: unknown) { await syncDb.meta.put({ key: k, value: v }); },
};

const naarGebruiker = (u: User): Gebruiker => ({ uid: u.uid, naam: u.displayName ?? u.email ?? "Gebruiker", email: u.email ?? "", foto: u.photoURL ?? undefined });

/** Schrijft in de lokale database zonder dat het opnieuw in de wachtrij komt. */
async function lokaal<T>(f: () => Promise<T>): Promise<T> {
  return db.transaction("rw", db.kaarten, db.logs, db.kv, db.examens, async (tx) => {
    uitCloud.add(tx.idbtrans as object);
    return f();
  });
}

const nieuwer = (a: Rij, b: Rij) => {
  const t = (r: Rij) => (r.last_review instanceof Date ? r.last_review.getTime() : 0);
  if (t(a) !== t(b)) return t(a) > t(b);
  return Number(a.reps ?? 0) > Number(b.reps ?? 0);
};
const isObject = (v: unknown): v is Rij => !!v && typeof v === "object" && !Array.isArray(v) && !(v instanceof Date);

// ---------- binnenhalen ----------
/**
 * Haalt wijzigingen uit de cloud en voegt ze samen met wat hier staat.
 * eerste = dit toestel wordt net gekoppeld: kaarten → nieuwste wint, antwoorden en examens → samen,
 * instellingen/leesstatus → per onderdeel samengevoegd (de cloud wint bij hetzelfde onderdeel).
 * Geeft terug hoeveel lokale rijen veranderden.
 */
async function binnenhalen(uid: string, eerste: boolean): Promise<number> {
  const gebr = await getDoc(doc(fs, "gebruikers", uid));
  const gen: Gen = { kaarten: 0, logs: 0, kv: 0, examens: 0, ...((gebr.data()?.gen as Partial<Gen>) ?? {}) };
  const lokaleGen = await meta.get<Gen | null>("gen", null);
  const vanaf = await meta.get<Record<string, number>>("vanaf", {});
  let veranderd = 0;

  // Elders gewist (nieuwe generatie): hier ook leegmaken en alles opnieuw ophalen.
  for (const t of TABELLEN) {
    if (lokaleGen && lokaleGen[t] !== gen[t]) {
      await lokaal(async () => { await db.table(t).clear(); });
      vanaf[t] = 0; veranderd++;
    }
  }

  const docs: Record<Tabel, { id: string; d: Rij }[]> = { kaarten: [], logs: [], kv: [], examens: [] };
  let maxT = { ...vanaf };
  await Promise.all(TABELLEN.map(async (t) => {
    const ms = vanaf[t] ?? 0;
    const q = ms ? query(collection(fs, "gebruikers", uid, t), where("t", ">=", Timestamp.fromMillis(ms))) : collection(fs, "gebruikers", uid, t);
    const snap = await getDocs(q);
    snap.forEach((s) => {
      const d = s.data() as Rij;
      const tijd = d.t instanceof Timestamp ? d.t.toMillis() : 0;
      if (tijd > (maxT[t] ?? 0)) maxT = { ...maxT, [t]: tijd };
      if (d.g === gen[t]) docs[t].push({ id: s.id, d });
    });
  }));

  const wachtend = new Set((await syncDb.wacht.toArray()).map((w) => `${w.tabel}|${w.sleutel}`));
  const terugsturen: Wacht[] = [];

  veranderd += await lokaal(async () => {
    let n = 0;
    // kaarten: per kaart de nieuwste
    for (const { id, d } of docs.kaarten) {
      if (d.del || typeof d.j !== "string") continue;
      const kaarten = uitJson(d.j) as Record<string, Rij>;
      const ids = Object.keys(kaarten);
      const hier = await db.kaarten.bulkGet(ids);
      const zetten: Rij[] = [];
      let hierNieuwer = false;
      ids.forEach((kid, i) => {
        const h = hier[i] as Rij | undefined;
        if (!h || nieuwer(kaarten[kid], h)) zetten.push(kaarten[kid]);
        else if (nieuwer(h, kaarten[kid])) hierNieuwer = true;
      });
      if (zetten.length) { await db.kaarten.bulkPut(zetten as never[]); n += zetten.length; }
      if (hierNieuwer) terugsturen.push({ tabel: "kaarten", sleutel: id });
    }
    // antwoorden: samenvoegen op sid
    if (docs.logs.length) {
      const bekend = new Set<string>();
      await db.logs.each((l) => { if (l.sid) bekend.add(l.sid); });
      const nieuw: Rij[] = [];
      for (const { d } of docs.logs) {
        if (d.del || typeof d.j !== "string") continue;
        for (const l of uitJson(d.j) as Rij[]) if (!bekend.has(String(l.sid))) { bekend.add(String(l.sid)); nieuw.push(zonderId(l)); }
      }
      if (nieuw.length) { await db.logs.bulkAdd(nieuw as never[]); n += nieuw.length; }
    }
    // examens: op sid
    if (docs.examens.length) {
      const perSid = new Map<string, number>();
      await db.examens.each((e) => { if (e.sid && e.id != null) perSid.set(e.sid, e.id); });
      for (const { id, d } of docs.examens) {
        const lokaalId = perSid.get(id);
        if (d.del) { if (lokaalId != null) { await db.examens.delete(lokaalId); n++; } continue; }
        if (wachtend.has(`examens|${id}`) || typeof d.j !== "string") continue;
        const e = zonderId(uitJson(d.j) as Rij);
        if (lokaalId != null) await db.examens.put({ ...e, id: lokaalId } as never); else await db.examens.add(e as never);
        n++;
      }
    }
    // kv: per sleutel
    for (const { id, d } of docs.kv) {
      const sleutel = decodeURIComponent(id);
      if (d.del) { if (!wachtend.has(`kv|${sleutel}`)) { await db.kv.delete(sleutel); n++; } continue; }
      if (typeof d.j !== "string") continue;
      const waarde = uitJson(d.j);
      if (eerste) {
        const hier = await db.kv.get(sleutel);
        const samen = hier && isObject(hier.value) && isObject(waarde) ? { ...hier.value, ...waarde } : waarde;
        await db.kv.put({ key: sleutel, value: samen }); n++;
        if (hier && isObject(hier.value) && isObject(waarde)) terugsturen.push({ tabel: "kv", sleutel });
        continue;
      }
      if (wachtend.has(`kv|${sleutel}`)) continue; // hier gewijzigd en nog niet verstuurd: dat wint
      await db.kv.put({ key: sleutel, value: waarde }); n++;
    }
    return n;
  });

  await meta.put("gen", gen);
  await meta.put("vanaf", maxT);
  if (terugsturen.length) await zetInWachtrij(terugsturen);
  return veranderd;
}

// ---------- versturen ----------
const MAX_DOC = 900_000;
let bezig: Promise<void> | null = null;

async function versturen(uid: string): Promise<void> {
  const items = await syncDb.wacht.orderBy("seq").toArray();
  if (!items.length) return;
  const maxSeq = items[items.length - 1].seq!;
  const gebrRef = doc(fs, "gebruikers", uid);

  // Wissen eerst: alles wat ervoor kwam in die tabel vervalt.
  const laatsteReset: Partial<Record<Tabel, number>> = {};
  items.forEach((w, i) => { if (w.reset) laatsteReset[w.tabel] = i; });
  const resets = Object.keys(laatsteReset) as Tabel[];
  let gen: Gen = await meta.get<Gen>("gen", { kaarten: 0, logs: 0, kv: 0, examens: 0 });
  if (resets.length) {
    await setDoc(gebrRef, { gen: Object.fromEntries(resets.map((t) => [t, increment(1)])) }, { merge: true });
    const snap = await getDoc(gebrRef);
    gen = { ...gen, ...((snap.data()?.gen as Partial<Gen>) ?? {}) };
    await meta.put("gen", gen);
  }
  const uniek = new Map<string, Wacht>();
  items.forEach((w, i) => {
    if (w.reset) return;
    const r = laatsteReset[w.tabel];
    if (r != null && i < r) return;
    uniek.set(`${w.tabel}|${w.sleutel}`, w);
  });

  // "*": hele tabel opnieuw (zeldzaam)
  const lijst = [...uniek.values()];
  const alles = new Set(lijst.filter((w) => w.sleutel === "*").map((w) => w.tabel));
  if (alles.size) for (const w of await allesVan([...alles])) uniek.set(`${w.tabel}|${w.sleutel}`, w);

  const per: Record<Tabel, Set<string>> = { kaarten: new Set(), logs: new Set(), kv: new Set(), examens: new Set() };
  for (const w of uniek.values()) if (w.sleutel !== "*") per[w.tabel].add(w.sleutel);

  const schrijf: { tabel: Tabel; id: string; data: Rij }[] = [];
  const doc_ = (tabel: Tabel, id: string, waarde: unknown, del = false) => {
    const j = del ? "" : naarJson(waarde);
    if (j.length > MAX_DOC) { console.warn(`Synchronisatie: ${tabel}/${id} is te groot en wordt overgeslagen`); return; }
    schrijf.push({ tabel, id, data: del ? { g: gen[tabel], t: serverTimestamp(), del: true, j: "" } : { j, g: gen[tabel], t: serverTimestamp() } });
  };

  if (per.kaarten.size) {
    const groepen = new Map<string, Rij>();
    await db.kaarten.each((k) => {
      const e = emmerVan(k.id);
      if (!per.kaarten.has(e)) return;
      if (!groepen.has(e)) groepen.set(e, {});
      groepen.get(e)![k.id] = k;
    });
    for (const e of per.kaarten) doc_("kaarten", e, groepen.get(e) ?? {});
  }
  if (per.logs.size) {
    const groepen = new Map<string, Rij[]>();
    await db.logs.each((l) => {
      if (!l.sid) return;
      const b = blokVan(l.sid);
      if (!per.logs.has(b)) return;
      if (!groepen.has(b)) groepen.set(b, []);
      groepen.get(b)!.push(zonderId(l as unknown as Rij));
    });
    for (const b of per.logs) doc_("logs", b, groepen.get(b) ?? []);
  }
  if (per.examens.size) {
    const perSid = new Map<string, Rij>();
    await db.examens.each((e) => { if (e.sid && per.examens.has(e.sid)) perSid.set(e.sid, zonderId(e as unknown as Rij)); });
    for (const s of per.examens) { const e = perSid.get(s); doc_("examens", s, e, !e); }
  }
  if (per.kv.size) {
    const rijen = await db.kv.bulkGet([...per.kv]);
    [...per.kv].forEach((k, i) => { const r = rijen[i]; doc_("kv", encodeURIComponent(k), r?.value, !r); });
  }

  for (let i = 0; i < schrijf.length; i += 400) {
    const b = writeBatch(fs);
    for (const s of schrijf.slice(i, i + 400)) b.set(doc(fs, "gebruikers", uid, s.tabel, s.id), s.data);
    await b.commit();
  }
  await syncDb.wacht.where("seq").belowOrEqual(maxSeq).delete();
}

/** Alle sleutels van de gegeven tabellen (voor een volledige upload). Logs: alleen de blokken van dit toestel. */
async function allesVan(tabellen: Tabel[]): Promise<Wacht[]> {
  const uit: Wacht[] = [];
  const set = new Set<string>();
  const voeg = (tabel: Tabel, sleutel: string) => { const k = `${tabel}|${sleutel}`; if (!set.has(k)) { set.add(k); uit.push({ tabel, sleutel }); } };
  if (tabellen.includes("kaarten")) await db.kaarten.toCollection().primaryKeys().then((ks) => ks.forEach((k) => voeg("kaarten", emmerVan(String(k)))));
  if (tabellen.includes("kv")) await db.kv.toCollection().primaryKeys().then((ks) => ks.forEach((k) => voeg("kv", String(k))));
  if (tabellen.includes("logs")) { const mijn = toestelId() + "."; await db.logs.each((l) => { if (l.sid?.startsWith(mijn)) voeg("logs", blokVan(l.sid)); }); }
  if (tabellen.includes("examens")) await db.examens.each((e) => { if (e.sid) voeg("examens", e.sid); });
  return uit;
}

// ---------- de lus ----------
let huidige: User | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
let gestart = false;

async function stap(soort: "versturen" | "alles"): Promise<number> {
  if (!huidige || bekeken()) return 0; // bekijkmodus: nooit synchroniseren

  if (bezig) await bezig.catch(() => {});
  let veranderd = 0;
  const uid = huidige.uid;
  bezig = (async () => {
    if (!navigator.onLine) { meld({ toestand: "offline" }); return; }
    meld({ toestand: "bezig" });
    try {
      if (soort === "alles") veranderd = await binnenhalen(uid, false);
      await versturen(uid);
      meld({ toestand: "ok", laatst: Date.now(), fout: undefined });
    } catch (e) {
      console.error("Synchronisatie mislukt", e);
      meld({ toestand: "fout", fout: e instanceof Error ? e.message : String(e) });
    }
  })();
  await bezig;
  bezig = null;
  return veranderd;
}

function planVersturen(ms = 4000) {
  clearTimeout(timer);
  timer = setTimeout(() => { void stap("versturen"); }, ms);
}

function startLus() {
  if (gestart) return;
  gestart = true;
  bijWijziging(() => planVersturen());
  document.addEventListener("visibilitychange", async () => {
    if (document.visibilityState === "hidden") { clearTimeout(timer); void stap("versturen"); return; }
    const n = await stap("alles");
    if (n > 0) meld({ nieuweGegevens: true });
  });
  window.addEventListener("online", () => { void stap("alles"); });
  setInterval(async () => { if (document.visibilityState === "visible") { const n = await stap("alles"); if (n > 0) meld({ nieuweGegevens: true }); } }, 5 * 60_000);
  void stap("versturen");
}

function wachtOpGebruiker(): Promise<User | null> {
  return new Promise((ok) => { const stop = onAuthStateChanged(auth, (u) => { stop(); ok(u); }); });
}

/**
 * Bekijkmodus: haalt de voortgang van een andere gebruiker op (alleen voor beheerders, zie firestore.rules)
 * en zet die in de tijdelijke bekijkdatabase (lib/db.ts). Er gaat niets terug naar de cloud.
 * Geeft het aantal opgehaalde antwoorden terug.
 */
export async function laadBekeken(uid: string): Promise<number> {
  init();
  await auth.authStateReady();
  if (!auth.currentUser) throw new Error("Je bent niet ingelogd.");
  meld({ gebruiker: naarGebruiker(auth.currentUser), toestand: "ok", laatst: Date.now() });
  if (!(await getDoc(doc(fs, "beheerders", auth.currentUser.uid))).exists()) throw new Error("Alleen een beheerder kan de voortgang van iemand anders bekijken.");
  const gebr = await getDoc(doc(fs, "gebruikers", uid));
  const gen: Gen = { kaarten: 0, logs: 0, kv: 0, examens: 0, ...((gebr.data()?.gen as Partial<Gen>) ?? {}) };
  const docs: Record<Tabel, Rij[]> = { kaarten: [], logs: [], kv: [], examens: [] };
  await Promise.all(TABELLEN.map(async (t) => {
    const snap = await getDocs(collection(fs, "gebruikers", uid, t));
    snap.forEach((s) => { const d = s.data() as Rij; if (d.g === gen[t] && !d.del && typeof d.j === "string") docs[t].push({ ...d, id: s.id }); });
  }));
  let antwoorden = 0;
  await lokaal(async () => {
    await Promise.all(TABELLEN.map((t) => db.table(t).clear()));
    const kaarten = docs.kaarten.flatMap((d) => Object.values(uitJson(String(d.j)) as Record<string, Rij>));
    if (kaarten.length) await db.kaarten.bulkPut(kaarten as never[]);
    const logs = docs.logs.flatMap((d) => (uitJson(String(d.j)) as Rij[]).map(zonderId));
    antwoorden = logs.length;
    if (logs.length) await db.logs.bulkAdd(logs as never[]);
    const examens = docs.examens.map((d) => zonderId(uitJson(String(d.j)) as Rij));
    if (examens.length) await db.examens.bulkAdd(examens as never[]);
    for (const d of docs.kv) await db.kv.put({ key: decodeURIComponent(String(d.id)), value: uitJson(String(d.j)) });
  });
  return antwoorden;
}

/** Bij het openen van de site, als dit toestel gekoppeld is: eerst ophalen, dan de pagina tonen. */
export async function bijStart(): Promise<void> {
  init();
  const u = await wachtOpGebruiker();
  if (!u) {
    // Afgemeld (bv. sessie verlopen): koppeling bewaren, wachten tot opnieuw aangemeld.
    meld({ toestand: "uit", gebruiker: undefined });
    return;
  }
  const verwacht = localStorage.getItem("sync:uid");
  if (verwacht !== u.uid) { await koppel(u); return; }
  huidige = u;
  meld({ gebruiker: naarGebruiker(u) });
  await stap("alles");
  startLus();
}

/** Koppelt dit toestel aan het account: samenvoegen en alles wat hier staat uploaden. */
async function koppel(u: User): Promise<void> {
  const vorige = localStorage.getItem("sync:vorige");
  if (vorige && vorige !== u.uid) {
    // Er stond voortgang van een ander account op dit toestel.
    const wissen = confirm("Op dit toestel staat voortgang van een ander account. Wil je die hier wissen en jouw eigen voortgang laden?\n\nOK = wissen en jouw voortgang laden\nAnnuleren = samenvoegen met jouw account");
    if (wissen) await lokaal(async () => { await Promise.all(TABELLEN.map((t) => db.table(t).clear())); });
  }
  await syncDb.wacht.clear();
  await syncDb.meta.clear();
  // Oude antwoorden en examens (van vóór de synchronisatie) krijgen een sid.
  const logs = await db.logs.filter((l) => !l.sid).toArray();
  if (logs.length) await db.logs.bulkPut(logs);
  const ex = await db.examens.filter((e) => !e.sid).toArray();
  if (ex.length) await db.examens.bulkPut(ex);

  huidige = u;
  meld({ gebruiker: naarGebruiker(u), toestand: "bezig" });
  await binnenhalen(u.uid, true);
  localStorage.setItem("sync:uid", u.uid);
  localStorage.setItem("sync:vorige", u.uid);
  await zetInWachtrij(await allesVan([...TABELLEN]));
  await stap("versturen");
  startLus();
}

/** Inloggen met Google. Na het samenvoegen wordt de pagina herladen zodat alles de nieuwe voortgang toont. */
export async function aanmelden(): Promise<void> {
  init();
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  let u: User;
  try {
    u = (await signInWithPopup(auth, provider)).user;
  } catch (e) {
    const code = (e as { code?: string }).code ?? "";
    if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request" || code === "auth/user-cancelled") return;
    // Pop-up geblokkeerd of niet mogelijk (bv. app op het beginscherm van een gsm): via doorverwijzing.
    console.warn("Pop-up lukte niet, aanmelden via doorverwijzing", code);
    localStorage.setItem("sync:aanmelden", "1");
    await signInWithRedirect(auth, provider);
    return;
  }
  await koppel(u);
  naarStart();
}

/** Na het inloggen naar "Mijn vakken" en herladen, zodat alles de samengevoegde voortgang toont. */
function naarStart() {
  location.hash = "#/";
  location.reload();
}

export async function aanmeldenMetEmail(email: string, wachtwoord: string): Promise<void> {
  init();
  const u = (await signInWithEmailAndPassword(auth, email.trim(), wachtwoord)).user;
  await koppel(u);
  naarStart();
}

export async function registreren(naam: string, email: string, wachtwoord: string): Promise<void> {
  init();
  const u = (await createUserWithEmailAndPassword(auth, email.trim(), wachtwoord)).user;
  if (naam.trim()) await updateProfile(u, { displayName: naam.trim() });
  await koppel(u);
  naarStart();
}

export async function wachtwoordVergeten(email: string): Promise<void> {
  init();
  auth.languageCode = "nl";
  await sendPasswordResetEmail(auth, email.trim());
}

/** Afmelden: de voortgang blijft op dit toestel staan, maar wordt niet meer gesynchroniseerd. */
export async function afmelden(): Promise<void> {
  init();
  if (huidige) await stap("versturen");
  await signOut(auth);
  localStorage.removeItem("sync:uid");
  await syncDb.wacht.clear();
  await syncDb.meta.clear();
  huidige = null;
  meld({ toestand: "uit", gebruiker: undefined, laatst: undefined });
}

/** Na een terugkeer van een aanmeld-doorverwijzing (gsm zonder pop-ups). */
export async function naDoorverwijzing(): Promise<void> {
  init();
  const r = await getRedirectResult(auth).catch((e) => { console.error("Aanmelden na doorverwijzing mislukt", e); return null; });
  localStorage.removeItem("sync:aanmelden");
  const u = r?.user ?? (await wachtOpGebruiker());
  if (u) { await koppel(u); naarStart(); }
}

export const nuSynchroniseren = () => stap("alles");

/** Alleen met de emulator: aanmelden zonder pop-up, om de synchronisatie te testen. */
export async function testAanmelden(sub: string, herladen = true): Promise<void> {
  if (!EMULATOR) throw new Error("Alleen met de emulator");
  init();
  const cred = GoogleAuthProvider.credential(JSON.stringify({ sub, email: `${sub}@example.com`, email_verified: true, name: `Test ${sub}` }));
  const u = (await signInWithCredential(auth, cred)).user;
  await koppel(u);
  if (herladen) location.reload();
}
export { AANTAL_EMMERS };
