"""Vesper City story art: cuts the painted sheets into sprites, recolours the two Vesper people, crops their faces.
dark_art.py <folder with the painted originals> <game folder> <model sheet folder>"""
import sys,os,json
import numpy as np
from PIL import Image
from scipy import ndimage as nd
R,G,D=sys.argv[1:4];O=f'{G}/art/story';F=f'{G}/sprites/folk';HERE=os.path.dirname(os.path.abspath(__file__))
def key(im):   # the sheet's own transparency if it has any, otherwise flat green to transparent
    if im.mode=='RGBA' and np.asarray(im)[...,3].min()<20:
        a=np.asarray(im).astype(np.float32);a[...,3]=np.clip((a[...,3]-90)/140,0,1)*255;return Image.fromarray(a.astype(np.uint8),'RGBA')
    a=np.asarray(im.convert('RGB')).astype(np.float32);r,g,b=a[...,0],a[...,1],a[...,2];m=np.clip((g-np.maximum(r,b))/248,0,1);near=nd.binary_dilation(m>.8,iterations=5)
    m=np.where(near|(m>.35),m,0);al=1-m;c=(a-m[...,None]*np.array([0,250,0],np.float32))/np.maximum(al,.02)[...,None];al=np.clip((al-.06)/.9,0,1)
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
for s in('lit','projector','dark'):put(Image.open(f'{R}/{s}.png').convert('RGB'),f'{O}/vesper_{s}.webp',w=900,q=80)
AM=json.load(open(f'{G}/art/neon/art_meta.json'))
def town(im,n,**k):b=put(im,f'{G}/art/neon/{n}.webp',**k);AM[n]=[b.width,b.height,b.width]
for im,(n,h) in zip(shapes(key(Image.open(f'{R}/things.png')),8,672),[('arcade',330),('telescope',240),('moonboard',290),('blanket',170),('lanterns',300),('moonflower',190),('cocoa',250),('snooze',210)]):town(im,n,h=h)
for im,(n,h) in zip(shapes(key(Image.open(f'{R}/tiles.png')),8,672),[('floor',128),('wall',144),('desk',140),('cabinet',190),('shut',160),('open',160),('switch',110),('lamp',200)]):put(im,f'{O}/o_{n}.webp',h=h)
town(trim(key(Image.open(f'{R}/planetarium.png'))),'planetarium',w=660);json.dump(AM,open(f'{G}/art/neon/art_meta.json','w'))
def tint(im,L):   # each rule: hue from, hue to, least and most saturation, least brightness -> new hue, saturation (x or fixed), brightness x
    a=im.convert('RGBA');h0=np.asarray(a.convert('RGB').convert('HSV')).astype(np.float32);h=h0.copy();H=h0[...,0]*360/255
    for lo,hi,s0,s1,v0,hue,sat,val in L:
        m=((H>=lo)&(H<=hi) if lo<hi else (H>=lo)|(H<=hi))&(h0[...,1]>=s0)&(h0[...,1]<=s1)&(h0[...,2]>=v0)
        h[...,0]=np.where(m,hue*255/360,h[...,0]);h[...,1]=np.where(m,h0[...,1]*sat if sat<5 else sat,h[...,1]);h[...,2]=np.where(m,h0[...,2]*val,h[...,2])
    o=np.asarray(Image.fromarray(h.clip(0,255).astype(np.uint8),'HSV').convert('RGB'));return Image.fromarray(np.dstack([o,np.asarray(a)[...,3]]),'RGBA')
# the wealthy citizen in a plum coat and gold tunic is the Astronomer, the office clerk in a teal suit is the Arcade Keeper
SH={'astronomer':('neon_townsperson_a',[(205,259,90,255,18,290,.8,1.35),(300,345,110,255,40,42,.95,1.45)]),'arcade_keeper':('neon_townsperson_b',[(296,349,60,255,26,176,1.15,1.5)])}
M=json.load(open(f'{F}/folk_meta.json'))
for n,(s,p) in SH.items():
    for k in('walk','idle'):tint(Image.open(f'{F}/{s}_{k}.webp'),p).save(f'{F}/{n}_{k}.webp',quality=82,alpha_quality=90,method=4)
    M[n]=dict(M[s])
json.dump(M,open(f'{F}/folk_meta.json','w'))
FX=json.load(open(f'{HERE}/dark_faces.json'))   # boxes on the model sheets, as fractions of the width
for n,L in FX.items():
    im=Image.open(f'{D}/{SH[n][0]}.png').convert('RGB');k=im.width
    for f,(x,y,s) in L.items():tint(im.crop((int(x*k),int(y*k),int((x+s)*k),int((y+s)*k))).resize((160,160),Image.LANCZOS),SH[n][1] if n=='arcade_keeper' else [(300,325,150,255,40,42,.95,1.45)]).convert('RGB').save(f'{F}/face_{n}_{f}.webp',quality=84,method=6)
