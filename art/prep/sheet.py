import sys
from PIL import Image
out,cols,cw,ch=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]);fs=sys.argv[5:]
W=Image.new('RGB',(cols*cw,-(-len(fs)//cols)*ch),'#7d8b7f')
for i,f in enumerate(fs):
    m=Image.open(f).convert('RGBA');m.thumbnail((cw-8,ch-8));W.paste(m,((i%cols)*cw+4,(i//cols)*ch+4),m)
W.save(out,quality=88)
