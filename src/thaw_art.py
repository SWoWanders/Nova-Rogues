"""Rimefall story art: cuts the painted sheets into sprites, recolours the two Rimefall people, crops their faces.
thaw_art.py <folder with the painted originals> <game folder> <model sheet folder>"""
import sys,os,json
import numpy as np
from PIL import Image
from scipy import ndimage as nd
R,G,D=sys.argv[1:4];O=f'{G}/art/story';F=f'{G}/sprites/folk'
def key(im):   # flat green to transparent, with the green spill taken out of the edge
    a=np.asarray(im.convert('RGB')).astype(np.float32);r,g,b=a[...,0],a[...,1],a[...,2];m=np.clip((g-np.maximum(r,b))/248,0,1);near=nd.binary_dilation(m>.8,iterations=5)
    m=np.where(near|(m>.12),m,0);al=1-m;c=(a-m[...,None]*np.array([0,250,0],np.float32))/np.maximum(al,.02)[...,None];al=np.clip((al-.06)/.9,0,1)   # steam over green comes out as see-through steam
    return Image.fromarray(np.dstack([np.clip(c,0,255),al*255]).astype(np.uint8),'RGBA')
def trim(im,t=8):
    a=np.asarray(im)[...,3]>t;y=np.flatnonzero(a.any(1));x=np.flatnonzero(a.any(0));return im.crop((x[0],y[0],x[-1]+1,y[-1]+1))
def put(im,p,h=None,w=None,q=84):
    if h:im=im.resize((round(im.width*h/im.height),h),Image.LANCZOS)
    if w:im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    im.save(p,quality=q,method=6);print(os.path.basename(p),im.size,os.path.getsize(p));return im
save=lambda im,n,**k:put(im,f'{O}/{n}.webp',**k)
def shapes(im,n,d=9):   # the n biggest separate things, row by row
    A=np.asarray(im);L,N=nd.label(nd.binary_dilation(A[...,3]>40,iterations=d));bx=nd.find_objects(L);sz=nd.sum_labels(np.ones(L.shape),L,range(1,N+1));o=[]
    for i in np.argsort(sz)[-n:]:c=A.copy();c[...,3]=np.where(L==i+1,c[...,3],0);o.append((bx[i],Image.fromarray(c)))
    return o
for s in('cold','thaw','depot'):save(Image.open(f'{R}/{s}.png').convert('RGB'),'rime_'+s,w=900,q=80)
T=shapes(key(Image.open(f'{R}/things.png')),12,3);mid=lambda s:(int((s[0].start+s[0].stop)/2//448),s[1].start);T.sort(key=lambda t:mid(t[0]))
for (_,im),(n,h) in zip(T,[('hut',330),('flag',190),('cairn',170),('rock',150),('beast',230),('crevasse',190),('drift',150),('wreck',150),('depot',470),('heart',150),('heart_cold',150),('sign',220)]):save(trim(im),'k_'+n,h=h)
# snowmobile: eight views in one strip, all at one size, each standing on the same spot of its cell
C=(260,240);S=.5;M=shapes(key(Image.open(f'{R}/mobile.png')),8);M.sort(key=lambda t:(t[0][0].start>672,t[0][1].start));strip=Image.new('RGBA',(C[0]*8,C[1]))
for i,(_,im) in enumerate(M):
    im=trim(im);im=im.resize((round(im.width*S),round(im.height*S)),Image.LANCZOS);strip.paste(im,(i*C[0]+C[0]//2-im.width//2,C[1]-8-im.height),im)
save(strip,'k_mobile')
sh=shapes(key(Image.open(f'{R}/ships.png')),3);sh.sort(key=lambda t:t[0][1].start)
save(trim(sh[0][1]),'old_cold',h=430);save(trim(sh[1][1]),'old_warm',h=640)
b=put(trim(key(Image.open(f'{R}/bath.png'))),f'{G}/art/ice/bath.webp',w=640);m=json.load(open(f'{G}/art/ice/art_meta.json'));m['bath']=[b.width,b.height,b.width];json.dump(m,open(f'{G}/art/ice/art_meta.json','w'))
def wrap(a,n):   # the last n rows fade into the first n, so the picture repeats
    k=np.linspace(0,1,n)[:,None,None];o=a[:-n].copy();o[:n]=a[:n]*k+a[-n:]*(1-k);return o
a=np.asarray(Image.open(f'{R}/snow.png').convert('RGB').resize((760,760),Image.LANCZOS)).astype(np.float32);a=wrap(a,90);a=wrap(a.swapaxes(0,1),90).swapaxes(0,1);save(Image.fromarray(a.clip(0,255).astype(np.uint8)),'k_snow',q=74)
Image.open(f'{R}/../nova_ski.webp').save(f'{G}/sprites/nova_ski.webp',quality=88,method=6)
# people: the heating engineer in rust is the Boiler Keeper, the blue native in a mustard vest is the Sledge Driver
def shift(im,lo,hi,by,sat=1,val=1):
    a=im.convert('RGBA');h=np.asarray(a.convert('RGB').convert('HSV')).copy();H=h[...,0].astype(int)*360//255;m=((H>=lo)&(H<=hi)) if lo<hi else ((H>=lo)|(H<=hi));m&=h[...,1]>30
    h[...,0]=np.where(m,((H+by)%360*255//360),h[...,0]);h[...,1]=np.where(m,np.clip(h[...,1]*sat,0,255),h[...,1]);h[...,2]=np.where(m,np.clip(h[...,2]*val,0,255),h[...,2])
    o=np.asarray(Image.fromarray(h,'HSV').convert('RGB'));return Image.fromarray(np.dstack([o,np.asarray(a)[...,3]]),'RGBA')
SH={'boiler_keeper':('ice_townsperson_b',(255,335,75,2.1,1.25)),'sledge_driver':('ice_townsperson_a',(315,350,65,1.15,1.05))}
M=json.load(open(f'{F}/folk_meta.json'))
for n,(s,p) in SH.items():
    for k in('walk','idle'):shift(Image.open(f'{F}/{s}_{k}.webp'),*p).save(f'{F}/{n}_{k}.webp',quality=90,method=6)
    M[n]=dict(M[s])
json.dump(M,open(f'{F}/folk_meta.json','w'))
FX={'boiler_keeper':('ice_townsperson_b',357,[('laugh',(11,62)),('squint',(62,113)),('flat',(113,164))]),'sledge_driver':('ice_townsperson_a',344,[('smile',(7,69)),('puzzled',(81,143)),('shiver',(155,217))])}
for n,(s,y,L) in FX.items():
    im=Image.open(f'{D}/{s}.png').convert('RGB');k=im.width/760
    for f,(x0,x1) in L:
        c=im.crop((int(x0*k),int(y*k),int(x1*k),int(y*k)+int((x1-x0)*k))).resize((160,160),Image.LANCZOS);shift(c,*SH[n][1]).convert('RGB').save(f'{F}/face_{n}_{f}.webp',quality=84,method=6)
