import React from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import { registerSW } from "virtual:pwa-register";
import "@fontsource-variable/inter";
import "@fontsource-variable/plus-jakarta-sans";
import "./index.css";
import App from "./App";
import { AppProvider } from "./state";
import { startSync } from "./sync";
import { NieuweGegevensBalk } from "./components/Account";
import Poort from "./toegang/Poort";
import BekijkBalk from "./toegang/BekijkBalk";
import { startToegang } from "./toegang/toegang";
import { startSessieteller } from "./toegang/sessies";

// Een tabblad dat lang openstaat, kijkt elk half uur of er een nieuwe versie van de site is (anders draait het
// de oude versie tot iemand de pagina herlaadt).
// Op een gsm wordt de geïnstalleerde app meestal niet opnieuw geopend maar uit de achtergrond teruggehaald (en dan
// staan timers stil): kijk daarom ook telkens als de app weer zichtbaar wordt of het internet terugkomt.
// Is er een nieuwe versie, dan herlaadt de pagina zichzelf (registerType "autoUpdate").
registerSW({
  immediate: true,
  onRegisteredSW: (_url, reg) => {
    if (!reg) return;
    let laatste = Date.now();
    const kijk = (minstens = 0) => {
      if (!navigator.onLine || Date.now() - laatste < minstens) return;
      laatste = Date.now();
      void reg.update().catch(() => {});
    };
    setInterval(() => kijk(), 30 * 60_000);
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") kijk(60_000); });
    window.addEventListener("online", () => kijk());
  },
});
// Eerst (kort) de voortgang uit de cloud ophalen als dit toestel gekoppeld is, dan pas de pagina tonen.
await startSync();
// Toegangspoort: wie niet ingelogd en goedgekeurd is, ziet de site niet (src/toegang).
startToegang();
// Meet bezoeken, actieve tijd en paginaweergaven (voor het dashboard van de beheerder).
startSessieteller();
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <HashRouter>
      <AppProvider>
        <Poort>
          <App />
          <NieuweGegevensBalk />
          <BekijkBalk />
        </Poort>
      </AppProvider>
    </HashRouter>
  </React.StrictMode>,
);
