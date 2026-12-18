#!/usr/bin/env python3
"""Basgiath v68.6: cola local reanudable de Gemini 3.8 Flash TTS."""
import argparse, base64, hashlib, io, json, os, re, shutil, subprocess, sys, time, urllib.request, urllib.error, wave
from pathlib import Path
from array import array
ROOT = Path(__file__).resolve().parent
OUT = ROOT / "Audios Basgiath"
MANIFEST = ROOT / "guion_v686.json"
MODEL = "gemini-3.8-flash-tts"
URL = "https://generativelanguage.googleapis.com/v1beta/interactions"
STATE = OUT / "_progreso.json"
RAW = OUT / "_Originales Vaerath"
class StopKey(Exception): pass
class StopJob(Exception): pass

def digest(b): return hashlib.sha256(b).hexdigest()
def atomic(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_name(path.name + ".tmp")
    with tmp.open("wb") as f:
        f.write(data)
        f.flush()
        os.fsync(f.fileno())
    os.replace(tmp, path)
def json_write(path, value):
    atomic(path, json.dumps(value, ensure_ascii=False, indent=2).encode("utf-8"))
def fingerprint(r):
    return digest(json.dumps([MODEL,r["id"],r["texto"],r["voz"],r["estilo"],"ancestral-v1" if r["personaje"]=="Vaerath" else ""],ensure_ascii=False).encode())
def inspect_wav(data):
    with wave.open(io.BytesIO(data),"rb") as w:
        sr, channels, width, frames = w.getframerate(),w.getnchannels(),w.getsampwidth(),w.getnframes()
        raw = w.readframes(frames)
    if width!=2 or channels!=1 or not 8000<=sr<=96000 or frames < sr*.15 or len(raw)!=frames*channels*width:
        raise ValueError("WAV inválido o incompleto")
    samples=array("h",raw)
    if sys.byteorder!="little": samples.byteswap()
    if max(abs(v) for v in samples)<100: raise ValueError("audio vacío o casi silencioso")
    return round(frames/sr,3)

def load_catalog():
    m=json.loads(MANIFEST.read_text(encoding="utf-8"))
    if m["model"]!=MODEL: raise StopJob("Modelo diferente del catálogo.")
    rows=m["entries"]
    if len({r["id"] for r in rows})!=len(rows) or len({r["archivo"] for r in rows})!=len(rows): raise StopJob("IDs o rutas duplicados.")
    for r in rows:
        x=Path(r["archivo"])
        if x.is_absolute() or ".." in x.parts or len(x.parts)!=2: raise StopJob("Ruta inválida.")
    return rows
def load_state():
    if not STATE.exists(): return {"model":MODEL,"completados":{}}
    s=json.loads(STATE.read_text(encoding="utf-8"))
    if s.get("model")!=MODEL: raise StopJob("El progreso corresponde a otro modelo.")
    return s

def record(state,r,path,seconds):
    state["completados"][r["id"]]={"sha256":digest(path.read_bytes()),"fingerprint":fingerprint(r),"duracion_s":seconds,"archivo":r["archivo"],"voz":r["voz"]}
    json_write(STATE,state)

def done(r,state,recover=True):
    path=OUT/r["archivo"]
    if r.get("reutilizado"):
        if not path.is_file() or digest(path.read_bytes())!=r["sha256"]:
            raise StopJob("MP3 aprobado de la Trilla ausente o alterado: "+r["archivo"])
        return True
    prior=state["completados"].get(r["id"])
    if prior and prior["fingerprint"]!=fingerprint(r):
        raise StopJob("Cambió el texto, la voz o el estilo de "+r["id"]+". No se sobrescribe el audio anterior.")
    if not path.is_file(): return False
    try:
        data=path.read_bytes()
        seconds=inspect_wav(data)
    except (OSError,ValueError,wave.Error,EOFError):
        if not recover: return False
        raise StopJob("WAV existente inválido: "+r["archivo"]+". Revisalo o movelo fuera de la carpeta.")
    if prior and prior["sha256"]!=digest(data): raise StopJob("Audio alterado: "+r["archivo"])
    if not prior and recover:
        receipt=path.with_suffix('.receipt.json')
        if not receipt.is_file():raise StopJob("WAV sin registro de generación: "+r["archivo"]+". Movelo fuera de esta carpeta y reanudá.")
        saved=json.loads(receipt.read_text(encoding='utf-8'))
        if saved.get("fingerprint")!=fingerprint(r) or saved.get("sha256")!=digest(data):
            raise StopJob("WAV no coincide con el recibo local: "+r["archivo"])
        record(state,r,path,seconds)
    return True

def request_audio(key,r):
    payload={"model":MODEL,
             "input":[{"type":"user_input","content":[{"type":"text","text":r["texto"],"annotations":[{"type":"speech_metadata","style":r["estilo"]}]}]}],
             "response_format":{"type":"audio"},"generation_config":{"speech_config":[{"voice":r["voz"]}]}}
    body=json.dumps(payload,ensure_ascii=False).encode("utf-8")
    short_quota_retry=0
    for attempt in range(5):
        try:
            req=urllib.request.Request(URL,data=body,headers={"x-goog-api-key":key,"Content-Type":"application/json"},method="POST")
            with urllib.request.urlopen(req,timeout=180) as res: result=json.loads(res.read())
            blocks=[c for s in result.get("steps",[]) if s.get("type")=="model_output" for c in s.get("content",[]) if c.get("type")=="audio" and c.get("data")]
            if not blocks:
                raise StopJob("Gemini no devolvió audio para "+r["id"]+". Revisá el estado del servicio y el texto; no se marcó como generado.")
            data=base64.b64decode(blocks[-1]["data"],validate=True)
            inspect_wav(data)
            return data
        except urllib.error.HTTPError as e:
            msg=e.read().decode("utf-8",errors="replace").lower()
            # Never print API response bodies or credentials.
            if e.code==429:
                daily=any(s in msg for s in ("per day","per_day","perday","daily","requestsperday","requests_per_day"))
                m=re.search(r'"retryDelay"\s*:\s*"([0-9.]+)s"',msg,re.I)
                delay=float(m.group(1)) if m else 65
                retry_after=e.headers.get("Retry-After","")
                try: delay=max(delay,float(retry_after))
                except ValueError: pass
                if not daily and short_quota_retry==0 and delay<=180:
                    short_quota_retry+=1
                    print(f"  Límite temporal posible. Esperando {max(5,delay+2):.0f} s antes de reintentar...",flush=True)
                    time.sleep(max(5,delay+2));continue
                raise StopKey("Cuota agotada o límite persistente (HTTP 429).")
            if e.code in (401,403) or (e.code==400 and any(x in msg for x in ("api_key_invalid","api key not valid","api key expired"))):
                raise StopKey(f"Clave no válida, sin permisos o sin acceso al modelo (HTTP {e.code}).")
            if e.code in (408,500,502,503,504) and attempt<4:
                delay=min(60,5*2**attempt);print(f"  Error temporal HTTP {e.code}; reintento en {delay}s.",flush=True);time.sleep(delay);continue
            raise StopJob(f"Error HTTP {e.code} en {r['id']}. Verificá modelo, permisos, texto y servicio en AI Studio. No se omitió la frase.")
        except (urllib.error.URLError,TimeoutError,ConnectionError) as e:
            if attempt==4: raise StopJob("Conexión inestable. Volvé a iniciar el mismo script; no se perdió el progreso.")
            delay=min(60,5*2**attempt);print(f"  Problema de conexión; reintento en {delay}s.",flush=True);time.sleep(delay)
        except (ValueError,wave.Error,EOFError) as e:
            raise StopJob("Gemini devolvió datos de audio inválidos para "+r["id"]+". No se guardó como completo.")
    raise StopJob("Se agotaron los reintentos.")

def ffmpeg_path():
    f=shutil.which("ffmpeg")
    if f:return f
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except ImportError:
        raise StopJob("No está FFmpeg. Instalá FFmpeg o ejecutá py -3 -m pip install imageio-ffmpeg; luego reanudá el mismo script.")

def ancestral(raw,dest,r):
    # -4 semitonos principal / -9 semitonos capa grave; mantener velocidad.
    # La mezcla/reverberación se aproxima a la versión aprobada, no es una copia exacta del preset histórico.
    f=ffmpeg_path()
    temp=dest.with_name(dest.stem+".fx.tmp.wav")
    filtergraph=("[0:a]aresample=24000,asplit=2[p][g];"
                 "[p]asetrate=19049,aresample=24000,atempo=1.259921,highpass=f=45,bass=g=3:f=120,volume=0.84[p1];"
                 "[g]asetrate=14270,aresample=24000,atempo=1.681793,lowpass=f=450,volume=0.16[g1];"
                 "[p1][g1]amix=inputs=2:duration=longest:normalize=0,"
                 "aecho=0.85:0.90:48|112:0.12|0.065,alimiter=limit=0.88[out]")
    dest.parent.mkdir(parents=True,exist_ok=True)
    result=subprocess.run([f,"-nostdin","-v","error","-y","-i",str(raw),"-filter_complex",filtergraph,"-map","[out]","-ac","1","-ar","24000","-c:a","pcm_s16le",str(temp)],capture_output=True)
    if result.returncode:
        temp.unlink(missing_ok=True)
        raise StopJob("No se pudo aplicar el tratamiento ancestral. La voz original se conservó; se reanudará sin consumir otra solicitud.")
    data=temp.read_bytes();inspect_wav(data);json_write(dest.with_suffix('.receipt.json'),{"fingerprint":fingerprint(r),"sha256":digest(data)});os.replace(temp,dest)

def generate(r,key,state):
    path=OUT/r["archivo"]
    if r["personaje"]=="Vaerath":
        raw=RAW/(r["id"]+".wav")
        if raw.exists():
            signature=raw.with_suffix('.json')
            if not signature.exists() or json.loads(signature.read_text(encoding='utf-8')).get('fingerprint')!=fingerprint(r):
                raise StopJob("El WAV original de Vaerath no coincide con el guion: "+r["id"])
            inspect_wav(raw.read_bytes())
        else:
            atomic(raw,request_audio(key,r))
            json_write(raw.with_suffix('.json'),{"fingerprint":fingerprint(r)})
        ancestral(raw,path,r)
    else:
        data=request_audio(key,r)
        json_write(path.with_suffix('.receipt.json'),{"fingerprint":fingerprint(r),"sha256":digest(data)})
        atomic(path,data)
    record(state,r,path,inspect_wav(path.read_bytes()))

def summary(rows,state):
    counts={}
    pending=[]
    for r in rows:
        pair=counts.setdefault(r["personaje"],[0,0])
        pair[1]+=1
        if done(r,state):pair[0]+=1
        else:pending.append(r)
    print("\nEstado de Audios Basgiath")
    for char,(d,t) in counts.items():print(f"  {char:25s} {d:3d}/{t:3d}")
    print(f"\nTotal: {len(rows)-len(pending)}/{len(rows)} | Pendientes: {len(pending)}",flush=True)
    return pending

def install_root():
    target=ROOT.parents[1]
    if not (target/'index.html').is_file() or 'voces-v686-trilla.js' not in (target/'index.html').read_text(encoding='utf-8') or not (target/'js'/'voces-v686-ready.js').is_file():
        raise StopJob("Extraé la actualización encima del proyecto antes de ejecutar el generador.")
    return target

def activate(target,ready):
    atomic(target/'js'/'voces-v686-ready.js',('window.VOCES686_READY = '+json.dumps(sorted(ready))+';\n').encode())

def install_one(target,r,state,ready):
    # The completed clip was already recorded and validated. Never rewrite unchanged media.
    source=OUT/r["archivo"]
    audio=source.read_bytes()
    prior=state["completados"][r["id"]]
    if digest(audio)!=prior["sha256"]: raise StopJob("Audio alterado: "+r["archivo"])
    dest=target/'assets'/'voces'/'v686'/(r["id"]+'.wav')
    if not dest.is_file() or digest(dest.read_bytes())!=prior["sha256"]:
        atomic(dest,audio)
    ready.add(r["id"])

def install(rows,state):
    target=install_root();ready=set()
    for r in rows:
        if done(r,state): install_one(target,r,state,ready)
    activate(target,ready)
    print(f"Instalados y activados {len(ready)}/{len(rows)} audios nuevos.")
    return ready
def main():
    ap=argparse.ArgumentParser()
    actions=ap.add_mutually_exclusive_group()
    actions.add_argument("--estado",action="store_true")
    actions.add_argument("--instalar",action="store_true")
    actions.add_argument("--verificar",action="store_true")
    args=ap.parse_args()
    rows=load_catalog();state=load_state();pending=summary(rows,state)
    if args.estado:return 0
    if args.instalar:install(rows,state);return 0
    if args.verificar:
        if pending:
            print("No publiques todavía: quedan voces por generar.",flush=True)
            return 2
        target=ROOT.parents[1]
        for r in rows:
            p=target/'assets'/'voces'/'v686'/(r['id']+'.wav')
            if not p.is_file() or digest(p.read_bytes())!=digest((OUT/r['archivo']).read_bytes()):
                raise StopJob("Falta o no coincide el audio instalado: "+r['id'])
        readyfile=target/'js'/'voces-v686-ready.js'
        try: ready=json.loads(readyfile.read_text(encoding='utf-8').split('=',1)[1].strip().rstrip(';'))
        except (IndexError,ValueError,OSError):raise StopJob("No se pudo verificar el registro de voces activadas.")
        if set(ready)!={r['id'] for r in rows}:raise StopJob("El registro de voces activadas no coincide.")
        print("Todas las voces nuevas están instaladas y verificadas por hash. Falta escuchar las voces y probar la historia.",flush=True)
        return 0
    if not pending:install(rows,state);return 0
    key=os.environ.get("GEMINI_API_KEY","").strip()
    if not key: raise StopKey("No se recibió clave API.")
    if any(r["personaje"]=="Vaerath" for r in pending):ffmpeg_path()
    target=install_root();ready=install(rows,state)
    previous=None
    for i,r in enumerate(pending,1):
        if r["personaje"]!=previous:
            previous=r["personaje"];print(f"\n=== Audios {previous} | {r['voz']} ===",flush=True)
        print(f"[{len(rows)-len(pending)+i}/{len(rows)}] {r['id']} | {r['texto'][:80]}",flush=True)
        generate(r,key,state)
        install_one(target,r,state,ready);activate(target,ready)
        print("  OK: guardado y comprobado",flush=True)
        time.sleep(1.0)
    summary(rows,state)
    print("Todos los audios del catálogo están completos. Ejecutá --verificar antes de publicar.",flush=True)
    return 0

if __name__=="__main__":
    try: sys.exit(main())
    except StopKey as e: print("\n"+str(e)+" Progreso guardado.",flush=True);sys.exit(75)
    except (StopJob,ValueError, OSError, wave.Error, EOFError) as e:
        # Exceptions here concern local files/config, not HTTP response bodies.
        print("\nDetenido: "+str(e)+"\nNo se descartaron los audios ya guardados.",flush=True);sys.exit(1)
    except KeyboardInterrupt:print("\nInterrumpido. Volvé a ejecutar el mismo script para continuar.",flush=True);sys.exit(130)

