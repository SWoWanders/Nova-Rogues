"""finish.py <work folder> <streets|shots|preview>"""
import sys,os,re,subprocess,threading,tempfile,shutil
R,what=sys.argv[1:3];T=R+'/tools'
if what=='streets':   # the numbers from src/test_streets.js, run inside our own test page
    s=open(R+'/repo/src/test_streets.js',encoding='utf8').read();i=s.index('p.evaluate(([k,secs])=>')+len('p.evaluate(');j=s.index(',[k,secs]);',i);fn=s[i:j]
    h=open(R+'/repo/_test.html',encoding='utf8').read();a=h.index("if(part==='moves'){")
    add="if(part==='streets'){const F="+fn+";for(const k of Q.get('k').split(',')){const r=F([k,60]);const n=Object.values(r.stuck).reduce((a,c)=>a+c,0);await ok(k+': nobody walks in place',!n&&!r.skate);await say(k+' '+r.notice+' chases, '+r.grab+' grabs in 60 s')}}\n "
    if "part==='streets'" not in h:open(R+'/repo/_test.html','w',encoding='utf8',newline='\n').write(h[:a]+add+h[a:])
if what=='shots':
    sys.argv=['run.py'];src=open(T+'/run.py',encoding='utf8').read();src=src[:src.index('tmp=tempfile')].replace('    def do_POST(s):','    def do_GET(s):\n        if s.path=='+repr('/wait')+':done.wait(30);s.send_response(204);s.end_headers();return\n        super().do_GET()\n    def do_POST(s):');g={'__file__':T+'/run.py','__name__':'x'};exec(src,g);port=g['port']
    h=open(R+'/repo/_test.html',encoding='utf8').read();a=h.index("if(part==='moves'){")
    if "part==='pose'" not in h:
        h=h.replace('<script>(async()=>{','<script>if(/part=pose/.test(location.search))document.write("<img src=/wait width=1 height=1 style=position:absolute>")</script><script>(async()=>{',1);a=h.index("if(part==='moves'){");h=h[:a]+"if(part==='pose'){const ty=Q.get('ty');await load(ty,Q.get('g'));const m=near(ty,+Q.get('side'),45);startMugging(Q.get('kind'),m);PUMP(+Q.get('n'));addEventListener('resize',()=>PUMP(1));await save('x.png',cv)}\n "+h[a:];open(R+'/repo/_test.html','w',encoding='utf8',newline='\n').write(h)
    for name,size,q in [('desktop_hold','1100,760','ty=sluggo&kind=headlock&side=-1&n=62'),('desktop_weapon','1100,760','ty=mugger_one&kind=threat&side=1&n=92'),('phone_hold','500,860','ty=mugger_two&kind=headlock&side=1&n=66')]:
        g['done'].clear();tmp=tempfile.mkdtemp(prefix='celshot');f=f'{R}/out/shot_{name}.png'
        subprocess.run([r'C:\Program Files\Google\Chrome\Application\chrome.exe','--headless=new','--no-first-run','--disable-extensions','--hide-scrollbars','--window-size='+size,'--user-data-dir='+tmp,'--timeout=30000','--screenshot='+f,f'http://127.0.0.1:{port}/repo/_test.html?part=pose&{q}'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,timeout=40)
        shutil.rmtree(tmp,ignore_errors=True);print(name,os.path.exists(f),flush=True)
if what=='preview':
    import json
    from PIL import Image
    M=json.load(open(R+'/repo/sprites/mug_pair_meta.json'));W,H=250,190;S=1.55
    names=[(m,k) for k in ('hold','threat') for m in ('mugger_two','mugger_one','sluggo')];im={n:Image.open(f'{R}/repo/sprites/mug/{n[0]}_{n[1]}.webp').convert('RGBA') for n in names}
    def seq(m):
        a,b=m['loop'];e=m['end'];one=list(range(0,b))+list(range(a,b))
        return one+list(range(b,e+1))+[e]*10+one+list(range(e+1,m['n']))+[m['n']-1]*10
    sq={n:seq(M['_'.join(n)]) for n in names};L=max(map(len,sq.values()));fr=[]
    for t in range(L):
        o=Image.new('RGBA',(W*3,H*2),(196,146,104,255))
        for i,n in enumerate(names):
            m=M['_'.join(n)];f=sq[n][min(t,len(sq[n])-1)];w,h=m['w']*2,m['h']*2;c=im[n].crop((f%m['cols']*w,f//m['cols']*h,f%m['cols']*w+w,f//m['cols']*h+h)).resize((round(m['w']*S),round(m['h']*S)),Image.LANCZOS)
            o.alpha_composite(c,(i%3*W+(W-c.width)//2,i//3*H+H-c.height-8))
        fr.append(o.convert('RGB'))
    pal=Image.new('RGB',(W*3,H*2*4));[pal.paste(fr[k],(0,q*H*2)) for q,k in enumerate((10,50,75,95))];pal=pal.quantize(255)
    g=[f.quantize(palette=pal,dither=Image.Dither.NONE) for f in fr];g[0].save(R+'/out/mugging-preview.gif',save_all=True,append_images=g[1:],duration=40,loop=0,optimize=False)
    print(L,'frames',os.path.getsize(R+'/out/mugging-preview.gif')//1024,'KB')
