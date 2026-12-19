// De vaatboom van H13 (arterieel en veneus), het hart en de coronairen van H12 als één gerichte graaf in code.
// Een tak loopt in de stroomrichting van het bloed: arteries van het hart weg, venen naar het hart toe.
// Elke knoop draagt zijn sectie uit samenvatting.json; `gebied` = wat hij bevloeit of draineert (uit de samenvatting).
// Paren (links/rechts) worden twee knopen met id-achtervoegsel -d / -s. De graaf is acyclisch: venen → rechterhart →
// longen → linkerhart → arteries. De r. interventricularis posterior hangt af van de dominantie en staat in coronair.ts.

export type Kant = 'd' | 's'
export type Soort = 'hart' | 'arterie' | 'vene' | 'orgaan'
export type Knoop = {
  id: string
  naam: string
  /** naam zonder kant (dextra/sinistra/rechts/links) */
  kaal: string
  soort: Soort
  sectie: string
  gebied?: string
  kant?: Kant
  /** id zonder kant (voor het spiegelen naar de andere kant) */
  basis?: string
  /** deel van de a. maxillaris (kaakdeel, spierdeel, sfenomaxillair deel) */
  deel?: string
  /** uitmonding wisselt volgens de samenvatting: niet als begin of doel van een route */
  variabel?: boolean
}

type PerKant = string | { d: string; s: string }
type Extra = { gebied?: string; paar?: boolean; deel?: string; variabel?: boolean }

const KNOPEN = new Map<string, Knoop>()
const TAKKEN: [string, string][] = []
const PAAR = new Set<string>()

const kantNaam = (naam: string, k: Kant) => {
  const lat = k === 'd' ? 'dextra' : 'sinistra'
  if (naam.includes('{k}')) return naam.replace('{k}', lat)
  if (/^[av]\. /.test(naam)) return `${naam} ${lat}`
  return `${naam} (${k === 'd' ? 'rechts' : 'links'})`
}

function voegToe(soort: Soort, id: string, naam: string, buur: PerKant | null, sectie: string, x: Extra, richting: 'ouder' | 'afvoer') {
  const gepaard = x.paar || (typeof buur === 'string' && PAAR.has(buur)) || (buur !== null && typeof buur === 'object')
  const tak = (eigen: string, b: string) => TAKKEN.push(richting === 'ouder' ? [b, eigen] : [eigen, b])
  if (!gepaard) {
    KNOPEN.set(id, { id, naam, kaal: naam, soort, sectie, gebied: x.gebied, deel: x.deel, variabel: x.variabel })
    if (buur) tak(id, buur as string)
    return
  }
  PAAR.add(id)
  for (const k of ['d', 's'] as Kant[]) {
    const eigen = `${id}-${k}`
    KNOPEN.set(eigen, { id: eigen, naam: kantNaam(naam, k), kaal: naam.replace(' {k}', ''), soort, sectie, gebied: x.gebied, kant: k, basis: id, deel: x.deel, variabel: x.variabel })
    if (buur === null) continue
    const b = typeof buur === 'object' ? buur[k] : PAAR.has(buur) ? `${buur}-${k}` : buur
    tak(eigen, b)
  }
}
/** arterie (of hartdeel/orgaan) met de ouder waaruit ze ontspringt */
const A = (id: string, naam: string, ouder: PerKant | null, sectie: string, x: Extra = {}) => voegToe('arterie', id, naam, ouder, sectie, x, 'ouder')
/** vene met de vene waarin ze uitmondt */
const V = (id: string, naam: string, afvoer: PerKant | null, sectie: string, x: Extra = {}) => voegToe('vene', id, naam, afvoer, sectie, x, 'afvoer')
const H = (id: string, naam: string, sectie: string, soort: Soort = 'hart') => KNOPEN.set(id, { id, naam, kaal: naam, soort, sectie })
const pijl = (van: string, naar: string) => TAKKEN.push([van, naar])

// ---- secties ----
const S = {
  bouwplan: 'bl12-bouwplan-twee-pompen-in-serie',
  ra: 'bl12-rechter-atrium-en-septum-interatriale',
  la: 'bl12-linker-atrium',
  rv: 'bl12-rechter-ventrikel-tricuspidalisklep-pulmonaliskl',
  lv: 'bl12-linker-ventrikel-mitralisklep-aortaklep',
  cor: 'bl12-de-coronaire-circulatie',
  corVeneus: 'bl12-veneuze-drainage-van-het-hart',
  aorta: 'bl13-de-aorta',
  ccom: 'bl13-hoofd-en-hals-de-a-carotis-communis',
  cext: 'bl13-a-carotis-externa',
  cint: 'bl13-a-carotis-interna',
  subcl: 'bl13-bovenste-lidmaat-en-thoraxwand-de-a-subclavia',
  thor: 'bl13-aorta-descendens-thoracalis',
  abd: 'bl13-aorta-abdominalis',
  coel: 'bl13-truncus-coeliacus',
  ams: 'bl13-a-mesenterica-superior',
  ami: 'bl13-a-mesenterica-inferior',
  paar: 'bl13-pare-viscerale-takken-nieren-bijnieren-gonaden',
  ilia: 'bl13-bekken-de-aa-iliacae',
  iint: 'bl13-a-iliaca-interna',
  iext: 'bl13-a-iliaca-externa',
  vcs: 'bl13-v-cava-superior',
  azy: 'bl13-het-azygossysteem',
  vci: 'bl13-v-cava-inferior',
  porta: 'bl13-v-portae-hepatis',
  been: 'bl13-venen-van-bekken-en-been',
  long: 'bl13-de-longcirculatie',
} as const
export const SECTIE = S

// ---- hart en longen ----
H('h-auricula-sinistra', 'auricula sinistra (linker hartoortje)', S.la)
H('h-la', 'linker atrium', S.la)
H('h-lv', 'linker ventrikel', S.lv)
H('h-ra', 'rechter atrium', S.ra)
H('h-rv', 'rechter ventrikel', S.rv)
H('h-sinus-coronarius', 'sinus coronarius', S.corVeneus, 'vene')
H('o-longen', 'longcapillairen', S.long, 'orgaan')
H('o-lever', 'lever (sinusoïden)', S.porta, 'orgaan')
pijl('h-auricula-sinistra', 'h-la')
pijl('h-la', 'h-lv')
pijl('h-ra', 'h-rv')

// ---- longcirculatie ----
A('a-truncus-pulm', 'truncus pulmonalis', 'h-rv', S.long)
A('a-pulm', 'a. pulmonalis {k}', 'a-truncus-pulm', S.long, { paar: true, gebied: 'de long aan haar kant' })
pijl('a-pulm-d', 'o-longen')
pijl('a-pulm-s', 'o-longen')
V('v-pulmonales', 'vv. pulmonales', 'h-la', S.long)
pijl('o-longen', 'v-pulmonales')

// ---- aorta en coronairen ----
A('a-aorta-asc', 'aorta ascendens', 'h-lv', S.aorta)
A('a-rca', 'a. coronaria dextra', 'a-aorta-asc', S.cor, { gebied: 'het rechterhart, de conus en meestal het dorsale deel van het septum en de onderwand van de linker ventrikel' })
A('a-lca', 'a. coronaria sinistra (hoofdstam)', 'a-aorta-asc', S.cor, { gebied: 'het grootste deel van het linkerhart' })
A('a-lad', 'r. interventricularis anterior (LAD)', 'a-lca', S.cor, { gebied: 'de voorwand van de linker ventrikel en het voorste septum, in de sulcus interventricularis anterior' })
A('a-cx', 'r. circumflexus', 'a-lca', S.cor, { gebied: 'de laterale wand van de linker ventrikel, langs links in de sulcus coronarius' })
A('a-intermedius', 'r. intermedius', 'a-lca', S.cor)
A('a-diagonaal', 'diagonaaltakken', 'a-lad', S.cor, { gebied: 'de linker ventrikel (zijtakken van de LAD)' })
A('a-lateraal', 'lateraal- en inferolateraaltakken', 'a-cx', S.cor, { gebied: 'de linker ventrikel (zijtakken van de circumflex)' })

A('a-arcus', 'arcus aortae', 'a-aorta-asc', S.aorta)
A('a-tbc', 'truncus brachiocephalicus', 'a-arcus', S.aorta, { gebied: 'rechts het hoofd, de hals en de arm (via a. carotis communis en a. subclavia dextra)' })

// hoofd en hals
A('a-cc', 'a. carotis communis {k}', { d: 'a-tbc', s: 'a-arcus' }, S.ccom, { gebied: 'het hoofd en de hals aan haar kant' })
A('a-ci', 'a. carotis interna {k}', 'a-cc', S.cint, { gebied: 'de hersenen en het oog (geen takken in de hals)' })
A('a-ophth', 'a. ophthalmica {k}', 'a-ci', S.cint, { gebied: 'het oog en de orbita' })
A('a-centralis-retinae', 'a. centralis retinae', 'a-ophth', S.cint, { gebied: 'de retina' })
A('a-lacrimalis', 'a. lacrimalis', 'a-ophth', S.cint, { gebied: 'de traanklier' })
A('a-supraorbitalis', 'a. supraorbitalis', 'a-ophth', S.cint, { gebied: 'het voorhoofd boven de orbita' })
A('a-ethm-ant', 'a. ethmoidalis anterior', 'a-ophth', S.cint, { gebied: 'de neusholte (via haar foramen)' })
A('a-ethm-post', 'a. ethmoidalis posterior', 'a-ophth', S.cint, { gebied: 'de neusholte (via haar foramen)' })

A('a-ce', 'a. carotis externa {k}', 'a-cc', S.cext, { gebied: 'de hals, het gelaat, de wang- en kaakregio' })
A('a-thyroidea-sup', 'a. thyroidea superior', 'a-ce', S.cext, { gebied: 'de bovenpool van de schildklier' })
A('a-laryngea-sup', 'a. laryngea superior', 'a-thyroidea-sup', S.cext, { gebied: 'de binnenzijde van de larynx' })
A('a-lingualis', 'a. lingualis', 'a-ce', S.cext, { gebied: 'de tong' })
A('a-facialis', 'a. facialis', 'a-ce', S.cext, { gebied: 'het onderste deel van het gelaat, tot de mediale ooghoek' })
A('a-occipitalis', 'a. occipitalis', 'a-ce', S.cext, { gebied: 'het achterhoofd' })
A('a-auricularis-post', 'a. auricularis posterior', 'a-ce', S.cext, { gebied: 'de streek tussen oorschelp en proc. mastoideus' })
A('a-pharyngea-asc', 'a. pharyngea ascendens', 'a-ce', S.cext, { gebied: 'de farynx tot de schedelbasis' })
A('a-temporalis-superf', 'a. temporalis superficialis', 'a-ce', S.cext, { gebied: 'de slaapstreek (palpabel boven de jukboog)' })
A('a-maxillaris', 'a. maxillaris', 'a-ce', S.cext, { gebied: 'de kaak, de kauwspieren, de neusholte en het verhemelte' })
const KAAK = 'kaakdeel (mandibulair)'
const SPIER = 'spierdeel (pterygoïdaal)'
const SFENO = 'sfenomaxillair deel (pterygopalatinaal)'
A('a-auricularis-prof', 'a. auricularis profunda', 'a-maxillaris', S.cext, { deel: KAAK })
A('a-tympanica-ant', 'a. tympanica anterior', 'a-maxillaris', S.cext, { deel: KAAK })
A('a-alveolaris-inf', 'a. alveolaris inferior', 'a-maxillaris', S.cext, { deel: KAAK, gebied: 'de tanden van de onderkaak (canalis mandibulae)' })
A('a-meningea-media', 'a. meningea media', 'a-maxillaris', S.cext, { deel: KAAK, gebied: 'de dura, extraduraal via het foramen spinosum' })
A('a-masseterica', 'a. masseterica', 'a-maxillaris', S.cext, { deel: SPIER, gebied: 'de m. masseter' })
A('a-temporales-prof', 'aa. temporales profundae', 'a-maxillaris', S.cext, { deel: SPIER })
A('a-buccalis', 'a. buccalis', 'a-maxillaris', S.cext, { deel: SPIER })
A('a-alveolaris-sup-post', 'a. alveolaris superior posterior', 'a-maxillaris', S.cext, { deel: SFENO, gebied: 'de achterste boventanden en het slijmvlies van de sinus maxillaris' })
A('a-infraorbitalis', 'a. infraorbitalis', 'a-maxillaris', S.cext, { deel: SFENO, gebied: 'het gelaat onder de orbita en de voorste boventanden (niet de neusholte)' })
A('a-palatina-desc', 'a. palatina descendens', 'a-maxillaris', S.cext, { deel: SFENO, gebied: 'het verhemelte' })
A('a-palatina-major', 'a. palatina major', 'a-palatina-desc', S.cext, { gebied: 'het harde verhemelte' })
A('a-sphenopalatina', 'a. sphenopalatina', 'a-maxillaris', S.cext, { deel: SFENO, gebied: 'de neusholte (de belangrijkste arterie ervan)' })

// bovenste lidmaat en thoraxwand
A('a-subcl', 'a. subclavia {k}', { d: 'a-tbc', s: 'a-arcus' }, S.subcl, { gebied: 'het onderste deel van hals en nek en het bovenste lidmaat' })
A('a-vertebralis', 'a. vertebralis {k}', 'a-subcl', S.subcl, { gebied: 'via de a. basilaris de achterste hersenen (door de foramina transversaria)' })
A('a-thyrocervicalis', 'truncus thyrocervicalis', 'a-subcl', S.subcl, { gebied: 'de schildklier (onderpool), de hals en de schouder' })
A('a-thyroidea-inf', 'a. thyroidea inferior', 'a-thyrocervicalis', S.subcl, { gebied: 'de onderpool van de schildklier' })
A('a-cervicalis-asc', 'a. cervicalis ascendens', 'a-thyrocervicalis', S.subcl)
A('a-transversa-colli', 'a. transversa colli', 'a-thyrocervicalis', S.subcl)
A('a-suprascapularis', 'a. suprascapularis', 'a-thyrocervicalis', S.subcl)
A('a-thoracica-int', 'a. thoracica interna {k}', 'a-subcl', S.subcl, { gebied: 'de voorste thoraxwand (een takje in elke intercostaalruimte)' })
A('a-musculophrenica', 'a. musculophrenica', 'a-thoracica-int', S.subcl, { gebied: 'het diafragma en de onderste intercostaalruimten' })
A('a-epigastrica-sup', 'a. epigastrica superior', 'a-thoracica-int', S.subcl, { gebied: 'de rectusschede (anastomose met de a. epigastrica inferior)' })
A('a-costocervicalis', 'truncus costocervicalis', 'a-subcl', S.subcl, { gebied: 'de nek (dorsaal)' })
A('a-axillaris', 'a. axillaris {k}', 'a-subcl', S.subcl, { gebied: 'de schouder en de oksel' })
A('a-brachialis', 'a. brachialis {k}', 'a-axillaris', S.subcl, { gebied: 'de bovenarm' })
A('a-thoracoacromialis', 'a. thoraco-acromialis', 'a-axillaris', S.subcl)
A('a-thoracica-lat', 'a. thoracica lateralis', 'a-axillaris', S.subcl)
A('a-subscapularis', 'a. subscapularis', 'a-axillaris', S.subcl)
A('a-circumflexae-humeri', 'aa. circumflexae humeri', 'a-axillaris', S.subcl)

// aorta descendens thoracalis
A('a-aorta-thor', 'aorta descendens thoracalis', 'a-arcus', S.thor)
A('a-intercostales', 'aa. intercostales posteriores', 'a-aorta-thor', S.thor, { gebied: 'de intercostaalruimten (onderaan de rib, in de sulcus costae) en de rugspieren' })
A('a-phrenicae-sup', 'aa. phrenicae superiores', 'a-aorta-thor', S.thor, { gebied: 'de bovenzijde van het diafragma' })
A('a-subcostalis', 'a. subcostalis', 'a-aorta-thor', S.thor, { gebied: 'de streek onder de 12e rib' })
A('a-aorta-abd', 'aorta abdominalis', 'a-aorta-thor', S.abd)

// aorta abdominalis
A('a-phrenica-inf', 'a. phrenica inferior', 'a-aorta-abd', S.abd, { paar: true, gebied: 'de onderzijde van het diafragma' })
A('a-suprarenalis-sup', 'a. suprarenalis superior', 'a-phrenica-inf', S.paar, { gebied: 'de bijnier' })
A('a-lumbales', 'aa. lumbales', 'a-aorta-abd', S.abd, { gebied: 'de rugspieren en de buikwand' })
A('a-sacralis-mediana', 'a. sacralis mediana', 'a-aorta-abd', S.abd, { gebied: 'het sacrum (het dunne verlengde van de aorta)' })
A('a-coeliacus', 'truncus coeliacus', 'a-aorta-abd', S.coel, { gebied: 'de voordarm: maag, lever, pancreas (deels), milt en duodenum tot halverwege' })
A('a-gastrica-sin', 'a. gastrica sinistra', 'a-coeliacus', S.coel, { gebied: 'de kleine curvatuur (bovenaan) en het onderste deel van de slokdarm' })
A('a-hepatica-comm', 'a. hepatica communis', 'a-coeliacus', S.coel, { gebied: 'de lever, de pylorus en het duodenum' })
A('a-gastrica-dex', 'a. gastrica dextra', 'a-hepatica-comm', S.coel, { gebied: 'de kleine curvatuur (van distaal)' })
A('a-hepatica-propria', 'a. hepatica propria', 'a-hepatica-comm', S.coel, { gebied: 'de lever (via de leverhilus)' })
A('a-cystica', 'a. cystica', 'a-hepatica-propria', S.coel, { gebied: 'de galblaas' })
A('a-gastroduodenalis', 'a. gastroduodenalis', 'a-hepatica-comm', S.coel, { gebied: 'de pylorus en het duodenum (loopt achter de pylorus)' })
A('a-gastroepiploica-dex', 'a. gastroepiploica dextra', 'a-gastroduodenalis', S.coel, { gebied: 'de grote curvatuur (rechts)' })
A('a-pd-sup', 'a. pancreaticoduodenalis superior', 'a-gastroduodenalis', S.coel, { gebied: 'de pancreaskop en het duodenum' })
A('a-lienalis', 'a. lienalis', 'a-coeliacus', S.coel, { gebied: 'de milt, het pancreas en de maagfundus' })
A('a-pancreatici', 'rr. pancreatici', 'a-lienalis', S.coel, { gebied: 'het pancreas' })
A('a-gastricae-breves', 'aa. gastricae breves', 'a-lienalis', S.coel, { gebied: 'de maagfundus' })
A('a-gastroepiploica-sin', 'a. gastroepiploica sinistra', 'a-lienalis', S.coel, { gebied: 'de grote curvatuur (links)' })
A('a-ams', 'a. mesenterica superior', 'a-aorta-abd', S.ams, { gebied: 'de middendarm: dunne darm tot twee derde van het colon transversum' })
A('a-pd-inf', 'a. pancreaticoduodenalis inferior', 'a-ams', S.ams, { gebied: 'het duodenum en de pancreaskop' })
A('a-jejunales-ilei', 'aa. jejunales en ilei', 'a-ams', S.ams, { gebied: 'het jejunum en het ileum' })
A('a-colica-media', 'a. colica media', 'a-ams', S.ams, { gebied: 'het colon transversum' })
A('a-colica-dextra', 'a. colica dextra', 'a-ams', S.ams, { gebied: 'het colon ascendens' })
A('a-ileocolica', 'a. ileocolica', 'a-ams', S.ams, { gebied: 'het caecum, het terminale ileum en de appendix' })
A('a-ami', 'a. mesenterica inferior', 'a-aorta-abd', S.ami, { gebied: 'de einddarm: laatste derde van het colon transversum tot het rectum' })
A('a-colica-sin', 'a. colica sinistra', 'a-ami', S.ami, { gebied: 'het colon descendens' })
A('a-sigmoideae', 'aa. sigmoideae', 'a-ami', S.ami, { gebied: 'het colon sigmoideum' })
A('a-rectalis-sup', 'a. rectalis superior', 'a-ami', S.ami, { gebied: 'het bovenste deel van het rectum' })
A('a-suprarenalis-media', 'a. suprarenalis media', 'a-aorta-abd', S.paar, { paar: true, gebied: 'de bijnier' })
A('a-renalis', 'a. renalis {k}', 'a-aorta-abd', S.paar, { paar: true, gebied: 'de nier' })
A('a-suprarenalis-inf', 'a. suprarenalis inferior', 'a-renalis', S.paar, { gebied: 'de bijnier' })
A('a-testicularis', 'a. testicularis/ovarica', 'a-aorta-abd', S.paar, { paar: true, gebied: 'de testis of het ovarium' })

// bekken
A('a-iliaca-comm', 'a. iliaca communis {k}', 'a-aorta-abd', S.ilia, { paar: true, gebied: 'het bekken en het been' })
A('a-iliaca-int', 'a. iliaca interna {k}', 'a-iliaca-comm', S.iint, { gebied: 'het bekken, de bil en het perineum' })
A('a-dorsale-stam', 'dorsale hoofdstam van de a. iliaca interna {k}', 'a-iliaca-int', S.iint)
A('a-ventrale-stam', 'ventrale hoofdstam van de a. iliaca interna {k}', 'a-iliaca-int', S.iint)
A('a-iliolumbalis', 'a. iliolumbalis', 'a-dorsale-stam', S.iint, { gebied: 'de m. psoas, de m. quadratus lumborum en de fossa iliaca' })
A('a-sacrales-lat', 'aa. sacrales laterales', 'a-dorsale-stam', S.iint, { gebied: 'het sacrum (mediaal van de foramina sacralia)' })
A('a-glutea-sup', 'a. glutea superior', 'a-dorsale-stam', S.iint, { gebied: 'de gluteale spieren, via het foramen suprapiriforme' })
A('a-umbilicalis', 'a. umbilicalis', 'a-ventrale-stam', S.iint, { gebied: 'de blaas (bovenaan) en, als plica umbilicalis medialis, tot de navel' })
A('a-vesicales-sup', 'aa. vesicales superiores', 'a-umbilicalis', S.iint, { gebied: 'het bovenste deel van de blaas' })
A('a-vesicalis-inf', 'a. vesicalis inferior', 'a-ventrale-stam', S.iint, { gebied: 'de blaas, de prostaat en de zaadblaasjes' })
A('a-ductus-deferentis', 'a. ductus deferentis', 'a-ventrale-stam', S.iint, { gebied: 'de zaadleider (man)' })
A('a-uterina', 'a. uterina', 'a-ventrale-stam', S.iint, { gebied: 'de uterus (kruist over de ureter)' })
A('a-obturatoria', 'a. obturatoria', 'a-ventrale-stam', S.iint, { gebied: 'de adductoren en, via de r. acetabularis, de femurkop' })
A('a-acetabularis', 'r. acetabularis', 'a-obturatoria', S.iint, { gebied: 'de femurkop (langs het lig. capitis femoris)' })
A('a-rectalis-media', 'a. rectalis media', 'a-ventrale-stam', S.iint, { gebied: 'het rectum ter hoogte van de bekkenbodem' })
A('a-glutea-inf', 'a. glutea inferior', 'a-ventrale-stam', S.iint, { gebied: 'de m. gluteus maximus en het heupkapsel, via het foramen infrapiriforme' })
A('a-pudenda-int', 'a. pudenda interna', 'a-ventrale-stam', S.iint, { gebied: 'het perineum (kanaal van Alcock), penis of clitoris en urethra' })
A('a-rectalis-inf', 'a. rectalis inferior', 'a-pudenda-int', S.iint, { gebied: 'het onderste deel van het rectum en de anus' })
A('a-perinealis', 'a. perinealis', 'a-pudenda-int', S.iint, { gebied: 'het perineum' })
A('a-iliaca-ext', 'a. iliaca externa {k}', 'a-iliaca-comm', S.iext, { gebied: 'het been (wordt de a. femoralis)' })
A('a-epigastrica-inf', 'a. epigastrica inferior', 'a-iliaca-ext', S.iext, { gebied: 'de voorste buikwand en de rectusschede (anastomose met de a. epigastrica superior)' })
A('a-circumflexa-ilium', 'a. circumflexa ilium profunda', 'a-iliaca-ext', S.iext, { gebied: 'de streek langs de heupkam' })
A('a-femoralis', 'a. femoralis {k}', 'a-iliaca-ext', S.iext, { gebied: 'het been' })

// ---- venen van de systeemcirculatie ----
V('v-vcs', 'v. cava superior', 'h-ra', S.vcs, { gebied: 'hoofd, hals, armen en (via de v. azygos) de rompwand' })
V('v-brachioceph', 'v. brachiocephalica {k}', 'v-vcs', S.vcs, { paar: true })
V('v-jug-int', 'v. jugularis interna {k}', 'v-brachioceph', S.vcs, { gebied: 'de schedel (sinus sigmoideus), het gelaat en de hals' })
V('v-subcl', 'v. subclavia {k}', 'v-brachioceph', S.vcs, { gebied: 'de arm' })
V('v-jug-ext', 'v. jugularis externa {k}', 'v-subcl', S.vcs, { variabel: true })
V('v-axillaris', 'v. axillaris {k}', 'v-subcl', S.vcs, { gebied: 'de arm' })
V('v-cephalica', 'v. cephalica {k}', 'v-subcl', S.vcs, { gebied: 'de radiale zijde van de arm (oppervlakkig)' })
V('v-basilica', 'v. basilica {k}', 'v-axillaris', S.vcs, { gebied: 'de ulnaire zijde van de arm (oppervlakkig)', variabel: true })
V('v-thoracica-int', 'v. thoracica interna {k}', 'v-brachioceph', S.vcs)
V('v-epigastrica-sup', 'v. epigastrica superior {k}', 'v-thoracica-int', S.vcs)

V('v-azygos', 'v. azygos', 'v-vcs', S.azy, { gebied: 'de dorsale en laterale rompwand (rechts)' })
V('v-hemiazygos', 'v. hemiazygos', 'v-azygos', S.azy, { gebied: 'de dorsale en laterale rompwand (links)' })
V('v-lumbalis-asc', 'v. lumbalis ascendens {k}', { d: 'v-azygos', s: 'v-hemiazygos' }, S.azy)

V('v-vci', 'v. cava inferior', 'h-ra', S.vci, { gebied: 'buik, bekken en benen' })
V('v-hepaticae', 'vv. hepaticae', 'v-vci', S.vci, { gebied: 'de lever' })
pijl('o-lever', 'v-hepaticae')
V('v-renalis', 'v. renalis {k}', 'v-vci', S.vci, { paar: true, gebied: 'de nier' })
V('v-suprarenalis', 'v. suprarenalis {k}', { d: 'v-vci', s: 'v-renalis-s' }, S.vci, { gebied: 'de bijnier' })
V('v-testicularis', 'v. testicularis/ovarica {k}', { d: 'v-vci', s: 'v-renalis-s' }, S.vci, { gebied: 'de testis of het ovarium' })
V('v-lumbales', 'vv. lumbales', 'v-vci', S.vci, { gebied: 'de rug en de buikwand' })
V('v-iliaca-comm', 'v. iliaca communis {k}', 'v-vci', S.been, { paar: true })
V('v-iliaca-int', 'v. iliaca interna {k}', 'v-iliaca-comm', S.been, { gebied: 'het bekken (veneuze vlechten)' })
V('v-iliaca-ext', 'v. iliaca externa {k}', 'v-iliaca-comm', S.been)
V('v-epigastrica-inf', 'v. epigastrica inferior {k}', 'v-iliaca-ext', S.vci)
V('v-femoralis', 'v. femoralis {k}', 'v-iliaca-ext', S.been, { gebied: 'het been (mediaal van de arterie in het trigonum femorale)' })
V('v-saphena-magna', 'v. saphena magna {k}', 'v-femoralis', S.been, { gebied: 'de tibiale zijde van been en dij (oppervlakkig)' })
V('v-poplitea', 'v. poplitea {k}', 'v-femoralis', S.been, { gebied: 'de knieholte en het onderbeen' })
V('v-saphena-parva', 'v. saphena parva {k}', 'v-poplitea', S.been, { gebied: 'de achterzijde van het onderbeen (oppervlakkig)' })

// ---- v. portae ----
V('v-portae', 'v. portae', 'o-lever', S.porta, { gebied: 'maag-darmstelsel, pancreas en milt' })
V('v-mes-sup', 'v. mesenterica superior', 'v-portae', S.porta, { gebied: 'de dunne darm en het colon tot het transversum' })
V('v-lienalis', 'v. lienalis', 'v-portae', S.porta, { gebied: 'de milt en het pancreas' })
V('v-mes-inf', 'v. mesenterica inferior', 'v-lienalis', S.porta, { gebied: 'het rectum, het sigmoid en het colon descendens' })
V('v-rectalis-sup', 'v. rectalis superior', 'v-mes-inf', S.porta, { gebied: 'het bovenste deel van het rectum' })
V('v-gastrica-dex', 'v. gastrica dextra', 'v-portae', S.porta, { gebied: 'de kleine curvatuur' })
V('v-gastrica-sin', 'v. gastrica sinistra', 'v-gastrica-dex', S.porta, { gebied: 'de kleine curvatuur en (via de vv. esophageae) de slokdarm' })
V('v-esophageae', 'vv. esophageae', 'v-gastrica-sin', S.porta, { gebied: 'de slokdarm' })
V('v-prepylorica', 'v. prepylorica', 'v-gastrica-dex', S.porta, { gebied: 'de pylorus' })

// ---- venen van het hart ----
pijl('h-sinus-coronarius', 'h-ra')
V('v-cordis-magna', 'v. cordis magna', 'h-sinus-coronarius', S.corVeneus, { gebied: 'de voorzijde van het hart (met de LAD in de sulcus interventricularis anterior)' })
V('v-cordis-media', 'v. cordis media', 'h-sinus-coronarius', S.corVeneus, { gebied: 'de achterzijde van het septum (met de r. interventricularis posterior)' })
V('v-cordis-parva', 'v. cordis parva', 'h-sinus-coronarius', S.corVeneus, { gebied: 'het rechter atrium en de rechter kamer (met de RCA)' })
V('v-post-ventr-sin', 'v. posterior ventriculi sinistri', 'h-sinus-coronarius', S.corVeneus, { gebied: 'de facies diaphragmatica van de linker ventrikel' })
V('v-obliqua', 'v. obliqua atrii sinistri', 'h-sinus-coronarius', S.corVeneus, { gebied: 'de achterzijde van het linker atrium' })
V('v-cordis-ant', 'vv. cordis anteriores', 'h-ra', S.corVeneus, { gebied: 'de sternocostale zijde van de rechter ventrikel' })

// ---------------------------------------------------------------------------------------------------------------
// Toegang en zoektochten

export const ALLE_KNOPEN: ReadonlyMap<string, Knoop> = KNOPEN
export const ALLE_TAKKEN: readonly [string, string][] = TAKKEN

const UIT = new Map<string, string[]>()
const IN = new Map<string, string[]>()
for (const id of KNOPEN.keys()) {
  UIT.set(id, [])
  IN.set(id, [])
}
for (const [a, b] of TAKKEN) {
  if (!KNOPEN.has(a) || !KNOPEN.has(b)) throw new Error(`tak ${a} → ${b} naar een onbekende knoop`)
  UIT.get(a)!.push(b)
  IN.get(b)!.push(a)
}

export function knoop(id: string): Knoop {
  const k = KNOPEN.get(id)
  if (!k) throw new Error(`onbekende knoop ${id}`)
  return k
}
export const naam = (id: string) => knoop(id).naam
/** naam zonder kant */
export const kaal = (id: string) => knoop(id).kaal
/** knopen waar het bloed vanuit id naartoe stroomt */
export const stroomaf = (id: string) => UIT.get(id) ?? []
/** knopen waarvan het bloed naar id stroomt */
export const stroomop = (id: string) => IN.get(id) ?? []
export const isTak = (a: string, b: string) => stroomaf(a).includes(b)
/** a en b zijn rechtstreeks verbonden (in één van beide richtingen) */
export const verbonden = (a: string, b: string) => isTak(a, b) || isTak(b, a)

/** Arteriële ouder (de knoop waaruit een arterie ontspringt), of undefined. */
export function ouder(id: string): string | undefined {
  const k = knoop(id)
  if (k.soort !== 'arterie') return undefined
  const i = stroomop(id)
  return i.length === 1 ? i[0] : undefined
}
/** Directe arteriële takken. */
export const kinderen = (id: string) => stroomaf(id).filter((x) => knoop(x).soort === 'arterie')
/** De vene waarin een vene uitmondt (of het hartdeel). */
export function afvoer(id: string): string | undefined {
  const u = stroomaf(id)
  return knoop(id).soort === 'vene' && u.length === 1 ? u[0] : undefined
}
/** Venen die rechtstreeks in id uitmonden. */
export const zijtakken = (id: string) => stroomop(id).filter((x) => knoop(x).soort === 'vene')

/** Voorouders van een arterie tot en met de linker ventrikel (eerst de ouder). */
export function voorouders(id: string): string[] {
  const r: string[] = []
  let k = ouder(id)
  while (k) {
    r.push(k)
    k = knoop(k).soort === 'arterie' ? ouder(k) : stroomop(k).length === 1 ? stroomop(k)[0] : undefined
  }
  return r
}
/** Alles wat stroomafwaarts van id ligt (id zelf niet). */
export function allesStroomaf(id: string): Set<string> {
  const gezien = new Set<string>()
  const stapel = [...stroomaf(id)]
  while (stapel.length) {
    const x = stapel.pop()!
    if (gezien.has(x)) continue
    gezien.add(x)
    stapel.push(...stroomaf(x))
  }
  return gezien
}
/** Alles wat stroomopwaarts van id ligt (id zelf niet). */
export function allesStroomop(id: string): Set<string> {
  const gezien = new Set<string>()
  const stapel = [...stroomop(id)]
  while (stapel.length) {
    const x = stapel.pop()!
    if (gezien.has(x)) continue
    gezien.add(x)
    stapel.push(...stroomop(x))
  }
  return gezien
}

/** Alle gerichte paden van a naar b (in de stroomrichting). De graaf is acyclisch. */
export function allePaden(a: string, b: string, max = 5): string[][] {
  const uit: string[][] = []
  const zoek = (x: string, pad: string[]) => {
    if (uit.length >= max) return
    if (x === b) {
      uit.push(pad)
      return
    }
    for (const y of stroomaf(x)) zoek(y, [...pad, y])
  }
  zoek(a, [a])
  return uit
}
/** Het enige gerichte pad van a naar b; fout als er geen of meer dan één is. */
export function stroompad(a: string, b: string): string[] {
  const p = allePaden(a, b, 2)
  if (p.length !== 1) throw new Error(`${p.length === 0 ? 'geen' : 'meer dan één'} pad van ${a} naar ${b}`)
  return p[0]
}
/** Pad door de arteriële boom (een katheter mag tegen de stroom in): via de gemeenschappelijke voorouder. */
export function boompad(a: string, b: string): string[] {
  const keten = (x: string) => [x, ...voorouders(x)]
  const ka = keten(a)
  const kb = keten(b)
  const gemeen = ka.find((x) => kb.includes(x))
  if (!gemeen) throw new Error(`geen gemeenschappelijke voorouder van ${a} en ${b}`)
  return [...ka.slice(0, ka.indexOf(gemeen) + 1), ...kb.slice(0, kb.indexOf(gemeen)).reverse()]
}
/** Dezelfde knoop aan de andere kant (of undefined zonder kant). */
export function spiegel(id: string): string | undefined {
  const k = knoop(id)
  if (!k.kant || !k.basis) return undefined
  const s = `${k.basis}-${k.kant === 'd' ? 's' : 'd'}`
  return KNOPEN.has(s) ? s : undefined
}
/** Een pad als tekst, met pijltjes. */
export const padTekst = (pad: string[]) => pad.map(naam).join(' → ')
/** Hoofdletter vooraan (voor zinnen die met een naam beginnen). */
export const Hfd = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)

/** Het naamwoord vooraan (zonder lidwoord, bepaling of uitleg tussen haakjes). */
const kopVan = (t: string) => t.replace(/^(de|het|een)\s+/i, '').split(/ \(| van | die | tussen | met /)[0].trim()
/** Meervoud (aa., vv., rr., …takken, …eenheden): het werkwoord volgt dan het meervoud. */
export const isMeervoud = (t: string) => /^(aa|vv|rr|mm)\.\s|^(vasa|myofibroblasten)\b|(takken|eenheden|cellen|vezels|spiercellen)$/i.test(kopVan(t))
/** Werkwoordsvorm die past bij het onderwerp t. */
export const ww = (t: string, enkel: string, meer: string) => (isMeervoud(t) ? meer : enkel)
/** Lidwoord: "het" voor het-woorden (atrium, trigonum, ligament, septum, endotheel …), anders "de". */
export const lw = (t: string) => (/^(rechter |linker )?(atrium|trigonum|conusligament|ligament|lig\.|septum|atrioventriculair septum|endotheel|endocard|infundibulum)\b/i.test(kopVan(t)) ? 'het' : 'de')
