// Eigenschappentabellen. Elke cel is een vast feit uit de samenvatting; de generator
// maakt er "welke X hebben Y" en "welke combinatie is juist" van.
import type { HoofdstukNr } from '../types'

export type Matrix = {
  /** stabiel: kaart "hs:gen:mx:<id>" */
  id: string
  titel: string
  /** meervoud voor de vraagstelling */
  wat: string
  hoofdstuk: HoofdstukNr
  sectie: string
  bron: string
  klassieker?: boolean
  items: string[]
  /** per eigenschap de waarde van elk item, in de volgorde van `items` */
  rijen: { label: string; waarden: string[] }[]
  /** ja/nee-eigenschappen: welke items hebben ze */
  heeft?: { label: string; items: number[] }[]
}

export const MATRICES: Matrix[] = [
  {
    id: 'spiertypes', titel: 'De drie spiertypes', wat: 'spierweefsels', hoofdstuk: 8, sectie: 'hs8-hartspierweefsel', bron: 'H8 dia 3, 32, 41', klassieker: true,
    items: ['Skeletspier', 'Hartspier', 'Gladde spier'],
    rijen: [
      { label: 'Vorm', waarden: ['zeer lang, cilindrisch', 'kort en vertakt', 'spoelvormig'] },
      { label: 'Kernen', waarden: ['veel, perifeer', '1–2, centraal', '1, centraal'] },
      { label: 'Bezenuwing', waarden: ['somatisch', 'autonoom (autogene contractie)', 'autonoom, deels via nexus en hormonen'] },
      { label: 'Regeneratie', waarden: ['beperkt, via satellietcellen', 'nihil (litteken)', 'variabel, het grootst'] },
      { label: 'T-systeem', waarden: ['T-tubuli en triaden', 'brede T-tubuli, geen triaden', 'geen T-tubuli, wel caveolae'] },
    ],
    heeft: [
      { label: 'dwarsstreping', items: [0, 1] },
      { label: 'intercalaire schijven', items: [1] },
      { label: 'satellietcellen', items: [0] },
      { label: 'centraal gelegen kernen', items: [1, 2] },
      { label: 'triaden', items: [0] },
      { label: 'een basale membraan rond de cel', items: [0, 1, 2] },
      { label: 'T-tubuli', items: [0, 1] },
      { label: 'nexus tussen de cellen', items: [1, 2] },
    ],
  },
  {
    id: 'kraakbeentypes', titel: 'De drie types kraakbeen', wat: 'types kraakbeen', hoofdstuk: 6, sectie: 'hs6-kraakbeen', bron: 'H6 dia 59', klassieker: true,
    items: ['Hyalien kraakbeen', 'Elastisch kraakbeen', 'Fibreus kraakbeen'],
    rijen: [
      { label: 'Typische vindplaats', waarden: ['luchtwegen, ribben, gewrichten', 'oorschelp, epiglottis, buis van Eustachius', 'tussenwervelschijf, symfyse, meniscus'] },
      { label: 'Kenmerkende vezels', waarden: ['collageen II', 'veel elastische vezels', 'dikke bundels collageen I'] },
      { label: 'Perichondrium', waarden: ['ja (niet op gewrichtsvlakken)', 'ja', 'nee'] },
    ],
    heeft: [
      { label: 'een perichondrium (buiten de gewrichtsvlakken)', items: [0, 1] },
      { label: 'geen bloedvaten', items: [0, 1, 2] },
      { label: 'veel collageen type I', items: [2] },
    ],
  },
  {
    id: 'glia', titel: 'De gliacellen', wat: 'gliacellen', hoofdstuk: 9, sectie: 'hs9-neuroglia-overzicht', bron: 'H9 dia 14', klassieker: true,
    items: ['Microglia', 'Schwanncellen', 'Satellietcellen', 'Astrocyten', 'Oligodendrocyten', 'Ependymcellen', 'Choroïdplexuscellen'],
    rijen: [
      { label: 'Plaats', waarden: ['CZS', 'PZS', 'PZS', 'CZS', 'CZS', 'CZS', 'CZS'] },
      { label: 'Functie', waarden: ['bescherming (fagocytose)', 'isolatie (myeline)', 'steun rond ganglioncellen', 'steun en herstel', 'isolatie (myeline)', 'bekleding van holten', 'aanmaak van vocht'] },
      { label: 'Oorsprong', waarden: ['mesoderm', 'neurale kam', 'neurale kam', 'neurale buis', 'neurale buis', 'neurale buis', 'neurale buis'] },
    ],
    heeft: [
      { label: 'een plaats in het perifeer zenuwstelsel', items: [1, 2] },
      { label: 'een functie in myelinevorming', items: [1, 4] },
      { label: 'een mesodermale oorsprong', items: [0] },
    ],
  },
  {
    id: 'juncties', titel: 'De celjuncties', wat: 'celjuncties', hoofdstuk: 3, sectie: 'hs3-celjuncties', bron: 'H3 dia 17–27', klassieker: true,
    items: ['Zonula occludens', 'Zonula adhaerens', 'Desmosoom', 'Nexus'],
    rijen: [
      { label: 'Vorm', waarden: ['bandvormig', 'bandvormig', 'vlekvormig', 'vlekvormig'] },
      { label: 'Eiwit', waarden: ['integrale membraanproteïnen in strengen', 'cadherinen (+ cateninen)', 'desmocolline en desmogleïne', 'connexonen (connexinen)'] },
      { label: 'Cytoskelet', waarden: ['geen specifiek filament', 'actinefilamenten', 'intermediaire filamenten', 'geen: kanaaltjes'] },
      { label: 'Functie', waarden: ['afsluiting', 'aanhechting', 'stevige aanhechting', 'communicatie'] },
    ],
    heeft: [
      { label: 'een rol in aanhechting', items: [1, 2] },
      { label: 'een bandvorm rond de hele cel', items: [0, 1] },
      { label: 'cadherinen als transmembraaneiwit', items: [1, 2] },
    ],
  },
  {
    id: 'collageen', titel: 'Collageentypes', wat: 'collageentypes', hoofdstuk: 6, sectie: 'hs6-vezels', bron: 'H6 dia 15', klassieker: true,
    items: ['Type I', 'Type II', 'Type III', 'Type IV'],
    rijen: [{ label: 'Typische plaats', waarden: ['huid, pezen, ligamenten, dentine', 'kraakbeen', 'reticulaire vezels, arteriewand, uterus', 'basale membraan'] }],
  },
  {
    id: 'epitheel-plaats', titel: 'Epitheel en voorkomen', wat: 'epitheeltypes', hoofdstuk: 4, sectie: 'hs4-indeling-epithelen', bron: 'H4 dia 41', klassieker: true,
    items: ['Eenlagig plaveisel', 'Eenlagig kubisch', 'Eenlagig cilindrisch', 'Pseudomeerlagig cilindrisch', 'Meerlagig verhoornd plaveisel', 'Meerlagig niet-verhoornd plaveisel', 'Meerlagig kubisch', 'Meerlagig cilindrisch', 'Overgangsepitheel'],
    rijen: [
      { label: 'Voorbeeld', waarden: ['endotheel en mesotheel', 'schildklier en kleine afvoergangen', 'darmkanaal en galblaas', 'trachea en bronchi', 'epidermis', 'mond, slokdarm en vagina', 'afvoergang van zweetklieren', 'conjunctiva van het oog', 'blaas en ureter'] },
    ],
  },
  {
    id: 'klieren-secretie', titel: 'Manier van secretie', wat: 'secretiewijzen', hoofdstuk: 5, sectie: 'hs5-exocriene-klieren', bron: 'H5 dia 23–25', klassieker: true,
    items: ['Merocrien', 'Apocrien', 'Holocrien'],
    rijen: [
      { label: 'Wat komt vrij', waarden: ['enkel het product (exocytose)', 'product + apicaal cytoplasma', 'de hele cel'] },
      { label: 'Voorbeeld', waarden: ['speekselklieren en pancreas', 'melkklier', 'talgklier'] },
    ],
  },
  {
    id: 'sereus-muceus', titel: 'Sereuze en muceuze kliercel', wat: 'kliercellen', hoofdstuk: 5, sectie: 'hs5-exocriene-klieren', bron: 'H5 dia 16–19', klassieker: true,
    items: ['Sereuze cel', 'Muceuze cel'],
    rijen: [
      { label: 'Kern', waarden: ['rond', 'afgeplat tegen de basis'] },
      { label: 'Cytoplasma', waarden: ['basofiel basaal, korrels apicaal', 'helder en gevacuoliseerd'] },
      { label: 'Secreet', waarden: ['eiwitrijk', 'mucigeen (wordt mucus)'] },
    ],
  },
  {
    id: 'hormooncel', titel: 'Steroïd- en proteïnehormooncel', wat: 'hormoonproducerende cellen', hoofdstuk: 5, sectie: 'hs5-endocriene-klieren', bron: 'H5 dia 31–33', klassieker: true,
    items: ['Steroïdhormooncel', 'Proteïnehormooncel'],
    rijen: [
      { label: 'Uitzicht', waarden: ['vacuolair (vetdruppels)', 'fijn granulair (korrels met membraan)'] },
      { label: 'Organellen', waarden: ['veel glad ER en mitochondriën', 'veel RER en Golgi'] },
      { label: 'Afgifte', waarden: ['niet opgeslagen, door de membraan', 'merocrien uit korrels'] },
      { label: 'Voorbeeld', waarden: ['testosteron, oestrogeen', 'insuline, parathormoon'] },
    ],
  },
  {
    id: 'beenvorming', titel: 'De vier types beenvorming', wat: 'types beenvorming', hoofdstuk: 7, sectie: 'hs7-histogenese-vier-types-beenvorming', bron: 'H7 dia 38', klassieker: true,
    items: ['Endesmaal', 'Enchondraal', 'Endostaal', 'Periostaal'],
    rijen: [
      { label: 'Steun', waarden: ['bindweefselmatrix', 'verkalkte kraakbeenmatrix', 'bestaand bot (vanuit het endost)', 'bestaand bot (vanuit het periost)'] },
      { label: 'Rol', waarden: ['vorming van platte beenderen', 'lengtegroei en fractuurherstel', 'ombouw van fibreus naar lamellair bot', 'diktegroei'] },
    ],
    heeft: [
      { label: 'fibreus bot als eerste product', items: [0, 1] },
      { label: 'bestaand bot als steun', items: [2, 3] },
    ],
  },
  {
    id: 'vet', titel: 'Wit en bruin vet', wat: 'soorten vetweefsel', hoofdstuk: 6, sectie: 'hs6-vetweefsel', bron: 'H6 dia 43–51',
    items: ['Wit vet', 'Bruin vet'],
    rijen: [
      { label: 'Vetdruppels', waarden: ['één grote (uniloculair)', 'vele kleine (multiloculair)'] },
      { label: 'Kern', waarden: ['afgeplat, perifeer', 'meer centraal'] },
      { label: 'Functie', waarden: ['isolatie, opslag, schokdemping', 'warmteproductie'] },
    ],
  },
  {
    id: 'spiervezeltypes', titel: 'Rode en witte spiervezels', wat: 'skeletspiervezels', hoofdstuk: 8, sectie: 'hs8-types-skeletspiervezels', bron: 'H8 dia 23',
    items: ['Rode (type I) vezel', 'Witte (type II) vezel'],
    rijen: [
      { label: 'Energie', waarden: ['oxidatieve fosforylering', 'anaerobe glycolyse'] },
      { label: 'Contractie', waarden: ['traag en tonisch', 'snel, fasisch en krachtig'] },
      { label: 'Mitochondriën en myoglobine', waarden: ['veel', 'weinig'] },
      { label: 'Grootte', waarden: ['kleiner', 'groter'] },
    ],
  },
  {
    id: 'schwann-oligo', titel: 'Schwanncel en oligodendrocyt', wat: 'myelinevormende cellen', hoofdstuk: 9, sectie: 'hs9-macroglia-centraal-zenuwstelsel', bron: 'H9 dia 28', klassieker: true,
    items: ['Schwanncel', 'Oligodendrocyt'],
    rijen: [
      { label: 'Zenuwstelsel', waarden: ['perifeer', 'centraal'] },
      { label: 'Aantal gemyeliniseerde axonen per cel', waarden: ['één', 'meerdere'] },
      { label: 'Basale membraan', waarden: ['ja', 'nee'] },
      { label: 'Spleten van Schmidt-Lantermann', waarden: ['ja', 'nee'] },
    ],
  },
]
