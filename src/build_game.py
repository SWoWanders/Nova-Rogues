"""Build the game page.
usage: build_game.py game.src.html <game folder> <out.html> [--single]
The page loads art/<set>/*.webp and sprites/*.webp from beside it. --single puts everything inside one (large) file instead."""
import base64,json,os,sys
src,root,out=sys.argv[1:4];single='--single' in sys.argv
s=open(src).read().replace('/*__CITIES__*/',open(os.path.join(os.path.dirname(os.path.abspath(src)),'cities.js')).read())
s=s.replace('/*__FIT__*/',open(os.path.join(os.path.dirname(os.path.abspath(src)),'fit.js')).read())
s=s.replace('/*__SHIP__*/',open(os.path.join(os.path.dirname(os.path.abspath(src)),'ship.js')).read())
s=s.replace('/*__GUISE__*/',open(os.path.join(os.path.dirname(os.path.abspath(src)),'disguise.js')).read())
s=s.replace('/*__FOLK__*/',open(os.path.join(os.path.dirname(os.path.abspath(src)),'folk.js')).read())
s=s.replace('/*__JON__*/',open(os.path.join(os.path.dirname(os.path.abspath(src)),'jon.js')).read())
s=s.replace('/*__BENNY__*/',open(os.path.join(os.path.dirname(os.path.abspath(src)),'benny.js')).read())
s=s.replace('/*__WILL__*/',open(os.path.join(os.path.dirname(os.path.abspath(src)),'will.js')).read())
s=s.replace('/*__ZEV__*/',open(os.path.join(os.path.dirname(os.path.abspath(src)),'zev.js')).read())
s=s.replace('/*__MAREN__*/',open(os.path.join(os.path.dirname(os.path.abspath(src)),'maren.js')).read())
s=s.replace('/*__LOYAL__*/',open(os.path.join(os.path.dirname(os.path.abspath(src)),'loyalty.js')).read())
s=s.replace('/*__LIBERTY__*/',open(os.path.join(os.path.dirname(os.path.abspath(src)),'liberty.js')).read())
s=s.replace('/*__MOSS__*/',open(os.path.join(os.path.dirname(os.path.abspath(src)),'moss.js')).read())
s=s.replace('/*__THAW__*/',open(os.path.join(os.path.dirname(os.path.abspath(src)),'thaw.js')).read())
s=s.replace('/*__FORGE__*/',open(os.path.join(os.path.dirname(os.path.abspath(src)),'forge.js')).read())
s=s.replace('/*__DARK__*/',open(os.path.join(os.path.dirname(os.path.abspath(src)),'dark.js')).read())
s=s.replace('/*__AWAY__*/',open(os.path.join(os.path.dirname(os.path.abspath(src)),'away.js')).read())
s=s.replace('/*__DOME__*/',open(os.path.join(os.path.dirname(os.path.abspath(src)),'dome.js')).read())
s=s.replace('/*__ROOMS__*/',open(os.path.join(os.path.dirname(os.path.abspath(src)),'rooms.js')).read())
s=s.replace('/*__SLEEP_JS__*/',open(os.path.join(os.path.dirname(os.path.abspath(src)),'sleep.js')).read())
s=s.replace('/*__GIMBAL_JS__*/',open(os.path.join(os.path.dirname(os.path.abspath(src)),'gimbal.js')).read())
s=s.replace('/*__SNOW_JS__*/',open(os.path.join(os.path.dirname(os.path.abspath(src)),'snow.js')).read())
s=s.replace('/*__SCIFI_JS__*/',open(os.path.join(os.path.dirname(os.path.abspath(src)),'scifi.js')).read())
s=s.replace('/*__GUIDE__*/',open(os.path.join(os.path.dirname(os.path.abspath(src)),'guide.js')).read())
s=s.replace('/*__GLOW_JS__*/',open(os.path.join(os.path.dirname(os.path.abspath(src)),'glow.js')).read())
s=s.replace('/*__KARAOKE_JS__*/',open(os.path.join(os.path.dirname(os.path.abspath(src)),'karaoke.js')).read())
s=s.replace('/*__MUGGING__*/',open(os.path.join(os.path.dirname(os.path.abspath(src)),'mugging.js')).read())
s=s.replace('/*__THEME_JS__*/',open(os.path.join(os.path.dirname(os.path.abspath(src)),'theme.js')).read())
load=lambda p:json.load(open(os.path.join(root,p)))
SMALL=24000   # pictures under this many bytes go inside the page: an artifact version holds at most 512 files
def bare(f):   # a WebP without the content-credentials label that the shared folder adds to it (about 6 KB)
    b=open(f,'rb').read();out=b'';i=12
    while i+8<=len(b):
        n=int.from_bytes(b[i+4:i+8],'little');e=i+8+n+n%2
        if b[i:i+4]!=b'C2PA':out+=b[i:e]
        i=e
    return b'RIFF'+(len(out)+4).to_bytes(4,'little')+b'WEBP'+out if b[:4]==b'RIFF' else b
def url(p):
    f=os.path.join(root,p)
    return 'data:image/webp;base64,'+base64.b64encode(bare(f)).decode() if single or len(bare(f))<SMALL else p
def put(k,v):
    global s
    assert k in s,k; s=s.replace(k,v)
put('__THEME__','data:audio/mpeg;base64,'+base64.b64encode(open(os.path.join(root,'music/nova-rogues-theme.mp3'),'rb').read()).decode() if single else 'music/nova-rogues-theme.mp3')
put('__GIM_VOICE__',json.dumps({f[:-4]:base64.b64encode(open(os.path.join(root,'sounds/gimbal',f),'rb').read()).decode() for f in sorted(os.listdir(os.path.join(root,'sounds/gimbal'))) if f.endswith('.mp3')},separators=(',',':')))   # Gimbal's voice, always inside the page
put('__SNOW_STEPS__',json.dumps({f[:-4]:base64.b64encode(open(os.path.join(root,'sounds/snow',f),'rb').read()).decode() for f in sorted(os.listdir(os.path.join(root,'sounds/snow'))) if f.endswith('.mp3')},separators=(',',':')))   # footsteps on snow, always inside the page
put('__GROUND_STEPS__',json.dumps({f[:-4]:base64.b64encode(open(os.path.join(root,'sounds/steps',f),'rb').read()).decode() for f in sorted(os.listdir(os.path.join(root,'sounds/steps'))) if f.endswith('.mp3')},separators=(',',':')))   # footsteps on other ground, always inside the page
put('__SCIFI__',json.dumps({f[:-4]:base64.b64encode(open(os.path.join(root,'sounds/scifi',f),'rb').read()).decode() for f in sorted(os.listdir(os.path.join(root,'sounds/scifi'))) if f.endswith('.mp3')},separators=(',',':')))   # sci-fi sound effects, always inside the page
meta=load('sprites/nova_meta.json');meta.pop('palette',None)
put('__META__',json.dumps(meta));put('__WALK__',url('sprites/nova_walk.webp'));put('__IDLE__',url('sprites/nova_idle.webp'))
mm,ms={},{}
for m in ('sluggo','mugger_one','mugger_two'):
    mm[m]=load(f'sprites/{m}_meta.json');mm[m].pop('palette',None)
    ms[m]={k:url(f'sprites/{m}_{k}.webp') for k in ('walk','idle','alert') if os.path.exists(f'{root}/sprites/{m}_{k}.webp')}
put('__MUG_META__',json.dumps(mm));put('__MUG_SRC__',json.dumps(ms))
put('__MUG_PAIR_META__',json.dumps(load('sprites/mug_pair_meta.json'),separators=(',',':')))
put('__MUG_PAIR_SRC__',json.dumps({f[:-5]:url('sprites/mug/'+f) for f in sorted(os.listdir(os.path.join(root,'sprites/mug'))) if f.endswith('.webp')},separators=(',',':')))
SETS=dict(common='common',hollow='desert',moss='jungle',rime='ice',cinder='industrial',vesper='neon',halfway='station')
am={k:load(f'art/{d}/art_meta.json') for k,d in SETS.items()}
put('__ART_META__',json.dumps(am));put('__ART_SRC__',json.dumps({k:{n:url(f'art/{d}/{n}.webp') for n in am[k]} for k,d in SETS.items()}))
put('__GLOW__',open(os.path.join(os.path.dirname(os.path.abspath(src)),'glow_data.json')).read())
put('__SHIP_ART__',json.dumps({f[:-5]:url('art/ship/'+f) for f in sorted(os.listdir(os.path.join(root,'art/ship'))) if f.endswith('.webp')}))
put('__OUTFIT_ART__',json.dumps({f[:-5]:url('art/outfit/'+f) for f in sorted(os.listdir(os.path.join(root,'art/outfit'))) if f.endswith('.webp')}))
put('__OUTFIT_SPR__',json.dumps({k:{n:url(f'sprites/{"trooper" if k=="trooper" else "nova_"+k}_{n}.webp') for n in ('walk','idle')} for k in ('docker','trader','local','clerk','trooper')}))
fm=load('sprites/folk/folk_meta.json')
for k in fm:
    for a in ('walk','idle','play'):
        if a!='play' or os.path.exists(f'{root}/sprites/folk/{k}_play.webp'):fm[k][a]=url(f'sprites/folk/{k}_{a}.webp')
put('__FOLK_META__',json.dumps(fm))
put('__JON_CRATE__',json.dumps(url('sprites/folk/crate_flour.webp')))
put('__JON_FACE__',json.dumps({f:url(f'sprites/folk/face_big_jon_{f}.webp') for f in ('steady','laugh','stern')}))
put('__BENNY_FACE__',json.dumps({f:url(f'sprites/folk/face_brother_benny_{f}.webp') for f in ('laugh','frown','gentle')}))
put('__WILL_FACE__',json.dumps({f:url(f'sprites/folk/face_will_{f}.webp') for f in ('grin','alert','sheepish')}))
put('__ZEV_FACE__',json.dumps({f:url(f'sprites/folk/face_zev_{f}.webp') for f in ('smile','sly')}))
put('__MAREN_FACE__',json.dumps({f:url(f'sprites/folk/face_lady_maren_{f}.webp') for f in ('confident','thinking','exasperated')}))
put('__LIB_FACE__',json.dumps({w:{f:url(f'sprites/folk/face_{w}_{f}.webp') for f in (('cold','sneer','anger') if w=='warden_kess' else ('sleepy','happy','other'))} for w in ('baker','well_digger','lamplighter','bell_ringer','surveyor','warden_kess')}))
put('__LIB_ART__',json.dumps({k:url(f'art/story/{k}.webp') for k in ('pod','paper')}))
put('__RIV_FACE__',json.dumps({w:{f:url(f'sprites/folk/face_{w}_{f}.webp') for f in fs} for w,fs in {'lock_keeper':('grin','wary','sing'),'ferryman':('sly','haggle','worry'),'tithe':('bored','smug','panic')}.items()}))
put('__RIV_ART__',json.dumps({k:url(f'art/story/{k}.webp') for k in ('river_low','river_high','sluice','raft','boat_nova','boat_launch','b_water','b_log','b_turtle','b_rock','b_sand','b_lily','b_lantern','b_jar','b_buoy')}))
put('__TH_FACE__',json.dumps({w:{f:url(f'sprites/folk/face_{w}_{f}.webp') for f in fs} for w,fs in {'boiler_keeper':('laugh','squint','flat'),'sledge_driver':('smile','puzzled','shiver'),'tithe':('bored','smug','panic')}.items()}))
put('__TH_ART__',json.dumps({k:url(f'art/story/{k}.webp') for k in ('rime_cold','rime_thaw','rime_depot','old_cold','old_warm',*('k_'+q for q in 'hut flag cairn rock beast crevasse drift wreck depot heart sign mobile snow'.split()))}))
put('__AW_FACE__',json.dumps({w:{f:url(f'sprites/folk/face_{w}_{f}.webp') for f in fs} for w,fs in {'registrar':('calm','sly','startled'),'diver':('wry','doubt','proud')}.items()}))
put('__AW_ART__',json.dumps({**{k:url(f'art/story/{k}.webp') for k in ('halfway_ticket','halfway_roll','halfway_away',*('h_'+q for q in 'plate plateB vent dish crate pin shut open nova'.split()),*('w_'+q for q in 'city ship1 ship2 ship3 booth jaw cone warden'.split()))},'rock':url('art/station/boulder.webp')}))
put('__DK_FACE__',json.dumps({w:{f:url(f'sprites/folk/face_{w}_{f}.webp') for f in fs} for w,fs in {'astronomer':('disdain','amused','shocked'),'arcade_keeper':('attentive','flustered','delighted')}.items()}))
put('__DK_ART__',json.dumps({**{k:url(f'art/story/{k}.webp') for k in ('vesper_lit','vesper_projector','vesper_dark',*('o_'+q for q in 'floor wall desk cabinet shut open switch lamp'.split()))},'sweeper':url('art/neon/sweeper.webp')}))
put('__FG_FACE__',json.dumps({w:{f:url(f'sprites/folk/face_{w}_{f}.webp') for f in fs} for w,fs in {'bell_founder':('tired','defiant','smile'),'tunneller':('sniff','cheer','alarm'),'tithe':('bored','smug','panic')}.items()}))
put('__FG_ART__',json.dumps({**{k:url(f'art/story/{k}.webp') for k in ('cinder_tired','cinder_vault','cinder_sunday',*('f_'+q for q in 'hall anvil hearth press desk lump bar rivet sheet tongue'.split()),*('d_'+q for q in 'floor wall plate gate cart stones stairs lamp'.split()))},'clerk':url('sprites/folk/tithe_clerk_cinder_idle.webp')}))
put('__DM_FACE__',json.dumps({'hester':url('sprites/folk/face_lamplight_organiser_kind.webp'),'boss':url('sprites/folk/face_drain_boss_wry.webp')}))
put('__DM_ART__',json.dumps({k:url(f'art/story/{k}.webp') for k in ('vesperhold_dome','vesperhold_hall',*('v_'+q for q in 'floor wall water hatch vent panel sluice lantern drone drone_ok satchel valve chalk junk boss cell'.split()))}|{'dome':url('art/story/vesperhold_dome.webp'),'hall':url('art/story/vesperhold_hall.webp')}))
put('__FORGE_SPR__',url('sprites/nova_forge.webp'))
put('__SKI_SPR__',url('sprites/nova_ski.webp'))
put('__ROOM_ART__',json.dumps({f[:-5]:url('art/rooms/'+f) for f in sorted(os.listdir(os.path.join(root,'art/rooms'))) if f.endswith('.webp')}))
put('__SLEEP_ART__',json.dumps({f[:-5]:url('art/sleep/'+f) for f in sorted(os.listdir(os.path.join(root,'art/sleep'))) if f.endswith('.webp')}))
from PIL import Image
def size(f):
    with Image.open(f) as i:return list(i.size)
put('__SHEETS__',json.dumps({os.path.relpath(os.path.join(d,f),root+'/sprites')[:-5].replace(os.sep,'/'):size(os.path.join(d,f)) for d,_,fs in sorted(os.walk(root+'/sprites')) for f in sorted(fs) if f.endswith('.webp') and not f.startswith('face_')},separators=(',',':')))
put('__GIMBAL__',json.dumps(dict(src=url('sprites/gimbal_idle.webp'),meta=load('sprites/gimbal_meta.json'))))
open(out,'w').write(s);print(out,len(s))
