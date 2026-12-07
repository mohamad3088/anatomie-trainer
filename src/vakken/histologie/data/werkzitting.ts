// De 14 preparaten van de werkzitting met opdrachten en oplossingen (uit het werkzittingdocument).
export type Taak = {
  opdracht: string
  oplossing?: string
  /** structuren op de foto die bij deze opdracht horen */
  structuren?: string[]
  teControleren?: string
}
export type WerkzittingPreparaat = {
  nr: number
  titel: string
  kleuring?: string
  /** id's uit preparaten.json */
  fotos: string[]
  taken: Taak[]
}

const zoek = (opdracht: string, ...structuren: string[]): Taak => ({ opdracht, structuren })

export const WERKZITTING: WerkzittingPreparaat[] = [
  {
    nr: 1, titel: 'Bloedvat met vet en zenuw', kleuring: 'Trichroom Masson', fotos: ['WZ1'],
    taken: [
      { opdracht: 'Zoek het eenlagig plaveiselepitheel.', oplossing: 'Het endotheel aan de binnenkant van het bloedvat.', structuren: ['endotheel'] },
      { opdracht: 'Is het vetweefsel uniloculair of multiloculair? Duid ook de kern van een adipocyt aan.', oplossing: 'Uniloculair.', structuren: ['adipocyt', 'kern-adipocyt'] },
      { opdracht: 'Zoek het glad spierweefsel.', oplossing: 'De rode zone rond het bloedvat.', structuren: ['glad-spier'] },
      { opdracht: 'Welk type bindweefsel zie je?', oplossing: 'Dens niet-geordend bindweefsel.', structuren: ['dens-bindweefsel'] },
      { opdracht: 'Van welk type cellen zijn de kernen in de aangeduide zenuw?', oplossing: 'Van Schwanncellen.' },
    ],
  },
  {
    nr: 2, titel: 'Slokdarm', kleuring: 'Trichroom Masson', fotos: ['WZ2'],
    taken: [
      zoek('Zoek het meerlagig niet-verhoornd plaveiselepitheel.', 'plaveiselepitheel'),
      zoek('Zoek wit en bruin vetweefsel.', 'adipocyt', 'bruine-vetcel'),
      zoek('Zoek een zenuw.', 'zenuw'),
    ],
  },
  {
    nr: 3, titel: 'Femur en tibia van een embryo', kleuring: 'Trichroom Masson', fotos: ['WZ3a', 'WZ3b'],
    taken: [
      { opdracht: 'Welke zones onderscheid je in de groeikraakbeenschijf?', oplossing: 'Reservekraakbeen, geserieerd kraakbeen, hypertrofisch kraakbeen, verkalkingszone, invasiezone en zone van botvorming.', structuren: ['zone-rust', 'zone-proliferatie', 'zone-verkalking', 'zone-botvorming'] },
      zoek('Zoek osteoblasten, osteocyten, osteoclasten en beenmatrix.', 'osteoblast', 'osteocyt', 'osteoclast', 'beenmatrix'),
      { opdracht: 'Welk type beenvorming herken je?', oplossing: 'Enchondrale beenvorming.' },
    ],
  },
  {
    nr: 4, titel: 'Compact bot', fotos: ['WZ4'],
    taken: [
      { opdracht: 'Is dit fibreus of lamellair bot?', oplossing: 'Geordend lamellair bot.' },
      zoek('Zoek een osteoplast, een osteocyt en een osteon.', 'osteoplast', 'osteocyt', 'osteon'),
      zoek('Zoek een kanaal van Havers en een kanaal van Volkmann.', 'havers', 'volkmann'),
    ],
  },
  {
    nr: 5, titel: 'Slokdarm (spierlagen)', kleuring: 'Trichroom Masson', fotos: ['WZ5'],
    taken: [
      { opdracht: 'Welke types epitheel herken je op dit preparaat?', oplossing: 'Meerlagig niet-verhoornd plaveiselepitheel en eenlagig plaveiselepitheel (de uitsnede hier toont vooral de spierlagen).' },
      { opdracht: 'Zoek gladde spiervezels overlangs en dwars.', oplossing: 'De wand van de slokdarm is een mix van gladde en skeletspiervezels.', structuren: ['glad-spier-overlangs', 'glad-spier-dwars'] },
      zoek('Zoek skeletspiervezels overlangs en dwars.', 'skeletspier-overlangs', 'skeletspier-dwars'),
    ],
  },
  {
    nr: 6, titel: 'Maag', kleuring: 'Trichroom Masson', fotos: ['WZ6'],
    taken: [
      zoek('Zoek eenlagig cilindrisch epitheel en eenlagig plaveiselepitheel (endotheel).', 'cilindrisch-epitheel', 'endotheel'),
      zoek('Zoek glad spierweefsel en muceuze klieren.', 'glad-spier', 'muceuze-klier'),
      { opdracht: 'Welk type bindweefsel zie je?', oplossing: 'Dens niet-geordend bindweefsel.', structuren: ['dens-bindweefsel'] },
      { opdracht: 'Welk type klieren zie je (vertakkingspatroon en vorm van het secretoire deel)?', oplossing: 'Enkelvoudige tubulaire klieren.' },
    ],
  },
  {
    nr: 7, titel: 'Trachea', kleuring: 'H&E', fotos: ['WZ7'],
    taken: [
      zoek('Zoek chondrocyten in chondroplasten en het perichondrium.', 'chondrocyt', 'chondroplast', 'perichondrium'),
      { opdracht: 'Zoek een slijmbekercel. Welk type klier is dit?', oplossing: 'Een exocriene, unicellulaire, muceuze klier.', structuren: ['slijmbekercel'] },
      { opdracht: 'Welk type kraakbeen zit in de trachea, en welke andere types bestaan er (met een plaats)?', oplossing: 'Hyalien kraakbeen. Daarnaast elastisch (oorschelp, epiglottis, buis van Eustachius) en fibreus (tussenwervelschijf, symfyse, kniemeniscus).', structuren: ['hyalien-kraakbeen'] },
      { opdracht: 'Welk epitheel bekleedt het lumen?', oplossing: 'Pseudomeerlagig cilindrisch epitheel.' },
      { opdracht: 'Kan je trilharen identificeren? Duid aan.', oplossing: 'Ja: als een haarzoom aan het oppervlak van het epitheel.', structuren: ['cilia'] },
    ],
  },
  {
    nr: 8, titel: 'Dunne darm (jejunum)', kleuring: 'Trichroom Masson', fotos: ['WZ8a', 'WZ8b'],
    taken: [
      zoek('Zoek eenlagig cilindrisch epitheel met zichtbare microvilli.', 'cilindrisch-epitheel', 'microvilli'),
      { opdracht: 'Zoek slijmbekercellen. Kleurt hun inhoud met PAS?', oplossing: 'Ja: mucus/mucine is PAS-positief.', structuren: ['slijmbekercel'] },
      zoek('Zoek glad spierweefsel.', 'glad-spier'),
    ],
  },
  {
    nr: 9, titel: 'Perifere zenuw', kleuring: 'Trichroom Masson', fotos: ['WZ9'],
    taken: [
      zoek('Zoek een adipocyt.', 'adipocyt'),
      zoek('Zoek een overlangse en een dwarse doorsnede van de zenuw.', 'zenuw-overlangs-s', 'zenuw-dwars-s'),
      { opdracht: 'Waar vind je een Schwanncelkern, en hoe heet het bindweefsel rond elke vezel?', oplossing: 'De donkere kernen tussen de vezels zijn van Schwanncellen; het bindweefsel rond elke vezel is het endoneurium.' },
      { opdracht: 'Waaruit bestaat het korrelige materiaal tussen de vezels: mitochondriën, mucus, myeline of Golgi?', oplossing: 'Myeline.' },
    ],
  },
  {
    nr: 10, titel: 'Blaas', kleuring: 'Trichroom Masson', fotos: ['WZ10'],
    taken: [
      zoek('Zoek de kern van een gladde spiercel en de kern van een fibroblast.', 'kern-glad', 'fibroblast'),
      { opdracht: 'Welk type epitheel is dit?', oplossing: 'Transitioneel (overgangs)epitheel.', structuren: ['urotheel'] },
      { opdracht: 'Wat is zijn voornaamste eigenschap?', oplossing: 'Het kan uitrekken en dunner worden als de blaas voller wordt, onder meer door membraanplaques.' },
    ],
  },
  {
    nr: 11, titel: 'Hals', kleuring: 'Trichroom Masson', fotos: ['WZ11a', 'WZ11b'],
    taken: [
      zoek('Zoek pseudomeerlagig epitheel met trilharen en slijmbekercellen, en eenlagig kubisch epitheel.', 'pseudomeerlagig-epitheel', 'cilia', 'slijmbekercel', 'kubisch-epitheel'),
      zoek('Zoek hyalien kraakbeen en perichondrium.', 'hyalien-kraakbeen', 'perichondrium'),
      zoek('Zoek een exocriene klier, een perifere zenuw en skeletspiervezels.', 'exocriene-klier', 'zenuw-dwars-s', 'skeletspier'),
      { opdracht: 'Welke twee soorten kraakbeengroei bestaan er?', oplossing: 'Interstitieel (delende chondrocyten vormen isogene groepen) en appositioneel (mesenchymcellen in het perichondrium worden chondroblasten).' },
      { opdracht: 'Welk type klier (volgens het secreet) en welk epitheel zijn met pijlen aangeduid?', oplossing: 'Een muceuze klier, en meerlagig niet-verhoornd plaveiselepitheel.', structuren: ['muceuze-klier', 'plaveiselepitheel'] },
    ],
  },
  {
    nr: 12, titel: 'Submandibulaire speekselklier', kleuring: 'H&E', fotos: ['WZ12'],
    taken: [
      { opdracht: 'Vind je sereuze of mucineuze acini, of beide?', oplossing: 'Beide.', structuren: ['acinus-sereus', 'acinus-muceus'] },
      { opdracht: 'Welk epitheel hebben de afvoergangen?', oplossing: 'Eenlagig kubisch tot cilindrisch in de kleine, meerlagig kubisch in de grotere.', structuren: ['afvoergang'] },
      { opdracht: 'Welk epitheel hebben de bloedvaten?', oplossing: 'Eenlagig plaveiselepitheel.' },
      { opdracht: 'Welk type bindweefsel ligt tussen de acini?', oplossing: 'Losmazig bindweefsel.' },
    ],
  },
  {
    nr: 13, titel: 'Accessoire speekselklier', kleuring: 'H&E', fotos: ['WZ13'],
    taken: [
      zoek('Zoek muceuze klieren en een klierafvoergang.', 'muceuze-klier', 'afvoergang'),
      zoek('Zoek losmazig bindweefsel en eenlagig plaveiselepitheel.', 'losmazig-bindweefsel', 'endotheel'),
      { opdracht: 'Zoek een ganglion.', oplossing: 'Met cellichamen van neuronen en satellietcellen.', structuren: ['ganglion-s'] },
    ],
  },
  {
    nr: 14, titel: 'Cerebellum', kleuring: 'Luxol fast blue / cresylviolet', fotos: ['WZ14'],
    taken: [
      { opdracht: 'Welk orgaan is dit?', oplossing: 'Het cerebellum.' },
      { opdracht: 'Benoem de vier zones en duid ze aan.', oplossing: 'Witte stof, granulaire laag (korrellaag), laag van Purkinjecellen en moleculaire laag.', structuren: ['witte-stof', 'granulaire-laag', 'purkinje', 'moleculaire-laag'] },
    ],
  },
]
