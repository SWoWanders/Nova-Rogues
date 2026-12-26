# cut.py in.png outprefix [min_area] : alpha (native, green key, or fake-checker flood) -> separate item PNGs, row-major
import sys,json
import numpy as np
from PIL import Image
from scipy import ndimage as nd
f,out=sys.argv[1:3]; MIN=int(sys.argv[3]) if len(sys.argv)>3 else 6000
im=Image.open(f).convert('RGBA');a=np.array(im);rgb=a[...,:3].astype(np.int16);al=a[...,3]
if (al<10).mean()>.15: mode='alpha'; al=np.where(al<60,0,al)
else:
    r,g,b=rgb[...,0],rgb[...,1],rgb[...,2]
    c=rgb[4,4]
    if c[1]>200 and c[0]<90: mode='green'; bg=(g>150)&(g-np.maximum(r,b)>60)
    elif c[0]>200 and c[2]>200 and c[1]<90: mode='magenta'; bg=(np.minimum(r,b)-g>90)&(r>150)
    else: mode='checker'; bg=(rgb.min(2)>196)&(rgb.max(2)-rgb.min(2)<14)
    lab,n=nd.label(bg);edge=np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]])
    if mode=='checker': 
        sz=nd.sum(bg,lab,range(n+1)); keep=np.isin(lab,edge[edge>0])|(sz[lab]>400)&(lab>0)
        # interior light patches: only drop if they show the checker pattern (two greys)
        bg=keep
    m=~bg; m=nd.binary_erosion(m,iterations=1)
    al=(np.clip(nd.gaussian_filter(m.astype(np.float32),.7),0,1)*255).astype(np.uint8)
    if mode=='green': a[...,1]=np.minimum(g,np.maximum(r,b)+12).astype(np.uint8)
    if mode=='magenta': 
        k=(al<250)|nd.binary_dilation(bg,iterations=2); lim=(g+40)
        a[...,0]=np.where(k,np.minimum(r,lim),r).astype(np.uint8);a[...,2]=np.where(k,np.minimum(b,lim),b).astype(np.uint8)
a[...,3]=al
lab,n=nd.label(nd.binary_dilation(al>40,iterations=5));objs=nd.find_objects(lab)
it=[]
for i,s in enumerate(objs,1):
    ar=int(((lab[s]==i)&(al[s]>40)).sum())
    if ar>=MIN: it.append((s,i))
it.sort(key=lambda t:t[0][0].stop)
rows=[]
for t in it:
    if rows and t[0][0].stop-rows[-1][0][0][0].stop<im.height*.09: rows[-1].append(t)
    else: rows.append([t])
k=0
for r in rows:
    for s,i in sorted(r,key=lambda t:t[0][1].start):
        p=a[s].copy();p[...,3]=np.where(lab[s]==i,p[...,3],0)
        q=Image.fromarray(p);q=q.crop(q.getchannel('A').point(lambda v:255*(v>40)).getbbox());q.save(f'{out}_{k:02d}.png');print(k,q.size,end=' | ');k+=1
print(mode,[len(r) for r in rows])
