# art2.py : splits game art into common/ desert/ jungle/ and makes the jungle set (WebP + art_meta.json each)
import json,os,shutil,numpy as np
from PIL import Image,ImageFilter
S='/tmp/w/sets/jungle/';OUT='/tmp/w/gart2/'
old=json.load(open('/tmp/w/gart/art_meta.json'));COMMON=['lark','nebula','sky','skybrass','globe_hollow','globe_brass']
for d in('common','desert','jungle'):os.makedirs(OUT+d,exist_ok=True)
com={k:old[k] for k in COMMON};des={k:v for k,v in old.items() if k not in COMMON}
for k in com:shutil.copy(f'/tmp/w/gart/{k}.webp',OUT+'common')
for k in des:shutil.copy(f'/tmp/w/gart/{k}.webp',OUT+'desert')
jun={}
def save(im,n,q=80,ow=None,to='jungle',m=jun):im.save(f'{OUT}{to}/{n}.webp',quality=q,method=6,alpha_quality=90);m[n]=[im.width,im.height,ow or im.width]
def spr(src,n,maxw,q=80,**k):
    im=Image.open(src).convert('RGBA');ow=im.width
    if im.width>maxw:im=im.resize((maxw,round(im.height*maxw/im.width)),Image.LANCZOS)
    save(im,n,q,ow,**k)
for f,n in dict(exchange='exchange',parts_shop='parts',bank='bank',tavern='tavern',hotel='hotel',tithe_office='tithe',warehouse_a='warehouse',outfitter='outfitter',food_cupboard='food',clinic='clinic',school='school').items():spr(S+f'buildings/{f}.png',n,640)
for i,f in enumerate(['stilt_hut','plank_cabin','houseboat','mushroom_cottage','tree_house','tin_roof_shack','flower_dome','rope_bridge_house']):spr(S+f'homes/{f}.png',f'home{i}',420)
for f,n in dict(palm='palm',jungle_tree='tree',giant_mushrooms='shroom',fern='fern',flower_bush='bush',mossy_boulder='boulder',bamboo_crates='crates',water_barrels='barrels',stall='stall',fish_rack='fishrack',paper_lantern='lamp',rowing_boat='boat',covered_skiff='skiff',log_bench='bench',log_trough='trough',driftwood_totem='totem',broken_fence='fence',nets_and_baskets='nets').items():spr(S+f'props/{f}.png',n,260 if n in('tree','palm','skiff') else 190)
spr(S+'structures/landing_pad.png','pad',900)
b=Image.open(S+'structures/bridge.png').convert('RGBA');w,h=b.size;t=b.crop((0,0,w,int(h*.36)));u=b.crop((0,int(h*.64),w,h))
j=Image.new('RGBA',(w,t.height+u.height));j.paste(t,(0,0));j.paste(u,(0,t.height));save(j.resize((330,round(j.height*330/w)),Image.LANCZOS),'bridge')
def tile(im,n,size,q=74,band=.12):
    a=np.array(im.convert('RGB').resize(size,Image.LANCZOS)).astype(np.float32)
    for ax in(0,1):
        a=np.moveaxis(a,ax,0);s=a.shape[0];k=int(s*band);w=np.linspace(0,1,k)[:,None,None];w=w*w*(3-2*w)
        o=a[:s-k].copy();o[:k]=a[:k]*w+a[s-k:]*(1-w);a=np.moveaxis(o,0,ax)
    save(Image.fromarray(a.clip(0,255).astype(np.uint8)),n,q)
plain=lambda f,n,s,q:save(Image.open(S+f).convert('RGB').resize((s,s),Image.LANCZOS),n,q)   # the packed terrain already tiles
plain('terrain/ground.png','ground',900,70);plain('terrain/road.png','path',620,70);plain('terrain/water.png','water',560,74)
tile(b.crop((150,560,352,1460)),'planks',(202,900))
C='/mnt/project-files/art/characters/'
for f,n in dict(jungle_townsperson_a='frog',jungle_townsperson_b='fisher',colony_dockworker='docker').items():
    im=Image.open(C+f+'/three_quarter.png').convert('RGBA');im=im.crop(im.getchannel('A').point(lambda v:255*(v>40)).getbbox());im=im.resize((round(im.width*220/im.height),220),Image.LANCZOS)
    big=Image.new('RGBA',(im.width+12,232));big.paste(im,(6,6));m=big.getchannel('A').filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(.8))   # an ink outline as heavy as Nova's
    ink=Image.new('RGBA',big.size,(20,14,22,255));ink.putalpha(m);ink.alpha_composite(big);save(ink,'npc_'+n,84)
spr('/tmp/w/sets/space/planet_3.png','globe_moss',420,to='common',m=com)
save(Image.open(S+'backdrops/sky.png').convert('RGB').resize((1600,900),Image.LANCZOS),'skymoss',74,to='common',m=com)
for d,m in(('common',com),('desert',des),('jungle',jun)):
    json.dump(m,open(f'{OUT}{d}/art_meta.json','w'));print(d,len(m),sum(os.path.getsize(f'{OUT}{d}/{f}') for f in os.listdir(OUT+d))//1024,'KB')
