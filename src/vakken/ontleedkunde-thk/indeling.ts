// Vaste indeling van het vak: hoofdstukken, regio's en de relaties zoals ze in de oefenpagina's heten.
export const H_CODES = ['H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'H7'] as const
export const H_TITEL: Record<string, string> = {
  H1: 'Osteologie schedel', H2: 'Osteologie romp en ledematen', H3: 'Kauwspieren', H4: 'Spieren hoofd-hals', H5: 'Spieren romp en ledematen', H6: 'Angiologie', H7: 'Neurologie',
}
