// Histologie van bloed- en lymfevaten (H14) en de lymfestammen (H13) als tabellen in code.

export const SEC_H = {
  capTypes: 'bl14-drie-types-capillairen',
  capBouw: 'bl14-algemene-bouw',
  lagen: 'bl14-grotere-bloedvaten-de-drie-lagen',
  coupe: 'bl14-arterie-of-vene-op-een-coupe',
  arteries: 'bl14-arteries',
  venen: 'bl14-venen',
  lymfevaten: 'bl14-lymfevaten',
  ava: 'bl14-arterioveneuze-anastomosen',
  thoracicus: 'bl13-ductus-thoracicus',
  dexter: 'bl13-ductus-lymphaticus-dexter',
} as const

export type CapType = 'continu' | 'gefenestreerd' | 'sinusoidaal'
export const CAP_NAAM: Record<CapType, string> = { continu: 'continu', gefenestreerd: 'gefenestreerd', sinusoidaal: 'sinusoïdaal (discontinu)' }
export const CAP_TYPES: CapType[] = ['continu', 'gefenestreerd', 'sinusoidaal']

/** De tabel van de drie types (rij = kenmerk). */
export const CAP_KENMERKEN: { kenmerk: string; waarden: Record<CapType, string> }[] = [
  { kenmerk: 'endotheel', waarden: { continu: 'gesloten endotheel zonder fenestraties, met veel fasciae occludentes (tight junctions)', gefenestreerd: 'fenestrae tot 100 nm, in groepjes', sinusoidaal: 'spleten tussen de cellen en grote poriën zonder membraan' } },
  { kenmerk: 'afsluiting', waarden: { continu: 'geen openingen om af te sluiten', gefenestreerd: 'een ultradun diafragma over de fenestrae (behalve in de glomerulus)', sinusoidaal: 'openingen zonder enige afsluiting' } },
  { kenmerk: 'lamina basalis', waarden: { continu: 'een continue lamina basalis zonder fenestrae in het endotheel', gefenestreerd: 'een continue lamina basalis onder een endotheel met fenestrae', sinusoidaal: 'een discontinue of afwezige lamina basalis' } },
  { kenmerk: 'diameter', waarden: { continu: 'een diameter van 7–9 µm en een gesloten wand', gefenestreerd: 'een diameter van 7–9 µm en fenestrae in de wand', sinusoidaal: 'een diameter van 15–40 µm' } },
  { kenmerk: 'transport', waarden: { continu: 'transport vooral actief, doorheen de cel (vesikels)', gefenestreerd: 'transport vooral passief, door de fenestrae', sinusoidaal: 'vrije uitwisseling, ook van eiwitten en cellen' } },
]
/** Organen en hun capillairtype (alleen wat de samenvatting eenduidig noemt). */
export const CAP_ORGANEN: { orgaan: string; type: CapType; extra?: string }[] = [
  { orgaan: 'de hersenen', type: 'continu', extra: 'met veel tight junctions (fasciae occludentes): de basis van de bloed-hersenbarrière' },
  { orgaan: 'skeletspier', type: 'continu' },
  { orgaan: 'de huid (bindweefsel)', type: 'continu' },
  { orgaan: 'de long (bindweefsel)', type: 'continu' },
  { orgaan: 'de darm (bv. het colon)', type: 'gefenestreerd', extra: 'voor de opname van nutriënten' },
  { orgaan: 'het pancreas', type: 'gefenestreerd' },
  { orgaan: 'de nier', type: 'gefenestreerd', extra: 'in de glomerulus zelfs volledig open, zonder diafragma' },
  { orgaan: 'de lever', type: 'sinusoidaal' },
  { orgaan: 'de milt', type: 'sinusoidaal' },
  { orgaan: 'het beenmerg', type: 'sinusoidaal' },
]
/** De klassieker: welk kenmerk hebben de capillairen van de hersenen? */
export const HERSENEN_JUIST = 'continu endotheel met veel tight junctions (fasciae occludentes)'
export const HERSENEN_FOUT: { tekst: string; waarom: string }[] = [
  { tekst: 'gefenestreerd endotheel met een diafragma', waarom: 'Dat zijn gefenestreerde capillairen (darm, pancreas, endocriene organen), niet de hersenen.' },
  { tekst: 'gefenestreerd endotheel zonder diafragma', waarom: 'Volledig open fenestrae zijn typisch voor de glomerulus van de nier.' },
  { tekst: 'een onvolledige lamina basalis', waarom: 'Een discontinue lamina basalis hoort bij sinusoïdale capillairen (lever, milt, beenmerg).' },
  { tekst: 'grote poriën zonder membraan tussen de cellen', waarom: 'Dat zijn sinusoïdale capillairen, waar zelfs cellen doorheen kunnen.' },
]

export type Laag = 'intima' | 'media' | 'adventitia'
export const LAAG_NAAM: Record<Laag, string> = { intima: 'tunica intima', media: 'tunica media', adventitia: 'tunica adventitia' }
export const LAAG_INHOUD: { wat: string; laag: Laag }[] = [
  { wat: 'het endotheel (doorlopend met het endocard)', laag: 'intima' },
  { wat: 'de negatief geladen glycocalyx die trombocyten afstoot', laag: 'intima' },
  { wat: 'het subendotheliaal losmazig bindweefsel', laag: 'intima' },
  { wat: 'circulair gerangschikte gladde spiercellen, verbonden door gap junctions', laag: 'media' },
  { wat: 'de lamellaire eenheden van de aorta (gladde spiercel tussen twee lagen elastinevezels)', laag: 'media' },
  { wat: 'myofibroblasten die collageen maken', laag: 'adventitia' },
  { wat: 'de vasa vasorum', laag: 'adventitia' },
  { wat: 'de vasa lymphatica vasorum', laag: 'adventitia' },
  { wat: 'de niet-gemyeliniseerde postganglionaire orthosympathische zenuwvezels', laag: 'adventitia' },
]

/** Arterie tegenover vene van vergelijkbare grootte op een coupe. */
export const COUPE: { kenmerk: string; arterie: string; vene: string }[] = [
  { kenmerk: 'wand', arterie: 'een dikkere wand', vene: 'een dunnere wand' },
  { kenmerk: 'lumen', arterie: 'een kleiner, rond lumen', vene: 'een groter, onregelmatig of dichtgevallen lumen' },
  { kenmerk: 'dikste laag', arterie: 'de media is de dikste laag', vene: 'de adventitia is de dikste laag' },
  { kenmerk: 'lamina elastica interna', arterie: 'een duidelijke lamina elastica interna', vene: 'een zwakke of afwezige lamina elastica interna' },
  { kenmerk: 'kleppen', arterie: 'geen kleppen', vene: 'kleppen (in de ledematen), uitstulpingen van de intima' },
  { kenmerk: 'vasa vasorum', arterie: 'relatief minder vasa vasorum', vene: 'relatief meer vasa vasorum (zuurstofarm bloed in het lumen)' },
]

export type ArterieType = 'elastisch' | 'musculeus' | 'arteriool'
export const ARTERIE_TYPE_NAAM: Record<ArterieType, string> = { elastisch: 'elastische arterie', musculeus: 'musculeuze arterie', arteriool: 'arteriool' }
export const ARTERIE_TYPES: { kenmerk: string; type: ArterieType }[] = [
  { kenmerk: 'de aorta en haar hoofdtakken, geel van kleur', type: 'elastisch' },
  { kenmerk: 'een media uit gevensterde elastische membranen', type: 'elastisch' },
  { kenmerk: 'de windketelfunctie', type: 'elastisch' },
  { kenmerk: 'een diameter van 500 µm tot meerdere mm', type: 'musculeus' },
  { kenmerk: 'een media met tot 40 spierlagen', type: 'musculeus' },
  { kenmerk: 'de verdeling van het bloed naar de organen', type: 'musculeus' },
  { kenmerk: 'een diameter kleiner dan 500 µm', type: 'arteriool' },
  { kenmerk: 'precapillaire sfincters', type: 'arteriool' },
  { kenmerk: 'de weerstand en de sterkste drukval', type: 'arteriool' },
]

/** Lymfehaarvaten: wat klopt en wat niet. */
export const LYMFE_WEL = [
  'ze beginnen blind in de weefsels',
  'ze hebben één laag endotheel',
  'ze hebben een onvolledige lamina basalis',
  'de uiteinden van de endotheelcellen overlappen elkaar',
  'verankerende filamenten trekken ze open als het interstitium opzwelt',
]
export const LYMFE_NIET: { tekst: string; waarom: string }[] = [
  { tekst: 'ze hebben kleppen in de haarvaten zelf', waarom: 'In de lymfehaarvaten zelf zijn er geen kleppen; pas de grotere lymfevaten hebben er.' },
  { tekst: 'ze hebben een dikke, continue lamina basalis', waarom: 'De lamina basalis is net onvolledig: zo kunnen eiwitten, vetten en cellen binnen.' },
  { tekst: 'ze vormen een gesloten kringloop met een eigen pomp', waarom: 'Het lymfestelsel is unidirectioneel en heeft geen centrale pomp.' },
]

/** Lymfestammen: welk gebied draineert waarheen. */
export const LYMFE_GEBIED: { gebied: string; ductus: 'thoracicus' | 'dexter' }[] = [
  { gebied: 'de linker arm', ductus: 'thoracicus' },
  { gebied: 'beide benen', ductus: 'thoracicus' },
  { gebied: 'de darm (ook het gebied van de a. mesenterica inferior)', ductus: 'thoracicus' },
  { gebied: 'de linkerhelft van hoofd en hals', ductus: 'thoracicus' },
  { gebied: 'de buik- en borstkaswand', ductus: 'thoracicus' },
  { gebied: 'de rechter arm', ductus: 'dexter' },
  { gebied: 'de rechterhelft van hoofd en hals', ductus: 'dexter' },
  { gebied: 'de rechterhelft van de thorax', ductus: 'dexter' },
  { gebied: 'de facies diaphragmatica van de lever', ductus: 'dexter' },
]
export const DUCTUS_NAAM = { thoracicus: 'ductus thoracicus', dexter: 'ductus lymphaticus dexter' } as const
export const DUCTUS_UITMONDING = { thoracicus: 'de linker veneuze hoek (v. jugularis interna + v. subclavia links)', dexter: 'de rechter veneuze hoek (v. brachiocephalica dextra)' } as const
