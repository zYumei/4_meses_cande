"""Instala MP3/WAV/OGG nombrados v000 ... v063 sin comprimir su duración."""
import argparse,json,shutil
from pathlib import Path
p=argparse.ArgumentParser(description='Importar voces definitivas a Basgiath. Se conservan los audios originales.');p.add_argument('carpeta',type=Path);p.add_argument('--fuente',default='externa');a=p.parse_args()
root=Path(__file__).resolve().parent.parent/'assets/private/v461/voices';mf=root/'manifest.json';data=json.loads(mf.read_text(encoding='utf-8'));backup=root/'manifest.provisional.json'
if not backup.exists():shutil.copy2(mf,backup)
original=json.loads(backup.read_text(encoding='utf-8'));out=root/'neural';out.mkdir(exist_ok=True);n=0
for key,v in data.items():
 stem=Path(original[key]['file']).stem;found=[a.carpeta/(stem+ext) for ext in ('.mp3','.wav','.ogg') if (a.carpeta/(stem+ext)).is_file()]
 if len(found)>1:raise SystemExit(f'Hay dos archivos para {stem}: deja solamente uno')
 if not found:continue
 f=found[0]
 if f.stat().st_size<200:raise SystemExit(f'Archivo demasiado pequeño: {f}')
 dest=out/f.name;shutil.copy2(f,dest);v.update(file='neural/'+f.name,source=a.fuente,duration=None);n+=1
mf.write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf-8');print(f'Voces incorporadas: {n}/{len(data)}. Las restantes siguen usando el audio provisional. La duración real se mide al cargar el juego.')
