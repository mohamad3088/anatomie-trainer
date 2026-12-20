import React from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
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

// Geen offline-versie meer (keuze van de gebruiker, 20/12/2026): de site laadt altijd de nieuwste versie van de
// server. vite.config.ts zet een service worker online die een vroeger geïnstalleerde offline-versie wist.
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
