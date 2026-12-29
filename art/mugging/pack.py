"""pack.py <work folder> [who_kind ...] : crops the raw renders to what is used, writes sprites/mug/*.webp and sprites/mug_pair_meta.json"""
import sys,json,os
import numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor as TP
Image.MAX_IMAGE_PIXELS=None
R=sys.argv[1];only=sys.argv[2:];OUT=R+'/repo/sprites/mug';os.makedirs(OUT,exist_ok=True);G=['docker','trader','local','clerk'];MF=R+'/repo/sprites/mug_pair_meta.json'
meta=json.load(open(MF)) if os.path.exists(MF) else {}
def one(kind,who):
    J=json.load(open(f'{R}/out/raw_{kind}_{who}.json'));c,n,W,H=J['cols'],J['n'],J['W']*2,J['H']*2
    ims={g:np.array(Image.open(f'{R}/out/raw_{kind}_{who}{"_"+g if g else ""}.png').convert('RGBA')) for g in ['']+G}
    u=np.zeros((H,W),bool)
    for a in ims.values():
        for i in range(n):
            y,x=i//c*H,i%c*W;u|=a[y:y+H,x:x+W,3]>6
    ys,xs=np.where(u.any(1))[0],np.where(u.any(0))[0]
    x0,x1,y0,y1=xs[0]//2*2,min(W,(xs[-1]+2)//2*2),ys[0]//2*2,min(H,(ys[-1]+2)//2*2);edge=[x0==0,x1==W,y0==0,y1==H]
    w,h=x1-x0,y1-y0;C=int(max(1,min(n,4000//w)));rows=-(-n//C);sz={}
    for g,a in ims.items():
        o=np.zeros((rows*h,C*w,4),np.uint8)
        for i in range(n):
            y,x=i//c*H,i%c*W;o[i//C*h:i//C*h+h,i%C*w:i%C*w+w]=a[y+y0:y+y1,x+x0:x+x1]
        f=f'{OUT}/{who}_{kind}{"_"+g if g else ""}.webp';Image.fromarray(o).save(f,quality=86,alpha_quality=90,method=4);sz[g or 'pair']=os.path.getsize(f)//1024
    return f'{who}_{kind}',dict(w=int(w//2),h=int(h//2),px=int(J['px']-x0//2),py=int(J['py']-y0//2),cols=C,rows=int(rows),n=n,loop=J['seg']['loop'],end=J['seg']['win'][1],**J['ends']),sz,edge
jobs=[(k,m) for m in ('sluggo','mugger_one','mugger_two') for k in ('hold','threat') if os.path.exists(f'{R}/out/raw_{k}_{m}.json') and (not only or f'{m}_{k}' in only)]
with TP(2) as t:
    for k,m,sz,edge in t.map(lambda j:one(*j),jobs):
        meta[k]=m;print(k,m,sz,'TOUCHES EDGE' if any(edge) else '',flush=True)
json.dump(meta,open(MF,'w'),separators=(',',':'))
