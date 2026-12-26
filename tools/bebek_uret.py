# Oyuncak bebeğin gövdesi: MakeHuman temel ağından (CC0) sadeleştirilmiş kollar, bacaklar, boyun + kıyafet yüzeyi -> mdl/bebek.bin
# Kullanım: python3 bebek_uret.py <makehuman/makehuman/data> <çıktı>. Baş, saç ve kıyafetler src/bebek_*.js içinde üretilir
import numpy as np,os,sys,json,struct,scipy.sparse as sp
D=sys.argv[1]+'/';V=[];F=[];G=[];g=''
for l in open(D+'3dobjs/base.obj'):
    if l.startswith('v '):V.append([float(x) for x in l.split()[1:4]])
    elif l[:2] in('g ','o '):g=l.split()[1]
    elif l.startswith('f '):F.append([int(q.split('/')[0])-1 for q in l.split()[1:]]);G.append(g)
V=np.array(V);N=len(V);idx={f[:-7]:os.path.join(r,f) for r,_,fs in os.walk(D+'targets') for f in fs if f.endswith('.target')}
for n,w in [('caucasian-female-young',.45),('asian-female-young',.35),('african-female-young',.2),('universal-female-young-averagemuscle-averageweight',.45),('universal-female-young-averagemuscle-minweight',.55),('female-young-averagemuscle-averageweight-idealproportions',.7),('neck-scale-horiz-decr',.8),('neck-scale-depth-decr',.7)]:
    for l in open(idx[n]):
        q=l.split()
        if len(q)==4 and l[0]!='#':V[int(q[0])]+=np.array([float(x) for x in q[1:]])*w
Y=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
kume=lambda ad:np.array(sorted({i for f,h in zip(F,G) if h==ad for i in f}));ek=lambda ad:V[kume('joint-'+ad)].mean(0)
a=[];b=[]
for f in F:
    for k in range(len(f)):a+=[f[k],f[k-1]];b+=[f[k-1],f[k]]
A=sp.csr_matrix((np.ones(len(a)),(a,b)),shape=(N,N));A.data[:]=1;K=sp.diags(1/np.maximum(1,np.asarray(A.sum(1)).ravel()))@A
def duz(w,n):
    global V
    for _ in range(n):V=V+(K@V-V)*(w*.6)[:,None]
bo,kl,om=ek('neck'),ek('l-upper-leg'),ek('l-shoulder');y=V[:,1];ax=np.abs(V[:,0])
# gövde: düz oyuncak manken yüzeyi
w=Y(kl[1]-1,kl[1]-.4,y)*Y(bo[1]-.1,bo[1]-.9,y)*(ax<om[0]*1.02);w[kume('helper-skirt')]=0;duz(w,45);duz(np.ones(N)*.5,3)
# iskelet: 163 kemik -> 17
sk=json.load(open(D+'rigs/default.mhskel'));wg=json.load(open(D+'rigs/default_weights.mhw'))['weights']
AD=['root','spine03','spine01','neck01','head']+[k+s for s in('.L','.R') for k in('clavicle','upperarm01','lowerarm01','wrist','upperleg01','lowerleg01','foot')]
def ata(k):
    while k not in AD:k=sk['bones'][k]['parent'] or 'root'
    return AD.index(k)
W=np.zeros((N,len(AD)))
for k,l in wg.items():
    j=ata(k)
    for i,q in l:W[i,j]+=q
W[W.sum(1)==0,0]=1;W/=W.sum(1)[:,None]
kem=[V[sk['joints'][sk['bones'][k]['head']]].mean(0) for k in AD];ust=[-1 if k=='root' else ata(sk['bones'][k]['parent']) for k in AD]
y=V[:,1];ax=np.abs(V[:,0])
# ten, kumaş yüzeyinin altında kalsın (kıyafetten taşmasın)
from scipy.spatial import cKDTree
def nor(gn):
    n=np.zeros_like(V)
    for f,h in zip(F,G):
        if h==gn:
            q=np.cross(V[f[2]]-V[f[0]],V[f[-1]]-V[f[1]])
            for i in f:n[i]+=q
    return n/np.maximum(1e-9,np.linalg.norm(n,axis=1))[:,None]
ti=kume('helper-tights');bi=kume('body');tn=nor('helper-tights');tr=cKDTree(V[ti]);bi=bi[(y[bi]<bo[1]+.1)&(y[bi]>-7)];d,k=tr.query(V[bi],k=4);w_=1/(d+1e-3);w_/=w_.sum(1)[:,None];tp=(V[ti][k]*w_[...,None]).sum(1);tm=(tn[ti][k]*w_[...,None]).sum(1);tm/=np.linalg.norm(tm,axis=1)[:,None];dis=((V[bi]-tp)*tm).sum(1);it=np.clip(dis+.045,0,.6)*(d[:,0]<.5)*Y(bo[1]+.1,bo[1]-.7,y[bi]);V[bi]-=tm*it[:,None]
def paket(fs):
    k=sorted({i for f in fs for i in f});m={v:i for i,v in enumerate(k)};ix=[m[q] for f in fs for t in range(1,len(f)-1) for q in(f[0],f[t],f[t+1])];w=W[k];s=np.argsort(-w,1)[:,:4];q=np.take_along_axis(w,s,1);q/=q.sum(1)[:,None]
    return np.array(V[k],'<f4'),s.astype('u1'),np.round(q*255).astype('u1'),np.array(ix,'<u2')
govde=[f for f,h in zip(F,G) if h=='body' and max(y[f])<bo[1]+.75 and not(y[f].mean()>kl[1]-.25 and y[f].mean()<bo[1]-1.95 and ax[f].mean()<om[0]*.9)]
kumas=[f for f,h in zip(F,G) if h=='helper-tights']
P=[paket(govde),paket(kumas)];bas={'kemik':AD,'ust':ust,'yer':np.round(kem,4).tolist(),'parca':[[len(p[0]),len(p[3])] for p in P]}
h=json.dumps(bas).encode();h+=b' '*(-len(h)%4);o=struct.pack('<I',len(h))+h
for p in P:
    for q in p:z=q.tobytes();o+=z+b'\0'*(-len(z)%4)
open(sys.argv[2],'wb').write(o);print(len(o)//1024,'KB',bas['parca'],[(k,np.round(v,2).tolist()) for k,v in zip(AD,kem)])
