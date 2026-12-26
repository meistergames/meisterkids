"""Turbino'nun çocuk sürümünü üretir: turbino deposunun index.html'ine kolaylık ve çevrimdışı yamaları uygular.
Kullanım: python3 tools/turbino_al.py <turbino klasörü>. Turbino gelişince yeniden çalıştır."""
import sys,shutil,os
K=sys.argv[1];H=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','turbino');os.makedirs(H,exist_ok=True)
for d in('ico','tex','mdl'):shutil.copytree(f'{K}/{d}',f'{H}/{d}',dirs_exist_ok=True)
s=open(f'{K}/index.html',encoding='utf8').read()
def y(a,b,n=1):
    global s
    assert s.count(a)>=1,'yama yeri yok: '+a[:70]
    s=s.replace(a,b,n)
CD='https://cdn.jsdelivr.net/npm/three@0.180.0/'
y('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Saira+Condensed:wght@600;800&display=swap">','<style>'+''.join(f"@font-face{{font-family:'Saira Condensed';font-weight:{w};src:url(../font/saira-condensed-{a}-{w}-normal.woff2) format('woff2');unicode-range:{r}}}" for w in(600,800) for a,r in(('latin','U+0000-00FF,U+0131,U+2000-206F,U+25A0-25FF'),('latin-ext','U+0100-0130,U+0132-02BA')))+'#net,#oda,#gb,#gb2{display:none!important}#quit{top:70px!important}#snd{top:120px!important}#menu h1{padding-left:70px!important}#pos,#lap{margin-left:62px}</style>')
i=s.index('<script type="importmap">');j=s.index('</script>',i)
import re;ad=sorted(set(re.findall(r"three/addons/([\w/]+/)",s)))
s=s[:i]+'<script type="importmap">{"imports":{"three":"../lib/three.module.min.js",'+','.join(f'"three/addons/{a}":"../lib/"' for a in ad)+'}}'+s[j:]
# kayıtlar asıl Turbino ile karışmasın
i=s.index('<script type="module">')+len('<script type="module">')
s=s[:i]+"\nconst localStorage=new Proxy({},{get:(o,k)=>window.localStorage.getItem('mkt_'+String(k))??undefined,set:(o,k,v)=>{window.localStorage.setItem('mkt_'+String(k),v);return true}});\nlocalStorage.turbinoSahne=JSON.stringify({saat:[0,1,1,2][Math.random()*4|0],hava:0,tek:1,dir:1});"+s[i:]
# 16. sürümde silinen yardımcı: ev ve park pistleri bunsuz açılmıyor
PROF='function prof(pts,w,b=.05){const s=new THREE.Shape();pts.forEach((p,i)=>i?(p.length>2?s.quadraticCurveTo(p[2],p[3],p[0],p[1]):s.lineTo(p[0],p[1])):s.moveTo(p[0],p[1]));s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:w-b*2,bevelEnabled:true,bevelSize:b,bevelOffset:-b,bevelThickness:b,bevelSegments:3,curveSegments:8});g.translate(0,0,-(w-b*2)/2);return g}'
if 'function prof(' not in s:y('const LVL=[',PROF+'\nconst LVL=[')
# rakip hızı ve öndeyken bekleme
y("const LVL=[{v:.8,a:.72,rub:.1,use:2.4},{v:.915,a:.89,rub:.08,use:1.3},{v:1,a:1.05,rub:.06,use:1}]","const LVL=[{v:.64,a:.545,rub:.16,use:4,yar:.4,yar2:.34},{v:.685,a:.59,rub:.14,use:3,yar:.42,yar2:.24},{v:.75,a:.655,rub:.11,use:2.2,yar:.2,yar2:.14}]")
y("+(localStorage.kgpLvl??1)","+(localStorage.kgpLvl??0)");y("state='load',shake=0,laps=3","state='load',shake=0,laps=2")
# rakip kolayda yalnız kendine turbo kullanır
y("if(ok)useItem(c)","if(ok){if(c===player||level>1||hi==='turbo')useItem(c);else{c.item=null;c.hold=3}}")
# direksiyon yardımı: el çekilince yola döner, virajda kendi yavaşlar
y("thr=inp.brake?0:1;brk=inp.brake;dr=inp.drift}","thr=inp.brake?0:1;brk=inp.brake;dr=inp.drift;const L=LVL[level],[t1,s1]=ai(c,dt);ste=clamp(Math.abs(ste)<.12?s1*L.yar:ste*.9+s1*L.yar2,-1,1);if(t1<0&&level<2&&!c.boost)thr=Math.min(thr,0)}")
y("const b=o.def.st[2];o.spin=t*(1.45-b*.07)","const b=o.def.st[2];o.spin=t*(1.45-b*.07)*(o===player?.5:1)")
y("sfx.pick();$('msg').textContent=r+'. oldun!'","sfx.pick();try{parent.postMessage({turbino:r},location.origin)}catch{}$('msg').textContent=r+'. oldun!'")
y("cup:()=>cup,","cup:()=>cup,inp,rank:()=>rankOf(player)+1,")
y('<div class="seg" id="diff"><button>Kolay</button><button>Normal</button><button>Zor</button></div>','<div class="seg" id="diff"><button>Çok kolay</button><button>Kolay</button><button>Orta</button></div>')
assert 'https://cdn' not in s and 'googleapis' not in s
open(f'{H}/index.html','w',encoding='utf8').write(s);print('tamam',len(s)//1024,'KB, eklentiler',ad)
