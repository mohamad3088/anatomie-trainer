# Twijfels trainer 'anatomie' (vaatboom en hart)

Punten waar de samenvatting (H12–H14) niet ondubbelzinnig is; de trainer kiest zoals hieronder. Graag nakijken.

1. **Systemisch embool via het foramen ovale** (paradoxale embolie): de samenvatting noemt het foramen ovale alleen
   prenataal. Er is dus geen route "beenvene → hersenen". De weg via het foramen ovale komt alleen voor als benoemde
   fout ("na de geboorte is het foramen ovale gesloten").
2. **V. poplitea → v. femoralis**: de samenvatting noemt de v. poplitea en de v. saphena parva die erin uitmondt, maar
   zegt niet letterlijk dat de v. poplitea in de v. femoralis overgaat. In de graaf staat het zo (startpunt van
   veneuze embolusroutes).
3. **V. lumbalis ascendens sinistra → v. hemiazygos** (rechts → v. azygos): afgeleid uit "het azygossysteem begint als
   v. lumbalis ascendens"; de kant staat niet expliciet in de samenvatting.
4. **V. jugularis externa en v. basilica**: als variabel gemarkeerd (uitmonding verschilt per bron/persoon); ze zijn
   nooit een start of eindpunt van een route en komen niet in de vragen "in welke vene mondt … uit".
5. **R. interventricularis posterior (PD)** staat niet als knoop in de graaf: de oorsprong hangt van de dominantie af
   en wordt in `data/coronair.ts` geredeneerd (rechtsdominant: RCA, linksdominant: r. circumflexus).
6. **Pancreas**: de vraag "welke arterie geeft GEEN bloed aan de pancreas" gebruikt de a. gastrica sinistra als juist
   antwoord (geen pancreastakken in de samenvatting); a. lienalis, a. gastroduodenalis (via a. pancreaticoduodenalis
   superior) en a. mesenterica superior (via de inferior) wel.
7. **Neusholte**: de a. infraorbitalis wordt als "bevloeit de neusholte niet" gebruikt; de samenvatting noemt voor de
   neusholte alleen de a. sphenopalatina en de aa. ethmoidales.
8. **Vaatboomschema** (`data/posities.ts`): de posities zijn schematisch (eigen tekening), geen anatomische
   verhoudingen. De aorta descendens loopt in het schema door het hart heen (vooraanzicht: ze ligt erachter).
9. **Afdekvlakken** (`data/maskers.ts`): met de hand geplaatst over de Engelse labels van MWZ_p022/023/024/026 en met
   een overlay nagekeken; bij een nieuwe versie van een figuur opnieuw nakijken.

**Herstel na de controle van 19/12:** de figuurvariant van `anat-dominantie` ("volg de r. interventricularis posterior op de figuur") is weg: MWZ_p022/p023 zijn vooraanzichten waarop de PD niet te volgen is, en er is geen achteraanzicht met de coronairen. De Leren-pagina toont die figuren nog wel, met labels, bij de uitleg over dominantie. De instelling `figuur`/`figuren` gebruikt nu alleen `anat-figuur`.
