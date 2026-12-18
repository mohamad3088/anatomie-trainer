// Relatieve atoommassa's die de generatoren nodig hebben (periodiek systeem van het formularium, p. 9; dat PSE
// krijg je ook op het examen). Overgenomen uit bronnen/chemie/vragen/DATA_atomen.json.
export const AR_BRON = 'formularium p. 9 (periodiek systeem)'
export const AR: Record<string, number> = { H: 1.008, C: 12.01, O: 16, N: 14.01, Na: 22.99, Cl: 35.45, Ag: 107.9, Ca: 40.08, F: 19, K: 39.1, Ba: 137.3, I: 126.9 }

/** Molaire massa uit een formule als lijst [element, aantal]. */
export const molaireMassa = (delen: [string, number][]) => delen.reduce((s, [e, n]) => s + AR[e] * n, 0)
