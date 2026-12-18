"""Bouwt src/vakken/morfologie/inhoud/tekeningen.json voor de tekentrainer (TOL_11 … TOL_47).

Kaders: uit de getekende kaderlijnen (tol_lijnen.py / tol_kaders.py), relatief 0-1.
Grens: hoogte van de stippellijn kroon-wortel. Punten: relatief t.o.v. de hele afbeelding; paarse stippen
van de prof (tol_stippen.py) waar ze er zijn, anders afgelezen op een uitvergroting met raster (zoom.py).
Gebruik: python -I bouw_tekeningen.py [scratchmap]  -> controlebeelden met rode bolletjes in de scratchmap.
"""
import json
import os
import sys

from PIL import Image, ImageDraw

HIER = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.normpath(os.path.join(HIER, "..", ".."))
FIG = os.path.join(SITE, "public", "figs-morf", "fig")
UIT = os.path.join(SITE, "src", "vakken", "morfologie", "inhoud", "tekeningen.json")

PROF = "tekening prof (TOL_{n}.jpg)"


def K(a, x0, x1, y0, y1):
    return dict(aanzicht=a, x=round(x0, 4), y=round(y0, 4), w=round(x1 - x0, 4), h=round(y1 - y0, 4))


def P(id_, label, a, x, y, bron, straal=None):
    d = dict(id=id_, label=label, aanzicht=a, x=x, y=y)
    if straal:
        d["straal"] = straal
    d["bron"] = bron
    return d


CM = "label 'cm' op de tekening (= mesiaal contactpunt)"
CD = "label 'cd' op de tekening (= distaal contactpunt)"
CV = "label 'cv' op de tekening (= grootste contour vestibulair)"
CL = "label 'cl' op de tekening (= grootste contour linguaal/palatinaal)"
CP = "label 'cp' op de tekening (= grootste contour palatinaal)"

T = {}

T[11] = dict(
    kaders=[K("V", .0668, .1839, .2023, .9668), K("L", .3132, .4296, .2023, .9668), K("M", .5979, .6943, .2023, .9668),
            K("O", .8657, .9829, .3715, .5950)],
    grens=[("V", .6285), ("L", .6285), ("M", .6285)],
    punten=[("cm", "mesiaal contactpunt", "V", .183, .920, CM), ("cd", "distaal contactpunt", "V", .066, .880, CD),
            ("cv", "grootste contour vestibulair", "M", .599, .675, CV), ("cl", "grootste contour palatinaal", "M", .692, .695, CL),
            ("cingulum", "cingulum", "L", .371, .705, "tekening: boog van het cingulum boven de linguale fossa (L-aanzicht)"),
            ("snijrand", "snijrand", "M", .645, .962, "tekening: incisale punt in het M-aanzicht"),
            ("apex", "wortelapex", "V", .121, .205, "paarse stip op de tekening")])

T[12] = dict(
    kaders=[K("V", .0789, .1668, .2083, .9618), K("L", .3282, .4161, .2083, .9618), K("M", .6071, .6900, .2083, .9618),
            K("O", .8800, .9680, .3800, .5850)],
    grens=[("V", .6606), ("L", .6606), ("M", .6693)],
    punten=[("cm", "mesiaal contactpunt", "V", .168, .908, CM), ("cd", "distaal contactpunt", "V", .079, .887, CD),
            ("cv", "grootste contour vestibulair", "M", .608, .730, CV), ("cl", "grootste contour palatinaal", "M", .691, .721, CL),
            ("linguale-put", "linguale put", "L", .372, .765, "tekening: put waar de groeven boven het cingulum samenkomen (L-aanzicht)"),
            ("snijrand", "snijrand", "M", .646, .958, "paarse stip op de tekening"),
            ("apex", "wortelapex", "V", .110, .213, "paarse stip op de tekening")])

T[13] = dict(
    kaders=[K("V", .0761, .1739, .1576, .8261), K("L", .3182, .4161, .1576, .8261), K("M", .5893, .6936, .1576, .8261),
            K("O", .8450, .9440, .4480, .6480)],
    grens=[("V", .5652), ("L", .5652), ("M", .5652)],
    punten=[("cm", "mesiaal contactpunt", "V", .175, .771, CM), ("cd", "distaal contactpunt", "V", .075, .734, CD),
            ("cuspidetop", "cuspidetop", "V", .129, .826, "paarse stip op de tekening"),
            ("cv", "grootste contour vestibulair", "M", .590, .625, CV), ("cl", "grootste contour palatinaal", "M", .694, .619, CP),
            ("cingulum", "cingulum", "O", .896, .646, "label 'cingulum centraal' op de tekening (O-aanzicht)")])

T[14] = dict(
    kaders=[K("V", .0796, .1761, .2000, .8852), K("L", .3339, .4304, .2000, .8852), K("M", .6186, .7443, .2000, .8852),
            K("O", .8771, .9832, .4697, .7574)],
    grens=[("V", .6139), ("L", .6139), ("M", .6139)],
    punten=[("cm", "mesiaal contactpunt", "V", .176, .822, CM), ("cd", "distaal contactpunt", "V", .079, .805, CD),
            ("cuspidetop", "vestibulaire cuspidetop", "V", .127, .884, "stip op de tekening"),
            ("cv", "grootste contour vestibulair", "M", .619, .680, CV), ("cl", "grootste contour palatinaal", "M", .744, .740, CP),
            ("mes-marg-groeve", "mesiale marginale groeve", "M", .680, .815, "tekening: groen streepje door de mesiale marginale kam (M-aanzicht)"),
            ("mes-concaviteit", "mesiale concaviteit", "M", .684, .600, "label 'concaviteit' op de tekening (M-aanzicht, kroonhals)", .03)])

T[15] = dict(
    kaders=[K("V", .0754, .1596, .1983, .8757), K("L", .3146, .3982, .1983, .8757), K("M", .5814, .6975, .1983, .8757),
            K("O", .8420, .9350, .5150, .7948)],
    grens=[("V", .6348), ("L", .6348), ("M", .6348)],
    punten=[("cm", "mesiaal contactpunt", "V", .160, .811, CM), ("cd", "distaal contactpunt", "V", .075, .797, CD),
            ("cuspidetop", "vestibulaire cuspidetop", "V", .119, .871, "paarse stip op de tekening"),
            ("cv", "grootste contour vestibulair", "M", .582, .703, CV), ("cl", "grootste contour palatinaal", "M", .696, .750, CL),
            ("p-cuspide", "palatinale cuspidetop", "M", .668, .865, "paarse stip op de tekening (M-aanzicht)"),
            ("transv-kam", "transversale kam", "O", .893, .650, "label 'transversale kam' op de tekening (oranje, O-aanzicht)", .03)])

T[16] = dict(
    kaders=[K("V", .0768, .2111, .3446, .8446), K("L", .3196, .4536, .3446, .8446), K("M", .5907, .7400, .3446, .8446),
            K("O", .8460, .9810, .4720, .7420)],
    grens=[("V", .6603), ("L", .6603), ("M", .6603)],
    punten=[("cm", "mesiaal contactpunt", "V", .211, .808, CM), ("cd", "distaal contactpunt", "V", .078, .787, CD),
            ("cv", "grootste contour vestibulair", "M", .592, .712, CV), ("cl", "grootste contour palatinaal", "M", .740, .765, CP),
            ("carabelli", "knobbel van Carabelli", "L", .345, .795, "tekening + notitie 'knobbel v. Carabelli' (L-aanzicht, mesiopalatinaal)", .03),
            ("schuine-kam", "schuine kam", "O", .907, .655, "notitie 'schuine kam'; oranje kam van MP naar DV (O-aanzicht)", .035),
            ("centrale-fossa", "centrale fossa", "O", .920, .595, "tekening: kruising van de groene groeven mesiaal van de schuine kam")])

T[17] = dict(
    kaders=[K("V", .0761, .2018, .3277, .8667), K("L", .3168, .4421, .3277, .8667), K("M", .5857, .7325, .3277, .8667),
            K("O", .8660, .9910, .4660, .7520)],
    grens=[("V", .6785), ("L", .6785), ("M", .6785)],
    punten=[("cm", "mesiaal contactpunt", "V", .203, .818, CM), ("cd", "distaal contactpunt", "V", .077, .808, CD),
            ("cv", "grootste contour vestibulair", "M", .588, .726, CV), ("cl", "grootste contour palatinaal", "M", .733, .765, CP),
            ("schuine-kam", "schuine kam", "O", .918, .660, "tekening: rode kam van MP naar DV (O-aanzicht)", .035),
            ("centrale-fossa", "centrale fossa", "O", .934, .592, "rode stip op de tekening (O-aanzicht)")])

T[41] = dict(
    kaders=[K("V", .0721, .1421, .0617, .7750), K("L", .3175, .3868, .0617, .7750), K("M", .5914, .6664, .0617, .7750),
            K("O", .8470, .9240, .2400, .4180)],
    grens=[("V", .3203), ("L", .3203), ("M", .3203)],
    punten=[("cm", "mesiaal contactpunt", "V", .142, .089, CM), ("cd", "distaal contactpunt", "V", .072, .089, CD),
            ("cv", "grootste contour vestibulair", "M", .590, .278, CV), ("cl", "grootste contour linguaal", "M", .668, .282, CL),
            ("snijrand", "snijrand", "M", .635, .066, "paarse stip op de tekening"),
            ("cingulum", "cingulum", "L", .352, .245, "tekening: boogje van het cingulum (L-aanzicht)"),
            ("apex", "wortelapex", "L", .362, .768, "paarse stip op de tekening")])

T[42] = dict(
    kaders=[K("V", .0757, .1500, .1969, .8500), K("L", .3193, .3932, .1969, .8500), K("M", .5914, .6707, .1969, .8500),
            K("O", .8120, .8910, .3500, .5150)],
    grens=[("V", .4320), ("L", .4320), ("M", .4320)],
    punten=[("cm", "mesiaal contactpunt", "V", .149, .224, CM), ("cd", "distaal contactpunt", "V", .076, .236, CD),
            ("cv", "grootste contour vestibulair", "M", .591, .401, CV), ("cl", "grootste contour linguaal", "M", .671, .399, CL),
            ("snijrand", "snijrand", "M", .638, .195, "paarse stip op de tekening"),
            ("cingulum", "cingulum", "L", .348, .355, "notitie 'cingulum iets meer naar distaal' + boogje (L-aanzicht)")])

T[43] = dict(
    kaders=[K("V", .0782, .1671, .1807, .9433), K("L", .3254, .4150, .1807, .9433), K("M", .6018, .7039, .1807, .9433),
            K("O", .8210, .9240, .3850, .5850)],
    grens=[("V", .4931), ("L", .4931), ("M", .4931)],
    punten=[("cm", "mesiaal contactpunt", "V", .167, .213, CM), ("cd", "distaal contactpunt", "V", .078, .252, CD),
            ("cuspidetop", "cuspidetop", "V", .126, .183, "paarse stip op de tekening"),
            ("cv", "grootste contour vestibulair", "M", .604, .459, CV), ("cl", "grootste contour linguaal", "M", .705, .456, CL),
            ("cingulum", "cingulum", "L", .371, .445, "tekening: onderrand van de linguale fossa = cingulum (L-aanzicht)")])

T[44] = dict(
    kaders=[K("V", .0757, .1754, .2604, .9449), K("L", .3189, .4175, .2604, .9449), K("M", .5900, .6993, .2604, .9449),
            K("O", .8079, .9070, .4240, .6761)],
    grens=[("V", .5150), ("L", .5150), ("M", .5150)],
    punten=[("cm", "mesiaal contactpunt", "V", .175, .330, CM), ("cd", "distaal contactpunt", "V", .076, .304, CD),
            ("cuspidetop", "vestibulaire cuspidetop", "V", .128, .258, "paarse stip op de tekening"),
            ("cv", "grootste contour vestibulair", "M", .590, .425, CV), ("cl", "grootste contour linguaal", "M", .700, .390, CL),
            ("l-cuspide", "linguale (niet-functionele) cuspide", "M", .689, .345, "notitie 'niet functionele cuspide' met pijl (M-aanzicht)"),
            ("transv-kam", "transversale kam", "O", .857, .550, "label 'transversale kam' op de tekening (oranje, O-aanzicht)", .03)])

T[45] = dict(
    kaders=[K("V", .0746, .1636, .2070, .9304), K("L", .3118, .4011, .2070, .9304), K("M", .5771, .6904, .2070, .9304),
            K("O", .8425, .9414, .3800, .6700)],
    grens=[("V", .4725), ("L", .4725), ("M", .4725)],
    punten=[("cm", "mesiaal contactpunt", "V", .165, .255, CM), ("cd", "distaal contactpunt", "V", .075, .270, CD),
            ("cuspidetop", "vestibulaire cuspidetop", "V", .125, .203, "paarse stip op de tekening"),
            ("cv", "grootste contour vestibulair", "M", .578, .400, CV), ("cl", "grootste contour linguaal", "M", .690, .340, CL),
            ("linguale-groeve", "linguale groeve (tussen ML en DL)", "L", .366, .280, "tekening: groeve tussen de twee linguale knobbels (L-aanzicht)"),
            ("centrale-put", "centrale put (Y-groeve)", "O", .888, .525, "tekening: Y-vormig groene groevenpatroon (O-aanzicht)")])

T[46] = dict(
    kaders=[K("V", .0954, .2382, .3724, .7040), K("L", .3304, .4732, .3724, .7040), K("M", .5932, .7218, .3724, .7040),
            K("O", .7890, .9340, .4530, .6100)],
    grens=[("V", .4957), ("L", .4957), ("M", .4957)],
    punten=[("cm", "mesiaal contactpunt", "V", .239, .394, CM), ("cd", "distaal contactpunt", "V", .097, .401, CD),
            ("cv", "grootste contour vestibulair", "M", .594, .469, CV), ("cl", "grootste contour linguaal", "M", .722, .431, CL),
            ("v-put", "vestibulaire put", "V", .176, .430, "notitie 'V put of fossa'; eind van de MV-groeve (V-aanzicht)"),
            ("centrale-fossa", "centrale fossa", "O", .861, .543, "tekening: kruising van de W-vormige groeven (O-aanzicht)")])

T[47] = dict(
    kaders=[K("V", .1118, .2425, .2899, .7535), K("L", .3386, .4704, .2899, .7535), K("M", .5939, .7150, .2899, .7535),
            K("O", .8060, .9360, .4050, .6200)],
    grens=[("V", .4534), ("L", .4534), ("M", .4534)],
    punten=[("cm", "mesiaal contactpunt", "V", .244, .314, CM), ("cd", "distaal contactpunt", "V", .112, .328, CD),
            ("cv", "grootste contour vestibulair", "M", .595, .410, CV), ("cl", "grootste contour linguaal", "M", .715, .363, CL),
            ("v-put", "vestibulaire put", "V", .180, .370, "tekening: eind van de V-groeve (V-aanzicht)"),
            ("centrale-fossa", "centrale fossa", "O", .869, .515, "tekening: kruising van de +-vormige groeven (O-aanzicht)")])


def main():
    scratch = sys.argv[1] if len(sys.argv) > 1 else None
    uit = []
    for n, d in T.items():
        best = f"TOL_{n}.jpg"
        im = Image.open(os.path.join(FIG, best))
        w, h = im.size
        bron = PROF.format(n=n)
        rec = dict(tand=f"t{n}", bestand=best, breedte=w, hoogte=h, kaders=d["kaders"],
                   grens=[dict(aanzicht=a, y=y) for a, y in d["grens"]],
                   punten=[P(p[0], p[1], p[2], p[3], p[4], f"{bron}: {p[5]}", p[6] if len(p) > 6 else None)
                           for p in d["punten"]])
        uit.append(rec)
        if scratch:
            os.makedirs(scratch, exist_ok=True)
            c = im.convert("RGB").copy()
            dr = ImageDraw.Draw(c)
            for k in rec["kaders"]:
                dr.rectangle((k["x"] * w, k["y"] * h, (k["x"] + k["w"]) * w, (k["y"] + k["h"]) * h), outline=(0, 200, 0), width=3)
                for g in rec["grens"]:
                    if g["aanzicht"] == k["aanzicht"]:
                        dr.line((k["x"] * w, g["y"] * h, (k["x"] + k["w"]) * w, g["y"] * h), fill=(255, 140, 0), width=3)
            for p in rec["punten"]:
                r = 7
                dr.ellipse((p["x"] * w - r, p["y"] * h - r, p["x"] * w + r, p["y"] * h + r), fill=(255, 0, 0))
                dr.text((p["x"] * w + 9, p["y"] * h - 6), p["id"], fill=(200, 0, 0))
            c.save(os.path.join(scratch, f"tek_{n}.png"))
    with open(UIT, "w", encoding="utf-8") as f:
        json.dump(uit, f, ensure_ascii=False, indent=1)
    print("tekeningen:", len(uit))


if __name__ == "__main__":
    main()
