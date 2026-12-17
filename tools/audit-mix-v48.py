"""Offline conservative level estimate from actual PCM. Requires ffmpeg + numpy.
No spatial panning, no filters/compressors, no simulated subjective listening.
"""
from pathlib import Path
import subprocess, numpy as np
root=Path(__file__).resolve().parent.parent
sfx=root/'assets/private/v461/sfx';voices=root/'assets/private/v461/voices/neural'
def audio(path):
 return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(path),'-f','f32le','-ac','1','-ar','24000','-']),dtype='<f4').astype(float)
def peak(a):return float(np.max(np.abs(a)))
def rms(a):return float(np.sqrt(np.mean(a*a)))
def db(a):return 20*np.log10(max(a,1e-10))
def active(a):
 n=480;f=a[:len(a)//n*n].reshape(-1,n);levels=np.sqrt(np.mean(f*f,axis=1));return float(np.sqrt(np.mean(f[levels>max(.006,levels.max()*.08)]**2)))
breaths=[audio(sfx/f'closebreath{i}.ogg') for i in range(2)]
# at muzzle proximity, conservative mono no attenuation. No HPF/limiter credit.
breath_gain=.45*.26*.94*.78
max_breath=max(rms(a) for a in breaths)*breath_gain
max_breath_peak=max(peak(a) for a in breaths)*breath_gain
print('Close breath net gain during voice:',round(breath_gain,4),'(',round(db(breath_gain),1),'dB )')
heart=max(peak(audio(p)) for p in sfx.glob('heart*.ogg'))*.40*.375*.20
human=max(peak(audio(p)) for p in sfx.glob('human*.ogg'))*.40*.375*.10
touch=max(peak(audio(p)) for p in sfx.glob('touch*.ogg'))*.75*.35*.22
for id in ['v031','v032','v057']:
 a=audio(voices/f'{id}.mp3');ratio=db(active(a)/max_breath);bound=db(.86*(peak(a)+max_breath_peak+heart+human+touch));print(id,'voice active/breath RMS =',round(ratio,1),'dB; local peak upper bound =',round(bound,1),'dBFS before limiter');assert ratio>=12;assert bound<0
