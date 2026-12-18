// Ingang voor de rest van de site. Firebase zelf wordt pas geladen als iemand inlogt of al ingelogd is.
import { EMULATOR, FIREBASE_CONFIG } from "./config";
import { meld } from "./status";
import { bekeken } from "./wachtrij";

export const syncBeschikbaar = () => EMULATOR || !!FIREBASE_CONFIG.apiKey;
const laad = () => import("./cloud");

/** Foutmelding als de voortgang in de bekijkmodus niet opgehaald kon worden (getoond in de bekijkbalk). */
export let bekijkFout = "";

/** Vraagt de browser de gegevens van deze site niet op te ruimen (vooral Safari en bij weinig schijfruimte). */
async function vraagBlijvendeOpslag() {
  try {
    if (navigator.storage?.persist && !(await navigator.storage.persisted())) await navigator.storage.persist();
  } catch { /* niet ondersteund */ }
}

/** Bij het opstarten: als dit toestel gekoppeld is, eerst (max. enkele seconden) de cloud ophalen. */
export async function startSync(maxMs = 4000): Promise<void> {
  void vraagBlijvendeOpslag();
  if (!syncBeschikbaar()) return;
  const b = bekeken();
  if (b) {
    // Bekijkmodus: de voortgang van die gebruiker volledig ophalen; de eigen synchronisatie blijft uit.
    try { await laad().then((m) => m.laadBekeken(b.uid)); bekijkFout = ""; }
    catch (e) { console.error("Voortgang van de gebruiker ophalen mislukt", e); bekijkFout = e instanceof Error ? e.message : String(e); }
    return;
  }
  const terugVanAanmelden = localStorage.getItem("sync:aanmelden") === "1";
  if (!terugVanAanmelden && !localStorage.getItem("sync:uid")) return;
  meld({ toestand: "bezig" });
  const werk = laad().then((m) => (terugVanAanmelden ? m.naDoorverwijzing() : m.bijStart())).catch((e) => {
    console.error("Synchronisatie bij opstarten mislukt", e);
    meld({ toestand: "fout", fout: e instanceof Error ? e.message : String(e) });
  });
  await Promise.race([werk, new Promise((ok) => setTimeout(ok, maxMs))]);
}

export const aanmelden = () => laad().then((m) => m.aanmelden());
export const aanmeldenMetEmail = (email: string, wachtwoord: string) => laad().then((m) => m.aanmeldenMetEmail(email, wachtwoord));
export const registreren = (naam: string, email: string, wachtwoord: string) => laad().then((m) => m.registreren(naam, email, wachtwoord));
export const wachtwoordVergeten = (email: string) => laad().then((m) => m.wachtwoordVergeten(email));
/** Na het afmelden toont de toegangspoort (src/toegang) opnieuw het inlogscherm. */
export const afmelden = () => laad().then((m) => m.afmelden()).then(() => { window.dispatchEvent(new Event("toegang:afgemeld")); });
export const nuSynchroniseren = () => laad().then((m) => m.nuSynchroniseren());
