# Shared floor plans. Units are the game's own (Nova is about 80 tall). Room 900 x 675.
# piece: name -> (x, y, w, h, colour, share of the height that is top surface)
R={
'exchange':dict(keep=(696,300),P={'price board':(280,36,340,120,'#20313a',0),'long counter':(250,212,400,80,'#a9743f',.4),'weighing scales':(62,206,140,90,'#c9a24a',.4),'grain sacks':(58,340,135,150,'#cdb98a',.5),'barrels and crates':(712,345,132,150,'#8a5a34',.5)}),
'parts':dict(keep=(440,320),P={'workbench':(60,208,330,92,'#a9743f',.4),'parts shelves':(430,60,412,200,'#5f6f78',.05),'engine on a hoist':(600,362,190,160,'#8d9498',.4),'tool trolley':(62,400,110,110,'#c4472f',.4)}),
'bank':dict(keep=(700,325),P={'teller counter with brass bars':(230,150,440,145,'#b98a3a',.2),'round vault door':(705,60,140,190,'#8d9498',0),'waiting bench':(60,372,100,150,'#7a3b2e',.6),'tall plant':(752,430,84,120,'#3f7d4a',.5)}),
'tavern':dict(keep=(530,300),P={'bar with bottles behind':(60,120,420,172,'#8a4a2c',.2),'jukebox':(712,95,120,165,'#c4472f',0),'round dice table':(612,372,170,120,'#2f6b46',.7),'table and stools':(100,415,165,120,'#a9743f',.6)}),
'hotel':dict(keep=(372,300),P={'reception desk':(60,205,262,90,'#8a4a2c',.4),'key rack':(90,60,200,100,'#c9a24a',0),'staircase':(640,60,204,215,'#a9743f',.3),'sofa':(90,418,190,105,'#a03a4a',.5),'lamp table':(700,425,110,105,'#c9a24a',.5)}),
'tithe':dict(keep=(640,315),P={'very high desk':(300,140,300,160,'#4a2f2a',.2),'filing cabinets':(58,90,190,185,'#5f6f78',.1),'ticket machine':(720,190,74,120,'#c4472f',.2),'hard bench':(100,430,190,72,'#6b4a30',.5)}),
'outfitter':dict(keep=(318,305),P={'dressed mannequins':(64,95,200,190,'#c98a6a',.05),'glass counter':(370,205,256,86,'#7aa9b0',.45),'gadget wall':(650,60,190,180,'#5f6f78',0),'curtained changing booth':(706,340,136,180,'#7a3b8e',.15)}),
'warehouse':dict(keep=(640,325),P={'wall of stacked crates':(58,75,560,210,'#a9743f',.15),'clerk desk':(680,205,162,86,'#8a4a2c',.45),'crate stack left':(58,365,170,170,'#8a5a34',.3),'crate stack right':(676,375,166,170,'#8a5a34',.3)}),
'food':dict(keep=(646,310),P={'big oven':(58,85,132,195,'#8f4a34',.05),'serving counter with soup pots':(205,205,410,88,'#a9743f',.45),'food shelves':(668,60,174,200,'#8a5a34',.05),'long shared table with benches':(250,392,400,118,'#a9743f',.7)}),
'clinic':dict(keep=(588,320),P={'medicine cabinets':(330,55,230,200,'#7aa9b0',.05),'bed one':(60,212,170,112,'#e6e0d0',.7),'bed two':(60,404,170,112,'#e6e0d0',.7),'doctor desk':(626,206,214,88,'#8a4a2c',.45),'scanning machine':(704,372,138,160,'#5f9a96',.3)}),
'school':dict(keep=(604,305),P={'blackboard':(270,48,360,120,'#22483a',0),'teacher desk':(360,208,190,82,'#8a4a2c',.45),'bookshelf':(58,65,170,200,'#8a5a34',.05),'globe and telescope':(700,150,135,130,'#c9a24a',.3),'pupils desk left':(120,382,180,94,'#a9743f',.6),'pupils desk right':(600,382,180,94,'#a9743f',.6)}),
}
W,H=900,675
def guide(k,S=2):
    from PIL import Image,ImageDraw,ImageColor
    im=Image.new('RGB',(W*S,H*S),'#241a20');d=ImageDraw.Draw(im)
    b=lambda x,y,w,h,c,o='#111111',t=4:d.rectangle([x*S,y*S,(x+w)*S,(y+h)*S],fill=c,outline=o,width=t)
    b(36,24,828,166,'#d8b48c');b(36,190,828,450,'#c79a6a');b(36,190,828,8,'#8a6a4a')
    d.rectangle([390*S,636*S,510*S,H*S],fill='#8f6a45');b(400,606,100,30,'#7a3b2e')
    dark=lambda c,f:tuple(int(v*f) for v in ImageColor.getrgb(c))
    for n,(x,y,w,h,c,t) in R[k]['P'].items():
        b(x,y,w,h,dark(c,.75))
        if t:b(x,y,w,h*t,c)
        if 'round dice' in n:pass
    return im
