# art.py : game-ready WebP art + meta from the cut sprites -> /tmp/w/gart/
import numpy as np,json,os
from PIL import Image
C='/tmp/w/cut/';R='/tmp/w/raw/';O='/tmp/w/gart/';os.makedirs(O,exist_ok=True);meta={}
def save(im,n,q=82,ow=None):
    im.save(O+n+'.webp',quality=q,method=6,alpha_quality=90);meta[n]=[im.width,im.height,ow or im.width]
def spr(src,n,maxw):
    im=Image.open(src).convert('RGBA')
    ow=im.width
    if im.width>maxw: im=im.resize((maxw,round(im.height*maxw/im.width)),Image.LANCZOS)
    save(im,n,80,ow)
A=['exchange','parts','bank','tavern','hotel','tithe'];B=['warehouse','warehouseB','outfitter','food','clinic','school']
for i,k in enumerate(A): spr(f'{C}d_bldA_{i:02d}.png',k,660)
for i,k in enumerate(B): spr(f'{C}d_bldB_{i:02d}.png',k,660)
for i in range(8): spr(f'{C}d_homes_{i:02d}.png',f'home{i}',420)
P=['cactus','barrel','palm','bush','rocks','boulder','crates','containers','drums','stallA','stallB','lamp','rover','bench','pump','scrap','wall','sacks']
for i,k in enumerate(P): spr(f'{C}d_props_{i:02d}.png',k,190)
spr(C+'d_pad_00.png','pad',900); spr(C+'lark_00.png','lark',330)
b=Image.open(C+'d_bridge_00.png'); w,h=b.size; t=b.crop((0,0,w,int(h*.36))); u=b.crop((0,int(h*.64),w,h))
j=Image.new('RGBA',(w,t.height+u.height)); j.paste(t,(0,0)); j.paste(u,(0,t.height)); j=j.resize((330,round(j.height*330/w)),Image.LANCZOS); save(j,'bridge')
def tile(src,n,size,q=74,band=.12):
    a=np.array(Image.open(src).convert('RGB').resize((size,size),Image.LANCZOS)).astype(np.float32); k=int(size*band)
    for ax in (0,1):
        a=np.moveaxis(a,ax,0); s=a.shape[0]; w=np.linspace(0,1,k)[:,None,None]; w=w*w*(3-2*w)
        out=a[:s-k].copy(); out[:k]=a[:k]*w+a[s-k:]*(1-w); a=np.moveaxis(out,0,ax)
    save(Image.fromarray(a.clip(0,255).astype(np.uint8)),n,q)
tile(R+'ground_desert.png','ground',1000); tile(R+'road.png','asphalt',620,70); tile(R+'water_desert.png','water',560)
if os.path.exists(R+'pavers.png'): tile(R+'pavers.png','pavers',620)
if os.path.exists(R+'tarmac.png'): tile(R+'tarmac.png','tarmac',700)
for s,n in (('nebula1','nebula'),('sky_desert','sky'),('sky_brass','skybrass')):
    if os.path.exists(R+s+'.png'):
        im=Image.open(R+s+'.png').convert('RGB'); im=im.resize((1600,900),Image.LANCZOS); save(im,n,76)
for i,k in ((0,'globe_hollow'),(1,'globe_brass')):
    if os.path.exists(f'{C}planets_{i:02d}.png'): spr(f'{C}planets_{i:02d}.png',k,420)
json.dump(meta,open(O+'art_meta.json','w')); print(len(meta),sum(os.path.getsize(O+f) for f in os.listdir(O))//1024,'KB')
