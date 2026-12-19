// Welke arterie bevloeit welk gebied (H13). Juist antwoord en afleiders zijn knopen uit de graaf; de fout bij een
// afleider volgt uit het `gebied` van die knoop. Afleiders zijn zo gekozen dat ze het gebied volgens de samenvatting
// NIET bevloeien (geen naburige arteries die er ook bloed naartoe sturen).

export type Bevloeiing = {
  gebied: string
  /** knoop-id van de arterie die het gebied bevloeit (bij paren: de rechter; de vraag gebruikt de naam zonder kant) */
  juist: string
  afleiders: string[]
  /** eigen vraagtekst (anders "Welke arterie bevloeit <gebied>?") */
  vraag?: string
  uitleg?: string
}

export const BEVLOEIING: Bevloeiing[] = [
  { gebied: 'de maagfundus (bovenste deel)', juist: 'a-gastricae-breves', afleiders: ['a-gastrica-sin', 'a-gastroepiploica-sin', 'a-gastroduodenalis', 'a-gastroepiploica-dex', 'a-gastrica-dex'],
    vraag: 'Een patiënt bloedt uit de bovenste maagfundus. Welke arterie bloedt?', uitleg: 'De aa. gastricae breves gaan van de a. lienalis naar de maagfundus: een klassieker.' },
  { gebied: 'het onderste deel van de slokdarm en het bovenste deel van de kleine curvatuur', juist: 'a-gastrica-sin', afleiders: ['a-gastroduodenalis', 'a-gastricae-breves', 'a-gastroepiploica-sin', 'a-hepatica-propria'] },
  { gebied: 'de bulbus duodeni', juist: 'a-gastroduodenalis', afleiders: ['a-gastrica-sin', 'a-gastricae-breves', 'a-colica-media', 'a-lienalis'],
    vraag: 'Een ulcus duodeni aan de achterwand van de bulbus erodeert een arterie: een levensgevaarlijke bloeding. Welke arterie?', uitleg: 'De a. gastroduodenalis loopt achter de pylorus en het begin van het duodenum.' },
  { gebied: 'de milt', juist: 'a-lienalis', afleiders: ['a-hepatica-comm', 'a-gastrica-sin', 'a-ams', 'a-renalis-s'] },
  { gebied: 'de galblaas', juist: 'a-cystica', afleiders: ['a-gastroduodenalis', 'a-gastrica-dex', 'a-pd-sup'] },
  { gebied: 'de lever', juist: 'a-hepatica-propria', afleiders: ['a-gastroduodenalis', 'a-gastrica-dex', 'a-lienalis'] },
  { gebied: 'het colon descendens', juist: 'a-colica-sin', afleiders: ['a-colica-media', 'a-colica-dextra', 'a-ileocolica', 'a-sigmoideae'],
    vraag: 'Een embool sluit de arterie van het colon descendens af. Welke arterie?' },
  { gebied: 'het colon transversum', juist: 'a-colica-media', afleiders: ['a-colica-dextra', 'a-ileocolica', 'a-sigmoideae', 'a-rectalis-sup'] },
  { gebied: 'het colon ascendens', juist: 'a-colica-dextra', afleiders: ['a-colica-sin', 'a-sigmoideae', 'a-colica-media'] },
  { gebied: 'het caecum en de appendix', juist: 'a-ileocolica', afleiders: ['a-colica-dextra', 'a-colica-media', 'a-colica-sin'] },
  { gebied: 'het colon sigmoideum', juist: 'a-sigmoideae', afleiders: ['a-colica-sin', 'a-rectalis-sup', 'a-colica-media', 'a-ileocolica'] },
  { gebied: 'het bovenste deel van het rectum', juist: 'a-rectalis-sup', afleiders: ['a-rectalis-media-d', 'a-rectalis-inf-d', 'a-sigmoideae'] },
  { gebied: 'het rectum ter hoogte van de bekkenbodem', juist: 'a-rectalis-media-d', afleiders: ['a-rectalis-sup', 'a-sigmoideae', 'a-vesicalis-inf-d'] },
  { gebied: 'de neusholte', juist: 'a-sphenopalatina-d', afleiders: ['a-infraorbitalis-d', 'a-alveolaris-sup-post-d', 'a-meningea-media-d', 'a-lingualis-d'],
    vraag: 'Welke arterie is de belangrijkste arterie van de neusholte?', uitleg: 'De a. sphenopalatina (sfenomaxillair deel van de a. maxillaris) komt via het foramen sphenopalatinum in de neusholte, aangevuld door de aa. ethmoidales uit de a. ophthalmica.' },
  { gebied: 'het harde verhemelte', juist: 'a-palatina-major-d', afleiders: ['a-sphenopalatina-d', 'a-infraorbitalis-d', 'a-alveolaris-inf-d'] },
  { gebied: 'de tanden van de onderkaak', juist: 'a-alveolaris-inf-d', afleiders: ['a-alveolaris-sup-post-d', 'a-infraorbitalis-d', 'a-meningea-media-d'] },
  { gebied: 'de dura', juist: 'a-meningea-media-d', afleiders: ['a-alveolaris-inf-d', 'a-temporalis-superf-d', 'a-occipitalis-d'],
    vraag: 'Na een temporale schedelfractuur ontstaat een epiduraal hematoom. Welke arterie is gescheurd?', uitleg: 'De a. meningea media komt via het foramen spinosum de schedel binnen en loopt extraduraal.' },
  { gebied: 'de retina', juist: 'a-centralis-retinae-d', afleiders: ['a-lacrimalis-d', 'a-supraorbitalis-d', 'a-ethm-ant-d'] },
  { gebied: 'de traanklier', juist: 'a-lacrimalis-d', afleiders: ['a-centralis-retinae-d', 'a-supraorbitalis-d', 'a-ethm-post-d'] },
  { gebied: 'de bovenpool van de schildklier', juist: 'a-thyroidea-sup-d', afleiders: ['a-thyroidea-inf-d', 'a-laryngea-sup-d', 'a-lingualis-d'] },
  { gebied: 'de onderpool van de schildklier', juist: 'a-thyroidea-inf-d', afleiders: ['a-thyroidea-sup-d', 'a-laryngea-sup-d', 'a-vertebralis-d'] },
  { gebied: 'de binnenzijde van de larynx', juist: 'a-laryngea-sup-d', afleiders: ['a-lingualis-d', 'a-facialis-d', 'a-occipitalis-d'] },
  { gebied: 'de femurkop', juist: 'a-acetabularis-d', afleiders: ['a-glutea-sup-d', 'a-circumflexa-ilium-d', 'a-epigastrica-inf-d'],
    vraag: 'Na een subcapitale heupfractuur blijft maar één kleine arterie over voor de femurkop. Welke?', uitleg: 'Alleen de r. acetabularis (a. obturatoria) loopt nog langs het lig. capitis femoris: risico op kopnecrose.' },
  { gebied: 'de uterus', juist: 'a-uterina-d', afleiders: ['a-vesicalis-inf-d', 'a-rectalis-media-d', 'a-obturatoria-d', 'a-umbilicalis-d'] },
  { gebied: 'de blaas, de prostaat en de zaadblaasjes', juist: 'a-vesicalis-inf-d', afleiders: ['a-rectalis-media-d', 'a-glutea-inf-d', 'a-obturatoria-d'] },
  { gebied: 'de m. gluteus maximus', juist: 'a-glutea-inf-d', afleiders: ['a-obturatoria-d', 'a-iliolumbalis-d', 'a-pudenda-int-d'] },
  { gebied: 'het achterhoofd', juist: 'a-occipitalis-d', afleiders: ['a-temporalis-superf-d', 'a-facialis-d', 'a-lingualis-d'] },
  { gebied: 'de nier', juist: 'a-renalis-d', afleiders: ['a-suprarenalis-media-d', 'a-testicularis-d', 'a-lumbales'] },
]

/** "Welke arterie bevloeit … NIET?": de arteries die wel bloed sturen (met hun weg) en de klassieke die het niet doet. */
export type NietBevloeiing = {
  gebied: string
  wel: { id: string; via: string }[]
  niet: { id: string; uitleg: string }
  sectie: string
}

export const NIET_BEVLOEIING: NietBevloeiing[] = [
  {
    gebied: 'het pancreas',
    wel: [
      { id: 'a-lienalis', via: 'via de rr. pancreatici' },
      { id: 'a-gastroduodenalis', via: 'via de a. pancreaticoduodenalis superior' },
      { id: 'a-ams', via: 'via de a. pancreaticoduodenalis inferior' },
    ],
    niet: { id: 'a-gastrica-sin', uitleg: 'De a. gastrica sinistra loopt langs de kleine curvatuur en naar de onderste slokdarm; ze geeft geen tak aan het pancreas.' },
    sectie: 'bl13-truncus-coeliacus',
  },
  {
    gebied: 'de bijnier',
    wel: [
      { id: 'a-phrenica-inf-d', via: 'via de a. suprarenalis superior' },
      { id: 'a-aorta-abd', via: 'via de a. suprarenalis media, rechtstreeks uit de aorta' },
      { id: 'a-renalis-d', via: 'via de a. suprarenalis inferior' },
    ],
    niet: { id: 'a-lienalis', uitleg: 'De bijnier krijgt drie arteries: superior (a. phrenica inferior), media (aorta) en inferior (a. renalis). De a. lienalis geeft geen tak aan de bijnier.' },
    sectie: 'bl13-pare-viscerale-takken-nieren-bijnieren-gonaden',
  },
  {
    gebied: 'de neusholte',
    wel: [
      { id: 'a-sphenopalatina-d', via: 'de belangrijkste arterie, via het foramen sphenopalatinum' },
      { id: 'a-ethm-ant-d', via: 'uit de a. ophthalmica, via haar foramen' },
      { id: 'a-ethm-post-d', via: 'uit de a. ophthalmica, via haar foramen' },
    ],
    niet: { id: 'a-infraorbitalis-d', uitleg: 'De a. infraorbitalis gaat door de canalis infraorbitalis naar het gelaat en de voorste boventanden; volgens de cursus bevloeit ze de neusholte niet.' },
    sectie: 'bl13-a-carotis-externa',
  },
]
