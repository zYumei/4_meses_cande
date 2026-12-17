"""Original procedural creature breath, no third-party samples. scipy/numpy/ffmpeg."""
from pathlib import Path
import numpy as np, subprocess as sp, wave, tempfile
from scipy.signal import butter,sosfilt
fs=24000; rng=np.random.default_rng(462); target=Path(__file__).resolve().parent.parent/'assets/private/v461/sfx'
def band(n,lo,hi): return sosfilt(butter(2,[lo,hi],fs=fs,btype='bandpass',output='sos'),rng.normal(0,1,n))
def make(kind,i,d):
 t=np.arange(int(d*fs))/fs; n=len(t); u=t/d; env=np.sin(np.pi*u)**(1.5 if kind=='inhale' else .88)
 if kind=='inhale': x=env*(.25*band(n,100,440)+.70*band(n,400,2100)+.10*band(n,2100,4500))*(.75+.25*u)
 else:
  phase=2*np.pi*np.cumsum(37+2*i+2*np.sin(t*2.1))/fs
  x=env*(.38*band(n,65,320)+.65*band(n,210,1300)+.20*band(n,1300,3300)+(.055 if kind=='exhale' else .095)*np.sin(phase))*(1-.28*u)
 x*=.75/max(.01,np.max(np.abs(x)));fade=int(.025*fs);x[:fade]*=np.linspace(0,1,fade);x[-fade:]*=np.linspace(1,0,fade)
 with tempfile.NamedTemporaryFile(suffix='.wav') as f:
  with wave.open(f.name,'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(fs);w.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes())
  sp.run(['ffmpeg','-loglevel','error','-y','-i',f.name,'-c:a','libvorbis','-q:a','4',str(target/f'{kind}{i}.ogg')],check=True)
for i in range(4):make('inhale',i,1.45+i*.14);make('exhale',i,2.05+i*.19)
for i in range(2):make('closebreath',i,2.65+i*.25)
