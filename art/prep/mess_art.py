"""Cut the ship's mess and broken parts out of their painted sheets.
usage: mess_art.py <folder with mess.png and broken.png> <art/ship>
Each sheet is a rough grid of props on flat green: every blob goes to the prop whose cell its middle is in, so props may lean over a line."""
import os,sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
raw,out=sys.argv[1:3]
SHEETS={'mess':(4,3,['mess_dish1','mess_dish2','mess_dish3','mess_bed1','mess_wash1','mess_wash2','mess_wash3','mess_bed2','mess_dirt1','mess_dirt2','mess_dirt3','mess_web']),
        'broken':(4,2,['broke_belt','broke_clamp','broke_fuse','broke_tube','broke_wire','broke_cord','broke_seam','broke_drip'])}
for sheet,(cols,rows,names) in SHEETS.items():
    a=np.asarray(Image.open(f'{raw}/{sheet}.png').convert('RGB')).astype(np.int16)
    over=a[...,1]-np.maximum(a[...,0],a[...,2])                 # how much greener than anything else
    alpha=np.clip((150-over)/110,0,1)
    g=np.minimum(a[...,1],np.maximum(a[...,0],a[...,2])+6)      # take the green spill off the edges
    im=np.dstack([a[...,0],g,a[...,2],alpha*255]).clip(0,255).astype(np.uint8)
    H,W=alpha.shape;blob,count=nd.label(nd.binary_dilation(alpha>.15,iterations=5))
    cell=np.zeros(count+1,int)-1
    for b,(y,x) in enumerate(nd.center_of_mass(alpha,blob,range(1,count+1)),1):cell[b]=int(y*rows/H)*cols+int(x*cols/W)
    owner=cell[blob]
    for n,name in enumerate(names):
        c=im.copy();c[owner!=n]=0;c=Image.fromarray(c);c=c.crop(c.getchannel('A').point(lambda v:255 if v>40 else 0).getbbox())
        c.thumbnail((230,230),Image.LANCZOS);p=f'{out}/{name}.webp';c.save(p,quality=84,method=6);print(name,c.size,os.path.getsize(p))
