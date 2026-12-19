import { Suspense, lazy, useEffect, useState, type ReactNode } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { Bovenbalk, Gsmbalken, Zijbalk } from "./components/Navigatie";
import VakkenPage from "./pages/VakkenPage";
import { VAKKEN, vakVanRoute } from "./vakken/register";
import BioStart from "./vakken/biochemie/paginas/Start";
import BioSessie from "./vakken/biochemie/paginas/Sessie";
import { GroteLijn, Inhoudstafel, LeesSectie } from "./vakken/biochemie/paginas/Lezen";
import BioOefenen from "./vakken/biochemie/paginas/Oefenen";
import BioExamen from "./vakken/biochemie/paginas/Examen";
import BioRapport from "./vakken/biochemie/paginas/Rapport";
import RekenTrainer from "./vakken/biochemie/paginas/Reken";
import Padkaarten from "./vakken/biochemie/paginas/Paden";
import PsyStart from "./vakken/psychologie/paginas/Start";
import PsySessie from "./vakken/psychologie/paginas/Sessie";
import { GroteLijn as PsyGroteLijn, Inhoudstafel as PsyInhoud, LeesSectie as PsyLeesSectie } from "./vakken/psychologie/paginas/Lezen";
import PsyOefenen from "./vakken/psychologie/paginas/Oefenen";
import PsyExamen from "./vakken/psychologie/paginas/Examen";
import PsyRapport from "./vakken/psychologie/paginas/Rapport";
import { BegrippenKaart, BegrippenLijst } from "./vakken/psychologie/paginas/Begrippen";
import CelStart from "./vakken/celbiologie/paginas/Start";
import CelSessie from "./vakken/celbiologie/paginas/Sessie";
import { GroteLijn as CelGroteLijn, Inhoudstafel as CelInhoud, LeesSectie as CelLeesSectie } from "./vakken/celbiologie/paginas/Lezen";
import CelOefenen from "./vakken/celbiologie/paginas/Oefenen";
import CelExamen from "./vakken/celbiologie/paginas/Examen";
import CelRapport from "./vakken/celbiologie/paginas/Rapport";
import { Trainer as CelTrainer, TrainerKeuze } from "./vakken/celbiologie/paginas/Trainer";
import FormulariumKnop from "./vakken/celbiologie/ui/Formularium";
import CelCasussen from "./vakken/celbiologie/paginas/Casussen";
import CelRekenaar from "./vakken/celbiologie/paginas/Rekenaar";
import CelNetwerk from "./vakken/celbiologie/paginas/Netwerk";
import CelTopologie from "./vakken/celbiologie/paginas/Topologie";
import CelVergelijk from "./vakken/celbiologie/paginas/Vergelijk";
import HistoStart from "./vakken/histologie/paginas/Start";
import HistoSessie from "./vakken/histologie/paginas/Sessie";
import { GroteLijn as HistoGroteLijn, Inhoudstafel as HistoInhoud, LeesSectie as HistoLeesSectie } from "./vakken/histologie/paginas/Lezen";
import HistoOefenen from "./vakken/histologie/paginas/Oefenen";
import HistoExamen from "./vakken/histologie/paginas/Examen";
import HistoRapport from "./vakken/histologie/paginas/Rapport";
import { AtlasOverzicht, AtlasWeefsel } from "./vakken/histologie/paginas/Atlas";
import { WerkzittingOverzicht, WerkzittingPreparaat } from "./vakken/histologie/paginas/Werkzitting";
import Kijkwijzer from "./vakken/histologie/paginas/Kijkwijzer";
import HistoEditor from "./vakken/histologie/paginas/Editor";
import type { Vak } from "./lib/vakken";
import NefroStart from "./vakken/nefro/paginas/Start";
import NefroSessie from "./vakken/nefro/paginas/Sessie";
import { GroteLijn as NefroGroteLijn, Inhoudstafel as NefroInhoud, LeesSectie as NefroLeesSectie } from "./vakken/nefro/paginas/Lezen";
import NefroOefenen from "./vakken/nefro/paginas/Oefenen";
import NefroExamen from "./vakken/nefro/paginas/Examen";
import NefroRapport from "./vakken/nefro/paginas/Rapport";
import AdemStart from "./vakken/adem/paginas/Start";
import AdemSessie from "./vakken/adem/paginas/Sessie";
import { GroteLijn as AdemGroteLijn, Inhoudstafel as AdemInhoud, LeesSectie as AdemLeesSectie } from "./vakken/adem/paginas/Lezen";
import AdemOefenen from "./vakken/adem/paginas/Oefenen";
import AdemOud from "./vakken/adem/paginas/Oud";
import AdemTekenen from "./vakken/adem/paginas/Tekenen";
import AdemSchuiven from "./vakken/adem/paginas/Schuiven";
import AdemExamen from "./vakken/adem/paginas/Examen";
import AdemRapport from "./vakken/adem/paginas/Rapport";
import OncoStart from "./vakken/oncologie/paginas/Start";
import OncoSessie from "./vakken/oncologie/paginas/Sessie";
import { GroteLijn as OncoGroteLijn, Inhoudstafel as OncoInhoud, LeesSectie as OncoLeesSectie } from "./vakken/oncologie/paginas/Lezen";
import OncoLeerpad from "./vakken/oncologie/paginas/Leerpad";
import OncoOefenen from "./vakken/oncologie/paginas/Oefenen";
import OncoBegrippen from "./vakken/oncologie/paginas/Begrippen";
import OncoMatrices from "./vakken/oncologie/paginas/Matrices";
import OncoOpen from "./vakken/oncologie/paginas/Open";
import OncoOud from "./vakken/oncologie/paginas/Oud";
import OncoExamen from "./vakken/oncologie/paginas/Examen";
import OncoRapport from "./vakken/oncologie/paginas/Rapport";
import OncoPlanning from "./vakken/oncologie/paginas/Planning";
import BiostatStart from "./vakken/biostatistiek/paginas/Start";
import BiostatSessie from "./vakken/biostatistiek/paginas/Sessie";
import { GroteLijn as BiostatGroteLijn, Inhoudstafel as BiostatInhoud, LeesSectie as BiostatLeesSectie } from "./vakken/biostatistiek/paginas/Lezen";
import BiostatOefenen from "./vakken/biostatistiek/paginas/Oefenen";
import BiostatExamen from "./vakken/biostatistiek/paginas/Examen";
import BiostatKeuzeboom from "./vakken/biostatistiek/paginas/Keuzeboom";
import BiostatGeneratoren from "./vakken/biostatistiek/paginas/Generatoren";
import BiostatCasussen from "./vakken/biostatistiek/paginas/Casussen";
import BiostatRapport from "./vakken/biostatistiek/paginas/Rapport";
import BiostatIntuitie from "./vakken/biostatistiek/paginas/Intuitie";
import BiostatInfo from "./vakken/biostatistiek/paginas/Info";
import { GroteLijn as AnatGroteLijn, Inhoudstafel as AnatInhoud, LeesSectie as AnatLeesSectie } from "./vakken/anatomie/paginas/Lezen";
import Flashcards from "./vakken/anatomie/paginas/Flashcards";
import Home from "./pages/Home";
import SessiePage from "./pages/SessiePage";
import LerenPage from "./pages/LerenPage";
import OefenenPage from "./pages/OefenenPage";
import ExamenPage from "./pages/ExamenPage";
import RapportPage from "./pages/RapportPage";
import OverzichtPage, { StructuurPage } from "./pages/OverzichtPage";
import EditorPage from "./pages/EditorPage";
import InstellingenPage from "./pages/InstellingenPage";
import ZoekPage from "./pages/ZoekPage";
import VideosPage from "./pages/VideosPage";
// Epidemiologie wordt pas geladen als je het vak opent (de vragenbank is groot)
const EpiStart = lazy(() => import("./vakken/epidemiologie/paginas/Start"));
const EpiSessie = lazy(() => import("./vakken/epidemiologie/paginas/Sessie"));
const EpiInhoud = lazy(() => import("./vakken/epidemiologie/paginas/Lezen").then((m) => ({ default: m.Inhoudstafel })));
const EpiLeesSectie = lazy(() => import("./vakken/epidemiologie/paginas/Lezen").then((m) => ({ default: m.LeesSectie })));
const EpiGroteLijn = lazy(() => import("./vakken/epidemiologie/paginas/Lezen").then((m) => ({ default: m.GroteLijn })));
const EpiOefenen = lazy(() => import("./vakken/epidemiologie/paginas/Oefenen"));
const EpiExamen = lazy(() => import("./vakken/epidemiologie/paginas/Examen"));
const EpiHerken = lazy(() => import("./vakken/epidemiologie/paginas/Herken"));
const EpiGeneratoren = lazy(() => import("./vakken/epidemiologie/paginas/Generatoren"));
const EpiArtikel = lazy(() => import("./vakken/epidemiologie/paginas/Artikel"));
const EpiHill = lazy(() => import("./vakken/epidemiologie/paginas/Hill"));
const EpiStellingen = lazy(() => import("./vakken/epidemiologie/paginas/Stellingen"));
const EpiSchuifjes = lazy(() => import("./vakken/epidemiologie/paginas/Schuifjes"));
const EpiOud = lazy(() => import("./vakken/epidemiologie/paginas/Oud"));
const EpiRapport = lazy(() => import("./vakken/epidemiologie/paginas/Rapport"));
const epi = (el: ReactNode) => <Suspense fallback={<p className="text-slate-500">Laden…</p>}>{el}</Suspense>;
// Heelkundig zorgtraject: ook lui geladen
const ZorgStart = lazy(() => import("./vakken/zorgtraject/paginas/Start"));
const ZorgSessie = lazy(() => import("./vakken/zorgtraject/paginas/Sessie"));
const ZorgInhoud = lazy(() => import("./vakken/zorgtraject/paginas/Lezen").then((m) => ({ default: m.Inhoudstafel })));
const ZorgLeesSectie = lazy(() => import("./vakken/zorgtraject/paginas/Lezen").then((m) => ({ default: m.LeesSectie })));
const ZorgGroteLijn = lazy(() => import("./vakken/zorgtraject/paginas/Lezen").then((m) => ({ default: m.GroteLijn })));
const ZorgTrainers = lazy(() => import("./vakken/zorgtraject/paginas/Trainers"));
const ZorgOefenen = lazy(() => import("./vakken/zorgtraject/paginas/Oefenen"));
const ZorgCasussen = lazy(() => import("./vakken/zorgtraject/paginas/Casussen").then((m) => ({ default: m.CasussenLijst })));
const ZorgCasus = lazy(() => import("./vakken/zorgtraject/paginas/Casussen").then((m) => ({ default: m.CasusSimulator })));
const ZorgHoofdvragen = lazy(() => import("./vakken/zorgtraject/paginas/Hoofdvragen").then((m) => ({ default: m.HoofdvragenLijst })));
const ZorgHoofdvraag = lazy(() => import("./vakken/zorgtraject/paginas/Hoofdvragen").then((m) => ({ default: m.HoofdvraagDetail })));
const ZorgFlashcards = lazy(() => import("./vakken/zorgtraject/paginas/Flashcards"));
const ZorgExamen = lazy(() => import("./vakken/zorgtraject/paginas/Examen"));
const ZorgRapport = lazy(() => import("./vakken/zorgtraject/paginas/Rapport"));
// Ziekteleer spijsvertering wordt pas geladen als je het vak opent
const SpijsStart = lazy(() => import("./vakken/spijs/paginas/Start"));
const SpijsSessie = lazy(() => import("./vakken/spijs/paginas/Sessie"));
const SpijsInhoud = lazy(() => import("./vakken/spijs/paginas/Lezen").then((m) => ({ default: m.Inhoudstafel })));
const SpijsLeesSectie = lazy(() => import("./vakken/spijs/paginas/Lezen").then((m) => ({ default: m.LeesSectie })));
const SpijsGroteLijn = lazy(() => import("./vakken/spijs/paginas/Lezen").then((m) => ({ default: m.GroteLijn })));
const SpijsOefenen = lazy(() => import("./vakken/spijs/paginas/Oefenen"));
const SpijsOud = lazy(() => import("./vakken/spijs/paginas/Oud"));
const SpijsFiches = lazy(() => import("./vakken/spijs/paginas/Fiches"));
const SpijsTrainen = lazy(() => import("./vakken/spijs/paginas/Trainen"));
const SpijsBeslissen = lazy(() => import("./vakken/spijs/paginas/Beslissen"));
const SpijsMatrix = lazy(() => import("./vakken/spijs/paginas/Matrix"));
const SpijsProefexamen = lazy(() => import("./vakken/spijs/paginas/Proefexamen"));
const SpijsRapport = lazy(() => import("./vakken/spijs/paginas/Rapport"));
// Morfologie der tanden (tandheelkunde) wordt pas geladen als je het vak opent
const MorfStart = lazy(() => import("./vakken/morfologie/paginas/Start"));
const MorfInhoud = lazy(() => import("./vakken/morfologie/paginas/Lezen").then((m) => ({ default: m.Inhoudstafel })));
const MorfLeesSectie = lazy(() => import("./vakken/morfologie/paginas/Lezen").then((m) => ({ default: m.LeesSectie })));
const MorfSessie = lazy(() => import("./vakken/morfologie/paginas/Sessie"));
const MorfFiches = lazy(() => import("./vakken/morfologie/paginas/Fiches"));
const MorfOefenen = lazy(() => import("./vakken/morfologie/paginas/Oefenen"));
const MorfHerkennen = lazy(() => import("./vakken/morfologie/paginas/Herkennen"));
const MorfStellingen = lazy(() => import("./vakken/morfologie/paginas/Stellingen"));
const MorfDoorbraak = lazy(() => import("./vakken/morfologie/paginas/Doorbraak"));
const MorfFdi = lazy(() => import("./vakken/morfologie/paginas/Fdi"));
const MorfTekenen = lazy(() => import("./vakken/morfologie/paginas/Tekenen"));
const MorfExamen = lazy(() => import("./vakken/morfologie/paginas/Examen"));
const MorfRapport = lazy(() => import("./vakken/morfologie/paginas/Rapport"));
// Tandheelkunde – Biostatistiek (staat los van de geneeskundevakken), ook lui geladen
const ThkBiostatStart = lazy(() => import("./vakken/thk-biostatistiek/paginas/Start"));
const ThkBiostatInhoud = lazy(() => import("./vakken/thk-biostatistiek/paginas/Lezen").then((m) => ({ default: m.Inhoudstafel })));
const ThkBiostatLeesSectie = lazy(() => import("./vakken/thk-biostatistiek/paginas/Lezen").then((m) => ({ default: m.LeesSectie })));
const ThkBiostatGroteLijn = lazy(() => import("./vakken/thk-biostatistiek/paginas/Lezen").then((m) => ({ default: m.GroteLijn })));
const ThkBiostatOefenen = lazy(() => import("./vakken/thk-biostatistiek/paginas/Oefenen"));
const ThkBiostatSessie = lazy(() => import("./vakken/thk-biostatistiek/paginas/Sessie"));
const ThkBiostatTrainers = lazy(() => import("./vakken/thk-biostatistiek/paginas/Trainers"));
const ThkBiostatExamenkaart = lazy(() => import("./vakken/thk-biostatistiek/paginas/Lezen").then((m) => ({ default: m.Examenkaart })));
const ThkBiostatPico = lazy(() => import("./vakken/thk-biostatistiek/paginas/Pico"));
const ThkBiostatDesigns = lazy(() => import("./vakken/thk-biostatistiek/paginas/Designs"));
const ThkBiostatDiagnostiek = lazy(() => import("./vakken/thk-biostatistiek/paginas/Diagnostiek"));
const ThkBiostatHomeopathie = lazy(() => import("./vakken/thk-biostatistiek/paginas/Homeopathie"));
const ThkBiostatIntuitie = lazy(() => import("./vakken/thk-biostatistiek/paginas/Intuitie"));
const ThkBiostatMisvattingen = lazy(() => import("./vakken/thk-biostatistiek/paginas/Misvattingen"));
const ThkBiostatExamen = lazy(() => import("./vakken/thk-biostatistiek/paginas/Examen"));
const ThkBiostatOud = lazy(() => import("./vakken/thk-biostatistiek/paginas/Oud"));
const ThkBiostatRapport = lazy(() => import("./vakken/thk-biostatistiek/paginas/Rapport"));
const ThkBiostatBronnen = lazy(() => import("./vakken/thk-biostatistiek/paginas/Bronnen"));
// Ontleedkunde THK (1e bachelor tandheelkunde) wordt pas geladen als je het vak opent
const ThkStart = lazy(() => import("./vakken/ontleedkunde-thk/paginas/Start"));
const ThkSessie = lazy(() => import("./vakken/ontleedkunde-thk/paginas/Sessie"));
const ThkStructuren = lazy(() => import("./vakken/ontleedkunde-thk/paginas/Structuren"));
const ThkOefenen = lazy(() => import("./vakken/ontleedkunde-thk/paginas/Oefenen"));
const ThkFlashcards = lazy(() => import("./vakken/ontleedkunde-thk/paginas/Flashcards"));
const ThkBenoemen = lazy(() => import("./vakken/ontleedkunde-thk/paginas/Benoemen"));
const ThkForamina = lazy(() => import("./vakken/ontleedkunde-thk/paginas/Foramina"));
const ThkRoutes = lazy(() => import("./vakken/ontleedkunde-thk/paginas/Routes"));
const ThkInnervatie = lazy(() => import("./vakken/ontleedkunde-thk/paginas/Innervatie"));
const ThkSpierlogica = lazy(() => import("./vakken/ontleedkunde-thk/paginas/Spierlogica"));
const ThkDetective = lazy(() => import("./vakken/ontleedkunde-thk/paginas/Detective"));
const ThkStrikvragen = lazy(() => import("./vakken/ontleedkunde-thk/paginas/Strikvragen"));
const ThkProefexamen = lazy(() => import("./vakken/ontleedkunde-thk/paginas/Proefexamen"));
const ThkOud = lazy(() => import("./vakken/ontleedkunde-thk/paginas/Oud"));
const ThkRapport = lazy(() => import("./vakken/ontleedkunde-thk/paginas/Rapport"));
const ThkInhoudstafel = lazy(() => import("./vakken/ontleedkunde-thk/paginas/Lezen").then((m) => ({ default: m.Inhoudstafel })));
const ThkLeesSectie = lazy(() => import("./vakken/ontleedkunde-thk/paginas/Lezen").then((m) => ({ default: m.LeesSectie })));
const ThkGroteLijn = lazy(() => import("./vakken/ontleedkunde-thk/paginas/Lezen").then((m) => ({ default: m.GroteLijn })));
// Chemie voor tandartsen (tandheelkunde) wordt pas geladen als je het vak opent
const ChemStart = lazy(() => import("./vakken/chemie/paginas/Start"));
const ChemInhoud = lazy(() => import("./vakken/chemie/paginas/Lezen").then((m) => ({ default: m.Inhoudstafel })));
const ChemLeesSectie = lazy(() => import("./vakken/chemie/paginas/Lezen").then((m) => ({ default: m.LeesSectie })));
const ChemGroteLijn = lazy(() => import("./vakken/chemie/paginas/Lezen").then((m) => ({ default: m.GroteLijn })));
const ChemOefenen = lazy(() => import("./vakken/chemie/paginas/Oefenen"));
const ChemSessie = lazy(() => import("./vakken/chemie/paginas/Sessie"));
const ChemExamen = lazy(() => import("./vakken/chemie/paginas/Examen"));
const ChemRapport = lazy(() => import("./vakken/chemie/paginas/Rapport"));
const ChemFormules = lazy(() => import("./vakken/chemie/paginas/Formulekaarten"));
const ChemReken = lazy(() => import("./vakken/chemie/paginas/Werkplaats"));
const ChemFlashcards = lazy(() => import("./vakken/chemie/paginas/Flashcards"));
const ChemFasediagram = lazy(() => import("./vakken/chemie/paginas/struct/Fasediagramtrainer"));
const ChemMoleculen = lazy(() => import("./vakken/chemie/paginas/struct/Moleculentrainer"));
const ChemMO = lazy(() => import("./vakken/chemie/paginas/struct/MOTrainer"));
// Biologie THK (1e bachelor tandheelkunde) wordt pas geladen als je het vak opent
const ThkBioStart = lazy(() => import("./vakken/biologie-thk/paginas/Start"));
const ThkBioSessie = lazy(() => import("./vakken/biologie-thk/paginas/Sessie"));
const ThkBioInhoud = lazy(() => import("./vakken/biologie-thk/paginas/Lezen").then((m) => ({ default: m.Inhoudstafel })));
const ThkBioLeesSectie = lazy(() => import("./vakken/biologie-thk/paginas/Lezen").then((m) => ({ default: m.LeesSectie })));
const ThkBioGroteLijn = lazy(() => import("./vakken/biologie-thk/paginas/Lezen").then((m) => ({ default: m.GroteLijn })));
const ThkBioVergelijken = lazy(() => import("./vakken/biologie-thk/paginas/Vergelijken"));
const ThkBioExamen = lazy(() => import("./vakken/biologie-thk/paginas/Examen"));
const ThkBioRapport = lazy(() => import("./vakken/biologie-thk/paginas/Rapport"));
const ThkBioOefenen = lazy(() => import("./vakken/biologie-thk/paginas/Oefenen"));
const ThkBioOud = lazy(() => import("./vakken/biologie-thk/paginas/Oud"));
const ThkBioBegrippen = lazy(() => import("./vakken/biologie-thk/paginas/Begrippen"));
const ThkBioWatAls = lazy(() => import("./vakken/biologie-thk/paginas/WatAls"));
// Medische praktijkvoering: lui geladen (de vragenbank zit in een aparte chunk)
// Filosofie (tandheelkunde) wordt pas geladen als je het vak opent
const FiloStart = lazy(() => import("./vakken/filosofie/paginas/Start"));
const FiloInhoud = lazy(() => import("./vakken/filosofie/paginas/Lezen").then((m) => ({ default: m.Inhoudstafel })));
const FiloLeesSectie = lazy(() => import("./vakken/filosofie/paginas/Lezen").then((m) => ({ default: m.LeesSectie })));
const FiloGroteLijn = lazy(() => import("./vakken/filosofie/paginas/Lezen").then((m) => ({ default: m.GroteLijn })));
const FiloOefenen = lazy(() => import("./vakken/filosofie/paginas/Oefenen"));
const FiloDenkers = lazy(() => import("./vakken/filosofie/paginas/Denkers").then((m) => ({ default: m.DenkersLijst })));
const FiloDenker = lazy(() => import("./vakken/filosofie/paginas/Denkers").then((m) => ({ default: m.DenkerFiche })));
const FiloFamilies = lazy(() => import("./vakken/filosofie/paginas/Families"));
const FiloTrainers = lazy(() => import("./vakken/filosofie/paginas/Trainers"));
const FiloArgumenten = lazy(() => import("./vakken/filosofie/paginas/Argumenten"));
const FiloExperimenten = lazy(() => import("./vakken/filosofie/paginas/Experimenten"));
const FiloEssays = lazy(() => import("./vakken/filosofie/paginas/Essays").then((m) => ({ default: m.EssaysLijst })));
const FiloEssay = lazy(() => import("./vakken/filosofie/paginas/Essays").then((m) => ({ default: m.EssayDetail })));
const FiloSessie = lazy(() => import("./vakken/filosofie/paginas/Sessie"));
const FiloExamen = lazy(() => import("./vakken/filosofie/paginas/Examen"));
const FiloOud = lazy(() => import("./vakken/filosofie/paginas/Oud"));
const FiloRapport = lazy(() => import("./vakken/filosofie/paginas/Rapport"));
const FiloPlanning = lazy(() => import("./vakken/filosofie/paginas/Planning"));
const MpvStart = lazy(() => import("./vakken/mpv/paginas/Start"));
const BloedStart = lazy(() => import("./vakken/bloedsomloop/paginas/Start"));
const BloedInhoud = lazy(() => import("./vakken/bloedsomloop/paginas/Lezen").then((m) => ({ default: m.Inhoudstafel })));
const BloedLeesSectie = lazy(() => import("./vakken/bloedsomloop/paginas/Lezen").then((m) => ({ default: m.LeesSectie })));
const BloedGroteLijn = lazy(() => import("./vakken/bloedsomloop/paginas/Lezen").then((m) => ({ default: m.GroteLijn })));
const BloedSessie = lazy(() => import("./vakken/bloedsomloop/paginas/Sessie"));
const BloedExamen = lazy(() => import("./vakken/bloedsomloop/paginas/Examen"));
const BloedRapport = lazy(() => import("./vakken/bloedsomloop/paginas/Rapport"));
const BloedOefenen = lazy(() => import("./vakken/bloedsomloop/paginas/Oefenen"));
const BloedOud = lazy(() => import("./vakken/bloedsomloop/paginas/Oud"));
const BloedTrainerEcg = lazy(() => import("./vakken/bloedsomloop/trainers/ecg/Pagina"));
const BloedTrainerHartcyclus = lazy(() => import("./vakken/bloedsomloop/trainers/hartcyclus/Pagina"));
const BloedTrainerFunctiecurves = lazy(() => import("./vakken/bloedsomloop/trainers/functiecurves/Pagina"));
const BloedTrainerRekenen = lazy(() => import("./vakken/bloedsomloop/trainers/rekenen/Pagina"));
const BloedTrainerPijltjes = lazy(() => import("./vakken/bloedsomloop/trainers/pijltjes/Pagina"));
const BloedTrainerHemostase = lazy(() => import("./vakken/bloedsomloop/trainers/hemostase/Pagina"));
const BloedTrainerAnatomie = lazy(() => import("./vakken/bloedsomloop/trainers/anatomie/Pagina"));
const MpvSessie = lazy(() => import("./vakken/mpv/paginas/Sessie"));
const MpvInhoud = lazy(() => import("./vakken/mpv/paginas/Lezen").then((m) => ({ default: m.Inhoudstafel })));
const MpvLeesSectie = lazy(() => import("./vakken/mpv/paginas/Lezen").then((m) => ({ default: m.LeesSectie })));
const MpvGroteLijn = lazy(() => import("./vakken/mpv/paginas/Lezen").then((m) => ({ default: m.GroteLijn })));
const MpvModellen = lazy(() => import("./vakken/mpv/paginas/Modellen"));
const MpvDiagram = lazy(() => import("./vakken/mpv/paginas/Diagram"));
const MpvOefenen = lazy(() => import("./vakken/mpv/paginas/Oefenen"));
const MpvOpenLijst = lazy(() => import("./vakken/mpv/paginas/Open").then((m) => ({ default: m.OpenLijst })));
const MpvOpen = lazy(() => import("./vakken/mpv/paginas/Open").then((m) => ({ default: m.OpenDetail })));
const MpvTrainers = lazy(() => import("./vakken/mpv/paginas/Trainers"));
const MpvFlashcards = lazy(() => import("./vakken/mpv/paginas/Flashcards"));
const MpvExamen = lazy(() => import("./vakken/mpv/paginas/Examen"));
const MpvOud = lazy(() => import("./vakken/mpv/paginas/Oud"));
const MpvRapport = lazy(() => import("./vakken/mpv/paginas/Rapport"));
// Preventieve mondzorg (tandheelkunde) wordt pas geladen als je het vak opent
const PmzStart = lazy(() => import("./vakken/mondzorg/paginas/Start"));
const PmzSessie = lazy(() => import("./vakken/mondzorg/paginas/Sessie"));
const PmzInhoud = lazy(() => import("./vakken/mondzorg/paginas/Lezen").then((m) => ({ default: m.Inhoudstafel })));
const PmzLeesSectie = lazy(() => import("./vakken/mondzorg/paginas/Lezen").then((m) => ({ default: m.LeesSectie })));
const PmzGroteLijn = lazy(() => import("./vakken/mondzorg/paginas/Lezen").then((m) => ({ default: m.GroteLijn })));
const PmzZorgplan = lazy(() => import("./vakken/mondzorg/paginas/Zorgplan"));
const PmzPatienten = lazy(() => import("./vakken/mondzorg/paginas/Patienten"));
const PmzStephan = lazy(() => import("./vakken/mondzorg/paginas/Stephan"));
const PmzRekenen = lazy(() => import("./vakken/mondzorg/paginas/Rekenen"));
const PmzOefenen = lazy(() => import("./vakken/mondzorg/paginas/Oefenen"));
const PmzBegrippen = lazy(() => import("./vakken/mondzorg/paginas/Begrippen"));
const PmzOud = lazy(() => import("./vakken/mondzorg/paginas/Oud"));
const PmzLeerpad = lazy(() => import("./vakken/mondzorg/paginas/Leerpad"));
const PmzExamen = lazy(() => import("./vakken/mondzorg/paginas/Examen"));
const PmzRapport = lazy(() => import("./vakken/mondzorg/paginas/Rapport"));
const PmzPlanning = lazy(() => import("./vakken/mondzorg/paginas/Planning"));
// Biofysica voor tandartsen (1e bachelor tandheelkunde) wordt pas geladen als je het vak opent
const BiofysStart = lazy(() => import("./vakken/biofysica/paginas/Start"));
const BiofysInhoud = lazy(() => import("./vakken/biofysica/paginas/Lezen").then((m) => ({ default: m.Inhoudstafel })));
const BiofysLeesSectie = lazy(() => import("./vakken/biofysica/paginas/Lezen").then((m) => ({ default: m.LeesSectie })));
const BiofysGroteLijn = lazy(() => import("./vakken/biofysica/paginas/Lezen").then((m) => ({ default: m.GroteLijn })));
const BiofysOefenvragen = lazy(() => import("./vakken/biofysica/paginas/Oefenvragen"));
const BiofysSessie = lazy(() => import("./vakken/biofysica/paginas/Sessie"));
const BiofysOefenen = lazy(() => import("./vakken/biofysica/paginas/Oefenen"));
const BiofysFlashcards = lazy(() => import("./vakken/biofysica/paginas/Flashcards"));
const BiofysIntuitie = lazy(() => import("./vakken/biofysica/paginas/Intuitie"));
const BiofysFormularium = lazy(() => import("./vakken/biofysica/paginas/Formularium"));
const BiofysProefexamen = lazy(() => import("./vakken/biofysica/paginas/Proefexamen"));
const BiofysRapport = lazy(() => import("./vakken/biofysica/paginas/Rapport"));
import OudExamenAnalysePage from "./pages/OudExamenAnalysePage";
import LoginPage from "./pages/LoginPage";

/** Het vak volgt uit de route; "Instellingen" is gedeeld en houdt het laatste vak. */
function useVak(): Vak | null {
  const { pathname } = useLocation();
  const [laatste, setLaatste] = useState<Vak | null>(() => VAKKEN.find((v) => v.id === localStorage.getItem("vak"))?.id ?? null);
  const uitRoute = vakVanRoute(pathname);
  useEffect(() => { if (uitRoute) { setLaatste(uitRoute); localStorage.setItem("vak", uitRoute); } }, [uitRoute]);
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  useEffect(() => { document.documentElement.dataset.vak = uitRoute ?? (pathname === "/instellingen" ? laatste ?? "" : ""); }, [uitRoute, pathname, laatste]);
  return uitRoute ?? (pathname === "/instellingen" ? laatste : null);
}

export default function App() {
  const vak = useVak();
  const { pathname } = useLocation();
  // het overzicht en de startpagina van een vak mogen breder; leespagina's blijven smal
  const breedte = pathname === "/analyse" ? "max-w-[75rem]" : pathname === "/" ? "max-w-6xl" : /\/videos$/.test(pathname) ? "max-w-6xl" : /\/(lezen|sessie|oefenen)$/.test(pathname) || VAKKEN.some((v) => v.basis === pathname && v.paginas.length > 1) ? "max-w-5xl" : "max-w-3xl";
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <Zijbalk vak={vak} />
      <Gsmbalken vak={vak} />
      <div className="flex min-w-0 flex-1 flex-col">
      <Bovenbalk vak={vak} />
      <main className={`mx-auto w-full flex-1 p-4 pb-28 md:px-8 md:py-8 ${breedte}`}>
        <Routes>
          <Route path="/" element={<VakkenPage />} />
          <Route path="/anatomie" element={<Home />} />
          <Route path="/anatomie/lezen" element={<AnatInhoud />} />
          <Route path="/anatomie/lezen/:sectie" element={<AnatLeesSectie />} />
          <Route path="/anatomie/grote-lijn" element={<AnatGroteLijn />} />
          <Route path="/anatomie/flashcards" element={<Flashcards key="1" deel={1} />} />
          <Route path="/anatomie2" element={<Flashcards key="2" deel={2} />} />
          <Route path="/sessie" element={<SessiePage />} />
          <Route path="/leren" element={<LerenPage />} />
          <Route path="/oefenen" element={<OefenenPage />} />
          <Route path="/examen" element={<ExamenPage />} />
          <Route path="/rapport" element={<RapportPage />} />
          <Route path="/overzicht" element={<OverzichtPage />} />
          <Route path="/structuur/:id" element={<StructuurPage />} />
          <Route path="/editor" element={<EditorPage />} />
          <Route path="/instellingen" element={<InstellingenPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/zoek" element={<ZoekPage />} />
          <Route path="/analyse" element={<OudExamenAnalysePage />} />
          <Route path="/anatomie/videos" element={<VideosPage vak="anatomie" />} />
          <Route path="/histo/videos" element={<VideosPage vak="histologie" />} />
          <Route path="/bio/videos" element={<VideosPage vak="biochemie" />} />
          <Route path="/cel/videos" element={<VideosPage vak="celbiologie" />} />
          <Route path="/psy/videos" element={<VideosPage vak="psychologie" />} />
          <Route path="/nefro" element={<NefroStart />} />
          <Route path="/nefro/sessie" element={<NefroSessie />} />
          <Route path="/nefro/lezen" element={<NefroInhoud />} />
          <Route path="/nefro/lezen/:sectie" element={<NefroLeesSectie />} />
          <Route path="/nefro/grote-lijn" element={<NefroGroteLijn />} />
          <Route path="/nefro/oefenen" element={<NefroOefenen />} />
          <Route path="/nefro/examen" element={<NefroExamen />} />
          <Route path="/nefro/rapport" element={<NefroRapport />} />
          <Route path="/nefro/videos" element={<VideosPage vak="nefro" />} />
          <Route path="/adem" element={<AdemStart />} />
          <Route path="/adem/sessie" element={<AdemSessie />} />
          <Route path="/adem/lezen" element={<AdemInhoud />} />
          <Route path="/adem/lezen/:sectie" element={<AdemLeesSectie />} />
          <Route path="/adem/grote-lijn" element={<AdemGroteLijn />} />
          <Route path="/adem/oefenen" element={<AdemOefenen />} />
          <Route path="/adem/oud" element={<AdemOud />} />
          <Route path="/adem/tekenen" element={<AdemTekenen />} />
          <Route path="/adem/schuiven" element={<AdemSchuiven />} />
          <Route path="/adem/examen" element={<AdemExamen />} />
          <Route path="/adem/rapport" element={<AdemRapport />} />
          <Route path="/adem/videos" element={<VideosPage vak="adem" />} />
          <Route path="/epi" element={epi(<EpiStart />)} />
          <Route path="/epi/sessie" element={epi(<EpiSessie />)} />
          <Route path="/epi/lezen" element={epi(<EpiInhoud />)} />
          <Route path="/epi/lezen/:sectie" element={epi(<EpiLeesSectie />)} />
          <Route path="/epi/grote-lijn" element={epi(<EpiGroteLijn />)} />
          <Route path="/epi/oefenen" element={epi(<EpiOefenen />)} />
          <Route path="/epi/examen" element={epi(<EpiExamen />)} />
          <Route path="/epi/herkennen" element={epi(<EpiHerken />)} />
          <Route path="/epi/rekenen" element={epi(<EpiGeneratoren key="reken" groep="reken" />)} />
          <Route path="/epi/grafieken" element={epi(<EpiGeneratoren key="grafiek" groep="grafiek" />)} />
          <Route path="/epi/artikel" element={epi(<EpiArtikel />)} />
          <Route path="/epi/hill" element={epi(<EpiHill />)} />
          <Route path="/epi/stellingen" element={epi(<EpiStellingen />)} />
          <Route path="/epi/schuifjes" element={epi(<EpiSchuifjes />)} />
          <Route path="/epi/oud" element={epi(<EpiOud />)} />
          <Route path="/epi/videos" element={<VideosPage vak="epidemiologie" />} />
          <Route path="/epi/rapport" element={epi(<EpiRapport />)} />
          <Route path="/zorg" element={epi(<ZorgStart />)} />
          <Route path="/zorg/sessie" element={epi(<ZorgSessie />)} />
          <Route path="/zorg/lezen" element={epi(<ZorgInhoud />)} />
          <Route path="/zorg/lezen/:sectie" element={epi(<ZorgLeesSectie />)} />
          <Route path="/zorg/grote-lijn" element={epi(<ZorgGroteLijn />)} />
          <Route path="/zorg/oefenen" element={epi(<ZorgOefenen />)} />
          <Route path="/zorg/casussen" element={epi(<ZorgCasussen />)} />
          <Route path="/zorg/casussen/:id" element={epi(<ZorgCasus />)} />
          <Route path="/zorg/hoofdvragen" element={epi(<ZorgHoofdvragen />)} />
          <Route path="/zorg/hoofdvragen/:id" element={epi(<ZorgHoofdvraag />)} />
          <Route path="/zorg/trainers" element={epi(<ZorgTrainers />)} />
          <Route path="/zorg/flashcards" element={epi(<ZorgFlashcards />)} />
          <Route path="/zorg/examen" element={epi(<ZorgExamen />)} />
          <Route path="/zorg/rapport" element={epi(<ZorgRapport />)} />
          <Route path="/zorg/videos" element={<VideosPage vak="zorgtraject" />} />
          <Route path="/bloed" element={epi(<BloedStart />)} />
          <Route path="/bloed/lezen" element={epi(<BloedInhoud />)} />
          <Route path="/bloed/lezen/:sectie" element={epi(<BloedLeesSectie />)} />
          <Route path="/bloed/grote-lijn" element={epi(<BloedGroteLijn />)} />
          <Route path="/bloed/videos" element={<VideosPage vak="bloedsomloop" />} />
          <Route path="/bloed/oefenen" element={epi(<BloedOefenen />)} />
          <Route path="/bloed/oud" element={epi(<BloedOud />)} />
          <Route path="/bloed/sessie" element={epi(<BloedSessie />)} />
          <Route path="/bloed/examen" element={epi(<BloedExamen />)} />
          <Route path="/bloed/rapport" element={epi(<BloedRapport />)} />
          <Route path="/bloed/ecg" element={epi(<BloedTrainerEcg />)} />
          <Route path="/bloed/hartcyclus" element={epi(<BloedTrainerHartcyclus />)} />
          <Route path="/bloed/functiecurves" element={epi(<BloedTrainerFunctiecurves />)} />
          <Route path="/bloed/rekenen" element={epi(<BloedTrainerRekenen />)} />
          <Route path="/bloed/pijltjes" element={epi(<BloedTrainerPijltjes />)} />
          <Route path="/bloed/hemostase" element={epi(<BloedTrainerHemostase />)} />
          <Route path="/bloed/anatomie" element={epi(<BloedTrainerAnatomie />)} />
          <Route path="/mpv" element={epi(<MpvStart />)} />
          <Route path="/mpv/sessie" element={epi(<MpvSessie />)} />
          <Route path="/mpv/lezen" element={epi(<MpvInhoud />)} />
          <Route path="/mpv/lezen/:sectie" element={epi(<MpvLeesSectie />)} />
          <Route path="/mpv/grote-lijn" element={epi(<MpvGroteLijn />)} />
          <Route path="/mpv/modellen" element={epi(<MpvModellen />)} />
          <Route path="/mpv/diagram" element={epi(<MpvDiagram />)} />
          <Route path="/mpv/oefenen" element={epi(<MpvOefenen />)} />
          <Route path="/mpv/open" element={epi(<MpvOpenLijst />)} />
          <Route path="/mpv/open/:id" element={epi(<MpvOpen />)} />
          <Route path="/mpv/trainers" element={epi(<MpvTrainers />)} />
          <Route path="/mpv/flashcards" element={epi(<MpvFlashcards />)} />
          <Route path="/mpv/examen" element={epi(<MpvExamen />)} />
          <Route path="/mpv/oud" element={epi(<MpvOud />)} />
          <Route path="/mpv/rapport" element={epi(<MpvRapport />)} />
          <Route path="/mpv/videos" element={<VideosPage vak="mpv" />} />
          <Route path="/filo" element={epi(<FiloStart />)} />
          <Route path="/filo/lezen" element={epi(<FiloInhoud />)} />
          <Route path="/filo/lezen/:sectie" element={epi(<FiloLeesSectie />)} />
          <Route path="/filo/grote-lijn" element={epi(<FiloGroteLijn />)} />
          <Route path="/filo/oefenen" element={epi(<FiloOefenen />)} />
          <Route path="/filo/denkers" element={epi(<FiloDenkers />)} />
          <Route path="/filo/denkers/:id" element={epi(<FiloDenker />)} />
          <Route path="/filo/families" element={epi(<FiloFamilies />)} />
          <Route path="/filo/trainers" element={epi(<FiloTrainers />)} />
          <Route path="/filo/argumenten" element={epi(<FiloArgumenten />)} />
          <Route path="/filo/experimenten" element={epi(<FiloExperimenten />)} />
          <Route path="/filo/essays" element={epi(<FiloEssays />)} />
          <Route path="/filo/essays/:id" element={epi(<FiloEssay />)} />
          <Route path="/filo/sessie" element={epi(<FiloSessie />)} />
          <Route path="/filo/examen" element={epi(<FiloExamen />)} />
          <Route path="/filo/oud" element={epi(<FiloOud />)} />
          <Route path="/filo/rapport" element={epi(<FiloRapport />)} />
          <Route path="/filo/planning" element={epi(<FiloPlanning />)} />
          <Route path="/spijs" element={epi(<SpijsStart />)} />
          <Route path="/spijs/sessie" element={epi(<SpijsSessie />)} />
          <Route path="/spijs/lezen" element={epi(<SpijsInhoud />)} />
          <Route path="/spijs/lezen/:sectie" element={epi(<SpijsLeesSectie />)} />
          <Route path="/spijs/grote-lijn" element={epi(<SpijsGroteLijn />)} />
          <Route path="/spijs/oefenen" element={epi(<SpijsOefenen />)} />
          <Route path="/spijs/oud" element={epi(<SpijsOud />)} />
          <Route path="/spijs/fiches" element={epi(<SpijsFiches />)} />
          <Route path="/spijs/trainen" element={epi(<SpijsTrainen />)} />
          <Route path="/spijs/beslissen" element={epi(<SpijsBeslissen />)} />
          <Route path="/spijs/matrix" element={epi(<SpijsMatrix />)} />
          <Route path="/spijs/proefexamen" element={epi(<SpijsProefexamen />)} />
          <Route path="/spijs/rapport" element={epi(<SpijsRapport />)} />
          <Route path="/morf" element={epi(<MorfStart />)} />
          <Route path="/morf/lezen" element={epi(<MorfInhoud />)} />
          <Route path="/morf/lezen/:sectie" element={epi(<MorfLeesSectie />)} />
          <Route path="/morf/sessie" element={epi(<MorfSessie />)} />
          <Route path="/morf/fiches" element={epi(<MorfFiches />)} />
          <Route path="/morf/oefenen" element={epi(<MorfOefenen />)} />
          <Route path="/morf/herkennen" element={epi(<MorfHerkennen />)} />
          <Route path="/morf/stellingen" element={epi(<MorfStellingen />)} />
          <Route path="/morf/doorbraak" element={epi(<MorfDoorbraak />)} />
          <Route path="/morf/fdi" element={epi(<MorfFdi />)} />
          <Route path="/morf/tekenen" element={epi(<MorfTekenen />)} />
          <Route path="/morf/examen" element={epi(<MorfExamen />)} />
          <Route path="/morf/rapport" element={epi(<MorfRapport />)} />
          <Route path="/thk/biostat" element={epi(<ThkBiostatStart />)} />
          <Route path="/thk/biostat/lezen" element={epi(<ThkBiostatInhoud />)} />
          <Route path="/thk/biostat/lezen/:sectie" element={epi(<ThkBiostatLeesSectie />)} />
          <Route path="/thk/biostat/grote-lijn" element={epi(<ThkBiostatGroteLijn />)} />
          <Route path="/thk/biostat/examenkaart" element={epi(<ThkBiostatExamenkaart />)} />
          <Route path="/thk/biostat/oefenen" element={epi(<ThkBiostatOefenen />)} />
          <Route path="/thk/biostat/sessie" element={epi(<ThkBiostatSessie />)} />
          <Route path="/thk/biostat/trainers" element={epi(<ThkBiostatTrainers />)} />
          <Route path="/thk/biostat/pico" element={epi(<ThkBiostatPico />)} />
          <Route path="/thk/biostat/designs" element={epi(<ThkBiostatDesigns />)} />
          <Route path="/thk/biostat/diagnostiek" element={epi(<ThkBiostatDiagnostiek />)} />
          <Route path="/thk/biostat/homeopathie" element={epi(<ThkBiostatHomeopathie />)} />
          <Route path="/thk/biostat/intuitie" element={epi(<ThkBiostatIntuitie />)} />
          <Route path="/thk/biostat/misvattingen" element={epi(<ThkBiostatMisvattingen />)} />
          <Route path="/thk/biostat/examen" element={epi(<ThkBiostatExamen />)} />
          <Route path="/thk/biostat/oud" element={epi(<ThkBiostatOud />)} />
          <Route path="/thk/biostat/rapport" element={epi(<ThkBiostatRapport />)} />
          <Route path="/thk/biostat/bronnen" element={epi(<ThkBiostatBronnen />)} />
          <Route path="/thk-ontleed" element={epi(<ThkStart />)} />
          <Route path="/thk-ontleed/sessie" element={epi(<ThkSessie />)} />
          <Route path="/thk-ontleed/lezen" element={epi(<ThkInhoudstafel />)} />
          <Route path="/thk-ontleed/lezen/:sectie" element={epi(<ThkLeesSectie />)} />
          <Route path="/thk-ontleed/grote-lijn" element={epi(<ThkGroteLijn />)} />
          <Route path="/thk-ontleed/structuren" element={epi(<ThkStructuren />)} />
          <Route path="/thk-ontleed/oefenen" element={epi(<ThkOefenen />)} />
          <Route path="/thk-ontleed/flashcards" element={epi(<ThkFlashcards />)} />
          <Route path="/thk-ontleed/benoemen" element={epi(<ThkBenoemen />)} />
          <Route path="/thk-ontleed/foramina" element={epi(<ThkForamina />)} />
          <Route path="/thk-ontleed/routes" element={epi(<ThkRoutes />)} />
          <Route path="/thk-ontleed/innervatie" element={epi(<ThkInnervatie />)} />
          <Route path="/thk-ontleed/spierlogica" element={epi(<ThkSpierlogica />)} />
          <Route path="/thk-ontleed/detective" element={epi(<ThkDetective />)} />
          <Route path="/thk-ontleed/strikvragen" element={epi(<ThkStrikvragen />)} />
          <Route path="/thk-ontleed/examen" element={epi(<ThkProefexamen />)} />
          <Route path="/thk-ontleed/oud" element={epi(<ThkOud />)} />
          <Route path="/thk-ontleed/rapport" element={epi(<ThkRapport />)} />
          <Route path="/chem" element={epi(<ChemStart />)} />
          <Route path="/chem/sessie" element={epi(<ChemSessie />)} />
          <Route path="/chem/lezen" element={epi(<ChemInhoud />)} />
          <Route path="/chem/lezen/:sectie" element={epi(<ChemLeesSectie />)} />
          <Route path="/chem/grote-lijn" element={epi(<ChemGroteLijn />)} />
          <Route path="/chem/oefenen" element={epi(<ChemOefenen />)} />
          <Route path="/chem/examen" element={epi(<ChemExamen />)} />
          <Route path="/chem/rapport" element={epi(<ChemRapport />)} />
          <Route path="/chem/formules" element={epi(<ChemFormules />)} />
          <Route path="/chem/reken" element={epi(<ChemReken />)} />
          <Route path="/chem/flashcards" element={epi(<ChemFlashcards />)} />
          <Route path="/chem/fasediagram" element={epi(<ChemFasediagram />)} />
          <Route path="/chem/moleculen" element={epi(<ChemMoleculen />)} />
          <Route path="/chem/mo" element={epi(<ChemMO />)} />
          <Route path="/thk-bio" element={epi(<ThkBioStart />)} />
          <Route path="/thk-bio/sessie" element={epi(<ThkBioSessie />)} />
          <Route path="/thk-bio/lezen" element={epi(<ThkBioInhoud />)} />
          <Route path="/thk-bio/lezen/:sectie" element={epi(<ThkBioLeesSectie />)} />
          <Route path="/thk-bio/grote-lijn" element={epi(<ThkBioGroteLijn />)} />
          <Route path="/thk-bio/videos" element={<VideosPage vak="biologie-thk" />} />
          <Route path="/thk-bio/vergelijken" element={epi(<ThkBioVergelijken />)} />
          <Route path="/thk-bio/oefenen" element={epi(<ThkBioOefenen />)} />
          <Route path="/thk-bio/begrippen" element={epi(<ThkBioBegrippen />)} />
          <Route path="/thk-bio/wat-als" element={epi(<ThkBioWatAls />)} />
          <Route path="/thk-bio/examen" element={epi(<ThkBioExamen />)} />
          <Route path="/thk-bio/oud" element={epi(<ThkBioOud />)} />
          <Route path="/thk-bio/rapport" element={epi(<ThkBioRapport />)} />
          <Route path="/pmz" element={epi(<PmzStart />)} />
          <Route path="/pmz/sessie" element={epi(<PmzSessie />)} />
          <Route path="/pmz/lezen" element={epi(<PmzInhoud />)} />
          <Route path="/pmz/lezen/:sectie" element={epi(<PmzLeesSectie />)} />
          <Route path="/pmz/grote-lijn" element={epi(<PmzGroteLijn />)} />
          <Route path="/pmz/zorgplan" element={epi(<PmzZorgplan />)} />
          <Route path="/pmz/patienten" element={epi(<PmzPatienten />)} />
          <Route path="/pmz/stephan" element={epi(<PmzStephan />)} />
          <Route path="/pmz/rekenen" element={epi(<PmzRekenen />)} />
          <Route path="/pmz/leerpad" element={epi(<PmzLeerpad />)} />
          <Route path="/pmz/oefenen" element={epi(<PmzOefenen />)} />
          <Route path="/pmz/begrippen" element={epi(<PmzBegrippen />)} />
          <Route path="/pmz/oud" element={epi(<PmzOud />)} />
          <Route path="/pmz/examen" element={epi(<PmzExamen />)} />
          <Route path="/pmz/rapport" element={epi(<PmzRapport />)} />
          <Route path="/pmz/planning" element={epi(<PmzPlanning />)} />
          <Route path="/biofys" element={epi(<BiofysStart />)} />
          <Route path="/biofys/lezen" element={epi(<BiofysInhoud />)} />
          <Route path="/biofys/lezen/:sectie" element={epi(<BiofysLeesSectie />)} />
          <Route path="/biofys/grote-lijn" element={epi(<BiofysGroteLijn />)} />
          <Route path="/biofys/oefenvragen" element={epi(<BiofysOefenvragen />)} />
          <Route path="/biofys/sessie" element={epi(<BiofysSessie />)} />
          <Route path="/biofys/oefenen" element={epi(<BiofysOefenen key="alles" />)} />
          <Route path="/biofys/argumentatie" element={epi(<BiofysOefenen key="argumentatie" trainer="argumentatie" />)} />
          <Route path="/biofys/rekenen" element={epi(<BiofysOefenen key="rekenen" trainer="rekenen" />)} />
          <Route path="/biofys/rangschikken" element={epi(<BiofysOefenen key="rangschikken" trainer="rangschikken" />)} />
          <Route path="/biofys/juist-fout" element={epi(<BiofysOefenen key="juistfout" trainer="juistfout" />)} />
          <Route path="/biofys/grafieken" element={epi(<BiofysOefenen key="grafieken" trainer="grafieken" />)} />
          <Route path="/biofys/formularium-trainer" element={epi(<BiofysOefenen key="formularium" trainer="formularium" />)} />
          <Route path="/biofys/flashcards" element={epi(<BiofysFlashcards />)} />
          <Route path="/biofys/intuitie" element={epi(<BiofysIntuitie />)} />
          <Route path="/biofys/formularium" element={epi(<BiofysFormularium />)} />
          <Route path="/biofys/proefexamen" element={epi(<BiofysProefexamen />)} />
          <Route path="/biofys/rapport" element={epi(<BiofysRapport />)} />
          <Route path="/biofys/videos" element={<VideosPage vak="biofysica" />} />
          <Route path="/onco" element={<OncoStart />} />
          <Route path="/onco/sessie" element={<OncoSessie />} />
          <Route path="/onco/lezen" element={<OncoInhoud />} />
          <Route path="/onco/lezen/:sectie" element={<OncoLeesSectie />} />
          <Route path="/onco/grote-lijn" element={<OncoGroteLijn />} />
          <Route path="/onco/leerpad" element={<OncoLeerpad />} />
          <Route path="/onco/oefenen" element={<OncoOefenen />} />
          <Route path="/onco/begrippen" element={<OncoBegrippen />} />
          <Route path="/onco/matrices" element={<OncoMatrices />} />
          <Route path="/onco/open" element={<OncoOpen />} />
          <Route path="/onco/oud" element={<OncoOud />} />
          <Route path="/onco/examen" element={<OncoExamen />} />
          <Route path="/onco/rapport" element={<OncoRapport />} />
          <Route path="/onco/planning" element={<OncoPlanning />} />
          <Route path="/biostat" element={<BiostatStart />} />
          <Route path="/biostat/sessie" element={<BiostatSessie />} />
          <Route path="/biostat/lezen" element={<BiostatInhoud />} />
          <Route path="/biostat/lezen/:sectie" element={<BiostatLeesSectie />} />
          <Route path="/biostat/grote-lijn" element={<BiostatGroteLijn />} />
          <Route path="/biostat/oefenen" element={<BiostatOefenen />} />
          <Route path="/biostat/examen" element={<BiostatExamen />} />
          <Route path="/biostat/keuzeboom" element={<BiostatKeuzeboom />} />
          <Route path="/biostat/uitvoer" element={<BiostatGeneratoren key="uitvoer" groep="uitvoer" />} />
          <Route path="/biostat/rekenen" element={<BiostatGeneratoren key="reken" groep="reken" />} />
          <Route path="/biostat/casussen" element={<BiostatCasussen />} />
          <Route path="/biostat/rapport" element={<BiostatRapport />} />
          <Route path="/biostat/intuitie" element={<BiostatIntuitie />} />
          <Route path="/biostat/info" element={<BiostatInfo />} />
          <Route path="/histo" element={<HistoStart />} />
          <Route path="/histo/sessie" element={<HistoSessie />} />
          <Route path="/histo/lezen" element={<HistoInhoud />} />
          <Route path="/histo/lezen/:sectie" element={<HistoLeesSectie />} />
          <Route path="/histo/grote-lijn" element={<HistoGroteLijn />} />
          <Route path="/histo/oefenen" element={<HistoOefenen />} />
          <Route path="/histo/examen" element={<HistoExamen />} />
          <Route path="/histo/rapport" element={<HistoRapport />} />
          <Route path="/histo/atlas" element={<AtlasOverzicht />} />
          <Route path="/histo/atlas/:weefsel" element={<AtlasWeefsel />} />
          <Route path="/histo/werkzitting" element={<WerkzittingOverzicht />} />
          <Route path="/histo/werkzitting/:nr" element={<WerkzittingPreparaat />} />
          <Route path="/histo/kijkwijzer" element={<Kijkwijzer />} />
          <Route path="/histo/editor" element={<HistoEditor />} />
          <Route path="/psy" element={<PsyStart />} />
          <Route path="/psy/sessie" element={<PsySessie />} />
          <Route path="/psy/lezen" element={<PsyInhoud />} />
          <Route path="/psy/lezen/:sectie" element={<PsyLeesSectie />} />
          <Route path="/psy/grote-lijn" element={<PsyGroteLijn />} />
          <Route path="/psy/begrippen" element={<BegrippenLijst />} />
          <Route path="/psy/begrippen/:familie" element={<BegrippenKaart />} />
          <Route path="/psy/oefenen" element={<PsyOefenen />} />
          <Route path="/psy/examen" element={<PsyExamen />} />
          <Route path="/psy/rapport" element={<PsyRapport />} />
          <Route path="/cel" element={<CelStart />} />
          <Route path="/cel/sessie" element={<CelSessie />} />
          <Route path="/cel/lezen" element={<CelInhoud />} />
          <Route path="/cel/lezen/:sectie" element={<CelLeesSectie />} />
          <Route path="/cel/grote-lijn" element={<CelGroteLijn />} />
          <Route path="/cel/oefenen" element={<CelOefenen />} />
          <Route path="/cel/examen" element={<CelExamen />} />
          <Route path="/cel/rapport" element={<CelRapport />} />
          <Route path="/cel/trainer" element={<TrainerKeuze />} />
          <Route path="/cel/trainer/:welke" element={<CelTrainer />} />
          <Route path="/cel/rekenaar" element={<CelRekenaar />} />
          <Route path="/cel/netwerk" element={<CelNetwerk />} />
          <Route path="/cel/topologie" element={<CelTopologie />} />
          <Route path="/cel/vergelijk" element={<CelVergelijk />} />
          <Route path="/cel/casussen" element={<CelCasussen />} />
          <Route path="/bio" element={<BioStart />} />
          <Route path="/bio/sessie" element={<BioSessie />} />
          <Route path="/bio/lezen" element={<Inhoudstafel />} />
          <Route path="/bio/lezen/:sectie" element={<LeesSectie />} />
          <Route path="/bio/grote-lijn" element={<GroteLijn />} />
          <Route path="/bio/oefenen" element={<BioOefenen />} />
          <Route path="/bio/examen" element={<BioExamen />} />
          <Route path="/bio/rapport" element={<BioRapport />} />
          <Route path="/bio/reken" element={<RekenTrainer />} />
          <Route path="/bio/paden" element={<Padkaarten />} />
        </Routes>
      </main>
      </div>
      {vak === "celbiologie" && <FormulariumKnop />}
    </div>
  );
}
