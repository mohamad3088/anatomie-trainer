import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from common import Bouwer
B = Bouwer("H4", "Moke", "Biomechanische begrippen", lesuren=3)
s = B.s
S = "samenvatting H4 "
bg = lambda naam, bron, **k: s("begrip", naam, "begrip", bron, **k)
b1 = S + "Deelgebieden"
bg("kinematica", b1, et="Gr. kinema = beweging", inh="De bewegingsleer: de beweging zelf, zonder de krachten (elleboog: hoe beweegt de onderarm bij flexie?).", vw=["begrip-kinetica", "begrip-dynamica", "begrip-statica"], key="kinematica")
bg("kinetica", b1, inh="De krachtenleer: welke krachten spelen mee (hoeveel kracht levert de biceps?).", vw=["begrip-kinematica", "begrip-dynamica"], key="kinetica")
bg("dynamica", b1, et="Gr. dynamis = kracht", inh="Het verband tussen krachten en beweging (hoe veroorzaakt de biceps een versnelling van de onderarm?).", vw=["begrip-kinetica", "begrip-statica"], key="dynamica")
bg("statica", b1, et="Gr. statikos = stilstaand", inh="Het evenwicht tussen krachten en momenten (hoe houdt de biceps een gewicht stil met gebogen elleboog?).", vw=["begrip-dynamica", "begrip-kinetica"], key="statica")
bg("sterkteleer", b1, inh="Hoe materialen reageren op belasting (hoeveel kan een bot hebben voor het breekt?).", key="sterkteleer")
b2 = S + "Arbeid en vectoren"
bg("arbeid", b2, inh="W = F · |Δr| · cos φ: energie die wordt overgedragen wanneer een kracht een voorwerp over een afstand verplaatst; joule (J = N·m). Bij een isometrische contractie is de mechanische arbeid nul, maar het energieverbruik niet.", key="arbeid")
bg("vector", b2, et="Lat. vehere = dragen", inh="Grootheid met een grootte én een richting (krachten). Schuine krachten worden ‘kop aan staart’ opgeteld tot een resultante; één kracht kan ontbonden worden in x- en y-componenten.", key="vector")
bg("resultante", b2, inh="De som van krachten (als vectoren).", key="resultante")
b3 = S + "Wetten van Newton"
bg("eerste wet van Newton", b3, syn=["wet van de traagheid"], inh="Een voorwerp zonder resulterende kracht blijft in rust of beweegt eenparig rechtlijnig. Een kracht veroorzaakt niet de beweging zelf maar een verandering van beweging.", vw=["begrip-tweede-wet", "begrip-derde-wet"], key="eerste-wet")
bg("tweede wet van Newton", b3, syn=["kracht en versnelling"], inh="Kracht is de verandering van impuls (p = m·v) per tijdseenheid; bij constante massa F = m·a. Kracht en versnelling hebben dezelfde richting en zin. Massa is een scalaire grootheid (kg) en de maat voor traagheid.", vw=["begrip-eerste-wet", "begrip-derde-wet"], key="tweede-wet")
bg("derde wet van Newton", b3, syn=["actie en reactie"], inh="Oefent A een kracht uit op B, dan oefent B een even grote, tegengestelde kracht uit op A; ze werken op verschillende systemen en hebben dus geen resultante.", vw=["begrip-eerste-wet", "begrip-tweede-wet"], key="derde-wet")
bg("impuls", b3, inh="p = m·v, de ‘hoeveelheid beweging’.", key="impuls")
bg("massa", b3, inh="Scalaire grootheid in kg; maat voor traagheid.", key="massa")
b4 = S + "Krachtmoment en hefbomen"
bg("krachtmoment", b4, syn=["draaimoment"], inh="M = F · krachtarm: het draai-effect van een kracht rond een draaipunt. De krachtarm is de loodrechte afstand van de werklijn tot het draaipunt. De biceps heeft maximaal mechanisch voordeel bij ± 90° elleboogflexie.", key="krachtmoment")
bg("krachtarm", b4, inh="Loodrechte afstand van de werklijn van de kracht tot het draaipunt.", key="krachtarm")
bg("steunpunt", b4, syn=["draaipunt"], inh="Het punt (O of S) waarrond de hefboom draait.", key="steunpunt")
bg("last", b4, inh="Het gewicht dat je wil bewegen (L, in N).", vw=["begrip-macht"], key="last")
bg("macht", b4, inh="De kracht die je zelf levert (M, in N).", vw=["begrip-last"], key="macht")
bg("momentenevenwicht", b4, inh="In evenwicht zijn de momenten aan weerszijden gelijk (de som van alle momenten is nul): last × lastarm = macht × machtarm. Wil je met minder kracht hetzelfde bereiken, vergroot dan de machtarm.", key="momentenevenwicht")
bg("eerstegraadshefboom", b4, inh="Steunpunt in het midden (M–O–L). Voorbeeld: koevoet, schaar; in het lichaam het hoofd op de atlas (atlanto-occipitaal gewricht = steunpunt, nekspieren leveren de macht).", ez="Wat in het midden staat bepaalt de graad: 1 = steunpunt (O), 2 = last (L), 3 = macht (M): O-L-M.", vw=["begrip-hefboom-2", "begrip-hefboom-3"], key="hefboom-1")
bg("tweedegraadshefboom", b4, inh="Last in het midden (O–L–M). Voorbeeld: kruiwagen; in het lichaam op de tenen staan (voorvoet = steunpunt, kuitspier via de achillespees trekt aan de hiel). Machtarm langer dan lastarm: je wint kracht.", vw=["begrip-hefboom-1", "begrip-hefboom-3"], key="hefboom-2")
bg("derdegraadshefboom", b4, inh="Macht in het midden (O–M–L). Voorbeeld: pincet; in het lichaam de biceps bij elleboogflexie. Afstandsvergroter: korte machtarm, spier moet veel meer kracht leveren dan de last, maar kleine verkorting geeft grote snelle beweging van de hand.", vw=["begrip-hefboom-1", "begrip-hefboom-2"], key="hefboom-3")
b5 = S + "Stabiliteit"
bg("massamiddelpunt", b5, inh="Denkbeeldig, verplaatsbaar punt waarin je de hele massa geconcentreerd kan denken; stijgt als je de armen opheft en kan buiten het lichaam liggen. Je staat stabiel zolang het boven het steunvlak ligt.", key="massamiddelpunt")
bg("steunvlak", b5, inh="Het oppervlak waarop het lichaam steunt; hoe groter, hoe stabieler.", key="steunvlak")
bg("stabiliteit", b5, inh="Hangt af van de positie van het massamiddelpunt, de grootte van het steunvlak, de massa en de zwaartekrachtlijn.", key="stabiliteit")
bg("cone of economy", b5, inh="De ruimte waarin het massamiddelpunt kan bewegen zonder dat je het steunvlak verlaat (zie H2: C7-loodlijn).", key="cone-of-economy")

B.stuk("ls-h4-01", "Deelgebieden en arbeid", "Biomechanica = mechanica op levende wezens. Vijf deelgebieden: kinematica (beweging), kinetica (krachten), dynamica (krachten en beweging), statica (evenwicht) en sterkteleer. Arbeid W = F·Δr·cos φ.", ["begrip-kinematica", "begrip-kinetica", "begrip-dynamica", "begrip-statica", "begrip-sterkteleer", "begrip-arbeid", "begrip-vector", "begrip-resultante"], b1)
B.stuk("ls-h4-02", "Wetten van Newton", "1: traagheid. 2: F = m·a (kracht en versnelling). 3: actie = –reactie op verschillende systemen.", ["begrip-eerste-wet", "begrip-tweede-wet", "begrip-derde-wet", "begrip-impuls", "begrip-massa"], b3)
B.stuk("ls-h4-03", "Krachtmoment en hefbomen", "Krachtmoment = kracht × krachtarm. Hefbomen: 1e graad (steunpunt in het midden), 2e graad (last in het midden), 3e graad (macht in het midden, biceps).", ["begrip-krachtmoment", "begrip-krachtarm", "begrip-steunpunt", "begrip-last", "begrip-macht", "begrip-momentenevenwicht", "begrip-hefboom-1", "begrip-hefboom-2", "begrip-hefboom-3"], b4)
B.stuk("ls-h4-04", "Stabiliteit", "Stabiel zolang het massamiddelpunt boven het steunvlak ligt.", ["begrip-massamiddelpunt", "begrip-steunvlak", "begrip-stabiliteit", "begrip-cone-of-economy"], b5)
B.casus("casus-h4-01", "Een persoon duwt uit alle macht tegen een doos die niet beweegt en wordt moe.", "Hoeveel mechanische arbeid wordt verricht en waarom word je toch moe?", "Geen: de verplaatsing is nul. De spieren verbruiken intern ATP om de spanning vol te houden (isometrische contractie).", b2)
B.casus("casus-h4-02", "Een vrachtwagen botst met een auto.", "Voelen beide dezelfde kracht en versnellen ze evenveel?", "Beide voelen een even grote, tegengestelde kracht (3e wet), maar de lichte auto versnelt veel meer (2e wet).", b3)
B.casus("casus-h4-03", "Een dumbbell van 5 kg wordt in de hand gehouden; de biceps hecht 5 cm van de elleboog aan.", "Waarom moet de biceps veel meer kracht leveren dan 5 kg?", "De biceps werkt als derdegraadshefboom met een korte machtarm (5 cm) tegenover een lastarm van 35 cm: de spier moet veel meer kracht leveren (± 41 kg-equivalent met de getallen van de dia).", b4)
B.volg("volg-h4-01", "Hefboomgraden", "Zet in de volgorde van 1e, 2e en 3e graad wat in het midden staat.", ["Steunpunt", "Last", "Macht"], b4)
tc = B.schrijf()
