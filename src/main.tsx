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

registerSW({ immediate: true });
// Eerst (kort) de voortgang uit de cloud ophalen als dit toestel gekoppeld is, dan pas de pagina tonen.
await startSync();
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <HashRouter>
      <AppProvider>
        <App />
        <NieuweGegevensBalk />
      </AppProvider>
    </HashRouter>
  </React.StrictMode>,
);
