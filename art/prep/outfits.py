"""Dress Nova's finished walk and idle sheets in the disguises, and make the Tithe trooper from the same moves.
usage: outfits.py <sprites folder> <out folder>
Clothes are recoloured by palette; hats, coat skirts, ponchos and shoulder pads are drawn over each frame, following the body."""
import sys,os
import numpy as np
from PIL import Image,ImageDraw
SRC,OUT=sys.argv[1:3];W,H,K=96,120,4;INK=(28,19,32,255)
PAL=np.array([[119,130,114],[77,79,86],[136,145,141],[88,88,106],[186,28,28],[28,19,32],[52,49,63],[56,63,63],[242,204,167],[196,172,148],[127,105,111],[36,38,47],[34,30,47],[65,60,68],[100,99,90]],int)
SW,SWS,TR,TRS,RED=range(5)
FX=[0,.7,1,.7,0,-.7,-1,-.7];FZ=[1,.7,0,-.7,-1,-.7,0,.7]   # S SE E NE N NW W SW: sideways and toward the viewer
C={'docker':[(236,132,50),(182,86,42),(228,122,46),(168,78,42),(44,62,110)],
   'trader':[(140,50,114),(96,32,80),(96,72,92),(66,48,70),(230,176,56)],
   'local':[(40,150,144),(28,106,110),(134,92,62),(96,64,50),(222,206,170)],
   'clerk':[(104,106,122),(70,70,88),(84,84,100),(58,58,74),(176,36,40)],
   'trooper':[(112,120,136),(78,84,100),(92,100,116),(64,70,86),(196,36,40)]}
def frame(a,row,who):
    al=a[...,3]>128
    if not al.any():return Image.fromarray(a)
    top=int(np.where(al.any(1))[0][0]);hx=np.where(al[top:top+13])[1].mean()+.5
    d=((a[...,None,:3].astype(int)-PAL)**2).sum(-1).argmin(-1);yy,xx=np.mgrid[:H,:W]
    rel=yy-top;low=rel>37;d=np.where(low&(d==SW),TR,np.where(low&(d==SWS),TRS,np.where(~low&(d==TR),SW,np.where(~low&(d==TRS),SWS,d))));d=np.where(low&((d==10)|(d==14)),TRS,d)
    out=a.copy();col=C[who];body=rel>=12
    tx=np.where(al[top+18:top+32])[1];tc=tx.mean()+.5;fx,fz=FX[row],FZ[row]
    for i in (SW,SWS,TR,TRS,RED):out[al&body&(d==i),:3]=col[i]
    legs=al&((d==TR)|(d==TRS))&body;tors=al&((d==SW)|(d==SWS))&body
    if who=='docker':
        off=np.abs(xx-(tc-.5)-fx*1.5);s=tors&(rel<34)&(((off>3.2)&(off<5.6)) if abs(fz)>.1 else (off<1.4));out[s,:3]=(44,62,110)
        out[al&(d==14)]=(44,62,110,255)
    if who in('clerk','trooper'):
        if fz>.1 and who=='clerk':out[tors&(np.abs(xx-(tc-.5)-fx*4)<.8),:3]=(176,36,40)
        out[al&(d==14)]=(176,36,40,255)
        edge=legs&(~np.roll(legs,1,1) if fx<=0 else ~np.roll(legs,-1,1));out[edge,:3]=(176,36,40)
    im=Image.fromarray(out);o=Image.new('RGBA',(W*K,H*K));g=ImageDraw.Draw(o)
    q=lambda *p:[(x*K,y*K) for x,y in p]
    box=lambda x0,y0,x1,y1:[x0*K,y0*K,x1*K,y1*K]
    def el(x,y,rx,ry,f,w=1.6):g.ellipse(box(x-rx-w,y-ry-w,x+rx+w,y+ry+w),fill=INK);g.ellipse(box(x-rx,y-ry,x+rx,y+ry),fill=f)
    ext=lambda y0,y1:(lambda c:(c.min(),c.max()+1) if len(c) else (tc-8,tc+8))(np.where(al[top+y0:top+y1])[1])
    if who=='trader':
        l0,r0=ext(33,37);l0=max(l0,tc-10);r0=min(r0,tc+10);l1,r1=ext(48,58);l1=max(min(l1,tc-8),tc-16)-.5;r1=min(max(r1,tc+8),tc+16)+.5;y0,y1=top+35,top+59
        P=[(l0,y0),(r0,y0),(r1,y1),((l1+r1)/2,y1+2),(l1,y1)]
        g.polygon(q(*P),fill=(140,50,114,255));m=(l0+r0)/2+1.5;m1=(l1+r1)/2+2
        g.polygon(q((m,y0),(r0,y0),(r1,y1),(m1,y1+1.5)),fill=(96,32,80,255))
        g.line(q((l1,y1-1.6),((l1+r1)/2,y1+.4),(r1,y1-1.6)),fill=(236,190,74,255),width=2*K+2)
        if fz>.1:g.line(q((tc+fx*4,y0),((l1+r1)/2+fx*4,y1)),fill=(236,190,74,255),width=K+3)
        g.line(q(*P,P[0]),fill=INK,width=2*K-1,joint='curve')
        if fz>.1:
            for y in(20,26,32):g.ellipse(box(tc+fx*4+1.5,top+y,tc+fx*4+4,top+y+2.4),fill=(236,190,74,255))
    if who=='local':
        l,r=ext(17,20);l=max(l,tc-13);r=min(r,tc+13);l1,r1=ext(28,38);l1=max(min(l1,tc-9),tc-19)-1;r1=min(max(r1,tc+9),tc+19)+1;y0,y1=top+16,top+41
        P=[(hx-5,y0-1),(hx+5,y0-1),(r,y0+3),(r1,y1-3),((l1+r1)/2,y1+3),(l1,y1-3),(l,y0+3)]
        mk=Image.new('L',o.size);ImageDraw.Draw(mk).polygon(q(*P),fill=255)
        pt=Image.new('RGBA',o.size);pd=ImageDraw.Draw(pt);cl=[(40,150,144),(196,78,54),(228,212,176),(226,164,60)]
        for j in range(5):
            for i in range(8):
                X=tc-24+i*6.4+j*.6;Y=y0-2+j*6.4;c=cl[(i*3+j*2+(i*j)%3)%4]
                if X>tc+2:c=tuple(int(v*.74) for v in c)
                pd.rectangle(box(X,Y,X+6.4,Y+6.4),fill=c+(255,));pd.line(q((X,Y),(X+6.4,Y),(X+6.4,Y+6.4)),fill=(60,40,52,255),width=2)
        o.paste(pt,(0,0),mk)
        for i in range(12):
            t=i/11;X=l1+(r1-l1)*t;Y=y1-3+(1-abs(2*t-1))*6;g.line(q((X,Y),(X,Y+3)),fill=(228,212,176,255),width=K)
        g.line(q(*P,P[0]),fill=INK,width=2*K-1,joint='curve')
    if who=='trooper':
        l,r=ext(18,22);l=max(l,tc-14);r=min(r,tc+14)
        for x in((l+3.5,r-3.5) if abs(fz)>.1 else (tc,)):
            el(x,top+21,4.6,4.4,(92,98,114,255));g.arc(box(x-4.6,top+17,x+4.6,top+25.6),20,160,fill=(196,36,40,255),width=K+2)
        if fz>.1:X=tc+3+fx*3;g.polygon(q((X-2.5,top+24),(X+2.5,top+24),(X,top+30)),fill=(196,36,40,255))
    # headgear
    back=fz<-.1
    if who=='docker':
        if not back:el(hx+fx*7.5,top+6.4,6 if fz>.5 else 4.6,2,(32,44,82,255),1.3)
        el(hx-fx*.8,top+2.6,8.6,4.8,(56,80,140,255));g.ellipse(box(hx-6.5-fx,top-1.4,hx+3-fx,top+2.6),fill=(84,112,176,255))
        if back:g.line(q((hx-7,top+6),(hx+7,top+6)),fill=(32,44,82,255),width=K*2)
    if who=='trader':
        top-=2
        el(hx,top+5.6,14,4.6,(110,38,92,255));g.pieslice(box(hx-14,top+1,hx+14,top+10.2),0,180,fill=(140,50,114,255))
        g.rounded_rectangle(box(hx-8.4,top-6.6,hx+8.4,top+6.6),radius=5*K,fill=INK);g.rounded_rectangle(box(hx-6.8,top-5,hx+6.8,top+5.4),radius=4*K,fill=(140,50,114,255))
        g.rectangle(box(hx+1.5,top-3,hx+6.8,top+3),fill=(96,32,80,255));g.rectangle(box(hx-6.8,top+2,hx+6.8,top+5),fill=(236,190,74,255))
    if who=='local':
        for s in(-1,1):
            X=hx+s*6.6*(abs(fz) if abs(fz)>.1 else 0)-fx*1.5
            if abs(fz)<.1 and s==1:continue
            g.rounded_rectangle(box(X-3,top+5,X+3,top+15.5),radius=2*K,fill=INK);g.rounded_rectangle(box(X-1.7,top+5,X+1.7,top+14),radius=K,fill=(40,150,144,255))
        g.pieslice(box(hx-9.6,top-4,hx+9.6,top+16),180,360,fill=INK);g.pieslice(box(hx-8,top-2.4,hx+8,top+14.4),180,360,fill=(40,150,144,255))
        g.pieslice(box(hx-1,top-2.4,hx+8,top+14.4),270,360,fill=(28,106,110,255))
        g.rounded_rectangle(box(hx-9,top+3.6,hx+9,top+7.6),radius=K,fill=INK);g.rounded_rectangle(box(hx-8,top+4.4,hx+8,top+6.8),radius=K,fill=(228,212,176,255))
        el(hx,top-4,2.6,2.4,(196,78,54,255),1.3)
    if who=='clerk':
        top-=2
        if not back:el(hx+fx*6.5,top+7,7 if fz>.5 else 4.6,1.9,(30,26,38,255),1)
        el(hx-fx*.6,top+.4,10,4.2,(104,106,122,255));g.pieslice(box(hx-10,top-3.8,hx+10,top+4.6),300,60,fill=(74,74,92,255))
        g.rectangle(box(hx-8.4,top+2.8,hx+8.4,top+6.8),fill=INK);g.rectangle(box(hx-7.4,top+3.5,hx+7.4,top+6),fill=(196,36,40,255))
        if fz>.1:g.ellipse(box(hx+fx*4-1.6,top,hx+fx*4+1.6,top+3.2),fill=(236,190,74,255))
    if who=='trooper':
        el(hx,top+7,8.2,9,(92,98,114,255));g.pieslice(box(hx-8.2,top-2,hx+8.2,top+16),290,80,fill=(66,70,84,255))
        g.ellipse(box(hx-5.5,top-.6,hx-1,top+3.4),fill=(136,144,162,255))
        if fz>-.1:
            X=hx+fx*4.6;w=6.4 if fz>.5 else 3.8;g.rounded_rectangle(box(max(X-w,hx-8),top+5.4,min(X+w,hx+8.4),top+10),radius=2*K,fill=(16,10,20,255));g.line(q((X-w*.4,top+6.8),(X+w*.2,top+6.8)),fill=(150,190,210,255),width=K)
        X=hx+fx*2.4;g.line(q((X,top-2),(X,top+(4 if fz>-.1 else 12))),fill=(196,36,40,255),width=2*K)
    im.alpha_composite(o.resize((W,H),Image.BOX));return im
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True)
    for kind in('walk','idle'):
        A=np.array(Image.open(f'{SRC}/nova_{kind}.webp').convert('RGBA'))
        for who in C:
            s=Image.new('RGBA',(A.shape[1],A.shape[0]))
            for r in range(8):
                for f in range(A.shape[1]//W):s.paste(frame(A[r*H:(r+1)*H,f*W:(f+1)*W],r,who),(f*W,r*H))
            # flat cel colours: 64 of them, stored lossless, is smaller and cleaner than lossy
            q=np.array(s.convert('RGB').quantize(64,dither=0).convert('RGB'));al=np.array(s)[...,3]//51*51
            q[al==0]=0;s=Image.fromarray(np.dstack([q,al]).astype(np.uint8))
            s.save(f'{OUT}/{"trooper" if who=="trooper" else "nova_"+who}_{kind}.webp',lossless=True,quality=80,method=4)
