"""Prepare the footsteps for bare ground and floors: python3 ground_steps.py <folder with the unpacked footsteps.zip> <game folder>
Needs numpy and ffmpeg. The recordists and their licences are listed in the game's Menu, Sound credits, and in the README.
Same treatment as the snow steps. Grass and wood are mostly too deep for a phone's speaker, so their lowest notes are cut and the rest comes forward."""
import glob,os,subprocess,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from snow_steps import SR,LOUD,PEAK,loud
SETS={'stone':('boots',90),'tile':('tile',90),'wood':('wood',170),'metal':('metal',90),'grass':('grass',170),'gravel':('gravel',90),'water':('water',90)}   # name: folder, lowest frequency kept
def main(src,root):
    out=os.path.join(root,'sounds/steps');os.makedirs(out,exist_ok=True)
    for k,(d,low) in SETS.items():
        L=sorted(glob.glob(os.path.join(src,'footsteps',d,'*.ogg')));assert L,d
        for i,p in enumerate(L,1):
            raw=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-af',f'highpass=f={low},highpass=f={low}','-f','f32le','-'],capture_output=True,check=True).stdout
            x=np.frombuffer(raw,'<f4').astype(float);e=np.sqrt(np.convolve(x**2,np.ones(220)/220,'same'))
            a=max(0,int(np.argmax(e>.22*e.max()))-int(.004*SR));c=x[a:a+int(.34*SR)]
            f,g=int(.002*SR),int(.05*SR);c[:f]*=np.linspace(0,1,f);c[-g:]*=np.linspace(1,0,g)**1.5
            c=c*10**((LOUD-loud(c))/20);over=np.abs(c).max()/PEAK
            if over>1:c=PEAK*np.tanh(c/PEAK*1.1)/np.tanh(1.1*over)*min(1,1.15)   # round off a hard click instead of turning the whole step down
            c*=min(10**((LOUD-loud(c))/20),PEAK/np.abs(c).max())
            subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-map_metadata','-1','-b:a','64k',f'{out}/{k}_{i:02}.mp3'],input=c.astype('<f4').tobytes(),check=True)
            print(f'{k}_{i:02} {len(c)/SR:.2f}s  loudness {loud(c):.1f}  peak {np.abs(c).max():.2f}  over {over:.2f}')
if __name__=='__main__':main(*sys.argv[1:3])
