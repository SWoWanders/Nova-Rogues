# ship bays: cut the two painted part sheets, the fork, the bay backdrop and Gimbal's faces into game/art/ship
import subprocess,sys,glob,os
from PIL import Image
D,OUT,SHEET=sys.argv[1:4];os.makedirs(OUT,exist_ok=True)
def cut(f,pre,mn):
    for g in glob.glob(f'{D}/{pre}_*.png'):os.remove(g)
    print(subprocess.run([sys.executable,os.path.dirname(os.path.abspath(__file__))+'/cut.py',f'{D}/{f}',f'{D}/{pre}',str(mn)],capture_output=True,text=True).stdout[-60:]);return sorted(glob.glob(f'{D}/{pre}_*.png'))
def put(f,n,s=200):
    p=Image.open(f);p.thumbnail((s,s),Image.LANCZOS);q=Image.new('RGBA',(s,s));q.paste(p,((s-p.width)//2,(s-p.height)//2));q.save(f'{OUT}/{n}.webp',quality=82,method=6)
A='spool coil prism valve gyro drum'.split();B='nozzle pump plugs fan fieldcoil lens plate cell dish tube dial comb horn board bulb code'.split()
a=cut('parts.png','c',9000);b=cut('parts2.png','s',4000);f=cut('fork.png','f',9000)
assert len(a)==6 and len(b)==16,(len(a),len(b))
for x,n in zip(a+b,A+B):put(x,n)
put(f[0],'fork',220)
Image.open(D+'/bay.png').convert('RGB').resize((900,600),Image.LANCZOS).save(OUT+'/bay.webp',quality=74,method=6)
g=Image.open(SHEET).convert('RGB')
for n,x in(('happy',58),('worried',640),('curious',938)):g.crop((x,772,x+300,772+190)).resize((252,160),Image.LANCZOS).save(f'{OUT}/gimbal_{n}.webp',quality=84)
