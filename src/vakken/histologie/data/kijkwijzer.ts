// De kijkwijzer: vaste vragen die je bij een onbekende foto stelt. De bladeren verwijzen naar
// weefsels uit weefsels.ts, zodat de kenmerken maar op één plaats staan (bron: samenvatting,
// "De grote lijn" en de herkenningstekens per hoofdstuk).

export type Knoop = { vraag: string; takken: { antwoord: string; verder?: Knoop; weefsels?: string[]; tip?: string }[] }

export const EERSTE_VRAGEN = [
  'Hoe is het beeld gemaakt? Kleur (lichtmicroscoop), zwart-wit doorsnede (TEM) of 3D-oppervlak (SEM)?',
  'Welke kleuring? H&E (blauw + roze), Masson (collageen blauw/groen, spier rood), PAS (magenta), zilver (zwarte netwerken), immunohistochemie (bruin op blauw).',
  'Hoeveel cellen en hoeveel matrix? Aaneengesloten cellen = epitheel; veel tussenstof = bindweefsel.',
  'Welke vorm en plaats van de kernen? Plat, rond of lang; basaal, centraal of perifeer.',
]

export const KIJKWIJZER: Knoop = {
  vraag: 'Wat valt het eerst op?',
  takken: [
    {
      antwoord: 'Cellen sluiten aan elkaar en begrenzen een oppervlak of lumen (epitheel)',
      verder: {
        vraag: 'Hoeveel lagen? Alle kernen op één rij?',
        takken: [
          {
            antwoord: 'Eén laag, kernen op één rij',
            verder: {
              vraag: 'Vorm van de cellen?',
              takken: [
                { antwoord: 'Plat', weefsels: ['epitheel-eenlagig-plaveisel'] },
                { antwoord: 'Vierkant met ronde centrale kern', weefsels: ['epitheel-eenlagig-kubisch'] },
                { antwoord: 'Hoog met ovale basale kern', weefsels: ['epitheel-eenlagig-cilindrisch'], tip: 'Kijk naar extraatjes: microvilli, slijmbekercellen.' },
              ],
            },
          },
          { antwoord: 'Kernen op verschillende hoogtes, maar elke cel raakt de basale membraan', weefsels: ['epitheel-pseudomeerlagig'] },
          {
            antwoord: 'Meerdere lagen',
            verder: {
              vraag: 'Kijk enkel naar de bovenste cellaag.',
              takken: [
                { antwoord: 'Plat, met kernen', weefsels: ['epitheel-meerlagig-plaveisel'] },
                { antwoord: 'Plat, zonder kernen (hoornlaag)', weefsels: ['epitheel-meerlagig-verhoornd'] },
                { antwoord: 'Bol (parapluucellen)', weefsels: ['epitheel-overgang'] },
                { antwoord: 'Twee lagen kubische cellen rond een lumen', weefsels: ['epitheel-meerlagig-kubisch'] },
              ],
            },
          },
        ],
      },
    },
    {
      antwoord: 'Groepjes secretoire cellen rond kleine lumina (klier)',
      verder: {
        vraag: 'Hoe zien cytoplasma en kern eruit?',
        takken: [
          { antwoord: 'Donker cytoplasma, ronde kern', weefsels: ['klier-sereus'] },
          { antwoord: 'Helder cytoplasma, platte kern aan de basis', weefsels: ['klier-muceus'] },
          { antwoord: 'Beide soorten door elkaar', weefsels: ['klier-gemengd'] },
          { antwoord: 'Blazige cellen die kapot gaan', weefsels: ['klier-talg'] },
          { antwoord: 'Apicale snuitjes in een wijd lumen', weefsels: ['klier-apocrien'] },
          { antwoord: 'Geen afvoergang, rijk aan capillairen (endocrien)', weefsels: ['endocrien-steroid', 'endocrien-proteine'] },
        ],
      },
    },
    {
      antwoord: 'Veel tussenstof met weinig cellen, of "lege" cellen (steunweefsel)',
      verder: {
        vraag: 'Wat zie je in de tussenstof?',
        takken: [
          {
            antwoord: 'Vezels',
            verder: {
              vraag: 'Hoe dik en hoe geschikt?',
              takken: [
                { antwoord: 'Dun, ver uit elkaar, veel wit en vaatjes', weefsels: ['bw-losmazig'] },
                { antwoord: 'Dikke parallelle bundels met rijtjes kernen', weefsels: ['bw-dens-geordend'] },
                { antwoord: 'Dikke bundels kriskras', weefsels: ['bw-dens-ongeordend'] },
                { antwoord: 'Golvende of donkere elastische vezels', weefsels: ['bw-dens-elastisch'] },
                { antwoord: 'Fijn zwart netwerk (zilver)', weefsels: ['bw-reticulair'] },
              ],
            },
          },
          { antwoord: 'Grote lege cellen (zegelring) of schuimige cellen', weefsels: ['vet-wit', 'vet-bruin'] },
          { antwoord: 'Glazige matrix met cellen in hokjes (kraakbeen)', weefsels: ['kraakbeen-hyalien', 'kraakbeen-elastisch', 'kraakbeen-fibreus'], tip: 'Hyalien = homogeen; elastisch = donker vezelnet; fibreus = dikke bundels met rijtjes cellen.' },
          { antwoord: 'Harde matrix met lamellen of trabekels (bot)', weefsels: ['bot-compact', 'bot-spongieus', 'bot-fibreus'] },
          { antwoord: 'Zeer los, stervormige cellen of gelei', weefsels: ['mesenchym', 'bw-mucoid'] },
        ],
      },
    },
    {
      antwoord: 'Lange cellen of vezels, dicht opeen (spier, zenuw of pees)',
      verder: {
        vraag: 'Dwarsstreping? Waar liggen de kernen?',
        takken: [
          { antwoord: 'Gestreept, niet vertakt, veel perifere kernen', weefsels: ['spier-skelet'] },
          { antwoord: 'Gestreept, vertakt, centrale kern, intercalaire schijven', weefsels: ['spier-hart'] },
          { antwoord: 'Niet gestreept, spoelvormig, centrale kern', weefsels: ['spier-glad'] },
          { antwoord: 'Golvend met bleke randen en Schwanncelkernen', weefsels: ['zenuw-overlangs'] },
          { antwoord: 'Roze bundels met platte kernen in rijen', weefsels: ['bw-dens-geordend'], tip: 'Pees: de kernen zitten tussen de bundels, niet in de vezels.' },
        ],
      },
    },
    {
      antwoord: 'Grote cellichamen, rondjes met myeline of een fijne roze achtergrond (zenuwweefsel)',
      verder: {
        vraag: 'Wat zie je precies?',
        takken: [
          { antwoord: 'Ronde cellichamen met een kransje kleine cellen', weefsels: ['ganglion'] },
          { antwoord: 'Ronde bundel met veel kleine ringen', weefsels: ['zenuw-dwars'] },
          { antwoord: 'Piramidevormige neuronen in roze neuropil', weefsels: ['zn-cortex'] },
          { antwoord: 'Drie lagen met een rij grote peervormige cellen', weefsels: ['zn-cerebellum'] },
          { antwoord: 'Enkel kleine kernen tussen vezels', weefsels: ['zn-witte-stof'] },
          { antwoord: 'Vlokken of een kanaaltje met kubische bekleding', weefsels: ['plexus-choroideus', 'ependym'] },
        ],
      },
    },
  ],
}
