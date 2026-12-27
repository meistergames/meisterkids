"""Kahramanlar (şövalye, büyücü, dağcı, gezgin): KayKit iskeletinin duruşuna oturan yumuşak heykeller. Hareketler mdl/kr_iskelet.glb içinde.
Kullanım: python3 kahraman_heykel.py <ham klasör>; sonra hayvan_paketle.mjs -> mdl/kahramanlar.bin. Renk baytının 4.'sü metal oranı."""
import numpy as np,struct,sys,os
from skimage.measure import marching_cubes
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'hayvan_heykel.py')).read();exec(src[src.index('import numpy'):src.index('# f: şişmanlık')])
ss=lambda a,b,t:(lambda q:q*q*(3-2*q))(np.clip((t-a)/(b-a),0,1));mix=lambda c,b,t:c*(1-t[:,None])+b*t[:,None];mx=np.maximum;smx=lambda a,b,k:-sm(-a,-b,k)
def kutu(P,c,b,r):
    q=np.abs(P-np.array(c))-np.array(b)+r;return np.linalg.norm(mx(q,0),axis=-1)+mn(q.max(-1),0)-r
def halka(P,c,R,r,ax=1,sc=(1,1,1)):
    q=(P-np.array(c))/np.array(sc);o=[i for i in range(3) if i!=ax];return np.hypot(np.hypot(q[...,o[0]],q[...,o[1]])-R,q[...,ax])-r
def koni(P,c,y0,y1,r0,r1,sz=.85):
    q=P-np.array(c);t=np.clip((q[...,1]-y0)/(y1-y0),0,1);r=np.hypot(q[...,0],q[...,2]/sz)-(r0+(r1-r0)*t);return mx(r*.9,mx(y0-q[...,1],q[...,1]-y1))
BN=dict(hips=1,spine=2,chest=3,ual=4,lal=5,wl=6,hl=7,uar=9,lar=10,wr=11,hr=12,head=14,ull=15,lll=16,fl=17,tl=18,ulr=19,llr=20,fr=21,tr=22)
HX=(0,1.70,.0)
def beden(P,k):
    p={}
    p['govde']=sm(el(P,(0,.90,0),(.25,.27,.20)),el(P,(0,.62,0),(.25,.2,.2)),.12);p['boyun']=cap(P,(0,1.05,0),(0,1.3,0),.12,.12)
    for s,n in((1,'l'),(-1,'r')):
        a=1.0 if k!='sovalye' else 1.08
        p['kol'+n]=sm(cap(P,(s*.2,1.08,0),(s*.45,1.09,0),.115*a,.1*a),cap(P,(s*.45,1.09,0),(s*.70,1.1,0),.1*a,.092*a),.03)
        p['el'+n]=sm(el(P,(s*.82,1.1,.0),(.125,.1,.095)),cap(P,(s*.78,1.1,.06),(s*.82,1.12,.12),.04,.035),.03)
        p['bac'+n]=cap(P,(s*.15,.5,0),(s*.17,.2,0),.135,.115)
        p['ayak'+n]=sm(el(P,(s*.17,.10,.07),(.125,.1,.2)),cap(P,(s*.17,.14,-.01),(s*.17,.27,-.01),.125,.14),.04)
    h=sm(el(P,HX,(.455,.44,.42)),el(P,(0,1.56,.05),(.4,.3,.36)),.12)
    for s in(1,-1):h=sm(h,el(P,(s*.24,1.55,.2),(.17,.15,.17)),.09);h=sm(h,el(P,(s*.46,1.66,-.02),(.07,.11,.075)),.03)
    p['kafa']=sm(h,el(P,(0,1.615,.425),(.05,.045,.055)),.03);return p
def sac(P,k):
    d=np.full(P.shape[:-1],9.)
    if k=='gezgin':
        a=np.arctan2(P[...,0],P[...,2]);kb=el(P,(0,1.76,-.04),(.505,.47,.485))+.012*np.sin(a*15);yuz=el(P,(0,1.58,.52),(.35,.35,.42));d=mx(kb,-yuz+.0);d=mx(d,1.30-P[...,1])
        for s in(1,-1):d=sm(d,cap(P,(s*.40,1.78,.2),(s*.45,1.38,.17),.11,.05),.06)
        for i in range(5):d=sm(d,cap(P,(-.12+i*.05,2.16-.012*abs(i-2),.2),(-.32+i*.15,1.92-.02*(i%2),.415),.075,.03),.04)
        t=[(0,1.95,-.44),(.03,1.72,-.62),(.02,1.45,-.64),(0,1.2,-.56),(0,1.0,-.52)];r=[.12,.14,.12,.09,.03]
        for i in range(4):d=sm(d,cap(P,t[i],t[i+1],r[i],r[i+1]),.03)
    if k=='buyucu':
        a=np.arctan2(P[...,0],P[...,2]);kb=el(P,(0,1.74,-.03),(.495,.45,.475))+.012*np.sin(a*13);d=mx(kb,-el(P,(0,1.56,.52),(.36,.34,.44)));d=mx(d,1.42-P[...,1])
        for i in range(6):d=sm(d,cap(P,(.2-i*.07,2.06,.24),(.36-i*.15,1.88-.03*(i%2),.41),.08,.025),.04)
    if k in('sovalye','dagci'):
        a=np.arctan2(P[...,0],P[...,2]);kb=el(P,(0,1.76,-.03),(.482,.43,.45))+.01*np.sin(a*13);d=mx(kb,-el(P,(0,1.56,.52),(.37,.36,.44)));d=mx(d,1.5-P[...,1])
        for i in range(5):d=sm(d,cap(P,(-.16+i*.07,2.06,.22),(-.3+i*.13,1.9,.40),.08,.03),.04)
    return d
def giysi(P,k):
    g={};z=P[...,2];x=np.abs(P[...,0]);y=P[...,1]
    ss2=lambda a,b,t:(lambda q:q*q*(3-2*q))(np.clip((t-a)/(b-a),0,1))
    if k!='dagci':
        alt=.30 if k!='gezgin' else .42;t=np.clip((1.17-y)/(1.17-alt),0,1);an=np.arctan2(P[...,0],-z);ar=(1.25-.25*t);kat=.016*np.sin(an*10)*t;R=.27+.17*t**1.2+kat
        g['pelerin']=smx(smx(np.abs(np.hypot(P[...,0]*(1-.12*t),z)-R)-.02,mx(alt-y,y-1.19),.03),(np.abs(an)-ar)*.4,.03)
    if k=='sovalye':
        g['zirh']=sm(el(P,(0,.92,.01),(.30,.28,.255)),koni(P,(0,0,0),.40,.72,.33,.27,.86)-.02,.05)
        for s,n in((1,'l'),(-1,'r')):
            g['omuz'+n]=mn(sm(el(P,(s*.27,1.14,0),(.17,.15,.18)),halka(P,(s*.31,1.10,0),.15,.02,0),.02),el(P,(s*.45,1.09,0),(.095,.13,.13)));g['bilek'+n]=cap(P,(s*.56,1.095,0),(s*.72,1.1,0),.115,.15)
            g['diz'+n]=mn(el(P,(s*.17,.36,.06),(.13,.12,.12)),halka(P,(s*.17,.25,0),.135,.02))
        g['kemer']=halka(P,(0,.68,0),.285,.045,1,(1,1,.88))
    if k=='buyucu':
        g['cubbe']=sm(koni(P,(0,0,0),.20,.95,.40,.23,.9)-.025,el(P,(0,.94,0),(.27,.25,.225)),.05)
        g['cubbe']=g['cubbe']+.008*np.sin(np.arctan2(P[...,0],z)*11)*ss2(.8,.3,y)
        for s,n in((1,'l'),(-1,'r')):g['kol2'+n]=mx(cap(P,(s*.42,1.09,0),(s*.72,1.06,0),.12,.2),(x-.735))
        g['kemer']=halka(P,(0,.70,0),.275,.04,1,(1,1,.9));g['yaka']=halka(P,(0,1.2,0),.17,.055,1,(1.1,1,1))
    if k=='dagci':
        g['mont']=sm(el(P,(0,.92,.0),(.32,.27,.27)),el(P,(0,.64,0),(.33,.17,.275)),.03);g['mont']=g['mont']-.018*np.abs(np.sin(y*17))
        for s,n in((1,'l'),(-1,'r')):
            q=cap(P,(s*.22,1.09,0),(s*.68,1.1,0),.145,.13);g['kol2'+n]=q-.016*np.abs(np.sin(P[...,0]*19));g['kurk'+n]=halka(P,(s*.715,1.1,0),.095,.05,0)
            g['bkurk'+n]=halka(P,(s*.17,.29,-.01),.12,.045)
        g['yaka']=halka(P,(0,1.215,.0),.215,.085,1,(1.1,1,1));g['canta']=sm(kutu(P,(0,.86,-.36),(.235,.27,.13),.09),kutu(P,(0,.72,-.5),(.15,.1,.06),.05),.03);g['mat']=cap(P,(-.24,1.2,-.36),(.24,1.2,-.36),.085,.085)
        for s,n in((1,'l'),(-1,'r')):g['aski'+n]=mx(np.abs(el(P,(0,.92,0),(.345,.31,.3)))-.02,np.abs(x-.17-(1-y)*.06)-.035) if n=='l' else np.full(y.shape,9.)
    if k=='gezgin':
        g['tunik']=sm(koni(P,(0,0,0),.38,.75,.35,.265,.88)-.02,el(P,(0,.92,0),(.275,.26,.225)),.05);g['tunik']=g['tunik']+.007*np.sin(np.arctan2(P[...,0],z)*9)*ss2(.75,.4,y)
        g['atki']=mn(halka(P,(0,1.2,.01),.19,.08,1,(1.1,1,1)),mn(cap(P,(.1,1.15,.24),(.15,.86,.29),.06,.07),9.));g['kemer']=halka(P,(0,.70,0),.275,.036,1,(1,1,.88));g['canta']=sm(kutu(P,(.31,.58,.06),(.075,.11,.115),.05),kutu(P,(.345,.64,.06),(.06,.055,.12),.04),.01)
        g['askı']=mx(np.abs(el(P,(0,.92,0),(.292,.285,.245)))-.016,np.abs(P[...,0]*.75+(y-.93)*.72)-.03)
        for s,n in((1,'l'),(-1,'r')):g['eld'+n]=cap(P,(s*.58,1.095,0),(s*.72,1.1,0),.112,.13);g['cizme'+n]=halka(P,(s*.17,.29,-.01),.13,.028)
    return g
R_=dict(sovalye=dict(ten='#f2bd96',sac='#8a4a22',ana='#c9d2de',iki='#5c6a80',vur='#d8263c',alt='#59657a',bot='#8f9bae'),buyucu=dict(ten='#e8b08a',sac='#3a2a5a',ana='#5a35b8',iki='#3a1f86',vur='#ffc23a',alt='#4a3a30',bot='#6a3f26'),dagci=dict(ten='#e2a47c',sac='#5a321c',ana='#1f7fd0',iki='#fff4e0',vur='#ff7a2a',alt='#3b4a66',bot='#7a4a2a'),gezgin=dict(ten='#f6c8a6',sac='#d8541e',ana='#2fa05a',iki='#1f7a48',vur='#ffb52e',alt='#7a5236',bot='#8a5630'))
def topla(P,k):return {**beden(P,k),'sac':sac(P,k),**giysi(P,k)}
def sdf(P,k):
    d=None;p=topla(P,k)
    for n,q in p.items():
        q=q if isinstance(q,np.ndarray) else np.full(P.shape[:-1],float(q));d=q if d is None else sm(d,q,.035 if n in('boyun','koll','kolr','bacl','bacr') else .014)
    return d
def ag(f,lo,hi,R):
    lo=np.array(lo);n=np.ceil((np.array(hi)-lo)/R).astype(int)+1;G=np.stack(np.meshgrid(*[lo[i]+np.arange(n[i])*R for i in range(3)],indexing='ij'),-1);V,F,_,_=marching_cubes(f(G),0);V=V*R+lo
    e=.005;gr=lambda V:np.stack([f(V+np.eye(3)[i]*e)-f(V-np.eye(3)[i]*e) for i in range(3)],-1)
    N=gr(V);l=np.linalg.norm(N,axis=-1,keepdims=True)+1e-9;N/=l;V=V-N*np.clip(f(V)/mx(l[:,0]/(2*e),.4),-R,R)[:,None];N=gr(V);N/=np.linalg.norm(N,axis=-1,keepdims=True)+1e-9;return V,F,N
def yaz(ad,V,F,N,col,met,ix,ww):
    b=struct.pack('<II',len(V),len(F))+V.astype('<f4').tobytes()+N.astype('<f4').tobytes()+(np.clip(np.concatenate([col,met[:,None]],1),0,1)*255).astype('u1').tobytes()+ix.astype('u1').tobytes()+np.round(ww*255).astype('u1').tobytes()+F.astype('<u2').tobytes();open(f'{sys.argv[1]}/{ad}.ham','wb').write(b);print(ad,len(V),len(F),end=' | ')
os.makedirs(sys.argv[1],exist_ok=True)
for k,r in R_.items():
    V,F,N=ag(lambda P:sdf(P,k),(-1.02,-.05,-.82),(1.02,2.3,.66),.0295);p=topla(V,k);ad=list(p);W=np.stack([p[n] if isinstance(p[n],np.ndarray) else np.full(len(V),9.) for n in ad],-1);en=np.array(ad)[W.argmin(1)];x,y,z=V.T;ax=np.abs(x)
    c={n:c3(v) for n,v in r.items()};col=np.tile(c['ten'],(len(V),1));met=np.zeros(len(V));K=lambda *l:np.isin(en,[a+b for a in l for b in('','l','r')])
    yn=np.exp(-(((ax-.25)/.1)**2+((y-1.55)/.07)**2))*(z>.2)*K('kafa');col=mix(col,np.array([1,.45,.4]),yn*.5)
    def bo(m,q,mt=0):
        col[m]=q;met[m]=mt
    bo(K('sac'),c['sac']);tel=np.sin(np.arctan2(x,z)*40+y*6)*.5+.5;m=K('sac');col[m]*=(.78+.35*tel[m])[:,None]
    bo(K('govde','boyun','kol')&(y<1.25),c['iki'] if k=='sovalye' else c['ana']);bo(K('bac'),c['alt']);bo(K('ayak'),c['bot'],.7 if k=='sovalye' else 0);m=K('ayak')&(y<.045);bo(m,c['bot']*.45)
    if k=='sovalye':
        bo(K('zirh','omuz','bilek','diz','el','eld'),c['ana'],.85);bo(K('zirh')&(y<.62),c['vur']);m=K('zirh')&(ax<.03)&(z>0)&(y>.68);bo(m,c3('#f0c040'),.8);bo(K('zirh')&(y<.445),c3('#f0c040'));bo(K('kemer'),c3('#7a4524'));bo(K('kemer')&(ax<.07)&(z>0),c3('#f0c040'),.9);bo(K('omuz')&(np.abs(np.hypot(y-1.1,z)-.15)<.03)&(ax>.28)&(ax<.35),c3('#f0c040'),.8);bo(K('pelerin'),c['vur'])
        sy=(np.hypot(x,(y-.9)*1.0)<.0);
    if k=='buyucu':
        bo(K('cubbe','kol2'),c['ana']);bo(K('cubbe')&(y<.26),c['vur']);bo(K('kol2')&(ax>.69),c['vur']);bo(K('kemer'),c['vur'],.3);bo(K('kemer')&(ax<.07)&(z>0),c3('#ff5a7a'),.2);bo(K('yaka'),c['iki']);bo(K('pelerin'),c['iki']);bo(K('ic'),c['iki'])
        m=K('cubbe')&(y>=.26);met[m]=.5
    if k=='dagci':
        bo(K('mont','kol2'),c['ana']);bo(K('mont')&(y>.98),c['vur']);bo(K('mont')&(ax<.016)&(z>0),c['iki']);bo(K('yaka','kurk','bkurk'),c['iki']);bo(K('canta'),c['vur']);bo(K('canta')&(z<-.45)&(y<.83),c3('#c84f14'));bo(K('mat'),c3('#ffd23c'));bo(K('mat')&(np.abs(ax-.12)<.02),c3('#5a3a20'));bo(K('aski'),c3('#5a3a20'));bo(K('el'),c['vur']*.85)
    if k=='gezgin':
        bo(K('tunik'),c['ana']);bo(K('tunik')&(y<.435),c['vur']);bo(K('kol'),c3('#fff0d8'));bo(K('atki'),c['vur']);m=K('atki');col[m]*=(.88+.14*np.sign(np.sin(np.arctan2(x,z)*9+y*22)))[m][:,None];bo(K('kemer','canta','eld','cizme'),c['alt']);bo(K('askı'),c['alt']);bo(K('kemer')&(ax<.06)&(z>0),c3('#f0c040'),.9);bo(K('canta')&(y>.615),c['alt']*.75);bo(K('pelerin'),c['iki']);bo(K('sac')&(np.abs(y-1.33)<.03)&(z<-.45),c['vur'])
    # ağırlıklar: kemik kapsüllerine uzaklık
    B=[('hips',(0,.42,0),(0,.58,0),.1),('spine',(0,.62,0),(0,.8,0),.1),('chest',(0,.95,0),(0,1.12,0),.12),('head',(0,1.4,0),(0,2.1,0),.35)]
    for s,n in((1,'l'),(-1,'r')):B+=[('ua'+n,(s*.25,1.1,0),(s*.43,1.1,0),.08),('la'+n,(s*.48,1.1,0),(s*.68,1.1,0),.08),('h'+n,(s*.79,1.1,0),(s*.9,1.1,0),.08),('ul'+n,(s*.17,.47,0),(s*.17,.34,0),.08),('ll'+n,(s*.17,.27,0),(s*.17,.2,0),.08),('f'+n,(s*.17,.11,0),(s*.17,.09,.06),.08),('t'+n,(s*.17,.05,.14),(s*.17,.05,.2),.05)]
    D=np.stack([mx(cap(V,a,b,q,q),0) for _,a,b,q in B],-1);w=np.exp(-D*34);nm=[b[0] for b in B];I=lambda n:nm.index(n)
    kf=K('kafa','sac')|(y>1.33);w[kf]=0;w[kf,I('head')]=1
    gv=K('govde','boyun','zirh','cubbe','mont','tunik','kemer','canta','mat','aski','askı','yaka','atki')&~kf
    for n in nm:
        if n[:2] in('la','ul','ll') or n[0] in'ft' or n in('hl','hr'):w[gv,I(n)]*=0 if n[0]!='u' else .0
    et=gv&(y<.5)&K('cubbe','tunik','zirh')
    for n,s in(('ull',1),('ulr',-1)):w[et,I(n)]=np.exp(-mx(np.hypot(x[et]-s*.17,0)-.1,0)*20)*np.clip((.52-y[et])/.25,0,1)*.6*np.exp(-0)
    w[et,I('hips')]=.35
    pl=K('pelerin');w[pl]=0;t=np.clip((y[pl]-.5)/.5,0,1);w[pl,I('chest')]=t;w[pl,I('hips')]=1-t
    w+=1e-9*(np.arange(len(nm))==I('chest'));ix=np.argsort(-w,1)[:,:4];ww=np.take_along_axis(w,ix,1);ww/=ww.sum(1,keepdims=True);yaz(k,V,F,N,col,met,np.array([BN[n] for n in nm])[ix],ww)
# ---- başlıklar (kafa kemiğine takılır)
def sap(k):
    if k=='sovalye':
        def f(P):
            y=P[...,1];kb=el(P,(0,1.76,-.01),(.545,.52,.525));d=mx(kb,-el(P,(0,1.70,0),(.49,.47,.47)));ac=kutu(P,(0,1.58,.5),(.33,.215,.35),.12);d=mx(d,-ac);d=mx(d,1.36-y);d=sm(d,mx(np.abs(kutu(P,(0,1.58,.5),(.345,.23,.6),.13))-.028,np.abs(kb+.0)-.035),.02)
            d=sm(d,mx(halka(P,(0,1.36,0),.44,.04,1,(1,1,.97)),-ac),.02);viz=smx(np.abs(el(P,(0,1.76,-.01),(.578,.553,.56)))-.022,mx(mx(1.86-y,y-2.12),-(P[...,2]+.02)),.03);d=sm(d,viz,.02)
            for i in range(5):d=mx(d,-(cap(P,(-.2+i*.1,2.04,.75),(-.2+i*.1,2.13,.6),.02,.02)))
            for s in(1,-1):d=mn(d,el(P,(s*.53,1.8,.08),(.05,.085,.085)))
            d=mn(d,sm(cap(P,(0,2.22,-.05),(0,2.33,-.08),.05,.045),9.*np.ones(y.shape),.01));t=[(0,2.33,-.06),(0,2.62,-.12),(0,2.7,-.38),(0,2.5,-.66),(0,2.2,-.78)];r=[.07,.14,.16,.14,.03]
            for i in range(4):d=mn(d,cap(P,t[i],t[i+1],r[i],r[i+1],(1.25,1,1))-.015*np.sin(P[...,2]*34+y*20))
            return d
        V,F,N=ag(f,(-.66,1.28,-.92),(.66,2.95,.72),.028);y=V[:,1];z=V[:,2];col=np.tile(c3('#d4dce6'),(len(V),1));met=np.full(len(V),.88);tu=(y>2.36)|((z<-.6)&(y>2.1));col[tu]=c3('#e8263c');met[tu]=0;kr=(y<1.42)|(np.abs(kutu(V,(0,1.58,.5),(.345,.23,.6),.13))<.03)&(z>.2);col[kr]=c3('#f0c040')
    if k=='buyucu':
        def f(P):
            y=P[...,1];x=P[...,0];z=P[...,2];a=np.arctan2(x,z);R=np.hypot(x,z);br=mx(np.abs(y-(1.98-.13*np.clip(R-.45,0,1)**1.3*2+.045*np.sin(a*2+.6)*np.clip(R-.4,0,1)*2.2))-.03,R-.98);t=[(0,1.95,-.02),(0,2.35,-.05),(.05,2.68,-.12),(.2,2.92,-.22),(.38,2.93,-.28)];r=[.5,.33,.2,.11,.035];d=br
            for i in range(4):d=sm(d,cap(P,t[i],t[i+1],r[i],r[i+1]),.05)
            d=mx(d,-el(P,(0,1.68,0),(.5,.47,.47)));return sm(d,halka(P,(0,2.08,-.02),.475,.05),.012)
        V,F,N=ag(f,(-1.06,1.6,-1.06),(1.06,3.1,1.06),.03);x,y,z=V.T;col=np.tile(c3('#5a35b8'),(len(V),1));met=np.zeros(len(V));ks=np.abs(halka(V,(0,2.08,-.02),.475,.05))<.012;col[ks]=c3('#ffc23a');met[ks]=.3;a=np.arctan2(x,z);R=np.hypot(x,z);kn=(R>.93);col[kn]=c3('#ffc23a')
        met[(y>2.14)]=.5
    if k=='dagci':
        def f(P):
            y=P[...,1];kb=el(P,(0,1.80,-.03),(.555,.48,.53));d=mx(kb,-el(P,(0,1.66,0),(.485,.46,.455)));d=mx(d,-el(P,(0,1.52,.55),(.42,.4,.5)));d=mx(d,1.46-y)
            for s in(1,-1):d=sm(d,el(P,(s*.4,2.2,-.02),(.17,.18,.11)),.05);d=sm(d,cap(P,(s*.47,1.5,.05),(s*.46,1.2,.1),.085,.11),.05)
            return sm(d,el(P,(0,2.0,.45),(.2,.13,.16)),.06)
        V,F,N=ag(f,(-.68,1.02,-.68),(.68,2.45,.72),.028);x,y,z=V.T;ax=np.abs(x);col=np.tile(c3('#7a4a2c'),(len(V),1));met=np.zeros(len(V));tel=np.sin(x*63+3*np.sin(y*31))*np.sin(y*57+2*np.sin(z*41))*np.sin(z*61);col*=(1+.16*tel)[:,None]
        for s in(1,-1):col[(np.hypot(x-s*.4,y-2.21)<.105)&(z>.03)]=c3('#e8b088')
        bu=el(V,(0,2.0,.47),(.21,.13,.18))<.02;col[bu]=c3('#d8a878');col[el(V,(0,2.05,.6),(.075,.05,.06))<.012]=c3('#1c1418');col[(y<1.24)&(ax>.3)]=c3('#d8a878')
        for s in(1,-1):col[np.linalg.norm(V-np.array((s*.2,2.13,.43)),axis=1)<.06]=c3('#1c1418')
    n=len(V);yaz(k+'_sapka',V,F,N,col,met,np.tile([14,0,0,0],(n,1)),np.tile([1.,0,0,0],(n,1)))
for k in('sovalye','buyucu','dagci'):sap(k)
