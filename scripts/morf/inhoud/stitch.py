from PIL import Image, ImageChops, ImageStat
import sys
SRC=r'C:/Users/Hussam Maiasa/Desktop/geneeskunde/tandheelkunde/Morfologie der tanden/Algemeen/Toledo/Tandmorfologie-proefexamen_10-12-2026-bis_uit_viewer/'
def stitch(f1,f2,x0,x1,y1top,y2bot):
    a=Image.open(SRC+f1).convert('RGB'); b=Image.open(SRC+f2).convert('RGB')
    A=a.crop((x0,y1top,x1,a.size[1])); B=b.crop((x0,0,x1,y2bot))
    H=A.size[1]; best=None
    for k in range(3,min(H,B.size[1])-1):
        d=ImageStat.Stat(ImageChops.difference(A.crop((0,H-k,x1-x0,H)).convert('L'),B.crop((0,0,x1-x0,k)).convert('L'))).mean[0]
        if best is None or d<best[0]: best=(d,k)
    k=best[1] if best[0]<6 else 0
    c=Image.new('RGB',(x1-x0,H+B.size[1]-k)); c.paste(A,(0,0)); c.paste(B.crop((0,k,x1-x0,B.size[1])),(0,H))
    return c,best
if __name__=='__main__':
    f1,f2,x0,x1,y1,y2,out=sys.argv[1:8]
    c,b=stitch(f1,f2,int(x0),int(x1),int(y1),int(y2)); print(b,c.size)
    c.save(out)
