# -*- coding: utf-8 -*-
"""Basgiath v66.2 - instalador de Foley de grabaciones reales.
No modifica JS, HTML, CSS, imagenes, musica ni sonidos de otras escenas.
"""
from __future__ import annotations
import argparse, array, hashlib, html, json, math, os, re, shutil, subprocess, sys, tempfile, urllib.request, urllib.parse, wave
from pathlib import Path

ROOT_REL = Path("assets/regreso/v66/foley")
MODULE = Path("js/correspondencia-v66.js")
RATE = 44100
UA = "BasgiathAudioInstaller/66.2 (personal project; public CC0 audio)"
# Cada referencia fue seleccionada por su descripcion y licencia CC0.
# Los recursos alternativos son grabaciones de papel/mapas o materiales
# pequenos, no reproducciones sinteticas de los gestos exactos.
FS = {
 "rustle": ("BenjaminNelan",353125,"Paper Rustle"),
 "slide": ("MTJohnson",444431,"Sliding Envelope.wav"),
 "flip": ("Beussa",749880,"Page turned"),
 "letter": ("MarcelWagner",632116,"Handling a letter.mp3"),
 "unfold": ("dalexgray",711853,"opening_note"),
 "fold": ("Anthousai",398896,"paper - folding 01.wav"),
 "trifold": ("achase4u",341805,"Letter Opening1.wav"),
 "stones": ("FOSSarts",740544,"small stones dropped on wooden table 1"),
}
BS = {
 "0363": ("DenisChardonnet","Great page that turns #1","great-page-that-turns-1-s0363.html"),
 "2213": ("Joseph SARDIN","Pages that turn #6","pages-that-turn-6-s2213.html"),
 "2211": ("Joseph SARDIN","Pages that turn #4","pages-that-turn-4-s2211.html"),
 "0785": ("Joseph SARDIN","Paper","paper-s0785.html"),
 "2797": ("Joseph SARDIN / BigSoundBank","Road map #2","road-map-2-s2797.html"),
 "2802": ("Joseph SARDIN / BigSoundBank","Road map #7","road-map-7-s2802.html"),
 "2808": ("Joseph SARDIN / BigSoundBank","Road map #13","road-map-13-s2808.html"),
 "2809": ("Joseph SARDIN / BigSoundBank","Road map #14","road-map-14-s2809.html"),
 "2810": ("Joseph SARDIN / BigSoundBank","Road map #15","road-map-15-s2810.html"),
 "1300": ("BigSoundBank","Broken twigs #2","brindilles-cassees-2-s1300.html"),
 "0581": ("BigSoundBank","Two dice on wooden table","two-dice-on-wooden-table-s0581.html"),
}
# filename: (primary, alternative, duration max, target active RMS dBFS,
#             peak ceiling dBFS, lowpass Hz, different take index)
PLAN={
 "receive": ("rustle","2211",.55,-31,-17,4800,0),
 "place": ("slide","0785",.52,-34,-20,3600,0),
 "turn": ("flip","0363",.78,-30,-17,5200,0),
 "wax-crack": ("1300",None,.18,-34,-18,3700,0),
 "wax-pieces": ("stones","0581",.33,-38,-22,3400,0),
 "official-open": ("letter","2802",.82,-30,-17,4800,0),
 "extract": ("letter","2808",.92,-31,-18,4600,2),
 "personal-open": ("unfold","2797",.70,-32,-19,4700,0),
 "paper-out": ("letter","2809",.57,-32,-18,4600,3),
 "paper-fold": ("trifold","2810",.40,-31,-18,4800,0),
 "store": ("fold","0785",.49,-33,-19,4400,1),
}
# The multi-action letter recording is segmented automatically, not
# hand-auditioned. Use the optional preview before committing if desired.
# A twig snap and small objects on wood are Foley stand-ins for the wax.

def get(url, timeout=18):
    req=urllib.request.Request(url, headers={"User-Agent":UA,"Accept":"*/*"})
    with urllib.request.urlopen(req,timeout=timeout) as r:
        data=r.read(25_000_001)
    if len(data)>25_000_000: raise ValueError("archivo demasiado grande")
    return data

def is_audio(data):
    return (len(data)>1000 and (data.startswith((b"RIFF",b"RF64",b"OggS",b"ID3",b"fLaC",b"FORM")) or (data[0]==255 and data[1]&0xe0==0xe0)))

def fs_page(key):
    author,id,title=FS[key]
    return f"https://freesound.org/people/{author}/sounds/{id}/"

def get_source(key, cache, local):
    if key in cache: return cache[key]
    if key in FS:
        author,num,title=FS[key]
        source_page=fs_page(key)
    else:
        author,title,page=BS[key]
        source_page="https://bigsoundbank.com/"+page
    if local:
        for basename in [key, str(FS[key][1]) if key in FS else key]:
            for ext in (".wav",".mp3",".ogg",".flac",".aiff",".aif"):
                file=local/(basename+ext)
                if file.is_file():
                    cache[key]=(file, source_page, author, title, "archivo local")
                    return cache[key]
    urls=[]
    if key in FS:
        # Public preview URLs advertised by the original sound page.
        # No login, API key or bypass of download restrictions.
        pages=[source_page, f"https://freesound.org/embed/sound/iframe/{num}/",
               source_page.replace("freesound.org","beta.freesound.org")]
        for page in pages:
            try:
                raw=html.unescape(get(page).decode("utf-8","replace")).replace(r"\/","/")
                matches=re.findall(r'(?:https?:)?//(?:cdn|freesound)\.freesound\.org/previews/[^"\'<>\s\\]+?\.(?:mp3|ogg)|(?:https?:)?//freesound\.org/data/previews/[^"\'<>\s\\]+?\.(?:mp3|ogg)',raw,re.I)
                # Also accept explicitly embedded relative preview paths.
                matches += re.findall(r'(?<![\w/])/(?:data/)?previews/\d+/\d+_\d+-(?:hq|lq)\.(?:mp3|ogg)',raw,re.I)
                candidates=[]
                for u in matches:
                    if not re.search(r"/"+str(num)+r"_",u): continue
                    if u.startswith("//"): u="https:"+u
                    elif u.startswith("/"): u=urllib.parse.urljoin("https://cdn.freesound.org",u)
                    candidates.append(u)
                urls+=sorted(set(candidates), key=lambda u:("hq" not in u, not u.endswith(".mp3")))
                if urls: break
            except Exception as e:
                print(f"  Vista previa {num}: {type(e).__name__}")
    else:
        # Published BigSoundBank direct audio URL structure.
        # WAV first, MP3 second; validate by file signature before decoding.
        for domain in ("https://bigsoundbank.com","https://lasonotheque.org"):
            urls += [f"{domain}/UPLOAD/bwf-en/{key}.wav",f"{domain}/UPLOAD/mp3/{key}.mp3"]
    for url in urls:
        try:
            data=get(url)
            if not is_audio(data): raise ValueError("respuesta no es audio")
            file=cache_dir/(key+Path(urllib.parse.urlparse(url).path).suffix)
            file.write_bytes(data)
            cache[key]=(file,source_page,author,title,url)
            return cache[key]
        except Exception as e:
            print("  No disponible:",url, type(e).__name__)
    raise RuntimeError("No se pudo obtener "+key+" ("+source_page+")")

def locate_ffmpeg(temp):
    ff=shutil.which("ffmpeg")
    if ff: return ff
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except ImportError: pass
    print("Se necesita FFmpeg para convertir los audios.")
    print("Descargando imageio-ffmpeg en una carpeta temporal (sin instalarlo en el sistema)...",flush=True)
    dep=Path(temp)/"decoder"
    subprocess.run([sys.executable,"-m","pip","install","--disable-pip-version-check","--no-input","--target",str(dep),"imageio-ffmpeg"],check=True)
    sys.path.insert(0,str(dep))
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()

def decode(path,ff):
    r=subprocess.run([ff,"-nostdin","-v","error","-i",str(path),"-vn","-ac","1","-ar",str(RATE),"-f","f32le","-"],capture_output=True,check=True)
    a=array.array("f");a.frombytes(r.stdout)
    if sys.byteorder!="little": a.byteswap()
    if len(a)<RATE*.09 or len(a)>RATE*180 or not all(math.isfinite(x) for x in a):
        raise ValueError("Duracion o datos de audio invalidos")
    if max(abs(x) for x in a)<1e-5: raise ValueError("Grabacion silenciosa")
    return a

def trim_take(a,duration,rank):
    # Segmentos de actividad con ventanas de 10ms. Seleccion moderada
    # por duracion, energia y factor de cresta. No genera sonidos nuevos.
    hop=RATE//100
    energies=[math.sqrt(sum(v*v for v in a[i:i+hop])/len(a[i:i+hop])) for i in range(0,len(a),hop)]
    mx=max(energies)
    floor=sorted(energies)[len(energies)//5]
    threshold=max(mx*.045,min(floor*3,mx*.15),.00004)
    active=[i for i,x in enumerate(energies) if x>=threshold]
    if not active: active=[energies.index(mx)]
    groups=[]
    for i in active:
        if not groups or i-groups[-1][-1]>12: groups.append([i])
        else: groups[-1].append(i)
    candidates=[]
    for g in groups:
        first=max(0,g[0]-2);last=min(len(energies),g[-1]+6)
        length=(last-first)/100
        if length<.035: continue
        if length>duration*1.35:
            win=max(5,round(duration*100))
            # Prefer a moderate moving region instead of the hardest spike.
            starts=list(range(first,max(first+1,last-win+1),max(3,win//3)))
            for start in starts:
                end=min(last,start+win)
                e=energies[start:end]
                rms=math.sqrt(sum(x*x for x in e)/len(e))
                crest=max(e)/max(rms,1e-7)
                score=abs(math.log(max(rms,1e-7)/max(mx*.25,1e-7)))+.15*crest
                candidates.append((score,start,end))
        else:
            e=energies[first:last]
            rms=math.sqrt(sum(x*x for x in e)/len(e))
            crest=max(e)/max(rms,1e-7)
            score=abs(length-duration)*1.1+abs(math.log(max(rms,1e-7)/max(mx*.25,1e-7)))+.1*crest
            candidates.append((score,first,last))
    if not candidates:
        peak=energies.index(mx)
        candidates=[(0,max(0,peak-3),min(len(energies),peak+int(duration*100)))]
    candidates.sort()
    # Pick disjoint windows so separate cues do not reuse exactly the same take.
    disjoint=[]
    for c in candidates:
        if all(c[2]<=d[1] or c[1]>=d[2] for d in disjoint):disjoint.append(c)
    _,first,last=disjoint[rank%len(disjoint)]
    n=round(duration*RATE)
    x=list(a[first*hop:min(len(a),last*hop,first*hop+n)])
    if len(x)<RATE*.04: raise ValueError("Recorte demasiado corto")
    return x, first/100

def render(a, duration, rms_db, peak_db, cutoff, rank, dest):
    x,start=trim_take(a,duration,rank)
    # Filter only: remove handling rumble and attenuate harsh high frequencies.
    # Two gentle one-pole low-pass stages. No synthesis, noise or artificial impacts.
    lp=1-math.exp(-2*math.pi*cutoff/RATE)
    hp=math.exp(-2*math.pi*95/RATE)
    last=out_hp=l1=l2=0.0
    for i,v in enumerate(x):
        out_hp=hp*(out_hp+v-last);last=v
        l1+=lp*(out_hp-l1);l2+=lp*(l1-l2)
        x[i]=l2
    fadein=max(1,min(int(.018*RATE),len(x)//4))
    fadeout=max(1,min(int(.055*RATE),len(x)//3))
    for i in range(fadein): x[i]*=.5-.5*math.cos(math.pi*i/fadein)
    for j in range(fadeout): x[-1-j]*=.5-.5*math.cos(math.pi*j/fadeout)
    rms=math.sqrt(sum(v*v for v in x)/len(x));peak=max(map(abs,x))
    if rms<1e-7: raise ValueError("Recorte silencioso")
    gain=min(10**(rms_db/20)/rms,10**(peak_db/20)/peak,6)
    pcm=array.array("h",(int(max(-32767,min(32767,v*gain*32767))) for v in x))
    if sys.byteorder!="little":pcm.byteswap()
    # Tiny silent tail avoids abrupt termination in the audio engine.
    pcm.extend([0]*int(.045*RATE))
    with wave.open(str(dest),"wb") as w:
        w.setnchannels(1);w.setsampwidth(2);w.setframerate(RATE);w.writeframes(pcm.tobytes())
    return {"inicio_segundos":round(start,3),"duracion_segundos":round(len(pcm)/RATE,3),"pico_dbfs":round(20*math.log10(peak*gain),1),"rms_dbfs":round(20*math.log10(rms*gain),1)}

def check_root(root):
    target=root/ROOT_REL
    if not (root/"index.html").is_file() or not (root/MODULE).is_file():
        raise RuntimeError("Ejecuta este archivo dentro de una copia de Basgiath_v66_1.")
    code=(root/MODULE).read_text(encoding="utf-8")
    if not all((target/(n+".wav")).is_file() and "'"+n+"'" in code for n in PLAN):
        raise RuntimeError("No coincide la estructura de audio de v66.1; no se modifico nada.")
    return target

def apply_files(root, target, prepared, meta):
    backup=root/"_backup_foley_v66_1"
    backup.mkdir(exist_ok=True)
    for n in PLAN:
        original=target/(n+".wav")
        old=backup/original.name
        if not old.exists():shutil.copy2(original,old)
    rollback=root/"_backup_foley_v66_2_ultimo"
    rollback.mkdir(exist_ok=True)
    for n in PLAN:shutil.copy2(target/(n+".wav"),rollback/(n+".wav"))
    try:
        for n in PLAN:
            dest=target/(n+".wav")
            tmp=dest.with_suffix(".wav.new")
            shutil.copy2(prepared/(n+".wav"),tmp)
            os.replace(tmp,dest)
    except Exception:
        for n in PLAN:shutil.copy2(rollback/(n+".wav"),target/(n+".wav"))
        raise
    (root/"CREDITOS_AUDIO_V66_2.json").write_text(json.dumps(meta,ensure_ascii=False,indent=2),encoding="utf-8")
    print("\nV66.2 AUDIO APLICADO: 11 WAV reemplazados.")
    print("No se modificaron archivos de codigo, imagenes ni musica.")
    print("Copia original:",backup)

def preview_html(folder,meta):
    rows=[]
    for n,m in meta.items():
        rows.append(f'<section><b>{html.escape(n)}</b> <small>{html.escape(m["titulo"])}</small><br><audio controls preload="none" src="{n}.wav"></audio></section>')
    (folder/"escuchar.html").write_text('<!doctype html><meta charset="utf-8"><title>Foley v66.2</title><style>body{background:#211b17;color:#eadcc6;font:16px system-ui;margin:32px}section{margin:18px 0}small{opacity:.7}</style><h1>Basgiath · Foley v66.2</h1><p>Preescucha de las tomas recortadas. La mezcla real del juego utiliza su volumen propio.</p>'+''.join(rows),encoding="utf-8")

def main():
    parser=argparse.ArgumentParser(description="Instala Foley real en una copia de Basgiath v66.1.")
    parser.add_argument("--root",type=Path,default=Path.cwd())
    parser.add_argument("--sources",type=Path,help="Opcional: originales WAV/MP3/OGG locales, nombrados por id.")
    parser.add_argument("--preview",action="store_true",help="Prepara audios sin reemplazar los anteriores.")
    parser.add_argument("--apply-preview",action="store_true",help="Instala los audios preparados por --preview.")
    parser.add_argument("--restore",action="store_true",help="Restaura los 11 audios originales de v66.1.")
    args=parser.parse_args();root=args.root.resolve();target=check_root(root)
    if args.restore:
        backup=root/"_backup_foley_v66_1"
        if not all((backup/(n+".wav")).is_file() for n in PLAN):raise RuntimeError("No existe una copia original completa.")
        for n in PLAN:shutil.copy2(backup/(n+".wav"),target/(n+".wav"))
        print("Audio v66.1 restaurado.");return
    prepared=root/"_preview_foley_v66_2"
    if args.apply_preview:
        meta=json.loads((prepared/"creditos.json").read_text(encoding="utf-8"))
        for n in PLAN:
            with wave.open(str(prepared/(n+".wav"))) as w:
                if w.getnframes()<100 or w.getsampwidth()!=2:raise RuntimeError("WAV preparado invalido")
            if hashlib.sha256((prepared/(n+".wav")).read_bytes()).hexdigest()!=meta[n]["sha256"]:raise RuntimeError("Archivo preparado modificado: "+n)
        apply_files(root,target,prepared,meta);return
    with tempfile.TemporaryDirectory(prefix="basgiath_foley_") as temp:
        global cache_dir
        cache_dir=Path(temp)
        ff=locate_ffmpeg(temp)
        cache={};decoded={};meta={}
        staged=cache_dir/"staged";staged.mkdir()
        for n,(primary,alternative,duration,rms,peak,cutoff,rank) in PLAN.items():
            print("\nPreparando",n,flush=True)
            errs=[]
            for key in [k for k in (primary,alternative) if k]:
                try:
                    f,page,author,title,url=get_source(key,cache,args.sources)
                    if key not in decoded:decoded[key]=decode(f,ff)
                    m=render(decoded[key],duration,rms,peak,cutoff,rank,staged/(n+".wav"))
                    m.update({"autor":author,"titulo":title,"licencia":"CC0 / dominio publico equivalente","fuente":page,"descarga":url,"alternativo":key!=primary,"sha256":hashlib.sha256((staged/(n+".wav")).read_bytes()).hexdigest()})
                    meta[n]=m
                    print("  OK:",title, m["duracion_segundos"],"s")
                    break
                except Exception as e:
                    errs.append(str(e));print("  Error:",str(e)[:300])
            else:raise RuntimeError("No se pudo preparar "+n+". Se mantienen los audios originales. "+ "; ".join(errs))
        assert set(meta)==set(PLAN)
        if args.preview:
            prepared.mkdir(exist_ok=True)
            for n in PLAN:shutil.copy2(staged/(n+".wav"),prepared/(n+".wav"))
            (prepared/"creditos.json").write_text(json.dumps(meta,ensure_ascii=False,indent=2),encoding="utf-8")
            preview_html(prepared,meta)
            print("\nPreescucha preparada:",prepared/"escuchar.html")
            print("No se modificaron los audios del juego.")
        else:apply_files(root,target,staged,meta)

if __name__=="__main__":
    try: main()
    except Exception as e:
        print("\nERROR:",e,file=sys.stderr)
        sys.exit(1)
