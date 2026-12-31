"""Temporary stand-in for out/scans/Carla.glb (the licensed scan is not in the repo).
Own procedural mesh on a skeleton with the proportions in src/crowd/poses.js.
usage: python standin.py OUT.glb     (needs numpy)"""
import sys, json, struct, zlib
import numpy as np
A = lambda *v: np.array(v, float)
unit = lambda v: v/np.linalg.norm(v)
J, PAR, ROT = {}, {}, {}
def bone(n, par, p, R=None): J[n], PAR[n], ROT[n] = np.array(p, float), par, np.eye(3) if R is None else R
bone('root', None, (0,0,0)); bone('hip','root',(0,966,-10)); bone('spine_01','hip',(0,1084,-8))
bone('spine_02','spine_01',(0,1202,-8)); bone('spine_03','spine_02',(0,1320,-12)); bone('neck','spine_03',(0,1439,-14))
bone('head','neck',(0,1500,0)); bone('head_end','head',(0,1687,0)); bone('jaw','head',(0,1545,25))
FING = {}
for s, k in ((1,'_l'),(-1,'_r')):
    m = lambda x,y,z: (s*x,y,z)
    bone('eye'+k,'head',m(31,1615,78))
    bone('shoulder'+k,'spine_03',m(35,1372,-10)); sh = A(*m(158,1362,-14)); bone('upperarm'+k,'shoulder'+k,sh)
    d = unit(A(s,-1,0)); el = sh+242*d; bone('lowerarm'+k,'upperarm'+k,el)
    f = unit(A(s,-1,.16)); ha = el+287*f; bone('lowerarm_twist'+k,'lowerarm'+k,el+140*f); bone('hand'+k,'lowerarm'+k,ha)
    palm = unit(A(-s,-1,0))
    def frame(along):
        x = unit(along)*s; y = palm*s; y = unit(y-x*(x@y)); return np.stack([x,y,np.cross(x,y)],1)
    for name, fwd, start, L, spread in (('index',27,82,(40,24,22),.10),('middle',6,80,(44,28,23),.02),('ring',-14,77,(41,26,22),-.06),('pinky',-33,70,(32,20,19),-.15),('thumb',32,24,(38,31,26),.95)):
        a = unit(d+A(0,0,spread)+(palm*.25 if name=='thumb' else 0)); p = ha+d*start+A(0,0,fwd)
        par, pts = 'hand'+k, []
        for i in range(4):
            n = f'{name}_0{i+1}{k}' if i < 3 else f'{name}_end{k}'
            bone(n, par, p, frame(a)); pts.append(p); par = n
            if i < 3: p = p+a*L[i]
        FING[name+k] = pts
    bone('upperleg'+k,'hip',m(96,960,-12)); bone('lowerleg'+k,'upperleg'+k,m(98,487,-6)); bone('lowerleg_twist'+k,'lowerleg'+k,m(99,300,-14))
    bone('foot'+k,'lowerleg'+k,m(100,123,-20)); bone('ball'+k,'foot'+k,m(102,22,110)); bone('foot_end'+k,'ball'+k,m(103,12,180))
# parents first, children nested; index order is insertion order
names = list(J); idx = {n:i for i,n in enumerate(names)}
P, W, T = [], [], []
def grid(rows, cols, fn, caps=True):
    base = len(P)
    for r in range(rows+1):
        for c in range(cols):
            p, w = fn(r/rows, 2*np.pi*c/cols); P.append(p); W.append(w)
    q = lambda r,c: base+r*cols+c%cols
    for r in range(rows):
        for c in range(cols): T.extend([[q(r,c),q(r,c+1),q(r+1,c+1)],[q(r,c),q(r+1,c+1),q(r+1,c)]])
bump = lambda v,c,w: np.exp(-((v-c)/w)**2)
def head(v, a):                       # bottom to top, a=0 faces +Z
    t = np.pi*(v-.5); y = 1612+103*np.sin(t); r = np.cos(t)**.72
    jaw = 1-.36*np.clip((1585-y)/80,0,1)**1.5
    x = 69*r*jaw*np.sign(np.sin(a))*abs(np.sin(a))**.88; c = np.cos(a)
    z = 12+(89 if c>0 else 92)*r*np.sign(c)*abs(c)**.85
    if c > 0:
        z = z+(12 if y<1560 else 0)*np.clip((1560-y)/30,0,1)*c**4
        z += 19*bump(x,0,9)*bump(y,1586,13)+9*bump(x,0,8)*bump(y,1604,16)+4*bump(x,0,22)*bump(y,1550,9)
    return A(x,y,z), {'head':1}
grid(56, 72, head)
def neck(v, a):
    y = 1425+115*v; w = np.clip((y-1445)/70,0,1); return A(50*np.sin(a),y,-12+8*v+50*np.cos(a)), {'neck':1-w,'head':w}
grid(12, 32, neck)
def tube(pts, rad, wt, ref, rows=22, cols=20, tip=False):
    pts = np.array(pts); L = np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))]
    def fn(v, a):
        s = v*L[-1]; i = min(np.searchsorted(L,s,'right')-1,len(L)-2); d = unit(pts[i+1]-pts[i]); p = pts[i]+d*(s-L[i])
        e1 = unit(ref-d*(ref@d)); e2 = np.cross(e1,d); ra, rb = rad(v)
        if tip:
            e = L[-1]-s; R = max(ra,rb); k = np.sqrt(max(0,1-((R-e)/R)**2)) if e<R else 1; ra, rb = ra*k, rb*k
        return p+e1*ra*np.cos(a)+e2*rb*np.sin(a), wt(s)
    grid(rows, cols, fn)
def chain(bs, starts, blend):
    def w(s):
        out = {bs[0]:1.}
        for b, at in zip(bs[1:], starts):
            t = np.clip((s-at+blend)/(2*blend),0,1); out = {k:x*(1-t) for k,x in out.items()}; out[b] = t
        return {k:x for k,x in out.items() if x>0}
    return w
for s, k in ((1,'_l'),(-1,'_r')):
    d = unit(A(s,-1,0)); palm = unit(A(-s,-1,0)); h = J['hand'+k]
    r = lambda v: (np.interp(v,[0,.3,.45,.8,1],[17,16,15,13,8]), np.interp(v,[0,.3,.45,.8,1],[25,24,34,40,34]))
    tube([h-d*38,h+d*92], r, chain(['lowerarm'+k,'hand'+k],[34],16), palm, tip=True)
    for n, rr in (('index',9.2),('middle',9.6),('ring',9),('pinky',7.8),('thumb',11)):
        p = FING[n+k]; L = np.cumsum([np.linalg.norm(b-a) for a,b in zip(p,p[1:])])
        tube([p[0]-(p[1]-p[0])*.35,*p], lambda v,rr=rr:(rr*(1-.2*v),rr*(1-.16*v)),
             chain([f'{n}_01{k}',f'{n}_02{k}',f'{n}_03{k}'],[L[0]*1+.35*L[0],L[1]+.35*L[0]],5), palm, rows=20, cols=14, tip=True)
    a, b, c = J['upperleg'+k], J['lowerleg'+k], J['foot'+k]; top = a+A(0,40,0)
    r = lambda v: (np.interp(v,[0,.12,.35,.56,.7,.93,1],[104,100,80,58,57,40,40]),)*2
    grid_w = chain(['hip','upperleg'+k,'lowerleg'+k],[55,513],55)
    tube([top,a,b,c], r, grid_w, A(0,0,1), rows=60, cols=36)
P = np.array(P)/1000; T = np.array(T)
N = np.zeros_like(P); n = np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]])
# every part is a closed-ish tube: turn each outward as one, by signed volume
from collections import deque
lab = np.arange(len(P))
while True:
    m = lab[T].min(1); new = lab.copy(); [np.minimum.at(new,T[:,i],m) for i in range(3)]
    if (new==lab).all(): break
    lab = new
for L in np.unique(lab):
    t = lab[T[:,0]]==L; c = P[lab==L].mean(0)
    if (n[t]*(P[T[t]].mean(1)-c)).sum() < 0: T[t] = T[t][:,::-1]; n[t] *= -1
for i in range(3): np.add.at(N,T[:,i],n)
N /= np.linalg.norm(N,axis=1,keepdims=True)+1e-12
JI = np.zeros((len(P),4),'<u2'); JW = np.zeros((len(P),4),'<f4')
for i, w in enumerate(W):
    top = sorted(w.items(), key=lambda q:-q[1])[:4]; tot = sum(x for _,x in top)
    for j,(b,x) in enumerate(top): JI[i,j], JW[i,j] = idx[b], x/tot
M = {b:np.block([[ROT[b],(J[b]/1000)[:,None]],[np.zeros((1,3)),1]]) for b in names}
blob, views, acc = bytearray(), [], []
def view(b):
    global blob; blob += bytes(-len(blob)%4); views.append(dict(buffer=0,byteOffset=len(blob),byteLength=len(b))); blob += b; return len(views)-1
def arr(a, kind, dt, bounds=False):
    a = np.ascontiguousarray(a,dtype=dt); q = dict(bufferView=view(a.tobytes()),type=kind,count=len(a),componentType={'<f4':5126,'<u2':5123}[dt])
    if bounds: r = a.reshape(len(a),-1); q['min'], q['max'] = r.min(0).tolist(), r.max(0).tolist()
    acc.append(q); return len(acc)-1
assert len(P) < 65536
def quat(R):
    w = np.sqrt(max(0,1+np.trace(R)))/2
    if w > 1e-3: return [(R[2,1]-R[1,2])/4/w,(R[0,2]-R[2,0])/4/w,(R[1,0]-R[0,1])/4/w,w]
    i = int(np.argmax(np.diag(R))); j,k = (i+1)%3,(i+2)%3; t = np.sqrt(1+R[i,i]-R[j,j]-R[k,k]); q=[0,0,0,(R[k,j]-R[j,k])/2/t]
    q[i]=t/2; q[j]=(R[j,i]+R[i,j])/2/t; q[k]=(R[k,i]+R[i,k])/2/t; return q
nodes = [dict(name='Carla',mesh=0,skin=0)]
for b in names:
    m = np.linalg.inv(M[PAR[b]])@M[b] if PAR[b] else M[b]
    nd = dict(name=b,rotation=[float(x) for x in quat(m[:3,:3])],translation=m[:3,3].tolist()); ch = [idx[c]+1 for c in names if PAR[c]==b]
    if ch: nd['children'] = ch
    nodes.append(nd)
g = np.clip(172+np.random.default_rng(7).normal(0,5,(64,64)),0,255).astype(np.uint8); rgb = np.stack([g,(g*.86).astype(np.uint8),(g*.78).astype(np.uint8)],-1)
ch = lambda k,d: struct.pack('>I',len(d))+k+d+struct.pack('>I',zlib.crc32(k+d))
png = b'\x89PNG\r\n\x1a\n'+ch(b'IHDR',struct.pack('>IIBBBBB',64,64,8,2,0,0,0))+ch(b'IDAT',zlib.compress(b''.join(b'\0'+r.tobytes() for r in rgb)))+ch(b'IEND',b'')
UV = np.stack([.5+P[:,0]*.4,.5+P[:,1]*.25],1)
at = dict(POSITION=arr(P,'VEC3','<f4',True),NORMAL=arr(N,'VEC3','<f4'),TEXCOORD_0=arr(UV,'VEC2','<f4'),JOINTS_0=arr(JI,'VEC4','<u2'),WEIGHTS_0=arr(JW,'VEC4','<f4'))
ind = arr(T.reshape(-1),'SCALAR','<u2'); ibm = arr(np.array([np.linalg.inv(M[b]).T for b in names]).reshape(-1,16),'MAT4','<f4')
hip = np.array(nodes[idx['hip']+1]['translation'])
time = arr([0,.5,1],'SCALAR','<f4',True); tr = arr(np.array([hip,hip+[0,.01,0],hip]),'VEC3','<f4')   # placeholder: the game animates in code
img = view(png); blob += bytes(-len(blob)%4)
doc = dict(asset=dict(version='2.0'),scene=0,scenes=[dict(nodes=[0,1])],nodes=nodes,meshes=[dict(primitives=[dict(attributes=at,indices=ind,material=0)])],
  skins=[dict(skeleton=1,joints=list(range(1,len(names)+1)),inverseBindMatrices=ibm)],accessors=acc,bufferViews=views,buffers=[dict(byteLength=len(blob))],
  images=[dict(bufferView=img,mimeType='image/png')],textures=[dict(source=0)],materials=[dict(pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),roughnessFactor=.71,metallicFactor=0))],
  animations=[dict(name='Walk',channels=[dict(sampler=0,target=dict(node=idx['hip']+1,path='translation'))],samplers=[dict(input=time,output=tr,interpolation='LINEAR')])])
js = json.dumps(doc,separators=(',',':')).encode(); js += b' '*(-len(js)%4)
open(sys.argv[1],'wb').write(struct.pack('<4sII',b'glTF',2,28+len(js)+len(blob))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(blob),b'BIN\0')+blob)
print(len(P),'vertices',len(T),'triangles',len(names),'bones')
