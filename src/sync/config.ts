// Publieke webconfiguratie van het Firebase-project (geen geheim: de toegang wordt geregeld door firestore.rules).
// Leeg = synchronisatie uit (de site werkt dan zoals vroeger, alleen lokaal).
// Project "Geneeskunde Trainer" (id valiant-sandbox-442611-h8, Firestore in europe-west1).
export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyC_eu-XSUndlhKwRdmR6SMOon5k3ya-ouo",
  authDomain: "valiant-sandbox-442611-h8.firebaseapp.com",
  projectId: "valiant-sandbox-442611-h8",
  storageBucket: "valiant-sandbox-442611-h8.firebasestorage.app",
  messagingSenderId: "145642797420",
  appId: "1:145642797420:web:097b37bba6872c40905b49",
};

/** Alleen lokaal: `VITE_SYNC_EMULATOR=1 npm run dev` met `firebase emulators:start --only auth,firestore --project demo-geneeskunde`. */
export const EMULATOR = import.meta.env.DEV && import.meta.env.VITE_SYNC_EMULATOR === "1";
