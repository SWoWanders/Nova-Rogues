"""Halfway Station story art: cuts the painted sheets into sprites, recolours the two station people, crops their faces.
away_art.py <folder with the painted originals> <game folder> <model sheet folder>"""
import sys,os,json
import numpy as np
from PIL import Image
from scipy import ndimage as nd
R,G,D=sys.argv[1:4];O=f'{G}/art/story';F=f'{G}/sprites/folk';HERE=os.path.dirname(os.path.abspath(__file__))
def key(im,mag=False):   # flat green (or magenta) to transparent
    a=np.asarray(im.convert('RGB')).astype(np.float32);r,g,b=a[...,0],a[...,1],a[...,2]
    m=np.clip((np.minimum(r,b)-g if mag else g-np.maximum(r,b))/248,0,1);near=nd.binary_dilation(m>.8,iterations=5);m=np.where(near|(m>(.6 if mag else .35)),m,0)
    al=1-m;c=(a-m[...,None]*np.array([250,0,250] if mag else [0,250,0],np.float32))/np.maximum(al,.02)[...,None];al=np.clip((al-.06)/.9,0,1)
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
for s in('ticket','roll','away'):put(Image.open(f'{R}/{s}.png').convert('RGB'),f'{O}/halfway_{s}.webp',w=900,q=80)
AM=json.load(open(f'{G}/art/station/art_meta.json'))
def town(im,n,**k):b=put(im,f'{G}/art/station/{n}.webp',**k);AM[n]=[b.width,b.height,b.width]
for im,(n,h) in zip(shapes(key(Image.open(f'{R}/things.png'),True),8,672),[('meter',290),('meterfree',300),('clamp',400),('planter',300),('suitcases',210),('scope',230),('cards',260),('bell',250)]):town(im,n,h=h)
town(trim(key(Image.open(f'{R}/ride.png'))),'departures',w=760);json.dump(AM,open(f'{G}/art/station/art_meta.json','w'))
for im,(n,h) in zip(shapes(key(Image.open(f'{R}/fly.png')),8,672),[('city',560),('ship1',320),('ship2',300),('ship3',270),('booth',170),('jaw',260),('cone',90),('warden',120)]):put(im,f'{O}/w_{n}.webp',h=h)
for im,(n,h) in zip(shapes(key(Image.open(f'{R}/tiles.png')),8,512),[('plate',128),('plateB',128),('vent',160),('dish',170),('crate',150),('pin',150),('shut',150),('open',150)]):put(im,f'{O}/h_{n}.webp',h=h)
P=shapes(key(Image.open(f'{R}/nova.png')),6,512);C=300;st=Image.new('RGBA',(C*5,C))   # Nova in a glass helmet: five poses in one strip, all at one scale, each centred on its middle
for i,q in enumerate(P[:3]+P[4:]):
    k=C*.98/530;q=q.resize((round(q.width*k),round(q.height*k)),Image.LANCZOS);assert max(q.size)<=C,q.size;st.alpha_composite(q,(i*C+(C-q.width)//2,(C-q.height)//2))
put(st,f'{O}/h_nova.webp',h=C)
def tint(im,L):   # each rule: hue from, hue to, least and most saturation, least brightness -> new hue, saturation (x or fixed), brightness x
    a=im.convert('RGBA');h0=np.asarray(a.convert('RGB').convert('HSV')).astype(np.float32);h=h0.copy();H=h0[...,0]*360/255
    for lo,hi,s0,s1,v0,hue,sat,val in L:
        m=((H>=lo)&(H<=hi) if lo<hi else (H>=lo)|(H<=hi))&(h0[...,1]>=s0)&(h0[...,1]<=s1)&(h0[...,2]>=v0)
        h[...,0]=np.where(m,hue*255/360,h[...,0]);h[...,1]=np.where(m,h0[...,1]*sat if sat<5 else sat,h[...,1]);h[...,2]=np.where(m,h0[...,2]*val,h[...,2])
    o=np.asarray(Image.fromarray(h.clip(0,255).astype(np.uint8),'HSV').convert('RGB'));return Image.fromarray(np.dstack([o,np.asarray(a)[...,3]]),'RGBA')
# the blue townsperson in a crimson suit is the Registrar, the salvage diver in a yellow vest is the Salvage Diver
SH={'registrar':('station_townsperson_a',[(200,299,40,255,18,178,.75,1.45),(330,20,110,255,30,268,.7,1.1)]),'diver':('station_townsperson_b',[(30,58,110,255,90,18,1.1,1.05),(335,12,120,255,30,205,.75,1.0)])}
M=json.load(open(f'{F}/folk_meta.json'))
for n,(s,p) in SH.items():
    for k in('walk','idle'):tint(Image.open(f'{F}/{s}_{k}.webp'),p).save(f'{F}/{n}_{k}.webp',quality=82,alpha_quality=90,method=4)
    M[n]=dict(M[s])
json.dump(M,open(f'{F}/folk_meta.json','w'))
FX=json.load(open(f'{HERE}/away_faces.json'))   # boxes on the model sheets, as fractions of the width
for n,L in FX.items():
    im=Image.open(f'{D}/{SH[n][0]}.png').convert('RGB');k=im.width
    for f,(x,y,s) in L.items():tint(im.crop((int(x*k),int(y*k),int((x+s)*k),int((y+s)*k))).resize((160,160),Image.LANCZOS),SH[n][1]).convert('RGB').save(f'{F}/face_{n}_{f}.webp',quality=84,method=6)
