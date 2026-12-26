"""Cindergate story art: cuts the painted sheets into sprites, recolours the two Cindergate people, crops their faces.
forge_art.py <folder with the painted originals> <game folder> <model sheet folder>"""
import sys,os,json
import numpy as np
from PIL import Image
from scipy import ndimage as nd
R,G,D=sys.argv[1:4];O=f'{G}/art/story';F=f'{G}/sprites/folk'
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
save=lambda im,n,**k:put(im,f'{O}/{n}.webp',**k)
def shapes(im,n,rowh,d=9):   # the n biggest separate things, row by row
    A=np.asarray(im);L,N=nd.label(nd.binary_dilation(A[...,3]>40,iterations=d));bx=nd.find_objects(L);sz=nd.sum_labels(np.ones(L.shape),L,range(1,N+1));o=[]
    for i in np.argsort(sz)[-n:]:c=A.copy();c[...,3]=np.where(L==i+1,c[...,3],0);o.append((bx[i],trim(Image.fromarray(c))))
    o.sort(key=lambda t:(int((t[0][0].start+t[0][0].stop)/2//rowh),t[0][1].start));return [q[1] for q in o]
for s in('tired','vault','sunday'):save(Image.open(f'{R}/{s}.png').convert('RGB'),'cinder_'+s,w=900,q=80)
AM=json.load(open(f'{G}/art/industrial/art_meta.json'))
def town(im,n,**k):b=put(im,f'{G}/art/industrial/{n}.webp',**k);AM[n]=[b.width,b.height,b.width]
save(Image.open(f'{R}/hall.png').convert('RGB'),'f_hall',w=1600,q=78)
for im,(n,h) in zip(shapes(key(Image.open(f'{R}/things.png')),8,672),[('belltower',560),('shaft',430),('asleep',237),('icecream',240),('deckchairs',170),('picnic',150),('bandstand',340),('hammers',130)]):town(im,n,h=h)
for im,(n,h) in zip(shapes(key(Image.open(f'{R}/tiles.png')),8,504),[('floor',128),('wall',128),('plate',128),('gate',150),('cart',140),('stones',140),('stairs',128),('lamp',110)]):save(im,'d_'+n,h=h)
for im,(n,h) in zip(shapes(key(Image.open(f'{R}/forge.png')),10,560,5),[('anvil',250),('hearth',420),('press',560),('desk',330),('whistle',220),('lump',70),('bar',56),('rivet',56),('sheet',70),('tongue',80)]):save(im,'f_'+n,h=h)
town(trim(key(Image.open(f'{R}/citadel.png'))),'dayoff',w=660);json.dump(AM,open(f'{G}/art/industrial/art_meta.json','w'))
if os.path.exists(f'{R}/nova_forge.webp'):Image.open(f'{R}/nova_forge.webp').save(f'{G}/sprites/nova_forge.webp',quality=88,method=6)
# people: the foundry worker in mustard is the Bell Founder, the digger in a blue coat and red scarf is the Tunneller
def tint(im,L):   # each rule: hue from, hue to, least and most saturation, least brightness -> new hue, saturation (x or fixed), brightness x
    a=im.convert('RGBA');h0=np.asarray(a.convert('RGB').convert('HSV')).astype(np.float32);h=h0.copy();H=h0[...,0]*360/255
    for lo,hi,s0,s1,v0,hue,sat,val in L:
        m=((H>=lo)&(H<=hi) if lo<hi else (H>=lo)|(H<=hi))&(h0[...,1]>=s0)&(h0[...,1]<=s1)&(h0[...,2]>=v0)
        h[...,0]=np.where(m,hue*255/360,h[...,0]);h[...,1]=np.where(m,h0[...,1]*sat if sat<5 else sat,h[...,1]);h[...,2]=np.where(m,h0[...,2]*val,h[...,2])
    o=np.asarray(Image.fromarray(h.clip(0,255).astype(np.uint8),'HSV').convert('RGB'));return Image.fromarray(np.dstack([o,np.asarray(a)[...,3]]),'RGBA')
SH={'bell_founder':('industrial_townsperson_a',[(0,359,0,52,72,42,150,1.3)]),'tunneller':('industrial_townsperson_b',[(9,31,122,255,36,214,.85,1),(45,112,66,255,50,356,185,1.05)])}   # for the painted street sheets of 26 December
FC={'tunneller':[(5,30,150,255,60,214,.85,1),(52,112,70,255,40,356,185,1.05)],'bell_founder':[(200,24,0,70,50,42,165,1.35)]}
M=json.load(open(f'{F}/folk_meta.json'))
for n,(s,p) in SH.items():
    for k in('walk','idle'):tint(Image.open(f'{F}/{s}_{k}.webp'),p).save(f'{F}/{n}_{k}.webp',quality=82,alpha_quality=90,method=4)
    M[n]=dict(M[s])
json.dump(M,open(f'{F}/folk_meta.json','w'))
FX=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'forge_faces.json')))   # boxes on the model sheets, as fractions of the width
for n,L in FX.items():
    im=Image.open(f'{D}/{SH[n][0]}.png').convert('RGB');k=im.width
    for f,(x,y,s) in L.items():   # the founder's shirt is the same grey as his soot, so only the collar is tinted
        c=im.crop((int(x*k),int(y*k),int((x+s)*k),int((y+s)*k))).resize((160,160),Image.LANCZOS);t=tint(c,FC[n]).convert('RGB')
        if n=='bell_founder':g=np.asarray(c).copy();g[112:]=np.asarray(t)[112:];t=Image.fromarray(g)
        t.save(f'{F}/face_{n}_{f}.webp',quality=84,method=6)
