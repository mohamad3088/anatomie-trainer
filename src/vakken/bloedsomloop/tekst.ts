// Ontleden van samenvattingstekst (puur, ook gebruikt door de controle in scripts/bloed/rapporten.mjs):
// **vet**, *cursief* en de herkomstmarkeringen *(les)*, *(proefexamen)*, *(fysiologie, meerkeuze)* … als label.

export type Stuk = { tekst: string; vet: boolean; cursief: boolean; merk?: string }

// zelfde trefwoorden als SLEUTELS in scripts/bloed/extract_samenvatting.py; een toevoeging mag volgen: *(kennisclip 3.06)*
export const MERK = /(\*\((?:les|dia|werkzitting|kennisclip|cursus|proefexamen|aanvulling|ter info|te lezen bij interesse|oude examens|fysiologie|morfologie|hematologie|biofysica)\b[^()*\n]*\)\*)/i

export function ontleed(tekst: string): Stuk[] {
  const uit: Stuk[] = []
  let vet = false
  let cursief = false
  for (const blok of tekst.split(MERK)) {
    if (MERK.test(blok)) {
      uit.push({ tekst: blok.slice(1, -1), vet: false, cursief: false, merk: blok.slice(2, -2) })
      continue
    }
    for (const deel of blok.split(/(\*\*|\*)/)) {
      if (deel === '**') vet = !vet
      else if (deel === '*') cursief = !cursief
      else if (deel) uit.push({ tekst: deel, vet, cursief })
    }
  }
  return uit
}

/** Een label dat naar een examen verwijst (proefexamen, oude examens, of een oude examenvraag in Z2) krijgt de opvallende kleur. */
export const isExamenMerk = (merk: string) => /^(proefexamen|oude examens|fysiologie|morfologie|hematologie|biofysica)/i.test(merk)

/** Wat de lezer na het ontleden ziet; voor de controle op ruwe markdown. */
export const getoond = (tekst: string) => ontleed(tekst).map((s) => s.tekst).join('')
