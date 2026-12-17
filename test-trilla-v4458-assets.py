import struct,zlib,json, numpy as np
from scipy.spatial.transform import Rotation as R
from pathlib import Path
# FBX binary, parse model names/parent relationships and animation names (skip arrays safely).
b=Path('assets/private/v43/Vaerath.fbx').read_bytes();assert b.startswith(b'Kaydara FBX Binary'); version=struct.unpack_from('<I',b,23)[0]; assert version<7500

def prop(pos):
 t=chr(b[pos]);pos+=1
 if t in 'YCBILFD':
  fmt={'Y':'h','C':'?','B':'b','I':'i','L':'q','F':'f','D':'d'}[t];v=struct.unpack_from('<'+fmt,b,pos)[0];return v,pos+struct.calcsize(fmt)
 if t in 'SR':
  n=struct.unpack_from('<I',b,pos)[0];pos+=4;v=b[pos:pos+n];return (v.decode('utf8','replace') if t=='S' else None),pos+n
 if t in 'fdlibc':
  n,enc,l=struct.unpack_from('<III',b,pos);return None,pos+12+l
 raise RuntimeError(t)
def nodes(pos,end):
 while pos+13<=end:
  stop,n,sz,ln=struct.unpack_from('<IIIB',b,pos);pos+=13
  if not stop:return
  name=b[pos:pos+ln].decode();pos+=ln; ps=[]
  for i in range(n):v,pos=prop(pos);ps.append(v)
  yield name,ps,list(nodes(pos,stop));pos=stop
root=list(nodes(27,len(b))); objects=next(x[2] for x in root if x[0]=='Objects'); connections=next(x[2] for x in root if x[0]=='Connections');models={p[0]:(p[1].split('\x00')[0],{q[1][0]:q[1][4:] for t,v,ch in c if t=='Properties70' for q in ch if q[0]=='P'}) for t,p,c in objects if t=='Model'}
print('FBX',version,'models',len(models));
for i,(n,p) in models.items():
 if any(t in n.lower() for t in ['neck','head','jaw','eye','hand_','foot_','thigh','calf','upperarm','lowerarm']):print(n,p.get('Lcl Translation'),p.get('Lcl Rotation'))
print('Animations',[p[1].split('\x00')[0] for t,p,c in objects if t=='AnimationStack'])
# Read actual GLB buffers and reproduce arm extraction count and rest-space palm samples.
b=Path('assets/presentation3d/v41/girl.glb').read_bytes();n=struct.unpack_from('<I',b,12)[0];d=json.loads(b[20:20+n]);raw=b[28+n:];M={};parents={c:i for i,x in enumerate(d['nodes']) for c in x.get('children',[])}
def mat(i):
 if i in M:return M[i]
 x=d['nodes'][i];a=np.eye(4);a[:3,:3]=R.from_quat(x.get('rotation',[0,0,0,1])).as_matrix()@np.diag(x.get('scale',[1,1,1]));a[:3,3]=x.get('translation',[0,0,0]);a=np.array(x['matrix']).reshape(4,4).T if 'matrix'in x else a;M[i]=mat(parents[i])@a if i in parents else a;return M[i]
def acc(i):
 a=d['accessors'][i];v=d['bufferViews'][a['bufferView']];dt=np.dtype({5126:'<f4',5123:'<u2',5125:'<u4',5121:'u1'}[a['componentType']]);k={'SCALAR':1,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']];return np.ndarray((a['count'],k),dtype=dt,buffer=raw,offset=v.get('byteOffset',0)+a.get('byteOffset',0),strides=(v.get('byteStride',dt.itemsize*k),dt.itemsize)).copy()
p=d['meshes'][0]['primitives'][0];attrs=p['attributes'];pos=acc(attrs['POSITION']);indices=acc(p['indices']).reshape(-1,3);js=acc(attrs['JOINTS_0']);ws=acc(attrs['WEIGHTS_0']);skin=d['skins'][0];names=[d['nodes'][j]['name'] for j in skin['joints']];ids=[i for i,n in enumerate(names) if any(t in n for t in ['RightArm','RightForeArm','RightHand'])];weights=(np.isin(js,ids)*ws).sum(1);keep=indices[(weights[indices].mean(1)>.55)&(weights[indices].min(1)>.08)];assert len(keep)>100
ib=acc(skin['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1);joint_mats=np.array([mat(j) for j in skin['joints']])@ib
wp=np.einsum('nvij,nj->nvi',joint_mats[js],np.column_stack((pos,np.ones(len(pos)))));wp=(wp*ws[:,:,None]).sum(1)[:,:3]
k=1.69/(wp[:,1].max()-wp[:,1].min());wp*=k;bone=lambda i:mat(i)[:3,3]*k
w=bone(50);f=bone(61)-w;f/=np.linalg.norm(f);t=bone(51)-w;t-=f*np.dot(t,f);t/=np.linalg.norm(t);norm=np.cross(t,f);ref=w+f*np.linalg.norm(bone(61)-w)*.56;pts=wp[np.unique(keep)]-ref;sel=pts[(abs(pts@f)<.025)&(abs(pts@t)<.035)];assert len(sel)>0
print('ARM: triangles',len(keep),'palm samples',len(sel),'arm lengths',np.linalg.norm(bone(48)-bone(49)),np.linalg.norm(bone(49)-w),'palm surface depth',np.max(sel@norm));print('PASS: real GLB mesh and palm selection')
# Independent forward-skinning check of the right arm at full extension.
# Uses the GLB's actual inverse bind matrices, vertex weights and joint hierarchy.
normalize=lambda x:x/np.linalg.norm(x)
def between(a,b):
 a,b=normalize(a),normalize(b);cross=np.cross(a,b);dot=np.clip(a@b,-1,1)
 if np.linalg.norm(cross)<1e-8:return np.eye(3) if dot>0 else R.from_rotvec(np.pi*normalize(np.cross(a,[1,0,0] if abs(a[0])<.8 else [0,1,0]))).as_matrix()
 return R.from_rotvec(normalize(cross)*np.arccos(dot)).as_matrix()
eye=np.array([0.,1.69,0.]);toward=np.array([0.,0.,-1.]);right=np.cross(toward,[0,1,0]);up=np.array([0.,1.,0.]);shoulder=eye+.19*right-.32*up-.04*toward;goal=eye-.28*up+.45*toward+.17*right
fingers=normalize(up+.20*toward);thumbdir=-right;normal=np.cross(thumbdir,fingers);palm_length=np.linalg.norm(bone(61)-w)*.56
source_basis=np.column_stack((t,f,norm));target_basis=np.column_stack((thumbdir,fingers,normal));arm_scale=np.diag([k,k,k,1]);G={i:arm_scale@mat(i) for i in range(len(d['nodes']))};shift=shoulder-G[48][:3,3]
for a in G.values():a[:3,3]+=shift
l1=np.linalg.norm(G[49][:3,3]-G[48][:3,3]);l2=np.linalg.norm(G[50][:3,3]-G[49][:3,3]);wrist=goal-fingers*palm_length;axis=normalize(wrist-shoulder);dist=np.clip(np.linalg.norm(wrist-shoulder),abs(l1-l2)+.001,l1+l2-.012);along=(l1*l1+dist*dist-l2*l2)/(2*dist);h=np.sqrt(max(0,l1*l1-along*along));pole=.65*right-up;pole=normalize(pole-axis*(pole@axis));elbow=shoulder+axis*along+pole*h;wrist_reach=shoulder+axis*dist

def descendants(i):
 return [i]+[x for c in d['nodes'][i].get('children',[]) for x in descendants(c)]
def rotate_at(i,delta):
 pivot=G[i][:3,3].copy()
 for j in descendants(i):G[j][:3,:3]=delta@G[j][:3,:3];G[j][:3,3]=pivot+delta@(G[j][:3,3]-pivot)
rotate_at(48,between(G[49][:3,3]-G[48][:3,3],elbow-G[48][:3,3]));rotate_at(49,between(G[50][:3,3]-G[49][:3,3],wrist_reach-G[49][:3,3]));
baseR=mat(50)[:3,:3]/np.linalg.norm(mat(50)[:3,:3],axis=0);currentR=G[50][:3,:3]/np.linalg.norm(G[50][:3,:3],axis=0);targetR=target_basis@source_basis.T@baseR;rotate_at(50,targetR@currentR.T)
assert np.linalg.norm(G[50][:3,3]-wrist_reach)<1e-5
jmat=np.array([G[j] for j in skin['joints']])@ib
out=(np.einsum('nvij,nj->nvi',jmat[js],np.column_stack((pos,np.ones(len(pos)))))*ws[:,:,None]).sum(1)[:,:3]
hand_ids=[i for i,n in enumerate(names) if 'RightHand' in n];hand_weights=(np.isin(js,hand_ids)*ws).sum(1);hand_vertices=out[(hand_weights>.8)&(weights>.8)];assert len(hand_vertices)>100
# Test the hand's position relative to Cande and projected view for representative
# contact framing; actual dragon pose and renderer are not simulated here.
assert np.min(-hand_vertices[:,2])>.045;assert np.max(np.linalg.norm(hand_vertices-eye,axis=1))<.85
for aspect,fov in [(16/9,90),(9/16,105)]:
 target=np.array([0.,2.1,-1.8])*.74+goal*.26;forward=normalize(target-eye);camright=normalize(np.cross(forward,up));camup=np.cross(camright,forward);pv=hand_vertices-eye;depth=pv@forward;vertical=np.tan(np.deg2rad(fov/2));x=(pv@camright)/(depth*vertical*aspect);y=(pv@camup)/(depth*vertical);inside=((depth>.045)&(abs(x)<1)&(abs(y)<1)).mean();assert inside>.90,(aspect,inside);print('HAND projection',aspect,'visible fraction',round(float(inside),3))
print('PASS: independent skinning of actual GLB right arm, reachable wrist and representative projection.')
