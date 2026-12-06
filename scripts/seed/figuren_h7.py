import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from figpatch import voeg_toe
voeg_toe("H7", [
 ("fig-h7-obliquus-externus", "f7_4.jpg", "M. obliquus externus en zijn aponeurose", "H7 Gray's fig. 4.27", [
  ("begrip-linea-alba", .49, .38), ("m-obliquus-externus", .65, .38), ("begrip-aponeurose", .58, .49), ("lig-inguinale", .65, .64)],
  [(.02,.09,.21,.03),(.72,.13,.17,.06),(.16,.36,.10,.03),(.72,.36,.17,.03),(.73,.47,.27,.03),(.0,.58,.23,.03),(.75,.63,.15,.03)]),
 ("fig-h7-rectus", "f7_3.jpg", "M. rectus abdominis en m. pyramidalis", "H7 Gray's fig. 4.32", [
  ("m-obliquus-externus", .35, .31), ("m-rectus-abdominis", .44, .35), ("weefsel-rectusschede", .54, .37), ("m-obliquus-internus", .64, .40),
  ("begrip-linea-arcuata-buik", .54, .55), ("weefsel-fascia-transversalis", .52, .60), ("begrip-linea-alba", .48, .66), ("m-pyramidalis", .46, .72)],
  [(.01,.27,.21,.03),(.0,.36,.21,.03),(.02,.44,.20,.03),(.75,.35,.25,.03),(.76,.44,.13,.03),(.77,.54,.10,.03),(.78,.60,.13,.03),(.79,.68,.09,.03),(.03,.70,.16,.03)])])
