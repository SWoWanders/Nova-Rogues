import base64,json,sys
src,spr,out=sys.argv[1:4]
s=open(src).read()
meta=json.load(open(f'{spr}/nova_meta.json')); meta.pop('palette',None)
b=lambda k:'data:image/webp;base64,'+base64.b64encode(open(f'{spr}/nova_{k}.webp','rb').read()).decode()
s=s.replace('__META__',json.dumps(meta)).replace('__WALK__',b('walk')).replace('__IDLE__',b('idle'))
open(out,'w').write(s); print(out,len(s))
