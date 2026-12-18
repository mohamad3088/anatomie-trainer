import sys, shutil, os
sys.path.insert(0, os.path.dirname(__file__))
from stitch import stitch, SRC
from PIL import Image, ImageDraw
import pymupdf
OUT=r'C:/Users/Hussam Maiasa/Desktop/geneeskunde/anatomie-trainer-morf/public/figs-morf/'
P=OUT+'proef/'; L=OUT+'leeftijd/'
os.makedirs(P,exist_ok=True); os.makedirs(L,exist_ok=True)
for f in sorted(os.listdir(SRC)):
    shutil.copy(SRC+f, P+f)
def op(f): return Image.open(SRC+f).convert('RGB')
def save(im,name,black=()):
    d=ImageDraw.Draw(im)
    for b in black: d.rectangle(b,fill='black')
    im=im.resize((im.size[0]*2,im.size[1]*2),Image.LANCZOS)
    im.save(P+name); print(name,im.size)
save(op('03.png').crop((117,2,298,262)),'d03.png')
save(stitch('03.png','04.png',118,338,368,97)[0],'d04.png')
save(stitch('04.png','05.png',117,469,352,122)[0],'d05.png')
save(op('06.png').crop((118,300,470,472)),'d07.png')
save(op('08.png').crop((118,95,470,226)),'d09.png')
save(stitch('08.png','09.png',128,345,428,48)[0],'d10.png')
save(op('10.png').crop((128,298,356,401)),'d12.png')
save(op('12.png').crop((124,145,353,247)),'d14.png')
save(op('13.png').crop((115,135,470,400)),'d15.png',[(203,141,355,265)])
save(stitch('14.png','15.png',115,312,482,255)[0],'d17.png')
save(stitch('15.png','16.png',118,337,372,88)[0],'d18.png')
save(op('17.png').crop((118,198,470,440)),'d20.png',[(0,137,217,242)])
save(op('19.png').crop((175,33,465,292)),'d22.png',[(0,155,193,259)])
save(stitch('20.png','21.png',130,300,440,90)[0],'d24.png')
save(stitch('27.png','28.png',115,470,305,82)[0],'d43.png',[(152,0,355,95)])
pdf=r'C:/Users/Hussam Maiasa/Desktop/geneeskunde/tandheelkunde/Morfologie der tanden/H6 Melk- en wisselgebit/Toledo/MELK-EN WISSELGEBIT.pdf'
d=pymupdf.open(pdf)
import io
def render(p,z):
    pix=d[p-1].get_pixmap(matrix=pymupdf.Matrix(z,z)); return Image.open(io.BytesIO(pix.tobytes('png'))).convert('RGB')
im=render(23,4.5).crop((382,281,968,945)); im.save(L+'h6_d23.jpg',quality=85); print('d23',im.size)
im=render(83,3).crop((432,574,1719,1440)); im.save(L+'h6_d83.jpg',quality=85); print('d83',im.size)
