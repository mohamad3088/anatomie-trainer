"""Eenmalige seed van de preparatenbank.

Kopieert (en snijdt bij) de histologische beelden naar public/figs-histo/ en schrijft
src/vakken/histologie/data/preparaten.json. Coördinaten hieronder zijn relatief (0–1) ten
opzichte van het ORIGINELE beeld; het script rekent ze om naar de uitsnede.

Na handmatige aanpassingen in de labeleditor NIET opnieuw draaien (dan ben je die kwijt),
tenzij met --alleen-beelden.

Bronbeelden: bronnen/histologie/dia (uit de dia's, met bijsnijding van de dia) en
bronnen/histologie/wz (geannoteerde werkzittingpreparaten, zonder de annotaties).
Gebruik (vanuit anatomie-trainer/):  python scripts/histo/figuren.py
"""
import json, sys
from pathlib import Path
from PIL import Image, ImageDraw

WORTEL = Path(__file__).resolve().parents[2]
BRON = WORTEL / "bronnen" / "histologie"
UIT = WORTEL / "public" / "figs-histo"
JSON_UIT = WORTEL / "src" / "vakken" / "histologie" / "data" / "preparaten.json"

P = []


def p(id, bron, weefsel, kleuring=None, s=(), m=(), uit=None, **extra):
    P.append(dict(id=id, bron=bron, weefsel=weefsel, kleuring=kleuring, s=list(s), m=list(m), uit=uit, **extra))


def dia(naam, weefsel, kleuring=None, s=(), m=(), uit=None, sub="", **extra):
    h, nr = naam.split("_")[0], int(naam.split("_")[1])
    extra.setdefault("src", naam)
    p(naam + sub, f"{h} dia {nr}", weefsel, kleuring, s, m, uit, hoofdstuk=int(h[1]), **extra)


# ---------------------------------------------------------------- H1: techniek
dia("H1_040_3", "biopsie-endoscopisch", "H&E", orgaan="darm")
dia("H1_041_4", "biopsie-cnb", "H&E")
dia("H1_041_5", "biopsie-punch", "H&E", orgaan="huid")
dia("H1_043_3", "cytologie-fnac", orgaan="schildklier")
dia("H1_070_3", "vriescoupe", "H&E")
dia("H1_074_2", "kleuring-he", "H&E", s=[("kern", 0.42, 0.44), ("cytoplasma", 0.5, 0.62), ("lumen", 0.12, 0.2)])
dia("H1_076_1", "kleuring-pas", "PAS", s=[("slijmbekercel", 0.31, 0.3), ("slijmbekercel", 0.7, 0.55), ("borstelzoom", 0.52, 0.62)], orgaan="dunne darm", vergroting="hoog")
dia("H1_077_1", "kleuring-atpase", "ATPase", orgaan="skeletspier", doorsnede="dwars")
dia("H1_078_1", "kleuring-masson", "Masson", s=[("hoornlaag", 0.5, 0.1), ("collageen", 0.2, 0.7)], orgaan="huid")
dia("H1_079_1", "kleuring-nissl", "Nissl", s=[("neuron", 0.31, 0.58), ("neuron", 0.34, 0.84)], m=[(0.8, 0.86, 0.2, 0.14)])
dia("H1_079_2", "kleuring-reticuline", "zilver", orgaan="beenmerg")
dia("H1_079_3", "kleuring-elastica", "elastica-Van Gieson", s=[("elastisch", 0.47, 0.22), ("bloedvat", 0.5, 0.55)], doorsnede="dwars", orgaan="bloedvat")
dia("H1_087_1", "ihc-cytoplasma", "IHC")
dia("H1_091_1", "ihc-kern", "IHC", orgaan="huid")
dia("H1_091_2", "ihc-membraan", "IHC", m=[(0.76, 0.92, 0.24, 0.08)])
dia("H1_091_3", "ihc-cytoplasma", "IHC")
dia("H1_097_1", "artefact-krimp", "H&E")
dia("H1_097_2", "artefact-scheur", "H&E")
dia("H1_097_3", "artefact-plooi", "H&E")
dia("H1_097_4", "artefact-vet", "H&E")
dia("H1_097_5", "artefact-cholesterol", "H&E")
dia("H1_101_1", "tem-beeld", "EM")
dia("H1_101_2", "sem-beeld", "EM")
dia("H1_104_1", "em-microvilli", "EM", uit=(0.5, 0.57, 0.97, 0.9), s=[("microvilli", 0.62, 0.82)])

# ---------------------------------------------------------------- H3
dia("H3_012_1", "epitheel-meerlagig-plaveisel", "H&E", s=[("basale-membraan", 0.405, 0.73), ("basale-membraan", 0.75, 0.63)], herken=False)
dia("H3_012_2", "epitheel-eenlagig-cilindrisch", "H&E", s=[("basale-membraan", 0.55, 0.595), ("kern", 0.5, 0.52)])
dia("H3_012_3", "basale-membraan-nier", "zilver", s=[("basale-membraan", 0.27, 0.47)], orgaan="nier")
dia("H3_018_1", "em-tight-junction", "EM", uit=(0.01, 0.09, 0.465, 0.965), s=[("zonula-occludens", 0.275, 0.66)])
dia("H3_022_2", "em-desmosoom", "EM", uit=(0.0, 0.0, 0.41, 0.98), s=[("desmosoom", 0.22, 0.45)])

# ---------------------------------------------------------------- H4
dia("H4_016_1", "em-microvilli", "EM", s=[("microvilli", 0.55, 0.3)])
dia("H4_018_1", "epitheel-pseudomeerlagig", "toluïdineblauw", s=[("cilia", 0.43, 0.22), ("basale-plaat", 0.47, 0.26), ("slijmbekercel", 0.22, 0.52), ("basale-membraan", 0.4, 0.84)], teControleren="De dia vermeldt de kleuring niet; ingeschat als toluïdineblauw.")
dia("H4_019_1", "em-cilia", "EM", s=[("cilia", 0.38, 0.35), ("basaal-lichaam", 0.69, 0.76), ("microvilli", 0.62, 0.55)], m=[(0.62, 0.52, 0.07, 0.07), (0.66, 0.77, 0.04, 0.05)])
dia("H4_029_1", "epitheel-eenlagig-plaveisel", s=[("endotheel", 0.4, 0.2), ("endotheel", 0.31, 0.68), ("lumen", 0.55, 0.45)], m=[(0.54, 0.40, 0.25, 0.055)])
dia("H4_029_2", "epitheel-eenlagig-plaveisel", "H&E", s=[("mesotheel", 0.43, 0.2), ("adipocyt", 0.38, 0.65)])
dia("H4_030_1", "epitheel-eenlagig-kubisch", "H&E", uit=(0.0, 0.0, 1.0, 0.86), s=[("lumen", 0.5, 0.4), ("kern", 0.49, 0.27)], orgaan="nier")
dia("H4_030_2", "epitheel-eenlagig-kubisch", s=[("lumen", 0.55, 0.35)], orgaan="nier")
dia("H4_031_1", "epitheel-eenlagig-cilindrisch", "H&E", s=[("kern", 0.25, 0.56), ("lumen", 0.2, 0.2)])
dia("H4_031_2", "epitheel-eenlagig-cilindrisch", "Masson", s=[("slijmbekercel", 0.63, 0.24), ("kern", 0.32, 0.55), ("borstelzoom", 0.2, 0.13)], m=[(0.57, 0.27, 0.09, 0.09)])
dia("H4_032_1", "epitheel-eenlagig-cilindrisch", "PAS", uit=(0.005, 0.17, 0.995, 0.995), s=[("slijmbekercel", 0.53, 0.64), ("slijmbekercel", 0.73, 0.43), ("borstelzoom", 0.61, 0.8), ("lumen", 0.645, 0.45)], m=[(0.41, 0.47, 0.1, 0.05), (0.36, 0.78, 0.13, 0.045), (0.0, 0.9, 0.07, 0.1)], orgaan="dunne darm")
dia("H4_033_1", "epitheel-pseudomeerlagig", "H&E", s=[("cilia", 0.57, 0.28), ("slijmbekercel", 0.62, 0.45), ("kern", 0.4, 0.62)], orgaan="luchtwegen")
dia("H4_034_1", "epitheel-eenlagig-cilindrisch", "H&E", s=[("lumen", 0.6, 0.15), ("kern", 0.42, 0.34)])
dia("H4_037_1", "epitheel-meerlagig-plaveisel", s=[("kern-basaal", 0.45, 0.62), ("lumen", 0.3, 0.05)], m=[(0.0, 0.93, 0.09, 0.07)])
dia("H4_037_2", "epitheel-meerlagig-verhoornd", "H&E", s=[("hoornlaag", 0.45, 0.28), ("kern-basaal", 0.25, 0.9)], m=[(0.0, 0.93, 0.09, 0.07)], orgaan="huid")
dia("H4_038_1", "epitheel-meerlagig-kubisch", "H&E", s=[("lumen", 0.55, 0.52), ("afvoergang", 0.3, 0.3)], orgaan="zweetklier")
dia("H4_039_1", "epitheel-overgang", "H&E", s=[("parapluucel", 0.37, 0.24), ("lumen", 0.5, 0.1)], orgaan="urinewegen")
dia("H4_039_2", "epitheel-overgang", "H&E", s=[("parapluucel", 0.45, 0.22), ("kern-basaal", 0.3, 0.7)], orgaan="urinewegen")
dia("H4_040_1", "epitheel-meerlagig-plaveisel", "H&E", s=[("lumen", 0.5, 0.08)], poll=True)
dia("H4_044_1", "metaplasie-barrett", "H&E", s=[("metaplasie-cilindrisch", 0.3, 0.3), ("plaveiselepitheel", 0.88, 0.5)], orgaan="slokdarm")
dia("H4_045_1", "plaveiselcelcarcinoom", "H&E", s=[("hoornparel", 0.35, 0.75), ("hoornparel", 0.8, 0.65)])
dia("H4_045_2", "ihc-kern", "IHC")

# ---------------------------------------------------------------- H5
dia("H5_010_2", "slijmbekercellen", "H&E", s=[("slijmbekercel", 0.3, 0.25), ("slijmbekercel", 0.78, 0.25)])
dia("H5_015_1", "klier-sereus", s=[("acinus-sereus", 0.45, 0.45)], teControleren="Kleuring niet vermeld op de dia.")
dia("H5_016_1", "klier-sereus", "H&E", uit=(0.005, 0.0, 0.995, 0.96), s=[("acinus-sereus", 0.38, 0.57), ("secretiekorrels", 0.27, 0.35), ("afvoergang", 0.72, 0.68)], m=[(0.33, 0.29, 0.07, 0.09), (0.66, 0.56, 0.07, 0.08)], orgaan="exocriene pancreas")
dia("H5_017_1", "klier-muceus", "H&E", s=[("acinus-muceus", 0.4, 0.45), ("afvoergang", 0.68, 0.86)], m=[(0.0, 0.94, 0.09, 0.06)])
dia("H5_018_1", "klier-muceus", "H&E", uit=(0.005, 0.0, 0.995, 0.96), s=[("slijmbekercel", 0.08, 0.25), ("lumen", 0.38, 0.3)], orgaan="maag")
dia("H5_019_1", "klier-gemengd", "H&E", s=[("acinus-muceus", 0.26, 0.5), ("acinus-muceus", 0.36, 0.8), ("acinus-sereus", 0.6, 0.72)], m=[(0.39, 0.22, 0.05, 0.06), (0.76, 0.33, 0.05, 0.06), (0.9, 0.56, 0.06, 0.07), (0.24, 0.47, 0.04, 0.06), (0.55, 0.44, 0.05, 0.07), (0.34, 0.75, 0.05, 0.06), (0.0, 0.9, 0.08, 0.1)], orgaan="speekselklier")
dia("H5_020_1", "klier-gemengd", "H&E", s=[("acinus-muceus", 0.22, 0.5), ("acinus-muceus", 0.49, 0.5), ("acinus-sereus", 0.34, 0.76), ("acinus-sereus", 0.25, 0.28), ("afvoergang", 0.76, 0.41), ("adipocyt", 0.8, 0.6)], orgaan="speekselklier", poll=True)
dia("H5_024_2", "klier-talg", s=[("talgcel", 0.5, 0.4), ("talgcel", 0.35, 0.65)], orgaan="huid")
dia("H5_025_2", "klier-apocrien", "H&E", s=[("apicale-snuit", 0.63, 0.65), ("lumen", 0.45, 0.45)], orgaan="melkklier")
dia("H5_026_1", "em-myoepitheel", "EM", s=[("myoepitheelcel", 0.68, 0.7)], m=[(0.6, 0.67, 0.13, 0.08)])
dia("H5_032_1", "em-steroidcel", "EM", s=[("glad-er", 0.2, 0.33), ("mitochondrie", 0.42, 0.55), ("vetdruppel", 0.7, 0.72)], m=[(0.15, 0.27, 0.13, 0.05), (0.76, 0.42, 0.08, 0.05), (0.38, 0.54, 0.08, 0.05), (0.47, 0.65, 0.09, 0.05), (0.67, 0.71, 0.08, 0.05), (0.1, 0.9, 0.1, 0.06)])
dia("H5_032_2", "endocrien-steroid", "H&E", s=[("vacuolair-cytoplasma", 0.65, 0.2)])
dia("H5_033_1", "endocrien-proteine", "H&E", s=[("granulair-cytoplasma", 0.45, 0.55)])

# ---------------------------------------------------------------- H6
dia("H6_007_1", "mesenchym", "H&E", s=[("mesenchymcel", 0.43, 0.5)])
dia("H6_012_1", "bw-losmazig", s=[("fibroblast", 0.455, 0.5), ("fibroblast", 0.7, 0.73)], herken=False)
dia("H6_013_1", "bw-dens-geordend", "H&E", uit=(0.01, 0.03, 0.485, 0.97), s=[("fibroblast", 0.34, 0.19)], m=[(0.28, 0.09, 0.07, 0.09), (0.01, 0.87, 0.04, 0.1)])
dia("H6_016_1", "em-collageen", "EM", s=[("collageenfibril", 0.3, 0.45), ("collageenfibril", 0.72, 0.4)])
dia("H6_017_1", "kleuring-masson", "Masson", s=[("collageen", 0.2, 0.55), ("lumen", 0.45, 0.45), ("glad-spier", 0.76, 0.35)], orgaan="long (bronchiole)")
dia("H6_018_1", "bw-reticulair", "zilver", s=[("reticulaire-vezel", 0.3, 0.7)], orgaan="lever")
dia("H6_019_1", "bw-reticulair", "zilver", s=[("reticulaire-vezel", 0.46, 0.45)], m=[(0.03, 0.03, 0.22, 0.08), (0.05, 0.32, 0.2, 0.11)])
dia("H6_023_1", "kleuring-elastica", "elastica", s=[("elastisch", 0.35, 0.47)], orgaan="arteriewand")
dia("H6_023_3", "bw-dens-elastisch", "H&E", s=[("elastisch", 0.5, 0.45)], examenfoto="De golvende elastische vezels op H&E: klassieke vraag over het ligamentum flavum.")
dia("H6_029_1", "bw-losmazig", "H&E", s=[("bloedvat", 0.66, 0.87), ("collageen", 0.2, 0.4)])
dia("H6_029_2", "bw-dens-ongeordend", "H&E", s=[("collageen", 0.2, 0.2), ("collageen", 0.55, 0.5)])
dia("H6_031_1", "bw-dens-geordend", "Van Gieson", uit=(0.0, 0.06, 1.0, 1.0), s=[("collageen", 0.12, 0.25), ("skeletspier", 0.8, 0.55)], m=[(0.08, 0.38, 0.32, 0.05), (0.72, 0.78, 0.2, 0.09), (0.16, 0.9, 0.34, 0.05)], orgaan="pees")
dia("H6_031_2", "bw-dens-ongeordend", "H&E", uit=(0.0, 0.06, 1.0, 1.0), s=[("collageen", 0.5, 0.25), ("bloedvat", 0.72, 0.86)], m=[(0.5, 0.39, 0.33, 0.05), (0.03, 0.75, 0.36, 0.09), (0.65, 0.72, 0.3, 0.05)], orgaan="borst")
dia("H6_033_1", "bw-dens-geordend", "H&E", s=[("collageen", 0.25, 0.4), ("fibrocyt", 0.47, 0.3)], orgaan="pees")
dia("H6_034_1", "bw-dens-ongeordend", "H&E", s=[("fibroblast", 0.43, 0.14), ("bloedvat", 0.71, 0.15), ("collageen", 0.2, 0.3)], m=[(0.56, 0.12, 0.05, 0.06), (0.52, 0.65, 0.05, 0.06)])
dia("H6_035_1", "bw-dens-elastisch", "H&E", s=[("elastisch", 0.4, 0.45)], orgaan="ligamentum flavum")
dia("H6_035_2", "bw-dens-elastisch", "orceïne", s=[("elastisch", 0.5, 0.55)], orgaan="aorta")
dia("H6_042_1", "bw-mucoid", "H&E", s=[("bloedvat", 0.55, 0.22), ("gelei-wharton", 0.35, 0.4)], orgaan="navelstreng", vergroting="laag")
dia("H6_046_1", "vet-wit", "H&E", s=[("adipocyt", 0.2, 0.12), ("kern-adipocyt", 0.27, 0.72)], m=[(0.4, 0.07, 0.22, 0.07), (0.15, 0.59, 0.11, 0.07), (0.57, 0.88, 0.33, 0.06)])
dia("H6_047_1", "vet-wit", "Masson", s=[("bindweefselseptum", 0.62, 0.62), ("adipocyt", 0.5, 0.3), ("bloedvat", 0.28, 0.09)], m=[(0.24, 0.07, 0.09, 0.06), (0.72, 0.19, 0.18, 0.1), (0.12, 0.35, 0.18, 0.1), (0.41, 0.44, 0.2, 0.1), (0.6, 0.83, 0.2, 0.1)])
dia("H6_049_1", "vet-bruin", "H&E", s=[("bruine-vetcel", 0.45, 0.45)])
dia("H6_050_1", "vet-bruin", "H&E", sub="a", uit=(0.01, 0.015, 0.49, 0.985), s=[("bruine-vetcel", 0.23, 0.55)], m=[(0.4, 0.68, 0.04, 0.07), (0.01, 0.9, 0.04, 0.08), (0.41, 0.63, 0.045, 0.07)])
dia("H6_050_1", "em-bruin-vet", "EM", sub="b", uit=(0.51, 0.015, 0.995, 0.985), s=[("vetdruppel", 0.67, 0.28), ("mitochondrie", 0.72, 0.72)], m=[(0.66, 0.02, 0.04, 0.06), (0.86, 0.17, 0.04, 0.06), (0.64, 0.255, 0.05, 0.07), (0.89, 0.49, 0.04, 0.06), (0.62, 0.72, 0.05, 0.07), (0.74, 0.66, 0.08, 0.06), (0.52, 0.9, 0.05, 0.08)])
dia("H6_053_1", "kraakbeen-hyalien", "H&E", s=[("chondrocyt", 0.62, 0.36), ("perichondrium", 0.5, 0.04), ("kraakbeenmatrix", 0.47, 0.55)])
dia("H6_055_1", "kraakbeen-hyalien", "H&E", s=[("perichondrium", 0.93, 0.25), ("isogene-groep", 0.58, 0.58), ("kraakbeenmatrix", 0.62, 0.42)], m=[(0.9, 0.08, 0.07, 0.07), (0.37, 0.37, 0.07, 0.07), (0.57, 0.4, 0.07, 0.07), (0.1, 0.85, 0.07, 0.06)])
dia("H6_056_2", "kraakbeen-hyalien", "H&E", s=[("chondrocyt", 0.54, 0.165), ("chondroplast", 0.65, 0.375)])
dia("H6_059_1", "kraakbeen-hyalien", "H&E", s=[("isogene-groep", 0.45, 0.28), ("chondrocyt", 0.5, 0.95)])
dia("H6_059_2", "kraakbeen-elastisch", "H&E", uit=(0.0, 0.0, 1.0, 1.0), s=[("elastisch", 0.4, 0.55), ("chondrocyt", 0.5, 0.39), ("perichondrium", 0.25, 0.92)], m=[(0.14, 0.06, 0.42, 0.045), (0.62, 0.02, 0.33, 0.07), (0.01, 0.85, 0.32, 0.05), (0.66, 0.82, 0.32, 0.075), (0.52, 0.93, 0.42, 0.055)])
dia("H6_059_3", "kraakbeen-fibreus", "H&E", s=[("chondrocyt", 0.07, 0.74), ("collageen", 0.65, 0.55)], m=[(0.04, 0.36, 0.25, 0.1), (0.6, 0.72, 0.4, 0.1)])
dia("H6_062_1", "kraakbeen-hyalien", "H&E", uit=(0.245, 0.0, 1.0, 1.0), s=[("perichondrium", 0.6, 0.09), ("chondrocyt", 0.53, 0.29), ("kraakbeenmatrix", 0.45, 0.56)])
dia("H6_066_1", "kraakbeen-hyalien", "H&E", uit=(0.0, 0.06, 1.0, 1.0), s=[("isogene-groep", 0.34, 0.63), ("territoriale-matrix", 0.72, 0.42), ("interterritoriale-matrix", 0.76, 0.71)], m=[(0.49, 0.29, 0.32, 0.045), (0.18, 0.47, 0.32, 0.045), (0.58, 0.77, 0.38, 0.045), (0.24, 0.55, 0.2, 0.16)], orgaan="trachea", teControleren="De omcirkelde isogene groep op de dia is afgedekt tot je geantwoord hebt.")
dia("H6_070_1", "kraakbeen-hyalien", "Masson", s=[("perichondrium", 0.35, 0.14), ("chondrocyt", 0.6, 0.65)], poll=True)

# ---------------------------------------------------------------- H7
dia("H7_012_1", "bot-geslepen", None, s=[("osteoplast", 0.32, 0.46), ("canaliculi", 0.8, 0.62)], m=[(0.45, 0.32, 0.07, 0.05), (0.35, 0.76, 0.06, 0.05), (0.82, 0.72, 0.06, 0.05)])
dia("H7_013_1", "bot-fibreus", "H&E", s=[("osteoblast", 0.27, 0.43), ("osteocyt", 0.345, 0.31), ("osteoid", 0.44, 0.32), ("cementlijn", 0.52, 0.235), ("osseine", 0.56, 0.12)], m=[(0.245, 0.25, 0.04, 0.07), (0.325, 0.11, 0.04, 0.07), (0.43, 0.12, 0.04, 0.07), (0.5, 0.05, 0.045, 0.07), (0.695, 0.045, 0.045, 0.075)], herken=False)
dia("H7_014_1", "bot-fibreus", None, s=[("osteoclast", 0.7, 0.4), ("howship", 0.73, 0.69)], m=[(0.82, 0.07, 0.14, 0.05), (0.46, 0.29, 0.11, 0.05), (0.82, 0.59, 0.14, 0.05), (0.27, 0.96, 0.11, 0.04)], herken=False)
dia("H7_015_1", "bot-fibreus", "H&E", s=[("osteoclast", 0.82, 0.31), ("osteoblast", 0.13, 0.68)], m=[(0.84, 0.34, 0.16, 0.045), (0.24, 0.655, 0.2, 0.045)], herken=False)
dia("H7_016_1", "bot-spongieus", "H&E", s=[("osteocyt", 0.34, 0.47), ("osteoclast", 0.58, 0.27), ("osteoblast", 0.2, 0.55)], poll=True)
dia("H7_019_1", "bot-fibreus", "H&E", uit=(0.005, 0.005, 0.985, 0.975), s=[("osteocyt", 0.5, 0.45)], m=[(0.9, 0.92, 0.08, 0.06)])
dia("H7_019_3", "bot-compact", "H&E", uit=(0.025, 0.005, 0.99, 0.975), s=[("osteon", 0.3, 0.52), ("havers", 0.36, 0.4), ("osteocyt", 0.58, 0.32)], m=[(0.76, 0.4, 0.08, 0.06), (0.32, 0.66, 0.08, 0.06), (0.9, 0.92, 0.09, 0.06), (0.6, 0.41, 0.33, 0.035), (0.15, 0.675, 0.36, 0.035)])
dia("H7_020_1", "bot-spongieus", "H&E", s=[("trabekel", 0.4, 0.42), ("beenmerg", 0.5, 0.75)])
dia("H7_030_1", "bot-compact", "geslepen", sub="a", uit=(0.0, 0.5, 0.5, 1.0), s=[("havers", 0.265, 0.72), ("interstitiele-lamel", 0.3, 0.95)], m=[(0.235, 0.705, 0.065, 0.045), (0.06, 0.695, 0.05, 0.04), (0.09, 0.895, 0.05, 0.045), (0.29, 0.91, 0.06, 0.04)])
dia("H7_030_1", "bot-compact", "geslepen", sub="b", uit=(0.0, 0.0, 1.0, 0.49), s=[("osteon", 0.37, 0.13), ("havers", 0.45, 0.21), ("volkmann", 0.9, 0.34)], m=[(0.35, 0.015, 0.06, 0.03), (0.33, 0.17, 0.07, 0.035), (0.72, 0.095, 0.07, 0.035), (0.07, 0.23, 0.1, 0.035), (0.5, 0.305, 0.07, 0.035), (0.8, 0.295, 0.08, 0.035)], herken=False)
dia("H7_030_2", "bot-compact", "H&E", s=[("havers", 0.6, 0.34), ("havers", 0.3, 0.8), ("interstitiele-lamel", 0.42, 0.49), ("osteoplast", 0.47, 0.63)], m=[(0.69, 0.325, 0.31, 0.035), (0.58, 0.48, 0.34, 0.035), (0.57, 0.625, 0.15, 0.035)])
dia("H7_033_1", "periost-bot", "H&E", uit=(0.0, 0.12, 1.0, 0.9), s=[("periost", 0.36, 0.35), ("osteocyt", 0.78, 0.55)], m=[(0.2, 0.77, 0.8, 0.13)])
dia("H7_040_1", "bot-endesmaal", "H&E", s=[("osteoblast", 0.58, 0.38), ("trabekel", 0.65, 0.55), ("osteocyt", 0.25, 0.6), ("bloedvat", 0.67, 0.78)], m=[(0.86, 0.29, 0.07, 0.05), (0.63, 0.53, 0.07, 0.05), (0.7, 0.89, 0.07, 0.05), (0.08, 0.4, 0.03, 0.05), (0.645, 0.76, 0.035, 0.05), (0.33, 0.88, 0.035, 0.05)])
dia("H7_045_1", "bot-groeischijf", "H&E", uit=(0.0, 0.0, 0.806, 1.0), s=[("zone-rust", 0.4, 0.035), ("zone-proliferatie", 0.4, 0.25), ("zone-hypertrofie", 0.4, 0.6), ("zone-verkalking", 0.4, 0.76), ("zone-botvorming", 0.4, 0.93)])
dia("H7_050_1", "kraakbeen-hyalien", "H&E", s=[("kraakbeenmatrix", 0.5, 0.55), ("chondrocyt", 0.3, 0.55)], m=[(0.0, 0.9, 0.14, 0.1)], orgaan="gewricht")
dia("H7_052_2", "synoviale-membraan", "H&E", s=[("synoviale-cel", 0.45, 0.2), ("bloedvat", 0.58, 0.77)])

# ---------------------------------------------------------------- H8
dia("H8_007_1", "spier-skelet", "H&E", s=[("perimysium", 0.4, 0.62), ("kern-perifeer", 0.71, 0.4), ("skeletspiervezel", 0.62, 0.55)], m=[(0.37, 0.22, 0.12, 0.09), (0.47, 0.45, 0.12, 0.09), (0.69, 0.31, 0.12, 0.09), (0.3, 0.685, 0.17, 0.05)], doorsnede="dwars")
dia("H8_008_1", "spier-skelet", None, s=[("epimysium", 0.08, 0.45), ("perimysium", 0.33, 0.22), ("endomysium", 0.67, 0.4)], m=[(0.0, 0.3, 0.2, 0.08), (0.32, 0.34, 0.21, 0.09), (0.55, 0.25, 0.23, 0.08)], doorsnede="dwars")
dia("H8_009_1", "spier-skelet", "H&E", s=[("perimysium", 0.31, 0.65), ("kern-perifeer", 0.55, 0.37)], doorsnede="dwars", poll=True)
dia("H8_011_1", "spier-skelet", None, s=[("kern-perifeer", 0.2, 0.16), ("skeletspiervezel", 0.55, 0.72)], doorsnede="overlangs")
dia("H8_016_1", "em-sarcomeer", "EM", s=[("z-schijf", 0.11, 0.5), ("a-band", 0.36, 0.45), ("m-streep", 0.5, 0.5), ("i-band", 0.18, 0.6)])
dia("H8_029_1", "spier-skelet", "H&E", s=[("spierspoel", 0.45, 0.5)], doorsnede="dwars")
dia("H8_031_1", "spier-hart", "H&E", s=[("intercalaire-schijf", 0.43, 0.285), ("kern-centraal", 0.18, 0.37)], doorsnede="overlangs", teControleren="Positie van de intercalaire schijf geschat.")
dia("H8_034_2", "spier-hart", "H&E", uit=(0.0, 0.06, 1.0, 1.0), s=[("kern-centraal", 0.4, 0.71), ("hartspiervezel", 0.4, 0.28)], m=[(0.78, 0.115, 0.22, 0.035), (0.1, 0.25, 0.18, 0.035), (0.46, 0.39, 0.28, 0.035), (0.08, 0.655, 0.12, 0.035), (0.18, 0.27, 0.15, 0.09)], doorsnede="dwars")
dia("H8_040_1", "spier-glad", "H&E", s=[("kern-glad", 0.29, 0.73)], doorsnede="overlangs")
dia("H8_043_1", "spier-glad", "H&E", s=[("kern-glad", 0.37, 0.74)], doorsnede="overlangs")
dia("H8_044_1", "spier-glad", "H&E", s=[("glad-spier", 0.2, 0.3), ("rode-bloedcel", 0.45, 0.5), ("lumen", 0.4, 0.45)], orgaan="bloedvat")
dia("H8_046_1", "em-gladde-spier", "EM", s=[("caveolae", 0.55, 0.52), ("mitochondrie", 0.27, 0.1)], m=[(0.29, 0.06, 0.05, 0.05), (0.65, 0.69, 0.05, 0.05), (0.33, 0.95, 0.05, 0.05)])

# ---------------------------------------------------------------- H9
dia("H9_007_2", "neuron", "H&E", s=[("axonheuvel", 0.5, 0.52), ("nucleolus", 0.56, 0.335)], m=[(0.52, 0.31, 0.08, 0.05)])
dia("H9_008_1", "neuron", "Nissl", uit=(0.005, 0.005, 0.98, 0.975), s=[("nissl", 0.38, 0.74), ("nucleolus", 0.74, 0.23), ("gliakern", 0.09, 0.25)], m=[(0.28, 0.08, 0.2, 0.08), (0.67, 0.38, 0.17, 0.04), (0.08, 0.63, 0.14, 0.04), (0.54, 0.72, 0.23, 0.04), (0.9, 0.95, 0.1, 0.05), (0.1, 0.085, 0.2, 0.012)])
dia("H9_015_2", "microglia-cd68", "IHC", s=[("microglia", 0.7, 0.67)])
dia("H9_018_1", "em-ongemyeliniseerd", "EM", uit=(0.27, 0.06, 0.99, 0.99), s=[("axon", 0.43, 0.78), ("schwanncel-kern", 0.7, 0.5), ("mesaxon", 0.28, 0.3)], m=[(0.375, 0.03, 0.04, 0.06), (0.32, 0.3, 0.04, 0.06), (0.24, 0.63, 0.04, 0.06), (0.42, 0.72, 0.04, 0.06), (0.75, 0.84, 0.04, 0.06), (0.89, 0.57, 0.04, 0.06), (0.7, 0.45, 0.04, 0.06), (0.665, 0.23, 0.04, 0.06), (0.65, 0.12, 0.05, 0.07), (0.905, 0.01, 0.07, 0.07)])
dia("H9_020_1", "em-gemyeliniseerd", "EM", uit=(0.0, 0.05, 0.805, 0.95), s=[("myeline", 0.4, 0.28), ("axon", 0.42, 0.52)])
dia("H9_023_1", "ganglion", "Masson", s=[("ganglioncel", 0.16, 0.55), ("satellietcel", 0.27, 0.4)], m=[(0.13, 0.57, 0.06, 0.07), (0.63, 0.77, 0.06, 0.07)])
dia("H9_026_2", "astrocyten-gfap", "IHC", uit=(0.36, 0.01, 0.99, 0.99), s=[("astrocyt", 0.71, 0.28)], m=[(0.97, 0.92, 0.03, 0.08)])
dia("H9_028_3", "zn-witte-stof", "H&E", s=[("oligodendrocyt", 0.47, 0.6), ("astrocyt", 0.12, 0.63)], poll=False, herken=False, teControleren="Op H&E is een oligodendrocyt of astrocyt nooit zeker (les); de aanduiding volgt de dia.")
dia("H9_029_4", "plexus-choroideus", "H&E", s=[("plexuscel", 0.57, 0.5)])
dia("H9_030_1", "ependym", None, uit=(0.495, 0.01, 0.99, 0.985), s=[("ependymcel", 0.65, 0.45), ("centraal-kanaal", 0.76, 0.5)], m=[(0.95, 0.9, 0.04, 0.08)], orgaan="ruggenmerg")
dia("H9_036_1", "zn-cortex", "H&E", s=[("piramidale-cel", 0.345, 0.56), ("gliakern", 0.13, 0.57)], m=[(0.48, 0.36, 0.27, 0.05)])
dia("H9_037_1", "zn-witte-stof", "H&E", s=[("gliakern", 0.3, 0.55)])
dia("H9_038_1", "zn-cortex", "H&E", s=[("piramidale-cel", 0.49, 0.51)], poll=True)
dia("H9_039_1", "zn-cerebellum", "H&E", s=[("witte-stof", 0.73, 0.6), ("granulaire-laag", 0.45, 0.21)], vergroting="laag")
dia("H9_040_1", "zn-cerebellum", None, s=[("purkinje", 0.4, 0.27), ("moleculaire-laag", 0.2, 0.15), ("granulaire-laag", 0.5, 0.42), ("witte-stof", 0.55, 0.73)], m=[(0.62, 0.12, 0.28, 0.045), (0.04, 0.2, 0.37, 0.04), (0.39, 0.4, 0.18, 0.035), (0.47, 0.715, 0.17, 0.035), (0.63, 0.875, 0.17, 0.035), (0.01, 0.95, 0.07, 0.05)])
dia("H9_041_1", "zn-cerebellum", None, s=[("purkinje", 0.45, 0.8), ("moleculaire-laag", 0.3, 0.4), ("granulaire-laag", 0.6, 0.96)], m=[(0.57, 0.31, 0.18, 0.05), (0.43, 0.61, 0.13, 0.05), (0.59, 0.95, 0.12, 0.05), (0.01, 0.93, 0.05, 0.07)])
dia("H9_048_1", "zenuw-overlangs", "H&E", s=[("perineurium", 0.5, 0.1), ("schwanncel-kern", 0.42, 0.47)], doorsnede="overlangs")
dia("H9_048_2", "zenuw-dwars", "H&E", s=[("perineurium", 0.2, 0.55), ("endoneurium", 0.5, 0.5)], doorsnede="dwars")
dia("H9_050_1", "zenuw-dwars", "toluïdineblauw", sub="a", uit=(0.0, 0.07, 0.484, 0.995), s=[("myeline", 0.115, 0.55), ("axon", 0.17, 0.76)], m=[(0.272, 0.31, 0.04, 0.06), (0.145, 0.50, 0.04, 0.06), (0.37, 0.675, 0.04, 0.06), (0.074, 0.78, 0.04, 0.06), (0.2, 0.93, 0.04, 0.06), (0.41, 0.07, 0.04, 0.06), (0.455, 0.94, 0.03, 0.055)], doorsnede="dwars")
dia("H9_050_1", "zenuw-overlangs", "toluïdineblauw", sub="b", uit=(0.516, 0.01, 0.995, 0.99), s=[("ranvier", 0.737, 0.53), ("schmidt-lantermann", 0.66, 0.74), ("axon", 0.73, 0.33)], m=[(0.71, 0.13, 0.04, 0.05), (0.715, 0.31, 0.03, 0.05), (0.935, 0.36, 0.03, 0.05), (0.775, 0.51, 0.04, 0.05), (0.635, 0.71, 0.04, 0.05), (0.715, 0.78, 0.045, 0.05), (0.935, 0.63, 0.045, 0.05), (0.85, 0.9, 0.03, 0.05), (0.97, 0.94, 0.025, 0.055)], doorsnede="overlangs")
dia("H9_051_1", "ganglion", "Masson", s=[("ganglioncel", 0.3, 0.39), ("zenuwvezels", 0.45, 0.55), ("dens-bindweefsel", 0.14, 0.2)], m=[(0.12, 0.11, 0.09, 0.05), (0.71, 0.15, 0.09, 0.05), (0.51, 0.25, 0.09, 0.05), (0.36, 0.59, 0.09, 0.05), (0.34, 0.76, 0.09, 0.05), (0.88, 0.94, 0.07, 0.05)])
dia("H9_052_1", "ganglion", "H&E", s=[("ganglioncel", 0.4, 0.69), ("satellietcel", 0.49, 0.8), ("nucleolus", 0.64, 0.44)])
dia("H9_054_2", "receptor-meissner", "H&E", s=[("meissner", 0.55, 0.45)], m=[(0.27, 0.5, 0.05, 0.09)])
dia("H9_054_3", "receptor-pacini", "H&E", s=[("vater-pacini", 0.27, 0.73)], m=[(0.84, 0.9, 0.15, 0.09)])


# ---------------------------------------------------------------- Werkzitting (geannoteerde preparaten)
def wz(nr, bestand, weefsel, orgaan, kleuring, s, bodem=0.93, sub=""):
    p(f"WZ{nr}{sub}", f"werkzitting preparaat {nr}", weefsel, kleuring, s, [], (0.0, 0.055, 0.975, bodem),
      src=bestand, hoofdstuk=0, orgaan=orgaan, herken=False, preparaat=nr, schoon=True)


wz(1, "WZ02_0", "wz-overzicht", "bloedvat met vet en zenuw", "Masson", [("adipocyt", 0.69, 0.2), ("kern-adipocyt", 0.67, 0.3), ("glad-spier", 0.39, 0.59), ("endotheel", 0.46, 0.745), ("dens-bindweefsel", 0.21, 0.45)])
wz(2, "WZ03_0", "wz-overzicht", "slokdarm", "Masson", [("bruine-vetcel", 0.52, 0.13), ("adipocyt", 0.34, 0.21), ("zenuw", 0.23, 0.14), ("zenuw", 0.035, 0.24), ("plaveiselepitheel", 0.54, 0.89), ("skeletspier", 0.45, 0.55)])
wz(3, "WZ04_0", "bot-groeischijf", "femur en tibia van een embryo", "Masson", [("zone-rust", 0.61, 0.55), ("zone-proliferatie", 0.58, 0.62), ("zone-verkalking", 0.53, 0.69), ("zone-botvorming", 0.47, 0.74)], sub="a")
wz(3, "WZ05_0", "bot-spongieus", "femur en tibia van een embryo", "Masson", [("osteoblast", 0.66, 0.235), ("osteoclast", 0.28, 0.51), ("osteoclast", 0.38, 0.6), ("beenmatrix", 0.535, 0.735), ("osteocyt", 0.16, 0.76), ("osteocyt", 0.32, 0.91)], sub="b")
wz(4, "WZ06_0", "bot-compact", "compact bot", None, [("osteoplast", 0.615, 0.1), ("havers", 0.61, 0.44), ("havers", 0.69, 0.61), ("volkmann", 0.34, 0.24), ("osteocyt", 0.49, 0.83), ("osteon", 0.2, 0.77)])
wz(5, "WZ07_0", "wz-overzicht", "slokdarm", "Masson", [("skeletspier-overlangs", 0.67, 0.3), ("skeletspier-dwars", 0.084, 0.83), ("glad-spier-dwars", 0.34, 0.16), ("glad-spier-overlangs", 0.8, 0.48)])
wz(6, "WZ08_0", "wz-overzicht", "maag", "Masson", [("endotheel", 0.05, 0.25), ("glad-spier", 0.17, 0.38), ("dens-bindweefsel", 0.64, 0.17), ("muceuze-klier", 0.38, 0.84), ("cilindrisch-epitheel", 0.635, 0.85)])
wz(7, "WZ09_0", "wz-overzicht", "trachea", "H&E", [("perichondrium", 0.505, 0.26), ("perichondrium", 0.045, 0.1), ("chondrocyt", 0.31, 0.39), ("chondroplast", 0.106, 0.78), ("cilia", 0.89, 0.57), ("slijmbekercel", 0.83, 0.63), ("hyalien-kraakbeen", 0.22, 0.36)])
wz(8, "WZ10_0", "epitheel-eenlagig-cilindrisch", "dunne darm (jejunum)", "Masson", [("slijmbekercel", 0.26, 0.46), ("slijmbekercel", 0.42, 0.55), ("microvilli", 0.57, 0.57), ("microvilli", 0.67, 0.51), ("cilindrisch-epitheel", 0.65, 0.68)], sub="a")
wz(8, "WZ10_1", "wz-overzicht", "dunne darm (jejunum)", "Masson", [("glad-spier", 0.455, 0.21)], sub="b")
wz(9, "WZ11_0", "wz-overzicht", "perifere zenuw", "Masson", [("zenuw-overlangs-s", 0.52, 0.26), ("zenuw-dwars-s", 0.247, 0.575), ("adipocyt", 0.655, 0.78)], bodem=0.92)
wz(10, "WZ12_0", "wz-overzicht", "blaas", "Masson", [("kern-glad", 0.71, 0.36), ("kern-glad", 0.8, 0.13), ("fibroblast", 0.34, 0.775), ("urotheel", 0.2, 0.8)])
wz(11, "WZ13_0", "wz-overzicht", "hals (trachea)", "Masson", [("kubisch-epitheel", 0.5, 0.22), ("exocriene-klier", 0.795, 0.58), ("cilia", 0.2, 0.77), ("slijmbekercel", 0.33, 0.87), ("pseudomeerlagig-epitheel", 0.22, 0.74)], sub="a")
wz(11, "WZ14_0", "wz-overzicht", "hals", "Masson", [("muceuze-klier", 0.2, 0.3), ("skeletspier", 0.32, 0.33), ("zenuw-dwars-s", 0.535, 0.38), ("perichondrium", 0.456, 0.61), ("hyalien-kraakbeen", 0.42, 0.69), ("plaveiselepitheel", 0.045, 0.13)], sub="b")
wz(12, "WZ15_0", "klier-gemengd", "submandibulaire speekselklier", "H&E", [("acinus-sereus", 0.14, 0.19), ("acinus-sereus", 0.07, 0.48), ("afvoergang", 0.29, 0.37), ("acinus-muceus", 0.575, 0.45), ("acinus-muceus", 0.49, 0.7)], bodem=0.92)
wz(13, "WZ16_0", "wz-overzicht", "accessoire speekselklier", "H&E", [("afvoergang", 0.27, 0.115), ("muceuze-klier", 0.3, 0.22), ("muceuze-klier", 0.375, 0.256), ("endotheel", 0.87, 0.385), ("losmazig-bindweefsel", 0.13, 0.42), ("ganglion-s", 0.24, 0.83)])
wz(14, "WZ17_0", "zn-cerebellum", "cerebellum", "Luxol fast blue / cresylviolet", [("granulaire-laag", 0.29, 0.47), ("moleculaire-laag", 0.14, 0.78), ("witte-stof", 0.5, 0.56), ("purkinje", 0.2, 0.6), ("purkinje", 0.255, 0.68), ("purkinje", 0.37, 0.93)])


# ---------------------------------------------------------------- uitvoeren
def main():
    UIT.mkdir(parents=True, exist_ok=True)
    JSON_UIT.parent.mkdir(parents=True, exist_ok=True)
    uit_lijst = []
    for e in P:
        bron_map = "wz" if e["id"].startswith("WZ") else "dia"
        pad = sorted((BRON / bron_map).glob(e["src"] + ".*"))[0]
        im = Image.open(pad).convert("RGB")
        W, H = im.size
        if e.get("schoon"):
            # SmartZoom-knoppen en miniatuur wegschilderen (geen weefsel)
            d = ImageDraw.Draw(im)
            for (x0, y0, x1, y1) in [(0, 0.82, 0.15, 1), (0.84, 0.78, 1, 1), (0.975, 0, 1, 0.26)]:
                d.rectangle((int(x0 * W), int(y0 * H), int(x1 * W), int(y1 * H)), fill=(232, 230, 230))
        x0, y0, x1, y1 = e["uit"] or (0, 0, 1, 1)
        im = im.crop((round(x0 * W), round(y0 * H), round(x1 * W), round(y1 * H)))
        if max(im.size) > 1200:
            im.thumbnail((1200, 1200))
        if max(im.size) < 360:
            f = 480 / max(im.size)
            im = im.resize((round(im.width * f), round(im.height * f)), Image.LANCZOS)
        bestand = e["id"] + ".jpg"
        im.save(UIT / bestand, quality=84, optimize=True)

        bw, bh = x1 - x0, y1 - y0
        r = lambda v: round(min(1, max(0, v)), 4)
        structuren = [{"id": sid, "x": r((x - x0) / bw), "y": r((y - y0) / bh)} for sid, x, y in e["s"] if x0 <= x <= x1 and y0 <= y <= y1]
        if len(structuren) != len(e["s"]):
            print("LET OP: structuur buiten de uitsnede in", e["id"], file=sys.stderr)
        maskers = []
        for mx, my, mw, mh in e["m"]:
            a, b = max(mx, x0), max(my, y0)
            c, d_ = min(mx + mw, x1), min(my + mh, y1)
            if c > a and d_ > b:
                maskers.append({"x": r((a - x0) / bw), "y": r((b - y0) / bh), "w": r((c - a) / bw), "h": r((d_ - b) / bh)})
        item = {"id": e["id"], "bestand": bestand, "b": im.width, "h": im.height, "bron": e["bron"], "hoofdstuk": e["hoofdstuk"], "weefsel": e["weefsel"]}
        for k in ("orgaan", "doorsnede", "vergroting", "preparaat", "poll", "examenfoto", "teControleren"):
            if e.get(k):
                item[k] = e[k]
        if e["kleuring"]:
            item["kleuring"] = e["kleuring"]
        if e.get("herken") is False:
            item["herken"] = False
        item["structuren"] = structuren
        if maskers:
            item["maskers"] = maskers
        item["labelsGeschat"] = True
        uit_lijst.append(item)
    if "--alleen-beelden" not in sys.argv:
        JSON_UIT.write_text(json.dumps(uit_lijst, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(len(uit_lijst), "preparaten")


main()
