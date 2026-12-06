import sys, pathlib, json
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from common import Bouwer
B = Bouwer("H1", "Moke", "Algemene anatomische begrippen", lesuren=7)
s = B.s
def d(n): return f"H1 dia {n}"
bg = lambda naam, bron, **k: s("begrip", naam, "begrip", bron, **k)

# vlakken en assen
v_sag = bg("sagittaal vlak", d(2), nl="verdeelt het lichaam in links en rechts", inh="Gevormd door de verticale en de sagittale as; verdeelt het lichaam in links en rechts. Precies door het midden = mediaan of midsagittaal vlak; ernaast = parasagittaal vlak.", et="sagitta = pijl (Lat.)", ez="sagitta = pijl. Een pijl die je van voor in het lichaam schiet, vliegt langs de sagittale as.", vw=["begrip-frontaal-vlak", "begrip-transversaal-vlak"], key="sagittaal-vlak")
v_fro = bg("frontaal vlak", d(2), syn=["coronaal vlak"], inh="Gevormd door de verticale en de transversale as; verdeelt het lichaam in voor en achter.", vw=["begrip-sagittaal-vlak", "begrip-transversaal-vlak"], key="frontaal-vlak")
v_tra = bg("transversaal vlak", d(2), syn=["axiaal vlak", "dwars vlak"], inh="Gevormd door beide horizontale assen; verdeelt het lichaam in boven en onder.", kl=["Bij een dwarse doorsnede (bv. CT) altijd nagaan op welk niveau je zit en of je van boven (vogelperspectief) of van onder (kikkerperspectief) kijkt."], vw=["begrip-sagittaal-vlak", "begrip-frontaal-vlak"], key="transversaal-vlak")
a_ver = bg("verticale as", d(2), syn=["longitudinale as", "craniocaudale as"], inh="Loopt van boven naar onder.", key="verticale-as")
a_tra = bg("transversale as", d(2), inh="Loopt van links naar rechts; flexie en extensie gebeuren eromheen.", key="transversale-as")
a_sag = bg("sagittale as", d(2), inh="Loopt van voor naar achter; abductie en adductie gebeuren eromheen.", key="sagittale-as")
ap = bg("anatomische positie", d(2), inh="Rechtop, gezicht en ogen naar voren, armen langs het lichaam met de handpalmen naar voren, benen parallel en voeten plat op de grond met de tenen naar voren.", key="anatomische-positie")

# ligging
bg("anterior", d(3), syn=["ventraal"], inh="Vooraan (venter = buik).", vw=["begrip-posterior"], key="anterior")
bg("posterior", d(3), syn=["dorsaal"], inh="Achteraan (dorsum = rug).", vw=["begrip-anterior"], key="posterior")
bg("superior", d(3), syn=["craniaal"], inh="Boven (cranium = schedel).", vw=["begrip-inferior"], key="superior")
bg("inferior", d(3), syn=["caudaal"], inh="Onder (cauda = staart).", vw=["begrip-superior"], key="inferior")
bg("mediaal", d(3), inh="Naar de middellijn toe; mediaan = precies op de middellijn.", vw=["begrip-lateraal"], key="mediaal")
bg("lateraal", d(3), inh="Weg van de middellijn.", vw=["begrip-mediaal"], key="lateraal")
bg("proximaal", d(3), inh="Dichter bij de romp (ledematen).", vw=["begrip-distaal"], key="proximaal")
bg("distaal", d(3), inh="Verder van de romp (ledematen).", vw=["begrip-proximaal"], key="distaal")
bg("palmair", d(3), inh="Naar de handpalm toe (voet: plantair, naar de voetzool).", kl=["Palmair betekent handpalm; de pols is carpaal."], lo=["De Toledo-tekst zegt ‘palmair: met betrekking tot de pols’. Palmair betekent handpalm; de pols is carpaal. De zin ‘de axiale regio bestaat uit de regio's vanaf de oksels tot aan de botten’ is verhaspeld: axiaal = hoofd, hals en romp."], key="palmair")
bg("radiaal", d(3), inh="Duimzijde (= lateraal) in onderarm en hand; ulnair = pinkzijde (= mediaal).", key="radiaal")
bg("ipsilateraal", d(3), syn=["homolateraal"], inh="Aan dezelfde zijde.", vw=["begrip-contralateraal"], key="ipsilateraal")
bg("contralateraal", d(3), syn=["heterolateraal"], inh="Aan de andere zijde.", vw=["begrip-ipsilateraal"], key="contralateraal")
bg("axiale regio", d(3), inh="De centrale as: hoofd (cefaal), hals (cervicaal), borst (thoracaal), onderrug (lumbaal), buik (abdominaal), sacrum en os coccygis.", vw=["begrip-appendiculaire-regio"], key="axiale-regio")
bg("appendiculaire regio", d(3), inh="De ledematen die aan de as hangen.", vw=["begrip-axiale-regio"], key="appendiculaire-regio")

# beweging
bw = lambda naam, **k: bg(naam, d(4), **k)
bw("flexie", inh="Buigen: rond de transversale as in het sagittale vlak. Aan de enkel: plantairflexie.", key="flexie", vw=["begrip-extensie"])
bw("extensie", inh="Strekken: rond de transversale as in het sagittale vlak. Aan de enkel: dorsiflexie.", key="extensie", vw=["begrip-flexie"])
bw("abductie", inh="Afvoeren (weg van het lichaam): rond de sagittale as in het frontale vlak.", key="abductie", vw=["begrip-adductie"])
bw("adductie", inh="Aanvoeren: rond de sagittale as in het frontale vlak.", key="adductie", vw=["begrip-abductie"])
bw("rotatie", inh="Rond de verticale as in het transversale vlak; aan schouder en heup endorotatie (naar binnen) en exorotatie (naar buiten).", key="rotatie")
bw("endorotatie", inh="Rotatie naar binnen.", kl=["Bij endorotatie van de heup draait het onderbeen naar buiten, bij exorotatie naar binnen. Kijk naar wat het dijbeen doet, niet het onderbeen."], lo=["Bij de heup verwarren studenten endo- en exorotatie in zit. Bij endorotatie van de heup draait het onderbeen naar buiten, bij exorotatie naar binnen. Kijk naar wat het dijbeen doet, niet het onderbeen (les)."], key="endorotatie", vw=["begrip-exorotatie"])
bw("exorotatie", inh="Rotatie naar buiten.", key="exorotatie", vw=["begrip-endorotatie"])
bw("circumductie", inh="Cirkelbeweging die flexie, abductie, extensie en adductie combineert (kogelgewrichten, duim).", key="circumductie")
bw("lateroflexie", inh="Zijwaarts buigen van nek en romp.", key="lateroflexie")
bw("pronatie", inh="Handrug naar boven.", key="pronatie", vw=["begrip-supinatie"])
bw("supinatie", inh="Handpalm naar boven.", key="supinatie", vw=["begrip-pronatie"])
bw("eversie", inh="Voetzool naar buiten.", key="eversie", vw=["begrip-inversie"])
bw("inversie", inh="Voetzool naar binnen.", key="inversie", vw=["begrip-eversie"])
bw("protractie", inh="Naar voor brengen (bv. schouder, kin).", key="protractie", vw=["begrip-retractie"])
bw("retractie", inh="Naar achter brengen.", key="retractie", vw=["begrip-protractie"])

# bot
bot = lambda naam, bron, **k: s("bot", naam, "begrip", bron, **k)
bot("ossa longa", d(5), nl="lange beenderen (pijpbeenderen)", inh="Voorbeelden: humerus en femur. Schacht (diafyse), twee epifysen, metafyse.", key="longa")
bot("ossa brevia", d(5), nl="korte beenderen", inh="Cuboïdaal, bv. hand- en voetwortelbeentjes: spongiosa met dunne compacta-schil.", key="brevia")
bot("ossa plana", d(5), nl="platte beenderen", inh="Bv. schedel, sternum, scapula: twee compacta-lagen (tabula externa en interna) met daartussen spongiosa (diploë).", key="plana")
bot("ossa irregularia", d(5), nl="onregelmatige beenderen", inh="Bv. wervels, os sphenoidale.", key="irregularia")
bot("ossa sesamoidea", d(5), nl="sesambeenderen", inh="Kleine botjes in een pees (bv. patella): verminderen wrijving, verbeteren de trekrichting van de spier en beschermen de pees.", key="sesamoidea")
bot("diafyse", d(5), nl="schacht van een lang bot", inh="Schacht van een lang bot; compacta het dikst in het midden.", key="diafyse", vw=["bot-epifyse"])
bot("epifyse", d(5), nl="uiteinde van een lang bot", inh="Verbreed uiteinde, bedekt met hyalien gewrichtskraakbeen.", key="epifyse", vw=["bot-diafyse"])
bot("periost", d(5), nl="beenvlies", inh="Dik, rijk bevloeid en bezenuwd beenvlies (behalve op de gewrichtsvlakken); maakt nieuw bot aan; pezen en ligamenten hechten erop met vezels van Sharpey.", kl=["Botweefsel zelf bevat geen pijnzenuwen: de pijn bij een fractuur komt van het gescheurde periost."], key="periost")
bot("skelet", d(5), nl="skelet", inh="206 botten; axiaal skelet 80 (schedel, wervelkolom, thorax); 7 cervicale, 12 thoracale, 5 lumbale wervels; sacrum = 5 vergroeide wervels; 7 paar ware ribben, 3 paar valse (rib 8–10), 2 paar zwevende (rib 11–12). Vijf functies: steun, bescherming, hefboomwerking, bloedcelaanmaak, reservoir voor calcium en fosfaat.",
    lo=["In de kennisclip klinkt het alsof het sacrum vier vergroeide delen (S1–S4) heeft. Het sacrum bestaat uit vijf vergroeide sacrale wervels (S1–S5)."], key="skelet")

# gewrichten
gw = lambda naam, **k: s("gewricht", naam, "gewricht", d(8), **k)
gw("sutura", nl="naad", inh="Fibreus; getande naad zonder beweging (schedel, verbeent na ongeveer 30 jaar). Synarthrose.", key="sutura-type")
gw("syndesmose", nl="bindweefselverbinding", inh="Fibreus; band van collageen bindweefsel (membrana interossea tussen radius en ulna, tibiofibulaire syndesmose). Amfiarthrose.", key="syndesmose")
gw("synchondrose", nl="kraakbeenverbinding (hyalien)", inh="Kraakbeen, hyalien, rigide: groeischijf (tijdelijk), rib 1–manubrium (permanent). Synarthrose.", key="synchondrose", vw=["gewricht-symfyse"])
gw("symfyse", nl="vezelkraakbeenverbinding", inh="Vezelkraakbeen; kleine beweging: symphysis pubis, tussenwervelschijven. Amfiarthrose.", key="symfyse", vw=["gewricht-synchondrose"])
gw("synoviaal gewricht", nl="echt gewricht (diarthrose)", inh="Gewrichtsholte tussen de botten; hyalien kraakbeen; kapsel met membrana fibrosa (buiten, stevig) en membrana synovialis (binnen, produceert synovia); vrije beweging.", kl=["Synovitis: ontstoken synovium, gewricht rood, warm en gezwollen (infectie bv. ziekte van Lyme, of auto-immuniteit)."], key="synoviaal")
gw("scharniergewricht", nl="eénassig; as loodrecht op de botten", inh="Eénassig; as loodrecht op de botten zoals een deurscharnier (falangen, enkelgewricht).", key="scharnier", vw=["gewricht-rolgewricht"])
gw("rolgewricht", nl="eénassig; as evenwijdig met de botten", inh="Eénassig; as evenwijdig met de botten zoals een deurknop (art. radioulnaris proximalis, art. atlantoaxialis mediana).", key="rolgewricht", syn=["draaigewricht"], vw=["gewricht-scharnier"])
gw("zadelgewricht", nl="tweeassig", inh="Tweeassig; bol in de ene richting en hol in de andere (art. carpometacarpea van de duim).", key="zadel", vw=["gewricht-ellipsoid"])
gw("ellipsoïd gewricht", nl="tweeassig, eivormig", inh="Tweeassig; lange as voor flexie-extensie, korte voor ab-/adductie (art. radiocarpea).", key="ellipsoid", syn=["eivormig gewricht"], vw=["gewricht-zadel"])
gw("kogelgewricht", nl="drieassig", inh="Drieassig; kop in een kom (schouder, heup).", key="kogel", vw=["gewricht-vlak"])
gw("vlak gewricht", nl="drieassig, verschuiving", inh="Drieassig; verschuiving en wat rotatie (handwortel, voetwortel, facetgewrichten).", key="vlak", vw=["gewricht-kogel"])

# spier
sp = lambda naam, **k: s("begrip", naam, "begrip", d(10), **k)
sp("agonist", nl="spier die de beweging veroorzaakt", inh="Veroorzaakt de beweging; bij elleboogflexie de m. biceps brachii.", key="agonist", vw=["begrip-antagonist"])
sp("antagonist", nl="spier met tegengestelde functie", inh="Tegengestelde functie; bij elleboogflexie de m. triceps brachii. Een spier kan alleen trekken en zichzelf niet verlengen.", key="antagonist", vw=["begrip-agonist"])
sp("concentrische contractie", nl="spier verkort", inh="De spier verkort en de beweging komt overeen met de spieractie (halter optillen).", key="concentrische-contractie", vw=["begrip-excentrische-contractie", "begrip-isometrische-contractie"])
sp("excentrische contractie", nl="spier verlengt terwijl ze actief is", inh="De spier verlengt terwijl ze actief is en remt een beweging af (quadriceps bij bergaf lopen).", ez="excentrisch = remmen. De spier gaat ‘uit het centrum’ weg, dus ze wordt langer.", key="excentrische-contractie", vw=["begrip-concentrische-contractie", "begrip-isometrische-contractie"])
sp("isometrische contractie", nl="spierlengte blijft gelijk", inh="De lengte blijft gelijk: kracht, geen beweging (blijven hangen aan een stang).", key="isometrische-contractie", vw=["begrip-concentrische-contractie", "begrip-excentrische-contractie"])
sp("motorische eenheid", nl="motorneuron met zijn vezels", inh="Alle spiervezels die door hetzelfde motorneuron bezenuwd worden.", key="motorische-eenheid")
sp("spiertonus", nl="spanning in rust", inh="Lichte spanning van een spier in rust zolang de zenuw intact is.", key="spiertonus")
sp("sarcomeer", nl="contractie-eenheid", inh="Eenheid tussen twee Z-lijnen (ca. 2,5 µm); myosine (dik) en actine (dun); I-banden licht, A-banden donker.", key="sarcomeer")
sp("epimysium", nl="bindweefsel rond de hele spier", inh="Omgeeft de hele spier; bundels (fasciculi) in het perimysium; elke vezel in het endomysium.", key="epimysium")

# zenuwstelsel
zn = lambda naam, **k: s("begrip", naam, "begrip", "H1 Toledo, zenuwstelsel", **k)
zn("centraal zenuwstelsel", nl="CZS", inh="Hersenen, hersenstam en ruggenmerg: het ‘commandocentrum’.", key="centraal-zenuwstelsel", vw=["begrip-perifeer-zenuwstelsel"])
zn("perifeer zenuwstelsel", nl="PZS", inh="Hersenzenuwen en ruggenmergzenuwen zonder benig omhulsel: het ‘koeriersnetwerk’; afferent = naar het CZS, efferent = naar de spieren.", key="perifeer-zenuwstelsel", vw=["begrip-centraal-zenuwstelsel"])
zn("orthosympathisch systeem", nl="fight or flight", inh="Pupillen verwijden, hartslag en ademfrequentie stijgen; bloed naar de spieren; speeksel- en maagsap en geslachtsorganen afgeremd.", key="orthosympathisch-systeem", vw=["begrip-parasympathisch-systeem"])
zn("parasympathisch systeem", nl="rust en herstel", inh="Het omgekeerde van het orthosympathische systeem.", kl=["Flauwvallen (vasovagale syncope) = te sterke parasympathische activatie met bloeddrukdaling."], key="parasympathisch-systeem", vw=["begrip-orthosympathisch-systeem"])
zn("spinale zenuwen", nl="31 paar", inh="31 paar: 8 cervicale, 12 thoracale, 5 lumbale, 5 sacrale en 1 coccygeale. Ventrale (motorische) en dorsale (sensibele) wortel komen samen; verlaten de wervelkolom via het foramen intervertebrale.", ez="7 cervicale wervels maar 8 cervicale zenuwen, omdat C1 boven de atlas uittreedt (tussen schedel en C1).", key="spinale")

B.stuk("ls-h1-01", "Vlakken, assen en ligging", "Door het lichaam lopen drie loodrechte assen: verticaal, transversaal en sagittaal. Twee assen vormen een vlak: het sagittale vlak (links/rechts), het frontale of coronale vlak (voor/achter) en het transversale of axiale vlak (boven/onder). Liggingstermen zijn relatief: anterior/posterior, superior/inferior, mediaal/lateraal, proximaal/distaal; ipsilateraal en contralateraal geven de zijde aan.",
  ["begrip-sagittaal-vlak", "begrip-frontaal-vlak", "begrip-transversaal-vlak", "begrip-verticale-as", "begrip-transversale-as", "begrip-sagittale-as", "begrip-anatomische-positie", "begrip-mediaal", "begrip-lateraal", "begrip-proximaal", "begrip-distaal", "begrip-ipsilateraal", "begrip-contralateraal", "begrip-palmair"], d(2))
B.stuk("ls-h1-02", "Bewegingen", "Bewegingen worden beschreven vanuit de anatomische positie: flexie/extensie (transversale as, sagittaal vlak), abductie/adductie (sagittale as, frontaal vlak), rotatie (verticale as), circumductie, pro- en supinatie, eversie en inversie, protractie en retractie.",
  ["begrip-flexie", "begrip-extensie", "begrip-abductie", "begrip-adductie", "begrip-rotatie", "begrip-endorotatie", "begrip-exorotatie", "begrip-circumductie", "begrip-lateroflexie", "begrip-pronatie", "begrip-supinatie", "begrip-eversie", "begrip-inversie", "begrip-protractie", "begrip-retractie"], d(4))
B.stuk("ls-h1-03", "Bot en gewrichten", "Botten zijn levende organen. Vorm: ossa longa, brevia, plana, irregularia, sesamoidea. Gewrichten: fibreus (sutura, syndesmose), cartilagineus (synchondrose, symfyse) en synoviaal (echt gewricht). Synoviale gewrichten naar vrijheidsgraden: scharnier, rol (eénassig), zadel, ellipsoïd (tweeassig), kogel, vlak (drieassig).",
  ["bot-longa", "bot-brevia", "bot-plana", "bot-irregularia", "bot-sesamoidea", "bot-diafyse", "bot-epifyse", "bot-periost", "gewricht-sutura-type", "gewricht-syndesmose", "gewricht-synchondrose", "gewricht-symfyse", "gewricht-synoviaal", "gewricht-scharnier", "gewricht-rolgewricht", "gewricht-zadel", "gewricht-ellipsoid", "gewricht-kogel", "gewricht-vlak"], d(8))
B.stuk("ls-h1-04", "Spier en zenuwstelsel", "Een spier heeft agonisten, synergisten en antagonisten. Contracties: concentrisch (verkort), isometrisch (gelijke lengte), excentrisch (verlengt, remt). Het zenuwstelsel: CZS en PZS; somatisch en autonoom (ortho- en parasympathisch); 31 paar spinale zenuwen.",
  ["begrip-agonist", "begrip-antagonist", "begrip-concentrische-contractie", "begrip-excentrische-contractie", "begrip-isometrische-contractie", "begrip-motorische-eenheid", "begrip-centraal-zenuwstelsel", "begrip-perifeer-zenuwstelsel", "begrip-orthosympathisch-systeem", "begrip-parasympathisch-systeem", "begrip-spinale"], d(10))
B.casus("casus-h1-01", "Een rechtshandige patiënt breekt zijn scheenbeen; de pijn komt van het bot.", "Waar komt de pijn bij een fractuur vandaan?", "Botweefsel zelf bevat geen pijnzenuwen: de pijn komt van het gescheurde periost.", "samenvatting H1, p. 7")
B.casus("casus-h1-02", "Een knie is rood, warm en gezwollen na een tekenbeet.", "Welke aandoening van welk weefsel is dit?", "Synovitis: ontsteking van het synovium (bv. ziekte van Lyme na een tekenbeet; ook auto-immuun).", "samenvatting H1, p. 9")
B.casus("casus-h1-03", "Een persoon loopt bergaf; de quadriceps remt de knie af.", "Welk type contractie is dit?", "Een excentrische contractie: de spier verlengt terwijl ze actief is (excentrisch = remmen).", "samenvatting H1, p. 10")
B.volg("volg-h1-01", "Lagen van een skeletspier", "Zet de bindweefselomhulsels in volgorde van groot naar klein.", ["Epimysium (hele spier)", "Perimysium (bundels)", "Endomysium (spiervezel)", "Sarcolemma"], "samenvatting H1, p. 10")
B.volg("volg-h1-02", "Bouw van het synoviale kapsel", "Zet de lagen van buiten naar binnen: kapsel en gewrichtsholte.", ["Membrana fibrosa", "Membrana synovialis", "Cavum articulare (synovia)", "Hyalien gewrichtskraakbeen"], "samenvatting H1, p. 8")
tc = B.schrijf()
