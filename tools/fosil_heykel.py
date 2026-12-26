"""Toprak kesitindeki fosilleri heykel gibi üretir: yumuşak birleşen kemik hacimleri -> ağ, kemik rengi, oyuk gölgesi -> <çıktı>/<ad>.glb
Kullanım: python3 fosil_heykel.py <çıktı klasörü> [ad ...]   Sonra tools/paketle.mjs bunları sadeleştirip mdl/kazi.glb içine koyar."""
import numpy as np,json,struct,sys,os
from skimage.measure import marching_cubes
A=np.array
class H:
    """parçaları tutar; her nokta için yalnız yakın parçalar hesaplanır"""
    def __init__(s,k=.035):s.p=[];s.oy=[];s.k=k
    def cap(s,a,b,r1,r2=None,k=None):s.p.append(('c',A(a,float),A(b,float),r1,r1 if r2 is None else r2,k or s.k));return s
    def zin(s,l,r1,r2=None,k=None):
        r2=r1 if r2 is None else r2;n=len(l)-1
        for i in range(n):s.cap(l[i],l[i+1],r1+(r2-r1)*i/n,r1+(r2-r1)*(i+1)/n,k)
        return s
    def el(s,c,r,k=None):s.p.append(('e',A(c,float),A(r,float),0,0,k or s.k));return s
    def oyuk(s,c,r):s.oy.append((A(c,float),A(r,float)));return s
    @staticmethod
    def _e(P,c,r):
        q=(P-c)/r;k0=np.linalg.norm(q,axis=-1);k1=np.linalg.norm(q/r,axis=-1);return k0*(k0-1)/np.maximum(k1,1e-6)
    def sdf(s,P):
        sh=P.shape[:-1];P=P.reshape(-1,3);d=np.full(len(P),9.)
        for t,a,b,r1,r2,k in s.p:
            if t=='c':lo=np.minimum(a,b)-max(r1,r2)-.16;hi=np.maximum(a,b)+max(r1,r2)+.16
            else:lo=a-b-.16;hi=a+b+.16
            m=np.all((P>lo)&(P<hi),1)
            if not m.any():continue
            Q=P[m]
            if t=='c':
                ab=b-a;u=np.clip((Q-a)@ab/(ab@ab),0,1);q=np.linalg.norm(Q-(a+u[:,None]*ab),axis=1)-(r1+(r2-r1)*u)
            else:q=s._e(Q,a,b)
            e=d[m];h=np.clip(.5+.5*(q-e)/k,0,1);d[m]=q*(1-h)+e*h-k*h*(1-h)
        for c,r in s.oy:d=np.maximum(d,-s._e(P,c,r))
        return d.reshape(sh)
def egri(l,n):
    """Catmull-Rom eğri üzerinde eşit aralıklı noktalar"""
    l=A(l,float);p=np.vstack([2*l[0]-l[1],l,2*l[-1]-l[-2]]);o=[]
    for i in range(1,len(p)-2):
        for t in np.linspace(0,1,24,endpoint=False):o.append(.5*((2*p[i])+(-p[i-1]+p[i+1])*t+(2*p[i-1]-5*p[i]+4*p[i+1]-p[i+2])*t*t+(-p[i-1]+3*p[i]-3*p[i+1]+p[i+2])*t**3))
    o=A(o+[l[-1]]);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(o,axis=0),axis=1))];q=np.linspace(0,L[-1],n);return np.stack([np.interp(q,L,o[:,i]) for i in range(3)],1)
def ayak(h,p,s=1,z=0):
    for a in(-.05,.05,.15):h.zin([p,(p[0]+.17*s,p[1]-.03,z+a),(p[0]+.33*s,p[1]-.07,z+a*1.5)],.045,.03);h.cap((p[0]+.33*s,p[1]-.07,z+a*1.5),(p[0]+.43*s,p[1]-.12,z+a*1.6),.03,.006)
def trex():
    h=H(.03);S=egri([(1.36,.98,0),(1.12,.86,0),(.86,.58,0),(.45,.52,0),(-.2,.5,0),(-.8,.46,0),(-1.4,.26,0),(-1.95,.2,0),(-2.4,.42,0)],44)
    for i,p in enumerate(S):
        u=i/43;r=.082*(1-max(0,u-.45)*1.45)+.004;h.el(p,(r*.72,r,r));t=S[min(43,i+1)]-S[max(0,i-1)];n=A([-t[1],t[0],0])/np.linalg.norm(t);n=n if n[1]>0 else -n;b=.21*np.exp(-((u-.42)/.28)**2)+.05*(1-u);h.cap(p,p+n*b,r*.42,.018)
        if u>.55:h.cap(p,p-n*(.12*(1.08-u)),r*.35,.014)
    for i in range(10):
        x=.84-i*.098;b=.62*np.sin((i+2.6)/12.6*np.pi)+.08;y=.54
        for s in(1,-1):h.zin(egri([(x,y,0),(x-.03,y-.12*b/.6,.21*s),(x-.02,y-b*.6,.27*s),(x+.06,y-b,.13*s)],6),.031,.019)
    h.el((-.22,.45,0),(.27,.12,.15));h.cap((-.22,.42,.1),(.06,.08,.08),.055,.035);h.cap((-.3,.42,.1),(-.52,.1,.06),.05,.03)
    for d,z,l in((1,.17,[(-.2,.42),(.2,-.12),(-.2,-.62),(.02,-.98)]),(1,-.17,[(-.24,.42),(-.42,-.16),(-.86,-.5),(-.76,-.93)])):
        q=[(x,y,z) for x,y in l];h.cap(q[0],q[1],.085,.06);h.el(q[1],(.1,.1,.09));h.cap(q[1],q[2],.066,.042);h.cap((q[1][0]-.07,q[1][1],z),(q[2][0]-.04,q[2][1],z),.03,.022);h.el(q[2],(.072,.072,.07));h.cap(q[2],q[3],.05,.045);ayak(h,q[3],1,z)
    for z in(.2,-.2):
        h.cap((.72,.36,z*.8),(.9,.16,z),.05,.04);h.zin([(.78,.02,z),(.9,.16,z)],.035);h.cap((.78,.02,z),(.97,-.1,z),.034,.026)
        for a in(0,.07):h.cap((.97,-.1,z),(1.08,-.14-a,z),.02,.006)
    h.el((1.52,1.05,0),(.27,.23,.19),.08);h.el((1.86,.99,0),(.36,.155,.145),.08);h.el((1.42,.93,0),(.17,.2,.2),.05)
    for s in(1,-1):
        h.oyuk((1.52,1.1,.17*s),(.085,.09,.1));h.oyuk((1.75,1.04,.15*s),(.1,.07,.1));h.oyuk((1.36,1.02,.19*s),(.05,.09,.08));h.oyuk((2.1,1.05,.1*s),(.045,.028,.06))
        h.zin([(1.36,.83,.14*s),(1.7,.62,.12*s),(2.1,.56,.05*s)],.07,.045)
        for i in range(9):
            x=1.62+i*.066;zz=.125*s*(1-(i/9)**2*.55);h.cap((x,.9,zz),(x+.012,.78-(.05 if i%3==1 else 0),zz),.026,.004,.01)
            x2=1.66+i*.055;y2=.655-(x2-1.66)*.2;zz=.115*s*(1-(i/9)**2*.5);h.cap((x2,y2,zz),(x2+.012,y2+.12,zz),.021,.004,.01)
    return h,.024
def trike():
    h=H(.05);h.el((-.5,.34,0),(.56,.62,.10),.08)
    for i in range(11):a=np.radians(62+i*20);h.el((-.5+.56*np.cos(a),.34+.62*np.sin(a),0),(.085,.085,.075),.04)
    h.el((.08,.02,0),(.46,.32,.23),.1);h.el((.5,-.1,0),(.3,.2,.15),.08);h.cap((.68,-.1,0),(.94,-.36,0),.11,.02,.05);h.zin([(-.16,-.22,0),(.25,-.36,0),(.72,-.34,0)],.1,.06)
    for s in(1,-1):h.zin(egri([(.12,.24,.16*s),(.42,.62,.24*s),(.84,.92,.24*s),(1.12,1.0,.22*s)],7),.105,.012);h.oyuk((.15,.08,.23*s),(.1,.1,.1));h.oyuk((.6,-.02,.15*s),(.085,.05,.07));h.oyuk((-.55,.52,.1*s),(.17,.2,.06))
    h.cap((.6,.06,0),(.78,.36,0),.085,.012);return h,.026
def ammonit():
    h=H(.022);n=150
    for i in range(n):
        a=i/n*2*np.pi*3.1;r=.055*np.exp(.153*a);p=(r*np.cos(a),r*np.sin(a),0);w=r*.29*(1+.13*np.cos(a*13));h.el(p,(w,w,w*1.05),.018)
    return h,.02
def balik():
    h=H(.02);S=egri([(.62,.02,0),(.1,.08,0),(-.5,.0,0),(-.95,.05,0)],24)
    for i,p in enumerate(S):
        u=i/23;h.el(p,(.034,.04,.04));b=.36*np.sin(min(1,u*1.05+.12)*np.pi)**.8*(1-u*.35)
        if i%2==0 and u<.9:
            for s in(1,-1):h.zin([p,p+A([-.07,s*b*.6,.05]),p+A([-.17,s*b,.02])],.021,.009)
    h.el((.84,.03,0),(.3,.23,.12),.05);h.oyuk((.88,.1,.1),(.07,.07,.09));h.oyuk((1.12,-.06,0),(.14,.03,.2))
    for s in(1,-1):
        for k in range(4):h.cap((-.95,.05,0),(-1.3-.04*k,.05+s*(.1+.1*k),0),.028,.012)
    return h,.02
def mamut():
    h=H(.06);h.el((0,.35,0),(.42,.55,.36),.14);h.el((.16,-.02,0),(.34,.4,.29),.12);h.el((.08,-.42,0),(.26,.16,.22),.08);h.zin([(-.2,-.3,0),(.0,-.62,0),(.32,-.6,0)],.12,.08)
    for s in(1,-1):h.zin(egri([(.3,-.2,.18*s),(.62,-.66,.26*s),(1.15,-.86,.3*s),(1.68,-.55,.26*s),(1.86,.05,.16*s),(1.62,.5,.06*s)],14),.115,.02,.03);h.oyuk((.16,.24,.33*s),(.12,.13,.13))
    h.oyuk((.42,.12,0),(.13,.17,.16));return h,.03
def yumurta():
    h=H(.012)
    for c,r in(((-.42,.0,.05),.30),((.32,-.03,.08),.31),((-.05,.07,-.2),.32),((-.04,-.12,.36),.27)):h.el(c,(r,r*.98,r));h.el((c[0],c[1]+r*.2,c[2]),(r*.93,r*1.22,r*.93),.05)
    return h,.026
def yaz(ad,h,R,out):
    P=[];[P.extend([a-(max(r1,r2) if t=='c' else b),a+(max(r1,r2) if t=='c' else b)]+([b-max(r1,r2),b+max(r1,r2)] if t=='c' else [])) for t,a,b,r1,r2,k in h.p];P=A(P);lo=P.min(0)-.06;hi=P.max(0)+.06;n=np.ceil((hi-lo)/R).astype(int)+1
    G=np.stack(np.meshgrid(*[lo[i]+np.arange(n[i])*R for i in range(3)],indexing='ij'),-1);V,F,_,_=marching_cubes(h.sdf(G),0);V=V*R+lo;g=np.stack([h.sdf(V+np.eye(3)[i]*.008)-h.sdf(V-np.eye(3)[i]*.008) for i in range(3)],-1);N=g/np.maximum(np.linalg.norm(g,axis=1,keepdims=True),1e-9)
    e1,e2,e3=(V[F[:,i]] for i in range(3));
    if np.mean(np.sum(np.cross(e2-e1,e3-e1)*N[F[:,0]],1))<0:F=F[:,::-1]
    ao=np.clip(h.sdf(V+N*.075)/.075,0,1)*.6+np.clip(h.sdf(V+N*.15)/.15,0,1)*.4;gu=.5+.5*np.sin(V[:,0]*7+np.sin(V[:,1]*9)*1.5)*np.sin(V[:,1]*8+V[:,2]*11)
    a,b=((.86,.76,.52),(.98,.93,.78)) if ad!='ammonit' else ((.62,.42,.26),(.95,.76,.5))
    if ad=='yumurta':
        a,b=(.8,.86,.74),(.93,.95,.84);sp=sum(np.exp(-np.sum((V-V[i])**2,1)/.0016) for i in np.random.RandomState(3).choice(len(V),70));gu=np.clip(1-sp,0,1)*1.0;C=A((.38,.62,.52))*(1-gu[:,None])+A(b)*gu[:,None]
    else:C=A(a)*(1-gu[:,None])+A(b)*gu[:,None]
    C=C**1.6*(.3+.7*ao[:,None]);C4=np.c_[C,np.ones(len(C))];bs=[V.astype('<f4').tobytes(),N.astype('<f4').tobytes(),C4.astype('<f4').tobytes(),F.astype('<u4').tobytes()];o=0;bv=[]
    for x in bs:bv.append({'buffer':0,'byteOffset':o,'byteLength':len(x)});o+=len(x)
    J={'asset':{'version':'2.0'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'mesh':0,'name':ad}],'meshes':[{'primitives':[{'attributes':{'POSITION':0,'NORMAL':1,'COLOR_0':2},'indices':3,'material':0}]}],'materials':[{'name':'kemik','pbrMetallicRoughness':{'baseColorFactor':[1,1,1,1],'metallicFactor':0,'roughnessFactor':.72}}],'buffers':[{'byteLength':o}],'bufferViews':bv,'accessors':[{'bufferView':0,'componentType':5126,'count':len(V),'type':'VEC3','min':V.min(0).tolist(),'max':V.max(0).tolist()},{'bufferView':1,'componentType':5126,'count':len(V),'type':'VEC3'},{'bufferView':2,'componentType':5126,'count':len(V),'type':'VEC4'},{'bufferView':3,'componentType':5125,'count':F.size,'type':'SCALAR'}]}
    j=json.dumps(J).encode();j+=b' '*(-len(j)%4);B=b''.join(bs);open(f'{out}/{ad}.glb','wb').write(struct.pack('<III',0x46546C67,2,28+len(j)+len(B))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(B),0x004E4942)+B);print(ad,len(V),len(F))
if __name__=='__main__':
    T=dict(trex=trex,trike=trike,ammonit=ammonit,balik=balik,mamut=mamut,yumurta=yumurta);os.makedirs(sys.argv[1],exist_ok=True)
    for a in sys.argv[2:] or T:yaz(a,*T[a](),sys.argv[1])
