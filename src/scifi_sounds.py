"""Prepare the sci-fi sound effects: python3 scifi_sounds.py <folder with the four unpacked packs and computer-noise.mp3> <game folder>
Needs numpy and ffmpeg. All four packs are CC0 (public domain): "50 Free SciFi Sound FX" by Black Lodge Games, LLC (blacklodgegames.com),
"Sci-Fi Sounds 1.0" by Kenney (kenney.nl), "60 CC0 Sci-Fi SFX" by rubberduck (opengameart.org/content/60-cc0-sci-fi-sfx)
and "Theremin Sci-Fi Sparkles" by Zane Little Music (opengameart.org).
Each sound becomes a small mono MP3, trimmed, and brought to the same loudness as the ear hears it (A-weighted).
Deep ones get a little warmth (soft clipping adds overtones), because a phone's speaker hardly gives anything under 200 Hz.
Sounds that go on for as long as something happens (loop_*) are made into a circle that repeats without a seam: the short ones are
woven from overlapping pieces, the steady ones have their end faded into their beginning. The game plays LOOP (or LONG) seconds
from LEAD onwards. The same input always gives the same files.
Not used: Kenney's laser sounds except the small and retro ones (nobody in the game fires a laser yet) and the engines that were not picked; rubberduck's 01, 04, 08b, 09, 11b, 11d, 17, 19b, 20, 21 and 22.
rubberduck's files have numbers for names, so those were chosen by their shape in a spectrogram. The theremin sparkles have numbers too: they were chosen by
how their pitch moves and how long they ring, and the ones not listed in THEREMIN are not used.
computer-noise.mp3 is one long CC0 recording of retro computer bleeps (author unknown); COMPUTER gives the seconds to cut out."""
import glob,os,subprocess,sys
import numpy as np
SR=32000;LOUD=-24.;PEAK=.85
ONCE=('a_robo_%02d',range(1,11)),('beam_%02d',range(1,4)),('alien_starship_flyby_%02d',range(1,12)),('alien_wilderness_%02d',range(1,7)),('energy_field_%02d',(1,2,3,4,5,6,7,9,10,11,13,14,15)),('warning_alarm_%02d',(1,2)),('low_bass_wobble',None),('background_water_pipes_01',None)
KENNEY={'hit':('explosionCrunch',(0,2)),'clang':('impactMetal',(0,2,3,4)),'wreck':('explosionCrunch',(4,)),'thud':('lowFrequency_explosion',(0,1)),'bong':('forceField',range(5)),
  'dopen':('doorOpen',range(3)),'dclose':('doorClose',range(3)),'spark':('laserSmall',(1,2)),'retro':('laserRetro',(1,)),'slop':('slime',(0,))}
DUCK={'chime':('02c','02a'),'switch':('03a','03b'),'clamp':('05a','05b','05c'),'ramp':('06','06b'),'snap':('07a','07b','07c','07d'),'ping':('08a',),'jet':('10a','10b','10c'),
  'tick':('12a','12b','12c'),'brake':('13a','13b','13c'),'whoosh':('15a','15b','15c'),'pass':('16a','16b'),'rumble':('18a',),'smoke':('18b',)}
THEREMIN={'find':('Sparkle',(3,4,5,7,10)),'good':('Sparkle',(15,16,17,23)),'wink':('Sparkle',(34,35,36,37)),'veil':('Big Sparkle',(16,17,21)),'star':('Big Sparkle',(2,5)),
  'wisp':('Big Sparkle',(13,14,15,19,22,23,24,25)),'ghost':('Big Sparkle',(12,18))}
COMPUTER={'bleep':((12.9,14.7),(15.35,17.45),(33.1,34.8),(42.8,44.15),(44.8,46.1),(66.25,67.25),(68.15,69.5),(70.05,71.7),(76.48,78.3)),'chart':((18.45,20.12),(20.13,21.8)),'tele':((9.88,12.25),(50.02,52.3),(53.42,55.5),(72.9,75.85)),'boot':((25.13,33.),)}
SHORT={'a_robo_':'robo_','alien_starship_flyby_':'flyby_','alien_wilderness_':'wild_','energy_field_':'field_','warning_alarm_':'alarm_','low_bass_wobble':'wobble','background_water_pipes_01':'pipes'}
WOVEN={'loop_ship':('energy_field_12','energy_field_16'),'loop_dome':('energy_field_08','energy_field_03')}
STEADY={'engine':'thrusterFire_000','boost':'thrusterFire_004','cutter':'spaceEngineSmall_002','raider':'engineCircular_001','launch':'spaceEngineSmall_001','mobile':'engineCircular_002','city':'spaceEngineLarge_003','computer':'computerNoise_003','screens':'computerNoise_002','steam':'sfx_11a','sizzle':'sfx_11c'}
DEEP={'space':'sfx_19a','drains':'sfx_19c'}   # long and slowly changing
LEAD,LOOP,LONG=.1,4.,12.
def weigh(n):
    f=np.fft.rfftfreq(n,1/SR)**2+1e-9;return 1.2589*12194**2*f**2/((f+20.6**2)*np.sqrt((f+107.7**2)*(f+737.9**2))*(f+12194**2))
def loud(c):   # the loudest 0.3 seconds
    a=np.fft.irfft(np.fft.rfft(c)*weigh(len(c)),len(c))**2;w=min(len(c),int(.3*SR));s=np.cumsum(np.r_[0,a]);return 10*np.log10((s[w:]-s[:-w]).max()/w+1e-12)
def read(src,n):
    hit=glob.glob(os.path.join(src,'**',n),recursive=True);assert len(hit)==1,(n,hit)
    raw=subprocess.run(['ffmpeg','-v','error','-i',hit[0],'-ac','1','-ar',str(SR),'-af','highpass=f=35','-f','f32le','-'],capture_output=True,check=True).stdout
    x=np.frombuffer(raw,'<f4').astype(float);return x/np.abs(x).max()
def warm(x):
    p=np.abs(np.fft.rfft(x))**2;f=np.fft.rfftfreq(len(x),1/SR);return np.tanh(x*3)/np.tanh(3) if p[f<200].sum()>.6*p.sum() else x
def level(c):
    return c*min(10**((LOUD-loud(c))/20),PEAK/np.abs(c).max())
def trim(x):
    e=np.sqrt(np.convolve(x**2,np.ones(320)/320,'same'));on=np.flatnonzero(e>.02*e.max());c=x[max(0,on[0]-64):on[-1]+64].copy()
    f,g=int(.004*SR),int(.05*SR);c[:f]*=np.linspace(0,1,f);c[-g:]*=np.linspace(1,0,g);return c
def weave(xs,seed):
    r=np.random.default_rng(seed);n=int(LOOP*SR);out=np.zeros(n);g=int(.5*SR);win=np.sin(np.pi*(np.arange(g)+.5)/g);k=32
    for j,x in enumerate(xs):   # pieces are taken only from the steady middle of the sound
        e=np.sqrt(np.convolve(x**2,np.ones(3200)/3200,'same'));on=np.flatnonzero(e>.45*e.max());a,b=on[0],max(on[0]+1,on[-1]-g)
        for i in range(k):
            s=min(int(r.integers(a,b)),len(x)-g);p=x[s:s+g]/(e[s:s+g]+.15*e.max());at=(i*n//k+int(r.integers(0,n//k))+j*777)%n;out[(at+np.arange(g))%n]+=p*win
    return np.r_[out[-int(LEAD*SR):],out,out[:int(.2*SR)]]
def circle(x,sec=LOOP):   # the half second after the loop is faded into its first half second
    n,g=int(sec*SR),int(.5*SR);out=x[:n].copy();u=np.linspace(0,np.pi/2,g);out[:g]=x[:g]*np.sin(u)+x[n:n+g]*np.cos(u);return np.r_[out[-int(LEAD*SR):],out,out[:int(.2*SR)]]
def save(c,f):
    subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-map_metadata','-1','-b:a','48k',f],input=c.astype('<f4').tobytes(),check=True)
def main(src,root):
    out=os.path.join(root,'sounds/scifi');os.makedirs(out,exist_ok=True);done={}
    for pat,nums in ONCE:
        for n in [pat] if nums is None else [pat%i for i in nums]:
            k=n
            for a,b in SHORT.items():k=k.replace(a,b)
            done[k]=level(warm(trim(read(src,f'blg_{n}.wav'))))
    for k,(pat,nums) in KENNEY.items():
        for i,n in enumerate(nums,1):done[f'{k}_{i:02}']=level(warm(trim(read(src,f'{pat}_{n:03}.ogg'))))
    for k,nums in DUCK.items():
        for i,n in enumerate(nums,1):done[f'{k}_{i:02}']=level(warm(trim(read(src,f'sfx_{n}.ogg'))))
    for k,(pat,nums) in THEREMIN.items():
        for i,n in enumerate(nums,1):done[f'{k}_{i:02}']=level(trim(read(src,f'{pat} {n}.wav')))
    x=read(src,'computer-noise.mp3')
    for k,cuts in COMPUTER.items():
        for i,(a,b) in enumerate(cuts,1):done[f'{k}_{i:02}']=level(trim(x[int(a*SR):int(b*SR)]))
    for k,n in DEEP.items():done['loop_'+k]=level(warm(circle(read(src,n+'.ogg'),LONG)))
    for k,n in STEADY.items():done['loop_'+k]=level(warm(circle(read(src,n+'.ogg'))))
    for i,(k,ns) in enumerate(WOVEN.items()):done[k]=level(warm(weave([read(src,f'blg_{n}.wav') for n in ns],i+1)))
    for k,c in done.items():
        save(c,f'{out}/{k}.mp3');print(f'{k:12} {len(c)/SR:.2f}s  loudness {loud(c):.1f}  peak {np.abs(c).max():.2f}')
if __name__=='__main__':main(*sys.argv[1:3])
