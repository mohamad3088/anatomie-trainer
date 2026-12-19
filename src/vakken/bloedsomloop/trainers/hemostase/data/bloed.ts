// Bloedgroepen en bloedcellen (H15). Compatibiliteit wordt afgeleid uit antigenen en antistoffen, niet opgezocht:
// de test vergelijkt de afleiding met de tabel van de samenvatting.

export type ABO = 'O' | 'A' | 'B' | 'AB'
export type Bloedgroep = { abo: ABO; rh: boolean }

export const ABO_GROEPEN: ABO[] = ['O', 'A', 'B', 'AB']
export const BLOEDGROEPEN: Bloedgroep[] = ABO_GROEPEN.flatMap((abo) => [true, false].map((rh) => ({ abo, rh })))

export const BG_SECTIE = 'bl15-bloedgroepen'

/** Antigenen op de rode bloedcel. */
export const antigenen = (abo: ABO): ('A' | 'B')[] => (abo === 'AB' ? ['A', 'B'] : abo === 'O' ? [] : [abo])
/** Natuurlijke antistoffen in het plasma: tegen de antigenen die de persoon zelf niet heeft. */
export const antistoffen = (abo: ABO): ('A' | 'B')[] => (['A', 'B'] as const).filter((x) => !antigenen(abo).includes(x))

export const naam = (g: Bloedgroep) => `${g.abo} rhesus ${g.rh ? 'positief' : 'negatief'}`
export const kort = (g: Bloedgroep) => `${g.abo}${g.rh ? '+' : '−'}`

/** Rode bloedcellen: de ontvanger mag geen antistoffen hebben tegen de antigenen op de donorcellen; rhesus negatief alleen negatief. */
export function erysOk(donor: Bloedgroep, ontvanger: Bloedgroep): boolean {
  const abo = antigenen(donor.abo).every((ag) => !antistoffen(ontvanger.abo).includes(ag))
  const rh = !donor.rh || ontvanger.rh
  return abo && rh
}

/**
 * Plasma (alleen ABO): de antistoffen in het donorplasma mogen niet gericht zijn tegen de antigenen van de ontvanger.
 * Afgeleid uit hetzelfde principe; de samenvatting geeft geen plasmatabel (zie TWIJFELS.md).
 */
export function plasmaOk(donor: ABO, ontvanger: ABO): boolean {
  return antistoffen(donor).every((ab) => !antigenen(ontvanger).includes(ab))
}

/** Van welke ABO-groepen mag deze ontvanger erytrocyten krijgen? (in vaste volgorde A, B, AB, O zoals de samenvatting) */
export const VOLGORDE_TEKST: ABO[] = ['A', 'B', 'AB', 'O']
export const erysAboVan = (ontvanger: ABO) => VOLGORDE_TEKST.filter((d) => erysOk({ abo: d, rh: false }, { abo: ontvanger, rh: true }))
export const plasmaAboVan = (ontvanger: ABO) => VOLGORDE_TEKST.filter((d) => plasmaOk(d, ontvanger))

export function lijstTekst(groepen: ABO[]): string {
  if (groepen.length === 1) return `alleen ${groepen[0]}`
  return groepen.slice(0, -1).join(', ') + ' en ' + groepen[groepen.length - 1]
}
export const rhTekst = (ontvangerRh: boolean) => (ontvangerRh ? 'rhesus positief en negatief' : 'alleen rhesus negatief')

/** De tabel van de samenvatting (bl15-bloedgroepen), letterlijk: ontvanger → mag rode bloedcellen krijgen van. */
export const TABEL_SAMENVATTING: Record<ABO, ABO[]> = { O: ['O'], A: ['A', 'O'], B: ['B', 'O'], AB: ['A', 'B', 'AB', 'O'] }

// ---------------------------------------------------------------- bloedcellen

export const BLOED = {
  /** bloedvolume als fractie van het lichaamsgewicht (1 kg ≈ 1 l) */
  fractieGewicht: 0.08,
  hematocriet: 45,
  plasma: 55,
  rbcLevensduur: 120,
  plaatjeLevensduur: 10,
  rbcDiameter: 7,
  sectieWat: 'bl15-wat-is-bloed',
  sectieHct: 'bl15-plasma-en-bloedcellen-de-hematocriet',
}

export const bloedvolume = (kg: number) => kg * BLOED.fractieGewicht

/** Hematopoëse: periode → plaats (tabel in bl15-waar-gebeurt-de-hematopoese). */
export const HEMATOPOESE_PLAATS: { periode: string; plaats: string }[] = [
  { periode: 'prenataal (eerst)', plaats: 'de dooierzak' },
  { periode: 'prenataal (daarna)', plaats: 'de lever en de milt' },
  { periode: 'bij de pasgeborene', plaats: 'al het beenmerg (wervels, sternum, dijen, ribben, scheenbeen)' },
  { periode: 'bij de volwassene', plaats: 'het rode merg van sternum, wervels, ribben, clavicula, schedel, bekken, proximale humerus en femur' },
]

/** Groeifactoren zoals de samenvatting ze noemt. */
export const GROEIFACTOREN: { naam: string; lijn: string; sectie: string; uitleg: string }[] = [
  { naam: 'erytropoëtine (EPO)', lijn: 'de rode bloedcellen (erytropoëse)', sectie: 'bl15-regeling-erytropoetine-epo', uitleg: 'EPO is de belangrijkste regulator van de erytropoëse (gemaakt door de nier als reactie op hypoxie).' },
  { naam: 'trombopoëtine (TPO)', lijn: 'de megakaryocyten en dus de bloedplaatjes (trombopoëse)', sectie: 'bl15-trombopoese', uitleg: 'TPO stimuleert de rijping van megakaryoblast tot megakaryocyt (endomitose), die uiteenvalt in bloedplaatjes.' },
]
