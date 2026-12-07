// Vaste volgordes uit de samenvatting (kaart "hs:gen:vg:<id>").
import type { HoofdstukNr } from '../types'

export type Volgorde = { id: string; vraag: string; hoofdstuk: HoofdstukNr; sectie: string; bron: string; klassieker?: boolean; stappen: string[] }

export const VOLGORDES: Volgorde[] = [
  { id: 'ffpe', vraag: 'Zet de stappen van weefsel tot gekleurde paraffinecoupe in de juiste volgorde.', hoofdstuk: 1, sectie: 'hs1-paraffinecoupes', bron: 'H1 dia 53–72', klassieker: true,
    stappen: ['fixatie in formol', 'dehydratatie in stijgende alcohol', 'klaring in xyleen/tolueen', 'paraffinering en uitbedden', 'snijden met de microtoom', 'deparaffineren', 'kleuren'] },
  { id: 'vries', vraag: 'Zet de stappen van een vriescoupe in de juiste volgorde.', hoofdstuk: 1, sectie: 'hs1-vriescoupes', bron: 'H1 dia 68',
    stappen: ['versnijden van het weefsel', 'invriezen in vloeibare stikstof', 'snijden met de cryostaat', 'kleuren en monteren'] },
  { id: 'ihc-indirect', vraag: 'Zet de stappen van de indirecte immunohistochemie in de juiste volgorde.', hoofdstuk: 1, sectie: 'hs1-immunohistochemie', bron: 'H1 dia 88–89',
    stappen: ['ongelabelde primaire antistof bindt het antigeen', 'gelabelde secundaire antistof bindt de primaire', 'toevoegen van DAB en H2O2', 'bruin neerslag waar het antigeen zit'] },
  { id: 'chondrogenese', vraag: 'Zet de histogenese van kraakbeen in de juiste volgorde.', hoofdstuk: 6, sectie: 'hs6-kraakbeen', bron: 'H6 dia 63–64',
    stappen: ['mesenchymcellen', 'chondroblasten secreteren matrix', 'ingemuurde chondrocyten', 'mitosen vormen isogene groepen'] },
  { id: 'collageen', vraag: 'Zet de opbouw van collageen van klein naar groot.', hoofdstuk: 6, sectie: 'hs6-vezels', bron: 'H6 dia 16', klassieker: true,
    stappen: ['polypeptideketen', 'tropocollageen (triple helix)', 'filament', 'fibril', 'vezel'] },
  { id: 'groeischijf', vraag: 'Zet de zones van de groeikraakbeenschijf van epifyse naar diafyse.', hoofdstuk: 7, sectie: 'hs7-histogenese-vier-types-beenvorming', bron: 'H7 dia 45', klassieker: true,
    stappen: ['rustzone', 'proliferatiezone', 'zwellingszone (hypertrofie)', 'verkalkingszone', 'invasiezone', 'botvormingszone'] },
  { id: 'lang-been', vraag: 'Zet het ontstaan van een lang been in de juiste volgorde.', hoofdstuk: 7, sectie: 'hs7-histogenese-vier-types-beenvorming', bron: 'H7 dia 43',
    stappen: ['kraakbeenmodel uit mesenchym', 'chondrocyten in het midden zwellen, de matrix verkalkt', 'botmanchet rond de diafyse', 'bloedvaten met osteoblasten dringen binnen: primaire beenkern', 'secundaire beenkernen in de epifysen'] },
  { id: 'fractuur', vraag: 'Zet het fractuurherstel in de juiste volgorde.', hoofdstuk: 7, sectie: 'hs7-fractuurherstel', bron: 'H7 dia 55', klassieker: true,
    stappen: ['bloeding en granulatieweefsel', 'fibrocartilagineuze callus', 'benige callus (fibreus spongieus bot)', 'remodelatie tot lamellair bot'] },
  { id: 'spierhulzen', vraag: 'Zet de bindweefselhulzen en onderdelen van een skeletspier van binnen naar buiten.', hoofdstuk: 8, sectie: 'hs8-skeletspierweefsel-bouw-spier', bron: 'H8 dia 6', klassieker: true,
    stappen: ['spiervezel', 'endomysium', 'perimysium rond de bundel', 'epimysium rond de spier'] },
  { id: 'myogenese', vraag: 'Zet de embryogenese van skeletspier in de juiste volgorde.', hoofdstuk: 8, sectie: 'hs8-embryogenese-regeneratie-groei', bron: 'H8 dia 24',
    stappen: ['mesenchymcel', 'myoblasten', 'versmelten tot een myotube met centrale kernen', 'syncytium met perifere kernen'] },
  { id: 'myelinisatie', vraag: 'Zet de vorming van een myelineschede in de juiste volgorde.', hoofdstuk: 9, sectie: 'hs9-macroglia-perifeer-zenuwstelsel', bron: 'H9 dia 19', klassieker: true,
    stappen: ['axon zinkt in een plooi van de Schwanncel', 'het mesaxon verlengt', 'het mesaxon draait spiraalvormig rond het axon', 'compactie: cytoplasma verdwijnt tussen de lagen'] },
  { id: 'zenuwhulzen', vraag: 'Zet de bindweefselhulzen van een perifere zenuw van binnen naar buiten.', hoofdstuk: 9, sectie: 'hs9-perifeer-zenuwstelsel', bron: 'H9 dia 45', klassieker: true,
    stappen: ['axon met Schwanncel', 'endoneurium', 'perineurium', 'epineurium'] },
  { id: 'meningen', vraag: 'Zet de hersenvliezen van buiten naar binnen.', hoofdstuk: 9, sectie: 'hs9-centraal-zenuwstelsel', bron: 'H9 dia 32',
    stappen: ['dura mater', 'arachnoidea', 'pia mater', 'hersenweefsel'] },
  { id: 'secretiecyclus', vraag: 'Zet de secretiecyclus van een kliercel in de juiste volgorde.', hoofdstuk: 5, sectie: 'hs5-secretiecyclus', bron: 'H5 dia 7',
    stappen: ['opname van bouwstenen (ingestie)', 'synthese van het product', 'opstapeling in korrels (accumulatie)', 'afgifte (extrusie)'] },
  { id: 'organisatie', vraag: 'Zet de organisatieniveaus van groot naar klein.', hoofdstuk: 1, sectie: 'hs1-onderzoeksterrein-histologie', bron: 'H1 dia 20',
    stappen: ['orgaanstelsel', 'orgaan', 'weefsel', 'cel', 'organel'] },
]
