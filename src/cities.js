/* =====================================================================
   The four newer walkable cities: layout, prices, people and local jobs.
   Included into game.src.html by build_game.py at the CITIES marker.
   All names here are working names until SWoWanders picks them.
   ===================================================================== */
const rect=(cx,cy,len,flat,w=176,walk=78)=>({cx,cy,len,flat,w,walk});   // a bridge given directly; flat = runs left to right
const circlePts=(cx,cy,rx,ry=rx,n=40)=>Array.from({length:n+1},(_,i)=>[Math.round(cx+Math.cos(i/n*Math.PI*2)*rx),Math.round(cy+Math.sin(i/n*Math.PI*2)*ry)]);
const row=(img,xs,y,w)=>xs.map(x=>[img,x,y,w,1]);
const lamps=(...p)=>p.map(([x,y])=>['lamp',x,y,54,1]);

/* ---- ice: a town wrapped round a frozen lake ---- */
CITY.rime={W:{w:3600,h:2880},ship:{x:378,y:180},seed:3310,flow:0,
  theme:{pal:['#7fb8f0','#b48cf0','#f08ccf','#5fd0d8','#4a6fd0','#e8f4ff','#8a5fc0'],glaze:'rgba(96,120,176,.30)',dust:['#f4f8ff','#cfe0ff'],bank:'#dfeaff',pathGlaze:'rgba(150,170,222,.30)',edge:'#f6faff',edgeW:9,edgeInk:'rgba(90,110,170,.55)',bite:7},
  roadsH:[],roadsV:[],
  rivers:[{lake:1,cx:2050,cy:1560,rx:610,ry:370,seed:1.3},river('h',1610,62,22,190,.5,2560,1e4)],
  bridges:[{r:1,at:2860,w:176,walk:78}],
  paths:[[[440,800],[560,880],[760,930],[1040,980],[1290,985],[1660,975],[2050,960],[2450,975],[2800,990],[3180,990],[3500,1010]],
    circlePts(2050,1560,810,585,44),[[1040,980],[1052,1300],[1030,1640],[1046,2040],[1036,2400],[1044,2716]],
    [[120,2716],[640,2712],[1044,2716],[1420,2708],[1980,2714],[2560,2708],[3130,2714],[3490,2720]],[[1700,2090],[1694,2300],[1690,2520],[1696,2710]],[[2256,2120],[2262,2330],[2254,2520],[2258,2710]],[[2836,1700],[2846,2050],[2838,2400],[2842,2710]],
    [[1040,1460],[850,1470],[700,1446]],[[1040,2010],[850,2016],[640,1996]],[[2850,1300],[3080,1330],[3280,1320]],[[2846,1990],[3060,2010],[3280,2004]]],
  doorPx:{exchange:125,parts:113,bank:143,tavern:122,hotel:103,tithe:113,warehouse:175,outfitter:113,food:128,clinic:135,school:120,home0:100,home1:90,home2:85,home3:85,home4:75,home5:85,home6:115,home7:90},
  bld:B0=>[B0('exchange','Commodity Exchange',1500,880,.56),B0('hotel','Hotel',2050,870,.70),B0('tavern','Tavern',2600,880,.36),B0('bank','Bank',3140,890,.46),
    B0('parts','Ship Parts Shop',690,1410,.53),B0('school','School',640,1956,.50),B0('warehouse','Cold Store',620,2560,.40),
    B0('clinic','Clinic',1390,2620,.70),B0('food','Glasshouse',1980,2620,.60),B0('outfitter','Non-Lethal Outfitter',2550,2620,.50),B0('tithe','Tithe Office',3140,2620,.58)],
  decor:()=>grow([['home0',1240,420],['home1',1660,360],['home5',2370,400],['home3',2830,360],['home2',3330,400],['home4',3300,1290],['home6',3240,1970],['home7',3480,1300],['home1',230,1330],['home0',220,1930],['home5',170,2500],['home3',3270,2280],
    ['stall',1330,900,1,0],['stall',1230,900,126,1],['stall',1790,890,120,1],['brazier',1810,1010,60,1],['brazier',1300,1090,60,1],['stall',2330,890,120,1],['crates',2870,900,84,1],['sledge',3370,1090,140,1],
    ['hole',1800,1480,120,1],['hole',2180,1640,110,1],['hole',2010,1770,110,1],['sledge',2330,1450,130,1],['hole',1620,1610,104,1],['drift',2440,1640,120,1],
    ['rover',780,1040,176,1],['drums',860,700,84,1],['crates',800,560,84,1],['containers',820,300,130,1],['drums',90,740,80,1],['scrap',930,1540,110,1],['crates',400,1450,84,1],['containers',310,2600,130,1],['crates',905,2590,84,1],['rover',930,2220,170,1],
    ['bench',2050,1075,104,1],['bench',1500,1140,1,0],['bench',2560,1160,1,0],['bench',1180,2610,1,0],['brazier',1694,2230,1,0],['brazier',1790,2650,56,1],['brazier',2320,2650,56,1],['stall',2900,2560,1,0],['fence',300,2820,120,1],['fence',440,2820,120,1],['sledge',2790,2640,1,0],
    ...lamps([1140,930],[1690,920],[2260,920],[2850,930],[3380,950],[970,1300],[970,1760],[970,2300],[1180,1500],[1240,1960],[1640,2420],[2320,2420],[2900,2400],[2900,1300],[2940,1560],[1200,2660],[3380,2660])]
    .filter(d=>d[3]!==1),{seed:88,max:300,kinds:[['tree',150],['tree',130],['firs',170],['firs',140],['crystal',84],['crystal',110],['drift',120],['boulder',120],['bush',88]],tall:['tree','firs'],edge:['firs','tree']}),
  districts:[{n:'Landing Field',x:0,y:0,w:900,h:1120},{n:'Aurora Row',x:900,y:0,w:2700,h:1060},{n:'Lakeside',x:1150,y:1060,w:1800,h:1130},{n:'West Drifts',x:0,y:1120,w:1150,h:1760},{n:'East Drifts',x:2950,y:1060,w:650,h:1130},{n:'South Terraces',x:1150,y:2190,w:2450,h:690}],
  risky:(x,y)=>y>2200||(x<960&&y>1100),
  npc:[['npc_a',2150,1050,88,['The lake sings at night. It is only the ice moving. Mostly.','We cut Fuel out of the deep ice. Everybody else has to buy it.']],
    ['npc_b',1330,1050,80,['Bring Food if you have it. You cannot eat ice, and we have checked.','Keep to the lamps after dark. The South Terraces are not friendly.']],
    ['npc_a',1840,2690,84,['The glasshouse is the only green thing for a thousand miles. Wipe your boots.']],['npc_docker',860,2650,84,['Cold Store crates never go off. Nobody can say what is in half of them.']]]};

/* ---- industrial: a smoke city on a grid, split by a canal ---- */
CITY.cinder={W:{w:3500,h:3340},ship:{x:348,y:150},seed:7741,flow:12,waterTint:'rgba(120,200,40,.06)',
  theme:{pal:['#e0702a','#8a3aa0','#9ac020','#c23a2a','#3a6a70','#e0a030','#5a2a6a'],glaze:'rgba(190,136,112,.28)',vivid:1,dust:['#6a4a3a','#4a3a44'],bank:'#77706e',lanes:0,road:'rgba(18,14,24,.10)',walk:'rgba(226,202,184,.46)'},
  roadsH:[[1000,1090],[1900,1990],[2690,2780]],roadsV:[[860,950],[2490,2580]],
  rivers:[river('v',1730,92,24,380,.8)],
  bridges:[{r:0,at:1045,w:190,walk:84},{r:0,at:1945,w:190,walk:84},{r:0,at:2735,w:190,walk:84}],
  yards:[[960,890,640,104],[1870,890,610,104],[2590,830,880,164],[960,1540,640,354],[1870,1540,610,354],[30,1796,820,100],[2590,1796,880,100],[30,2576,820,110],[960,2576,640,110],[1870,2576,610,110],[2590,2576,880,110],[30,3246,3440,70]],
  doorPx:{exchange:115,parts:120,bank:150,tavern:117,hotel:115,tithe:143,warehouse:150,outfitter:118,food:123,clinic:140,school:135,home0:70,home1:62,home2:85,home3:80,home4:82,home5:90,home6:95,home7:80},
  bld:B0=>[B0('exchange','Commodity Exchange',1280,900,.72),B0('bank','Bank',2170,900,.42),B0('tithe','Tithe Citadel',3030,840,.66),
    B0('parts','Ship Parts Shop',560,1800,.48),B0('tavern','Tavern',1280,1560,.49),B0('hotel','Hotel',2170,1560,.725),B0('warehouse','Foundry Yard',2880,1800,.50),
    B0('food','Soup Hall',520,2580,.37),B0('clinic','Clinic',1280,2580,.57),B0('school','School',2170,2580,.595),B0('outfitter','Non-Lethal Outfitter',2860,2580,.40)],
  decor:()=>grow([['home5',150,1800],['home6',3300,1800],['home0',170,2580],['home0',3240,2580],['home7',3300,1420],
    ['home0',150,3250],['home1',450,3250],['home5',760,3250],['home6',1080,3250],['home0',1390,3250],['home1',2010,3250],['home7',2350,3250],['home2',2710,3250],['home0',3010,3250],['home4',3300,3250],
    ['barrier',2660,960,130,1],['barrier',2800,960,130,1],['barrier',3270,960,130,1],['barrier',3405,960,130,1],['board',2700,560,120,1],['board',3390,560,120,1],['rover',3370,860,190,1],
    ['stall',1040,1660,130,1],['stall',1200,1700,130,1],['stall',1460,1690,130,1],['stall',1940,1690,130,1],['stall',2110,1710,130,1],['stall',2360,1680,130,1],['bench',1330,1830,100,1],['bench',2240,1840,100,1],['hydrant',1000,1840,44,1],['hydrant',2440,1830,44,1],['crates',1560,1650,84,1],
    ['containers',110,860,140,1],['containers',270,900,140,1],['crates',120,960,1,0],['drums',780,820,84,1],['crates',770,300,84,1],['scrap',760,560,120,1],['drums',80,300,1,0],
    ['stack',70,1420,60,1],['stack',160,1390,60,1],['stack',250,1420,60,1],['tank',420,1330,130,1],['tank',600,1290,130,1],['slag',740,1330,130,1],['tank',2690,1290,130,1],['stack',2830,1300,60,1],['stack',2910,1280,60,1],['stack',2990,1300,60,1],['slag',3120,1330,140,1],['vent',800,1620,56,1],
    ['slag',2690,1880,1,0],['containers',2660,1880,1,0],['vent',1000,1380,54,1],['vent',2440,1340,54,1],['board',1010,560,110,1],['vent',1560,540,54,1],['tank',2420,480,120,1],['stack',1880,560,56,1],['stack',1960,540,56,1],
    ['scrap',820,2200,110,1],['slag',400,2130,1,0],['tank',90,2200,1,0],['rover',2700,2130,180,1],['crates',3400,2660,84,1],['drums',1540,2640,80,1],['scrap',2440,2640,1,0],['barrier',1080,2120,120,1],['board',2010,2160,110,1],
    ...lamps([830,980],[980,980],[1560,980],[1880,980],[2460,980],[2620,1110],[830,1880],[980,1880],[1570,1880],[1890,1880],[2460,1880],[2620,1880],[3440,1120],[830,2670],[980,2670],[1570,2670],[2460,2670],[2620,2670],[400,2670],[3180,2670],[400,1120],[600,3280],[1550,3280],[2180,3280],[3160,3280])]
    .filter(d=>d[3]!==1),{seed:414,max:215,kinds:[['tree',130],['tree',110],['bush',84],['bush',70],['boulder',96],['scrap',96],['slag',104]],tall:['tree'],edge:['tree']}),
  districts:[{n:'Smelter Field',x:0,y:0,w:905,h:1045},{n:'Furnace Market',x:905,y:0,w:1630,h:1045},{n:'Citadel Gate',x:2535,y:0,w:965,h:1045},{n:'Boiler Yards',x:0,y:1045,w:905,h:900},{n:'Lantern Court',x:905,y:1045,w:1630,h:900},{n:'Foundry Side',x:2535,y:1045,w:965,h:900},{n:'Soot Row',x:0,y:1945,w:3500,h:790},{n:'Tenement Line',x:0,y:2735,w:3500,h:605}],
  risky:(x,y)=>y>2000||(y>1100&&(x<850||x>2590)),
  npc:[['npc_b',1300,1770,64,['I dug under half this city. The other half is held up by paperwork.','Parts are cheap here. We make more scrap than bread.']],
    ['npc_a',2060,1810,82,['The furnaces run day and night. The Citadel likes the light.','Bring Medicine. Everyone on Soot Row has the same cough.']],
    ['npc_b',700,2660,64,['Soup is free. Seconds are a conversation.']],['npc_a',2480,3290,1,[]],['npc_docker',2700,1850,84,['Foundry crates are still warm. That is how you know they are fresh.']]].filter(n=>n[4].length)};

/* ---- neon: a round plaza with a ring canal ---- */
CITY.vesper={W:{w:3600,h:3120},ship:{x:358,y:150},seed:6120,flow:14,
  theme:{pal:['#2fd3e8','#d63ac0','#6a4af0','#f05a9a','#2a5ad0','#8a3af0','#20a0a0'],glaze:'rgba(96,74,150,.26)',dust:['#5a4a90','#7a4aa0'],bank:'#8f88b0',pathGlaze:'rgba(120,104,190,.30)',pathW:112,edge:'#ff5fd0',edgeW:3,edgeGlow:1,bite:0,plaza:'rgba(190,176,240,.40)'},
  roadsH:[],roadsV:[],
  rivers:[{ring:1,cx:1800,cy:1560,r0:730,r1:870}],
  bridges:[rect(1000,1560,216,1),rect(2600,1560,216,1),rect(1800,2360,216,0)],
  plazas:[[1800,1560,712]],
  paths:[circlePts(1800,1560,985,985,60),[[420,790],[520,850],[760,900],[1000,985]],[[820,1560],[620,1552],[470,1560],[120,1556]],[[2780,1560],[3000,1552],[3230,1560],[3500,1556]],
    [[1180,620],[1240,720],[1320,720]],[[2420,620],[2360,720],[2290,710]],[[2480,870],[2700,800],[3060,770],[3480,780]],[[1060,2210],[860,2330],[470,2420],[120,2430]],[[2540,2210],[2740,2330],[3130,2420],[3500,2430]],
    [[1800,2540],[1806,2700],[1800,3000]],[[120,3010],[700,3004],[1800,3010],[2900,3004],[3500,3010]],[[470,2420],[480,2700],[476,3008]],[[3130,2420],[3120,2700],[3128,3006]]],
  doorPx:{exchange:115,parts:116,bank:158,tavern:130,hotel:110,tithe:122,warehouse:165,outfitter:135,food:135,clinic:130,school:133,home0:110,home1:105,home2:113,home3:112,home4:135,home5:123,home6:130,home7:110},
  bld:B0=>[B0('exchange','Commodity Exchange',1800,1400,.70),B0('tavern','Tavern',1440,1980,.44),B0('bank','Bank',2160,1980,.42),
    B0('parts','Ship Parts Shop',1180,560,.565),B0('hotel','Hotel',1800,520,.66),B0('outfitter','Non-Lethal Outfitter',2420,560,.49),B0('tithe','Tithe Office',3060,700,.54),
    B0('food','Roof Garden Kitchen',470,1490,.60),B0('warehouse','Freight Vault',3230,1490,.55),B0('school','Observatory School',470,2350,.62),B0('clinic','Clinic',3130,2350,.53)],
  decor:()=>grow([['home0',780,2940],['home7',1040,2940],['home4',1360,2940],['home5',2080,2940],['home2',2390,2940],['home1',2690,2940],['home6',2960,2940],['home3',230,2940],['home0',3400,2940],['home1',120,1490],['home7',3540,1490],['home3',90,2360],['home5',3480,2360],['home1',3420,700],
    ['fountain',1800,1720,190,1],['holo',1560,1500,64,1],['holo',2040,1500,64,1],['bench',1660,1640,1,0],['bench',1620,1760,120,1],['bench',1980,1760,120,1],['topiary',1520,1660,80,1],['topiary',2080,1660,80,1],['topiary',1700,2090,80,1],['topiary',1960,2130,80,1],
    ['stall',1290,1500,124,1],['stall',1330,1660,1,0],['stall',2310,1500,124,1],['vending',1250,1640,76,1],['vending',2350,1640,76,1],['board',1190,1420,1,0],['board',1400,1290,94,1],['board',2200,1290,94,1],['rope',1650,1440,1,0],
    ['tree',1330,1240,150,1],['tree',2270,1240,150,1],['tree',1590,1130,1,0],['tree',2010,1130,1,0],['drone',1500,1370,86,1],['sweeper',2120,1800,72,1],
    ['containers',790,300,130,1],['crates',800,520,84,1],['post',750,770,54,1],['rover',600,910,1,0],['crates',90,700,84,1],['rover',980,1010,1,0],['rover',2030,660,180,1],['rover',780,2420,170,1],['rover',2820,1660,180,1],['post',2990,1630,54,1],['containers',2960,1480,126,1],['crates',3480,1630,1,0],['crates',2900,1390,84,1],
    ['shroomlamp',1500,640,74,1],['shroomlamp',2110,640,1,0],['shroomlamp',800,1450,74,1],['shroomlamp',800,1670,74,1],['shroomlamp',1660,2700,74,1],['shroomlamp',1940,2700,74,1],['bins',1560,3060,84,1],['bins',2560,3060,84,1],['vending',1700,2935,76,1],['stall',1210,3080,1,0],['board',600,2560,90,1],['board',3000,2560,90,1],['drone',3000,2360,1,0],['sweeper',900,3080,70,1],
    ...[[700,470],[900,700],[1500,800],[2100,800],[2760,900],[3240,850],[640,1630],[300,1630],[3080,1630],[680,2260],[2920,2260],[1720,2600],[1880,2600],[600,3070],[1450,3070],[2250,3070],[2820,3070],[3300,3070]].map(([x,y])=>['lamp',x,y,34,1])]
    .filter(d=>d[3]!==1),{seed:909,max:190,kinds:[['tree',140],['tree',120],['topiary',78],['topiary',66],['holo',52],['shroomlamp',70]],tall:['tree'],edge:['tree']}),
  districts:[{n:'Skyport',x:0,y:0,w:860,h:960},{n:'The Halo',x:900,y:660,w:1800,h:1800},{n:'Upper Arcade',x:860,y:0,w:1840,h:960},{n:'Authority Heights',x:2700,y:0,w:900,h:960},{n:'Garden Side',x:0,y:960,w:900,h:1000},{n:'Freight Side',x:2700,y:960,w:900,h:1000},{n:'Service Quarter',x:0,y:1960,w:3600,h:1160}],
  risky:(x,y)=>Math.hypot(x-1800,y-1560)>1060&&(y>1950||x>2750&&y>1000),
  npc:[['npc_a',1730,1880,84,['Everything here is for sale except the time of day.','Parts, Medicine, anything rare: the Halo pays full price and never asks where from.']],
    ['npc_b',1920,1960,88,['That jacket is either very old or very new. Do not tell me which.','The Service Quarter is where the lights come from. Go carefully.']],
    ['npc_b',620,1610,86,['The rooftops feed the people who clean them. It is the only fair deal in town.']],['npc_docker',3080,1590,1,[]],['npc_a',1500,3050,82,['We keep the towers lit. Nobody up there has ever asked how.']]].filter(n=>n[4].length)};

/* ---- station: floor plates joined by gangways, with open space between them ---- */
CITY.halfway={W:{w:3620,h:3040},ship:{x:378,y:200},seed:2024,flow:0,open:1,
  theme:{pal:['#c23a4a','#6a3aa0','#d08030','#2a5a90','#8a2a60','#e0b050','#305070'],glaze:'rgba(70,58,72,.30)',dust:['#3a2a34','#5a4a50'],bank:'#b8a890',pathGlaze:'rgba(150,128,118,.30)',pathW:104,edge:'#c89a3a',edgeW:4,bite:0},
  roadsH:[],roadsV:[],rivers:[],
  plates:[['c',440,470,410],['r',950,320,1520,960],['c',3000,640,440],['r',110,1390,1010,850],['c',1720,1800,340],['r',2360,1350,1060,820],['r',60,2420,740,540],['r',900,2300,1740,660],['r',2740,2380,820,580]],
  bridges:[rect(858,700,250,1,150,72),rect(2517,700,170,1,150,72),rect(440,1130,590,0,150,72),rect(1720,1370,240,0,150,72),rect(1250,1800,330,1,150,72),rect(2208,1800,370,1,150,72),rect(1720,2220,220,0,150,72),rect(2970,1214,330,0,150,72),rect(420,2330,240,0,150,72),rect(3010,2274,270,0,150,72),rect(850,2820,160,1,150,72),rect(2690,2820,160,1,150,72)],
  paths:[[[970,700],[1010,860],[1030,1000]],[[1020,1000],[1720,1010],[2400,1000]],[[1720,1010],[1720,1250]],[[2410,990],[2436,860],[2442,700]],[[2600,700],[2730,840],[2990,866]],[[2990,866],[2972,960],[2970,1060]],[[440,1440],[440,1500],[590,1560],[600,1800],[600,2000]],[[180,2040],[600,2046],[1050,2040]],[[600,1800],[1090,1800]],[[420,2046],[420,2210]],
    [[1420,1800],[2020,1800]],[[1720,1490],[1720,2110]],[[2390,1800],[2620,1810],[2870,2020]],[[2420,2030],[2870,2030],[3360,2030]],[[2970,1390],[2890,1560],[2870,2020]],[[3010,2030],[3010,2150]],[[1720,2320],[1452,2400],[1452,2860]],[[940,2860],[1720,2862],[2600,2860]],[[420,2450],[420,2880]],[[110,2880],[420,2880],[770,2840]],[[3010,2400],[3010,2890]],[[2780,2850],[3010,2890],[3520,2890]]],
  doorPx:{exchange:125,parts:123,bank:162,tavern:126,hotel:113,tithe:125,warehouse:157,outfitter:125,food:127,clinic:125,school:125,home0:135,home1:137,home2:162,home3:138,home4:158,home5:157,home6:157,home7:157},
  bld:B0=>[B0('exchange','Commodity Exchange',1310,900,.60),B0('tavern','Tavern',1756,900,.45),B0('outfitter','Non-Lethal Outfitter',2188,900,.44),B0('tithe','Tithe Office',2990,790,.45),
    B0('parts','Ship Parts Shop',345,1960,.50),B0('warehouse','Salvage Bay',850,1960,.40),B0('bank','Bank',2610,1950,.47),B0('clinic','Clinic',3130,1950,.665),
    B0('food','Hydro Galley',1190,2780,.50),B0('hotel','Hotel',1720,2780,.655),B0('school','School',2260,2780,.60)],
  decor:()=>grow([['home0',225,2800],['home2',610,2800],['home1',2900,2800],['home6',3190,2800],['home5',3440,2800],
    ['tree',1560,1720,120,1],['tree',1880,1720,120,1],['tree',1560,1960,120,1],['tree',1880,1960,120,1],['coral',1720,1700,1,0],['bench',1610,1840,1,0],['bench',1600,2040,96,1],['bench',1840,2040,96,1],['coral',1480,1880,76,1],['coral',1960,1880,76,1],['coral',1720,1570,1,0],
    ['stall',1130,1150,126,1],['stall',1330,1180,126,1],['stall',1540,1150,126,1],['stall',1900,1160,126,1],['stall',2100,1180,126,1],['stall',2320,1140,126,1],['crates',1440,1190,80,1],['drums',2230,1200,80,1],['robot',1030,480,1,0],['bench',1610,1230,96,1],['bench',1830,1230,96,1],['coral',1056,1230,70,1],['coral',2400,1230,70,1],
    ['crates',760,360,80,1],['drums',760,640,80,1],['containers',150,760,120,1],['oxy',130,560,84,1],['rover',690,790,160,1],['chest',210,260,76,1],
    ['robot',200,1560,120,1],['crates',330,1520,80,1],['containers',800,1520,130,1],['containers',960,1540,130,1],['scrap',900,1650,1,0],['rover',850,2150,170,1],['drums',1060,1540,1,0],['chest',240,2140,80,1],['oxy',150,1640,1,0],['vent',1060,2180,70,1],['scrap',620,2190,110,1],['pump',160,2190,50,1],
    ['mast',2640,900,1,0],['barrier',2760,560,1,0],['barrier',2730,960,110,1],['barrier',3210,960,110,1],['mast',3330,640,70,1],['mast',2640,560,70,1],['oxy',3240,420,80,1],
    ['oxy',2440,1480,86,1],['vent',2560,1470,70,1],['tree',2740,1500,110,1],['tree',3100,1500,1,0],['containers',3280,1480,130,1],['crates',3140,1480,80,1],['bench',2660,2120,96,1],['bench',3200,2120,96,1],['coral',2420,2130,70,1],['vent',3370,2130,70,1],
    ['pump',1000,2420,50,1],['oxy',960,2900,80,1],['crates',2560,2890,1,0],['mast',2560,2450,70,1],['tree',1930,2420,120,1],['vent',2580,2640,70,1],['bench',1980,2930,96,1],['bench',1330,2930,96,1],['drums',2040,2400,1,0],['boulder',930,2640,1,0],['chest',760,2560,70,1],['crates',130,2540,80,1],['drums',2800,2520,80,1],['scrap',3480,2500,104,1],['boulder',3120,2480,96,1],['pump',560,2500,48,1],
    ...lamps([1056,880],[1530,940],[1975,940],[2380,940],[660,500],[2760,860],[3190,860],[560,1440],[1080,1700],[1080,1900],[2420,1700],[2420,1900],[2870,1500],[1620,1510],[1820,1510],[1620,2360],[1820,2360],[940,2760],[2600,2760],[700,2900],[2800,2930],[3320,2930],[320,2930])]
    .filter(d=>d[3]!==1),{seed:55,max:0,kinds:[],tall:[],edge:[]}),
  districts:[{n:'Docking Ring',x:0,y:0,w:900,h:1300},{n:'Star Market',x:900,y:0,w:1600,h:1370},{n:'Authority Pod',x:2500,y:0,w:1120,h:1210},{n:'Salvage Deck',x:0,y:1300,w:1250,h:1030},{n:'The Garden',x:1250,y:1370,w:950,h:850},{n:'Med Deck',x:2200,y:1210,w:1420,h:1070},{n:'Low Quarters',x:0,y:2220,w:3620,h:820}],
  risky:(x,y)=>y>2300||(x<1120&&y>1400),
  npc:[['npc_a',1420,1090,86,['Up is a matter of opinion here. Pick one and stay with it.','Tankers stop here on the way to nowhere. That is why the Fuel is cheap.']],
    ['npc_b',1960,1090,82,['Three things keep a station alive: air, seals and gossip.','Food costs double by the time it gets this far out.']],
    ['npc_a',1720,2010,84,['Each of these trees has a name. I am not allowed to tell visitors.']],['npc_docker',700,2090,84,['The Salvage Bay sells us its secrets at five credits a crate.']],['npc_b',1452,2890,82,['The galley grows its greens in old fuel tanks. Tastes better than it sounds.']]]};

/* ---- worlds, prices, words ---- */
Object.assign(MARKETS,{
  rime:{name:'Rimefall',short:'Rimefall',base:{food:20,fuel:6,parts:15,medicine:25},rumours:['Rimefall cracks Fuel out of the deep ice. Nobody sells it cheaper.','Anything that grows is worth good money here. Mosswater has Food to spare.','Fuel from Rimefall sells well in Mosswater and Cindergate.']},
  cinder:{name:'Cindergate',short:'Cindergate',base:{food:17,fuel:15,parts:5,medicine:29},rumours:['Cindergate throws away better Parts than most worlds can buy.','Medicine never lasts long on Soot Row. The price tells you why.','The towers of Vesper City pay well for Cindergate Parts.']},
  vesper:{name:'Vesper City',short:'Vesper City',base:{food:15,fuel:14,parts:20,medicine:26},rumours:['Vesper City buys everything and makes almost nothing.','Parts from Cindergate go straight up the towers here.','A pilot can sell well in Vesper City, but should fill the hold somewhere else.']},
  halfway:{name:'Halfway Station',short:'Halfway',base:{food:21,fuel:8,parts:17,medicine:23},rumours:['Food is worth its weight out here. Mosswater and Brasshaven grow the most.','Tankers dump spare Fuel at Halfway for next to nothing.','The station always needs Parts. Something always needs replacing.']}});
Object.assign(FLAVOUR,{
  rime:{hotel:'Six blankets, one window, and the aurora all night. The owner lets relief pilots stay free.',parts:'Half the engines here are frozen solid. The mechanic listens to them before touching anything.',bank:'A round door with frost on the hinges. It is one bank on every world, so the same credits are here.',clinic:'Warm lamps, warm socks, and a doctor who treats a lot of toes.',outfitter:'Coats, skis and ropes. Nothing with a trigger.',old:'A grounded pilot by the stove says: "Ask me about the belt sometime."',mug:'Muggers in Rimefall keep to the South Terraces and the West Drifts.'},
  cinder:{hotel:'A narrow bed over a warm pipe. The night porter does not write down the names of friends.',parts:'Three chimneys, one crane, and more spare engines than floor.',bank:'Stone, iron and a very long queue. It is one bank on every world, so the same credits are here.',clinic:'A row of coughing workers and one medic who never sits down.',outfitter:'Work gloves, goggles and grapples. The blades are all in the window, and all made of tin.',old:'A furnace hand who used to fly says: "Ask me about the belt sometime."',mug:'Muggers in Cindergate keep to Soot Row, the tenements and the outer yards.'},
  vesper:{hotel:'The staff lift goes to a quiet room behind the sign. Somebody in the kitchen paid for it with a favour.',parts:'Polished engines on velvet stands. The real workshop is round the back.',bank:'Glass, chrome and a door that hums. It is one bank on every world, so the same credits are here.',clinic:'Very clean, very bright, and quietly free to anyone who comes in by the side door.',outfitter:'Everything here is guaranteed harmless and comes in nine colours.',old:'A retired courier says over a tall glass: "Ask me about the belt sometime."',mug:'Muggers in Vesper City keep to the Service Quarter and the Freight Side.'},
  halfway:{hotel:'A bunk in an old crew deck. Pilots who bring Food do not get a bill.',parts:'Everything in the shop came off something else. The mechanic can tell you what, and when, and why.',bank:'A vault door from a ship nobody will name. It is one bank on every world, so the same credits are here.',clinic:'Two beds, one good lamp and a medic who can work upside down.',outfitter:'Second-hand suits, first-rate seals. Nothing that could make a hole.',old:'A tanker pilot says: "Ask me about the belt sometime."',mug:'Muggers on Halfway keep to the Low Quarters and the Salvage Deck.'}});
// what each city needs, and what its crates hold. loot: [good, how many crates, least, spread]
const LOCAL={
  moss:{need:{fuel:6,parts:4},kitchen:'River Kitchen',ask:"There's food enough on this river. What we can't grow is Fuel for the stoves and Parts for the water pumps.",
    done:'The pumps are running, the stoves are lit, and somebody has painted a small silver ship over the door. The cook will not discuss it.',
    store:'Boathouse',storeText:'Crates pulled out of the river after the last flood. Nobody has claimed them, so a look costs',loot:[['medicine',3,1,2],['food',3,2,2]],say:{medicine:'Dried moss',food:'Smoked fish',doc:'A river chart',none:'Empty: wet straw'},doc:'river',
    school:'Half the pupils arrive by boat, and the bell is mostly there to warn the fish.',lessons:['moss','river','belt']},
  rime:{need:{food:8,medicine:3},kitchen:'Glasshouse',ask:"We can grow a little under glass, never enough. Food gets us to the thaw. Medicine gets the old ones there with us.",
    done:'The long table is full, the lamps are on, and there is a pressed flower in the guest book beside the word Lark.',
    store:'Cold Store',storeText:'Freight that came in on the last sledge train and was never collected. A look costs',loot:[['fuel',4,1,2],['parts',2,1,2]],say:{fuel:'Ice cells',parts:'Sledge fittings',doc:'A singing-ice recording',none:'Empty: more ice'},doc:'singing',
    school:'Lessons stop when the aurora starts, because nobody would be listening anyway.',lessons:['rime','singing','belt']},
  cinder:{need:{medicine:5,food:6},kitchen:'Soup Hall',ask:"The furnaces take the air and the Citadel takes the wages. We need Medicine for the coughs and Food for the pot.",
    done:'The pot is full and the coughing is quieter. The end of the queue has started singing, badly, and nobody minds.',
    store:'Foundry Yard',storeText:'Castings that failed inspection for reasons nobody wrote down. A look costs',loot:[['parts',5,1,3],['fuel',1,1,2]],say:{parts:'Good castings',fuel:'Furnace cells',doc:'A tunnel map',none:'Empty: warm slag'},doc:'tunnels',
    school:'The windows are cleaned every morning, so the class can see the sky at least once a day.',lessons:['cinder','tunnels','belt']},
  vesper:{need:{food:6,fuel:4},kitchen:'Roof Garden Kitchen',ask:"The towers throw parties. The people who sweep up after them eat here. We could use Food, and Fuel for the grow lamps.",
    done:'The grow lamps burn all night now. From the plaza they look like one more advertisement. The sweepers know better.',
    store:'Freight Vault',storeText:'Unclaimed luxury freight, sealed and very shiny. A look costs',loot:[['medicine',2,1,2],['parts',2,1,2],['food',2,1,2]],say:{medicine:'Spa tonics',parts:'Chrome fittings',food:'Party food',doc:"A courier's notebook",none:'Empty: scented paper'},doc:'courier',
    school:'The telescope on the roof still works. The pupils use it to look at worlds the city prefers not to mention.',lessons:['vesper','courier','belt']},
  halfway:{need:{food:6,parts:5},kitchen:'Hydro Galley',ask:"Every bean on this station was grown in a fuel tank. We need Food to tide us over and Parts to mend the tanks.",
    done:'The tanks are sealed and the beans are climbing the walls. One tank has been named after a ship. Guess which.',
    store:'Salvage Bay',storeText:'Things the station has caught drifting past. A look costs',loot:[['parts',3,1,2],['fuel',2,1,2],['medicine',1,1,1]],say:{parts:'Hull salvage',fuel:'Drifting fuel cells',medicine:'A sealed med kit',doc:'An old flight recorder',none:'Empty: just vacuum'},doc:'recorder',
    school:'Three grades, one room, and a window onto everything they are learning about.',lessons:['halfway','recorder','belt']}};
const CITY_CODEX={
  rime:{t:'Rimefall',b:'Rimefall was founded by a survey crew whose ship froze to the lake. By the time a rescue arrived they had a school, a band and opinions about the rescue.'},
  singing:{t:'The singing ice',b:'When the lake ice shifts it rings like a struck bowl. Each family on the shore claims to know which note means company is coming.'},
  cinder:{t:'Cindergate',b:'Cindergate makes the engines, plates and rivets that the rest of the system wears out. The Authority keeps its citadel here, where it can count the chimneys.'},
  tunnels:{t:'The old tunnels',b:'There is a second city under Cindergate, dug by the people who built the first one. The Authority denies that it exists, then sends inspectors to look for it.'},
  vesper:{t:'Vesper City',b:'Vesper City was planned so that every window faces a sunset. The planners did not say what the people who wash the windows would face.'},
  courier:{t:"The courier's notebook",b:'A small book of lane times and patrol habits, written in a neat hand. The last page says only: "Halfway. Third tree on the left."'},
  halfway:{t:'Halfway Station',b:'Halfway Station is built from ships that could go no further. It is not halfway between any two places, which the residents consider the joke.'},
  recorder:{t:'The old flight recorder',b:'Most of the recording is static and someone humming. Near the end a calm voice reads out a list of names, and a crowd answers to each one.'}};
const NEW_SYS={rime:{r:.88,a:5.35,col:'#8fb8ec',ring:'#cfe4ff'},cinder:{r:.70,a:.55,col:'#8a5236',ring:'#e0702a'},vesper:{r:.40,a:3.95,col:'#6a4ac0',ring:'#d63ac0'},halfway:{r:.86,a:1.12,col:'#c9bda6',ring:'#c23a4a'}};
const NEW_R={rime:100,cinder:104,vesper:104,halfway:78};
