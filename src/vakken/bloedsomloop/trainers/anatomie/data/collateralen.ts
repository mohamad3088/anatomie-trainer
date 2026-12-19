// Collaterale circulaties uit H13 (sectie "Collaterale circulaties", "Het azygossysteem", "Aorta descendens
// thoracalis", "Truncus coeliacus", "A. mesenterica inferior", "A. iliaca externa"). Alleen wat de samenvatting noemt.

export const SEC_COLL = 'bl13-collaterale-circulaties'

/** Cavo-cavale wegen bij een afgesloten v. cava inferior: het bloed van het onderlichaam zoekt de v. cava superior. */
export const CAVOCAVAAL: { naam: string; pad: string[] }[] = [
  { naam: 'het azygossysteem', pad: ['v. lumbalis ascendens', 'v. azygos', 'v. cava superior'] },
  { naam: 'de diepe buikwand', pad: ['v. epigastrica inferior', 'v. epigastrica superior', 'v. thoracica interna', 'v. brachiocephalica', 'v. cava superior'] },
  { naam: 'het oppervlakkige net van de buikwand', pad: ['v. epigastrica superficialis', 'v. thoracoepigastrica', 'v. axillaris'] },
]
/** Venen die bijdragen aan de cavo-cavale omleiding, met hun rol. */
export const CAVO_BIJ: { vene: string; rol: string }[] = [
  { vene: 'v. lumbalis ascendens', rol: 'vormt het begin van het azygossysteem, verbonden met het cavasysteem' },
  { vene: 'v. azygos', rol: 'stijgt rechts op en mondt op T4 uit in de v. cava superior' },
  { vene: 'v. hemiazygos', rol: 'stijgt links op en mondt uit in de v. azygos' },
  { vene: 'v. epigastrica inferior', rol: 'verbindt via de buikwand de v. iliaca externa met de v. epigastrica superior' },
  { vene: 'v. epigastrica superior', rol: 'loopt in de rectusschede naar de v. thoracica interna' },
  { vene: 'v. thoracica interna', rol: 'brengt het buikwandbloed naar de v. brachiocephalica' },
  { vene: 'v. thoracoepigastrica', rol: 'loopt als oppervlakkige buikwandvene naar de v. axillaris' },
  { vene: 'v. epigastrica superficialis', rol: 'loopt als oppervlakkige buikwandvene naar de v. thoracoepigastrica' },
]
/** Venen die NIET bijdragen bij een afgesloten VCI: porto-systemische verbindingen of portale venen. */
export const CAVO_NIET: { vene: string; waarom: string }[] = [
  { vene: 'v. rectalis inferior', waarom: 'een porto-systemische verbinding in het rectum (hemorroïden bij portale hypertensie), geen weg naar de v. cava superior' },
  { vene: 'v. rectalis superior', waarom: 'een portale vene (via de v. mesenterica inferior naar de v. portae)' },
  { vene: 'vv. paraumbilicales', waarom: 'de omleiding van de v. portae naar de buikwand (caput medusae), niet van de v. cava inferior' },
  { vene: 'v. gastrica sinistra', waarom: 'een portale vene: de omleiding via de slokdarm hoort bij een afgesloten v. portae' },
]

/** Portocavale shunts bij een afgesloten v. portae (bv. levercirrose). */
export const PORTOCAVAAL: { plaats: string; porta: string; cava: string; klinisch: string }[] = [
  { plaats: 'de slokdarm', porta: 'vv. gastricae/esophageae', cava: 'v. azygos', klinisch: 'slokdarmvarices (levensgevaarlijke bloedingen)' },
  { plaats: 'het rectum', porta: 'v. rectalis superior', cava: 'vv. rectales media en inferior', klinisch: 'hemorroïden' },
  { plaats: 'de navel', porta: 'vv. paraumbilicales (resten van de v. umbilicalis)', cava: 'oppervlakkige buikwandvenen', klinisch: 'caput medusae' },
]
/** Venen die aan geen enkele portocavale shunt deelnemen (afleiders bij "welke vene draagt bij"). */
export const PORTO_NIET: { vene: string; waarom: string }[] = [
  { vene: 'v. saphena parva', waarom: 'een oppervlakkige beenvene naar de v. poplitea' },
  { vene: 'v. cephalica', waarom: 'een oppervlakkige armvene naar de v. subclavia' },
  { vene: 'v. testicularis dextra', waarom: 'mondt rechtstreeks uit in de v. cava inferior' },
  { vene: 'v. suprarenalis dextra', waarom: 'mondt rechtstreeks uit in de v. cava inferior' },
  { vene: 'v. jugularis interna', waarom: 'draineert hoofd en hals naar de v. brachiocephalica' },
]

/** Arteriële anastomosen die de samenvatting noemt. */
export const ANASTOMOSEN: { verbinding: string; tussen: string; sectie: string }[] = [
  { verbinding: 'a. pancreaticoduodenalis superior en inferior', tussen: 'de truncus coeliacus en de a. mesenterica superior', sectie: 'bl13-a-mesenterica-superior' },
  { verbinding: 'aa. intercostales posteriores en a. thoracica interna', tussen: 'de aorta descendens en de a. subclavia: de omweg rond een coarctatio aortae', sectie: 'bl13-aorta-descendens-thoracalis' },
  { verbinding: 'a. epigastrica superior en inferior', tussen: 'de a. thoracica interna en de a. iliaca externa, in de rectusschede', sectie: 'bl13-a-iliaca-externa' },
  { verbinding: 'de arcade van Riolan', tussen: 'de a. colica sinistra (a. mesenterica inferior) en de andere colica\'s (a. mesenterica superior)', sectie: 'bl13-a-mesenterica-inferior' },
]
