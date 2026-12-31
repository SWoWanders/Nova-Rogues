"""Nova asleep in either bunk: makes art/sleep/{top,low}_{bed,quilt}.webp from the ship painting and a head drawn after his model sheet.
usage: python3 src/sleep_art.py <repo folder> <work folder>
'bed' holds the sheet and Nova's head, 'quilt' the painted quilt raised over his body; rooms.js draws them over the bunk and lets the quilt breathe.
Working grid: 4 px to a ship plan unit, origin at plan (730,1080). Written out at 3 px to a unit. No image model is involved."""
import sys,subprocess,os,numpy as np
from PIL import Image,ImageDraw,ImageFilter
root,work=sys.argv[1:3];K=4;OX,OY=730,1080
im=Image.open(f'{root}/art/rooms/ship.webp').convert('RGB');k=im.size[0]/1240
im=im.crop([round(v*k) for v in (OX,OY,1120,1370)]).resize((1560,1160),Image.LANCZOS);A=np.asarray(im).astype(float)
yy,xx=np.mgrid[0:1160,0:1560].astype(float)
def samp(x,y):
    x=np.clip(x,0,1558.99);y=np.clip(y,0,1158.99);i=x.astype(int);j=y.astype(int);u=(x-i)[...,None];v=(y-j)[...,None]
    return (A[j,i]*(1-u)+A[j,i+1]*u)*(1-v)+(A[j+1,i]*(1-u)+A[j+1,i+1]*u)*v
bump=lambda x,y,cx,cy,rx,ry,h:h*np.exp(-(((x-cx)/rx)**2+((y-cy)/ry)**2)**1.35)
# height of the body under the quilt: shoulders and chest, hips, knees, feet
BED=dict(
 top=dict(poly=[(712,184),(760,180),(1006,183),(1220,184),(1395,184),(1414,200),(1417,428),(712,429)],
   body=[(812,308,112,84,52),(985,312,165,62,40),(1140,304,110,50,34),(1272,300,40,58,48)]),
 low=dict(poly=[(1172,558),(1172,776),(776,784),(722,786),(722,558),(790,556),(1000,556)],
   body=[(1080,676,96,80,50),(950,676,110,64,40),(828,664,62,78,52)]))
def body(n,x,y):
    h=0
    for b in BED[n]['body']:h=np.maximum(h,bump(x,y,*b))+.25*np.minimum(h,bump(x,y,*b))
    return h
for n,B in BED.items():
    h=body(n,xx,yy)
    # the raised cloth hides what is just behind it: look down each column for the point that lands here
    s=yy.copy()
    for _ in range(14):s=yy+.62*body(n,xx,s)
    C=samp(xx,s);H=body(n,xx,s);gx=body(n,xx+3,s)-body(n,xx-3,s);gy=body(n,xx,s+3)-body(n,xx,s-3)
    side=-1 if n=='low' else 1
    L=1-.115*(-gy)-.05*gx*side+.0035*H;L=np.clip(L,.42,1.3);L=np.where(L<.86,L-.07,L)
    m=Image.new('L',(1560,1160));ImageDraw.Draw(m).polygon(B['poly'],fill=255);m=m.filter(ImageFilter.GaussianBlur(1.2))
    Image.fromarray(np.dstack([np.clip(C*L[...,None],0,255),np.asarray(m)]).astype('uint8'),'RGBA').save(f'{work}/{n}_cloth.png')
INK='#1c1512'
HEAD=f'''<g stroke="{INK}" stroke-linejoin="round" stroke-linecap="round" fill="none">
<path d="M205 470 C200 560 188 600 180 640 L488 640 C478 600 465 560 458 470Z" fill="#e8b98a" stroke-width="12"/>
<path d="M186 566 C250 612 410 612 478 566 L500 700 L166 700Z" fill="#c4191c" stroke-width="12"/>
<path d="M172 286 C140 262 126 300 136 344 C144 388 160 416 184 418Z" fill="#f0c596" stroke-width="12"/><path d="M160 312 C150 330 168 340 164 366" stroke-width="7"/>
<path d="M488 286 C520 262 534 300 524 344 C516 388 500 416 476 418Z" fill="#f0c596" stroke-width="12"/><path d="M500 312 C510 330 492 340 496 366" stroke-width="7"/>
<path d="M180 190 C178 300 178 380 186 440 C194 494 232 528 268 556 C300 578 360 578 392 556 C428 528 466 494 474 440 C482 380 482 300 480 190Z" fill="#f6cfa2" stroke-width="13"/>
<path d="M474 440 C466 494 428 528 392 556 C370 570 340 573 318 571 C400 548 440 470 448 300 L478 300Z" fill="#dfa777" stroke="none" opacity=".75"/>
<path d="M186 330 C184 300 190 268 200 246 C190 214 190 176 200 158 C214 146 252 152 284 163 C314 174 346 174 376 163 C408 152 440 142 454 150 C466 176 466 214 460 246 C470 268 476 300 474 330 C500 320 516 262 514 200 C512 100 440 34 330 34 C220 34 148 100 146 200 C144 262 160 320 186 330Z" fill="#17141a" stroke-width="10"/>
<path d="M205 92 C240 62 300 54 352 58" stroke="#4a4a66" stroke-width="11"/><path d="M186 140 C190 124 196 112 204 104" stroke="#4a4a66" stroke-width="9"/>
<path d="M208 268 C232 246 270 250 304 266 C270 264 236 262 208 268Z" fill="{INK}" stroke-width="9"/><path d="M452 268 C428 246 390 250 356 266 C390 264 424 262 452 268Z" fill="{INK}" stroke-width="9"/>
<path d="M216 298 C236 284 280 284 298 300 C282 324 236 326 216 298Z" fill="#eebd8c" stroke="none"/><path d="M444 298 C424 284 380 284 362 300 C378 324 424 326 444 298Z" fill="#eebd8c" stroke="none"/>
<path d="M212 302 C232 328 280 330 302 306" stroke-width="12"/><path d="M222 316 L212 325 M240 325 L234 337 M262 328 L261 340" stroke-width="7"/>
<path d="M448 302 C428 328 380 330 358 306" stroke-width="12"/><path d="M438 316 L448 325 M420 325 L426 337 M398 328 L399 340" stroke-width="7"/>
<path d="M352 312 C346 336 350 352 358 372" stroke-width="7"/><path d="M296 382 C302 394 314 390 320 394 C328 400 342 398 348 392 C356 390 366 394 370 382" stroke-width="9"/>
<path d="M276 456 C300 446 318 452 332 456 C348 450 368 448 388 458" stroke-width="10"/><path d="M304 488 C322 496 344 496 358 488" stroke-width="7"/><path d="M330 550 L331 562" stroke-width="6"/>
</g>'''
# (330,300) of the drawing goes to x,y; s = size, r = turn, f = mirrored
def head(x,y,s,r,f=1):return f'<g transform="translate({x} {y}) rotate({r}) scale({s*f} {s}) translate(-330 -310)">{HEAD}</g>'
G='''<defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#8d7350" stop-opacity=".55"/><stop offset=".3" stop-color="#fff3d2" stop-opacity=".25"/><stop offset=".7" stop-color="#8d7350" stop-opacity=".1"/><stop offset="1" stop-color="#5d4a34" stop-opacity=".65"/></linearGradient><linearGradient id="v" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#4a3a2a" stop-opacity=".5"/><stop offset=".4" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#4a3a2a" stop-opacity=".6"/></linearGradient></defs>'''
BASE=dict(top=f'''<path d="M682 184 L760 182 L760 429 L662 429 L664 384 C690 372 690 330 685 280Z" fill="#d6c3a0"/><path d="M683 186 C692 240 688 350 684 372 C680 382 672 384 664 385" stroke="{INK}" stroke-width="4" fill="none"/><path d="M690 380 L690 428 M662 429 L760 429" stroke="#8d7455" stroke-width="3"/>
 <ellipse cx="632" cy="302" rx="66" ry="60" fill="#8a6f52" opacity=".5"/>'''+head(634,284,.275,-76),
 low=f'''<path d="M1160 560 L1180 560 L1186 776 L1130 778 L1130 560Z" fill="#a3937a"/><ellipse cx="1262" cy="662" rx="74" ry="60" fill="#7a6650" opacity=".5"/>'''+head(1250,646,.275,76,-1))
# the sheet turned down over the quilt, folds that follow the body, and the cloth's own outline
OVER=dict(top=f'''<path d="M716 186 C706 215 702 235 706 262 C709 300 704 350 712 429 L752 429 C742 370 750 310 744 268 C740 232 748 210 754 183Z" fill="#e6d6b4" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/><path d="M716 186 C706 215 702 235 706 262 C709 300 704 350 712 429 L752 429 C742 370 750 310 744 268 C740 232 748 210 754 183Z" fill="url(#g)"/><path d="M716 186 C706 215 702 235 706 262 C709 300 704 350 712 429 L752 429 C742 370 750 310 744 268 C740 232 748 210 754 183Z" fill="url(#v)"/>
 <path d="M728 200 C722 230 724 250 728 270 M732 320 C728 350 730 380 736 415" stroke="#a48a66" stroke-width="3" fill="none"/>
 <g stroke="{INK}" fill="none" stroke-linecap="round" opacity=".8"><path d="M770 372 C800 392 860 392 905 378" stroke-width="4"/><path d="M960 372 C1010 382 1060 372 1100 360" stroke-width="3.5"/><path d="M1204 346 C1226 362 1276 364 1302 340" stroke-width="4"/><path d="M880 232 C900 246 910 262 912 280" stroke-width="3"/><path d="M1190 262 C1196 280 1196 296 1190 312" stroke-width="3"/><path d="M1300 250 C1312 268 1314 290 1308 306" stroke-width="3.5"/></g>''',
 low=f'''<path d="M1164 560 C1176 590 1180 620 1174 648 C1170 690 1178 730 1174 777 L1136 779 C1146 730 1136 690 1140 650 C1144 610 1136 590 1130 558Z" fill="#b9a988" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/><path d="M1164 560 C1176 590 1180 620 1174 648 C1170 690 1178 730 1174 777 L1136 779 C1146 730 1136 690 1140 650 C1144 610 1136 590 1130 558Z" fill="url(#g)"/><path d="M1164 560 C1176 590 1180 620 1174 648 C1170 690 1178 730 1174 777 L1136 779 C1146 730 1136 690 1140 650 C1144 610 1136 590 1130 558Z" fill="url(#v)"/>
 <path d="M1152 580 C1160 610 1158 630 1154 650 M1152 690 C1158 720 1156 745 1152 765" stroke="#80694c" stroke-width="3" fill="none"/>
 <g stroke="{INK}" fill="none" stroke-linecap="round" opacity=".8"><path d="M1110 744 C1080 760 1030 760 990 746" stroke-width="4"/><path d="M790 722 C820 742 870 740 896 712" stroke-width="4"/><path d="M1000 600 C985 616 978 634 978 650" stroke-width="3"/><path d="M772 610 C762 632 762 660 772 684" stroke-width="3.5"/></g>''')
BOX=dict(top=(536,116,1424,436),low=(716,520,1412,792));js=[]
for n in BED:
    for part,svg,pic in(('bed',BASE[n],''),('quilt',OVER[n],f'<image href="file://{work}/{n}_cloth.png" width="1560" height="1160"/>')):
        x0,y0,x1,y1=BOX[n];open(f'{work}/{n}_{part}.html','w').write(f'<body style="margin:0;background:transparent"><svg width="{(x1-x0)*.75}" height="{(y1-y0)*.75}" viewBox="{x0} {y0} {x1-x0} {y1-y0}" style="display:block">{G}{pic}{svg}</svg>');js.append((f'{work}/{n}_{part}',int((x1-x0)*.75),int((y1-y0)*.75)))
open(f'{work}/shot.js','w').write("const{chromium}=require('/opt/node22/lib/node_modules/playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage();for(const[f,w,h]of "+str([list(j) for j in js])+"){await p.setViewportSize({width:w,height:h});await p.goto('file://'+f+'.html');await p.screenshot({path:f+'.png',omitBackground:true})}await b.close()})()")
subprocess.run(['node',f'{work}/shot.js'],check=True);os.makedirs(f'{root}/art/sleep',exist_ok=True)
for n in BED:
    for part in('bed','quilt'):Image.open(f'{work}/{n}_{part}.png').save(f'{root}/art/sleep/{n}_{part}.webp',quality=88,method=6)
# look at both together
p=im.convert('RGBA').resize((1170,870),Image.LANCZOS)
for n in BED:
    for part in('bed','quilt'):q=Image.open(f'{work}/{n}_{part}.png').convert('RGBA');p.alpha_composite(q,(int(BOX[n][0]*.75),int(BOX[n][1]*.75)))
p.convert('RGB').save(f'{work}/look.png')
