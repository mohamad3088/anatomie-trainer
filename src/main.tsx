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
registerSW({ immediate: true, onRegisteredSW: (_url, reg) => { if (reg) setInterval(() => { void reg.update().catch(() => {}); }, 30 * 60_000); } });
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
