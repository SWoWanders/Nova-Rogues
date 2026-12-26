# art3.py : ice, industrial, neon and station game art, plus townspeople, from the packed sets (art/sets/<world>)
import json,os
from PIL import Image,ImageFilter
OUT='/tmp/w/gart2/';C='/mnt/project-files/art/characters/'
SETS=dict(
 ice=dict(homes='dome_pod curved_cabin container_home twin_pods balcony_house ice_block_hut hatch_house narrow_house',
  props=dict(tall_snowy_fir='tree',small_snowy_fir='firs',ice_crystals='crystal',snow_drift='drift',snowy_rocks='boulder',frost_bush='bush',crates='crates',containers='containers',drums='drums',stall='stall',brazier='brazier',lamp='lamp',snow_rover='rover',bench='bench',ice_fishing_hole='hole',scrap_heap='scrap',broken_fence='fence',loaded_sledge='sledge')),
 industrial=dict(homes='brick_row_house tenement tin_shack pipe_house water_tank_flat boarded_house pigeon_loft_house boiler_home',
  props=dict(dead_tree='tree',acid_weeds='bush',smokestack='stack',steel_tank='tank',slag_heap='slag',rubble='boulder',crates='crates',containers='containers',drums='drums',stall='stall',gothic_lamp='lamp',steam_vent='vent',armoured_truck='rover',bench='bench',hydrant='hydrant',scrap_heap='scrap',barbed_barrier='barrier',eye_billboard='board')),
 neon=dict(homes='bubble_apartment narrow_townhouse porthole_flats stacked_pods garden_terrace noodle_corner diner_home slim_tower',
  props=dict(sculpted_tree='tree',topiary='topiary',chrome_fountain='fountain',hologram_pillar='holo',mushroom_lamp='shroomlamp',tube_lamp='lamp',chrome_crates='crates',violet_containers='containers',waste_bins='bins',noodle_stall='stall',vending_machine='vending',street_sweeper_robot='sweeper',hover_car='rover',bench='bench',charging_post='post',delivery_drone='drone',rope_barrier='rope',swirl_billboard='board')),
 station=dict(homes='escape_pod fuel_tank cargo_flat cockpit_cabin patched_hut porthole_house engine_bell_dome dish_shack',
  props=dict(tree_under_glass='tree',glowing_coral='coral',violet_meteorite='boulder',oxygen_tanks='oxy',vent_stack='vent',antenna_mast='mast',netted_crates='crates',containers='containers',drums='drums',stall='stall',deck_lamp='lamp',robot_repair_stand='robot',cargo_tug='rover',bench='bench',valve_pump='pump',scrap_heap='scrap',hazard_barrier='barrier',tool_chest='chest')))
B=dict(exchange='exchange',parts_shop='parts',bank='bank',tavern='tavern',hotel='hotel',tithe_office='tithe',warehouse_a='warehouse',outfitter='outfitter',food_cupboard='food',clinic='clinic',school='school')
def save(im,d,n,m,q=80,ow=None):im.save(f'{OUT}{d}/{n}.webp',quality=q,method=6,alpha_quality=90);m[n]=[im.width,im.height,ow or im.width]
def spr(src,d,n,m,maxw,q=80):
    im=Image.open(src).convert('RGBA');ow=im.width
    if im.width>maxw:im=im.resize((maxw,round(im.height*maxw/im.width)),Image.LANCZOS)
    save(im,d,n,m,q,ow)
def person(f,d,n,m):
    im=Image.open(C+f+'/three_quarter.png').convert('RGBA');im=im.crop(im.getchannel('A').point(lambda v:255*(v>40)).getbbox())
    im=im.resize((round(im.width*220/im.height),220),Image.LANCZOS);big=Image.new('RGBA',(im.width+12,232));big.paste(im,(6,6))
    a=big.getchannel('A').filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(.8));ink=Image.new('RGBA',big.size,(20,14,22,255));ink.putalpha(a);ink.alpha_composite(big);save(ink,d,n,m,84)
cm=json.load(open(OUT+'common/art_meta.json'));doors={}
for w,o in SETS.items():
    S=f'/tmp/w/sets/{w}/';os.makedirs(OUT+w,exist_ok=True);m={};man={a['file']:a for a in json.load(open(S+'manifest.json'))['assets']};dp={}
    for f,n in B.items():spr(S+f'buildings/{f}.png',w,n,m,640);dp[n]=man[f'buildings/{f}.png']['door_px']
    for i,f in enumerate(o['homes'].split()):spr(S+f'homes/{f}.png',w,f'home{i}',m,420);dp[f'home{i}']=man[f'homes/{f}.png']['door_px']
    for f,n in o['props'].items():spr(S+f'props/{f}.png',w,n,m,250 if n in('tree','firs','rover','fountain') else 190)
    spr(S+'structures/landing_pad.png',w,'pad',m,900)
    b=Image.open(S+'structures/bridge.png').convert('RGBA');W,h=b.size;t=b.crop((0,0,W,int(h*.36)));u=b.crop((0,int(h*.64),W,h));j=Image.new('RGBA',(W,t.height+u.height));j.paste(t,(0,0));j.paste(u,(0,t.height));save(j.resize((330,round(j.height*330/W)),Image.LANCZOS),w,'bridge',m)
    for f,n,s,q in(('ground','ground',900,72),('road','path',620,70),('water','water',560,74)):
        if os.path.exists(S+f'terrain/{f}.png'):save(Image.open(S+f'terrain/{f}.png').convert('RGB').resize((s,s),Image.LANCZOS),w,n,m,q)
    if w=='station':save(Image.open(S+'backdrops/nebula.png').convert('RGB').resize((1600,900),Image.LANCZOS),w,'void',m,76)
    person(f'{w}_townsperson_a',w,'npc_a',m);person(f'{w}_townsperson_b',w,'npc_b',m)
    save(Image.open(S+'backdrops/sky.png').convert('RGB').resize((1600,900),Image.LANCZOS),'common','sky_'+w,cm,74)
    json.dump(m,open(f'{OUT}{w}/art_meta.json','w'));doors[w]=dp
    print(w,len(m),sum(os.path.getsize(f'{OUT}{w}/{f}') for f in os.listdir(OUT+w))//1024,'KB')
for i,k in ((4,'rime'),(5,'cinder'),(6,'vesper')):spr(f'/tmp/w/sets/space/planet_{i}.png','common','globe_'+k,cm,420)
spr('/tmp/w/sets/station/structures/landing_pad.png','common','globe_halfway',cm,420)
person('colony_dockworker','common','npc_docker',cm)
json.dump(cm,open(OUT+'common/art_meta.json','w'));print(json.dumps(doors).replace('"',''))
