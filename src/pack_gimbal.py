from PIL import Image
import json
i=Image.open('/tmp/r/gi/gimbal_idle.png');W,H=288,360;C,R=i.width//W,i.height//H
bb=[9e9,9e9,0,0]
for r in range(R):
  for c in range(C):
    b=i.crop((c*W,r*H,c*W+W,r*H+H)).getbbox();bb=[min(bb[0],b[0]),min(bb[1],b[1]),max(bb[2],b[2]),max(bb[3],b[3])]
x0,y0=(bb[0]//3-1)*3,(bb[1]//3-1)*3;w,h=(-(-(bb[2]-x0)//3)+1)*3,(-(-(bb[3]-y0)//3)+1)*3
S=2;cw,ch=w//3*S,h//3*S
o=Image.new('RGBA',(cw*C,ch*R))
for r in range(R):
  for c in range(C):o.paste(i.crop((c*W+x0,r*H+y0,c*W+x0+w,r*H+y0+h)).convert('RGBa').resize((cw,ch),Image.LANCZOS).convert('RGBA'),(c*cw,r*ch))
o.save('/tmp/r/out/gimbal.webp',quality=92)
json.dump(dict(W=cw,H=ch,px=(48-x0//3)*S,py=(104-y0//3)*S,k=1/S,frames=C,fps=24),open('/tmp/r/out/gimbal.json','w'));print(o.size,open('/tmp/r/out/gimbal.json').read())
p=Image.new('RGB',(cw*8,ch),'#c79a6a')
for r in range(8):q=o.crop((0,r*ch,cw,r*ch+ch));p.paste(q,(r*cw,0),q)
p.save('/tmp/r/gi/p.png')
