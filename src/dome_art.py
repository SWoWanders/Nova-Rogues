"""Vesperhold (Dome City) story art: cuts the painted sheets into tiles and props, sizes the two story pictures, crops two faces.
dome_art.py <folder with the painted originals> <game folder>
Originals: dome.png (the sealed dome), hall.png (Lamplight Hall), tiles.png and things.png (8 pieces each on flat green)."""
import sys,os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
R,G=sys.argv[1:3];O=f'{G}/art/story';F=f'{G}/sprites/folk'
def key(im):   # flat green to transparent
    a=np.asarray(im.convert('RGB')).astype(np.float32);r,g,b=a[...,0],a[...,1],a[...,2]
    m=np.clip((g-np.maximum(r,b))/248,0,1);near=nd.binary_dilation(m>.8,iterations=5);m=np.where(near|(m>.35),m,0)
    al=1-m;c=(a-m[...,None]*np.array([0,250,0],np.float32))/np.maximum(al,.02)[...,None];al=np.clip((al-.06)/.9,0,1)
    return Image.fromarray(np.dstack([np.clip(c,0,255),al*255]).astype(np.uint8),'RGBA')
def trim(im,t=40):
    a=np.asarray(im)[...,3]>t;y=np.flatnonzero(a.any(1));x=np.flatnonzero(a.any(0));return im.crop((x[0],y[0],x[-1]+1,y[-1]+1))
def put(im,p,h=None,w=None,q=84):
    if h:im=im.resize((round(im.width*h/im.height),h),Image.LANCZOS)
    if w:im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    im.save(p,quality=q,method=6);print(os.path.basename(p),im.size,os.path.getsize(p));return im
def shapes(im,n,rowh,d=9):   # the n biggest separate things, row by row
    A=np.asarray(im);L,N=nd.label(nd.binary_dilation(A[...,3]>40,iterations=d));bx=nd.find_objects(L);sz=nd.sum_labels(np.ones(L.shape),L,range(1,N+1));o=[]
    for i in np.argsort(sz)[-n:]:c=A.copy();c[...,3]=np.where(L==i+1,c[...,3],0);o.append((bx[i],trim(Image.fromarray(c))))
    o.sort(key=lambda t:(int((t[0][0].start+t[0][0].stop)/2//rowh),t[0][1].start));return [q[1] for q in o]
def square(im,s=128):   # a floor tile: cut a little inside its painted border so tiles meet without seams
    w,h=im.size;k=.035;return im.crop((round(w*k),round(h*k),round(w*(1-k)),round(h*(1-k)))).convert('RGB').resize((s,s),Image.LANCZOS)
for s in('dome','hall'):put(Image.open(f'{R}/{s}.png').convert('RGB'),f'{O}/vesperhold_{s}.webp',w=900,q=80)
T=shapes(key(Image.open(f'{R}/tiles.png')),8,672)
for im,n in zip(T[:4],('floor','wall','water','hatch')):put(square(im) if n!='wall' else im,f'{O}/v_{n}.webp',**({} if n!='wall' else {'h':140}))
for im,(n,h) in zip(T[4:],[('vent',128),('panel',150),('sluice',160),('lantern',120)]):put(im if n!='vent' else square(im.crop((0,im.height-im.width,im.width,im.height))),f'{O}/v_{n}.webp',h=None if n=='vent' else h)
for im,(n,h) in zip(shapes(key(Image.open(f'{R}/things.png')),8,672),[('drone',120),('drone_ok',120),('satchel',96),('valve',96),('chalk',110),('junk',170),('boss',190),('cell',96)]):put(im,f'{O}/v_{n}.webp',h=h)
def face(src,cx,cy,s,out,keyed=False):   # a keyed face goes on the dark of the tunnels
    im=Image.open(f'{R}/{src}.png').crop((cx-s//2,cy-s//2,cx+s//2,cy+s//2))
    if keyed:bg=Image.new('RGBA',im.size,(46,36,64,255));bg.alpha_composite(key(im));im=bg
    put(im.convert('RGB'),f'{F}/face_{out}.webp',w=184)
face('hall',522,330,200,'lamplight_organiser_kind')
face('things',1108,690,140,'drain_boss_wry',True)
