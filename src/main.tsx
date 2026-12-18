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

registerSW({ immediate: true });
// Eerst (kort) de voortgang uit de cloud ophalen als dit toestel gekoppeld is, dan pas de pagina tonen.
await startSync();
// Toegangspoort: wie niet ingelogd en goedgekeurd is, ziet de site niet (src/toegang).
startToegang();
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
