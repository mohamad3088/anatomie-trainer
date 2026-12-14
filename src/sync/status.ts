// Kleine gedeelde toestand van de synchronisatie, voor de interface (zonder Firebase te laden).
import { useSyncExternalStore } from "react";

export type Gebruiker = { uid: string; naam: string; email: string; foto?: string };
export type SyncStatus = {
  toestand: "uit" | "bezig" | "ok" | "fout" | "offline";
  gebruiker?: Gebruiker;
  laatst?: number;
  fout?: string;
  /** Er kwam voortgang van een ander toestel binnen terwijl de pagina open stond. */
  nieuweGegevens?: boolean;
};

let status: SyncStatus = { toestand: "uit" };
const luisteraars = new Set<() => void>();

export function meld(deel: Partial<SyncStatus>) {
  status = { ...status, ...deel };
  luisteraars.forEach((f) => f());
}
export const leesStatus = () => status;
export function useSyncStatus(): SyncStatus {
  return useSyncExternalStore((f) => { luisteraars.add(f); return () => { luisteraars.delete(f); }; }, leesStatus, leesStatus);
}
