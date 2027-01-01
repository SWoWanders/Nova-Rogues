"""Cut the snow footsteps: python3 snow_steps.py <folder with the unpacked recordings> <game folder>
Needs numpy and ffmpeg. All three packs are CC0 (public domain), from opengameart.org:
  "4 dry snow steps" and "9 wet snow steps" by Iwan "qubodup" Gabovitch,
  "42 Snow and Gravel Footsteps", recorded by Corsica_S and cut by Iwan Gabovitch.
SnowWalk.zip (two clips) names no author; SWoWanders confirmed that it is CC0 too (2027-01-01).
The deep steps are low thuds, which a phone's speaker hardly gives, so each is blended with each crisp SnowWalk crunch: 4 x 2 steps.
Every step is mono, starts right at the foot's first sound (the game plays it on the frame where the foot lands),
is brought to the same loudness (A-weighted) and is short enough not to pile up: Nova puts a foot down every 0.27 seconds.
Recordings with a loud single tick in them, or with two steps in one, are left out."""
import glob,os,subprocess,sys
import numpy as np
SR=44100
SETS={   # name: pattern of the files, their numbers, longest length in seconds
  'deep':('snow_step_dry-%02d.flac',(1,2,3,4),.42),
  'packed':('*on_snow_covered_gravel_%02d.flac',(1,2,3,6,7,8,11,15,16,18),.36),
  'ice':('*gravel_and_ice_%02d.flac',(1,3,5,6,7,12,15,16,18,22),.36),
  'wet':('snow_step_wet-%02d.flac',(1,2,3,4,5,6,7,8),.36)}
CRUNCH=('SnowWalk.ogg','SnowWalk2.ogg');UNDER=6.   # the crunch lies this many dB under the thud
LOUD=-25.;PEAK=.8
def loud(c):
    n=max(len(c),int(.3*SR));f=np.fft.rfftfreq(n,1/SR)**2+1e-9
    a=1.2589*12194**2*f**2/((f+20.6**2)*np.sqrt((f+107.7**2)*(f+737.9**2))*(f+12194**2))
    s=np.abs(np.fft.rfft(c,n)*a)**2
    return 10*np.log10(2*s.sum()/n/(.3*SR)+1e-12)   # energy of the whole step, as if spread over 0.3 seconds
def cut(src,name,long):
    hit=glob.glob(os.path.join(src,'**',name),recursive=True);assert len(hit)==1,(name,hit)
    raw=subprocess.run(['ffmpeg','-v','error','-i',hit[0],'-ac','1','-ar',str(SR),'-af','highpass=f=70','-f','f32le','-'],capture_output=True,check=True).stdout
    x=np.frombuffer(raw,'<f4').astype(float);e=np.sqrt(np.convolve(x**2,np.ones(220)/220,'same'))
    a=max(0,int(np.argmax(e>.22*e.max()))-int(.004*SR));c=x[a:a+int(long*SR)]
    f,g=int(.003*SR),int(.14*SR);c[:f]*=np.linspace(0,1,f);c[-g:]*=np.linspace(1,0,g)**1.5
    return c*min(10**((LOUD-loud(c))/20),PEAK/np.abs(c).max())
def main(src,root):
    out=os.path.join(root,'sounds/snow');os.makedirs(out,exist_ok=True)
    for k,(pat,nums,long) in SETS.items():
        C=[cut(src,pat%n,long) for n in nums]
        if k=='deep':
            top=[cut(src,n,long)*10**(-UNDER/20) for n in CRUNCH];C=[np.pad(c,(0,max(0,len(t)-len(c))))+np.pad(t,(0,max(0,len(c)-len(t)))) for t in top for c in C]
            C=[c*min(10**((LOUD-loud(c))/20),PEAK/np.abs(c).max()) for c in C]
        for i,c in enumerate(C,1):
            subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-map_metadata','-1','-b:a','64k',f'{out}/{k}_{i:02}.mp3'],input=c.astype('<f4').tobytes(),check=True)
            print(f'{k}_{i:02} {len(c)/SR:.2f}s  loudness {loud(c):.1f}  peak {np.abs(c).max():.2f}')
if __name__=='__main__':main(*sys.argv[1:3])
