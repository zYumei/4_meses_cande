"""Generate provisional local eSpeak voice recordings and procedural foley. Requires espeak, ffmpeg, Node, numpy, scipy."""
import json, subprocess as sp, pathlib, tempfile, wave
import numpy as np
from scipy.signal import butter,sosfilt
root=pathlib.Path(__file__).resolve().parent.parent; voices=root/'assets/private/v461/voices'; fx=root/'assets/private/v461/sfx';voices.mkdir(parents=True,exist_ok=True);fx.mkdir(parents=True,exist_ok=True)
rows=json.loads(sp.check_output(['node',str(root/'tools/voice-catalog-v461.mjs')]))
profiles={'Cande':('f3',56,171),'Cande · Pensamiento':('f3',51,167),'Narración':('f2',43,175),'Superior':('m3',37,167),'Cadete':('f4',62,178),'Otro cadete':('m2',50,175),'Vaerath':('m3',19,155),'Dragón verde':('m3',19,155),'Voz desconocida':('m3',19,155)}
def run(a):sp.run(a,check=True,stdout=sp.DEVNULL,stderr=sp.PIPE)
manifest={}
with tempfile.TemporaryDirectory() as td:
 for i,r in enumerate(rows):
  who,line,slot=r['who'],r['line'],r['seconds'];voice,pitch,speed=profiles[who];name=f'v{i:03d}.ogg';out=voices/name;wav=td+'/voice.wav';spoken=line.replace('Vaerath','Váerat').replace('Aer’Khalion','Aer Calión').replace('Vhaelor','Váelor').replace('Serakyth','Serákit')
  run(['espeak','-v','es-la+'+voice,'-p',str(pitch),'-s',str(speed),'-w',wav,spoken]);w=wave.open(wav);d=w.getnframes()/w.getframerate();w.close()
  filters=['highpass=f=65','lowpass=f=5200'];dragon=who in ('Vaerath','Dragón verde','Voz desconocida');thought=who.endswith('Pensamiento');tempo=max(1,d/max(.55,slot-.30))
  if dragon:filters+=['equalizer=f=150:t=q:w=1:g=4','aecho=0.8:0.78:42|81:0.10|0.05']
  if thought:filters+=['lowpass=f=3400','aecho=0.8:0.85:37:0.06']
  while tempo>2:filters.append('atempo=2');tempo/=2
  filters += [f'atempo={tempo:.6f}','alimiter=limit=0.82'];run(['ffmpeg','-loglevel','error','-y','-i',wav,'-af',','.join(filters),'-ar','24000','-ac','1','-c:a','libvorbis','-q:a','4',str(out)])
  dur=float(sp.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(out)]));manifest[who+'|'+line]={'file':name,'duration':round(dur,3),'slot':slot,'speaker':who}
(voices/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
fs=24000;rng=np.random.default_rng(461)
def band(n,lo,hi):return sosfilt(butter(2,[lo,hi],fs=fs,btype='bandpass',output='sos'),rng.normal(0,1,n))
def save(kind,i,x):
 x=x/max(np.max(np.abs(x)),.01)*.78;fade=min(int(.012*fs),len(x)//2);x[:fade]*=np.linspace(0,1,fade);x[-fade:]*=np.linspace(1,0,fade)
 with tempfile.NamedTemporaryFile(suffix='.wav') as f:
  with wave.open(f.name,'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(fs);w.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes())
  run(['ffmpeg','-loglevel','error','-y','-i',f.name,'-c:a','libvorbis','-q:a','4',str(fx/f'{kind}{i}.ogg')])
for i in range(4):
 t=np.arange(int(fs*4.6))/fs;n=len(t);env=np.exp(-((t-1)/.65)**2)*.55+np.exp(-((t-2.75)/.75)**2);phase=2*np.pi*np.cumsum(35+i*4+3*np.sin(t*1.3))/fs;save('breath',i,env*(.18*band(n,45,260)+.32*band(n,150,850)+.22*band(n,650,2400)+.065*np.sin(phase)*(1+.15*np.sin(t*13))))
for i in range(5):
 t=np.arange(int(fs*1.3))/fs;n=len(t);phase=2*np.pi*np.cumsum(29+(58+i*3)*np.exp(-t*9))/fs;save('heavy',i,.68*np.sin(phase)*np.exp(-t*6)+.45*band(n,35,220)*np.exp(-t*7)+.24*band(n,240,1900)*np.exp(-t*12)+.09*band(n,1500,5400)*np.exp(-t*18))
for i in range(3):
 t=np.arange(int(fs*.8))/fs;n=len(t);env=np.sin(np.pi*t/.8)**1.5
 save('claw',i,env*(band(n,400,1600)*.7+band(n,1800,5600)*.45)*(1+.3*np.sin(t*(31+i*5))))
 save('scales',i,env*(band(n,160,650)*.4+band(n,850,2900)*.7)*(1+.4*np.sin(t*42)))
 save('touch',i,env*(band(n,320,1100)*.55+band(n,1200,2500)*.35))
for i in range(2):
 t=np.arange(int(fs*3.1))/fs;n=len(t);env=np.sin(np.pi*t/3.1)**2;save('accept',i,env*(np.sin(2*np.pi*(36+i*3)*t)*.5+np.sin(2*np.pi*(72+i*6)*t)*.13+band(n,60,450)*.23)*(1+.10*np.sin(t*22)))
 t=np.arange(int(fs*2.1))/fs;n=len(t);env=np.sin(np.pi*t/2.1)**2;save('human',i,env*(band(n,250,1050)*.4+band(n,1200,3700)*.7))
 t=np.arange(int(fs*8))/fs;n=len(t);env=.6+.15*np.sin(t*2.2)+.12*np.sin(t*5.1);save('flightwind',i,env*(band(n,100,1100)*.45+band(n,400,3600)*.28))
 t=np.arange(int(fs*1.2))/fs;env=np.exp(-((t-.15)/.085)**2)+.64*np.exp(-((t-.39)/.095)**2);save('heart',i,env*(.65*np.sin(2*np.pi*(48+i*3)*t)+.2*np.sin(2*np.pi*76*t)))
print('GENERATED',len(manifest),'voice files',len(list(fx.glob('*.ogg'))),'foley files')
