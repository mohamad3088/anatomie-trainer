import sys, pathlib, json
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from common import Bouwer
B = Bouwer("H8", "Vander Poorten", "Hoofd en hals", lesuren=16)
s = B.s
def d(n): return f"H8 dia {n}"
OOTA = "'Op Ons Oude TuinTerras At Frans Verse Groenten Van Albert Heijn' (dia)."

# ---------- Beenderen ----------
b_front = s("bot", "os frontale", "bot", d(15), nl="voorhoofdsbeen", inh="Voorhoofdsbeen: arcus superciliares, glabella, margo supraorbitalis; via de sutura coronalis verbonden met het os parietale.")
b_par = s("bot", "os parietale", "bot", d(19), nl="wandbeen", inh="Beide pariëtale beenderen zijn verbonden door de sutura sagittalis; via de sutura coronalis met het os frontale en via de sutura lambdoidea met het os occipitale.")
b_temp = s("bot", "os temporale", "bot", d(19), nl="slaapbeen", inh="Squama (schub) via de sutura squamosa aan het os parietale; processus zygomaticus, processus mastoideus, processus styloideus; in het rotsbeen zitten gehoor- en evenwichtsorgaan (meatus acusticus internus voor n. VIII).")
b_occ = s("bot", "os occipitale", "bot", d(21), nl="achterhoofdsbeen", inh="Zit via de sutura lambdoidea aan de pariëtale beenderen en via de sutura occipitomastoidea aan het mastoid; protuberantia occipitalis externa, lineae nuchae, foramen magnum, condyli occipitales (articuleren met C1).")
b_sph = s("bot", "os sphenoidale", "bot", d(23), nl="wiggenbeen", et="Gr. sphên = wig", inh="Centraal verbindingsbot met een corpus, ala major, ala minor en twee pootjes naar beneden: de processus pterygoidei (lamina medialis en lateralis).")
b_eth = s("bot", "os ethmoidale", "bot", d(21), nl="zeefbeen", inh="Ligt achter de neus, met de lamina cribrosa waar de reukzenuwtjes doorheen gaan.", kl=["Veel van wat we 'smaken' is eigenlijk ruiken via de neus."])
b_zyg = s("bot", "os zygomaticum", "bot", d(15), nl="jukbeen", et="Gr. zygon = juk", inh="Vormt de laterale orbitarand en het laterale deel van de onderrand; processus temporalis vormt met de processus zygomaticus van het os temporale de arcus zygomaticus.", syn=["zygoma"])
b_max = s("bot", "maxilla", "bot", d(15), nl="bovenkaak", inh="Grootste deel van het cranium viscerale, mediaal deel van de orbitabodem, dak van de mond; processus frontalis, processus zygomaticus, processus alveolaris en processus palatinus.", kl=["De boventanden liggen bij het kind nog in de maxilla; als ze doorbreken ontstaat de sinus maxillaris."])
b_mand = s("bot", "mandibula", "bot", d(18), nl="onderkaak", inh="Horizontaal corpus en opstijgende ramus met daartussen de angulus; processus coronoideus en processus condylaris met incisura mandibulae ertussen.", kl=["Het collum mandibulae is het zwakste punt: bij een klap op de kin breekt de mandibula daar."])
b_nas = s("bot", "os nasale", "bot", d(15), nl="neusbeen", inh="De benige neusrug bestaat uit de ossa nasalia en de processus frontalis van de maxilla.", kl=["Bij een neusfractuur breekt dit benige deel."], syn=["ossa nasalia"])
b_lac = s("bot", "os lacrimale", "bot", d(21), nl="traanbeen", et="Lat. lacrima = traan", inh="Ligt in de mediale orbitawand, met de ductus nasolacrimalis.", kl=["Daarom krijg je een snotneus als je huilt."])
b_pal = s("bot", "os palatinum", "bot", d(21), nl="gehemeltebeen", inh="De lamina horizontalis vormt het achterste deel van het harde verhemelte.")
b_vom = s("bot", "vomer", "bot", d(21), nl="ploegschaarbeen", et="Lat. vomer = ploegschaar", inh="Verbindt het verhemelte met de schedelbasis ter hoogte van het neustussenschot.")
b_hyo = s("bot", "os hyoideum", "bot", d(34), nl="tongbeen", syn=["hyoid"], et="Gr. hyoeidés = in de vorm van de letter upsilon (U)",
          inh="Klein U-vormig bot onder de mandibula en boven de larynx met een corpus, twee cornua majora (achter) en twee cornua minora (boven). Hangt niet aan een ander bot maar is ankerpunt voor spieren.",
          v="Boven: mondbodem (mm. mylohyoideus, geniohyoideus, hyoglossus, digastricus, stylohyoideus). Onder: larynx (m. thyrohyoideus, lig. thyrohyoideum), sternum (m. sternohyoideus), scapula (m. omohyoideus). Achter: pharynx (m. constrictor pharyngis medius).",
          ez="Elke spier met '-hyoideus' in haar naam hecht aan op het hyoid, en het eerste deel van de naam zegt waar ze vandaan komt. De prof verwacht dat je origo en insertie uit de naam afleidt (les).")
b_cornu_maj = s("botdeel", "cornu majus", "botonderdeel", d(34), nl="groot hoorn van het tongbeen", et="Lat. cornu = hoorn ('denk aan een Cornetto')", inh="Twee grote hoorns van het os hyoideum, naar achteren gericht.", key="majus-hyoid", vw=["botdeel-minus-hyoid"])
b_cornu_min = s("botdeel", "cornu minus", "botonderdeel", d(34), nl="klein hoorn van het tongbeen", et="Lat. cornu = hoorn", inh="Twee kleine hoorns van het os hyoideum, naar boven gericht.", key="minus-hyoid", vw=["botdeel-majus-hyoid"])
b_corpus_hyo = s("botdeel", "corpus ossis hyoidei", "botonderdeel", d(34), nl="corpus van het tongbeen", inh="Middendeel van het os hyoideum.", syn=["corpus hyoideum"], key="corpus-hyoid")

# ---------- Botonderdelen schedel ----------
bd = lambda naam, bron, **k: s("botdeel", naam, "botonderdeel", bron, **k)
bd_arc_sup = bd("arcus superciliaris", d(15), nl="wenkbrauwboog", et="cilia = wimpers (Lat.)", inh="Wenkbrauwbogen van het os frontale.", syn=["arcus superciliares"])
bd_glab = bd("glabella", d(15), nl="glabella (ruimte tussen de wenkbrauwen)", et="Lat. glaber = kaal, glad", inh="Gladde ruimte tussen de arcus superciliares op het os frontale.")
bd_msorb = bd("margo supraorbitalis", d(15), nl="bovenrand van de oogkas", inh="Bovenrand van de orbita (os frontale); mediaal ligt de incisura supraorbitalis.")
bd_isorb = bd("incisura supraorbitalis", d(15), nl="insnijding boven de oogkas", inh="Mediaal op de margo supraorbitalis.", syn=["foramen supraorbitale"], tc=True)
bd_infor = bd("foramen infraorbitale", d(15), nl="gat onder de oogkas", inh="Onder de orbita in de maxilla; hier komen de a., v. en n. infraorbitalis uit: gevoel van de wang.")
bd_alv = bd("processus alveolaris", d(15), nl="tandkaskam", et="Lat. alveolus = putje (zoals de longalveolen)", inh="Onderaan de maxilla met 8 tanden per kant (32 in totaal met de onderkaak).", syn=["processus alveolaris maxillae"], key="alveolaris-maxillae")
bd_pm = bd("protuberantia mentalis", d(15), nl="kin", et="Lat. mentum = kin, Fr. menton", inh="Kin van de mandibula, met tubercula mentalia.")
bd_tm = bd("tubercula mentalia", d(15), nl="kinknobbeltjes", inh="Knobbeltjes op de protuberantia mentalis.", syn=["tuberculum mentale"])
bd_fm = bd("foramen mentale", d(15), nl="kingat", inh="Opening op de mandibula waar de n. mentalis uitkomt voor het gevoel van de kin; einde van het canalis mandibulae.", kl=["Voorbeeld van een open examenvraag: 'dit is het foramen mentale; daar komt de zenuw uit die de kin bezenuwt'."])
bd_corpus = bd("corpus mandibulae", d(18), nl="lichaam van de onderkaak", inh="Horizontaal deel van de mandibula.")
bd_ramus = bd("ramus mandibulae", d(18), nl="opstijgende tak van de onderkaak", inh="Opstijgend deel; eindigt vooraan in de processus coronoideus en achteraan in de processus condylaris.")
bd_ang = bd("angulus mandibulae", d(18), nl="kaakhoek", inh="Hoek tussen corpus en ramus; op de buitenkant ligt de tuberositas masseterica.")
bd_tmass = bd("tuberositas masseterica", d(18), nl="kauwspierruwheid", inh="Aanhechting van de m. masseter op de buitenkant van de angulus.")
bd_lobl = bd("linea obliqua", d(18), nl="schuine lijn", inh="Loopt van de ramus naar het corpus.", syn=["linea obliqua mandibulae"], key="obliqua-mandibulae")
bd_pcor = bd("processus coronoideus", d(18), nl="kraaiensnavelvormig uitsteeksel", et="Gr. korôné = kraai (naar de snavelvorm)", inh="Einde van de ramus vooraan; aanhechting van de m. temporalis.", syn=["processus coronoideus mandibulae"], key="coronoideus-mandibulae")
bd_pcon = bd("processus condylaris", d(18), nl="gewrichtsuitsteeksel", inh="Einde van de ramus achteraan met het caput mandibulae (gewrichtskop) op een collum.", syn=["processus condylaris mandibulae"], key="condylaris-mandibulae")
bd_cap = bd("caput mandibulae", d(18), nl="kaakkop", inh="Gewrichtskop van de mandibula op het collum.")
bd_col = bd("collum mandibulae", d(18), nl="kaakhals", inh="Zwakste punt van de mandibula.", kl=["Bij een klap op de kin breekt de mandibula hier."])
bd_incm = bd("incisura mandibulae", d(18), nl="insnijding van de onderkaak", inh="Tussen processus coronoideus en condylaris; hier loopt de zenuw van de masseter doorheen.")
bd_fman = bd("foramen mandibulae", d(18), nl="kaakgat", inh="Aan de binnenkant van de ramus: ingang van het canalis mandibulae voor de n. alveolaris inferior (gevoel van de ondertanden).", vw=["botdeel-lingula-mandibulae"])
bd_ling = bd("lingula mandibulae", d(18), nl="tongetje van de onderkaak", syn=["spyx"], et="Lat. lingula = verkleinwoord van lingua", inh="Het 'tongetje' dat het foramen mandibulae deels overdekt.",
             kl=["De tandarts voelt de lingula in de mond en spuit daar de verdoving om aan de ondertanden te werken (n. alveolaris inferior; via de n. mentalis ook de kin)."], vw=["botdeel-foramen-mandibulae"])
bd_tpter = bd("tuberositas pterygoidea", d(18), nl="ruwheid voor de binnenste vleugelspier", et="Gr. pteryx = vleugel", inh="Aanhechting van de m. pterygoideus medialis aan de binnenkant van de mandibula.")
bd_lmyl = bd("linea mylohyoidea", d(18), nl="mylohyoïdlijn", et="Gr. mylé = molen, kies", inh="Aan de binnenkant van de mandibula; aanhechting van de m. mylohyoideus (mondbodem). Erboven de fovea sublingualis.", vw=["botdeel-spina-mentalis"])
bd_fovsl = bd("fovea sublingualis", d(18), nl="groeve voor de glandula sublingualis", inh="Ligt boven de linea mylohyoidea voor de glandula sublingualis.")
bd_spm = bd("spina mentalis", d(18), nl="kinstekel", inh="Vier knobbeltjes aan de binnenkant van de mandibula: de twee bovenste voor de m. genioglossus, de twee onderste voor de m. geniohyoideus.", vw=["botdeel-linea-mylohyoidea"])
bd_fdig = bd("fossa digastrica", d(18), nl="putje voor de voorste buik van de digastricus", et="Lat. fossa = gracht", inh="Putje voor de venter anterior van de m. digastricus.", syn=["fossae digastricae"])
bd_canm = bd("canalis mandibulae", d(18), nl="kaakkanaal", inh="Kanaal voor de n. alveolaris inferior; begint in het foramen mandibulae en eindigt bij het foramen mentale.")
bd_sulmyl = bd("sulcus mylohyoideus", d(18), nl="mylohyoïdgroeve", inh="Groeve aan de binnenkant van de mandibula (figuur, legende dia 18).", tc=True)
bd_apir = bd("apertura piriformis", d(15), nl="peervormige neusopening", inh="Benige voorste neusopening (figuur, legende dia 15).", tc=True)
bd_san = bd("spina nasalis anterior", d(15), nl="voorste neusstekel", inh="Benig uitsteeksel onder de apertura piriformis (figuur, legende dia 15).", tc=True)
bd_pmax = bd("processus frontalis maxillae", d(15), nl="voorhoofdsuitsteeksel van de maxilla", inh="Vormt samen met de ossa nasalia de benige neusrug; heet naar het bot waar het naartoe gaat (os frontale).", key="frontalis-maxillae")
bd_pzygmax = bd("processus zygomaticus maxillae", d(15), nl="jukbeenuitsteeksel van de maxilla", inh="Uitsteeksel van de maxilla naar het zygoma.", key="zygomaticus-maxillae")
bd_pzygtemp = bd("processus zygomaticus ossis temporalis", d(19), nl="jukbeenuitsteeksel van het slaapbeen", inh="Vormt met de processus temporalis van het zygoma de arcus zygomaticus.", key="zygomaticus-temporalis")
bd_ptemp = bd("processus temporalis ossis zygomatici", d(19), nl="slaapbeenuitsteeksel van het jukbeen", inh="Vormt met de processus zygomaticus van het os temporale de arcus zygomaticus.", key="temporalis-zygomatici")
bd_arcz = bd("arcus zygomaticus", d(19), nl="jukboog", inh="Gevormd door de processus zygomaticus van het os temporale en de processus temporalis van het zygoma; de m. temporalis loopt eronder door.")
bd_pmast = bd("processus mastoideus", d(19), nl="tepelvormig uitsteeksel", et="Gr. mastos = borst/tepel", inh="Ligt achter de uitwendige gehoorgang; insertie van de m. sternocleidomastoideus.")
bd_imast = bd("incisura mastoidea", d(19), nl="mastoïdinsnijding", inh="Oorsprong van de venter posterior van de m. digastricus; vlak ernaast komt de n. facialis uit de schedel.")
bd_ala = bd("ala major ossis sphenoidalis", d(19), nl="grote vleugel van het wiggenbeen", inh="Ligt vóór de squama van het os temporale; vormt mee de fossa temporalis.", syn=["ala major"], key="ala-major")
bd_ftemp = bd("fossa temporalis", d(19), nl="slaapgroeve", inh="Mede gevormd door de ala major van het os sphenoidale.")
bd_peo = bd("protuberantia occipitalis externa", d(21), nl="uitwendige achterhoofdsknobbel", inh="Voelbaar achteraan op het os occipitale.", syn=["inion"])
bd_lns = bd("linea nuchae superior", d(21), nl="bovenste nekspierlijn", et="Lat. nucha = nek", inh="Lateraal van de protuberantia occipitalis externa; aanhechting van nekspieren. Hier hechten de m. trapezius en de m. sternocleidomastoideus aan.", vw=["botdeel-linea-nuchae-inferior"])
bd_lni = bd("linea nuchae inferior", d(21), nl="onderste nekspierlijn", et="Lat. nucha = nek", inh="Onder de linea nuchae superior; aanhechting van de nekspieren.", vw=["botdeel-linea-nuchae-superior"])
bd_cre = bd("crista occipitalis externa", d(21), nl="uitwendige achterhoofdskam", inh="Loopt in het midden tussen de linea nuchae superior en inferior naar het foramen magnum.")
bd_fmag = bd("foramen magnum", d(21), nl="groot achterhoofdsgat", inh="'Grote gat': overgang van de medulla oblongata naar het ruggenmerg.")
bd_cocc = bd("condyli occipitales", d(21), nl="gewrichtsknobbels van het achterhoofdsbeen", inh="Liggen naast het foramen magnum; articuleren met C1.", syn=["condylus occipitalis"])
bd_ppal = bd("processus palatinus maxillae", d(21), nl="gehemeltevlak van de maxilla", inh="Voorste deel van het harde verhemelte.", key="palatinus-maxillae")
bd_lamh = bd("lamina horizontalis ossis palatini", d(21), nl="horizontale plaat van het gehemeltebeen", inh="Achterste deel van het harde verhemelte; verbonden met de processus palatinus in de sutura palatina mediana.", key="horizontalis-palatini")
bd_finc = bd("foramen incisivum", d(21), nl="snijtandgat", inh="Ligt achter de snijtanden in het harde verhemelte.")
bd_fpmaj = bd("foramen palatinum majus", d(21), nl="groot verhemeltegat", inh="Zenuwen voor het gevoel van het harde verhemelte.", vw=["botdeel-foramen-palatinum-minus"])
bd_fpmin = bd("foramen palatinum minus", d(21), nl="klein verhemeltegat", inh="Zenuwen voor het gevoel van het harde verhemelte.", vw=["botdeel-foramen-palatinum-majus"])
bd_tmax = bd("tuber maxillae", d(21), nl="bovenkaaksknobbel", inh="Ligt achter de laatste molaar.")
bd_choana = bd("choanae", d(21), nl="achterste neusopeningen", inh="Achterste openingen van de neusholte (nares vooraan, choanae achteraan).", syn=["choana"], tc=True)
bd_lcrib = bd("lamina cribrosa", d(21), nl="zeefplaat", et="Lat. cribrum = zeef", inh="Plaat van het os ethmoidale waar de reukzenuwtjes (n. olfactorius, I) doorheen gaan.")
bd_ppter = bd("processus pterygoideus", d(23), nl="vleugeluitsteeksel", et="Gr. pteryx = vleugel", inh="Twee 'pootjes' van het os sphenoidale naar beneden met een lamina medialis en lateralis; hieraan hangen de pterygoïdspieren.", syn=["processus pterygoidei"])
bd_lmed = bd("lamina medialis processus pterygoidei", d(23), nl="mediale plaat", inh="Mediale plaat van de processus pterygoideus (os sphenoidale).", key="lamina-medialis-pterygoidei", vw=["botdeel-lamina-lateralis-pterygoidei"])
bd_llat = bd("lamina lateralis processus pterygoidei", d(23), nl="laterale plaat", inh="Laterale plaat van de processus pterygoideus (os sphenoidale).", key="lamina-lateralis-pterygoidei", vw=["botdeel-lamina-medialis-pterygoidei"])
bd_fjug = bd("foramen jugulare", d(23), nl="halsaderopening", inh="Doorgang voor de v. jugularis interna en de hersenzenuwen IX (glossopharyngeus), X (vagus) en XI (accessorius).")
bd_ccar = bd("canalis caroticus", d(23), nl="halsslagaderkanaal", inh="Hier gaat de a. carotis interna de schedel in.")
bd_flac = bd("foramen lacerum", d(23), nl="gescheurd gat", inh="Aan de top van het rotsbeen; er gaat (bij de levende mens) niets wezenlijks door.")
bd_fsp = bd("foramen spinosum", d(23), nl="stekelgat", inh="Doorgang voor de a. meningea media.", vw=["botdeel-foramen-ovale"])
bd_fov = bd("foramen ovale", d(23), nl="eironde opening", inh="Doorgang voor de n. mandibularis (V3), met o.a. de motorische takken voor de kauwspieren.", vw=["botdeel-foramen-spinosum"])
bd_pst = bd("processus styloideus", d(23), nl="griffelvormig uitsteeksel", et="Gr. stylos = pen, stift", inh="Penvormig uitsteeksel van het os temporale; aanhechting van spieren en van het lig. stylomandibulare.")
bd_mae = bd("meatus acusticus externus", d(15), nl="uitwendige gehoorgang", inh="Grens tussen cranium cerebrale en viscerale loopt van het orbitadak naar de meatus acusticus externus.", syn=["porus acusticus externus"])
bd_mai = bd("meatus acusticus internus", d(12), nl="inwendige gehoorgang", inh="In het os temporale (rotsbeen); doorgang voor de 8e hersenzenuw (n. vestibulocochlearis).")
bd_copt = bd("canalis opticus", d(12), nl="oogzenuwkanaal", inh="Doorgang van de n. opticus naar de orbita (punt van de kegelvormige orbita).")
bd_tart = bd("tuberculum articulare", d(28), nl="gewrichtsknobbel", inh="Knobbel van het os temporale voor de fossa mandibularis; de kop en discus schuiven bij protrusie tot tegen het tuberculum.")
bd_fmandib = bd("fossa mandibularis", d(28), nl="kaakgewrichtskom", inh="Gewrichtsholte (fossa articularis) van het os temporale voor het caput mandibulae.", syn=["fossa articularis"])
bd_lext = bd("lamina externa", d(5), nl="buitenste compacte laag", inh="Compacte cortex aan de buitenkant van de platte schedeldakbeenderen.")
bd_dip = bd("diploë", d(5), nl="spongieuze laag van het schedeldak", et="Gr. diploé = dubbel", inh="Spongieuze laag tussen lamina externa en interna; met beenmerg en bloedaanmaak.", syn=["diploe"])
bd_lint = bd("lamina interna", d(5), nl="binnenste compacte laag", inh="Cortex aan de binnenkant van de schedeldakbeenderen.")
bd_pcvert = bd("tuberculum m. scaleni anterioris", d(47), nl="scalenusknobbeltje op rib 1", inh="Knobbeltje op rib 1 waaraan de m. scalenus anterior insereert.", syn=["tuberculum musculi scaleni anterioris"], key="tuberculum-scaleni-anterioris")
bd_tc6 = bd("tuberculum caroticum", d(57), nl="halsslagaderknobbeltje van C6", inh="Knobbeltje op C6; insertie van de onderste schuine bundel van de m. longus colli.", syn=["tuberculum caroticum van C6"])
bd_pbas = bd("pars basilaris ossis occipitalis", d(57), nl="basisdeel van het achterhoofdsbeen", inh="Insertie van m. longus capitis en m. rectus capitis anterior.", syn=["pars basilaris"], key="pars-basilaris")
bd_pjug = bd("processus jugularis ossis occipitalis", d(57), nl="drukgatuitsteeksel van het achterhoofdsbeen", inh="Insertie van de m. rectus capitis lateralis.", syn=["processus jugularis"], key="jugularis-occipitalis")

# ---------- Suturen ----------
su = lambda naam, bron, **k: s("sutura", naam, "botonderdeel", bron, key=naam.replace("sutura ", "").replace(" ", "-"), **k)
su_cor = su("sutura coronalis", d(15), nl="kroonnaad", et="corona = kroon (Lat.)", inh="Verbindt het os frontale met de ossa parietalia.",
            ez="Coronaal komt van corona = kroon: de naad loopt waar een koning zijn kroon draagt (les).", vw=["sutura-sagittalis", "sutura-lambdoidea"])
su_sag = su("sutura sagittalis", d(15), nl="pijlnaad", et="sagitta = pijl (Lat.)", inh="Verbindt beide pariëtale beenderen.",
            ez="Sagittaal komt van sagitta = pijl: denk aan Willem Tell die een pijl door de appel op het hoofd van zijn zoon schiet, van voor naar achter (les).", vw=["sutura-coronalis", "sutura-lambdoidea"])
su_lam = su("sutura lambdoidea", d(19), nl="lambdanaad", inh="Verbindt het os occipitale met de pariëtale beenderen.",
            ez="De sutura lambdoidea lijkt achteraan op de Griekse letter lambda (Λ) (les).", vw=["sutura-coronalis", "sutura-sagittalis"])
su_sq = su("sutura squamosa", d(15), nl="schubnaad", inh="Verbindt de squama (schub) van het os temporale met het os parietale.")
su_om = su("sutura occipitomastoidea", d(19), nl="occipitomastoïdnaad", inh="Verbindt het os occipitale met het mastoid.", ez="De meeste andere suturen heten naar de twee botten die ze verbinden (occipitomastoidea, temporozygomatica, parietomastoidea…) (les).")
su_pm = su("sutura palatina mediana", d(21), nl="mediane verhemeltenaad", inh="Verbindt de processus palatinus van de maxilla met de lamina horizontalis van het os palatinum; vergroeit die niet, dan heb je een lip-kaak-verhemeltespleet.", syn=["sutura palatina"])
su_pam = su("sutura parietomastoidea", d(19), nl="pariëtomastoïdnaad", inh="Verbindt het os parietale met het mastoid.", ez="Naam = de twee botten die ze verbindt.", tc=True)
su_tz = su("sutura temporozygomatica", d(19), nl="temporozygomatische naad", inh="Verbindt het os temporale met het zygoma.", ez="Naam = de twee botten die ze verbindt.", tc=True)

# ---------- Gewricht en ligamenten ----------
g_tmg = s("gewricht", "articulatio temporomandibularis", "gewricht", d(28), nl="kaakgewricht", syn=["kaakgewricht", "TMG"],
          inh="Synoviaal gewricht tussen het caput mandibulae en de fossa mandibularis van het os temporale, met daarvoor het tuberculum articulare. Binnenin ligt een discus articularis (schokdemper, 'zoals de meniscus in de knie') die de holte in twee verdeelt. Het kapsel is zwak en wordt lateraal versterkt door het lig. laterale.",
          f=["Scharnierbeweging: openen en sluiten (elevatie en depressie)", "Translatie: kop en discus schuiven naar voren tot tegen het tuberculum articulare (protrusie/protractie) en terug (retractie), en zijwaarts: malen zoals een molensteen"],
          kl=["Naast het kaakgewricht zijn er in de schedel alleen nog de gewrichtjes tussen de gehoorbeentjes echte gewrichten."])
disc = s("begrip", "discus articularis", "begrip", d(28), nl="gewrichtsschijf", inh="Schokdemper in het kaakgewricht die de gewrichtsholte in twee verdeelt (zoals de meniscus in de knie).", key="discus-articularis-tmg")
l_lat = s("lig", "lig. laterale", "ligament", d(28), nl="zijband van het kaakgewricht", inh="Versterkt het zwakke gewrichtskapsel van het kaakgewricht lateraal.", key="laterale-tmg")
l_sm = s("lig", "lig. stylomandibulare", "ligament", d(28), nl="griffel-onderkaakband", inh="Loopt van de processus styloideus naar de mandibula; geleidt de mandibula bij openen en sluiten.", key="stylomandibulare", vw=["lig-sphenomandibulare"])
l_sph = s("lig", "lig. sphenomandibulare", "ligament", d(28), nl="wiggenbeen-onderkaakband", inh="Geleidt de mandibula bij openen en sluiten.", key="sphenomandibulare", vw=["lig-stylomandibulare"])
l_th = s("lig", "lig. thyrohyoideum", "ligament", d(34), nl="schildklier-tongbeenband", inh="Verbinding tussen het os hyoideum en de larynx (het schildkraakbeen).", key="thyrohyoideum", tc=True)
l_cth = s("lig", "lig. cricothyroideum", "ligament", d(46), nl="ringschildkraakbeenband", inh="Net onder de adamsappel, oppervlakkig gelegen luchtweg.", kl=["Bij acute verstikking (bv. tongzwelling bij anafylaxie) maak je een snede in het lig. cricothyroideum (coniotomie) of in de trachea (tracheotomie)."],
          lo=["Net onder de adamsappel liggen de luchtwegen oppervlakkig: bij acute verstikking (bv. tongzwelling bij anafylaxie) doe je een coniotomie (snede in het lig. cricothyroideum) of een tracheotomie (snede in de trachea)."], key="cricothyroideum")
l_ts = s("lig", "lig. transversum scapulae", "ligament", d(46), nl="dwarse schouderbladband", inh="Oorsprong van de venter inferior van de m. omohyoideus.", key="transversum-scapulae", tc=True)
cth = s("begrip", "cartilago thyroidea", "begrip", d(46), nl="schildkraakbeen", syn=["schildkraakbeen"], et="Gr. thyreos = schild", inh="Schildkraakbeen van de larynx; de adamsappel.", key="thyroidea")
ccr = s("begrip", "cartilago cricoidea", "begrip", d(46), nl="ringkraakbeen", syn=["ringkraakbeen"], inh="Ringkraakbeen van de larynx (figuur dia 47).", key="cricoidea", tc=True)

# ---------- Zenuwen ----------
nz = lambda naam, bron, **k: s("nerv", naam, "zenuw", bron, **k)
n_I = nz("n. olfactorius", d(24), nl="reukzenuw (I)", syn=["nervus I", "hersenzenuw I", "N I"], f=["Reuk"], v="Door de lamina cribrosa", ez=OOTA, key="i-olfactorius")
n_II = nz("n. opticus", d(24), nl="oogzenuw (II)", syn=["nervus II", "hersenzenuw II"], f=["Zicht"], v="Door het canalis opticus", ez=OOTA, key="ii-opticus")
n_III = nz("n. oculomotorius", d(24), nl="oogbewegingszenuw (III)", syn=["nervus III", "hersenzenuw III"], f=["Oogbewegingen"], ez=OOTA, key="iii-oculomotorius")
n_IV = nz("n. trochlearis", d(24), nl="rolzenuw (IV)", syn=["nervus IV", "hersenzenuw IV"], f=["Oogbewegingen"], ez=OOTA, key="iv-trochlearis")
n_V = nz("n. trigeminus", d(65), nl="drielingzenuw (V)", syn=["nervus V", "hersenzenuw V", "n. V"], et="Lat. trigeminus = drieling", f=["Gevoel van gelaat", "Motorisch voor de kauwspieren"],
         v="Drie takken: V1 n. ophthalmicus, V2 n. maxillaris, V3 n. mandibularis. Het gelaat en het voorhoofd worden niet door cervicale zenuwen bezenuwd maar door de n. trigeminus.", ez=OOTA, key="v-trigeminus")
n_VI = nz("n. abducens", d(24), nl="afvoerende oogzenuw (VI)", syn=["nervus VI", "hersenzenuw VI"], f=["Oogbewegingen"], ez=OOTA, key="vi-abducens")
n_VII = nz("n. facialis", d(24), nl="aangezichtszenuw (VII)", syn=["nervus VII", "hersenzenuw VII", "n. VII"], f=["Alle mimische spieren (ook het platysma)"], v="Komt naast de processus styloideus en de incisura mastoidea uit de schedel (foramen stylomastoideum), loopt door de glandula parotis en vertakt zich daar.",
          ez="De facialis komt naast de processus styloideus en de incisura mastoidea uit de schedel en geeft daar takjes af aan de stylohyoideus en de achterste buik van de digastricus. De voorste buik ligt naast de mylohyoideus en krijgt dezelfde zenuw: V3 (les).", key="vii-facialis")
n_VIII = nz("n. vestibulocochlearis", d(24), nl="gehoor- en evenwichtszenuw (VIII)", syn=["nervus VIII", "hersenzenuw VIII"], f=["Gehoor en evenwicht"], v="Door de meatus acusticus internus", ez=OOTA, key="viii-vestibulocochlearis")
n_IX = nz("n. glossopharyngeus", d(24), nl="tong-keelzenuw (IX)", syn=["nervus IX", "hersenzenuw IX"], f=["o.a. zacht verhemelte"], v="Door het foramen jugulare", ez=OOTA, key="ix-glossopharyngeus")
n_X = nz("n. vagus", d(24), nl="zwervende zenuw (X)", syn=["nervus X", "hersenzenuw X"], f=["o.a. de stembanden"], v="Door het foramen jugulare", ez=OOTA, key="x-vagus")
n_XI = nz("n. accessorius", d(24), nl="bijzenuw (XI)", syn=["nervus XI", "hersenzenuw XI", "n. XI"], f=["Bezenuwt de m. sternocleidomastoideus en de m. trapezius"], v="Door het foramen jugulare; loopt door de m. sternocleidomastoideus naar de m. trapezius in de achterste halsdriehoek. De ramus trapezius (C3–C4) van de plexus cervicalis voegt zich erbij (spinale input).",
          kl=["Kan bij een halsklieruitruiming beschadigd raken: de trapezius atrofieert, hangende schouder, de patiënt krijgt zijn arm niet meer omhoog."],
          lo=["De prof zei dat de accessorius de trapezius en sternocleidomastoideus bezenuwt en daardoor 'nodig is om de arm op te heffen'. Bedoeld is: de trapezius roteert de scapula naar boven, zodat de arm boven 90° kan."],
          ez=OOTA, key="xi-accessorius")
n_XII = nz("n. hypoglossus", d(24), nl="tongzenuw (XII)", syn=["nervus XII", "hersenzenuw XII", "n. XII"], f=["Tongbewegingen (motorische zenuw van de tong)"], v="Door het canalis hypoglossi. C1-vezels lopen een stuk met de n. hypoglossus mee (radix superior van de ansa cervicalis; takjes voor m. geniohyoideus en m. thyrohyoideus).",
          ez=OOTA, key="xii-hypoglossus")
n_V1 = nz("n. ophthalmicus", d(65), nl="oogtak van de trigeminus (V1)", syn=["V1", "n. trigeminus V1"], f=["Gevoel van het voorhoofd (via de nn. supraorbitalis en supratrochlearis)"], key="v1-ophthalmicus")
n_V2 = nz("n. maxillaris", d(65), nl="bovenkaaktak van de trigeminus (V2)", syn=["V2", "n. trigeminus V2"], f=["Gevoel van het middengelaat, o.a. de n. infraorbitalis door het foramen infraorbitale"], key="v2-maxillaris")
n_V3 = nz("n. mandibularis", d(65), nl="onderkaaktak van de trigeminus (V3)", syn=["V3", "n. trigeminus V3"], f=["Gevoel van onderkaak, kin en slaap (via de n. alveolaris inferior, de n. mentalis en de n. auriculotemporalis)", "Motorisch voor de kauwspieren en de m. mylohyoideus", "Geeft later de n. lingualis"], v="Gaat door het foramen ovale.", key="v3-mandibularis")
n_ai = nz("n. alveolaris inferior", d(18), nl="onderste tandzenuw", f=["Gevoel van de ondertanden"], v="Door het foramen mandibulae in het canalis mandibulae; eindigt als n. mentalis door het foramen mentale.", kl=["De tandarts verdooft hem aan de lingula mandibulae."], key="alveolaris-inferior")
n_men = nz("n. mentalis", d(15), nl="kinzenuw", f=["Gevoel van de kin"], v="Komt uit het foramen mentale (einde van de n. alveolaris inferior).", key="mentalis")
n_io = nz("n. infraorbitalis", d(15), nl="zenuw onder de oogkas", f=["Gevoel van de wang"], v="Door het foramen infraorbitale (tak van V2).", key="infraorbitalis")
n_so = nz("n. supraorbitalis", d(65), nl="zenuw boven de oogkas", f=["Gevoel van het voorhoofd"], v="Tak van V1 (n. ophthalmicus).", key="supraorbitalis")
n_st = nz("n. supratrochlearis", d(65), nl="zenuw boven de katrol", f=["Gevoel van het voorhoofd"], v="Tak van V1 (n. ophthalmicus).", key="supratrochlearis")
n_at = nz("n. auriculotemporalis", d(65), nl="oor-slaapzenuw", f=["Gevoel van de slaap"], v="Tak van V3 (n. mandibularis).", key="auriculotemporalis")
n_lg = nz("n. lingualis", d(65), nl="tongzenuw (gevoel)", v="Komt 'later' uit V3 (n. mandibularis).", key="lingualis", tc=True)
n_my = nz("n. mylohyoideus", d(71), nl="zenuw voor de mondbodemspier", v="Tak van V3; bezenuwt de m. mylohyoideus.", key="mylohyoideus")
n_ph = nz("n. phrenicus", d(57), nl="middenrifzenuw", seg="C3–C5", syn=["nervus phrenicus"], f=["Motorische zenuw van het diafragma"], v="Draait rond de laterale rand van de m. scalenus anterior, daalt op diens voorvlakte af naar het diafragma.",
          kl=["Bilaterale beschadiging is een groot probleem voor de ademhaling: het diafragma valt uit, de patiënt moet met de hulpademhalingsspieren ademen (scaleni, SCM, pectoralis minor, serratus anterior) en moet beademd worden.", "'Waar komt hij vandaan en wat doet hij' is een typische examenvraag."], key="phrenicus")
n_om = nz("n. occipitalis minor", d(62), nl="kleine achterhoofdszenuw", seg="C2", f=["Huid en scalp achter het oor (sensorisch)"], v="Plexus cervicalis; komt rond de achterrand van de m. sternocleidomastoideus te voorschijn.", key="occipitalis-minor", vw=["nerv-occipitalis-major"])
n_am = nz("n. auricularis magnus", d(62), nl="grote oorzenuw", seg="C2–C3", f=["Huid van de oorschelp, over de parotis en het mastoid (sensorisch)"], v="Plexus cervicalis; rond de achterrand van de m. sternocleidomastoideus.",
          kl=["De halschirurg ziet hem bij elke halsincisie; bij een parotisoperatie wordt hij soms doorgenomen, met een doof oor als gevolg dat na ongeveer een jaar herstelt."], key="auricularis-magnus")
n_tc = nz("n. transversus colli", d(62), nl="dwarse halszenuw", seg="C2–C3", f=["Huid van de voorste hals (sensorisch)"], v="Plexus cervicalis; loopt dwars naar voren rond de achterrand van de m. sternocleidomastoideus.",
          lo=["Op een dia bij de dermatomen staat de n. transversus colli bij C4 en de prof zei dat ook even; volgens de plexusdia en de cursustekst is het C2–C3."], key="transversus-colli")
n_sc = nz("nn. supraclaviculares", d(62), nl="zenuwen boven het sleutelbeen", seg="C3–C4", f=["Huid boven de clavicula tot de tweede rib (sensorisch)"], v="Plexus cervicalis; rond de achterrand van de m. sternocleidomastoideus.", syn=["n. supraclavicularis"], key="supraclaviculares")
n_sub = nz("n. suboccipitalis", d(65), nl="onderhoofdszenuw", seg="C1 (dorsaal)", f=["Vooral motorisch voor de spiertjes van de suboccipitale driehoek"], v="Ramus posterior (hoort niet bij de plexus cervicalis).", key="suboccipitalis")
n_omaj = nz("n. occipitalis major", d(65), nl="grote achterhoofdszenuw", seg="C2 (dorsaal)", f=["Huid van een groot deel van de achterhoofdshuid"], v="Ramus posterior (niet plexus cervicalis). Komt onder de m. obliquus capitis inferior te voorschijn, doorboort de m. semispinalis capitis en de m. trapezius.",
           kl=["Geklemd tussen hypertone nekspieren: eenzijdige occipitale hoofdpijn met drukpijn op het achterhoofd."], key="occipitalis-major", vw=["nerv-occipitalis-minor"])
n_ot = nz("n. occipitalis tertius", d(65), nl="derde achterhoofdszenuw", seg="C3 (dorsaal)", f=["Huid onder het occiput"], v="Ramus posterior (niet plexus cervicalis).", key="occipitalis-tertius")
pl_c = s("nerv", "plexus cervicalis", "zenuw", d(59), nl="halsplexus", et="Lat. cervix = hals", seg="C2–C4 (met bijdragen van C1 en C5)",
         inh="Bestaat uit de rami anteriores van C2–C4, met bijdragen van C1 en C5; ligt in de achterste halsdriehoek. Geeft spiertakken (motorisch) en huidtakken (sensorisch).",
         v="Spiertakken: n. phrenicus (C3–C5), ansa cervicalis (radix superior C1 en radix inferior C2–C3), korte takjes C2–C4 voor longus capitis en colli, C3–C4 voor de scaleni en de levator scapulae, ramus trapezius (C3–C4). Huidtakken: n. occipitalis minor (C2), n. auricularis magnus (C2–C3), n. transversus colli (C2–C3), nn. supraclaviculares (C3–C4).",
         ez="Huidtakken komen allemaal te voorschijn rond de achterrand van de m. sternocleidomastoideus (punctum nervosum, aanvulling).", key="cervicalis")
pl_b = s("nerv", "plexus brachialis", "zenuw", d(47), nl="armplexus", inh="Loopt tussen de m. scalenus anterior en m. scalenus medius, boven de a. subclavia.", key="brachialis")
ansa = s("nerv", "ansa cervicalis", "zenuw", d(46), nl="halslus", et="Lat. ansa = lus, hengsel", seg="C1–C3",
         inh="Lus van de plexus cervicalis voor de infrahyoïdale spieren: radix superior (C1, loopt eerst mee met de n. hypoglossus) en radix inferior (C2–C3).",
         f=["Bezenuwt de infrahyoïdale spieren"], lo=["De prof zei in de les eerst dat de sternohyoideus door de 'n. hypoglossus' bezenuwd wordt. Strikt genomen zijn het C1-vezels die met de hypoglossus meelopen (ansa cervicalis); de hypoglossus zelf is de motorische zenuw van de tong."], key="ansa-cervicalis")
ar_sup = s("nerv", "radix superior ansae cervicalis", "zenuw", d(59), nl="bovenste wortel van de halslus", seg="C1", inh="Loopt mee met de n. hypoglossus.", syn=["radix superior"], et="Radix = wortel (denk aan een radijs)", key="radix-superior", vw=["nerv-radix-inferior"])
ar_inf = s("nerv", "radix inferior ansae cervicalis", "zenuw", d(59), nl="onderste wortel van de halslus", seg="C2–C3", syn=["radix inferior"], et="Radix = wortel (denk aan een radijs)", key="radix-inferior", vw=["nerv-radix-superior"])

# ---------- Bloedvaten ----------
a_ci = s("vat", "a. carotis interna", "bloedvat", d(23), nl="inwendige halsslagader", v="Gaat via het canalis caroticus de schedel in.", key="carotis-interna")
a_mm = s("vat", "a. meningea media", "bloedvat", d(23), nl="middelste hersenvliesslagader", v="Door het foramen spinosum.", key="meningea-media")
a_cc = s("vat", "a. carotis communis", "bloedvat", d(47), nl="gemeenschappelijke halsslagader", v="Ligt in de vaatschede met de v. jugularis interna (figuur dia 47).", key="carotis-communis", tc=True)
v_ji = s("vat", "v. jugularis interna", "bloedvat", d(23), nl="inwendige halsader", v="Verlaat de schedel via het foramen jugulare.", key="jugularis-interna")
v_sc = s("vat", "v. subclavia", "bloedvat", d(47), nl="ondersleutelbeenader", v="Buigt vóór de m. scalenus anterior over rib 1 (de a. subclavia erachter).", key="subclavia", vw=["vat-subclavia-a"])
a_sc = s("vat", "a. subclavia", "bloedvat", d(47), nl="ondersleutelbeenslagader", v="Loopt achter de m. scalenus anterior, tussen scalenus anterior en medius, onder de plexus brachialis.", key="subclavia-a", vw=["vat-subclavia"])

# ---------- Spieren: hals ----------
sp = lambda naam, bron, **k: s("m", naam, "spier", bron, **k)
m_plat = sp("m. platysma", d(42), nl="halshuidspier", et="Gr. platys = plat", o="Onderrand van de mandibula", i="Huid van de bovenste thorax", inn="n. facialis (VII)", f=["Mimische spier; actief bij een angstreactie (mondhoeken omlaag trekken)"], v="Dunne huidspier direct onderhuids, bovenop de oppervlakkige fascia.", vw=["m-depressor-anguli-oris"])
m_scm = sp("m. sternocleidomastoideus", d(42), nl="kopknikker", syn=["SCM"], et="sternum + Gr. kleis (sleutel; vandaar Lat. clavicula = sleuteltje) + mastoideus",
           o="Twee koppen: manubrium sterni en het mediale einde van de clavicula (daartussen de fossa supraclavicularis minor)", i="Processus mastoideus en linea nuchae superior", inn="n. accessorius (XI) en plexus cervicalis",
           f=["Bilateraal: flexie van het hoofd", "Unilateraal: draaien en extensie van het hoofd met het gezicht naar de andere kant (contralaterale rotatie), homolaterale lateroflexie", "Hulpademhalingsspier bij gefixeerd hoofd"],
           v="Ligt in een splitsing van de lamina superficialis.", kl=["Torticollis (scheefhals; Lat. tortus = gedraaid, collum = hals): aangeboren door geboortetrauma of als 'stijve nek' bij een virale infectie."],
           ez="Rechtshandige tennisspeler die zijn hoofd naar links draait: de rechter SCM werkt (contralaterale rotatie).", vw=["m-trapezius"])
m_trap = sp("m. trapezius", d(42), nl="monnikskapspier", inn="n. accessorius (XI)", i="Linea nuchae superior (samen met de SCM; zie rugspieren, prof. Moke)", v="Zit achteraan ook in een splitsing van de lamina superficialis.", f=["Roteert de scapula naar boven, zodat de arm boven 90° kan"], tc=True, vw=["m-sternocleidomastoideus"])
m_sh = sp("m. sternohyoideus", d(46), nl="borstbeen-tongbeenspier", o="Achterkant van het manubrium sterni en de articulatio sternoclavicularis", i="Os hyoideum", inn="ansa cervicalis (C1–C3)", f=["Trekt hyoid en larynx naar beneden na het slikken"], v="Infrahyoïdale spier (strap muscle), middelste laag, omgeven door de lamina pretrachealis.",
          lo=["De prof zei in de les eerst dat de sternohyoideus door de 'n. hypoglossus' bezenuwd wordt. Strikt genomen zijn het C1-vezels die met de hypoglossus meelopen (ansa cervicalis); de hypoglossus zelf is de motorische zenuw van de tong."], vw=["m-omohyoideus", "m-sternothyroideus"])
m_oh = sp("m. omohyoideus", d(46), nl="schouderblad-tongbeenspier", et="Gr. ômos = schouder; Fr. omoplate = schouderblad", o="Lig. transversum scapulae (venter inferior)", i="Os hyoideum (venter superior, lateraal van de sternohyoideus)", inn="ansa cervicalis (C1–C3)", f=["Trekt hyoid en larynx naar beneden na het slikken"],
         v="Twee buiken (net als de digastricus): venter inferior → tussenpees die via de middelste halsfascia vastzit op de vaatschede (v. jugularis, a. carotis) → venter superior naar het hyoid.", vw=["m-sternohyoideus"])
m_st = sp("m. sternothyroideus", d(46), nl="borstbeen-schildkraakbeenspier", et="Gr. thyreos = schild", o="Achterkant van het manubrium sterni", i="Linea obliqua van het schildkraakbeen (cartilago thyroidea)", inn="ansa cervicalis (C1–C3)", f=["Trekt de larynx omlaag"], v="Dieper dan de sternohyoideus.", vw=["m-thyrohyoideus"])
m_th = sp("m. thyrohyoideus", d(46), nl="schildkraakbeen-tongbeenspier", o="Linea obliqua van het schildkraakbeen (cartilago thyroidea)", i="Os hyoideum", inn="C1 via de n. hypoglossus", f=["Trekt hyoid en larynx naar beneden na het slikken"], vw=["m-sternothyroideus"])
m_sa = sp("m. scalenus anterior", d(47), nl="voorste trapspier", et="Gr. skalênos = ongelijkzijdig", o="Tuberculum anterius van de processus transversi C3–C6", i="Tuberculum m. scaleni anterioris van rib 1", inn="takjes van de plexus cervicalis en brachialis (C3–C4)",
          f=["Flexie en rotatie van de wervelkolom", "Hulpademhaling: rib 1 (en 2) optrekken"], v="Op zijn voorvlakte loopt de n. phrenicus (C3–C5). De v. subclavia buigt vóór de scalenus anterior over rib 1, de a. subclavia erachter.",
          kl=["Bij ademnood (bv. een pasgeborene met een slappe luchtweg en stridor) zie je de huid boven de clavicula naar binnen gezogen worden.", "Anesthesisten die een subclaviakatheter plaatsen moeten deze driehoek perfect kennen: je prikt in de vene (vóór de scalenus anterior), niet in de arterie of de plexus brachialis erachter."],
          lo=["Subclaviakatheter: vóór de scalenus anterior ligt de v. subclavia; erachter de a. subclavia en de plexus brachialis. 'Zo'n schema is typisch wat je op het examen krijgt.'"], vw=["m-scalenus-medius", "m-scalenus-posterior"])
m_sm = sp("m. scalenus medius", d(51), nl="middelste trapspier", o="Zijrand van de sulcus spinalis van C2–C7", i="Rib 1, achter de groeve van de a. subclavia", inn="takjes van de plexus cervicalis en brachialis (C3–C4)", f=["Flexie en rotatie van de wervelkolom", "Hulpademhaling: rib 1 en 2 optrekken"], v="Tussen scalenus anterior en medius lopen de a. subclavia (onder) en de plexus brachialis (boven).",
          lo=["Op dia 50 staat voor de scalenus medius 'C1–C6', op dia 51 en in de cursustekst 'C2–C7'. Leer C2–C7."], vw=["m-scalenus-anterior", "m-scalenus-posterior"])
m_sp = sp("m. scalenus posterior", d(51), nl="achterste trapspier", o="Tuberculum posterius van C4–C6", i="Bovenrand van rib 2", inn="takjes van de plexus cervicalis en brachialis", f=["Flexie en rotatie van de wervelkolom", "Hulpademhaling: rib 1 en 2 optrekken"], vw=["m-scalenus-anterior", "m-scalenus-medius"])
m_lcol = sp("m. longus colli", d(57), nl="lange halsspier", o="Drie bundels: onderste schuine (T1–T3), bovenste schuine (tubercula anteriora C3–C5), rechte bundel (corpora C5–T3)", i="Onderste schuine: tuberculum caroticum van C6; bovenste schuine: tuberculum anterius van de atlas; rechte bundel: C2–C4", inn="plexus cervicalis (C2–C4)",
            f=["Buigt de nek naar voren en opzij, met lichte contralaterale rotatie"], v="Prevertebrale spier (diepe laag, lamina prevertebralis).", vw=["m-longus-capitis"])
m_lcap = sp("m. longus capitis", d(57), nl="lange hoofdspier", o="Processus transversi C3–C6", i="Pars basilaris ossis occipitalis", inn="plexus cervicalis (C2–C4)", f=["Flexie van het hoofd"], vw=["m-longus-colli"])
m_rca = sp("m. rectus capitis anterior", d(57), nl="voorste rechte hoofdspier", o="Basis van de processus transversus van C1", i="Pars basilaris ossis occipitalis", inn="plexus cervicalis", f=["Het hoofd knikt voorwaarts"], vw=["m-rectus-capitis-lateralis"])
m_rcl = sp("m. rectus capitis lateralis", d(57), nl="zijdelingse rechte hoofdspier", o="Bovenkant van de processus transversus van C1", i="Processus jugularis ossis occipitalis", inn="plexus cervicalis (C1)", f=["Buigt het hoofd naar dezelfde kant"],
           lo=["In de les werd voor de rectus capitis lateralis 'naar T1' gezegd; dat is een versprekking of transcriptiefout: het is C1."], vw=["m-rectus-capitis-anterior"])
m_splc = sp("m. splenius capitis", d(57), nl="hoofdspier (achterste nekspier)", inn="zie rugspieren (prof. Moke)", v="Achterste nekspier, dieper dan de trapezius (zie rugspieren, prof. Moke).", tc=True)
m_ls = sp("m. levator scapulae", d(57), nl="schouderbladlichter", inn="takjes van de plexus cervicalis (C3–C4)", v="Achterste nekspier (zie rugspieren, prof. Moke).", tc=True)

# ---------- Spieren: suprahyoidaal en kauw ----------
m_sty = sp("m. stylohyoideus", d(71), nl="griffel-tongbeenspier", o="Processus styloideus", i="Os hyoideum (wortel van het cornu majus); splitst bij zijn insertie om de tussenpees van de digastricus door te laten, als een katrol", inn="n. facialis (VII)", f=["Trekt het hyoid naar achter en boven (heft hyoid en larynx bij het slikken)"],
          v="Suprahyoïdale spier; de n. facialis komt vlak ernaast uit de schedel (foramen stylomastoideum).", ez="De facialis komt naast de processus styloideus en de incisura mastoidea uit de schedel en geeft daar zijn takjes af aan de stylohyoideus en de achterste buik van de digastricus (les).", vw=["m-digastricus"])
m_dig = sp("m. digastricus", d(71), nl="tweebuikige spier", et="Gr. di = twee + gastêr = buik", o="Venter posterior: incisura mastoidea; venter anterior: fossa digastrica van de mandibula", i="Tussenpees loopt door de stylohyoideus en zit met een fibreuze lus vast op het hyoid", inn="Venter posterior: n. facialis (VII); venter anterior: n. mandibularis (V3)",
           f=["Heft het hyoid en de larynx bij het slikken", "Venter anterior opent de mond"], v="Twee buiken verbonden door een tussenpees (net als de omohyoideus).", vw=["m-stylohyoideus", "m-mylohyoideus"])
m_digp = sp("m. digastricus, venter posterior", d(71), nl="achterste buik van de digastricus", o="Incisura mastoidea", i="Tussenpees → fibreuze lus op het hyoid", inn="n. facialis (VII)", f=["Heft het hyoid"], v="Facialis komt vlak naast de incisura mastoidea uit de schedel.", key="digastricus-venter-posterior", vw=["m-digastricus-venter-anterior"])
m_diga = sp("m. digastricus, venter anterior", d(71), nl="voorste buik van de digastricus", o="Fossa digastrica van de mandibula", i="Tussenpees → fibreuze lus op het hyoid", inn="n. mandibularis (V3)", f=["Heft het hyoid en opent de mond"], v="Ligt naast de m. mylohyoideus en krijgt dezelfde zenuw (V3).", key="digastricus-venter-anterior", vw=["m-digastricus-venter-posterior"])
m_myl = sp("m. mylohyoideus", d(71), nl="mondbodemspier", et="Gr. mylé = molen, kies", o="Linea mylohyoidea van de mandibula", i="Raphe in de middellijn en os hyoideum", inn="n. mylohyoideus (uit V3, n. mandibularis)", f=["Vormt de mondbodem", "Heft het hyoid en de larynx bij het slikken"], vw=["m-geniohyoideus"])
m_gh = sp("m. geniohyoideus", d(71), nl="kin-tongbeenspier", et="Gr. geneion = kin", o="Onderste knobbeltjes van de spina mentalis", i="Os hyoideum", inn="C1 via de n. hypoglossus", f=["Trekt mandibula en hyoid naar elkaar toe"], v="Ligt boven de m. mylohyoideus.", vw=["m-mylohyoideus"])
m_gg = sp("m. genioglossus", d(18), nl="kin-tongspier", et="Gr. geneion = kin, glôssa = tong", o="Bovenste knobbeltjes van de spina mentalis", f=["Steekt de tong uit"], v="Tongspier (verder behandeld in 'Spijsvertering en voeding').", inn="n. hypoglossus (XII)", tc=True)
m_hg = sp("m. hyoglossus", d(34), nl="tongbeen-tongspier", o="Os hyoideum", v="Verbindt het hyoid met de tong (mondbodem).", tc=True)
m_cpm = sp("m. constrictor pharyngis medius", d(34), nl="middelste keelsnoerder", o="Os hyoideum", v="Ligt achter het hyoid (pharynx).", tc=True)
m_mas = sp("m. masseter", d(18), nl="kauwspier", o="Arcus zygomaticus", i="Tuberositas masseterica van de mandibula", inn="n. mandibularis (V3)", f=["Kauwspier"], v="De kauwspieren zijn de sterkste spieren van het lichaam.", tc=True)
m_temp = sp("m. temporalis", d(19), nl="slaapspier", i="Processus coronoideus van de mandibula", inn="n. mandibularis (V3)", f=["Kauwspier"], v="Loopt onder de arcus zygomaticus door.", tc=True)
m_pm = sp("m. pterygoideus medialis", d(18), nl="binnenste kauwspier", et="Gr. pteryx = vleugel", i="Tuberositas pterygoidea van de mandibula", inn="n. mandibularis (V3)", f=["Kauwspier"], tc=True, vw=["m-pterygoideus-lateralis"])
m_pl = sp("m. pterygoideus lateralis", d(28), nl="buitenste vleugelspier", f=["Trekt de kop van de mandibula naar voren (protrusie)"], inn="n. mandibularis (V3)", v="Hangt aan de processus pterygoideus van het os sphenoidale.", tc=True, vw=["m-pterygoideus-medialis"])

# ---------- Mimische spieren ----------
mi = lambda naam, **k: sp(naam, d(74), inn="n. facialis (VII)", **k)
m_oro = mi("m. orbicularis oris", nl="kringspier van de mond", et="Lat. orbis = cirkel, os/oris = mond", f=["Vormt de lippen en sluit de mond (belangrijk om bij het eten niets te verliezen)"], v="Kringspier rond de mond; depressoren eindigen onderaan in, elevatoren bovenaan.")
m_dli = mi("m. depressor labii inferioris", nl="onderlipneertrekker", f=["Trekt de onderlip omlaag"], vw=["m-depressor-anguli-oris"])
m_dao = mi("m. depressor anguli oris", nl="mondhoekneertrekker", et="angulus = hoek", f=["Trekt de mondhoek omlaag"], vw=["m-depressor-labii-inferioris", "m-platysma"])
m_ris = mi("m. risorius", nl="lachspier", et="Lat. ridere = lachen", f=["Trekt de mondhoek opzij"])
m_llsan = mi("m. levator labii superioris alaeque nasi", nl="bovenlip- en neusvleugellichter", et="ala nasi = neusvleugel", f=["Heft de bovenlip en de neusvleugel"], vw=["m-levator-labii-superioris"])
m_lls = mi("m. levator labii superioris", nl="bovenliplichter", f=["Heft de bovenlip"], vw=["m-levator-labii-superioris-alaeque-nasi"])
m_zma = mi("m. zygomaticus major", nl="grote jukbeenspier", o="Zygomaticum (jukbeen)", i="Mondhoek", f=["Heft de mondhoek (lachen)"], vw=["m-zygomaticus-minor"])
m_zmi = mi("m. zygomaticus minor", nl="kleine jukbeenspier", o="Zygomaticum (jukbeen)", i="Bovenlip", f=["Heft de bovenlip"], vw=["m-zygomaticus-major"])
m_pro = mi("m. procerus", nl="neusrugspier", f=["Verbindt de neus met het voorhoofd"], tc=True)
m_nas = mi("m. nasalis", nl="neusspier", v="Pars alaris en pars transversa.")
m_oo = mi("m. orbicularis oculi", nl="kringspier van het oog", f=["Sluit de ogen"], v="Kringspier rond het oog.")
m_cor = mi("m. corrugator supercilii", nl="wenkbrauwfronser", f=["Fronst de wenkbrauwen"])
m_of = mi("m. occipitofrontalis", nl="achterhoofds-voorhoofdsspier", v="Voorste (frontale) en achterste (occipitale) spierbuik verbonden door een plat peesblad, de galea aponeurotica.")
galea = s("begrip", "galea aponeurotica", "begrip", d(74), nl="peesblad van de schedel", et="Lat. galea = helm", inh="Plat peesblad dat de frontale en occipitale buik van de m. occipitofrontalis verbindt; onderdeel van de scalp.",
          ez="SCALP = Skin, Connective tissue (dens), Aponeurosis (galea), Loose connective tissue, Pericranium (aanvulling).", kl=["De beweging van de hoofdhuid over de schedel gebeurt in het losmazige bindweefsel onder de galea; dat is ook het vlak waarlangs vroeger gescalpeerd werd."], key="galea")
scalp = s("regio", "scalp", "regio", d(74), nl="hoofdhuid", inh="Van buiten naar binnen: huid, dens bindweefsel, galea aponeurotica met de occipitofrontalis, losmazig bindweefsel, periost (pericranium).", ez="SCALP = Skin, Connective tissue (dens), Aponeurosis (galea), Loose connective tissue, Pericranium (aanvulling).", key="scalp")

# ---------- Regio's en begrippen ----------
r_cc = s("regio", "cranium cerebrale", "regio", d(12), nl="hersenschedel (neurocranium)", syn=["neurocranium"], et="Lat. cranium = schedel", inh="Beschermende 'doos' voor de hersenen en hersenvliezen; de bodem is de schedelbasis, met openingen voor zenuwen en bloedvaten. In het os temporale (rotsbeen) zit het gehoor- en evenwichtsorgaan.", key="cerebrale", vw=["regio-viscerale"])
r_cv = s("regio", "cranium viscerale", "regio", d(12), nl="gelaatsschedel (splanchnocranium)", syn=["splanchnocranium"], et="Lat. viscera = ingewanden", inh="Bevat de oogkassen (orbitae), de neusholte (nares vooraan, choanae achteraan), de neusbijholten (sinus paranasales) en de mondholte met de tong.", key="viscerale", vw=["regio-cerebrale"])
r_hnth = s("regio", "grens hoofd-hals", "begrip", d(12), nl="grens tussen hoofd en hals", inh="Lijn van de onderrand van de mandibula naar de linea nuchae superior. Grens hals/nek–thorax: van het manubrium sterni en de claviculae naar C7. Grens tussen cranium cerebrale en viscerale: van het orbitadak naar de meatus acusticus externus.", key="hoofd-hals", tc=True)
r_ahd = s("regio", "achterste halsdriehoek", "regio", d(42), nl="achterste halsdriehoek", inh="Ligt tussen de m. sternocleidomastoideus, de m. trapezius en de clavicula; hier ligt de plexus cervicalis.", key="achterste-halsdriehoek", vw=["regio-voorste-halsdriehoek"])
r_vhd = s("regio", "voorste halsdriehoek", "regio", d(42), nl="voorste halsdriehoek", inh="Ligt tussen de m. sternocleidomastoideus, de middellijn en de onderrand van de mandibula.", key="voorste-halsdriehoek", vw=["regio-achterste-halsdriehoek"])
r_fsm = s("regio", "fossa supraclavicularis minor", "regio", d(42), nl="kleine sleutelbeenskuil", inh="Kleine driehoek tussen de twee koppen van de m. sternocleidomastoideus.", key="supraclavicularis-minor")
r_ls = s("begrip", "lamina superficialis", "begrip", d(42), nl="oppervlakkig blad van de halsfascie", inh="Oppervlakkig blad van de fascia cervicalis; omgeeft de oppervlakkige laag: m. platysma, m. sternocleidomastoideus en m. trapezius (die in een splitsing van de lamina liggen).", key="lamina-superficialis", vw=["begrip-lamina-pretrachealis", "begrip-lamina-prevertebralis"])
r_lp = s("begrip", "lamina pretrachealis", "begrip", d(42), nl="middelste blad van de halsfascie", inh="Middelste blad van de fascia cervicalis, voor de trachea; omgeeft de infrahyoïdale spieren (strap muscles).", key="lamina-pretrachealis", vw=["begrip-lamina-superficialis", "begrip-lamina-prevertebralis"])
r_lpv = s("begrip", "lamina prevertebralis", "begrip", d(42), nl="diep blad van de halsfascie", inh="Diepe blad van de fascia cervicalis, voor de wervels; omgeeft de scaleni en de prevertebrale spieren.", key="lamina-prevertebralis", vw=["begrip-lamina-superficialis", "begrip-lamina-pretrachealis"])
r_pal = s("begrip", "palatum molle", "begrip", d(12), nl="zacht verhemelte", syn=["velum palatinum"], inh="Een spier: bij neusademhaling hangt het omlaag; bij eten en drinken gaat het omhoog en sluit het de nasopharynx af.", kl=["Werkt het niet (bv. na verwijdering bij kanker), dan krijg je nasale regurgitatie."], key="palatum-molle")
r_pd = s("begrip", "palatum durum", "begrip", d(21), nl="hard verhemelte", inh="Gevormd door de processus palatinus van de maxilla (voor) en de lamina horizontalis van het os palatinum (achter).", key="palatum-durum", tc=True)
r_np = s("regio", "nasopharynx", "regio", d(12), nl="neus-keelholte", inh="Deel van de pharynx achter de neus.", key="nasopharynx", vw=["regio-oropharynx", "regio-laryngopharynx"])
r_op = s("regio", "oropharynx", "regio", d(12), nl="mond-keelholte", inh="Deel van de pharynx achter de mond.", key="oropharynx", vw=["regio-nasopharynx", "regio-laryngopharynx"])
r_lph = s("regio", "laryngopharynx", "regio", d(12), nl="strottenhoofd-keelholte", syn=["hypopharynx"], inh="Deel van de pharynx achter het strottenhoofd (larynx).", key="laryngopharynx", vw=["regio-nasopharynx", "regio-oropharynx"])
r_sut = s("begrip", "sutura", "begrip", d(12), nl="naad", et="Lat. sutura = naad", inh="Fibreuze, onbeweeglijke verbinding tussen schedelbeenderen; bij de pasgeborene nog beweeglijk zodat de botten bij de geboorte over elkaar kunnen schuiven.", key="sutura-begrip")
r_occ = s("begrip", "occlusie", "begrip", d(15), nl="gebitsluiting", inh="Op elkaar passen van de tanden: de bovenste snijtanden staan net voor de onderste.", kl=["Goede occlusie is belangrijk omdat de kauwspieren de sterkste spieren van het lichaam zijn en scheve belasting de tanden verslijt (het werk van de orthodontist)."], key="occlusie")
r_sin = s("regio", "sinus paranasales", "regio", d(12), nl="neusbijholten", inh="Luchthoudende (gepneumatiseerde) holten in botten van het cranium viscerale.", key="sinus-paranasales", tc=True)

# ---------- Figuren ----------
B.fig("fig-h8-mandibula-binnen", "f8_5.png", "Mandibula, binnenzicht", d(18), [
  (bd_corpus, .31, .45), (bd_ang, .16, .58), (bd_ramus, .83, .5), (bd_pcor, .84, .23), (bd_pcon, .90, .36), (bd_incm, .84, .31),
  (bd_fman, .77, .45), (bd_ling, .76, .43), (bd_tpter, .81, .54), (bd_lmyl, .62, .43), (bd_spm, .48, .39), (bd_fdig, .44, .41), (bd_sulmyl, .68, .5), (bd_canm, .74, .5)],
  maskers=[(.04,.66,.90,.33)])
B.fig("fig-h8-schedel-voor", "f8_4.png", "Schedel, vooraanzicht", d(15), [
  (b_front, .58, .21), (b_zyg, .85, .56), (b_nas, .57, .46), (b_max, .48, .65), (b_mand, .53, .92), (bd_glab, .62, .41),
  (bd_isorb, .45, .39), (bd_infor, .49, .59), (bd_apir, .57, .63), (bd_san, .61, .66), (bd_fm, .74, .90), (bd_tmass, .41, .87), (bd_alv, .50, .73)],
  maskers=[(.01,.09,.30,.70)])
B.fig("fig-h8-schedel-zij", "f8_6.png", "Schedel, zijaanzicht", d(19), [
  (b_par, .67, .33), (su_cor, .58, .17), (su_lam, .95, .49), (su_sq, .81, .45), (su_pam, .88, .55), (bd_arcz, .60, .63), (bd_pst, .68, .75),
  (bd_pcon, .66, .66), (bd_mae, .71, .65), (bd_pcor, .54, .70), (bd_ang, .62, .95), (bd_corpus, .48, .93), (bd_fm, .41, .94), (bd_san, .35, .63),
  (b_nas, .375, .46), (b_front, .42, .29), (b_temp, .66, .52), (bd_alv, .36, .72), (bd_tmax, .48, .70), (bd_ala, .53, .49), (su_tz, .50, .62)],
  maskers=[(.02,.13,.27,.80)])
B.fig("fig-h8-schedel-achter", "f8_7.png", "Schedel, achteraanzicht", d(21), [
  (su_sag, .54, .27), (b_par, .33, .33), (b_occ, .55, .49), (su_lam, .37, .50), (bd_peo, .535, .62), (bd_pmast, .31, .72),
  (bd_lns, .63, .65), (bd_lni, .45, .67), (bd_cre, .48, .75), (bd_imast, .37, .68), (su_om, .70, .61)],
  maskers=[(.08,.10,.20,.80),(.73,.10,.27,.80),(.60,.0,.20,.07)])
B.fig("fig-h8-schedelbasis", "f8_8.png", "Schedelbasis (onderaanzicht)", d(23), [
  (bd_finc, .55, .15), (su_pm, .56, .23), (b_vom, .57, .47), (bd_choana, .53, .40), (bd_fpmaj, .50, .33), (bd_fpmin, .50, .37),
  (bd_lmed, .455, .44), (bd_llat, .69, .48), (bd_tmax, .44, .36), (b_zyg, .78, .30), (bd_flac, .515, .54), (bd_ccar, .466, .59),
  (bd_fjug, .405, .65), (bd_fmag, .54, .725), (bd_ppal, .55, .20)],
  maskers=[(.015,.115,.25,.46)])
B.fig("fig-h8-hyoid", "f8_11.png", "Os hyoideum", d(34), [(b_cornu_maj, .08, .18), (b_cornu_min, .28, .60), (b_corpus_hyo, .53, .72)],
  maskers=[(.25,.0,.45,.24),(.30,.25,.40,.22),(.42,.46,.28,.14)])
B.fig("fig-h8-infrahyoid", "f8_14.jpg", "Infrahyoïdale spieren", d(47), [
  (b_hyo, .47, .38), (cth, .49, .48), (m_oh, .41, .52), (ccr, .49, .567), (m_sh, .43, .63), (v_ji, .66, .366), (m_th, .57, .435), (a_cc, .62, .476), (m_st, .57, .557)],
  maskers=[(.0,.36,.19,.30),(.78,.33,.22,.25),(.0,.93,1.0,.07)])
B.fig("fig-h8-plexus", "f8_17.png", "Plexus cervicalis", d(59), [
  (n_XII, .125, .31), (n_tc, .13, .52), (ar_inf, .22, .72), (ar_sup, .17, .71), (n_sc, .26, .92), (n_ph, .32, .92), (n_XI, .45, .45), (n_am, .50, .28), (n_om, .55, .32)],
  maskers=[(.69,.115,.28,.40)])
B.fig("fig-h8-huidtakken", "f8_18.png", "Huidtakken van de plexus cervicalis", d(62), [
  (n_tc, .52, .44), (n_om, .57, .31), (n_am, .55, .36), (n_XI, .59, .45), (m_trap, .63, .60), (m_scm, .43, .71), (n_sc, .51, .81)],
  maskers=[(.04,.19,.26,.05),(.04,.68,.28,.05),(.75,.27,.23,.05),(.75,.32,.23,.05),(.77,.42,.21,.05),(.78,.58,.2,.05),(.45,.95,.25,.05)])
B.fig("fig-h8-suprahyoid", "f8_20.jpg", "Suprahyoïdale spieren (lateraal)", d(71), [
  (m_sty, .54, .43), (m_myl, .62, .44), (m_diga, .68, .47), (m_digp, .44, .40), (m_th, .51, .565), (m_oh, .47, .67), (m_gh, .67, .51),
  (b_hyo, .58, .54), (m_st, .52, .865), (m_sh, .58, .90), (cth, .585, .67), (ccr, .57, .78), (b_mand, .49, .32)],
  maskers=[(.43,.05,.12,.06),(.58,.02,.14,.11),(.76,.36,.23,.09),(.76,.45,.22,.09),(.70,.53,.24,.06),(.69,.60,.15,.06),(.64,.64,.32,.05),(.65,.69,.2,.05),(.64,.77,.2,.05),(.62,.85,.24,.1),(.23,.84,.25,.05),(.06,.45,.2,.1),(.03,.54,.22,.05),(.0,.62,.22,.05)])

# ---------- Leerstukken (Leren-modus) ----------
B.stuk("ls-h8-01", "Compartimenten van hoofd en hals", "Het hoofd bestaat uit twee delen. Het cranium cerebrale (hersenschedel, neurocranium) is de beschermende 'doos' voor de hersenen en de hersenvliezen; de bodem is de schedelbasis, met openingen voor zenuwen en bloedvaten. Het cranium viscerale (gelaatsschedel) bevat de oogkassen, de neusholte (nares vooraan, choanae achteraan), de neusbijholten en de mondholte met de tong. De grens tussen beide loopt van het orbitadak naar de meatus acusticus externus. De keelholte (pharynx) heeft drie delen: nasopharynx (achter de neus), oropharynx (achter de mond) en laryngopharynx (achter het strottenhoofd). De nek is het achterste deel, de hals het voorste deel met luchtweg, voedselweg, de grote bloedvaten en het tongbeen.",
  [r_cc, r_cv, r_np, r_op, r_lph, r_hnth], d(12))
B.stuk("ls-h8-02", "Het schedeldak en de suturen", "De schedelbeenderen van het dak zijn platte beenderen met een lamina externa (compacte cortex buiten), een lamina interna (cortex binnen) en daartussen het spongieuze diploë (Gr. diploé = dubbel; met beenmerg en bloedaanmaak). Ze zijn verbonden door suturen (Lat. sutura = naad): fibreuze, onbeweeglijke verbindingen. Sagittaal komt van sagitta = pijl, coronaal van corona = kroon, de sutura lambdoidea lijkt op de Griekse letter lambda. De meeste andere suturen heten naar de twee botten die ze verbinden.",
  [bd_lext, bd_dip, bd_lint, r_sut, su_sag, su_cor, su_lam, su_sq, su_om], d(14), "fig-h8-schedel-zij")
B.stuk("ls-h8-03", "De schedel van voren", "Os frontale: arcus superciliares met daartussen de glabella, margo supraorbitalis met mediaal de incisura supraorbitalis. De benige neusrug bestaat uit de ossa nasalia en de processus frontalis van de maxilla. Os zygomaticum (jukbeen) vormt de laterale orbitarand. Maxilla: grootste deel van het cranium viscerale; onder de orbita ligt het foramen infraorbitale (gevoel van de wang); onderaan de processus alveolaris. Mandibula: protuberantia mentalis met tubercula mentalia en het foramen mentale waar de n. mentalis uitkomt.",
  [b_front, bd_arc_sup, bd_glab, bd_msorb, bd_isorb, b_nas, b_zyg, b_max, bd_infor, bd_alv, bd_pm, bd_fm, n_io, n_men], d(15), "fig-h8-schedel-voor")
B.stuk("ls-h8-04", "De mandibula in detail", "De mandibula heeft een horizontaal corpus en een opstijgende ramus, met de angulus ertussen. Op de buitenkant van de angulus ligt de tuberositas masseterica; de linea obliqua loopt van ramus naar corpus. De ramus eindigt vooraan in de processus coronoideus en achteraan in de processus condylaris met het caput op een collum; daartussen ligt de incisura mandibulae. Aan de binnenkant: foramen mandibulae (ingang van het canalis mandibulae voor de n. alveolaris inferior), de lingula mandibulae, de tuberositas pterygoidea, de linea mylohyoidea, de spina mentalis en de fossa digastrica.",
  [bd_corpus, bd_ramus, bd_ang, bd_tmass, bd_lobl, bd_pcor, bd_pcon, bd_cap, bd_col, bd_incm, bd_fman, bd_ling, bd_tpter, bd_lmyl, bd_fovsl, bd_spm, bd_fdig, bd_canm, n_ai], d(18), "fig-h8-mandibula-binnen")
B.stuk("ls-h8-05", "Zijaanzicht en achteraanzicht", "Lateraal zie je het os frontale, via de sutura coronalis verbonden met het os parietale; de sutura sagittalis verbindt beide pariëtale beenderen. De squama van het os temporale zit via de sutura squamosa aan het os parietale. De arcus zygomaticus bestaat uit de processus zygomaticus (os temporale) en de processus temporalis (zygoma). Achter de uitwendige gehoorgang ligt de processus mastoideus. Achteraan: protuberantia occipitalis externa, linea nuchae superior en inferior, crista occipitalis externa en het foramen magnum.",
  [su_cor, su_sag, su_sq, bd_arcz, bd_pmast, bd_ala, bd_ftemp, bd_peo, bd_lns, bd_lni, bd_cre, bd_fmag, su_lam, su_om], d(19), "fig-h8-schedel-achter")
B.stuk("ls-h8-06", "Schedelbasis en harde verhemelte", "Vooraan ligt het harde verhemelte: de processus palatinus van de maxilla en de lamina horizontalis van het os palatinum, verbonden in de sutura palatina mediana. Verder: foramen incisivum, foramina palatina majus en minus, tuber maxillae, vomer, os ethmoidale (lamina cribrosa), os lacrimale en het os sphenoidale met zijn processus pterygoidei (lamina medialis en lateralis). Belangrijke openingen: foramen jugulare, canalis caroticus, foramen lacerum, foramen spinosum, foramen ovale.",
  [bd_ppal, bd_lamh, su_pm, bd_finc, bd_fpmaj, bd_fpmin, bd_tmax, b_vom, b_eth, bd_lcrib, b_lac, b_sph, bd_ppter, bd_cocc, bd_fjug, bd_ccar, bd_flac, bd_fsp, bd_fov, bd_pst], d(23), "fig-h8-schedelbasis")
B.stuk("ls-h8-07", "De hersenzenuwen", "De twaalf hersenzenuwen: I n. olfactorius (reuk; lamina cribrosa) – II n. opticus (zicht; canalis opticus) – III n. oculomotorius, IV n. trochlearis en VI n. abducens (oogbewegingen) – V n. trigeminus (gevoel gelaat, kauwspieren) – VII n. facialis (mimische spieren, ook het platysma; door de parotis) – VIII n. vestibulocochlearis (gehoor en evenwicht) – IX n. glossopharyngeus – X n. vagus – XI n. accessorius (m. sternocleidomastoideus en trapezius) – XII n. hypoglossus (tong). Ezelsbrug: 'Op Ons Oude TuinTerras At Frans Verse Groenten Van Albert Heijn'.",
  [n_I, n_II, n_III, n_IV, n_V, n_VI, n_VII, n_VIII, n_IX, n_X, n_XI, n_XII], d(24))
B.stuk("ls-h8-08", "Het kaakgewricht", "Een synoviaal gewricht tussen het caput mandibulae en de fossa mandibularis van het os temporale, met daarvoor het tuberculum articulare. Binnenin ligt een discus articularis die de holte in twee verdeelt. Het kapsel is zwak en wordt lateraal versterkt door het lig. laterale; het lig. stylomandibulare en het lig. sphenomandibulare geleiden de mandibula. Het gewricht doet een scharnierbeweging én een translatie (protrusie/retractie en zijwaarts).",
  [g_tmg, disc, bd_tart, bd_fmandib, l_lat, l_sm, l_sph, m_pl], d(28))
B.stuk("ls-h8-09", "Het os hyoideum", "Een klein U-vormig bot onder de mandibula en boven de larynx, los voelbaar boven je adamsappel. Corpus, twee cornua majora (achter) en twee cornua minora (boven). Het hangt niet aan een ander bot vast maar is het ankerpunt voor spieren: boven de mondbodem, onder de larynx (m. thyrohyoideus), het sternum (m. sternohyoideus) en de scapula (m. omohyoideus), achter de pharynx (m. constrictor pharyngis medius). Elke spier met '-hyoideus' in de naam hecht aan op het hyoid; het eerste deel van de naam zegt waar ze vandaan komt.",
  [b_hyo, b_cornu_maj, b_cornu_min, b_corpus_hyo, m_sh, m_oh, m_th, m_myl, m_gh, m_sty, m_dig], d(34), "fig-h8-hyoid")
B.stuk("ls-h8-10", "Halsspieren en fascielagen", "De halsspieren liggen in drie lagen, elk omgeven door een blad van de fascia cervicalis: lamina superficialis (oppervlakkig), lamina pretrachealis (middelste) en lamina prevertebralis (diep). Oppervlakkig: m. platysma, m. sternocleidomastoideus en m. trapezius. De achterste halsdriehoek ligt tussen SCM, trapezius en clavicula; de voorste tussen SCM, middellijn en mandibula; de fossa supraclavicularis minor tussen de twee koppen van de SCM.",
  [r_ls, r_lp, r_lpv, m_plat, m_scm, m_trap, r_ahd, r_vhd, r_fsm], d(42))
B.stuk("ls-h8-11", "Infrahyoïdale spieren", "Middelste laag, omgeven door de lamina pretrachealis. Ze trekken het hyoid en de larynx naar beneden na het slikken en worden bezenuwd door de ansa cervicalis (een lus van C1–C3). M. sternohyoideus, m. omohyoideus (twee buiken), m. sternothyroideus (dieper) en m. thyrohyoideus (C1 via de n. hypoglossus). Klinisch: net onder de adamsappel liggen de luchtwegen oppervlakkig (coniotomie in het lig. cricothyroideum).",
  [m_sh, m_oh, m_st, m_th, ansa, ar_sup, ar_inf, l_cth, cth, ccr, l_ts], d(46), "fig-h8-infrahyoid")
B.stuk("ls-h8-12", "Scalenusspieren en prevertebrale spieren", "Laterale groep (lamina prevertebralis): m. scalenus anterior (tuberculum anterius C3–C6 → tuberculum m. scaleni anterioris van rib 1; n. phrenicus op de voorvlakte), m. scalenus medius (C2–C7 → rib 1) en m. scalenus posterior (C4–C6 → rib 2). V. subclavia vóór de scalenus anterior; a. subclavia en plexus brachialis erachter. Prevertebraal: m. longus colli, m. longus capitis, m. rectus capitis anterior en lateralis.",
  [m_sa, m_sm, m_sp, bd_pcvert, v_sc, a_sc, pl_b, m_lcol, m_lcap, m_rca, m_rcl, bd_tc6, bd_pbas, bd_pjug], d(47))
B.stuk("ls-h8-13", "De plexus cervicalis", "De plexus cervicalis bestaat uit de rami anteriores van C2–C4, met bijdragen van C1 en C5, en ligt in de achterste halsdriehoek. Spiertakken: n. phrenicus (C3–C5), ansa cervicalis (radix superior C1 en radix inferior C2–C3), korte takjes naar longus capitis/colli, scaleni, levator scapulae, en de ramus trapezius die met de n. accessorius meegaat. Huidtakken (rond de achterrand van de SCM): n. occipitalis minor (C2), n. auricularis magnus (C2–C3), n. transversus colli (C2–C3), nn. supraclaviculares (C3–C4).",
  [pl_c, n_ph, ansa, ar_sup, ar_inf, n_om, n_am, n_tc, n_sc, n_XI], d(59), "fig-h8-plexus")
B.stuk("ls-h8-14", "Rami posteriores en trigeminus", "Rami posteriores horen niet bij de plexus cervicalis maar zijn ook belangrijk: n. suboccipitalis (C1), n. occipitalis major (C2), n. occipitalis tertius (C3). Het gelaat en voorhoofd worden bezenuwd door de n. trigeminus (V) met drie takken: V1 n. ophthalmicus (nn. supraorbitalis en supratrochlearis), V2 n. maxillaris (n. infraorbitalis) en V3 n. mandibularis (n. alveolaris inferior, n. mentalis, n. auriculotemporalis; ook motorisch voor kauwspieren en mylohyoideus; later de n. lingualis).",
  [n_sub, n_omaj, n_ot, n_V, n_V1, n_V2, n_V3, n_so, n_st, n_io, n_ai, n_men, n_at, n_lg, n_my], d(65), "fig-h8-huidtakken")
B.stuk("ls-h8-15", "Suprahyoïdale spieren", "Ze heffen het hyoid en de larynx bij het slikken. M. stylohyoideus (n. facialis), m. digastricus (venter posterior: n. facialis; venter anterior: V3), m. mylohyoideus (mondbodem; V3), m. geniohyoideus (C1 via de n. hypoglossus). De facialis komt naast de processus styloideus en de incisura mastoidea uit de schedel en geeft daar takjes af aan de stylohyoideus en de venter posterior; de voorste buik ligt naast de mylohyoideus en krijgt dezelfde zenuw: V3.",
  [m_sty, m_dig, m_digp, m_diga, m_myl, m_gh, bd_imast, bd_pst, n_VII, n_V3], d(71), "fig-h8-suprahyoid")
B.stuk("ls-h8-16", "Mimische spieren en scalp", "Alle mimische spieren worden bezenuwd door de n. facialis (VII), die uit het mastoid komt en zich in de glandula parotis vertakt. M. orbicularis oris (sluit de mond), depressoren (m. depressor labii inferioris, m. depressor anguli oris, platysma), m. risorius, elevatoren (m. levator labii superioris alaeque nasi, m. levator labii superioris, mm. zygomatici), m. procerus, m. nasalis, m. orbicularis oculi, m. corrugator supercilii, m. occipitofrontalis met de galea aponeurotica. SCALP: huid, dens bindweefsel, galea aponeurotica, losmazig bindweefsel, pericranium.",
  [n_VII, m_oro, m_dli, m_dao, m_ris, m_llsan, m_lls, m_zma, m_zmi, m_pro, m_nas, m_oo, m_cor, m_of, galea, scalp], d(74))

# ---------- Functievragen ----------
B.func("func-h8-01", "Contralaterale rotatie van het hoofd (gezicht naar de andere kant)", "hoofd/hals", [m_scm], d(42), secundair=[m_lcol])
B.func("func-h8-02", "Het hyoid en de larynx heffen bij het slikken", "hals", [m_sty, m_dig, m_myl, m_gh], d(71))
B.func("func-h8-03", "Het hyoid en de larynx omlaag trekken na het slikken", "hals", [m_sh, m_oh, m_st, m_th], d(46))
B.func("func-h8-04", "Hulpademhaling: rib 1 en 2 optrekken", "hals", [m_sa, m_sm, m_sp], d(47), secundair=[m_scm])
B.func("func-h8-05", "Flexie van het hoofd (naar voren knikken)", "hoofd/hals", [m_lcap, m_rca], d(57), secundair=[m_scm])
B.func("func-h8-06", "De mondhoek omlaag trekken", "gelaat", [m_dao, m_plat], d(74))
B.func("func-h8-07", "De bovenlip heffen", "gelaat", [m_lls, m_llsan, m_zmi], d(74))
B.func("func-h8-08", "De ogen sluiten", "gelaat", [m_oo], d(74))
B.func("func-h8-09", "De mond sluiten (lippen vormen)", "gelaat", [m_oro], d(74))
B.func("func-h8-10", "De mond openen", "hoofd/hals", [m_diga], d(71))
B.func("func-h8-11", "Het hoofd zijwaarts buigen naar dezelfde kant", "hoofd/hals", [m_rcl], d(57), secundair=[m_scm])

# ---------- Casussen ----------
B.casus("casus-h8-01", "Een patiënt heeft na een val een letsel van de n. phrenicus aan beide kanten.", "Wat zie je, en welke spieren nemen het over?", "Het diafragma valt uit (C3–C5). De patiënt moet met de hulpademhalingsspieren ademen (scaleni, sternocleidomastoideus, pectoralis minor, serratus anterior): oppervlakkig en hoog, wat niet vol te houden is; zo'n patiënt moet beademd worden.", "samenvatting H8, oefenvraag 2")
B.casus("casus-h8-02", "Een rechtshandige tennisspeler draait zijn hoofd naar links.", "Welke m. sternocleidomastoideus werkt, en waarom?", "De rechter. Unilaterale contractie geeft een contralaterale rotatie (en een homolaterale lateroflexie met lichte extensie van het hoofd): de mastoidaanhechting wordt naar het rechter sternum/clavicula getrokken, waardoor het gezicht naar links draait.", "samenvatting H8, oefenvraag 3")
B.casus("casus-h8-03", "Je ziet een genummerde tekening van de binnenkant van de mandibula.", "Wat is de lingula en waarom is ze klinisch belangrijk?", "De lingula mandibulae (spyx) is het tongetje dat het foramen mandibulae overdekt. De tandarts voelt ze in de mond en spuit daar de verdoving voor de n. alveolaris inferior, zodat de ondertanden en (via de n. mentalis) de kin verdoofd zijn.", "samenvatting H8, oefenvraag 9")
B.casus("casus-h8-04", "Een anesthesist plaatst een subclaviakatheter ter hoogte van rib 1.", "Welke structuren lopen vóór, op en achter de m. scalenus anterior ter hoogte van rib 1?", "Vóór: de v. subclavia. Op de voorvlakte: de n. phrenicus (C3–C5). Erachter, tussen scalenus anterior en medius: de a. subclavia en daarboven de plexus brachialis.", "samenvatting H8, oefenvraag 10")
B.casus("casus-h8-05", "Je moet de innervatie van de m. digastricus uitleggen.", "Welke zenuwen bezenuwen de twee buiken van de m. digastricus, en waarom?", "De venter posterior wordt bezenuwd door de n. facialis (VII), die vlak bij de incisura mastoidea uit de schedel komt; de venter anterior door de n. mandibularis (V3), net als de mylohyoideus waar hij naast ligt. Beide buiken heffen het hyoid; de voorste opent ook de mond.", "samenvatting H8, oefenvraag 11")
B.casus("casus-h8-06", "Een patiënt heeft na een halsklieruitruiming moeite om zijn arm boven het hoofd te heffen en een hangende schouder.", "Welke zenuw is geraakt?", "De n. accessorius (XI), die door de sternocleidomastoideus naar de trapezius loopt in de achterste halsdriehoek. Zonder trapezius geen laterorotatie (opwaartse rotatie) van de scapula, dus geen abductie boven 90°.", "samenvatting H8, oefenvraag 13")
B.casus("casus-h8-07", "Een patiënt krijgt een parotisoperatie; daarbij wordt de n. auricularis magnus soms doorgenomen.", "Wat merkt de patiënt, en hoe loopt het af?", "Een doof oor (gevoel van de oorschelp en de huid over parotis en mastoid), dat na ongeveer een jaar herstelt.", "samenvatting H8, pagina 78 (les)")
B.casus("casus-h8-08", "Een pasgeborene heeft een slappe luchtweg met stridor; de huid boven de clavicula wordt naar binnen gezogen.", "Welke spieren worden als hulpademhalingsspieren ingezet?", "De scalenusspieren (scalenus anterior, medius en posterior): zij trekken rib 1 en 2 op.", "samenvatting H8, pagina 77")
B.casus("casus-h8-09", "Een patiënt heeft acute verstikking door een tongzwelling bij anafylaxie.", "Waar kan je een noodopening maken in de luchtweg?", "Net onder de adamsappel liggen de luchtwegen oppervlakkig: een snede in het lig. cricothyroideum (coniotomie) of in de trachea (tracheotomie).", "samenvatting H8, pagina 76 (les)")
B.casus("casus-h8-10", "Een patiënt heeft een eenzijdige occipitale hoofdpijn met drukpijn op het achterhoofd.", "Welke zenuw kan geklemd zitten en waar?", "De n. occipitalis major (C2, ramus posterior), geklemd tussen hypertone nekspieren.", "samenvatting H8, pagina 79 (les)")

# ---------- Volgordes ----------
B.volg("volg-h8-01", "Lagen van de scalp", "Zet de lagen van de scalp in de juiste volgorde, van buiten naar binnen (SCALP).", ["Huid", "Dens bindweefsel", "Galea aponeurotica (met occipitofrontalis)", "Losmazig bindweefsel", "Periost (pericranium)"], d(74))
B.volg("volg-h8-02", "Lagen van het schedeldak", "Zet de lagen van het schedeldak in de juiste volgorde, van buiten naar binnen.", ["Lamina externa", "Diploë", "Lamina interna"], d(5))
B.volg("volg-h8-03", "Fascielagen van de hals", "Zet de bladen van de fascia cervicalis in de juiste volgorde, van oppervlakkig naar diep.", ["Lamina superficialis", "Lamina pretrachealis", "Lamina prevertebralis"], d(42))
B.volg("volg-h8-04", "De twaalf hersenzenuwen", "Zet de hersenzenuwen in de juiste volgorde (I tot XII).", ["n. olfactorius", "n. opticus", "n. oculomotorius", "n. trochlearis", "n. trigeminus", "n. abducens", "n. facialis", "n. vestibulocochlearis", "n. glossopharyngeus", "n. vagus", "n. accessorius", "n. hypoglossus"], d(24))
B.volg("volg-h8-05", "Rond de m. scalenus anterior (rib 1)", "Zet de structuren van voor naar achter bij de m. scalenus anterior ter hoogte van rib 1.", ["v. subclavia", "m. scalenus anterior (met n. phrenicus op de voorvlakte)", "a. subclavia", "plexus brachialis"], d(47))

tc = B.schrijf()
(pathlib.Path(__file__).parents[2] / "_extract" / "tc_H8.json").write_text(json.dumps([(x["id"], x["naam"]) for x in tc], ensure_ascii=False), encoding="utf-8")
