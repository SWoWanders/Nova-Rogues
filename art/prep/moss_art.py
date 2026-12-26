"""Mosswater story art: cuts the painted sheets into sprites, recolours the two Mosswater people, crops their faces.
moss_art.py <folder with the painted originals> <game folder> <model sheet folder>"""
import sys,os,json
import numpy as np
from PIL import Image
from scipy import ndimage as nd
R,G,D=sys.argv[1:4];O=f'{G}/art/story';F=f'{G}/sprites/folk'
def key(im):   # flat magenta to transparent, with the pink spill taken out of the edge
    a=np.asarray(im.convert('RGB')).astype(np.int16);r,g,b=a[...,0],a[...,1],a[...,2]
    m=np.clip((np.minimum(r,b)-g).astype(np.float32)/235,0,1);bg=m>.8;near=nd.binary_dilation(bg,iterations=4)
    al=np.where(near,1-np.clip((m-.12)/.68,0,1),1);sp=near&(m>.05);c=a.copy()
    for i in(0,2):c[...,i]=np.where(sp,np.minimum(c[...,i],g+18),c[...,i])
    return Image.fromarray(np.dstack([np.clip(c,0,255),al*255]).astype(np.uint8),'RGBA')
def trim(im,t=8):
    a=np.asarray(im)[...,3]>t;y=np.flatnonzero(a.any(1));x=np.flatnonzero(a.any(0));return im.crop((x[0],y[0],x[-1]+1,y[-1]+1))
def save(im,n,h=None,w=None,q=84):
    if h:im=im.resize((round(im.width*h/im.height),h),Image.LANCZOS)
    if w:im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    im.save(f'{O}/{n}.webp',quality=q,method=6);print(n,im.size,os.path.getsize(f'{O}/{n}.webp'))
for s,n in(('gate','river_low'),('flood','river_high')):save(Image.open(f'{R}/{s}.png').convert('RGB'),n,w=900,q=80)
b=key(Image.open(f'{R}/boats.png'));w=b.width//2+60
save(trim(b.crop((0,0,w,b.height))),'boat_nova',h=250);save(trim(b.crop((w,0,b.width,b.height))),'boat_launch',h=280)
t=Image.open(f'{R}/things.png');A=np.asarray(t).copy()
L,N=nd.label(nd.binary_dilation(A[...,3]>225,iterations=4));bx=nd.find_objects(L);sz=nd.sum_labels(np.ones(L.shape),L,range(1,N+1))   # by shape: the painted grid is not quite even
big=sorted(np.argsort(sz)[-8:],key=lambda i:(bx[i][0].start>620,bx[i][1].start));assert len(big)==8
for j,(n,glow,h) in zip(big,[('log',0,96),('turtle',0,104),('rock',0,96),('sand',0,120),('lily',0,150),('lantern',1,96),('jar',1,90),('buoy',0,110)]):
    c=A.copy()
    if glow:p=26;sl=tuple(slice(max(0,q.start-p),q.stop+p) for q in bx[j]);c=c[sl]
    else:c[...,3]=np.where(L==j+1,np.clip((c[...,3].astype(float)-190)*4,0,255),0)
    save(trim(Image.fromarray(c),20),'b_'+n,h=h)
def wrap(im,n):   # side edges meet: the last n columns fade into the first n
    w,h=im.size;m=Image.new('L',(n,h));m.putdata([int(255*x/(n-1)) for _ in range(h) for x in range(n)])
    out=im.crop((0,0,w-n,h));out.paste(Image.composite(im.crop((0,0,n,h)),im.crop((w-n,0,w,h)),m),(0,0));return out
wa=Image.open(f'{R}/water.png').convert('RGB').resize((640,853));wa=wrap(wa,96);z=Image.new('RGB',(wa.width,1706));z.paste(wa,(0,0));z.paste(wa.transpose(Image.FLIP_TOP_BOTTOM),(0,853));save(z,'b_water',q=62)
save(trim(key(Image.open(f'{R}/raft.png'))),'raft',h=420);save(trim(key(Image.open(f'{R}/sluice.png'))),'sluice',w=640)
# people: the frog native in blue is the Lock Keeper, the river trader in plum is the Ferryman
def shift(im,lo,hi,by,sat=1):
    a=im.convert('RGBA');h=np.asarray(a.convert('RGB').convert('HSV')).copy();H=h[...,0].astype(int)*360//255;m=(H>=lo)&(H<=hi)&(h[...,1]>40)
    h[...,0]=np.where(m,((H+by)%360*255//360),h[...,0]);h[...,1]=np.where(m,np.clip(h[...,1]*sat,0,255),h[...,1])
    o=np.asarray(Image.fromarray(h,'HSV').convert('RGB'));return Image.fromarray(np.dstack([o,np.asarray(a)[...,3]]),'RGBA')
SH={'lock_keeper':('jungle_townsperson_a',(52,130,112,.85)),'ferryman':('jungle_townsperson_b',(165,215,125,.9))}
M=json.load(open(f'{F}/folk_meta.json'))
for n,(s,p) in SH.items():
    for k in('walk','idle'):shift(Image.open(f'{F}/{s}_{k}.webp'),*p).save(f'{F}/{n}_{k}.webp',quality=90,method=6)
    M[n]=dict(M[s])
json.dump(M,open(f'{F}/folk_meta.json','w'))
FX={'lock_keeper':('jungle_townsperson_a',[('grin',(10,68)),('wary',(75,133)),('sing',(143,201))]),'ferryman':('jungle_townsperson_b',[('sly',(12,64)),('haggle',(70,122)),('worry',(125,177))]),'tithe':('tithe_clerk',[('bored',(14,66)),('smug',(66,118)),('panic',(118,170))])}
for n,(s,L) in FX.items():
    im=Image.open(f'{D}/{s}.png').convert('RGB');k=im.width/760
    for f,(x0,x1) in L:
        c=im.crop((int(x0*k),int(347*k) if n!='ferryman' else int(341*k),int(x1*k),int((347 if n!='ferryman' else 341)*k)+int((x1-x0)*k))).resize((160,160),Image.LANCZOS)
        if n in SH:c=shift(c,*SH[n][1]).convert('RGB')
        c.save(f'{F}/face_{n}_{f}.webp',quality=84,method=6)
