"""Cut Gimbal's voice out of one recording: python3 gimbal_voice.py <robot-noises.wav> <game folder>
Needs numpy and ffmpeg. The recording is "Robot Noises" by Dekpi, freesound.org/s/403903, CC0 (public domain).
Each clip is mono, brought to the same loudness (A-weighted), and faded at both ends so it cannot click."""
import os,subprocess,sys
import numpy as np
SR=44100
CLIPS={   # name: from, to in seconds. The first ten are whole phrases, the rest are pieces of them
  'hello':(.04,.76),'hey':(1.44,1.99),'tale':(2.39,4.25),'whoop':(4.62,5.57),'ponder':(5.96,7.24),
  'pop':(7.83,8.46),'grumble':(8.98,9.70),'wow':(10.09,12.02),'curious':(12.46,13.75),'sigh':(14.25,15.56),
  'warble':(2.72,3.40),'hum':(3.40,4.25),'yip':(4.68,5.14),'huh':(6.97,7.24),'oh':(13.50,13.75),'zip':(11.18,11.47),'mm':(14.84,15.56)}
LOUD=-20.;PEAK=.8
def loud(c):
    f=np.fft.rfftfreq(len(c),1/SR)**2+1e-9
    a=1.2589*12194**2*f**2/((f+20.6**2)*np.sqrt((f+107.7**2)*(f+737.9**2))*(f+12194**2))
    s=np.abs(np.fft.rfft(c)*a)**2
    return 10*np.log10(2*s.sum()/len(c)**2+1e-12)
def main(wav,root):
    raw=subprocess.run(['ffmpeg','-v','error','-i',wav,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
    x=np.frombuffer(raw,'<f4');out=os.path.join(root,'sounds/gimbal');os.makedirs(out,exist_ok=True)
    for n,(a,b) in CLIPS.items():
        c=x[int(a*SR):int(b*SR)].astype(float);c=c-c.mean()
        i,o=int(.006*SR),int(.03*SR);c[:i]*=np.linspace(0,1,i);c[-o:]*=np.linspace(1,0,o)**2
        c*=min(10**((LOUD-loud(c))/20),PEAK/np.abs(c).max())
        subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-map_metadata','-1','-b:a','80k',f'{out}/{n}.mp3'],input=c.astype('<f4').tobytes(),check=True)
        print(f'{n:8} {b-a:.2f}s  loudness {loud(c):.1f}  peak {np.abs(c).max():.2f}')
if __name__=='__main__':main(*sys.argv[1:3])
