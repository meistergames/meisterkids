"""Tom kedinin heykelini üretir: yumuşak birleşen hacimler -> ağ, renk, tüy boyu, kemik ağırlıkları -> mdl/tom.bin"""
import numpy as np,json,struct,sys
from skimage.measure import marching_cubes
def el(P,c,r):
    q=(P-np.array(c))/np.array(r);k0=np.linalg.norm(q,axis=-1);k1=np.linalg.norm(q/np.array(r),axis=-1);return k0*(k0-1)/np.maximum(k1,1e-6)
def cap(P,a,b,r1,r2,sc=(1,1,1)):
    s=np.array(sc);p=P*s;a=np.array(a)*s;b=np.array(b)*s;ab=b-a;t=np.clip(((p-a)@ab)/(ab@ab),0,1);return np.linalg.norm(p-(a+t[...,None]*ab),axis=-1)-(r1+(r2-r1)*t)
def sm(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
TAIL=[(0,.42,-.38),(.34,.34,-.74),(.78,.62,-.86),(.96,1.1,-.8),(.84,1.56,-.72)]
def parts(P):
    bd=sm(el(P,(0,.74,0),(.60,.72,.50)),el(P,(0,1.18,.0),(.44,.45,.38)),.25)
    for s in(-1,1):
        bd=sm(bd,el(P,(s*.36,.42,.1),(.32,.38,.40)),.12);bd=sm(bd,el(P,(s*.34,.14,.34),(.24,.16,.33)),.10)
    hd=el(P,(0,2.08,0),(.95,.78,.74))
    for s in(-1,1):hd=sm(hd,el(P,(s*.52,1.82,.20),(.46,.40,.44)),.22)
    hd=sm(hd,el(P,(0,1.86,.55),(.36,.26,.34)),.18)
    for s in(-1,1):hd=sm(hd,el(P,(s*.17,1.80,.74),(.225,.185,.20)),.07)
    for s in(-1,1):hd=np.maximum(hd,-(np.linalg.norm(P-np.array((s*.37,2.14,.66)),axis=-1)-.275)+0) if False else hd
    jaw=el(P,(0,1.60,.60),(.22,.13,.22))
    out=[bd,hd]
    for s in(-1,1):out.append(cap(P,(s*.50,2.52,-.02),(s*.76,3.10,-.04),.36,.05,(1,1,1.9)))
    for s in(-1,1):
        a=cap(P,(s*.38,1.24,.04),(s*.84,.98,.20),.145,.135);out.append(sm(a,el(P,(s*.92,.91,.28),(.18,.18,.19)),.08))
    for i in range(3):out.append(cap(P,TAIL[i],TAIL[i+1],.155,.155) if i<2 else np.minimum(cap(P,TAIL[2],TAIL[3],.155,.165),cap(P,TAIL[3],TAIL[4],.165,.12)))
    out.append(jaw);return out
K=[None,.10,.12,.12,.06,.06,.12,.10,.10,.08]
def sdf(P):
    d=None
    for q,k in zip(parts(P),K):d=q if d is None else sm(d,q,k)
    return d
R=float(sys.argv[2]) if len(sys.argv)>2 else .05
lo=np.array([-1.5,-.12,-1.2]);hi=np.array([1.5,3.35,1.2]);n=np.ceil((hi-lo)/R).astype(int)+1
G=np.stack(np.meshgrid(*[lo[i]+np.arange(n[i])*R for i in range(3)],indexing='ij'),-1)
D=sdf(G);V,F,_,_=marching_cubes(D,0);V=V*R+lo
def grad(V,e=.012):
    g=np.stack([sdf(V+np.eye(3)[i]*e)-sdf(V-np.eye(3)[i]*e) for i in range(3)],-1);return g/np.linalg.norm(g,axis=-1,keepdims=True)
N=grad(V);V=V-N*sdf(V)[:,None]
W=np.stack(parts(V),-1);kk=np.array([9,9,16,16,16,16,16,16,16,22.]);kk[4:6]=26;w=np.exp(-np.maximum(W,-.02)*kk*1.6);w[:,4:6]*=np.clip((np.abs(V[:,0])-.36)/.16,0,1)[:,None];w[:,0]*=1-np.clip((np.abs(V[:,0])-.60)/.10,0,1)*(W[:,4:6].min(1)<.02);
w[:,9]*=np.clip((1.74-V[:,1])/.12,0,1); w[:,1]*=np.clip((V[:,1]-1.18)/.3,0,1); w[:,0]*=np.clip((1.62-V[:,1])/.3,0,1)
w[:,4:6]*=np.clip((1.45-V[:,1])/.15,0,1)[:,None];w[:,2:4]*=np.clip((V[:,1]-2.45)/.25,0,1)[:,None]
idx=np.argsort(-w,1)[:,:4];ww=np.take_along_axis(w,idx,1);ww/=ww.sum(1,keepdims=True)+1e-9
x,y,z=V.T;ss=lambda a,b,t:(lambda q:q*q*(3-2*q))(np.clip((t-a)/(b-a),0,1))
org=np.array([.95,.47,.13]);dk=np.array([.62,.22,.04]);cr=np.array([1.,.90,.74]);pk=np.array([1.,.55,.55])
col=np.tile(org,(len(V),1));mix=lambda c,b,t:c*(1-t[:,None])+b*t[:,None]
hd=ss(1.45,1.6,y);
# çizgiler
fs=ss(.55,.9,np.cos(x*17))*ss(2.38,2.56,y)*(np.abs(x)<.47)*(z>-.35);ck=ss(.45,.85,np.sin((y-.12*np.abs(x))*20))*ss(.62,.78,np.abs(x))*hd*(y<2.35)*(y>1.6)*(z<.42)
bk=ss(.35,.8,np.sin(y*13))*ss(.05,-.15,z)*(np.abs(x)<1.0);arm=ss(.3,.7,np.sin(np.abs(x)*30))*(np.abs(x)>.5)*(np.abs(x)<.76)*(y<1.35)*(y>.8)*(z<.4)
tail=np.minimum.reduce([W[:,6],W[:,7],W[:,8]])<.02;tr=ss(.3,.7,np.sin((x*1.2+y*2.)*7.5))*tail
st=np.clip(np.maximum.reduce([fs,ck,bk*(1-tail),arm*.8,tr]),0,1);col=mix(col,dk,st*.85)
# krem bölgeler
mz=ss(.16,-.02,np.minimum(el(V,(0,1.79,.78),(.33,.22,.26)),el(V,(0,1.62,.62),(.27,.17,.25))));be=ss(.1,-.05,el(V,(0,.82,.46),(.37,.56,.34)))*(y<1.45);ch=ss(.06,-.06,el(V,(0,1.32,.36),(.26,.24,.3)))*(y<1.5)
pa=ss(.74,.82,np.abs(x))*(y<1.2)*(y>.6)*(z>.0)*(z<.6);ft=ss(.30,.2,y)*(z>.12);tt=ss(1.42,1.52,y)*tail
br=ss(.04,-.03,np.minimum(el(V,(.37,2.47,.60),(.17,.07,.3)),el(V,(-.37,2.47,.60),(.17,.07,.3))))
cm=np.clip(np.maximum.reduce([mz,be,ch,pa,ft,tt,br*.7]),0,1);col=mix(col,cr,cm)
ear=np.minimum(W[:,2],W[:,3])<.02;ax=np.abs(x);cx=.50+(y-2.52)/.58*.26;ie=ss(.21,.10,np.abs(ax-cx)/(np.clip(3.16-y,.05,1)*1.55))*(N[:,2]>.25)*ear*ss(2.58,2.7,y);col=mix(col,pk,ie)
fur=np.full(len(V),.115);fur=fur*(1-mz*.55)*(1-pa*.45)*(1-ft*.45);fur[ear]*=.6;fur*=1-ie*.7
for s in(-1,1):fur*=ss(.27,.40,np.linalg.norm(V-np.array((s*.36,2.13,.56)),axis=-1))
fur*=1-.0*x;fur*=ss(.10,.2,np.linalg.norm((V-np.array((0,1.95,.93)))*np.array([1,1.2,1]),axis=-1));fur=np.where(y<.03,0,fur);fur*=1+.35*ss(.5,.9,ax)*hd*(y<2.2)
out=sys.argv[1]
b=struct.pack('<II',len(V),len(F))+V.astype('<f4').tobytes()+N.astype('<f4').tobytes()+np.clip(np.concatenate([col**1.0,(fur/.2)[:,None]],1)*255,0,255).astype('u1').tobytes()+idx.astype('u1').tobytes()+np.round(ww*255).astype('u1').tobytes()+F.astype('<u2').tobytes()
open(out,'wb').write(b);print(len(V),len(F),len(b)//1024,'KB')
