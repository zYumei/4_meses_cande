#!/usr/bin/env python3
"""Auditoría local de datos y rutas v68.6, sin red, sin generar audios."""
from pathlib import Path
import csv,json,re
root=Path(__file__).resolve().parents[2]
def read(p):return (root/p).read_text(encoding='utf-8-sig')
def data(p):return json.loads(read(p))
def csvdata(p):return list(csv.DictReader(read(p).splitlines(),delimiter=';'))
def extract(src,marker):
 pos=src.index(marker)+len(marker)
 return json.JSONDecoder().raw_decode(src[pos:].lstrip())[0]
def demand(test,detail):
 if not test:raise SystemExit('ERROR: '+str(detail))
rows={r['id']:r for r in csvdata('VOCES_V686_ACTIVAS.csv')}
catalog=data('tools/v686-voces/guion_v686.json')['entries']
ids={r['id'] for r in catalog}
demand(len(ids)==len(catalog),'IDs repetidos')
audit=csvdata('VOCES_V686_CAMBIOS.csv')
demand({int(r['punto']) for r in audit}==set(range(1,57)),'faltan puntos aprobados')
src=read('js/voces-v68.js')
paths=extract(src,'PATHS=');keys=extract(src,'KEYS=');texts=extract(src,'TEXT=')
for source,km in keys.items():
 for key,voiceids in km.items():
  for id in voiceids:demand(id in rows and id in paths,(source,key,id))
for source,tm in texts.items():
 for txt,voiceids in tm.items():
  for id in voiceids:demand(id in rows and id in paths,(source,txt,id))
for r in catalog:
 id=r['id'];demand(id in rows and r['texto']==rows[id]['texto'] and r['voz']==rows[id]['voz'],id)
 if id.startswith('s'):demand(paths.get(id)=='assets/voces/v686/'+id+'.wav',id)
for source in ['pasillos-v62','formacion-v63','gravedad-v64','dominio-v65-data','correspondencia-v66','fin-v67-data']:
 s=read('js/'+source+'.js')
 if source=='dominio-v65-data':a=extract(s,'window.BASGIATH65=')['events']
 elif source=='fin-v67-data':a=extract(s,'window.BASGIATH67_NODES = ')
 elif source=='correspondencia-v66':a=extract(s,'const nodes=')
 else:a=extract(s,'const lines=')
 count=0
 for i,x in enumerate(a):
  t=x[2] if isinstance(x,list) else x.get('text')
  if not t:continue
  id=keys[source][str(i)][0];demand(rows[id]['texto']==t,(source,i,id));count+=1
 print(f'OK {source}: {count} locuciones asociadas exactamente al texto')
m=data('assets/private/v461/voices/manifest.json')
override=extract(read('js/voces-v686-trilla.js'),'window.VOCES686_TRILLA = ')
demand(set(override).issubset(m),'clave antigua Trilla no encontrada')
trilla_src=read('js/trilla-state.mjs')+read('js/trilla3d.mjs')
new_keys=set()
for key,v in m.items():
 o=override.get(key);k=o['key'] if o else key;id=re.search(r'v\d{3}',v['file']).group()
 demand(k.split('|',1)[1] in trilla_src,('Trilla',k))
 if o:demand(o['id']==id and o['id'] in ids and rows[id]['texto']==k.split('|',1)[1],o)
 new_keys.add(k)
demand(len(new_keys)==64,'Trilla: inventario distinto de 64')
demand(len(override)==len([x for x in ids if x.startswith('v')]),'Trilla: faltan clips del catálogo')
ready=set(extract(read('js/voces-v686-ready.js'),'window.VOCES686_READY = '))
demand(ready<=ids,'registro de activación contiene IDs desconocidos')
missing=[id for id in ready if not (root/'assets/voces/v686'/f'{id}.wav').is_file()]
demand(not missing,('rutas activadas ausentes',missing))
print(f'OK 56 puntos; {len(catalog)} grabaciones por generar ({len(override)} de Trilla); {len(ready)} activadas, {len(ids-ready)} pendientes.')
print('La comprobación no transcribe audio ni ejecuta los gráficos en un dispositivo.')
