"""Tüylü hayvanların heykelleri (Tom kedinin kemik düzeniyle): yumuşak birleşen hacimler -> ağ, renk, tüy boyu, ağırlık -> ham dosyalar.
Kullanım: python3 hayvan_heykel.py <ham klasör> [aralık]; sonra node tools/hayvan_paketle.mjs <ham klasör> mdl/hayvanlar.bin
Yeni hayvan: H sözlüğüne bir satır. KUTU YA DA HAZIR DÜŞÜK ÇOKGENLİ MODEL YOK."""
import numpy as np,struct,sys,os
from skimage.measure import marching_cubes
def el(P,c,r):
    r=np.array(r);q=(P-np.array(c))/r;k0=np.linalg.norm(q,axis=-1);k1=np.linalg.norm(q/r,axis=-1);return k0*(k0-1)/np.maximum(k1,1e-6)
def cap(P,a,b,r1,r2,sc=(1,1,1)):
    s=np.array(sc);p=P*s;a=np.array(a)*s;b=np.array(b)*s;ab=b-a;t=np.clip(((p-a)@ab)/(ab@ab),0,1);return np.linalg.norm(p-(a+t[...,None]*ab),axis=-1)-(r1+(r2-r1)*t)
def sm(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
mn=np.minimum
def don(P,c,a):  # z çevresinde döndür
    q=P-np.array(c);s,k=np.sin(a),np.cos(a);return np.stack([q[...,0]*k+q[...,1]*s,-q[...,0]*s+q[...,1]*k,q[...,2]],-1)
c3=lambda h:np.array([int(h[i:i+2],16)/255 for i in(1,3,5)])
# f: şişmanlık, kul: kulak, bur: burun, kuy: kuyruk, r: [ana, açık, koyu, kulak içi, ayak]
H=dict(
 fox=dict(f=.95,kul='sivri',bur='uzun',kuy='gur',r=['#e8661c','#fff3e2','#3a1c12','#5a2c1c','#3a1c12'],des='tilki'),
 bunny=dict(f=1,kul='uzun',bur='kucuk',kuy='pon',r=['#d9c3aa','#fffaf2','#a88a6c','#ffb0b8','#fffaf2'],des='duz'),
 panda=dict(f=1.2,kul='yuv',bur='ayi',kuy='pon',r=['#fdfbf6','#fdfbf6','#22212a','#22212a','#22212a'],des='panda'),
 polar=dict(f=1.2,kul='yuv',bur='ayi',kuy='pon',r=['#f4f6fa','#ffffff','#c8d4e4','#f0c0c0','#ffffff'],des='duz'),
 koala=dict(f=1.08,kul='koala',bur='kucuk',kuy='yok',r=['#8f98a8','#f2f2f4','#5c6472','#f6d4d6','#7a8392'],des='duz'),
 monkey=dict(f=.95,kul='maymun',bur='ayi',kuy='uzun',r=['#8a5230','#f2cfa4','#5a3018','#f2cfa4','#f2cfa4'],des='maymun'),
 dog=dict(f=1,kul='sark',bur='kopek',kuy='kisa',r=['#c98a4a','#fff4e4','#6a3a1c','#7a4422','#fff4e4'],des='kopek'),
 cat=dict(f=.95,kul='sivri',bur='kucuk',kuy='uzun',r=['#7d8699','#f7f7fa','#3e4456','#ffb4bc','#f7f7fa'],des='cizgi'),
 lion=dict(f=1.05,kul='yuv',bur='ayi',kuy='puskul',yele=1,r=['#eaa53c','#fff0cc','#8a4216','#c47a34','#f4c06a'],des='aslan'),
 tiger=dict(f=1.05,kul='yuv',bur='ayi',kuy='uzun',r=['#f08a24','#fff8ec','#241812','#ffd0c0','#fff8ec'],des='cizgi'),
 elephant=dict(f=1.25,kul='fil',bur='fil',kuy='kisa',r=['#93a2ba','#b8c4d6','#6a7890','#f0b8c4','#b8c4d6'],des='duz',tuy=.25),
 pig=dict(f=1.2,kul='domuz',bur='domuz',kuy='bukle',r=['#f7a2b2','#ffc6cf','#d87088','#ea8298','#c8647a'],des='duz',tuy=.3),
 cow=dict(f=1.15,kul='yan',bur='inek',kuy='puskul',r=['#fdfaf4','#ffc9c0','#2c2524','#ffb8b8','#4a3a34'],des='inek',tuy=.6),
 giraffe=dict(f=.92,kul='yan',bur='inek',kuy='puskul',r=['#f6c452','#fff0c8','#a55c1e','#ffd0b0','#8a4c1a'],des='zurafa',tuy=.55),
 deer=dict(f=.92,kul='yan',bur='uzun',kuy='pon',r=['#b8743a','#fff0dc','#7a4620','#ffd0c4','#5a3418'],des='geyik'),
 beaver=dict(f=1.15,kul='minik',bur='ayi',kuy='yassi',r=['#8a5632','#d8a878','#4e2c18','#c08a60','#5a3420'],des='duz'),
 hog=dict(f=1.2,kul='domuz',bur='domuz',kuy='bukle',r=['#8a6248','#c8a084','#4e3426','#b07a62','#3e2a20'],des='duz'),
 chick=dict(f=1.05,kul='yok',bur='gaga',kuy='kisa',kan=1,r=['#ffd42e','#ffec94','#f0a818','#ffd42e','#ff8a1e'],des='duz'),
 penguin=dict(f=1.12,kul='yok',bur='gaga',kuy='kisa',kan=1,r=['#2b3350','#ffffff','#1a2038','#2b3350','#ff9a24'],des='penguen',tuy=.5),
 parrot=dict(f=1,kul='yok',bur='gagab',kuy='tuylu',kan=1,r=['#e8302c','#ffe24a','#1f6fe0','#e8302c','#4a4a56'],des='papagan'),
 bee=dict(f=1.1,kul='yok',bur='yok',kuy='igne',r=['#ffc42a','#fff0b8','#2a1c14','#ffc42a','#2a1c14'],des='ari'),
 fish=dict(tip='balik',r=['#ff7a1e','#ffffff','#241a1a','#ff7a1e','#ff9a3c'],des='balik',tuy=0),
 crab=dict(tip='yengec',r=['#f0452e','#ffd2a8','#a8221a','#f0452e','#f0452e'],des='yengec',tuy=0),
 caterpillar=dict(tip='tirtil',f=1,kul='yok',bur='yok',kuy='yok',r=['#7ccf3a','#d8f49a','#3f8a24','#7ccf3a','#ff9a3c'],des='tirtil',tuy=.4))
def parts(P,s):
    U_=lambda y=0:np.full(P.shape[:-1],9.);t=s.get('tip')
    if t=='balik':
        hd=el(P,(0,1.7,.0),(.78,1.0,1.02));bd=el(P,(0,1.2,-.1),(.5,.5,.7))
        L=[cap(P,(k*.7,1.45,.1),(k*1.35,1.15,-.25),.2,.12,(1,1,2.4)) for k in(-1,1)]
        k1=cap(P,(0,1.7,-.8),(0,1.75,-1.2),.3,.22,(1.6,1,1));k2=cap(P,(0,1.85,-1.2),(0,2.45,-1.55),.2,.14,(1.9,1,1));k3=cap(P,(0,1.65,-1.2),(0,1.05,-1.55),.2,.14,(1.9,1,1))
        us=cap(P,(0,2.5,.35),(0,2.75,-.45),.24,.14,(2.6,1,1));return[bd,sm(hd,us,.12),U_(),U_(),L[0],L[1],k1,k2,k3,el(P,(0,1.25,.86),(.2,.09,.12))]
    if t=='yengec':
        bd=el(P,(0,1.05,-.05),(1.12,.68,.8))
        for k in(-1,1):
            for i in range(3):bd=mn(bd,sm(cap(P,(k*.75,.75,.35-i*.4),(k*(1.25+.05*i),.62,.45-i*.45),.12,.1),cap(P,(k*(1.25+.05*i),.62,.45-i*.45),(k*(1.42+.04*i),.1,.5-i*.5),.1,.05),.05))
        hd=el(P,(0,1.5,.12),(.85,.5,.6));ku=[cap(P,(k*.36,1.75,.3),(k*.38,2.1,.42),.1,.12) for k in(-1,1)]
        kl=[]
        for k in(-1,1):
            a=cap(P,(k*1.0,1.15,.3),(k*1.5,1.45,.55),.14,.13);q=el(don(P,(k*1.62,1.95,.62),k*-.25),(0,0,0),(.36,.5,.24));q=np.maximum(q,-el(don(P,(k*1.56,2.4,.62),k*-.12),(0,0,0),(.1,.36,.5)));kl.append(sm(a,q,.06))
        return[bd,hd,ku[0],ku[1],kl[0],kl[1],U_(),U_(),U_(),el(P,(0,1.2,.66),(.2,.08,.1))]
    f=s['f'];kb=s['kul'];bu=s['bur'];ku=s['kuy']
    if t=='tirtil':f=1;kb='yok';bu='yok'
    bd=sm(el(P,(0,.74,0),(.60*f,.72,.50*f)),el(P,(0,1.18,.0),(.45*f,.45,.39*f)),.25)
    if t=='tirtil':
        bd=sm(el(P,(0,.62,.0),(.62,.52,.55)),el(P,(0,1.2,0),(.56,.4,.5)),.05)
    for k in(-1,1):
        bd=sm(bd,el(P,(k*.36*f,.42,.1),(.33,.38,.40)),.12);bd=sm(bd,el(P,(k*.35*f,.14,.36),(.26,.16,.34 if not s.get('kan') else .3)),.10)
    kn=1 if f<1.1 else 1.04
    hd=el(P,(0,2.08,0),(.95*kn,.80,.76))
    for k in(-1,1):hd=sm(hd,el(P,(k*.5,1.84,.20),(.46*kn,.42,.44)),.22)
    jaw=el(P,(0,1.62,.58),(.22,.13,.22));ek=None
    if bu=='kucuk':
        hd=sm(hd,el(P,(0,1.86,.55),(.32,.24,.30)),.18)
        for k in(-1,1):hd=sm(hd,el(P,(k*.15,1.80,.72),(.2,.16,.17)),.07)
    if bu=='ayi':hd=sm(hd,el(P,(0,1.85,.64),(.42,.32,.36)),.14);jaw=el(P,(0,1.62,.66),(.26,.13,.24))
    if bu=='uzun':hd=sm(hd,cap(P,(0,1.9,.55),(0,1.84,1.06),.33,.15),.16);jaw=cap(P,(0,1.68,.55),(0,1.7,.95),.16,.08)
    if bu=='kopek':
        hd=sm(hd,cap(P,(0,1.92,.55),(0,1.88,.9),.34,.24),.14)
        for k in(-1,1):hd=sm(hd,el(P,(k*.16,1.76,.86),(.2,.19,.2)),.07)
        jaw=el(P,(0,1.6,.72),(.2,.12,.24))
    if bu=='inek':hd=sm(hd,el(P,(0,1.80,.74),(.46,.33,.42)),.16);jaw=el(P,(0,1.58,.72),(.3,.14,.3))
    if bu=='domuz':hd=sm(hd,cap(P,(0,1.88,.6),(0,1.88,.94),.3,.27),.1);jaw=el(P,(0,1.62,.62),(.24,.13,.24))
    if bu=='fil':
        T=[(0,1.95,.6),(0,1.62,.98),(0,1.2,1.1),(0,.88,1.2),(0,.8,1.42)];r=[.27,.22,.18,.15,.14]
        for i in range(4):hd=sm(hd,cap(P,T[i],T[i+1],r[i],r[i+1]),.09)
    if bu in('gaga','gagab'):
        g=sm(cap(P,(0,1.98,.68),(0,1.92,1.02 if bu=='gaga' else .98),.2,.05,(.85,1,1)),cap(P,(0,1.94,.95),(0,1.7,1.0),.09,.03),.06) if bu=='gagab' else cap(P,(0,1.97,.66),(0,1.92,1.04),.18,.035,(.8,1.15,1))
        ek=g;hd=sm(hd,g,.03);jaw=cap(P,(0,1.8,.62),(0,1.79,.88),.12,.03,(.85,1.2,1))
    if bu=='yok':hd=sm(hd,el(P,(0,1.85,.5),(.36,.26,.3)),.2)
    if s.get('yele'):
        q=P-np.array((0,2.05,-.12));a=np.arctan2(q[...,1],q[...,0]);r=np.hypot(q[...,0]*.94,q[...,1]);hd=sm(hd,np.hypot(r-.98-.05*np.sin(a*13),q[...,2]*.8)-.36,.12)
    E=[]
    for k in(-1,1):
        o=np.full(P.shape[:-1],9.)
        if kb=='sivri':o=cap(P,(k*.50,2.52,-.02),(k*.78,3.14,-.04),.36,.05,(1,1,1.9))
        if kb=='yuv':o=el(P,(k*.74,2.68,-.05),(.34,.34,.17))
        if kb=='minik':o=el(P,(k*.72,2.6,-.05),(.24,.24,.14))
        if kb=='koala':o=el(P,(k*1.0,2.52,-.08),(.5,.48,.2))
        if kb=='maymun':o=el(P,(k*1.08,2.1,-.05),(.34,.38,.14))
        if kb=='uzun':o=sm(cap(P,(k*.36,2.6,-.05),(k*.5,3.55,-.12),.2,.24,(1,1,1.7)),el(P,(k*.52,3.62,-.12),(.2,.3,.12)),.1)
        if kb=='sark':o=sm(cap(P,(k*.72,2.5,0),(k*1.08,1.95,.08),.2,.27,(1.6,1,1)),el(P,(k*1.1,1.8,.1),(.18,.32,.27)),.1)
        if kb=='fil':o=el(don(P,(k*1.28,2.12,-.12),k*.12),(0,0,0),(.62,.74,.1))
        if kb=='domuz':o=sm(cap(P,(k*.52,2.55,.0),(k*.76,2.92,.06),.26,.12,(1,1,1.8)),el(P,(k*.82,2.78,.2),(.15,.17,.08)),.08)
        if kb=='yan':o=cap(P,(k*.78,2.42,-.05),(k*1.34,2.36,.02),.18,.1,(1,1,1.8))
        E.append(o)
    A=[]
    for k in(-1,1):
        if s.get('kan'):A.append(sm(cap(P,(k*.5*f,1.3,.0),(k*(.72+.2*f),.78,.02),.17,.2,(1.9,1,1)),el(P,(k*(.76+.22*f),.62,.0),(.09,.2,.16)),.08))
        else:a=cap(P,(k*(.1+.3*f),1.24,.04),(k*(.26+.58*f),.98,.20),.155,.145);A.append(sm(a,el(P,(k*(.34+.58*f),.91,.28),(.19,.19,.2)),.08))
    k1=k2=k3=np.full(P.shape[:-1],9.)
    if ku in('uzun','puskul'):
        T=[(0,.42,-.38),(.34,.34,-.74),(.78,.62,-.86),(.96,1.1,-.8),(.84,1.56,-.72)];r=.15 if ku=='uzun' else .085
        k1=cap(P,T[0],T[1],r,r);k2=cap(P,T[1],T[2],r,r);k3=mn(cap(P,T[2],T[3],r,r),cap(P,T[3],T[4],r,r*.8))
        if ku=='puskul':k3=sm(k3,el(P,(.84,1.6,-.72),(.2,.27,.2)),.06)
    if ku=='gur':k1=cap(P,(0,.42,-.38),(.34,.36,-.8),.13,.24);k2=cap(P,(.34,.36,-.8),(.82,.78,-.95),.24,.34);k3=cap(P,(.82,.78,-.95),(1.0,1.55,-.85),.34,.07)
    if ku=='pon':k1=el(P,(0,.56,-.56*f),(.24,.24,.22))
    if ku=='kisa':k1=cap(P,(0,.5,-.42*f),(0,.78,-.78*f),.12,.05)
    if ku=='bukle':
        th=np.linspace(0,7.5,16);Q=[(.1*np.cos(q)-.05,.62+.1*np.sin(q),-.52*f-.03*q) for q in th]
        for i in range(15):k1=mn(k1,cap(P,Q[i],Q[i+1],.05,.05))
    if ku=='yassi':k1=cap(P,(0,.3,-.5),(0,.2,-.8),.15,.2);k2=el(P,(0,.16,-1.25),(.42,.1,.6))
    if ku=='tuylu':k1=cap(P,(0,.5,-.4),(0,.2,-.95),.16,.16,(1,1,1));k2=cap(P,(-.12,.25,-.8),(-.2,.02,-1.45),.12,.07);k3=cap(P,(.12,.25,-.8),(.2,.02,-1.45),.12,.07)
    if ku=='igne':k1=cap(P,(0,.5,-.5),(0,.5,-.86),.14,.015)
    return[bd,hd,E[0],E[1],A[0],A[1],k1,k2,k3,jaw]
K=[None,.10,.12,.12,.06,.06,.12,.10,.10,.08]
def sdf(P,s):
    d=None
    for q,k in zip(parts(P,s),K):d=q if d is None else sm(d,q,k)
    return d
R=float(sys.argv[2]) if len(sys.argv)>2 else .075
ss=lambda a,b,t:(lambda q:q*q*(3-2*q))(np.clip((t-a)/(b-a),0,1));mix=lambda c,b,t:c*(1-t[:,None])+b*t[:,None]
os.makedirs(sys.argv[1],exist_ok=True)
for ad,s in H.items():
    lo=np.array([-2.1,-.12,-1.95]);hi=np.array([2.1,4.05,1.7]);n=np.ceil((hi-lo)/R).astype(int)+1
    G=np.stack(np.meshgrid(*[lo[i]+np.arange(n[i])*R for i in range(3)],indexing='ij'),-1);V,F,_,_=marching_cubes(sdf(G,s),0);V=V*R+lo
    e=.012;N=np.stack([sdf(V+np.eye(3)[i]*e,s)-sdf(V-np.eye(3)[i]*e,s) for i in range(3)],-1);N/=np.linalg.norm(N,axis=-1,keepdims=True);V=V-N*sdf(V,s)[:,None];t=s.get('tip')
    W=np.stack(parts(V,s),-1);kk=np.array([9,9,16,16,26,26,16,16,16,22.]);w=np.exp(-np.maximum(W,-.02)*kk*1.6);x,y,z=V.T;ax=np.abs(x)
    if t!='balik' and t!='yengec':
        w[:,4:6]*=np.clip((ax-.36*s.get('f',1))/.16,0,1)[:,None]*np.clip((1.45-y)/.15,0,1)[:,None];w[:,9]*=np.clip((1.74-y)/.12,0,1);w[:,1]*=np.clip((y-1.18)/.3,0,1);w[:,0]*=np.clip((1.62-y)/.3,0,1);w[:,2:4]*=(np.clip((ax-.55)/.2,0,1) if s['kul'] in('fil','sark','maymun','yan','koala') else np.clip((y-2.45)/.25,0,1))[:,None]
        w[:,6:9]*=np.clip((-z-.2)/.2,0,1)[:,None]
    w+=1e-9*(np.arange(10)==(0 if t is None else 1));ix=np.argsort(-w,1)[:,:4];ww=np.take_along_axis(w,ix,1);ww/=ww.sum(1,keepdims=True)
    an,ac,ko,ki,ay=[c3(h) for h in s['r']];col=np.tile(an,(len(V),1));des=s['des'];hdm=ss(1.45,1.6,y);kl=np.minimum(W[:,2],W[:,3])<.02;kol=np.minimum(W[:,4],W[:,5])<.02;tail=np.minimum.reduce([W[:,6],W[:,7],W[:,8]])<.02
    fur=np.full(len(V),.5*s.get('tuy',1));f=s.get('f',1)
    if t is None or t=='tirtil':
        kar=ss(.1,-.05,el(V,(0,.82,.46*f),(.40*f,.60,.36)))*(y<1.5)*(z>0);bur=ss(.14,-.02,el(V,(0,1.76,.86),(.36,.24,.42)))
        ayk=ss(.28,.2,y)*(z>.1)*(ax>.05)
        if des=='cizgi':
            fs=ss(.55,.9,np.cos(x*17))*ss(2.38,2.56,y)*(ax<.47)*(z>-.35);ck=ss(.45,.85,np.sin((y-.12*ax)*20))*ss(.62,.78,ax)*hdm*(y<2.4)*(z<.42);bk=ss(.35,.8,np.sin(y*13))*ss(.1,-.1,z);ar=ss(.3,.7,np.sin(ax*30))*(ax>.5)*(ax<.8)*(y<1.35)*(y>.8);tr=ss(.3,.7,np.sin((x*1.2+y*2)*7.5))*tail
            col=mix(col,ko,np.clip(np.maximum.reduce([fs,ck,bk*(1-tail),ar,tr]),0,1)*.92*(1-kar))
        if des=='inek':
            q=np.sin(x*3.1+1.3)+np.sin(y*3.4+.4+z)+np.sin(z*3.6+2+x);col=mix(col,ko,ss(.55,.7,q)*(1-bur))
        if des=='zurafa':
            rg=np.random.RandomState(5);S=rg.uniform([-1.5,0,-1],[1.5,3.2,1],(150,3));d=np.sort(np.linalg.norm(V[:,None]-S[None],axis=-1),1);col=mix(col,ko,ss(.05,.09,d[:,1]-d[:,0])*(1-bur)*(1-kar*.9)*(z<.62))
        if des=='geyik':
            rg=np.random.RandomState(3);S=rg.uniform([-1,.3,-.9],[1,2.7,.1],(60,3));col=mix(col,ac,ss(.1,.06,np.linalg.norm(V[:,None]-S[None],axis=-1).min(1)))
        if des=='ari':col=mix(col,ko,ss(-.1,.1,np.sin(y*8.2+.4))*(y<1.5)*(~kol)+0);col=mix(col,ko,(kol|tail)*1.)
        if des=='tirtil':col=mix(col,ko,ss(.6,.9,np.cos(y*10))*(y<1.45)*.7)
        if des not in('ari','panda','inek'):col=mix(col,ac,kar)
        if s.get('bur') not in('yok','gaga','gagab','fil') and des!='panda':col=mix(col,ac,bur)
        if des=='tilki':
            col=mix(col,ac,ss(.30,.5,ax)*ss(2.15,1.9,y)*hdm*ss(.0,.2,z));col=mix(col,ac,ss(1.12,1.24,y)*(W[:,8]<.02));col=mix(col,ko,kol*ss(1.05,.95,y));col=mix(col,ko,kl*ss(2.88,3.0,y))
        if des=='maymun':
            m=np.minimum.reduce([el(V,(.33,2.16,.62),(.34,.34,.4)),el(V,(-.33,2.16,.62),(.34,.34,.4)),el(V,(0,1.86,.7),(.46,.34,.42))]);col=mix(col,ac,ss(.05,-.03,m))
        if des=='kopek':col=mix(col,ko,ss(.12,.02,el(V,(.42,2.2,.5),(.32,.36,.4)))*(1-bur));col=mix(col,ac,ss(.16,.08,ax)*(y>1.9)*(z>.2));col=mix(col,ki,kl*1.)
        if des=='panda':
            col=mix(col,ko,(kl|kol)*1.+0);col=mix(col,ko,ss(.98,1.06,y)*ss(1.52,1.44,y)*1.);col=mix(col,ko,ss(.62,.5,y)*(1-kar))
            for k in(-1,1):col=mix(col,ko,ss(.05,-.02,el(don(V,(k*.4,2.08,.55),k*.5),(0,0,0),(.31,.40,.5))))
        if des=='aslan':
            q=V-np.array((0,2.05,-.12));r=np.hypot(q[:,0]*.94,q[:,1]);ye=ss(.74,.9,r)*hdm*(~kl)*(z<.45);col=mix(col,ko,ye);fur=fur+ye*.5;col=mix(col,ko,(W[:,8]<.03)*(y>1.3))
        if des in('inek','zurafa'):col=mix(col,ko,(W[:,8]<.03)*(y>1.35)*1.)
        if des=='penguen':
            m=np.minimum.reduce([el(V,(.32,2.1,.6),(.36,.42,.5)),el(V,(-.32,2.1,.6),(.36,.42,.5)),el(V,(0,1.75,.6),(.5,.3,.4))]);col=mix(col,ac,ss(.06,-.02,m));col=mix(col,ac,ss(.12,.0,el(V,(0,.9,.5),(.56,.8,.4)))*(z>0)*(~kol))
        if des=='papagan':
            col=mix(col,ko,kol*ss(1.0,.85,y));col=mix(col,ac,kol*ss(1.15,1.05,y)*ss(.85,1.,y));col=mix(col,ko,tail*1.)
            for k in(-1,1):col=mix(col,np.ones(3),ss(.05,-.02,el(V,(k*.38,2.1,.55),(.33,.36,.45))))
        if s['r'][4]!=s['r'][0]:
            if s.get('kan') or des not in('duz',):col=mix(col,ay,ayk)
            if des in('kopek','cizgi','maymun','aslan') or ad in('bunny','polar','koala','beaver'):col=mix(col,ay,kol*ss(.62*f+.1,.72*f+.12,ax)*(y<1.2))
        if s['bur'] in('gaga','gagab'):
            g=cap(V,(0,1.97,.72),(0,1.88,1.04),.2,.09);bm=np.maximum(ss(.07,.03,g)*(z>.74),(W[:,9]<.03)*(z>.72)*1.);col=mix(col,c3('#ff9422') if ad!='parrot' else c3('#3a3a46'),bm);fur*=1-bm
        if s['bur']=='domuz':
            col=mix(col,ko*.6+an*.4,ss(.9,.98,z)*(y<2.2)*(y>1.5)*.6)
            for k in(-1,1):col=mix(col,ko*.55,ss(.085,.055,np.hypot((x-k*.1)*1.2,(y-1.9)*.8))*(z>1.05))
            fur*=1-ss(.85,.95,z)
        if s['bur']=='inek':
            for k in(-1,1):col=mix(col,ko*.7+.15,ss(.075,.05,np.hypot(x-k*.17,(y-1.9)))*(z>.95))
            fur*=1-bur*.8
        # kulak içi
        kb=s['kul'];d={'sivri':((.50,2.52),(.66,2.94),.2),'yuv':((.74,2.68),(.74,2.68),.24),'koala':((1.02,2.5),(1.02,2.5),.36),'maymun':((1.1,2.1),(1.1,2.1),.24),'uzun':((.37,2.7),(.51,3.62),.14),'fil':((1.32,2.12),(1.32,2.05),.48),'domuz':((.58,2.6),(.72,2.8),.14),'yan':((.9,2.41),(1.24,2.37),.09),'minik':((.72,2.6),(.72,2.6),.15)}.get(kb)
        if d:
            Q=np.stack([ax,y],-1);a=np.array(d[0]);b=np.array(d[1]);ab=b-a;q=np.clip(((Q-a)@ab)/max(ab@ab,1e-6),0,1);ic=ss(d[2],d[2]*.7,np.linalg.norm(Q-(a+q[:,None]*ab),axis=-1))*(N[:,2]>.2)*(kl|(W[:,2:4].min(1)<.05));col=mix(col,ki,ic);fur*=1-ic*.8
        fur*=(1-bur*.45)*(1-ayk*.5);fur[kl]*=.7
        for k in(-1,1):fur*=ss(.27,.42,np.linalg.norm(V-np.array((k*.36,2.13,.6)),axis=-1))
        fur=np.where(y<.04,0,fur)
    if des=='balik':
        fi=kol|tail|(y>2.62);st=np.maximum.reduce([ss(.18,.13,np.abs(z-.42)),ss(.2,.15,np.abs(z+.38)),ss(.13,.09,np.abs(z+.98))]);sd=np.maximum.reduce([ss(.25,.2,np.abs(z-.42)),ss(.27,.22,np.abs(z+.38)),ss(.2,.16,np.abs(z+.98))]);col=mix(col,ko,sd*(~kol));col=mix(col,ac,st*(~kol));col=mix(col,ko,ss(.98,1.12,ax)*kol*.9);fur[:]=0
    if des=='yengec':
        col=mix(col,ac,ss(.9,.7,y)*ss(-.1,.3,z)*(ax<.85));rg=np.random.RandomState(8);S=rg.uniform([-1,1.3,-.8],[1,2,.2],(22,3));col=mix(col,ko,ss(.1,.05,np.linalg.norm(V[:,None]-S[None],axis=-1).min(1))*.6);col=mix(col,ko,(ss(2.2,2.4,y)*kol)*.7);fur[:]=0
    b=struct.pack('<II',len(V),len(F))+V.astype('<f4').tobytes()+N.astype('<f4').tobytes()+(np.clip(np.concatenate([col,fur[:,None]],1),0,1)*255).astype('u1').tobytes()+ix.astype('u1').tobytes()+np.round(ww*255).astype('u1').tobytes()+F[:,::1].astype('<u2').tobytes()
    open(f'{sys.argv[1]}/{ad}.ham','wb').write(b);print(ad,len(V),len(F),end=' | ')
